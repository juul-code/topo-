alter table public.topo_quiz_sessions
  add column if not exists leaderboard_submitted_at timestamptz;

create or replace function public.submit_topo_score(p_session_id uuid, p_player_name text)
returns table (score_id bigint, area text, player_name text, score integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_session public.topo_quiz_sessions%rowtype;
  v_name text;
  v_score_id bigint;
begin
  select * into v_session
  from public.topo_quiz_sessions
  where id = p_session_id
  for update;

  if not found or v_session.finished_at is null or v_session.expires_at <= now() then
    raise exception 'Quizsessie is niet afgerond of verlopen.';
  end if;
  if v_session.leaderboard_submitted_at is not null then
    raise exception 'Deze score is al ingediend.';
  end if;

  v_name := left(btrim(coalesce(p_player_name, 'Speler')), 24);
  if v_name = '' then v_name := 'Speler'; end if;

  insert into public.leaderboard_scores(area, name, score)
  values (v_session.area, v_name, v_session.score)
  returning id into v_score_id;

  update public.topo_quiz_sessions
  set leaderboard_submitted_at = now()
  where id = p_session_id;

  return query select v_score_id, v_session.area, v_name, v_session.score;
end;
$$;

revoke all on function public.submit_topo_score(uuid, text) from public, anon, authenticated;
grant execute on function public.submit_topo_score(uuid, text) to service_role;
