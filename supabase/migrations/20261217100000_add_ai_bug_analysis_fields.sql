-- AI analysis fields for bug reports.
alter table public.topo_bug_reports
  add column if not exists ai_status text not null default 'not_started'
    check (ai_status in ('not_started','analyzing','completed','error')),
  add column if not exists ai_analysis text,
  add column if not exists ai_reviewed_at timestamptz;
