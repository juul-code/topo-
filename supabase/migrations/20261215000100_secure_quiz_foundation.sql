-- Topo secure quiz foundation
-- Apply only after the Edge Function and frontend integration are ready.
create table if not exists public.topo_admins (
  email text primary key check (email = lower(btrim(email))),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.topo_admins (email, enabled)
values ('julian.d@mkcdeamstel.nl', true)
on conflict (email) do update set enabled = excluded.enabled;

create or replace function public.is_topo_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.topo_admins a
    where a.enabled
      and a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_topo_admin() from public;
grant execute on function public.is_topo_admin() to authenticated;

create table if not exists public.topo_questions (
  id uuid primary key default gen_random_uuid(),
  area text not null check (area in ('Nederland', 'Europa', 'De wereld')),
  kind text not null default 'multiple_choice' check (kind in ('multiple_choice', 'map')),
  prompt text not null check (char_length(prompt) between 1 and 500),
  answers jsonb not null default '[]'::jsonb,
  correct_index integer,
  hint text not null default '',
  country text,
  place text,
  map_x double precision,
  map_y double precision,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint topo_questions_payload_check check (
    (kind = 'multiple_choice'
      and jsonb_typeof(answers) = 'array'
      and jsonb_array_length(answers) = 4
      and correct_index between 0 and 3
      and map_x is null and map_y is null)
    or
    (kind = 'map'
      and jsonb_typeof(answers) = 'array'
      and jsonb_array_length(answers) = 0
      and correct_index is null
      and map_x is not null and map_y is not null
      and country is not null and place is not null)
  )
);

alter table public.topo_questions enable row level security;
drop policy if exists "Topo admins can read questions" on public.topo_questions;
drop policy if exists "Topo admins can add questions" on public.topo_questions;
drop policy if exists "Topo admins can update questions" on public.topo_questions;
drop policy if exists "Topo admins can delete questions" on public.topo_questions;
create policy "Topo admins can read questions"
  on public.topo_questions for select to authenticated
  using (public.is_topo_admin());
create policy "Topo admins can add questions"
  on public.topo_questions for insert to authenticated
  with check (public.is_topo_admin());
create policy "Topo admins can update questions"
  on public.topo_questions for update to authenticated
  using (public.is_topo_admin()) with check (public.is_topo_admin());
create policy "Topo admins can delete questions"
  on public.topo_questions for delete to authenticated
  using (public.is_topo_admin());

grant select, insert, update, delete on public.topo_questions to authenticated;
revoke all on public.topo_questions from anon;

create table if not exists public.topo_quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  area text not null check (area in ('Nederland', 'Europa', 'De wereld')),
  question_deck jsonb not null,
  current_index integer not null default 0,
  score integer not null default 0 check (score >= 0),
  streak integer not null default 0 check (streak >= 0),
  best_streak integer not null default 0 check (best_streak >= 0),
  correct_answers integer not null default 0 check (correct_answers >= 0),
  question_started_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '2 hours'),
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.topo_quiz_sessions enable row level security;
revoke all on public.topo_quiz_sessions from anon, authenticated;
grant all on public.topo_quiz_sessions to service_role;

-- A browser must never be able to submit, edit, or delete its own score.
drop policy if exists "Anyone can submit a leaderboard score" on public.leaderboard_scores;
revoke insert, update, delete on public.leaderboard_scores from anon, authenticated;
grant select on public.leaderboard_scores to anon, authenticated;
grant insert, select on public.leaderboard_scores to service_role;
