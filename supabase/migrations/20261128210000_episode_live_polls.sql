-- Apply once. Definitions stay in the application, not in these tables.
create table if not exists public.episode_poll_state (
  poll_key text primary key,
  status text not null default 'closed_preview'
    check (status in ('closed_preview', 'open', 'paused')),
  revealed boolean not null default false,
  live_ended boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.episode_poll_votes (
  poll_key text not null,
  option_ids text[] not null,
  voter_id text not null,
  created_at timestamptz not null default now(),
  primary key (poll_key, voter_id)
);

alter table public.episode_poll_state enable row level security;
alter table public.episode_poll_votes enable row level security;
revoke all on public.episode_poll_state, public.episode_poll_votes from public, anon, authenticated;

-- Copy existing challenge and EP003 votes once without changing the legacy tables.
-- Older deployments may not have installed the multi-select extension.
do $$
declare selection_expression text;
begin
  if to_regclass('public.polls') is null or to_regclass('public.poll_votes') is null then
    return;
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'poll_votes' and column_name = 'participant_hash'
  ) then return; end if;
  selection_expression := case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'poll_votes' and column_name = 'option_ids'
  ) then 'coalesce(v.option_ids, array[v.option_id])' else 'array[v.option_id]' end;
  insert into public.episode_poll_state (poll_key, status, revealed)
  select case p.slug
    when 'ep003-agent-autonomy' then 'ep003:agent-autonomy'
    when 'ep005-spot-the-bugs' then 'ep005:spot-the-bugs-r1'
    when 'ep005-spot-the-bugs-final' then 'ep005:spot-the-bugs-r2'
    when 'ep005-green-pr' then 'ep005:green-pr'
    when 'ep005-green-pr-revote' then 'ep005:green-pr-revote'
  end,
  case when p.status in ('live', 'open') then 'open'
    when p.status = 'closed' then 'paused' else 'closed_preview' end,
  p.results_revealed
  from public.polls p
  where p.slug in ('ep003-agent-autonomy', 'ep005-spot-the-bugs', 'ep005-spot-the-bugs-final',
    'ep005-green-pr', 'ep005-green-pr-revote')
  on conflict (poll_key) do nothing;
  execute format($copy$
    insert into public.episode_poll_votes (poll_key, option_ids, voter_id, created_at)
    select case p.slug
      when 'ep003-agent-autonomy' then 'ep003:agent-autonomy'
      when 'ep005-spot-the-bugs' then 'ep005:spot-the-bugs-r1'
      when 'ep005-spot-the-bugs-final' then 'ep005:spot-the-bugs-r2'
      when 'ep005-green-pr' then 'ep005:green-pr'
      when 'ep005-green-pr-revote' then 'ep005:green-pr-revote'
    end, %s, 'legacy-' || v.participant_hash, v.created_at
    from public.poll_votes v join public.polls p on p.id = v.poll_id
    where p.slug in ('ep003-agent-autonomy', 'ep005-spot-the-bugs', 'ep005-spot-the-bugs-final',
      'ep005-green-pr', 'ep005-green-pr-revote')
    on conflict (poll_key, voter_id) do nothing
  $copy$, selection_expression);
end;
$$;

create or replace function public.episode_poll_get_state(p_poll_key text)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'status', coalesce((select status from public.episode_poll_state where poll_key = p_poll_key), 'closed_preview'),
    'revealed', coalesce((select revealed from public.episode_poll_state where poll_key = p_poll_key), false),
    'liveEnded', coalesce((select live_ended from public.episode_poll_state
      where poll_key = split_part(p_poll_key, ':', 1) || ':__live__'), false)
  );
$$;

-- Keep this soft-gate value in sync with HOST_PIN in episode-live-poll.ts.
create or replace function public.episode_poll_verify_pin(p_pin text)
returns boolean language sql immutable security definer set search_path = ''
as $$ select coalesce(p_pin = '1026', false); $$;

create or replace function public.episode_poll_host_action(p_poll_key text, p_action text, p_pin text)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare target text := p_poll_key;
begin
  if not public.episode_poll_verify_pin(p_pin) then
    raise exception using errcode = 'P0001', message = 'wrong_pin';
  end if;
  if p_poll_key !~ '^ep[0-9]+:[a-z0-9]+(-[a-z0-9]+)*$' then
    raise exception using errcode = '22023', message = 'invalid_poll_key';
  end if;
  if p_action = 'end-live' then
    target := split_part(p_poll_key, ':', 1) || ':__live__';
  elsif p_action not in ('open', 'pause', 'reset', 'reveal') then
    raise exception using errcode = '22023', message = 'invalid_action';
  end if;
  insert into public.episode_poll_state (poll_key) values (target) on conflict do nothing;
  update public.episode_poll_state set
    status = case p_action when 'open' then 'open' when 'pause' then 'paused'
      when 'reset' then 'closed_preview' else status end,
    revealed = case p_action when 'reveal' then true when 'reset' then false else revealed end,
    live_ended = case when p_action = 'end-live' then true else live_ended end,
    updated_at = now()
  where poll_key = target;
  return public.episode_poll_get_state(p_poll_key);
end;
$$;

create or replace function public.episode_poll_vote(
  p_poll_key text, p_voter_id text, p_option_ids text[]
)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare existing text[];
begin
  if p_poll_key !~ '^ep[0-9]+:[a-z0-9]+(-[a-z0-9]+)*$'
    or p_voter_id !~ '^[A-Za-z0-9-]{16,100}$'
    or coalesce(cardinality(p_option_ids), 0) not between 1 and 20
    or exists (select 1 from unnest(p_option_ids) id where id is null or id !~ '^[a-z0-9-]{1,32}$')
    or cardinality(p_option_ids) <> (select count(distinct id) from unnest(p_option_ids) id)
  then raise exception using errcode = '22023', message = 'invalid_vote'; end if;
  select option_ids into existing from public.episode_poll_votes
    where poll_key = p_poll_key and voter_id = p_voter_id;
  if found then return jsonb_build_object('alreadyVoted', true, 'optionIds', existing); end if;
  perform 1 from public.episode_poll_state where poll_key = p_poll_key and status = 'open' for share;
  if not found then raise exception using errcode = 'P0001', message = 'poll_not_open'; end if;
  insert into public.episode_poll_votes (poll_key, voter_id, option_ids)
    values (p_poll_key, p_voter_id, p_option_ids)
    on conflict (poll_key, voter_id) do nothing;
  select option_ids into existing from public.episode_poll_votes
    where poll_key = p_poll_key and voter_id = p_voter_id;
  return jsonb_build_object('optionIds', existing);
end;
$$;

create or replace function public.episode_poll_results(
  p_poll_key text, p_correct_option_ids text[], p_pin text
)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare result jsonb;
begin
  if not public.episode_poll_verify_pin(p_pin) then
    raise exception using errcode = 'P0001', message = 'wrong_pin';
  end if;
  select jsonb_build_object(
    'total', count(*),
    'exactCorrect', count(*) filter (
      where cardinality(p_correct_option_ids) > 0
      and option_ids @> p_correct_option_ids and option_ids <@ p_correct_option_ids
    ),
    'counts', coalesce((select jsonb_object_agg(option_id, n)
      from (select selected.option_id, count(*) as n
        from public.episode_poll_votes v cross join lateral unnest(v.option_ids) selected(option_id)
        where v.poll_key = p_poll_key group by selected.option_id) counts), '{}'::jsonb)
  ) into result from public.episode_poll_votes where poll_key = p_poll_key;
  return result;
end;
$$;

revoke all on function public.episode_poll_get_state(text), public.episode_poll_host_action(text, text, text),
  public.episode_poll_vote(text, text, text[]), public.episode_poll_results(text, text[], text),
  public.episode_poll_verify_pin(text)
  from public;
grant execute on function public.episode_poll_get_state(text), public.episode_poll_host_action(text, text, text),
  public.episode_poll_vote(text, text, text[]), public.episode_poll_results(text, text[], text),
  public.episode_poll_verify_pin(text)
  to anon, authenticated, service_role;
