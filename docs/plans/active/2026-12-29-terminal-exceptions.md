# Protect Terminal receipts and keep attendance separate

- Status: Active
- Issue: [#1645](https://github.com/leamonline/Smarter-dog-bookings/issues/1645)
- Base: main 2c00441626c66eb5203c7da74177a1dc9ff58108
- Last verified: 2026-12-29
- Owners: database and integration writer, web writer, native writer, Edge and deadline tests writer
- Dependencies: #1638, #1652, #1683, #1684. Compare #1606 and #1626 before any release.
- Related requirements: REQ-AUTH-001, REQ-OPS-002, REQ-UX-001
- Related ADRs: [ADR 011](../../architecture/decisions/011-booking-payment-history.md)

## Goal

A reminder reply leaves the deposit alone. A verified charge reaches staff and the till once. Staff can find and resolve a difference after closing and reopening the diary.

## Why

The [approved rules R1–R3](../../reference/2026-12-28-approved-business-rules.md) cover both a wrong amount and a second receipt for the same handover.

## Current behaviour

At the base revision, pgTAP 295 settles £48 against £47 and 296 retains cash after a late card. A replay can reach another screen after a staff check. The status transition to Reconfirmed used to take unpaid rows out of the Booked-only job.

## Desired behaviour

Keep unresolved card deposits protected. Count verified receipts by London day even during review. Keep a disputed checkout open. Flag a second tender urgently without changing the first payment.

## Scope

Test synthetic attendance and deadline races with #1683, settlement and reconciliation with #1684, staff checkout on web and iPhone, review history and recovery.

## Non-goals

No activation, customer contact, automatic refund, historical payment correction, retention change, live investigation or hosted migration. No edits to the other drafts.

## Relevant code

Trace `mark_reminder_confirmed`, the overdue worker, `square-terminal`, `record_square_terminal_checkout`, `staff_checkout_receipts`, CheckoutChain and StaffTerminal. Retain ADR 011 before and after snapshots.

## Architecture

Acquire the booking lock before the attempt. At the first verified callback, record a case or settle. An unresolved lookup cannot clear the hold after a diary status change. At ten minutes the Edge check requires a matching provider timeout and a staff confirmation. Use the local checkout ID for retries and keep verified receipts separate from booking state.

## Data/database changes

Append one migration after both dependencies. Store one private review per disputed checkout, accessible only through staff-checked commands. Protect the payment against stale edits. Do not rewrite old migrations.

## API changes

Read open reviews with `staff_terminal_exceptions` or the full history for one booking. Resolve with `resolve_terminal_exception`. Read separate verified Terminal legs from the receipt report. Treat a completed device transaction and a settled appointment separately.

## UI changes

Show the requested and actual amounts and the first tender. Require a deliberate decision and note. Recover from reload or a lost acknowledgement. Keep a failed lookup distinct from an empty list.

## Security/privacy considerations

Recheck staff membership server-side. Derive the reviewer from the authenticated session. No customer data in tests, no provider identifiers in the review feed, no sensitive information in review notes.

## Dependencies

Review #1684 at ff667258 and #1683 at 579b9dd9 as separate prerequisites. #1626 at 0248e7d4 uses a different deadline job. #1606 at 128a9076 disables starts and changes recovery and refund attestations. These alternatives overlap. Do not apply them together unexamined. Document mixed notes and receipt evidence for #1642 in the payment history runbook. Leave disposal outside this change.

## Risks

A stale screen could clear cash, a duplicate callback could settle a second time, or a reviewer could count a charge again on the next day. A provider outage cannot demonstrate that no money moved.

## Migration/rollout

Draft only. Reconcile the dependency order and historical exceptions before staging. Rehearse the exact migration set, old clients, disabled starts, sandbox evidence and lost responses on separately approved staging. Require named production approval before any production migration. Keep automatic starts off. If checks fail, stop collection on affected bookings, retain the database protections and receipts, and roll forward with a reviewed correction.

## Implementation sequence

1. Integrate #1684 and the unchanged #1683 delta in isolation.
2. The database writer owns migrations, generated types, pgTAP 295/296, Terminal concurrency, plan and runbooks. The Edge writer owns functions, overdue tests and deadline concurrency. No shared writable paths.
3. The web writer owns src except generated types. The native writer owns ios and the iOS API contract. Both consume the same RPCs.
4. Review and test the combined revision. Open a draft and leave a checkpoint on the issue.

## Testing

Run the repository bar, Edge tests, Swift package tests, pgTAP and two-session scenarios. Cover £46, £47 and £48, paid and waived controls, conflicting and repeated callbacks, both tender orderings, access refusal, concurrent reviewers and a lost response.

### Validation change after the first run

The [first coverage run](https://github.com/leamonline/Smarter-dog-bookings/actions/runs/52643488593/job/162910818532) failed only two horizon tests. The same failures reproduce on #1684 when every remaining day of the month is closed. DateSelection legitimately opens on the following month. Give the horizon suite a fixed mid-month date so it can exercise manual paging and policy retry. Run it alongside the existing automatic advance test in BookingWizard.smoothSteps. Keep the production calendar unchanged.

## Observability

Compare the staff case with both London-dated receipt legs, payment history, reviewer and outcome. A missing or failed read is a stop signal. Keep provider details out of logs.

## Documentation updates

Update [Terminal operation](../../square-terminal.md), [payment history](../../payment-history.md) and the [native contract](../../ios-api-contract.md).

## Definition of done

Persisted synthetic assertions and both clients must agree. Record what actually ran, outstanding checks, dependency heads and the draft link on the issue. Deployment and owner acceptance remain separate.

## Open questions

Which containment and deadline drafts will proceed to staging? No decision is needed to test this isolated candidate.
