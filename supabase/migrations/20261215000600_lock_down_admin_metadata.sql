alter table public.topo_admins enable row level security;
revoke all on table public.topo_admins from public, anon, authenticated;
revoke all on table public.topo_questions from public, anon;
