-- Phase 09: public view counter, safe to run once on the live database.
-- Never run supabase/schema.sql on live: it drops every table.
begin;

create table if not exists public.views (
  visitor_id uuid not null,
  bucket_start timestamptz not null,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  primary key (visitor_id, bucket_start)
);

create index if not exists views_ip_created_idx
  on public.views (ip_hash, created_at desc);

alter table public.views enable row level security;
revoke all on public.views from anon, authenticated;
grant all on public.views to service_role;

commit;
