# AE-01 table privilege removal (F1)

**Status:** Prepared, not applied. Owner decision 1A recorded 30 November 2026 on the programme thread; applying to production needs a separate, explicit authorisation.
**Issue:** [#1346](https://github.com/leamonline/Smarter-dog-bookings/issues/1346)
**Evidence:** [AE-01 classification](../../research/2026-11-30-ae-01-privilege-classification.md) (finding F1)
**Migration:** `supabase/migrations/20261207200000_revoke_unneeded_table_privileges.sql`
**Tests:** `supabase/tests/272_table_privilege_removal.test.sql`; `020_rls_isolation.test.sql` changed (see below)
**Last verified:** 30 November 2026 (repository and a scratch PostgreSQL 16 only; nothing run against Supabase). Migration re-stamped to `20261207200000` on 7 December 2026 so it sorts after every merged migration; the SQL is unchanged.

## Goal

Remove table privileges nothing uses, so row protection no longer rests on RLS alone for the privileges RLS cannot govern.

## What changes

| Role | Removed | Kept |
|---|---|---|
| `anon` | Every privilege on every table, view and materialised view in `public` | EXECUTE on the five public read RPCs (unchanged) |
| `authenticated` | `TRUNCATE`, `TRIGGER`, `REFERENCES` on every table in `public` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` (RLS still decides rows) |
| New `public` tables created by the migration role | Same two revokes applied to default privileges | Everything else |

## Dependency analysis

| Possible dependant | Finding |
|---|---|
| Customer portal before sign-in | Customer hooks that touch a table (`useCustomerSignupGate`, `useCustomerProfileGate`) read `humans` after sign-in, as `authenticated`. Pre-login calls are RPCs. `anon` already has no policy, so those reads would return nothing today |
| Website (`website/`) | No Supabase table access found in `website/src` |
| Staff dashboard, realtime | Authenticated only; `SELECT` is kept. Realtime change feeds need `SELECT`, not the removed privileges |
| Edge Functions | Use `service_role`, untouched. The two `truncate` hits in functions are text truncation, not SQL |
| Migrations and triggers | Run as `postgres`. No migration or function body issues `TRUNCATE` as `authenticated` (searched `supabase/migrations`) |
| Foreign keys | Created by `postgres`; `REFERENCES` for `authenticated` is not needed |
| pgTAP | `020_rls_isolation` asserted that `anon` reads zero rows. With no privilege the read now fails with `42501`, so the assertion became `throws_ok`. Other `anon` tests only call RPCs and were not touched |
| Supabase Studio, dashboard, backups | Use `postgres` or `supabase_admin` |

Behavioural change to expect: an `anon` table read now returns an error (`42501`) instead of an empty set. Nothing in the repository does that deliberately.

## Not covered

- Default privileges held by roles other than the migration role (for example `supabase_admin`). The migration cannot change them from a hosted `postgres` login. The production catalogue shows only 29 of 71 tables with `anon` grants (the legacy ones), which suggests new tables are already created closed. Confirm with the query below.
- Sequence privileges, function `EXECUTE` defaults (`PUBLIC`) and views' `security_invoker` settings. Separate review.
- Tables outside `public` (`storage`, `auth`, `realtime`).

## Owner-run read-only queries (before and after)

Run through a technically enforced read-only connection only. They read catalogue metadata, not customer rows.

```sql
-- 1. Snapshot for recovery. Save the output with the change record.
select format('grant %s on table public.%I to %s;',
              string_agg(privilege_type, ', ' order by privilege_type),
              table_name, grantee) as restore_statement
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
group by table_name, grantee
order by table_name, grantee;

-- 2. Default privileges still open to the API roles.
select pg_get_userbyid(defaclrole) as owner_role,
       defaclobjtype, defaclacl
from pg_default_acl
where defaclnamespace = 'public'::regnamespace;

-- 3. After applying: nothing left for anon, nothing risky for authenticated.
select grantee, privilege_type, count(*)
from information_schema.role_table_grants
where table_schema = 'public'
  and (grantee = 'anon'
       or (grantee = 'authenticated'
           and privilege_type in ('TRUNCATE', 'TRIGGER', 'REFERENCES')))
group by 1, 2;
-- Expect zero rows.
```

## Rollout

1. Merge nothing yet. The `migrations-applied` check will block this pull request until production has the migration.
2. Owner authorises the named production workflow ([migrations.md](../../migrations.md), ADR 006) with the exact file and head SHA.
3. Run query 1, then apply, then run queries 2 and 3. Record the output.
4. Smoke test: customer sign-in, a customer booking and a staff booking on a day with capacity, and the public website holiday card.
5. Merge.

Compatibility (G3): no application code depends on the migration, and the application does not depend on the removed privileges, so old and new clients are both safe in either order.

## Recovery (G4)

Forward fix: run the statements saved from query 1. They restore each role's exact previous privileges per table. Without the snapshot, the broad fallback is:

```sql
grant select, insert, update, delete on all tables in schema public to authenticated;
```

and, only if a deliberate reason emerges, per-table grants to `anon`. Do not restore `TRUNCATE`, `TRIGGER`, `REFERENCES` or blanket `anon` access without a recorded reason.

## Separate small packages (not in this change)

| Package | Scope |
|---|---|
| F2a telemetry ownership | `log_funnel_event` and `log_booking_denial` accept an unvalidated `p_human_id`. Bind it to the caller or drop it |
| F2b bounded input | Cap `p_reason_detail`, `p_source`, `p_slot` and similar on `log_booking_denial`; confirm column constraints |
| N1 negative authorisation tests | Highest-risk functions first (see the classification note) |
