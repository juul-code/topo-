alter table public.topo_questions
  add column if not exists is_custom boolean not null default false;

drop policy if exists "Topo admins can update leaderboard scores" on public.leaderboard_scores;
drop policy if exists "Topo admins can delete leaderboard scores" on public.leaderboard_scores;
create policy "Topo admins can update leaderboard scores"
  on public.leaderboard_scores for update to authenticated
  using (public.is_topo_admin())
  with check (public.is_topo_admin());
create policy "Topo admins can delete leaderboard scores"
  on public.leaderboard_scores for delete to authenticated
  using (public.is_topo_admin());

grant update, delete on public.leaderboard_scores to authenticated;
