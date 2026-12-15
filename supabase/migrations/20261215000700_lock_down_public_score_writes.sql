-- Final cutover: browser clients can read scores but cannot submit or alter them.
drop policy if exists "Anyone can submit a leaderboard score" on public.leaderboard_scores;
revoke insert, update, delete on public.leaderboard_scores from anon, authenticated;
grant select on public.leaderboard_scores to anon, authenticated;
-- Admin updates/deletes remain protected by the is_topo_admin() RLS policies.
grant update, delete on public.leaderboard_scores to authenticated;
grant insert, select on public.leaderboard_scores to service_role;
