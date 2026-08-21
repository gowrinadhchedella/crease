-- Extensions
create extension if not exists pgcrypto;

-- Base table/sequence/routine privileges for the anon/authenticated/service_role
-- roles. RLS policies (added per-table in 0017) only ever get evaluated once a
-- role already has the underlying GRANT — without this, every query fails
-- with "permission denied for table ..." before RLS is even consulted.
-- Applies to the tables created by every migration that follows, since
-- ALTER DEFAULT PRIVILEGES governs objects the `postgres` role creates from
-- here on.
grant usage on schema public to anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  grant usage, select on sequences to anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  grant execute on functions to anon, authenticated, service_role;
