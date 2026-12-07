-- AE-01 (#1346) finding F1: remove table privileges nothing uses.
--
-- Evidence (production catalogue, 30 Nov 2026): `anon` held every table
-- privilege on 29 legacy public tables (27 with TRUNCATE) and `authenticated`
-- held TRUNCATE on 30. Row access was already closed by RLS (`anon` has no
-- applicable policy anywhere), but RLS does not govern TRUNCATE, TRIGGER or
-- REFERENCES, and a privilege that is not needed is one more thing a future
-- policy mistake can widen.
--
-- What this changes
--   * `anon`: all privileges on every table, view and materialised view in
--     `public`. The public portal reads salon facts through the five
--     anon-executable RPCs (`get_public_*`, `booking_policy_runtime*`), none
--     of which depends on a table privilege of the caller (they are SECURITY
--     DEFINER).
--   * `authenticated`: TRUNCATE, TRIGGER and REFERENCES on every table in
--     `public`. SELECT, INSERT, UPDATE and DELETE are untouched, so every
--     RLS policy and RPC keeps working exactly as before.
--   * Default privileges for objects this role creates in `public`: the same
--     two revokes, so a future table does not inherit them.
--
-- What this does not change: `service_role`, `postgres`, function EXECUTE
-- grants, sequences, other schemas, policies, and any default privileges held
-- by roles other than the one running this migration (check `pg_default_acl`).
--
-- Idempotent: REVOKE of an absent privilege is a no-op.
-- Recovery: docs/plans/active/2026-11-30-ae-01-table-privilege-removal.md
-- (the GRANT statements that restore the previous state).

do $$
declare
  r record;
begin
  for r in
    select n.nspname, c.relname, c.relkind
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relkind in ('r', 'p', 'v', 'm', 'f')
  loop
    execute format('revoke all on table %I.%I from anon', r.nspname, r.relname);
    if r.relkind in ('r', 'p') then
      execute format(
        'revoke truncate, trigger, references on table %I.%I from authenticated',
        r.nspname, r.relname
      );
    end if;
  end loop;
end
$$;

alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public
  revoke truncate, trigger, references on tables from authenticated;
