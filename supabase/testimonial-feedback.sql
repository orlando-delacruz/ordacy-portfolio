-- Phase 08: public testimonial submissions + admin review, safe to run once on
-- the live database. Never run supabase/schema.sql on live: it drops every table.
begin;

-- Allow the new rejected state while keeping existing pending/approved rows.
do $$
declare constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    where conrelid = 'public.testimonials'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%status%'
  loop
    execute format(
      'alter table public.testimonials drop constraint %I',
      constraint_name
    );
  end loop;
end $$;

alter table public.testimonials
  add constraint testimonials_status_check
  check (status in ('pending', 'approved', 'rejected'));

alter table public.testimonials
  add column if not exists consent boolean not null default false;

create table if not exists public.feedback_throttle (
  ip_hash text primary key,
  window_start timestamptz not null,
  request_count integer not null
);

alter table public.feedback_throttle enable row level security;
revoke all on public.feedback_throttle from anon, authenticated;
grant all on public.feedback_throttle to service_role;

commit;
