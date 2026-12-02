-- Phase 07: public like counter, safe to run once on the live database.
-- Never run supabase/schema.sql on live: it drops every table.
begin;

create table if not exists public.likes (
  visitor_id uuid primary key,
  ip_hash text not null,
  liked boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists likes_ip_created_idx
  on public.likes (ip_hash, created_at desc);
create index if not exists likes_liked_idx
  on public.likes (liked) where liked = true;

alter table public.likes enable row level security;
revoke all on public.likes from anon, authenticated;
grant all on public.likes to service_role;

commit;
