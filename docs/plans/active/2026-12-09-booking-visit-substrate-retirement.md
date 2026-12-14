Status: Draft — for owner review only
Issue: [#1347](https://github.com/leamonline/Smarter-dog-bookings/issues/1347), AE-02.2
Base: `main@67d48ae77047463e37960311d7af8b0937f720f7`
Last verified: 2026-12-10
Owners: Leam for direction and approval; Sparky for database ownership; application and function owners to be identified before execution
Dependencies: #1347 review; preserve #604 as an open customer-notification requirement; #620 remains STOP and is not reopened
Related requirements: [Booking-policy authority and activation boundary](../../specifications/booking-policy.md); [product requirements](../../product/requirements.md)
Related ADRs: [ADR 002](../../architecture/decisions/002-separate-visit-authority-from-policy-activation.md), [ADR 003](../../architecture/decisions/003-separate-operation-success-from-notification-delivery.md), [ADR 004](../../architecture/decisions/004-serial-schema-convergence-and-runtime-capabilities.md), [ADR 006](../../architecture/decisions/006-manual-target-verified-database-rollout.md), [ADR 016](../../architecture/decisions/016-architecture-evolution-programme.md)

# Booking visit substrate retirement

> **This is a retirement plan, not an implementation or release authorization.**
> No object, row, function, grant or production deployment may be removed under
> this plan until it has been reviewed and the relevant separate approvals and
> evidence gates have been met. The live-convergence STOP in #620 remains in
> force.

## Goal

Retire the dormant visit-policy substrate and its compatibility dual-write
without breaking the supported booking, reminder, payment, account-merge or
customer-facing behaviour that still depends on it. Keep booking rows as the
live appointment authority. Preserve all records that must outlive the schema
and make post-drop recovery an explicit, rehearsed forward-recovery path.

## Why

The owner recorded on 2 December 2026 in #1347 a decision to **plan** retirement
of `booking_visits` and related dual-write, policy and projection objects. The
decision authorizes planning only; it does not authorize removal.

Current-main evidence makes this a dependency-removal exercise rather than a
simple table drop. The production-applied 9 December `create_staff_booking_group`
definition still retains visit dual-write, and current source contains
booking-, reminder-, account-merge- and iOS-related visit references. Some
deployment state is explicitly unknown or inconsistent in the durable docs.
Every such dependency must be classified before a contract migration is
prepared.

## Current behaviour

Evidence below is from the exact `main` SHA in the metadata. It describes
repository and recorded release facts, not a fresh production catalog read.

- [`20260726144000_booking_visit_foundation.sql`](../../../supabase/migrations/20260726144000_booking_visit_foundation.sql)
  creates `booking_policy_versions`, `booking_lineages` and `booking_visits`,
  adds `bookings.visit_id` and `visit_membership_state`, and installs legacy
  booking triggers/functions that create and synchronize `legacy_compat`
  visits. It also defines booking-group write logic that dual-writes visits.
- [`20261209070000_staff_booking_group_conversation_link.sql`](../../../supabase/migrations/20261209070000_staff_booking_group_conversation_link.sql)
  replaces the staff group RPC while explicitly retaining the visit dual-write.
  [`docs/migrations.md`](../../migrations.md#book-from-inbox-links-staff-bookings-to-the-chat-1412--production-applied-9-december-2026)
  records that migration as applied to production on 9 December. This is a
  confirmed production dependency.
- Staff edits still update `bookings` directly in
  [`useBookings.ts`](../../../src/supabase/hooks/useBookings.ts); customer
  creation and rescheduling use the booking-oriented RPCs documented in
  [`rpc.ts`](../../../src/supabase/rpc.ts) and the [iOS API contract](../../ios-api-contract.md).
  “Booking rows remain authoritative” does not mean the visit schema is unused.
- The current Edge source reads `bookings.visit_id` in
  [`reminder-send`](../../../supabase/functions/reminder-send/index.ts) and
  [`notify-booking-reminder`](../../../supabase/functions/notify-booking-reminder/index.ts).
  [`notify-booking-cancelled`](../../../supabase/functions/notify-booking-cancelled/handler.ts)
  performs an advisory replacement lookup through `booking_visits` and
  `booking_visit_deposits`. These code references must be removed or replaced
  without changing reminder or cancellation outcomes. Their exact deployed
  versions are not established by this repository read.
- [`20261129120500_merge_humans_visits_app_conversations_deposits.sql`](../../../supabase/migrations/20261129120500_merge_humans_visits_app_conversations_deposits.sql)
  makes `merge_humans` traverse and re-home `legacy_compat` visits before
  deleting a human. This dependency must be replaced before visit rows,
  lineages or their foreign keys are removed.
- Visit-linked financial, incident, contact and request data exists. Examples
  in [`20260726144002_visit_deposits_incidents_credits.sql`](../../../supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql)
  include `booking_financial_ledger`, `booking_visit_deposits`,
  `booking_policy_incidents`, `booking_change_requests` and related
  reconciliation, reservation and audit records. These are not disposable
  merely because their parent visit model is being retired.
- Web wrappers, projection repositories, `BookingVisit` types and the inactive
  policy guard remain in source. The guard
  [`bookingPolicyInactiveIsolation.test.ts`](../../../src/security/bookingPolicyInactiveIsolation.test.ts)
  keeps v1 mutations dark; it is not evidence that every read, database
  function, Edge caller or shipped client is unused.
- iOS source calls `reschedule_customer_booking`; its reminder-confirm path
  calls `confirm_customer_booking`, while
  [`ios-api-contract.md`](../../ios-api-contract.md#customer-screens) says that
  confirm command is not deployed. The production-apply workflow record below
  establishes that both current-main iOS migrations were present in production
  by 7 December; the iOS docs are stale on that point. Source and migration
  evidence proves supported code paths exist, not that a shipped iOS binary
  currently invokes them. Reconcile that client-use question before planning
  their removal.
- **Production migration evidence (7 December):** successful production
  workflow run
  [47812121770](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/47812121770)
  records `20261201160000_ios_customer_confirm_payment_reschedule.sql`
  (`555998241c057bfafe87c7278328d1ff6f10876c54bc08a011afc0e5bce09792`) and
  `20261205120000_ios_confirm_visit_and_approval_dates.sql`
  (`25726358555851974b72033ff7e8ddc1f2a99f3622320cb099ff82852cadd4c8`) with
  matching production ledger hashes and a true postcondition. The successful
  run's final attempt reports both as already present (`skipped`), which
  verifies their recorded application rather than applying them again. The
  earlier apply and its `applied` receipts are recorded in the #1415
  production-approval comment. This is historical release evidence, not a
  fresh catalog read. The 5 December migration matrix and the “not deployed”
  statements in [`ios-api-contract.md`](../../ios-api-contract.md) and
  [`ios/README.md`](../../../ios/README.md) have not been reconciled with it.
- Customer and staff visit-policy mutation commands remain inactive under
  `previous_day_1500_v1`. This plan does not activate them or treat retirement
  as authorization to change the signed customer policy.
- **#604 remains open.** Staff rescheduling currently requires manual customer
  contact under the #620 STOP; visit retirement neither implements nor
  satisfies the issue's requirement for one durable, observable
  appointment-level customer notification.

No production data query or record inspection was performed for this plan.

## Desired behaviour

- Supported staff and customer booking behaviour continues to use the
  approved booking-row paths, with PostgreSQL still enforcing permissions,
  capacity and transaction rules.
- No shipped client or deployed function calls an object scheduled for removal.
- No legacy booking write creates or updates a `legacy_compat` visit after the
  dual-write retirement stage.
- Visit-policy mutation remains inactive; no effective instant is set.
- Financial, audit, customer-contact and legally retained data remains
  available in an approved live schema or a verified, access-controlled
  archive.
- #604 remains visible and unresolved until separately implemented or changed
  by an explicit owner decision. Until then, the current manual-contact process
  remains the customer-notification path.

## Scope

- Inventory and classify every current-main schema object, FK, trigger,
  function, grant, RPC, generated type, app/Edge/iOS caller, test and runbook
  that depends on `booking_visits`, `booking_lineages`, policy versions or
  visit-linked data.
- Resolve which customer behaviours and records must be retained, replaced,
  archived or explicitly deprecated.
- Rehearse staged caller decoupling, dual-write retirement, data preservation
  and contract migrations.
- Define verification and recovery before any removal is proposed.

## Non-goals

- Reopening #620 or starting Tranche B (#607/#610/#604/#609).
- Moving live authority from booking rows to visits, or performing a
  visit-authority convergence.
- Activating `previous_day_1500_v1`, changing customer deadlines, or changing
  payment, capacity or notification policy.
- Replacing #604 with an assumed booking-row outbox or other new notification
  architecture. That requires a separate accepted design and approval.
- Querying identifiable production data, repairing customer records,
  exporting data, applying a migration, deploying code, contacting customers
  or changing provider configuration.

## Relevant code

The initial inventory must check all later migrations, not only the foundation
file. Known dependency groups include:

| Surface | Known references to resolve |
|---|---|
| Schema and compatibility | `booking_visits`, `booking_lineages`, `booking_policy_versions`; `bookings.visit_id` and `visit_membership_state`; visit synchronization, reassignment, consistency and revision triggers/functions |
| Booking lifecycle and policy | `booking_events.visit_id`; customer/staff visit command and projection functions; booking-policy settings, policy events and backfill/reconciliation functions |
| Financial and audit records | visit deposits, immutable financial ledger, incidents, policy audit, customer contact events, transfer/refund/credit reservations, service prepayments and command receipts |
| Web | `src/supabase/rpc.ts`, `src/supabase/database.types.ts`, `src/types/bookingPolicy.ts`, booking-policy repositories/guards, `useBookings.ts`, and all discovered component/hook consumers |
| Edge | `reminder-send`, `notify-booking-reminder`, `notify-booking-cancelled`, `_shared/recipients.ts`, and every function or shared helper using `visit_id` or visit-linked deposit state |
| iOS and external clients | `SupabaseBookingClient.swift`, `BookingReminder.swift`, `RescheduleFlow.swift`, `BookingFlowModel.swift`, `ios-api-contract.md`, current TestFlight/App Store versions and any older supported client contract |
| Account merge and operational work | Latest `merge_humans` definition; staff todos, reminders and any workflows that use visit IDs, lineage, policy or deposit state |
| Tests and release controls | pgTAP files 140–178 and later visit-referencing tests, generated-type drift, policy-isolation tests, Deno tests, migration ordering/applied gates and restore evidence |

This is a known-starting list, not proof of completeness. Before implementation,
derive the complete dependency graph from all committed migrations and source,
then verify deployed database functions, grants and Edge versions using only
separately authorized, explicitly targeted, read-only evidence. A failed
repository search is not proof that a dependency is absent.

## Repository-only Stage 0 dependency inventory

**Status:** completed against `main@67d48ae77047463e37960311d7af8b0937f720f7`.
This is a static inventory of committed migrations, code, tests and recorded
release evidence. It does not establish current live row counts, deployed Edge
versions or installed-client usage; those are listed separately below.

| Dependency | Repository-confirmed behaviour | Transition requirement | Unresolved live fact |
|---|---|---|---|
| iOS customer reschedule | `ios/SmarterDog/SupabaseBookingClient.swift` calls `reschedule_customer_booking`. The iOS migrations replace this booking-row RPC and add Reconfirmed/override handling; the current source path is not a visit-policy command. | Preserve the RPC contract and its staff-override refusal, or retire the calling client before removing/replacing it. Keep PostgreSQL as the write authority. | Which released iOS builds are still supported and whether/how often they call this RPC. |
| iOS reminder confirm | `BookingReminder.swift` names `confirm_customer_booking`; `notify-booking-reminder` offers it only for a reminder that resolves to one visit. `ios/README.md` says the switch is Debug-only and hidden in Release, while API docs and Swift comments still say the RPC is not deployed. | Before stopping visit dual-write, either preserve an equivalent supported confirm path or explicitly retire the feature/client. Do not infer use or safety from the Debug-only note. | Installed-client versions, release configuration and actual RPC use; current deployed Edge version. |
| Override-reschedule request | The 7 December production migration evidence includes the definitions/grants for `request_customer_override_reschedule` and `decide_customer_override_reschedule_request`. [`BookingWizard.tsx`](../../../src/components/customer/booking/BookingWizard.tsx) calls the request through [`useCustomerBookingWizard`](../../../src/supabase/hooks/useCustomerBookingWizard.ts) when approval is required; staff [`useTodos`](../../../src/supabase/hooks/useTodos.ts) calls the decision RPC. The request validates ownership, visit membership and the complete dog set, then inserts one `pending_staff` `booking_change_requests` row without moving bookings. Staff denial closes the request and its linked todo; approval checks the source visit revision, moves all included booking rows atomically, accepts the request and closes the todo. | Must be replaced or disabled before dual-write stops; an open request must be resolved through its current supported decision path or migrated with its identity, destination, revision, status, audit and todo intact. Never delete or auto-deny it as cleanup. | Repository call paths are confirmed; live request/status counts, production caller activity and any external direct RPC callers are unknown. |
| Pending request identity and reservations | `booking_change_requests` is keyed by request ID and references `source_visit_id` plus `human_id`; the source identity is immutable. It may also reference `proposed_visit_id` and `target_booking_id`. One open request (`pending_staff` or `waiting_customer`) is allowed per source visit. `booking_change_destination_reservations` references the request and source visit; deposit-transfer reservations reference source and destination visits. | Resolve or explicitly port every open request and held reservation before the final delete gate. Preserve closed history, reservation states and links to `salon_todos`; archive only under the approved retention and restore procedure. | Counts and states of pending requests, linked open todos, held destination reservations and active deposit-transfer reservations. |
| Account/human merge | The latest `merge_humans` definition (migration `20261129120500`) locks winner/loser deterministically, reassigns bookings/dogs and operational references, rehomes loser bookings from `legacy_compat` visits to winner visits, then deletes empty loser visits/lineages. It fails closed if the loser has a non-legacy visit. It also merges conversations, trusted contacts, cancellation history and deposit-required flags. | It is an independent visit writer: replace or explicitly gate its visit rehoming before the dual-write-stop stage. Preserve merge semantics and define what happens to open requests, reservations, deposits and audit history. Do not treat ordinary booking rehoming as preserving these child records. | Which merge function definition/grants are live; whether pending visits/requests/deposits exist for any merge; current merge-volume/client use. |
| Merge versus visit-linked children | `booking_visit_deposits`, `booking_change_requests`, `booking_deposit_transfer_reservations` and lineage/ledger records have non-cascading visit references. The current `merge_humans` function does not move change requests, their reservations, visit deposits or transfer reservations before deleting empty loser visits. Test `271` covers a legacy booking, chat and deposit-required flag, but not these child records. | Treat these as a confirmed structural dependency and an uncovered merge case. Before implementation, add pgTAP cases for merge with pending and closed requests, open todos, held reservations, deposit/ledger links and the v1-visit refusal. Decide and test a safe preserve/resolve/hold path; do not silently loosen the manual-review refusal. | Whether the structural failure path is exercised by live rows; this requires a scoped aggregate check and cannot be inferred from the existing passing merge test. |
| Staff booking-group write | Production-applied `20261209070000` explicitly retains the `legacy_compat` visit dual-write in `create_staff_booking_group`; `useBookings` also updates individual booking rows. | Keep these paths compatible until all independent visit writers and readers are removed. A later function-only change must retain existing atomic booking writes, gates and conversation linking. | Current deployed function body and any post-9 December hotfix. |
| Reminders/cancellation | Edge source reads visit IDs for reminder grouping and cancellation replacement/deposit diagnostics. | Preserve reminder target, cancellation suppression and financial diagnostics before retiring visit reads. | Deployed Edge bundle versions and any out-of-repository callers. |
| Emergency Rebooking (added after Stage 0; not yet on `main`) | Owner decision, 14 December 2026: Emergency Rebooking keeps a hard dependency on visits rather than waiting for this retirement. Its migrations (`20261215100000`, `20261215110000`) add `emergency_closure_visits.original_visit_id` and `replacement_visit_id`, both referencing `booking_visits(id)` `on delete restrict`. The closure preview groups affected bookings by visit, and invitations, notifications and customer choices are keyed by the affected visit. | Before contracting `booking_visits`, port these references to the approved appointment identity, or prove no unresolved emergency closure remains and archive closed ones under the approved retention rule. The `on delete restrict` references will block a visit delete until then; do not loosen them to `cascade` or `set null` to unblock a contract step. | Whether the feature has shipped, and how many closures and affected visits exist when contraction is scheduled. |

### Change-request and merge transition rules

1. A `pending_staff` or `waiting_customer` request is live work, not archival
   debris. Keep its booking rows, request ID, immutable source visit/human,
   destination JSON/hash, `source_revision`, decision state and linked
   `salon_todos` coherent. Do not stop or remove the visit command while a
   request still needs that command to approve/deny it.
2. `decide_customer_override_reschedule_request` validates and locks the source
   visit and included booking rows. Its approval updates booking rows while
   current triggers maintain visit membership/revision. Once dual-write stops,
   the visit revision and membership can become stale; the function must be
   replaced/disabled before that boundary, or the open-request set must first be
   safely drained under the current schema.
3. `merge_humans` is not covered by the booking trigger: it directly calls
   `find_or_create_legacy_visit`, changes `bookings.visit_id`, and deletes empty
   visits. It therefore remains a visit writer after the ordinary
   compatibility dual-write is stopped unless it is separately replaced or
   gated.
4. The current merge function does not update immutable `booking_change_requests`
   identity or transfer reservation references. A visit with such dependent
   rows can prevent the function's empty-visit deletion under the declared
   non-cascading FKs. The migration-free characterization test
   [`280_merge_humans_pending_reschedule_request.test.sql`](../../../supabase/tests/280_merge_humans_pending_reschedule_request.test.sql)
   now confirms this for a synthetic pending request in a disposable local
   database; it does not establish whether production has affected rows.
   Design and test the preservation/merge path before making “merge remains
   available” a transition claim.
5. Before any deletion, every pending request must be resolved using the
   supported decision path or ported to an approved successor with the same
   staff/customer workflow; every linked todo and held reservation must be
   accounted for. Historical requests and all financial/audit references must
   be retained in the approved live schema or archive.

**Merge preflight correction (synthetic local data only):** the migration-free
characterization first observed SQLSTATE `23503` from
`booking_change_requests_source_visit_id_fkey` when `merge_humans` deleted the
empty losing visit. The forward-only correction is now in
[`20261210020000_merge_humans_visit_child_preflight.sql`](../../../supabase/migrations/20261210020000_merge_humans_visit_child_preflight.sql).
Before any merge-side writes, it checks restrictive foreign-key children of
the loser's legacy visits (excluding `bookings`, which the function re-homes),
and returns SQLSTATE `P0001`, message
`merge_humans: loser has visit-linked records requiring manual review`, and
detail `merge_visit_linked_records`. The catalog-driven check covers request,
financial and other restrictive visit references without changing their
identities or weakening foreign keys. Existing write paths acquire booking
and visit rows in both orders, so the merge now acquires its human, legacy
visit, booking and dog locks with `FOR UPDATE NOWAIT` inside a subtransaction.
Contention returns SQLSTATE `P0001`, detail `merge_lock_conflict`; the
subtransaction releases any partial locks before returning, without waiting
inside a conflicting resource set. It also NOWAIT-locks winner legacy visits
and candidate legacy-visit advisory keys before rehoming; the complete mutation
and rollback phase catches lock/deadlock loss and returns the same controlled
refusal. Existing staff authorization and non-legacy visit refusal are retained.

Focused tests 280 and 281 pass 21 assertions, including full before/after row
snapshots for both customers, dogs, bookings, visits, requests, todos and
financial records; the financial-only blocker; and the unchanged non-legacy
refusal. Test 277 also proves that visit-locked and booking-locked merge
attempts return the stable contention refusal without waiting or changing
either customer, their dogs, bookings or visits. Existing merge,
customer-data and authorization regressions 125, 235, 239, 247, 264, 271 and
273 pass 220 assertions. The complete local pgTAP suite passes: 106 files,
2,186 assertions. Migration replay used a disposable local project;
`npm run check:migrations` passed. The separate shell concurrency suite later
passed after `psql` was installed and the suite ran against a fresh
disposable local Supabase stack.

Staging run
[48462171626](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/48462171626)
applied the migration successfully to `btjnxvgkpdbfrrqxvkfj` with exact
file SHA-256 `6d214bd5f4e98b21757a78e2727a5c183cec0a3059045845a0e3499c1f6004cc`
and ledger name `merge_humans_visit_child_preflight`.
Production run
[48463306933](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/48463306933)
applied and ledger-verified the migration at `nlzhllhkigmsvrzduefz`; its
first postcondition was replaced by a catalog reconciliation run
[48464361607](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/48464361607),
which succeeded without reapplying SQL and verified the live guard/helper
and ledger state. PR #1459 then merged at `6a574d136b00d3861c66c8b8c978982c6db5d631`.

This correction refuses a merge when restrictive visit-linked records exist;
it does not make that merge succeed. Rehoming a pending request remains out of
scope because its source visit/human identity is immutable. No application or
Edge deployment is required for this database-function change. The staged and
production named-migration evidence is recorded above; forward recovery remains
append-only and must not edit or replace this applied migration.

### Separately scoped live checks (not performed)

Each check needs separate explicit authority, a verified production target and
the smallest read-only scope that answers it. Do not run these as part of this
repository-only Stage 0.

- **Current database release state:** read production/staging migration rows
  and SQL hashes for the two iOS migrations; compare effective definitions,
  owners, grants and dependencies for `confirm_customer_booking`,
  `request_customer_override_reschedule`, `decide_customer_override_reschedule_request`,
  `merge_humans`, the legacy visit triggers and the staff group RPC. The
  7 December run is strong historical evidence but not a fresh catalog check.
- **Pending work and preservation counts:** aggregate by request/reservation
  status and visit generation; count request-linked open todos, dependent
  deposits/ledger/transfer reservations and merge blockers. Exclude customer
  names, phone numbers, reasons, message text, raw UUIDs and row payloads.
  Any move from aggregate evidence to record-level triage/export needs a new,
  explicit data scope and approval.
- **Client and Edge use:** confirm the deployed Edge function versions and
  inventory supported iOS release/build configuration and aggregate invocation
  evidence for affected RPCs, if such evidence exists. No unsupported client
   is declared inactive solely because a repository search finds no call.
- **Archive/recovery prerequisites:** separately authorize any production
  export or archive operation, name the destination/key custody/retention
  scope, then verify restore only in a disposable target. No production export
  or restore is authorized here.

## Architecture

Booking rows remain the operational source of truth. PostgreSQL remains the
final authority for booking writes and capacity. The visit layer is presently
both a compatibility projection and a dependency of selected functions; it
must not be treated as purely dead code.

Retirement is expand/contract:

1. Establish the exact behaviour and data that must survive.
2. Replace or retire all consumers while the current visit schema remains
   available.
3. Replace/gate every independent visit writer, including `merge_humans`, and
   drain or safely port pending visit-bound requests and reservations.
4. Stop compatibility dual-write only after these consumers are gone and the
   compatibility window is accepted.
5. Pass the final verified preservation gate before any contract migration
   deletes a visit object or its linked data.

No consumer may silently fall back to a weaker permission, grouping,
notification or financial rule. Any unresolved multi-dog identity or financial
history blocks the relevant removal step.

## Data/database changes

The eventual schema work must be append-only migrations. Never edit the
historical migrations that created or later replaced these objects.

Before any drop:

- Produce a table-and-column inventory showing ownership, sensitivity,
  retention reason, row references, FKs, and whether each object is
  authoritative, derived, configuration, audit or disposable.
- Decide which visit, lineage, policy, incident, contact, deposit, refund,
  credit, service-prepayment and command-receipt records must remain queryable
  and which may be archived. Do not cascade-delete dependent financial or
  audit evidence as a shortcut.
- Obtain separate authority for any production catalog/data check or export.
  Use the exact verified project target and only the permitted aggregate or
  export scope. No customer rows or identifiers go into the repository,
  CI artifacts or this plan.
- Have the owner approve the archive destination, access roles, encryption and
  key custody, retention period, integrity manifest, and restore procedure.
- Rehearse export and restore in a disposable non-production project. Verify
  per-object counts, FK/lineage closure, checksums and financial totals or
  balances appropriate to the retained contract. Keep the archive until its
  retention and deletion authority are explicit.
- **Final preservation gate, immediately before the first destructive
  migration:** re-check (under separately authorized read-only scope) that no
  supported writer or deployed consumer remains; there are no unresolved
  pending/waiting change requests or held reservations unless an approved
  successor owns them; every request-linked todo, visit deposit, transfer and
  financial/audit edge is either retained in a live successor or represented
  in the restored-and-verified archive; counts and integrity manifests still
  match the approved preservation set; and account merges pass the new child
  record and v1-refusal tests. Record exact target, migration SHA, evidence,
  owner sign-off and rollback boundary. Any mismatch stops deletion.

Separate the retirement into small contract migrations. First remove or
replace FKs and dependents that prevent the chosen retention model; then
remove the compatibility columns/triggers/functions and policy/projection
objects proven unused; remove the core tables only after every dependency and
data-preservation gate passes. Exact order depends on the completed FK and
caller inventory and must be frozen in the reviewed implementation plan.

## API changes

Remove visit RPC wrappers and generated types only after the caller inventory
proves they are unused by supported web, Edge and iOS versions. Preserve
booking-oriented RPC contracts used by current customers and staff. If an
older shipped client still calls a visit-specific RPC, first land a compatible
tombstone or client retirement path with a truthful, safe response; never let a
schema drop turn into an unexplained runtime failure.

Any replacement for a visit-dependent reminder-confirm, reschedule approval,
account merge or notification behaviour needs its own contract and tests.
This plan does not choose a new identity key or fallback channel.

## UI changes

No UI change is authorized by this plan. If inventory finds a live visit
projection or control, its removal must preserve every currently displayed
booking, status, payment and recovery state, or show an explicit owner-approved
unavailable state before the supporting schema is contracted.

## Security/privacy considerations

- Preserve RLS, grants, staff/customer ownership checks and booking
  authorization when replacing functions.
- Inventory SECURITY DEFINER functions, triggers and service-role consumers;
  remove privileges only with explicit caller analysis and negative
  authorization tests.
- Treat visit-linked exports as sensitive customer and financial data. Use
  least-privilege access and approved encryption/key custody; never store
  exported rows in Git, CI or general issue comments.
- Keep secrets, private keys and provider payloads out of the plan and
  evidence.

## Dependencies

- **#1347:** the 2 December plan-to-retire direction authorizes this plan only.
  Leam's review is required before implementation. Sparky owns the database
  objects per the issue comment.
- **#604:** remains open and deferred. Retirement does not meet its notification
  acceptance criteria. The current manual-contact procedure remains; any
  future automated notification must be separately scoped without assuming a
  visit table, and preserve the accepted operation/delivery separation and
  `delivery_unknown` handling in ADR 003.
- **#620 / #603:** the STOP remains closed. This retirement work neither
  authorizes nor depends on the B1–B4 live-convergence sequence. Do not treat
  B1/B2/B4 issue closure as completion; their work packages were closed as not
  planned.
- **Release evidence:** repository documentation confirms the 9 December
  production application of the staff group RPC that still dual-writes visits.
  It does not provide a current full production catalog or prove every Edge and
  iOS deployment version. Those facts require separate authorization and
  verification before contract migrations.
- **Work ownership:** migration ordering, `database.types.ts`, shared RPCs and
  booking hooks remain single-writer surfaces. Each implementation package
  must claim its owned paths and use a fresh base SHA.

## Risks

| Risk | Control and stop condition |
|---|---|
| A deployed function still queries a visit table or column | Verify deployed versions and catalog dependencies before contract migration; stop if state is unknown |
| iOS reminder confirmation or reschedule approval loses grouped semantics | Confirm release status and approved behaviour first; preserve or explicitly retire the caller before schema removal |
| Financial, refund, credit or incident history is deleted or becomes untraceable | Data classification, archive integrity and restore rehearsal; retain records in a suitable successor where required |
| Account merge or booking triggers fail after visit objects are removed | Replace latest effective function/trigger definitions first; pgTAP the merge and all booking write paths |
| #604 is silently treated as satisfied or abandoned | Keep it open and manual-contact behaviour visible; require a separate owner decision and design |
| Old code is rolled back against a contracted schema | Enforce a minimum compatible application/function version and a rollback cut line before drop; after drop, recover forward |
| Migration is applied to the wrong project or in the wrong order | Exact named target, reviewed migration, staging rehearsal and the manual approval-gated production workflow |

## Migration/rollout

Follow [ADR 006](../../architecture/decisions/006-manual-target-verified-database-rollout.md),
[`docs/migrations.md`](../../migrations.md) and
[`docs/rollback.md`](../../rollback.md). Database migrations are manually
applied, not deployed on merge.

- Ship and observe consumer-removal code while the visit schema still exists.
  Keep the schema until every supported client and deployed function is
  compatible.
- Rehearse each contract migration against a disposable database built from
  the committed migration history and against staging where supported. Do not
  apply anything to production as part of this plan.
- Any production drop requires a later explicit owner authorization naming
  the exact migration, project reference, target, preconditions and post-checks,
  followed by the approved named-migration workflow. Verify the migration
  ledger and behavioural postconditions against that same target.
- The merge preflight migration is a database-only change and is not included
  in this plan's production authorization. Before any release, review the
  migration and the local pgTAP evidence, then separately authorize the
  exact-target named-migration workflow and verify its ledger hash and
  postcondition. It has not been applied to production.
- Before a drop, application rollback remains possible because the old schema
  is still present. After a drop, there is no in-place database rollback:
  stop incompatible application/function versions, use a corrective
  forward migration, or restore the preserved archive/backup into a disposable
  project first. Never restore directly into production without separate
  authority.
  - **Dual-write stop is a distinct recovery boundary, even before any drop.**
    Before Stage 4, reverting the function migration can restore the old dual
    writer while schema and compatibility rows remain intact. After Stage 4,
    bookings can change without visit synchronization; reverting to an old
    caller/function is not safe by itself. Recovery must first reconcile the
    booking rows back into complete `legacy_compat` visits (membership,
    grouping, ownership, revision and dependent requests/reservations/deposits),
    prove the invariants and run the relevant pgTAP suite, then use an approved
    forward migration to restore dual-write. If reconciliation cannot be proven,
    keep visit-dependent callers disabled and recover forward; do not apply an
    old migration or assume a schema restore alone repairs the data gap.
- Record recovery steps and the minimum compatible web, Edge and iOS versions
  for each contract stage. Do not promise that an old binary can be rolled
  back across a destructive schema change.

## Implementation sequence

Each stage is a gated future work package. The current deliverable is this
review draft only.

### Stage 0 — Freeze scope and complete dependency inventory

Pin a fresh `main` SHA; enumerate all migration definitions and replacements,
FKs, triggers, policies, functions, grants, generated types, runtime callers,
external clients and tests. Reconcile the iOS API contract with the latest
migrations and record which exact production objects/functions are present
only after separate read-only authorization.

**Repository-only result for this review:** the static dependency groups and
transition rules are recorded above at `main@67d48ae`; production workflow run
47812121770 verifies both iOS migration versions and their postcondition. The
five-day-old migration matrix and iOS contract/README still say they are not in
production, so those records must be reconciled in the next documentation
change.

**Remaining Stage 0 exit:** a reviewed dependency graph must also include the
separately scoped live checks above, current deployed Edge/client facts and
aggregate pending-request/merge blockers. Until these are authorized and
recorded, Stage 0 is repository-complete but not release-complete; no consumer
is classified as unused from negative source search alone.

## Stage 1 retained-behaviour proposal — for owner review

This is a proposed behaviour baseline, not an accepted implementation contract.
It is based on repository source, migrations and tests at
`main@67d48ae77047463e37960311d7af8b0937f720f7`, plus the recorded 7 December
iOS migration evidence. It does not establish live row counts, deployed Edge
versions or installed-client use. No production query, export or other
production operation is in scope. #604 remains open and unsatisfied; the #620
STOP and inactive-policy boundary remain unchanged.

| Workflow | Current behaviour | Preserve | Proposed retirement/replacement approach | Dependencies and acceptance evidence | Owner decision(s) needed |
|---|---|---|---|---|---|
| Customer bookings | The customer wizard and iOS app create through `create_customer_booking_group`; customers cannot insert booking rows directly. The RPC validates linked-human/dog ownership, accepts 1–4 dogs, takes trusted size from `dogs`, assigns a group ID and inserts atomically. Calendar, capacity and pregnancy gates still apply. Legacy triggers attach rows to `legacy_compat` visits. | Keep the authorised RPC as the only customer create path; preserve ownership checks, trusted size, group limit, atomic rollback, booking/payment defaults and structured refusal codes. PostgreSQL remains the final gate. | Retain the booking-row RPC and its existing contract. In a separately authorised later stage, remove only the visit dual-write after every reader/writer has a replacement. Do not change deadlines, capacity, payment or policy activation. | [Booking RPC migration](../../../supabase/migrations/20260603140000_calendar_safe_booking_writes.sql), [visit foundation](../../../supabase/migrations/20260726144000_booking_visit_foundation.sql), [customer write tests](../../../supabase/tests/100_customer_write_permissions.test.sql), [capacity tests](../../../supabase/tests/035_capacity_behaviour.test.sql), [refusal-code tests](../../../supabase/tests/251_customer_booking_refusal_codes.test.sql). Acceptance: persisted rows and zero partial inserts on refusal, including ownership, size, capacity and replay cases. | Confirm this legacy customer behaviour is the retained baseline. Decide separately what stable booking-row identity must replace visit membership; this proposal does not assert that `group_id` covers every current visit grouping. |
| Customer rescheduling | The customer RPC locks the selected source and delegates to the existing atomic reschedule command. Its wrapper resolves included visit rows when `visit_id` exists, otherwise falls back to `group_id` or the selected booking; a staff-capacity override returns `SDR01` rather than moving directly. The ordinary wizard sends an override request when approval is required. | Preserve source ownership, status/deadline rules, complete-group mutation, exact replay, no partial move, existing receipts/error codes and the rule that an override cannot use the ordinary direct path. Keep current legacy policy semantics; do not activate v1. | Keep `reschedule_customer_booking` as the supported booking-oriented API, but decouple its group resolution from visits only after an approved identity rule exists. Maintain the old API for supported clients through a compatible migration window. | [Current iOS/reschedule migration](../../../supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql), [atomic reschedule test](../../../supabase/tests/117_customer_reschedule.test.sql), [iOS/reschedule pgTAP](../../../supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql), [lock-order test](../../../supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql), [web wizard test](../../../src/components/customer/booking/BookingWizard.partialReschedule.component.test.tsx). Acceptance: assert the rows actually changed, atomicity and replay; test stale source, denied status, deadline and override refusal. | Approve which booking-row set constitutes one reschedulable appointment when a visit ID is absent, malformed or spans more than one `group_id`; ambiguous membership must remain fail-closed. Confirm supported web/iOS RPC compatibility window. |
| Pending staff approvals | On the override path, `BookingWizard` calls `request_customer_override_reschedule`; the request is bound to the source visit, human and source revision and does not move bookings. Staff approve or deny from the todo; approval moves the included rows atomically and reapplies the override, while denial leaves the diary unchanged. A linked todo and request history are retained. | Preserve the human decision, request ID, immutable source identity, proposed dog/date/slot set, revision check, reason, decision/audit state and linked todo. Never auto-approve, auto-deny or discard open work during retirement. | Keep the existing manual-approval behaviour only if the owner accepts it as a retained feature. Before removing visit commands, drain open requests using the current path or port them with equivalent identity, revision and staff/customer handling. This is not authorization for B1–B4 automation. | [Request/decision migration](../../../supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql), [pgTAP approvals](../../../supabase/tests/175_customer_override_reschedule_approval.test.sql), [wizard test](../../../src/components/customer/booking/BookingWizard.partialReschedule.component.test.tsx), [staff todo tests](../../../src/components/modals/TodoModal.rescheduleRequest.component.test.jsx). Acceptance: pending requests make no booking change; approve/deny, stale revision, replay and linked-todo outcomes are asserted against persisted rows. | Decide whether this manually reviewed override feature remains supported after visit retirement; choose disposition for pending and waiting requests and linked todos/reservations. No live counts were read. |
| Multi-dog appointments | Booking lines store one dog/service each; customer group creation assigns `group_id`, while the compatibility visit is also used as an appointment aggregate. Rescheduling can use visit membership. Reminder fan-in is different: it combines all eligible bookings for one human and date, even if they came from separate booking sessions. | Preserve all-or-none group writes and moves, the 1–4 customer limit, dog/service/add-on/price/payment values, per-dog operational status, stable receipt identity and distinction between separate appointments and a customer’s same-day reminder set. | Keep booking lines and existing group contracts. Do not treat `group_id`, same-day aggregation and `booking_visits` as interchangeable. Before dual-write stops, approve and test a booking-row identity/selection rule for each whole-appointment operation; fail closed when it cannot reconstruct current membership. | [Customer write and capacity tests](../../../supabase/tests/100_customer_write_permissions.test.sql), [customer reschedule tests](../../../supabase/tests/117_customer_reschedule.test.sql), [iOS group/reschedule tests](../../../supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql), [reminder grouping source](../../../supabase/functions/notify-booking-reminder/index.ts). Acceptance: single/multi-dog create, reschedule and replay preserve the exact affected rows; separate appointments on one date are not accidentally moved or confirmed together. | Approve the definition of “one appointment” independent of visit IDs, including treatment of legacy rows with null or conflicting group IDs and multiple appointments on the same customer/date. |
| Reminders | `notify-booking-reminder` sends one combined reminder per human/date and filters the booking rows for each intended recipient. `reminder-send` expands a selected booking to the customer’s active bookings that day, refuses cancelled/no-show or whole-day-closed bookings, and follows the current channel/push rules. Visit IDs are used to decide whether an iOS Confirm action can safely target one visit. Partial-day closures keep existing bookings and do not suppress their reminders. | Preserve reminder eligibility, per-customer/day fan-in, recipient/trusted-contact filtering, accurate dog/time content, deduplication, channel policy, opt-outs and the distinction between provider acceptance and delivery. Ambiguous send outcomes must not cause blind fallback/retry. Reminders must not be presented as satisfying #604’s post-reschedule notification requirement. | Remove visit reads from reminder grouping while retaining the existing booking/human/date algorithm. Port the Confirm action to a proven booking-row group contract or retire it through the supported-client process before removing its RPC; do not add a new reschedule-intent system under this retirement plan. | [Reminder Edge source](../../../supabase/functions/notify-booking-reminder/index.ts), [staff reminder source](../../../supabase/functions/reminder-send/index.ts), [push grouping tests](../../../supabase/functions/_shared/reminderPush.test.ts), [send contract](../../../src/security/reminderSendContract.test.ts), [delivery contract](../../specifications/notification-delivery.md). Acceptance: same-date fan-in, separately booked appointments, recipient filtering, closed/no-show suppression and Confirm eligibility are tested; channel outcomes remain truthful. | Decide whether iOS Confirm remains supported and the exact behavior when one customer has multiple appointments on the same date. Keep the #604 manual-contact requirement visible until #604 is separately met or changed. |
| Salon-closure tasks | Whole-day close creates immutable `closure_rearrangement` todos linked to `booking_visit_id` and date. The staff completion RPC takes the date lock and refuses completion while an active booking remains on that closed date, unless staff reopened the day. Partial-day closures instead use seat blocks, keep existing bookings visible as NEEDS ATTENTION and do not move/cancel them or change reminders. | Preserve task existence and history, the task-to-appointment association, race-safe completion check, closed-day enforcement and the partial-day closure/seat-block behavior. Never complete or delete an open task just to remove its FK. | Keep closure behavior unchanged while replacing the visit reference with an approved stable booking-row/group reference or a carefully specified immutable booking snapshot. Retain the guarded completion RPC semantics; do not auto-move or cancel bookings. Leave partial-day closure enforcement on existing seat blocks. | [Closure integrity migration](../../../supabase/migrations/20260728214151_closure_integrity.sql), [legacy task repair](../../../supabase/migrations/20260729062815_closure_legacy_active_task_repair.sql), [partial-day closures](../../partial-day-closures.md), [closure tests](../../../supabase/tests/177_closure_integrity.test.sql) and [178](../../../supabase/tests/178_closure_legacy_task_repair.test.sql). Acceptance: task remains open while any covered active booking remains; completion and reopening races are covered; partial closures still block both seats and retain NEEDS ATTENTION display. | Decide what immutable appointment membership a closure task tracks after a group changes, and whether task history should retain original booking IDs when a booking is moved, cancelled or merged. |
| iOS compatibility | The native app uses the same booking create and reschedule RPCs, and its reminder action calls `confirm_customer_booking`. The current SQL confirms every Booked row in a visit and updates visit revision/request state; push Confirm is only eligible when one visit is proven. The 7 December workflow records both relevant iOS migrations in the production migration ledger, while the API contract/README still say the RPC is not deployed. This is historical migration evidence, not proof of installed-client use. | Keep supported iOS builds on a compatible create/reschedule contract; never let schema removal produce an unexplained RPC failure. Preserve confirmation responses and safe failure behavior if the action remains supported. | Keep booking-oriented create/reschedule RPCs. Either make Confirm visit-independent with an approved group contract and compatibility tests, or retire the action in a versioned client path with a backend compatibility/tombstone window. Reconcile stale docs only after owner decision and evidence; do not infer client inactivity from source or a Debug/Release note. | [iOS contract](../../ios-api-contract.md), [iOS API source](../../../ios/SmarterDog/SupabaseBookingClient.swift), [reminder action](../../../ios/SmarterDog/BookingReminder.swift), [Swift tests](../../../ios/AuthCoreTests/BookingReminderTests.swift), [pgTAP 275](../../../supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql), [276](../../../supabase/tests/276_ios_confirm_visit_and_approval_dates.test.sql), [277](../../../supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql). Acceptance: supported app build passes API-contract tests and backend command tests; old supported build has a safe, explicit outcome. | Name the supported iOS release/build window, determine whether reminder Confirm is retained, and approve a compatibility retirement path. Production telemetry/client inventory is explicitly deferred to separately authorized checks. |
| Customer-account merges | Staff-only `merge_humans` locks both accounts, reassigns dogs/bookings and operational references, re-homes legacy visits and deletes empty visits/lineages; it refuses v1 visits. It merges conversations, contacts, cancellation history and deposit-required flags. It does not rehome visit-linked requests, visit deposits or transfer reservations; those children can block visit deletion through non-cascading FKs. | Preserve staff authorization, deterministic lock order, all customer/booking/conversation/contact history, STOP/opt-out provenance, deposit requirement state and atomic failure. Never delete or orphan request, reservation, deposit or audit evidence. | Keep merges available only after separately replacing visit creation/re-homing. Explicitly preserve or safely block any merge with unresolved visit-linked child records; do not silently loosen the v1/manual-review refusal or rewrite immutable request identity. | [Latest merge migration](../../../supabase/migrations/20261129120500_merge_humans_visits_app_conversations_deposits.sql), [merge tests](../../../supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql), [STOP merge provenance](../../../supabase/tests/247_whatsapp_merge_stop_provenance.test.sql). Acceptance: legacy merge succeeds with preserved references; pending/closed requests, todos, deposits and reservations are either safely retained/ported or leave both accounts unchanged; v1 refusal and opt-out tests remain green. | Decide how winner/loser identity applies to pending requests, audit and financial history; whether unresolved child rows keep the merge blocked; who can resolve them. No production occurrence/count is known. |
| Financial and audit records | Booking payment history records persisted payment edits independently on booking IDs and is active in production. The visit substrate also defines immutable financial ledger, visit deposits, incident/audit, refund/credit/transfer, reconciliation, contact-event and service-prepayment records. Their deployed use and current row counts were not checked; policy mutation remains inactive. | Preserve booking payment history and every financial/audit event, its immutable links, totals/balances, correction provenance and account association. No cascade deletion, heuristic reassignment or claim that an archived record is queryable. | Retain booking-level payment history unchanged. For visit-linked records, choose an approved live successor or verified access-controlled archive before deleting any referenced visit/FK; keep all unresolved items live until that gate passes. Do not activate v1 or invent booking IDs to replace visit IDs. | [Visit finance migration](../../../supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql), [payment-history migration](../../../supabase/migrations/20260927160000_booking_payment_history.sql), [financial pgTAP](../../../supabase/tests/150_visit_deposits_incidents_credits.test.sql), [payment-history pgTAP](../../../supabase/tests/230_booking_payment_history.test.sql), [payment-history recovery contract](../../payment-history.md). Acceptance: immutability, reconciliation/refund-credit links and booking-history correction remain intact; any archive has matching counts, relationship closure, checksums/totals and a successful disposable restore before contract migration. | Approve retention/queryability by record class, archive destination/access/key custody/retention, and ownership of open liabilities or incidents during account merge. No live export or production data access is authorized. |

### Recommended smallest safe first implementation package

After this matrix is reviewed and the merge disposition is explicitly accepted,
the smallest safe first package is a **migration-free pgTAP characterization
test** in
[`271_merge_humans_visits_and_app_conversations.test.sql`](../../../supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql):
create synthetic loser/winner accounts with one pending visit-bound change
request and its linked todo, call `merge_humans`, then assert the operation
fails atomically and both accounts, booking rows, request and todo remain
unchanged. Assert the safety outcome, not incidental SQL error wording.

This closes a known test gap around the current non-cascading visit FK and
guards against silent data loss without choosing how such requests should
ultimately be merged, adding a new command, changing runtime behavior, editing
migrations or touching production. It is the only proposed initial package;
implementation still requires separate owner authorization. If the owner
chooses that merges must succeed with pending requests, stop and revise this
package to test the approved transfer/retention behavior instead.

### Stage 1 — Approve retained behaviour and data

Review the matrix above and record accepted preservation, retirement or
replacement choices, together with the named owner and acceptance tests.
Resolve its explicit questions for appointment identity, manual approvals,
iOS support, closure-task identity, account merges and financial retention.
Keep #604's manual-contact requirement and open status visible; decide
separately whether it remains future work or needs a replacement design.

**Exit:** owner-approved behaviour matrix and retention schedule; no unresolved
policy or customer-promise choice is hidden in implementation. This exit is
planning approval only; it does not authorize implementation, production reads,
exports, migrations, deployments or removals.

### Stage 2 — Approve and rehearse preservation

Define an authorized export/archive package, integrity manifest, access and
retention controls. Rehearse it on synthetic/disposable data; request any
separate production read/export authority needed for live evidence. Restore the
archive into a disposable project and verify relationships and retained
financial/audit meaning.

**Exit:** owner accepts the archive destination, restore evidence and retained
data classification. No live export or production query occurs without its own
explicit scope and authorization.

### Stage 3 — Decouple consumers while schema remains

In serial, independently reviewed PRs, replace or retire every confirmed
booking, Edge, iOS, account-merge and support-tool dependency. Replace/gate
`merge_humans`'s visit creation/re-homing before stopping the compatibility
dual-write. Drain or safely port pending/waiting change requests, linked staff
to-dos and held reservations without losing their identities or decisions.
Preserve existing booking-row behaviour and the current manual customer-contact
process. Do not introduce a visit-authority command or activate v1 policy. Keep
all visit schema and ordinary compatibility writes during this stage.

**Exit:** tests and source inventory show no supported runtime consumer
requires the retiring contract; deployed-version evidence agrees; #604 is
still explicitly unresolved or has a separately approved replacement plan.

### Stage 4 — Stop compatibility dual-write and observe

Add a forward migration replacing the latest booking creation/update/delete
functions and triggers so they no longer create or synchronize visits. Preserve
atomic booking inserts, existing gates and all non-visit side effects. Keep
visit tables and data during an owner-approved observation window; record
whether any supported client or function still attempts the retired path.
This stage may begin only after `merge_humans` and every independent visit
writer/read path has been replaced or gated and the pending-request drain/port
is verified. The visit tables remain available for the observation period.

**Exit:** no new compatibility records or runtime reads during the agreed
window, all surviving booking paths pass, and the archive/recovery package is
ready. The observation window and acceptance evidence are set by the owner,
not invented here.

### Stage 5 — Contract schema in small migrations

Only after Stages 0–4 pass, prepare serial migrations to remove obsolete
visit-dependent functions, grants, projections, FKs/columns and finally
eligible tables. Immediately before the first delete, run the **final verified
preservation gate** defined in Data/database changes. Keep financial/audit
records or move them to the approved retained schema/archive; do not let
cascades choose data policy. Rehearse, review and obtain separate owner
authorization for each production application.

**Exit:** exact postconditions and recovery are verified on the named target;
no dependent application or function is merged against a missing contract.

### Stage 6 — Verify, document and close out

Run post-removal smoke checks for booking creation, edit, reschedule, cancel,
reminders, customer access, account merge, capacity and retained financial
history. Confirm no policy activation. Record release evidence, archive
retention and restore ownership. Keep #604 open unless its own acceptance
criteria are met or the owner explicitly changes the requirement.

## Testing

Run focused tests for each consumer before its schema dependency is removed:

- pgTAP: booking insert/update/delete; single- and multi-dog atomic staff and
  customer RPCs; RLS/grants and authorization failures; calendar/capacity
  gates; customer reschedule and reminder-confirm semantics if retained;
  account merge with a plain legacy booking, pending and closed change
  requests, linked open todos, held destination/deposit-transfer reservations,
  visit deposits and financial ledger rows; the non-legacy-visit merge refusal;
  visit-linked financial/audit preservation; and absence of visit writes from
  both booking triggers and independent functions after dual-write retirement.
- Existing focused evidence to retain/re-run where applicable:
  `supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql`,
  `supabase/tests/280_merge_humans_pending_reschedule_request.test.sql`
  (currently a characterization of the FK failure, not a passing merge
  behaviour contract),
  `275_ios_customer_confirm_payment_reschedule.test.sql`,
  `276_ios_confirm_visit_and_approval_dates.test.sql` and
  `277_ios_confirm_reschedule_lock_order.test.sql`. The current merge test
  does not cover deposit children, closed requests or held reservations; those
  cases are still required.
- Concurrency: `npm run test:db:concurrency` if booking triggers, lock ordering,
  row revisions or capacity-adjacent writes change.
- Edge: reminder aggregation, push-confirm target selection, cancellation
  suppression and recipient/deposit handling; run Deno tests and
  `npm run check:edge-types`.
- Web: production-caller guard, retained RPC/client contract tests and
  generated-type drift. Verify any removed command has no supported caller.
- iOS: API contract and reminder/reschedule tests; use Xcode Cloud for the
  application build where source or wire contracts change.
- Migration chain: build from zero on a disposable database; run applicable
  pgTAP suite and migration-order checks. Prove archive restore and checksums
  independently of app tests.
- Repository checks for a docs/code PR: `npm run check:docs`, `npm run lint`,
  `npm run typecheck`, `npm run check:migrations`, `npm run test`, and
  `npm run build`.

No test may read identifiable production data. An omitted or unavailable
check is recorded with its reason and consequence; it is not treated as passed.

## Observability

Before Stage 4, define low-PII evidence that detects visit writes, function
failures, customer reminder changes and lost booking/financial links. Prefer
counts and stable operation/error codes; no customer names, phone numbers,
addresses or message bodies in general evidence. Name who monitors the
observation window and how to halt the contract stage. Thresholds and window
length require owner agreement.

## Documentation updates

Update the current booking-policy and iOS API contracts, affected function
contracts, the migration/rollback runbooks, the architecture overview,
traceability and changelog only as each accepted stage changes behaviour.
Preserve historical migrations and completed evidence unchanged. Keep this
plan Draft until the owner reviews it; keep it Active only after a scoped
implementation authorization.

## Definition of done

The retirement is complete only when all approved visit-policy objects and
dual-write paths have been removed or retained with a documented reason;
current booking, customer, iOS, Edge, financial and account-merge behaviour is
verified at the exact release SHA; archived data has passed a restore check;
the rollback/forward-recovery boundary is exercised; no customer data or
financial evidence is lost; `previous_day_1500_v1` remains inactive; and #604
is still open unless its own requirement is met or explicitly changed by the
owner.

## Open questions

1. The iOS migrations are confirmed present in production by the successful
   7 December workflow evidence. Which shipped client versions, if any, invoke
   `confirm_customer_booking` or the override-request RPCs, and what is their
   supported retirement window?
2. Which visit-linked financial, incident, contact and policy-audit records
   must remain queryable, and what approved archive/retention/key-custody
   arrangement will preserve them?
3. What is the approved disposition for pending/waiting change requests,
   open request-linked todos, held destination reservations and active deposit
   transfers before `booking_visits` is contracted?
4. What merge behavior is required when the losing human has a visit-bound
   request, deposit, transfer reservation or non-legacy visit? The current
   function does not rehome those dependent request/financial rows and refuses
   non-legacy visits.
5. Does #604 remain a future customer-notification requirement using a
   separately approved booking-operation identity, or does the owner intend
   to change that requirement? Until decided, manual contact remains and #604
   is not satisfied by retirement.
6. What observation window and low-PII evidence are sufficient before stopping
   the dual-write?
7. Which separately authorized production catalog, aggregate request/merge,
   Edge deployment and client-use checks are needed, who will authorize them,
   and what exact project reference and permitted data scope apply?

## Checkpoint

- **Revision and ownership:** Draft Stage 1 proposal on
  `leamonline-visit-convergence-readiness`, based on
  `main@67d48ae77047463e37960311d7af8b0937f720f7`; the #1347 work claim is
  released with this review handoff. No PR opened.
- **Evidence:** the repository-only matrix maps current behavior, preservation
  targets, proposed retirement paths, dependencies/tests and owner decisions
  for all nine requested workflows. It uses the 7 December iOS migration
  evidence and does not infer live client use or data counts. The matrix and
  recommended test-only merge characterization package are proposals, not
  accepted implementation contracts. `npm run check:docs` and plan whitespace
  validation passed. No implementation, production data query/export,
  migration, deployment or removal was performed.
- **Next:** owner review of the matrix and its explicit decisions. Do not begin
  the proposed test package or any other implementation until separately
  authorized. #604 remains open; #620 STOP is unchanged.
