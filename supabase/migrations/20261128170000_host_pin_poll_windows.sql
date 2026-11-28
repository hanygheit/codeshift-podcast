-- Host login counters contain keyed full-IP hashes only. No client role can call this RPC.
create table public.poll_host_login_attempts (
  ip_hash text primary key check (ip_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  wrong_attempts integer not null check (wrong_attempts between 0 and 5)
);
alter table public.poll_host_login_attempts enable row level security;
revoke all on public.poll_host_login_attempts from public, anon, authenticated;
grant all on public.poll_host_login_attempts to service_role;

create function public.poll_host_login_attempt(p_ip_hash text, p_correct boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  attempt public.poll_host_login_attempts;
  checked_at timestamptz;
begin
  if p_correct is null then raise exception 'Invalid login attempt'; end if;
  insert into public.poll_host_login_attempts values (p_ip_hash, clock_timestamp(), 0)
    on conflict (ip_hash) do nothing;
  select * into attempt from public.poll_host_login_attempts where ip_hash = p_ip_hash for update;
  checked_at := clock_timestamp();
  if checked_at >= attempt.window_started_at + interval '10 minutes' then
    attempt.window_started_at := checked_at;
    attempt.wrong_attempts := 0;
  end if;
  if attempt.wrong_attempts >= 5 then return false; end if;
  update public.poll_host_login_attempts
    set window_started_at = case when p_correct then checked_at else attempt.window_started_at end,
        wrong_attempts = case when p_correct then 0 else attempt.wrong_attempts + 1 end
    where ip_hash = p_ip_hash;
  return true;
end;
$$;
revoke all on function public.poll_host_login_attempt(text, boolean) from public, anon, authenticated;
grant execute on function public.poll_host_login_attempt(text, boolean) to service_role;

alter table public.polls
  add column window_minutes integer not null default 15 check (window_minutes between 1 and 120),
  add column closes_at timestamptz;

-- All host window operations share a transaction lock, including legacy opens.
create function public.poll_window_mutate(
  p_poll_id uuid, p_operation text, p_timed boolean default true,
  p_window_minutes integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  poll public.polls;
  checked_at timestamptz;
begin
  perform pg_advisory_xact_lock(20261128, 170000);
  select * into poll from public.polls where id = p_poll_id for update;
  if not found then raise exception using errcode = 'P0002', message = 'poll_not_found'; end if;
  checked_at := clock_timestamp();
  if p_window_minutes is not null and p_window_minutes not between 1 and 120 then
    raise exception using errcode = '22023', message = 'poll_invalid_window';
  end if;
  if p_operation in ('open', 'open-window') then
    update public.polls set status = 'closed', updated_at = checked_at
      where status = 'live' and id <> p_poll_id;
    update public.polls
      set status = 'live', results_revealed = false, updated_at = checked_at,
          window_minutes = coalesce(p_window_minutes, window_minutes),
          closes_at = case when p_operation = 'open-window' or coalesce(p_timed, true)
              or allow_multiple or cardinality(correct_option_ids) > 0 then
            checked_at + make_interval(mins => coalesce(p_window_minutes, window_minutes))
            else null end
      where id = p_poll_id returning * into poll;
  elsif p_operation in ('close', 'close-window') then
    update public.polls set status = 'closed', updated_at = checked_at
      where id = p_poll_id returning * into poll;
  elsif p_operation = 'extend-window' then
    if poll.status <> 'live' or poll.closes_at is null or poll.closes_at <= checked_at then
      raise exception using errcode = '23514', message = 'poll_window_not_live';
    end if;
    update public.polls set closes_at = closes_at + interval '2 minutes', updated_at = checked_at
      where id = p_poll_id returning * into poll;
  elsif p_operation = 'reset-window' then
    -- Rehearsal reset preserves every submission; vote deletion is never implicit.
    update public.polls set status = 'draft', results_revealed = false,
      closes_at = null, updated_at = checked_at where id = p_poll_id returning * into poll;
  else
    raise exception using errcode = '22023', message = 'poll_invalid_window_operation';
  end if;
  return jsonb_build_object('poll', to_jsonb(poll), 'serverNow', checked_at);
end;
$$;
revoke all on function public.poll_window_mutate(uuid, text, boolean, integer)
  from public, anon, authenticated;
grant execute on function public.poll_window_mutate(uuid, text, boolean, integer) to service_role;

-- Reconcile globally so /poll and slug/host reads agree, even after a page reload.
create function public.poll_window_clock()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare checked_at timestamptz;
begin
  perform pg_advisory_xact_lock(20261128, 170000);
  checked_at := clock_timestamp();
  update public.polls set status = 'closed', updated_at = checked_at
    where status = 'live' and closes_at <= checked_at;
  return checked_at;
end;
$$;
revoke all on function public.poll_window_clock() from public, anon, authenticated;
grant execute on function public.poll_window_clock() to service_role;

create or replace function public.validate_poll_submission()
returns trigger
language plpgsql
set search_path = ''
as $$
declare poll public.polls;
begin
  -- The shared row lock waits for host changes, then checks real time, not transaction start.
  select * into poll from public.polls where id = new.poll_id for share;
  if not found then raise exception using errcode = '23503', message = 'poll_not_found'; end if;
  if poll.status not in ('live', 'open')
    or (poll.closes_at is not null and clock_timestamp() >= poll.closes_at) then
    raise exception using errcode = '23514', message = 'poll_voting_closed';
  end if;
  if tg_op = 'UPDATE' then
    if old.option_ids is not null then
      raise exception using errcode = '23514', message = 'poll_submission_immutable';
    end if;
    if new.poll_id is distinct from old.poll_id
      or new.participant_hash is distinct from old.participant_hash then
      raise exception using errcode = '23514', message = 'poll_participant_immutable';
    end if;
  end if;
  if poll.allow_multiple then
    if new.option_id is not null
      or not public.poll_choice_ids_valid(new.option_ids, poll.options, false) then
      raise exception using errcode = '23514', message = 'poll_invalid_multiple_choices';
    end if;
  elsif new.option_ids is not null or new.option_id is null
    or not public.poll_choice_ids_valid(array[new.option_id], poll.options, false) then
    raise exception using errcode = '23514', message = 'poll_invalid_single_choice';
  end if;
  return new;
end;
$$;
