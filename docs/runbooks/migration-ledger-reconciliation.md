# Migration-ledger reconciliation: staging and production (December 2026)

**Status:** Active. Nothing in this runbook has been executed.
**Authority:** Operator procedure for converging the staging and production
migration ledgers and releasing pull request #1384's database change.
**Written:** 5 December 2026, against `main@0fa883f` plus pull request #1384
head `3008712ee02950888bb6c88080adebf5618cb3bf`, integrated locally.

Every step that touches a hosted database needs a human with the authority
[`docs/migrations.md`](../migrations.md) describes. An agent session must not
run any of them. A step that is not explicitly marked read-only writes to a database.

## What is known, and how well

| Statement | Grade | Source |
| --- | --- | --- |
| The collection-claim migration is `20261128120000_staff_collection_notice_claims.sql` | Verified (repository) | file, pgTAP 268 |
| The London no-show-window migration is `20261130210000_no_show_window_through_london_today.sql` | Verified (repository) | file, pgTAP 272 |
| Pull request #1384's migration is `20261201160000_ios_customer_confirm_payment_reschedule.sql` | Verified (repository) | pull request head `3008712e` |
| Production has `20261128120000` and `20261130210000` | **Reported**, not verified here | owner report, 5 December 2026. Both are on `main`, and `main`'s required `migrations-applied` check passes only when production has applied a migration with the committed SQL. That supports the report but is not a ledger read |
| Production has `20261201230000_restrict_apply_whatsapp_booking_action_callers.sql` | Inferred | merged to `main` through the same required check (#1390) |
| Staging lacks `20261128120000` and `20261130210000` | **Verified**, 5 December 2026 | read-only staging ledger and catalog read (below): no ledger row, no `staff_collection_notice_claims` table or claim functions, and `no_show_count` is still the `20261124200000` body |
| Staging has `20261201160000` | **Verified**, 5 December 2026 | staging ledger row; the pull request body's 403 claim is out of date |
| Which head of `20261201160000` staging ran | **Verified: `3008712e`**, 5 December 2026 | SHA-256 of the recorded SQL is `55599824…` |
| Staging has `20261124200000_same_day_cancellation_is_no_show.sql` | **Verified: yes**, 5 December 2026, recorded SQL equal to the file (`3184980f…`) | staging ledger; `20261129120000` is recorded after it |
| Staging has `20261129120000`, `20261129120500`, `20261129121000`, `20261201230000` | **Verified: yes**, 5 December 2026 (`20261201230000` recorded SQL equals the file) | staging ledger |
| Staging also lacks `20261008120000_dog_size_check_todo`, `20261010210000_dog_size_check_refresh`, `20261113120000_preferred_contact_from_reminder_channels` and `20261121120000_staff_upload_dog_photos` | **Verified**, 5 December 2026 | staging ledger and catalog: none of their functions or the storage policy exist. All four are on `main`; none defines an object the iPhone migrations touch, and no later file redefines theirs |
| Staging-only ledger names (`prod_baseline`, `canonical_booking_statuses`, `contract_booking_statuses_v2`, `preserve_reconfirmed_booking_event`, `reconfirmed_from_customer_confirmation_v2`) and the skipped `expand_booking_statuses` | Documented | `docs/migrations.md`, staging catch-up of 5 October 2026 |
| Schema objects exist wherever a ledger row is missing | **Unknown** | the absence of a row is not evidence that an object is absent; step 2 checks |

The divergence may be wider than reported. Step 2 settles it, and the plan
below has a branch for each case that matters.

## Migration matrix

"Rows" are ledger rows in `supabase_migrations.schema_migrations`.

| Migration | Repository | Staging | Production | Capability | Depends on | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| `20261124200000_same_day_cancellation_is_no_show` | yes, SHA-256 `3184980f…fd032` (matches the production apply receipt in docs/migrations.md) | unknown (docs: not applied, 24 Nov) | applied 24 Nov (receipt) | same-day customer cancellation is a no-show; two in 12 months turn the deposit on | earlier history | **Promote to staging** if absent, followed by a re-apply of `20261129120000` (see step 3) |
| `20261128120000_staff_collection_notice_claims` | yes, `e5851a5a…0e511` | reported absent | reported applied | staff collection notices are claimed before sending, so a notice is not sent twice | earlier history only; defines new objects; not idempotent (`create table`, `create function`) | **Promote to staging** after an object-absence check |
| `20261128123000_staff_booking_revision` … `20261129121000_dehardcode_reminder_cron_urls` (4 files) | yes | unknown | applied (on `main`) | as their files say | earlier history | promote to staging if absent |
| `20261130210000_no_show_window_through_london_today` | yes, `892f75ed…af26327` | reported absent | reported applied | the no-show count runs only through London today | **`20261124200000`** (replaces three of its functions) | **Promote to staging** after `20261124200000` |
| `20261201160000_ios_customer_confirm_payment_reschedule` | yes (pull request only), `555998241…09792` at head `3008712e` | reported applied, head unknown | not applied | customer payment cannot be forged; Reconfirmed visits reschedule; Reconfirmed override requests can be filed and approved; new `confirm_customer_booking` | `20261129120000` (Reconfirmed in `cancel_booking_impl`), `20261124200000` (`emit_booking_update_event`), `20260728133020` | **Blocked** from production until `20261205120000` is reviewed with it. Do not edit: reported as recorded on staging |
| `20261201230000_restrict_apply_whatsapp_booking_action_callers` | yes, `9b1439d3…612918` | unknown | inferred applied | only staff and the service role may call `apply_whatsapp_booking_action` | `20260706120000` | promote to staging if absent |
| `20261205120000_ios_confirm_visit_and_approval_dates` | yes (this change only), `25726358…add4c8` | not applied | not applied | `confirm_customer_booking` confirms the whole visit, never one dated before London today, and keeps the customer's pending override request approvable; staff approval refuses a requested date that has passed; requests use London's date; the confirm takes its rows without waiting and only waits holding nothing, so it cannot deadlock with ordinary booking writes, the WhatsApp Confirm or the visit commands (pgTAP 277) | **`20261201160000` at head `3008712e`** (its precondition refuses an older body) | **Supersedes** the `confirm_customer_booking`, `request_customer_override_reschedule` and `decide_customer_override_reschedule_request` bodies of `20261201160000`. Rehearse on staging, then release with `20261201160000` |

Nothing here requires recording a migration as applied without running it.
Every promotion executes the committed file through the staging workflow,
which writes the ledger row in the same transaction. If step 2 finds an
object that already exists without its row, **stop**: that is the "equivalent
schema exists under a different version" case, and it needs an owner decision,
not a repair.

## Canonical order

The canonical order is filename order, with one acknowledged exception:

```
… 20261124200000 → 20261128120000 → 20261128123000 → 20261129120000 →
20261129120500 → 20261129121000 → 20261130210000 → 20261201160000 →
20261201230000 → 20261205120000
```

`20261201160000` reaches production **after** `20261201230000`, which is
already applied there. That is safe: the two files define no common object
(`20261201230000` replaces only `apply_whatsapp_booking_action`; `20261201160000`
never touches it), so the schema is the same in either order. It is recorded in
[`supabase/migration-ledger-exceptions.json`](../../supabase/migration-ledger-exceptions.json)
under `outOfOrder`. It is not renamed because it is recorded on staging.

`20261205120000` is in the same position relative to `20261206154954_cross_breed_signup.sql`,
which merged to main (and so reached production) after `20261205120000` was recorded on
staging. They define no common object (`20261206154954` defines only `signup_dog_photos`
and `submit_customer_signup`), so it is also listed under `outOfOrder` rather than renamed.

The ledgers converge when both hold one row per committed migration, by name,
with the committed SQL as the last recorded statement. Insertion order may
differ between the environments. Version order is the canonical order.

## Which head did staging run?

Three heads of `20261201160000` were pushed. Their SHA-256s:

| Head | File SHA-256 | `decide_customer_override_reschedule_request` |
| --- | --- | --- |
| `f32ceb1a` | `3c7408ca5354edfd959d8f3ce5162e41b62f0995f714ad9a59ca3fd235acc543` | not redefined (July body: Booked only) |
| `b383b262` | `93cd446276fc49aa94e6091e5e827cb0fb7a97cef720438aee9422981a8b2d2e` | not redefined (July body: Booked only) |
| `3008712e` (current) | `555998241c057bfafe87c7278328d1ff6f10876c54bc08a011afc0e5bce09792` | Booked or Reconfirmed |

The staging workflow stores the whole file as the last element of the row's
`statements`. Hash that element (step 2). If it is not `55599824…`, staging
ran an earlier head. That is the stop condition "an applied migration file
differs from the version that was executed". The **decision needed** is the
owner's: re-run the committed file on staging with the staging workflow's
`reapply` input (allowed there, and the original SQL stays in `statements` as
evidence). `20261205120000` refuses to apply until this is resolved, because
its precondition checks that the live approval function accepts Reconfirmed rows.

## Tools

- `npm run check:migrations`: filenames, duplicate versions and names, and
  since this change **a migration added behind `main`'s newest one** (CI
  passes `MIGRATIONS_BASE_REF`). Exceptions need reason and evidence in the
  manifest.
- `node scripts/migration-ledger.mjs --staging S.json --production P.json
  [--candidate a.sql,b.sql]`: compares the committed files with ledger
  exports. It reports gaps (an earlier file missing while a later one is applied),
  production ahead of staging, ledger rows with no file, recorded SQL that
  differs from the file or between the environments, and candidates not
  rehearsed on staging with the committed SQL. Exit 1 on any error. It never
  connects to a database. Recorded-SQL differences on ordinary rows are
  warnings (`--strict-content` makes them errors): only the hosted apply
  workflows store the whole file, and rows written by the CLI or the MCP
  store split statements. A release candidate always needs an exact match.

### Read-only ledger export

The query, the same columns the CI checks read:

```sql
select version, name, statements[array_upper(statements, 1)] as recorded_sql
  from supabase_migrations.schema_migrations
 order by version;
```

An authorised human runs it with a token for that project only (never paste a
token into a chat or a file in the repository):

```bash
curl -sS -X POST "https://api.supabase.com/v1/projects/$PROJECT_REF/database/query" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" \
  --data "$(jq -cn --arg q "$QUERY" '{query: $q}')" > "$ENV-ledger-$(date -u +%Y%m%dT%H%M%SZ).json"
```

Staging is `btjnxvgkpdbfrrqxvkfj`; production is `nlzhllhkigmsvrzduefz`. The
export holds migration SQL, not customer data, but keep it out of the
repository: it is evidence, not a fixture.

### Read-only schema evidence

Run on each project (SQL editor or the same API call):

```sql
select
  to_regclass('public.staff_collection_notice_claims') is not null                                   as collection_claims_table,
  to_regprocedure('public.claim_staff_collection_notice(uuid,uuid,text,text)') is not null           as collection_claim_fn,
  to_regprocedure('smarter_dog_private.no_show_count(uuid)') is not null                             as no_show_count_fn,
  coalesce(position('Europe/London' in (select prosrc from pg_proc where oid = to_regprocedure('smarter_dog_private.no_show_count(uuid)'))) > 0, false) as no_show_window_london,
  to_regprocedure('smarter_dog_private.classify_same_day_customer_cancellation()') is not null       as same_day_no_show_classifier,
  to_regprocedure('public.confirm_customer_booking(uuid)') is not null                               as confirm_fn,
  coalesce(position('booking_in_past' in (select prosrc from pg_proc where oid = to_regprocedure('public.confirm_customer_booking(uuid)'))) > 0, false) as confirm_has_past_guard,
  coalesce(position('Reconfirmed' in (select prosrc from pg_proc where oid = to_regprocedure('public.decide_customer_override_reschedule_request(uuid,text,text)'))) > 0, false) as approval_accepts_reconfirmed;
```

Before relying on `no_show_window_london`, compare its result with what the
committed files would give. Check the object signatures against the files
before you run the query; adjust the argument lists if a file says otherwise.
A `false` from this query is evidence, never proof, until it has been checked
against the ledger.

## Rollout

Each database step lists its precondition, the action an authorised human
takes, the expected result, verification, and abort or rollback criteria.
The database cannot be rolled back ([docs/rollback.md](../rollback.md) §3):
"rollback" below means stopping before the write, or a forward fix.

### 1. Take and verify a backup

- **Precondition:** no migration is running on either project; the salon is
  closed (outside Mon–Wed 08:00–14:00 London).
- **Action:** Actions → **Encrypted database backup** → *Run workflow* from
  `main` (production). For staging, an authorised human takes a schema-only
  dump with the linked CLI: `supabase link --project-ref btjnxvgkpdbfrrqxvkfj`
  then `supabase db dump --linked --schema public,smarter_dog_private -f staging-schema-$(date -u +%Y%m%d).sql`.
- **Expected:** a green production run with an encrypted artifact; a non-empty staging dump.
- **Verify:** follow the decrypt-and-digest check in [operations.md](../operations.md).
  The manifest digests must match.
- **Abort:** no verified production backup from the last 24 hours, so do not go on.

### 2. Capture fresh read-only ledger and schema evidence

- **Precondition:** step 1 verified.
- **Action (read-only):** export both ledgers and run the schema query above
  on both projects. Then:
  `node scripts/migration-ledger.mjs --staging staging-ledger-….json --production production-ledger-….json`.
  Hash staging's recorded SQL for `20261201160000` (`jq -j '.[] | select(.name=="ios_customer_confirm_payment_reschedule") | .recorded_sql' staging-ledger-….json | sha256sum`; `-j`, not `-r`, because `-r` adds a newline and changes the hash; for a `{result: […]}` export use `.result[]`).
- **Expected:** production shows only `pending` for `20261201160000` and
  `20261205120000`, and no other error (its historical exceptions are in the
  manifest). Staging shows `gap` and `divergence` errors for the
  production-approved files it lacks.
- **Verify:** record the exports' timestamps, the tool output and the
  hash in the pull request. Every finding needs an explanation.
- **Abort and decide:**
  - production reports anything other than the two pending files: **stop**.
    Production has drifted from `main`. Reconcile that first.
  - staging's `20261201160000` hash is not `55599824…`: **stop**. The owner
    decides on the staging re-apply ([Which head did staging run?](#which-head-did-staging-run)).
  - the schema query shows an object present on staging whose ledger row is
    missing (for example `collection_claims_table = true` with no
    `staff_collection_notice_claims` row): **stop**. Equivalent schema exists
    without its version, and only the owner can decide whether to re-run or record it.
  - any orphan row on staging: **stop** and add it to the manifest only with evidence.

### 3. Reconcile production-approved capabilities into staging

- **Precondition:** step 2 clean apart from the expected staging gaps. Build
  the list `M` of every committed file staging lacks, in filename order, from
  the tool's output. Then build `R`: for each file in `M`, every file staging
  *already has* that is later and redefines an object the missing file
  defines. Re-run those after it, in filename order. Known case: if
  `20261124200000` is in `M`, `20261129120000` goes into `R` (both define
  `cancel_booking_impl`; without the re-run staging keeps the older body).
  `20261128120000`, `20261130210000` and `20261201230000` have no later
  redefinitions (checked 5 December 2026). Recheck this for any other file in `M`.
- **Action:** Actions → **Apply named migrations to staging** → *Run workflow*
  from `main` with:
  - `confirm_staging_ref`: `btjnxvgkpdbfrrqxvkfj`
  - `ref`: a commit **on `main`** (every file in `M` is on `main`)
  - `migrations`: `M` and `R` merged in filename order, for example
    `20261124200000_same_day_cancellation_is_no_show.sql 20261128120000_staff_collection_notice_claims.sql 20261129120000_reconfirmed_status_cancel_reschedule.sql 20261130210000_no_show_window_through_london_today.sql 20261201230000_restrict_apply_whatsapp_booking_action_callers.sql`
  - `reapply`: `R`, for example `20261129120000_reconfirmed_status_cancel_reschedule.sql`
  
  CLI equivalent: `gh workflow run staging-apply-migrations.yml --ref main -f confirm_staging_ref=btjnxvgkpdbfrrqxvkfj -f ref=<sha> -f migrations="…" -f reapply="…"`.
  Do not include `20261201160000` or `20261205120000` here. They come from the pull request in step 6.
- **Expected:** a green run. Each file is applied in its own transaction with its
  ledger row. The run ends with every named file in the ledger with the committed SQL.
- **Verify:** repeat step 2. Staging now differs from production only by
  `20261201160000` (a warning) and the absence of `20261205120000`. Run the
  pgTAP files for these capabilities against staging:
  `scripts/run-hosted-pgtap.sh btjnxvgkpdbfrrqxvkfj supabase/tests/268_staff_collection_notice_claims.test.sql supabase/tests/272_no_show_window_through_london_today.test.sql`
  (add `supabase/tests/267_same_day_cancellation_is_no_show.test.sql` if 20261124200000 was applied; named files replace the default suite).
- **Abort or rollback:** a red run rolls back the failing file's transaction.
  Files before it stay applied, and that is safe because each is a
  production-approved migration. Read the error. Do not retry blindly. For a
  `create table` collision on `20261128120000`, go back to step 2's
  equivalent-schema branch. There is no down-migration. A wrong result is
  fixed forward with a new migration.

### 4. Schema drift, migration, pgTAP and application tests

- **Precondition:** step 3 verified.
- **Action:** on the release pull request head: `npm ci && npm run lint &&
  npm run check:docs && npm run typecheck && npm run check:migrations &&
  npm run test && npm run build`, plus the DB Tests workflow (full local
  migration replay and pgTAP, including 275 and 276) and Customer journeys.
  Run Actions → **Migration Drift Audit** from `main` (read-only).
- **Expected:** all green. The drift audit reports `20261201160000` and
  `20261205120000` pending, because they are not on `main` yet, and nothing else.
- **Abort:** any other failure. Fix it before step 5.

### 5. Fix and approve pull request #1384

- **Precondition:** the pull request's owner accepts the integration in this
  change, or carries it over: a merge of current `main` (the conflicts in
  `notify-booking-reminder/index.ts` and `docs/ios-api-contract.md` resolved
  as here), pgTAP `273_ios_…` renamed to `275_…`, and
  `20261205120000_ios_confirm_visit_and_approval_dates.sql` with pgTAP 276
  and the manifest. `20261201160000` stays byte-identical
  (`55599824…`).
- **Action:** a human reviewer approves the exact head. The review threads
  "Override approval ignores Reconfirmed visits" (fixed by `3008712e`) and
  "Past bookings can be reconfirmed" (fixed by `20261205120000`) are
  resolved with a link to the evidence.
- **Expected:** an approved, non-draft pull request with no outstanding
  changes request. The staging and production workflows refuse anything else.
- **Abort:** any new correctness concern about confirm, reschedule or approval.

### 6. Rehearse on staging

- **Precondition:** step 3 done. Staging's `20261201160000` matches `55599824…`,
  or the owner has decided to re-run it (step 2).
- **Action:** **Apply named migrations to staging** with `ref` = the approved
  pull request head, `migrations` = `20261201160000_ios_customer_confirm_payment_reschedule.sql 20261205120000_ios_confirm_visit_and_approval_dates.sql`,
  and `reapply` = `20261201160000_ios_customer_confirm_payment_reschedule.sql`
  **only** if the owner chose to re-run an earlier head.
- **Expected:** `20261201160000` is skipped as already applied with matching
  SQL (or re-run under `reapply`). `20261205120000` applies, and its precondition passes.
- **Verify:** the schema query shows `confirm_has_past_guard = true` and
  `approval_accepts_reconfirmed = true`. Run
  `scripts/run-hosted-pgtap.sh btjnxvgkpdbfrrqxvkfj supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql supabase/tests/276_ios_confirm_visit_and_approval_dates.test.sql supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql`
  against staging. Then the release-candidate check:
  `node scripts/migration-ledger.mjs --staging <fresh staging export> --production <fresh production export> --candidate 20261201160000_ios_customer_confirm_payment_reschedule.sql,20261205120000_ios_confirm_visit_and_approval_dates.sql`
  must report no `candidate` or `gap` errors.
- **Abort:** the precondition refuses. Staging has an earlier approval body:
  back to step 2's decision. Any pgTAP failure means stop. Rollback is a forward fix only.

### 7. Exact-head CI and iPhone acceptance

- **Precondition:** step 6 verified. The pull request head has not moved since.
- **Action:** confirm these are green **on that exact head**: CI (`build`,
  `coverage`, `release-tool-tests`, `agent-tests`), DB Tests, Customer
  journeys, iPhone auth, and the Vercel preview. `migrations-applied` is
  expected red (production PENDING) until step 9.
  Manual iPhone checks against staging, where the build can target it
  (unverified here: confirm how the TestFlight build is pointed at staging):
  1. a reminder push for a future booking carries `aps.category = BOOKING_REMINDER`
     and `booking_id`, and **Confirm** shows no notification. The booking shows Reconfirmed.
  2. confirming one dog of a two-dog visit shows both dogs Reconfirmed.
  3. confirming a booking dated yesterday (staff can create one on staging)
     shows "Couldn't confirm, open the app". The booking stays Booked.
  4. confirming again is silent and changes nothing.
  5. a Reconfirmed booking more than 24 hours away reschedules. One under 24 hours
     away is refused.
  6. a staff-override booking cannot be moved directly. A request appears as a staff
     to-do. Confirming the visit afterwards does not stop staff approving it.
     Approval moves it and it shows Booked.
  7. a booking made in the app is stored `Due at Pick-up`.
- **Abort:** any red required check other than `migrations-applied`, or any
  failed manual check.

### 8. Explicit human approval

- **Precondition:** steps 1–7 recorded in the pull request with links.
- **Action:** the owner writes an approval in the pull request naming the
  exact head SHA, the two migration files, their SHA-256s and the postcondition below.
- **Abort:** the approval names a different head, or none.

### 9. Apply to production

- **Precondition:** step 8 approval for this head; production ledger as in
  step 2 (only these two pending); a production backup from the last 24 hours.
- **Action:** Actions → **Apply named migrations to production** → *Run workflow* from `main`:
  - `confirm_production_ref`: `nlzhllhkigmsvrzduefz`
  - `ref`: the approved head
  - `migrations`: `20261201160000_ios_customer_confirm_payment_reschedule.sql 20261205120000_ios_confirm_visit_and_approval_dates.sql`
  - `postcondition`:
    `select (select count(*) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'confirm_customer_booking' and position('booking_in_past' in p.prosrc) > 0) = 1 and (select count(*) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'decide_customer_override_reschedule_request' and position('Reconfirmed' in p.prosrc) > 0 and position('requested_date_in_past' in p.prosrc) > 0) = 1`
  - `reapply`: empty
- **Expected:** receipt `outcome: applied`, `ledgerVerified: true`,
  `postcondition: true`. Each file's SHA-256 equals the table above.
- **Abort or rollback:** a red run before the apply step changes nothing. A
  failure in `20261205120000`'s precondition means production's approval body is
  not what `20261201160000` defines. Stop: `20261201160000` committed in the
  same run is still correct on its own except for the past-booking defect, and
  the frontend does not call `confirm_customer_booking` yet, so there is no
  customer exposure until the iPhone build ships. Forward-fix only.

### 10. Verify ledgers, schema, application health, rollback conditions

- **Action (read-only):** re-run `migrations-applied` on the pull request (it
  must turn green), then step 2's exports and tool. Merge the pull request
  only when the check is green. The merge deploys the edge functions and the
  frontend.
- **Expected:** the tool reports no errors and no `pending` for either environment. The
  Migration Drift Audit run after the merge is green. Sentry shows no new
  error from `notify-booking-reminder`, `reminder-send` or `apns-send` in the first
  reminder run after the merge.
- **Rollback conditions:** a reminder push failure means a Vercel or edge-function rollback
  ([docs/rollback.md](../rollback.md) §1–2). The database stays, because the old
  functions accept the new schema. A confirm, reschedule or approval defect
  means a new forward migration restoring the previous body, released through
  this same procedure. Never edit `20261201160000` or `20261205120000`.

## Maintaining the exceptions manifest

[`supabase/migration-ledger-exceptions.json`](../../supabase/migration-ledger-exceptions.json)
lists documented historical facts only:

- `repoOnly.<env>`: committed files with no ledger row there, for example the
  four production files applied before the ledger existed.
- `ledgerOnly.<env>`: ledger rows with no committed file, for example the five
  production rows found on 4 October 2026.
- `outOfOrder`: committed files deliberately added behind a newer one.

Every entry needs `reason` and `evidence`. `check:migrations` and the unit
tests fail on an entry naming a file that is not committed. `staging` lists
are empty because nothing about staging's history is documented. If step 2
finds staging-only historical rows, add them with the export as evidence, in
their own reviewed commit.
