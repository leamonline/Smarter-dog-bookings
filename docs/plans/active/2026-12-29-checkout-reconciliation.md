Status: Active
Issue: #1638
Base: main 2c00441626c66eb5203c7da74177a1dc9ff58108
Last verified: 2026-12-29
Owners: Checkout, receipts, weekly report and staff clients
Dependencies: #1652, #1683, #1626, #1606, #1645
Related requirements: REQ-OPS-001, REQ-SEC-001, REQ-REL-002, #1638
Related ADRs: ADR 002, ADR 006, ADR 011, ADR 018

# Checkout and receipt dates

## Goal

Record £45 at collection for a £60 service with £15 already taken. Show each receipt once on its London date and under its own method.

## Why

A price, a payment marker and a receipt answer different questions. Taking a deposit twice distorts the till and risks charging a customer twice.

## Current behaviour

Booking Detail passes the subtotal even when its button says £45. Some edits remove the deposit. Today and Terminal already send the balance. Today substitutes a guide price when the amount is missing. Weekly Cash-Up groups expected value by appointment date. A required booking can gain a deposit timestamp on direct settlement.

## Desired behaviour

Keep appointment estimates apart from money received. Retain deposits after settlement. Zero balances require no further tender. Preserve unknowns, corrections and prior dates. A provider match and staff entry carry different evidence.

## Scope

The integration owner owns database, types, wrappers, reports, Today and shared hooks. Booking detail and calendar components and their tests form one UI slice. Staff iPhone code and its unit tests form a separate slice. Integrate these on the claimed branch before publishing. No other branch, configuration or unrelated paths.

## Non-goals

No new ledger, historical backfill, payment activation, refund or policy change. No changes to appointment capacity, customer writes, messaging or reschedule commands.

## Relevant code

Follow buildMarkPaidPatch, PaymentStateSection, useBookings, StaffCheckout, record_square_terminal_checkout and buildWeeklyCashUp. Compare the six fields in booking_payment_snapshot with ADR 011.

## Architecture

Keep bookings authoritative. Read a bounded staff report in one snapshot. Match confirmed provider evidence separately from staff records. Never use guide price, appointment date or a lone deposit timestamp as a receipt.

## Data/database changes

Add nullable deposit tender and a read projection in a new migration. Preserve the existing audit and permissions. No edits to deployed migrations or old rows.

29 December refinement. The initial approach of reading the original booking date of receipt cannot distinguish a charge confirmed after a move from a credit copied onto a replacement. Preserve the first successful confirmation timestamp on the existing Square payment. Match against the booking holding that credit. Keep the original booking as the evidence for a pre-migration carry where it exists. The combined staff move and edit allowlist needs the same deposit method field. Keep its notification behaviour and revision guard intact.

## API changes

Staff clients request an inclusive London date window. Reject invalid ranges and unauthorised calls. Missing or failed reads must display an unavailable state.

## UI changes

Display appointment price, deposit and amount outstanding or collected. Retain the collected dogs list and expected weekly breakdown even when receipts are unavailable.

## Security/privacy considerations

Check staff status on the server. Return no customer details or provider payment identifiers. The existing whole-booking notification paths forward the tender category internally. No notification template consumes it. Use synthetic fixtures only.

## Dependencies

#1683 owns the pending-card hold, first overdue review and final locked check. Coordinate its migration with #1626 before release. Review #1606 and #1645 separately for late or mismatched Terminal outcomes. Rebase and regenerate shared types in agreed merge order.

## Risks

A carried payment or replacement can resemble a second receipt. Uncertain amounts, conflicting card evidence and missing dates require staff review. Old clients can still write ambiguous amounts until upgraded.

## Migration/rollout

Draft only. Rehearse the named migration with synthetic cases on separately authorised staging before production approval. Install schema before clients. Roll back clients first and retain data. Check reschedules with notifications, corrections, Terminal and iPhone before release.

## Implementation sequence

1. Correct writes and retain the original deposit.
2. Read dated receipts independently of the appointment window.
3. Compare web and iPhone. Verify persisted values and provider evidence.
4. Document operational checks, review the diff and open a draft.

## Testing

Use persisted row tests, Swift tests, pgTAP, lint, documentation, types, migration checks, full suite and build. Include £0, £15 and £60 deposits, mixed methods, missing fields, closed days, repeat callbacks, London boundaries and failure. Run the pending race suite on the integrated candidate with #1683.

## Observability

Compare each method with independent receipts. Treat discrepancies, uncertain items and unavailable reads as review work. Do not retry an ambiguous charge.

## Documentation updates

Update payment history guidance, Terminal notes and the iPhone contract. Preserve dated reference snapshots.

## Definition of done

Checked draft with evidence against #1638 and explicit release dependencies. Verify the combined pending protection before closing the issue.

## Open questions

Deployment state and historic sums without independent evidence remain unknown.

## Checkpoint

Use the issue for the latest head, checks and handover. Resume by comparing the draft to main and checking the dependencies above.
