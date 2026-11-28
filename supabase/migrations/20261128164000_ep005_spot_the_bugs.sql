-- Keep legacy single-choice votes; multiple selections are one immutable submission.
alter table public.polls
  add column allow_multiple boolean not null default false,
  add column correct_option_ids text[] not null default '{}';
alter table public.poll_votes
  alter column option_id drop not null,
  add column option_ids text[];

create function public.poll_choice_ids_valid(ids text[], options jsonb, allow_empty boolean)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select ids is not null
    and coalesce(array_ndims(ids), 1) = 1
    and (allow_empty or cardinality(ids) > 0)
    and not exists (
      select 1 from unnest(ids) as selected(id)
      where id is null or not exists (
        select 1 from jsonb_array_elements(options) as choice
        where choice->>'id' = selected.id
      )
    )
    and cardinality(ids) = (select count(distinct id) from unnest(ids) as selected(id));
$$;

create function public.poll_options_valid(options jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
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
    select count(distinct choice->>'id') from jsonb_array_elements(options) as choice
  );
end;
$$;

alter table public.polls
  add constraint polls_options_valid check (public.poll_options_valid(options)),
  add constraint polls_correct_choices_valid
    check (public.poll_choice_ids_valid(correct_option_ids, options, true));
alter table public.poll_votes add constraint poll_votes_selection_shape check (
  (option_id is not null and option_ids is null)
  or (option_id is null and option_ids is not null)
);

create function public.validate_poll_submission()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  poll public.polls;
begin
  if tg_op = 'UPDATE' then
    if old.option_ids is not null then
      raise exception using errcode = '23514', message = 'poll_submission_immutable';
    end if;
    if new.poll_id is distinct from old.poll_id
      or new.participant_hash is distinct from old.participant_hash then
      raise exception using errcode = '23514', message = 'poll_participant_immutable';
    end if;
  end if;
  -- Serialize submissions against host edits to the question, options and answer key.
  select * into poll from public.polls where id = new.poll_id for share;
  if not found then
    raise exception using errcode = '23503', message = 'poll_not_found';
  end if;
  if poll.allow_multiple then
    if poll.status not in ('live', 'open') then
      raise exception using errcode = '23514', message = 'poll_multiple_closed';
    end if;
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

create trigger poll_submission_validation before insert or update on public.poll_votes
for each row execute function public.validate_poll_submission();

create function public.prevent_voted_poll_edits()
returns trigger
language plpgsql
set search_path = ''
as $$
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

create or replace function public.poll_result_counts(p_poll_id uuid)
returns table (option_id text, vote_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select selected.id, count(*)::bigint
  from public.poll_votes as v
  cross join lateral unnest(coalesce(v.option_ids, array[v.option_id])) as selected(id)
  where v.poll_id = p_poll_id
  group by selected.id;
$$;

-- One snapshot supplies option ticks, voter total and EXACT-set correctness to the service API.
create function public.poll_multiple_results(p_poll_id uuid)
returns table (option_id text, vote_count bigint, voter_count bigint, exact_correct_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  with votes as (
    select v.option_ids from public.poll_votes v where v.poll_id = p_poll_id
  ), totals as (
    select count(*) as voters,
      count(*) filter (where v.option_ids @> p.correct_option_ids
        and v.option_ids <@ p.correct_option_ids) as exact_correct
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

-- Retire the old green rounds without deleting their historical votes.
update public.polls set status = 'closed', updated_at = now()
where slug in ('ep005-green-pr', 'ep005-green-pr-revote');

insert into public.polls (
  slug, episode_number, title, question, options, status, results_revealed,
  allow_multiple, correct_option_ids
)
select slug, 5, title,
  'Select ALL the real security issues ☑️ (pick as many as you want)',
  '[
    {"id":"a","label":"SQL injection in the order lookup (line 8)","description":""},
    {"id":"b","label":"SQL injection through the sort parameter (line 10)","description":""},
    {"id":"c","label":"Any logged-in user can read anyone''s order (lines 2–8)","description":""},
    {"id":"d","label":"Customer notes can hijack the AI summary (lines 12–14)","description":""},
    {"id":"e","label":"Auth tokens end up in the logs (line 4)","description":""},
    {"id":"f","label":"Keeping the DB connection string in an env variable is insecure (line 6)","description":""}
  ]'::jsonb, 'draft', false, true, array['b','c','d','e']
from (values
  ('ep005-spot-the-bugs', 'Round 1: Spot the Bugs'),
  ('ep005-spot-the-bugs-final', 'Round 2: Spot the Bugs — Now You Know')
) as rounds(slug, title)
on conflict (slug) do nothing;
