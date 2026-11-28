-- Run against an isolated database after applying the migration.
begin;
set local role anon;
do $$
declare
  result jsonb;
  denied boolean := false;
  action text;
begin
  foreach action in array array['open', 'pause', 'reset', 'reveal', 'end-live'] loop
    denied := false;
    begin
      perform public.episode_poll_host_action('ep005:round-1', action, 'wrong');
    exception when raise_exception then
      denied := sqlerrm = 'wrong_pin';
    end;
    if not denied then raise exception 'wrong PIN accepted for %', action; end if;
  end loop;
  perform public.episode_poll_host_action('ep005:round-1', 'open', '1026');
  perform public.episode_poll_host_action('ep006:round-1', 'open', '1026');
  perform public.episode_poll_vote('ep005:round-1', 'device-000000000001', array['b', 'c']);
  perform public.episode_poll_vote('ep005:round-1', 'device-000000000002', array['b']);
  result := public.episode_poll_vote('ep005:round-1', 'device-000000000001', array['a']);
  if result->'optionIds' <> '["b","c"]'::jsonb then raise exception 'duplicate vote changed'; end if;
  perform public.episode_poll_vote('ep006:round-1', 'device-000000000001', array['a']);
  result := public.episode_poll_results('ep005:round-1', array['b', 'c'], '1026');
  if result->>'total' <> '2' or result->>'exactCorrect' <> '1'
    or result->'counts' <> '{"b":2,"c":1}'::jsonb
    then raise exception 'incorrect multi-select totals: %', result; end if;
  result := public.episode_poll_results('ep006:round-1', array['a'], '1026');
  if result->>'total' <> '1' or result->'counts' <> '{"a":1}'::jsonb
    then raise exception 'poll keys are not isolated: %', result; end if;
  perform public.episode_poll_host_action('ep005:round-1', 'pause', '1026');
  denied := false;
  begin
    perform public.episode_poll_vote('ep005:round-1', 'device-000000000003', array['a']);
  exception when raise_exception then denied := sqlerrm = 'poll_not_open';
  end;
  if not denied then raise exception 'paused poll accepted a vote'; end if;
  perform public.episode_poll_host_action('ep005:round-1', 'end-live', '1026');
  if public.episode_poll_get_state('ep005:round-2')->>'liveEnded' <> 'true'
    or public.episode_poll_get_state('ep006:round-1')->>'liveEnded' <> 'false'
    then raise exception 'end-live is not episode-scoped'; end if;
  if has_table_privilege('anon', 'public.episode_poll_votes', 'select')
    or has_table_privilege('anon', 'public.episode_poll_state', 'update')
    then raise exception 'direct table access granted'; end if;
end;
$$;
rollback;
