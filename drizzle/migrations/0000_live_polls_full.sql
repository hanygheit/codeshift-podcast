create extension if not exists pgcrypto;

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  episode_number integer check (episode_number is null or episode_number between 1 and 999),
  title text not null check (char_length(title) between 1 and 160),
  question text not null check (char_length(question) between 1 and 500),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6),
  status text not null default 'draft' check (status in ('draft', 'live', 'open', 'closed')),
  results_revealed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index polls_single_live_idx on public.polls ((status)) where status = 'live';

create table public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  participant_hash text not null,
  option_id text,
  network_hash text,
  option_ids text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (poll_id, participant_hash)
);

create index poll_votes_poll_id_idx on public.poll_votes (poll_id);
create index poll_votes_network_idx on public.poll_votes (poll_id, network_hash, created_at) where network_hash is not null;

grant all on public.polls, public.poll_votes to service_role;
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
revoke all on public.polls, public.poll_votes from anon, authenticated;

create function public.enforce_poll_vote_spacing()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.updated_at < old.updated_at + interval '1 second' then
    raise exception using errcode = 'P0001', message = 'poll_vote_rate_limited';
  end if;
  return new;
end;
$$;
create trigger poll_vote_spacing before update on public.poll_votes
for each row execute function public.enforce_poll_vote_spacing();

create function public.enforce_poll_vote_network_limit()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.network_hash is null then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended(new.poll_id::text || ':' || new.network_hash, 0));
  if (select count(*) from public.poll_votes as v where v.poll_id = new.poll_id
      and v.network_hash = new.network_hash and v.created_at > now() - interval '10 minutes') >= 15 then
    raise exception using errcode = 'P0001', message = 'poll_network_rate_limited';
  end if;
  if (select count(*) from public.poll_votes as v where v.poll_id = new.poll_id
      and v.network_hash = new.network_hash) >= 100 then
    raise exception using errcode = 'P0001', message = 'poll_network_rate_limited';
  end if;
  return new;
end;
$$;
create trigger poll_vote_network_limit before insert on public.poll_votes
for each row execute function public.enforce_poll_vote_network_limit();
revoke all on function public.enforce_poll_vote_spacing() from public, anon, authenticated;
revoke all on function public.enforce_poll_vote_network_limit() from public, anon, authenticated;

create function public.poll_result_counts(p_poll_id uuid)
returns table (option_id text, vote_count bigint)
language sql stable security definer set search_path = '' as $$
  select selected.id, count(*)::bigint
  from public.poll_votes as v
  cross join lateral unnest(coalesce(v.option_ids, array[v.option_id])) as selected(id)
  where v.poll_id = p_poll_id
  group by selected.id;
$$;
revoke all on function public.poll_result_counts(uuid) from public, anon, authenticated;
grant execute on function public.poll_result_counts(uuid) to service_role;

create table public.poll_private_settings (
  id boolean primary key default true check (id),
  salt text not null
);
alter table public.poll_private_settings enable row level security;
revoke all on public.poll_private_settings from public, anon, authenticated;
insert into public.poll_private_settings (salt)
values (replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));

create function public.poll_private_hash(p_value text)
returns text language sql stable security definer set search_path = '' as $$
  select encode(sha256(convert_to(s.salt || ':' || p_value, 'UTF8')), 'hex')
  from public.poll_private_settings as s;
$$;

create function public.poll_client_network()
returns text language plpgsql stable set search_path = '' as $$
declare
  headers jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
  address text;
  ip inet;
begin
  address := lower(trim(coalesce(
    headers ->> 'cf-connecting-ip',
    headers ->> 'x-real-ip',
    split_part(headers ->> 'x-forwarded-for', ',', 1)
  )));
  if address is null or address = '' then return null; end if;
  if address ~ '(\d{1,3}\.){3}\d{1,3}$' then
    return substring(address from '((?:\d{1,3}\.){3}\d{1,3})$');
  end if;
  begin
    ip := address::inet;
  exception when others then
    return null;
  end;
  return network(set_masklen(ip, 64))::text;
end;
$$;

create function public.get_open_poll(p_slug text, p_voter text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_poll public.polls;
  v_vote text;
  v_counts jsonb;
begin
  select * into v_poll from public.polls as p where p.slug = p_slug and p.status <> 'draft';
  if not found then return jsonb_build_object('poll', null); end if;
  if p_voter ~ '^[A-Za-z0-9-]{16,100}$' then
    select v.option_id into v_vote from public.poll_votes as v
    where v.poll_id = v_poll.id and v.participant_hash = public.poll_private_hash('voter:' || p_voter);
  end if;
  if (v_poll.status = 'open' and v_vote is not null) or v_poll.results_revealed then
    select coalesce(jsonb_agg(jsonb_build_object('optionId', c.option_id, 'count', c.vote_count)), '[]'::jsonb)
    into v_counts from public.poll_result_counts(v_poll.id) as c;
  end if;
  return jsonb_strip_nulls(jsonb_build_object(
    'poll', jsonb_build_object('slug', v_poll.slug, 'status', v_poll.status),
    'myVote', v_vote, 'counts', v_counts));
end;
$$;

create function public.cast_open_poll_vote(p_slug text, p_option text, p_voter text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_poll public.polls;
  v_participant text;
  v_network text;
  v_existing text;
begin
  if p_voter is null or p_voter !~ '^[A-Za-z0-9-]{16,100}$' then
    raise exception using errcode = 'P0001', message = 'poll_invalid_voter';
  end if;
  select * into v_poll from public.polls as p where p.slug = p_slug and p.status = 'open';
  if not found then raise exception using errcode = 'P0001', message = 'poll_not_open'; end if;
  if not exists (select 1 from jsonb_array_elements(v_poll.options) as o where o ->> 'id' = p_option) then
    raise exception using errcode = 'P0001', message = 'poll_invalid_option';
  end if;
  v_participant := public.poll_private_hash('voter:' || p_voter);
  select v.option_id into v_existing from public.poll_votes as v
  where v.poll_id = v_poll.id and v.participant_hash = v_participant;
  if v_existing is null then
    v_network := public.poll_client_network();
    insert into public.poll_votes (poll_id, participant_hash, option_id, network_hash)
    values (v_poll.id, v_participant, p_option,
      case when v_network is null then null
        else public.poll_private_hash('network:' || to_char(now() at time zone 'utc', 'YYYY-MM-DD') || ':' || v_network) end)
    on conflict (poll_id, participant_hash) do nothing;
  end if;
  return public.get_open_poll(p_slug, p_voter)
    || jsonb_build_object(case when v_existing is null then 'voted' else 'alreadyVoted' end, true);
end;
$$;

revoke all on function public.poll_private_hash(text) from public, anon, authenticated;
revoke all on function public.poll_client_network() from public, anon, authenticated;
revoke all on function public.get_open_poll(text, text) from public;
revoke all on function public.cast_open_poll_vote(text, text, text) from public;
grant execute on function public.get_open_poll(text, text) to anon, authenticated, service_role;
grant execute on function public.cast_open_poll_vote(text, text, text) to anon, authenticated, service_role;

alter table public.polls
  add column allow_multiple boolean not null default false,
  add column correct_option_ids text[] not null default '{}',
  add column window_minutes integer not null default 15 check (window_minutes between 1 and 120),
  add column closes_at timestamptz;

create function public.poll_choice_ids_valid(ids text[], options jsonb, allow_empty boolean)
returns boolean language sql immutable set search_path = '' as $$
  select ids is not null
    and coalesce(array_ndims(ids), 1) = 1
    and (allow_empty or cardinality(ids) > 0)
    and not exists (
      select 1 from unnest(ids) as selected(id)
      where id is null or not exists (
        select 1 from jsonb_array_elements(options) as choice where choice->>'id' = selected.id))
    and cardinality(ids) = (select count(distinct id) from unnest(ids) as selected(id));
$$;

create function public.poll_options_valid(options jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if jsonb_typeof(options) is distinct from 'array' then return false; end if;
  if jsonb_array_length(options) not between 2 and 6 then return false; end if;
  return not exists (
    select 1 from jsonb_array_elements(options) as choice
    where jsonb_typeof(choice) is distinct from 'object'
      or jsonb_typeof(choice->'id') is distinct from 'string'
      or coalesce(choice->>'id', '') !~ '^[a-z0-9-]{1,32}$'
      or jsonb_typeof(choice->'label') is distinct from 'string'
      or char_length(coalesce(choice->>'label', '')) not between 1 and 100
      or btrim(coalesce(choice->>'label', '')) = ''
      or jsonb_typeof(choice->'description') is distinct from 'string'
      or char_length(coalesce(choice->>'description', '')) > 260
  ) and jsonb_array_length(options) = (
    select count(distinct choice->>'id') from jsonb_array_elements(options) as choice);
end;
$$;

alter table public.polls
  add constraint polls_options_valid check (public.poll_options_valid(options)),
  add constraint polls_correct_choices_valid check (public.poll_choice_ids_valid(correct_option_ids, options, true));
alter table public.poll_votes add constraint poll_votes_selection_shape check (
  (option_id is not null and option_ids is null) or (option_id is null and option_ids is not null));

create function public.validate_poll_submission()
returns trigger language plpgsql set search_path = '' as $$
declare poll public.polls;
begin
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
    if new.poll_id is distinct from old.poll_id or new.participant_hash is distinct from old.participant_hash then
      raise exception using errcode = '23514', message = 'poll_participant_immutable';
    end if;
  end if;
  if poll.allow_multiple then
    if new.option_id is not null or not public.poll_choice_ids_valid(new.option_ids, poll.options, false) then
      raise exception using errcode = '23514', message = 'poll_invalid_multiple_choices';
    end if;
  elsif new.option_ids is not null or new.option_id is null
    or not public.poll_choice_ids_valid(array[new.option_id], poll.options, false) then
    raise exception using errcode = '23514', message = 'poll_invalid_single_choice';
  end if;
  return new;
end;
$$;
create trigger poll_submission_validation before insert or update on public.poll_votes
for each row execute function public.validate_poll_submission();

create function public.prevent_voted_poll_edits()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (new.options is distinct from old.options
      or new.allow_multiple is distinct from old.allow_multiple
      or new.correct_option_ids is distinct from old.correct_option_ids)
    and exists (select 1 from public.poll_votes where poll_id = old.id) then
    raise exception using errcode = '23514', message = 'poll_has_votes';
  end if;
  return new;
end;
$$;
create trigger poll_protect_submissions before update on public.polls
for each row execute function public.prevent_voted_poll_edits();

create function public.poll_multiple_results(p_poll_id uuid)
returns table (option_id text, vote_count bigint, voter_count bigint, exact_correct_count bigint)
language sql stable security definer set search_path = '' as $$
  with votes as (
    select v.option_ids from public.poll_votes v where v.poll_id = p_poll_id
  ), totals as (
    select count(*) as voters,
      count(*) filter (where v.option_ids @> p.correct_option_ids and v.option_ids <@ p.correct_option_ids) as exact_correct
    from votes v cross join public.polls p where p.id = p_poll_id
  )
  select choice->>'id',
    (select count(*) from votes where option_ids @> array[choice->>'id']),
    totals.voters, totals.exact_correct
  from public.polls p cross join lateral jsonb_array_elements(p.options) choice
  cross join totals where p.id = p_poll_id;
$$;

revoke all on function public.poll_choice_ids_valid(text[], jsonb, boolean),
  public.poll_options_valid(jsonb), public.validate_poll_submission(),
  public.prevent_voted_poll_edits(), public.poll_multiple_results(uuid)
  from public, anon, authenticated;
grant execute on function public.poll_choice_ids_valid(text[], jsonb, boolean),
  public.poll_options_valid(jsonb), public.poll_multiple_results(uuid) to service_role;

create table public.poll_host_login_attempts (
  ip_hash text primary key check (ip_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  wrong_attempts integer not null check (wrong_attempts between 0 and 5)
);
grant all on public.poll_host_login_attempts to service_role;
alter table public.poll_host_login_attempts enable row level security;
revoke all on public.poll_host_login_attempts from public, anon, authenticated;

create function public.poll_host_login_attempt(p_ip_hash text, p_correct boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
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

create function public.poll_window_mutate(
  p_poll_id uuid, p_operation text, p_timed boolean default true, p_window_minutes integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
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
    update public.polls set status = 'closed', updated_at = checked_at where status = 'live' and id <> p_poll_id;
    update public.polls
      set status = 'live', results_revealed = false, updated_at = checked_at,
          window_minutes = coalesce(p_window_minutes, window_minutes),
          closes_at = case when p_operation = 'open-window' or coalesce(p_timed, true)
              or allow_multiple or cardinality(correct_option_ids) > 0 then
            checked_at + make_interval(mins => coalesce(p_window_minutes, window_minutes))
            else null end
      where id = p_poll_id returning * into poll;
  elsif p_operation in ('close', 'close-window') then
    update public.polls set status = 'closed', updated_at = checked_at where id = p_poll_id returning * into poll;
  elsif p_operation = 'extend-window' then
    if poll.status <> 'live' or poll.closes_at is null or poll.closes_at <= checked_at then
      raise exception using errcode = '23514', message = 'poll_window_not_live';
    end if;
    update public.polls set closes_at = closes_at + interval '2 minutes', updated_at = checked_at
      where id = p_poll_id returning * into poll;
  elsif p_operation = 'reset-window' then
    update public.polls set status = 'draft', results_revealed = false,
      closes_at = null, updated_at = checked_at where id = p_poll_id returning * into poll;
  else
    raise exception using errcode = '22023', message = 'poll_invalid_window_operation';
  end if;
  return jsonb_build_object('poll', to_jsonb(poll), 'serverNow', checked_at);
end;
$$;
revoke all on function public.poll_window_mutate(uuid, text, boolean, integer) from public, anon, authenticated;
grant execute on function public.poll_window_mutate(uuid, text, boolean, integer) to service_role;

create function public.poll_window_clock()
returns timestamptz language plpgsql security definer set search_path = '' as $$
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

insert into public.polls (slug, episode_number, title, question, options, status, results_revealed) values
('ep003-agent-autonomy', 3, 'How Much Autonomy Would You Give an AI Coding Agent?',
 'How much autonomy would you give an AI Coding Agent on a real project today?',
 '[{"id":"a","label":"A — Suggest code only","description":"I implement the changes myself."},
   {"id":"b","label":"B — Separate branch","description":"The agent writes code; I review the changes."},
   {"id":"c","label":"C — Test & open a PR","description":"The agent prepares the work; a human approves."},
   {"id":"d","label":"D — Auto-merge within limits","description":"The agent can merge after required checks pass, under an explicitly authorized team policy."}]'::jsonb,
 'closed', false),
('ep004-first-architecture-decision', 4, 'You''re the Architect. What Would YOU Build?',
 'Your team is building a new E-Commerce platform. The CEO says: "We''re starting with 1,000 users, but we might reach 1 million. I want the system scalable, reliable, and ready for growth!" What''s your FIRST architectural decision?',
 '[{"id":"a","label":"A — Microservices first","description":"Start with Microservices for maximum scalability."},
   {"id":"b","label":"B — Modular Monolith","description":"Start with a Modular Monolith and evolve when needed."},
   {"id":"c","label":"C — Kubernetes from day one","description":"Build on Kubernetes from day one."},
   {"id":"d","label":"D — Ask more questions","description":"Ask more questions before choosing the architecture."}]'::jsonb,
 'open', false),
('ep005-green-pr', 5, 'The Code Works. Would You Approve It?',
 'An AI agent wrote the endpoint and every test passes. What do you do with the pull request?',
 '[{"id":"a","label":"A — Approve","description":"The tests are green and the agent says it''s ready."},
   {"id":"b","label":"B — Request changes","description":"Something is missing, even if the tests pass."},
   {"id":"c","label":"C — Ask one question first","description":"I need one answer before I decide."}]'::jsonb,
 'closed', false),
('ep005-green-pr-revote', 5, 'One Hour Later: Would You Approve It Now?',
 'Same pull request, one hour later. The AI wrote it and every test passes. What do you do now?',
 '[{"id":"a","label":"A — Approve","description":"The tests are green and the agent says it''s ready."},
   {"id":"b","label":"B — Request changes","description":"Something is missing, even if the tests pass."},
   {"id":"c","label":"C — Ask one question first","description":"I need one answer before I decide."}]'::jsonb,
 'closed', false)
on conflict (slug) do nothing;

insert into public.polls (slug, episode_number, title, question, options, status, results_revealed, allow_multiple, correct_option_ids)
select slug, 5, title,
  'Select ALL the real security issues ☑️ (pick as many as you want)',
  '[{"id":"a","label":"SQL injection in the order lookup (line 8)","description":""},
    {"id":"b","label":"SQL injection through the sort parameter (line 10)","description":""},
    {"id":"c","label":"Any logged-in user can read anyone''s order (lines 2–8)","description":""},
    {"id":"d","label":"Customer notes can hijack the AI summary (lines 12–14)","description":""},
    {"id":"e","label":"Auth tokens end up in the logs (line 4)","description":""},
    {"id":"f","label":"Keeping the DB connection string in an env variable is insecure (line 6)","description":""}]'::jsonb,
  'draft', false, true, array['b','c','d','e']
from (values
  ('ep005-spot-the-bugs', 'Round 1: Spot the Bugs'),
  ('ep005-spot-the-bugs-final', 'Round 2: Spot the Bugs — Now You Know')
) as rounds(slug, title)
on conflict (slug) do nothing;