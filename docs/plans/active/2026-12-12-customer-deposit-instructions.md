# Customer deposit instructions

Status: Active

Issue: Local follow-up to [#1073](https://github.com/leamonline/Smarter-dog-bookings/issues/1073) and [#854](https://github.com/leamonline/Smarter-dog-bookings/issues/854), both closed. Publishing excluded.

Base: main 092dd73edf4ea42421c420b1acf62261e7fd06b4

Last verified: 2026-12-12

Owners: One local writer for customer receipt, dashboard, booking reads and tests

Dependencies: None

Related requirements: [REQ-UX-001 and REQ-A11Y-001](../../product/requirements.md)

Related ADRs: [ADR 002](../../architecture/decisions/002-separate-visit-authority-from-policy-activation.md)

## Goal

Show the same transfer per outstanding reference on the receipt and dashboard, including after a refresh.

## Why

Two £10 prompts can look like a duplicate. A partial read or a paid sibling can produce the wrong amount.

## Current behaviour

The supplied checkout was 380 commits behind main. On main, BookingWizard sums required rows under the first reference and deadline. bookingsRepo.listDepositStamps omits IDs and settlement. BookingCard renders each awaiting dog separately. No hosted data inspected.

## Desired behaviour

Verify the complete saved set. Show each transfer once with its dogs and London deadline. When the answer is uncertain, keep the saved outcome and offer a read-only check.

## Scope

Customer booking display, read mapping, recovery, tests and flow documentation.

## Non-goals

No changes to eligibility, refunds, release, capacity, booking writes, bank configuration, iOS, messaging or live services.

## Relevant code

BookingWizard.tsx calls useCustomerBookingWizard and bookingsRepo for create and reschedule. See migrations 20261201160000 for the commands and 20260726144002 for stamp_booking_deposit. BookedScreen.tsx and BookingCard.jsx use DepositHoldInstructions.tsx.

## Architecture

Keep the [current policy boundary](../../specifications/booking-policy.md). The signed £10 per visit belongs to inactive v1. The live display uses saved amounts in pounds or DEPOSIT_PER_DOG_PENCE for null, and isAwaitingDeposit. Group only within the existing group and date boundary. The customer client and RLS remain authoritative.

## Data/database changes

None.

## API changes

Extend the internal deposit read with booking and dog identity and settlement fields. No RPC changes.

## UI changes

Keep copy controls, bank fallback, calendar actions and the saved guidance. Provide an accessible recheck without a route back to submission.

## Security/privacy considerations

Only keep identifiers needed to reread the receipt in the signed-in customer's history entry. Never persist amounts, names or bank details there. Use synthetic fixtures only.

## Dependencies

Open PRs #1251 and #1430 concern switched-off iOS payments. #1468 concerns staff notifications. No dependency on those or the #620 STOP.

## Risks

Guard against missing, duplicate, unexpected or reordered rows, invalid amounts, deadline disagreement and accidental retries. A failed read must suppress the entire uncertain instruction set.

## Migration/rollout

Local checks only. The frontend uses existing columns. Revert the frontend changes together if required.

## Implementation sequence

1. Reproduce the split dashboard instructions and partial receipt against synthetic fixtures.
2. Map saved rows in the repository. Test a pure calculation in the deposit engine.
3. Share the customer instructions and isolate receipt rereads from writes.
4. Check refresh, recovery, existing journeys and repository checks.

## Testing

Run `npm run test -- bookingReceipt.test deposits.test bookingsRepo.test BookingWizard BookingCard BookingTerminalScreen DepositHoldInstructions`, followed by `npm run check:docs`, `npm run lint`, `npm run typecheck`, `npm run check:migrations`, `npm run test` and `npm run build`.

## Observability

Compare rendered transfer counts, totals, names, references and deadlines. Inspect synthetic stored rows after recovery. No new telemetry.

## Documentation updates

Update [FLOW-02](../../product/user-flows.md) and [the changelog](../../../CHANGELOG.md).

## Definition of done

Verify one £20 transfer for two £10 holds, settlement, separate references, differing amounts, safe failures, recovery and a no-deposit booking. Record checks and review gaps.

## Open questions

None for the local change. Any publication and release evidence need separate authority.

## Checkpoint

On 12 December 2026 the local branch `fix/customer-deposit-instructions`
used main `092dd73edf4ea42421c420b1acf62261e7fd06b4`. The implementation is
kept on that local branch. No GitHub issue, claim or PR was published.

Six regression cases failed before implementation. The dashboard rendered
two instructions and the receipt accepted incomplete or conflicting reads.
The [receipt tests](../../../src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx)
and [card tests](../../../src/components/customer/BookingCard.deposit.component.test.jsx)
now exercise the shared instructions. The full offline run passed 6,487
tests across 578 files. The final focused run, including `bookingReceipt.test`,
passed 243 tests across 23 files.

A local Chromium fixture at 390 and 1,280 pixels returned one of two rows
on the first read. Rechecking and refreshing the receipt and dashboard gave
the same instruction for Alfie and Bea, £20 once, due at 10:00 BST. The
synthetic store held exactly two bookings and the draft had cleared. The
fixture exercised the React screens and repository mapping with a simulated
customer client. It did not exercise hosted RLS, real payments or messages.

Documentation, migration validation, design-system checks, type checking and
the offline build passed. Lint reported 127 warnings and no errors. The
Chromium icon comparison passed. There were no schema, Edge or capacity
changes requiring database, Deno or concurrency tests.

The receipt keeps customer, booking and dog identifiers in the current
browser history entry. A fresh visit without that history can use the
dashboard. Publication and release evidence remain outside the local task.
