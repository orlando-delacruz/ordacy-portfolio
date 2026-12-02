-- Removes the client-project/concept-demo discriminator. Every project is real,
-- permissioned work now, so the app no longer stores or asks for a type.
-- Safe to run once on the live database. Never run schema.sql on live.
begin;

alter table public.projects drop column if exists type;

commit;
