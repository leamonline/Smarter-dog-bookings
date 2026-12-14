# Staff reschedule notifications

Status: Draft
Issue: [#604](https://github.com/leamonline/Smarter-dog-bookings/issues/604)
Base: `main@bcd475b26a0e7051546505842af0290ea1d8af68`
Last verified: 2026-12-13
Owners: Staff booking command, notification delivery and staff UI responsibilities
Dependencies: Exact template approval and production release verification
Related requirements: [REQ-NOT-001, REQ-NOT-002, REQ-NOT-003](../../product/requirements.md)
Related ADRs: [ADR 003](../../architecture/decisions/003-separate-operation-success-from-notification-delivery.md), [ADR 006](../../architecture/decisions/006-manual-target-verified-database-rollout.md)

## Goal and scope

After a staff-initiated appointment move, staff can see whether the appointment
moved and what happened to customer contact. One committed move creates one logical
reschedule notification for each intended recipient. A multi-dog appointment
produces one message per recipient with the affected dogs and their saved times.
When staff explicitly move one dog within a multi-dog appointment, the update
covers only that dog and uses its saved new time. The other dogs keep their
existing slots and are omitted from the message.
If staff undo the move before the message goes out, cancel that recipient's
original message. If it was sent, queue a correction for the same recipient
and dog, using the restored appointment time. If delivery is uncertain, hold
the correction until reconciliation establishes whether the original went out.

The owner directed on 11 December to pursue #604 separately. The recorded
[#620 STOP](../../research/2026-08-09-reschedule-automation-go-no-go.md) continues
to govern the original convergence tranche. This plan proposes a contract for
the current booking-row routes that can survive
[visit substrate retirement](2026-12-09-booking-visit-substrate-retirement.md).
Keep booking policy, existing customer-initiated portal and WhatsApp changes,
unrelated notifications and production enablement outside this implementation.

## Why and current behaviour

A saved move can leave the customer expecting the old appointment time.
[`useBookings.updateBooking`](../../../src/supabase/hooks/useBookings.ts) writes
one booking row, using its staff revision when available. Its full update path
also carries service, confirmation and financial fields, so a new move command
must preserve the existing write and conflict behaviour. The
[booking detail reschedule flow](../../../src/components/modals/booking-detail/BookingDetailOverlays.jsx)
passes the selected booking to this writer and exposes an Undo action that
performs a second write. The delivery flow must account for that reversal so
an already reversed move is not later announced as current. Staff approval goes
through `decide_customer_override_reschedule_request`, introduced in the
[override approval migration](../../../supabase/migrations/20260728133020_customer_override_reschedule_approval.sql).
Re-read the effective definitions and callers before adding or switching a path.

The [reminder-reset migration](../../../supabase/migrations/20260706120000_reset_reminder_on_reschedule.sql)
clears the old reminder when a booking moves. That reminder lifecycle is separate
from direct reschedule contact. The [template registry](../../../src/constants/whatsappTemplates.js)
contains `booking_changed_v1`; verify the exact Meta route and that its approved
parameters can represent per-dog times before selecting it. The existing
[notification log](../../../supabase/migrations/20260403160647_notification_log.sql)
has booking-oriented tracking. [ADR 003](../../architecture/decisions/003-separate-operation-success-from-notification-delivery.md)
defines the additional operation and delivery guarantees #604 requires.

## Proposed architecture and data contract

- Identify the appointment operation in PostgreSQL from an authorised staff
  command and server-validated booking membership. Accept an idempotency key for
  replay, persist the committed operation identity, and reject reuse of the key
  with a different request. Confirm the existing meaning of `bookings.group_id`
  before using it to validate multi-dog membership. For an explicit single-dog
  move, validate the selected booking ID and use that single row as the operation's
  affected set, even when the row belongs to a larger booking group. Build the
  intent's dog and time snapshot from the row that actually moved.
  On ambiguous membership, show staff a review path. Use neither same-customer
  and same-day heuristics nor a new dependency on `booking_visits`.
- Lock affected rows in the established order and check expected revisions.
  Persist the move and its reschedule-only notification intents atomically. A
  stale, failed or unchanged move creates no intent. Enforce one intent per
  operation, recipient and payload version in the database. Store the minimum
  committed appointment and recipient snapshot needed to render and reconcile
  the send, preserving `confirmation_channel` and `notify_human_ids` semantics.
- Keep provider attempts separate from moves. Claim dispatch atomically, record
  attempt history and correlate a provider message ID when available. Retry a
  conclusively unsent, retryable attempt against the existing intent. An
  ambiguous result becomes `delivery_unknown` and requires audited staff
  reconciliation before any new attempt. Provider acceptance and confirmed
  delivery have distinct meanings.
- Use append-only migrations, explicit grants and staff authorisation at the
  command boundary. Keep attempt claims and provider credentials server-side.
  Expose only the staff fields needed for action. Keep identifiers or status
  categories in operational logs and exclude message bodies and contact details.

## API and staff UI

Return the committed booking result and the contact state separately. The UI
must show pending, provider outcome, action required and unavailable states
accurately. A retry calls the delivery path only. For grouped moves, render the
result once at the appointment level. Cover date moves and time-only moves in
the reschedule modal, diary drag and drop, booking edit and staff override
approval. Preserve unrelated booking edits and existing supported client
contracts during rollout.

## Implementation sequence and verification

1. Trace the four staff entry points to the current SQL and inventory supported
   group and partial-move semantics. Start with
   [the staff booking hook](../../../src/supabase/hooks/useBookings.ts),
   [the reschedule modal](../../../src/components/modals/RescheduleModal.jsx),
   [the booking save hook](../../../src/hooks/useBookingSave.ts) and the
   override approval RPC. Resolve the identity and membership questions below
   and record the contract in the notification specification before changing a
   booking write.
2. Add the server mutation and durable intent in one reviewable database slice.
   Start the regression suite with persisted rows for single- and multi-dog
   moves, replay, retries with changed input, stale revisions, capacity refusals,
   ambiguous membership, no-ops and unrelated field preservation. For a selected
   dog within a group, assert that only its row moved and only that dog and its
   persisted new time appear in the intent. Cover Undo before and after the
   provider boundary. Add a two-session test for simultaneous operation replay
   and a competing move.
   Replay migrations locally, run pgTAP and run `npm run test:db:concurrency`.
3. Add dispatcher and reconciliation against a synthetic provider first. Prove
   single claim under concurrency, deterministic routing, accepted, rejected and
   ambiguous outcomes, and retry without further booking writes. Before wiring
   live routing, attach the approved Meta template and fallback decision. Run
   `npm run check:edge-types` and focused Deno tests for changed Edge code.
   Claim a still-pending intent under its row lock before the provider call.
   Before claiming a queued move or correction, reconcile stale operations
   against the current booking so a later move cannot be followed by an obsolete
   message. If a claim races with Undo, resolve the original attempt first.
   Release the held correction only if the original send is established, and
   cancel it if the original is conclusively unsent.
4. Wire staff entry points and delivery state through the reviewed server
   contract. Add focused component and browser coverage for move success with
   delivery failure, retry and inaccessible delivery status. Re-run the
   [override approval tests](../../../supabase/tests/175_customer_override_reschedule_approval.test.sql)
   and existing customer portal and WhatsApp reschedule coverage.
5. Run the repository documentation, lint, type, migration, test and build
   checks. Update [the delivery specification](../../specifications/notification-delivery.md),
   staff user flows, requirements traceability and the delivery runbook before
   release. Use aggregate counts by intent state, age and reconciliation outcome
   and correlate individual attempts only through authorised operator surfaces.

## Rollout and rollback

Verify against synthetic data and a separately approved test environment before
enablement. Record schema and application compatibility in release evidence and
keep staff on the current manual contact procedure until the new route is
approved. Apply any production migration separately to an explicitly verified
target before dependent code can use it. Demonstrate how to stop accepting new
automated moves and stop new provider calls without dropping committed
appointments or their attempts. Reconcile outstanding and ambiguous intents
before resuming dispatch. Roll back code only across a proven compatible
schema boundary. Production application, real customer sends and enablement
require separate authority.

## Open decisions

- Confirm the exact approved WhatsApp template, language, wording and
  parameter mapping. The owner chose SMS when WhatsApp is unavailable or
  definitively fails. Keep ambiguous delivery in reconciliation and apply
  channel eligibility and suppression rules.

## Definition of done

All included staff moves satisfy #604 observably with no duplicate intent on
replay, correct persisted per-dog times, independent contact state and recovery,
and unchanged customer-initiated booking flows. Evidence covers each entry
point, the release and rollback sequence, and the approved messaging route.
Link implementation and verification to #604. The original #620 decision
continues to govern Tranche B.

## Checkpoint

Discovery is pinned to the base above. The draft
[single-row move and Undo migration](../../../supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql)
persists booking changes and per-recipient intents in one transaction. The
[pgTAP contract](../../../supabase/tests/282_staff_reschedule_notification_intents.test.sql)
covers selected-dog scope, revision checks, replay and the three Undo outcomes.
The [two-session test](../../../supabase/tests/283_staff_reschedule_undo_concurrency.test.sql)
proves that Undo waits for a dispatch claim and holds the correction when the
original send may be in flight. Both tests passed on a disposable PostgreSQL 17
fixture schema. Full Supabase migration replay is tracked by draft PR CI.
The [transport migration](../../../supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql)
connects booking detail, diary drag-and-drop, general booking edit and staff
approval to the notification queue. The staff approval wrapper snapshots the
same locked rows as the existing approval command and records one intent per
recipient for the subset of dogs they are entitled to hear about. The booking
edit still applies the exact editable patch in the same transaction as its
intent.

The recovery job drains pending work and expired pre-send reservations. It
holds abandoned provider attempts as unknown. Signed WhatsApp status updates
reporting definitive non-delivery can schedule one eligible SMS. The durable
attempt history preserves each provider receipt and the transition to fallback.
The [staff reconciliation migration](../../../supabase/migrations/20261211111932_staff_reschedule_reconciliation.sql)
adds a review queue to the staff diary. The decision records the staff ID,
prior attempt, evidence, reason and result. It either records delivery or
confirms non-delivery and opens one eligible retry. Reversed or superseded
updates close without a retry. A newer update for the same recipient and
booking waits while an earlier outcome is uncertain.

The browser entry point is disabled unless the release sets
`VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED=1`. The sender also requires the
operator to set the explicitly approved route, plus a verified
`STAFF_RESCHEDULE_META_TEMPLATE_ID` for WhatsApp. The draft recognises `STAFF_RESCHEDULE_NOTIFICATION_ROUTE=whatsapp_sms`
for WhatsApp with SMS fallback. With the route disabled it contacts neither
provider. With the route enabled and no verified Meta template, it uses only
eligible SMS. It also checks the exact language, category, approved
status and body against the template mirror before dispatching. The [template verification record](../../whatsapp-templates/booking_changed_v1.md)
separates the historical approved wording from the missing current Meta
record. Before enabling, reconcile migrations and generated types against
[the separate deposit work](https://github.com/leamonline/Smarter-dog-bookings/pull/1430).
No live provider or production database change was made.

On 12 December 2026 the review panel exceeded the shared UI limits by three
buttons, one input and one text area. Switching to the dashboard controls and
labelled fields restored all 20 focused checks, including the disabled queue
and the requirement for evidence and a reason before a retry. The limits and
the release decision in [#620](https://github.com/leamonline/Smarter-dog-bookings/issues/620)
are unchanged.

## 13 December 2026 release check and retry work

[Database verification](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49041921050/job/150850116701)
and [Edge deployment](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/49041921062)
cover the merged implementation. The production UI flag is absent. Neither
staging nor production lists booking_changed_v1 in its template mirror.
Keep activation separate until current Meta evidence and staging checks are available.

Test a failed SMS after provider dispatch starts. Require a staff reference and
reason to requeue that attempt once. Exclude skipped sends, opted-out recipients
and accepted messages. Keep the existing revision, Undo and receipt guards.
Run the queue, fallback, database and concurrency tests with synthetic data.

Local verification passed for 82 database and concurrency checks, 30 sender
checks and 17 frontend checks. An isolated Chromium fixture at 390 and 1440
pixels used mocked RPC and sender responses to verify one move, one dispatch
and one review after an SMS refusal. Only classified provider rejections and
configuration failures with a recorded SMS start qualify. The staging move,
provider and retry scenarios still require verification before activation.
