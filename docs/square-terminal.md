# Card payments on the counter Square Terminal

Staff check a dog out on the iPhone or the website's Today page. When the
Terminal is switched on,
**Card £47** sends £47 to the Square Terminal on the counter instead of only
recording "card" on the booking. The customer taps, inserts or swipes there.
In the [#1645 draft](plans/active/2026-12-29-terminal-exceptions.md) an exact, verified payment settles once. A discrepancy or extra payment goes to staff review. These are candidate instructions. No deployment, live configuration or real payment has been verified.

For a £60 groom with £15 already received, the [#1638 checkout candidate](payment-history.md#balances-and-cash-up-in-the-1638-candidate) sends £45 (4,500 pence) to the reader. A fully covered appointment needs only handover. Keep the original deposit date and method.

## When a receipt needs review

1. Stop collecting money on that booking. Open **Needs Attention** or the staff checkout. Check the appointment, requested amount and actual capture against the original receipt. A missing check or unavailable report is a reason to pause. Refer it to Sam or Leam.
2. If the request was £47 and the reader took £46 or £48, the card receipt counts once immediately. The appointment stays unpaid pending review. Confirm the agreed amount with Sam or Leam. Accept the actual amount only when it settles the balance. Otherwise leave the case open.
3. If staff have already taken cash and the card later succeeds, the cash stays on the booking. Both receipts count towards gross takings. Treat the case as urgent. Check the two receipts with Sam or Leam. Record the resolution only once the discrepancy has been dealt with. This action never requests a refund.
4. Record the checks and outcome without customer or banking details. If the reply is lost, reload the booking history before retrying. Identical retries by the same reviewer return the recorded decision. Another reviewer must refresh. The record retains reviewer, time and outcome.
5. Reconcile the separate [receipt entries](payment-history.md#terminal-reviews-in-the-1645-candidate) by London day. Do not use Undo to remove a confirmed payment.

Tips go into the figure on the phone first ("Change amount"), as the owner
decided on 18 December 2026. Tipping on the Terminal is switched off, so the
Terminal never asks the customer for more.

Both the iPhone Today screen and the website's `/staff/today` check-out talk to
the Terminal. Cash, and every check-out while the Terminal is switched off,
is recorded manually only once the booking is clear of unresolved attempts and review holds.

## How it fits together

| Piece | What it does |
|---|---|
| `public.square_terminal_checkouts` | One row per attempt. Staff can read it; only the service role writes. One open attempt per booking (unique partial index) |
| `begin_square_terminal_checkout` | Locks the booking, refuses one that is not Ready for collection, already Paid in Full, or held by an open or `TIMED_OUT` attempt staff have not confirmed, closes open attempts staff have confirmed as `FAILED` with an `expired:` prefix so the unique index clears, and opens the new attempt. Stable `DETAIL` codes: `terminal_bad_amount`, `terminal_booking_not_found`, `terminal_not_ready`, `terminal_already_paid`, `terminal_in_progress` |
| `record_square_terminal_checkout` | Locks booking then attempt. Compares the verified Payment and amount. Replays preserve the original. A late `COMPLETED` can still produce a receipt after cancellation. An exact first receipt settles. Other outcomes include `amount_mismatch` and `already_paid`. |
| `confirm_square_terminal_checked` | Service only. Requires the staff actor, a known checkout and a timeout at least ten minutes after creation. Can return `checked`, `too_soon`, `unverified`, `resolved` or `not_found`. |
| `hold_payment_while_on_terminal` and `protect_terminal_receipt` | Refuse competing payment while unresolved and prevent a stale edit or Undo from replacing verified money. A status change cannot clear the hold. Errors include `terminal_in_progress` and `terminal_review_required`. |
| `staff_terminal_exceptions` and `resolve_terminal_exception` | Staff-only review queue and booking history, with a locked decision and one note of 1–500 characters. An accepted difference completes a ready handover. Reconciling two payments leaves both intact. |
| `square-terminal` Edge Function | Staff only. `config`, `start`, `status`, `cancel`, `find`, `open` and `checked`. The attempt ID is the Square idempotency key and reference. A missing ID or failed lookup cannot authorise a replacement charge. |
| `square-deposit-webhook` | Verifies the signature and linked Payment and uses the same record command. A delayed poll cannot erase a committed receipt. |
| iPhone (`StaffTerminal.swift`) | Shows "Waiting for card on the Terminal… £47" with **Cancel card payment**, then the result. Shows a dedicated timed-out warning (never "Nothing was taken.") on `TIMED_OUT` and `expired:` attempts, stops polling, offers **Check again**, and ten minutes after sending offers **Not paid on the Terminal**. Polls every 2 seconds for up to about 5 minutes (stopping at `holdExpiresAt`) |
| Website (`engine/squareTerminal.ts`, `supabase/hooks/useSquareTerminal.ts`, `CheckoutChain.jsx`) | The same wait, Cancel, timed-out/expired hold state, **Check again** and result on the dog's card, with the same rules (the engine mirrors the Swift). It writes no booking itself: Realtime moves the dog to Collected once the server has settled it. Offline or sample mode means switched off |

### One payment at a time

While a card is on the Terminal, or has timed out, no screen can record another
payment or start a second Terminal attempt for that booking. Square documents that a timed-out checkout can still transition from
`CANCELED` (`TIMED_OUT`) to `COMPLETED` if the reader was completing payment as
the timeout landed, so `TIMED_OUT` keeps the hold and never says "Nothing was
taken." `BUYER_CANCELED` and `SELLER_CANCELED` still release the hold straight
away. The database refuses competing payments whichever screen, app version or
person tries. Every Today screen also asks for the open payments (including
active `TIMED_OUT` holds) when it opens, when staff come back to it, and when a
payment is refused, so it shows the same wait or timed-out warning instead of
the pay buttons. A screen that is already open and in use does not change until
one of those happens; the database still refuses the payment.

The hold lets go when Square confirms a non-timeout cancellation (`BUYER_CANCELED`,
`SELLER_CANCELED`), when a card fails definitively, or when staff say they have
checked. The owner chose this on 24 December 2026: time alone does not bring the
pay buttons back, because silence is not proof that the card was not charged.

Ten minutes after `created_at`, look at the Terminal and check Square. Use **Check again** if the card went through. Use **Not paid on the Terminal** only after checking it did not. The Edge Function checks the provider again. An identified, matching timeout and a recorded staff check permit an alternative payment. Active, unreachable or unverifiable payments remain on hold. An earlier staff check cannot prevent a genuinely late success.

If a start response is lost, find the existing attempt. Checking or cancelling never issues a new Create request. If the provider ID is lost, preserve the hold for the webhook and escalate to Sam or Leam. Check payment history even if automatic starts are disabled.

### Release boundary for #1645

Keep starts off. The [migration](../supabase/migrations/20261229235000_terminal_exception_review.sql) follows the #1683 and #1684 migrations in this draft. Rehearse with synthetic data and separately approved Sandbox access. Check any historical exceptions for missing or conflicting receipts before release. An existing verified discrepancy is surfaced without reversing an earlier settlement. Cases without reliable evidence require separate investigation. The case reference protects the original checkout from deletion. Escalate any affected deletion or payment correction for a reviewed recovery.

Reconcile #1606 separately. It disables starts and uses different recovery and refund evidence. Do not install both sets of protections without a combined review. Check old clients with the new database before enabling any workflow. Older clients may misread a completed device transaction or reject the extra receipt kind. Coordinate the Edge handlers and both staff clients. A shared Edge module changes the deployment scope. If a check fails, retain the evidence, pause collection on affected bookings and roll forward with a reviewed correction.

## Switching it on

Nothing reaches a Terminal until every one of these is set on the project's
Edge Function secrets:

| Secret | Value |
|---|---|
| `SQUARE_TERMINAL_ENABLED` | `true` |
| `SQUARE_ACCESS_TOKEN` | Already set for deposits |
| `SQUARE_TERMINAL_DEVICE_ID` | The paired Terminal's device id (below) |
| `SQUARE_ENVIRONMENT` | Leave unset for the sandbox. `production` takes real money |

Status and cancel keep working with the switch off, so an attempt already on
the Terminal can always finish.

The website calls the function from the browser, so its origin must be on the
function's CORS allowlist. The default list covers smarterdog.co.uk; a Vercel
preview needs `SQUARE_TERMINAL_ALLOWED_ORIGINS` (comma-separated) to include it.
The iPhone sends no Origin and is allowed by its staff sign-in alone.

The migrations `20261218120000_square_terminal_checkouts.sql`,
`20261221210000_square_terminal_settlement_guard.sql`,
`20261222020000_square_terminal_payment_hold.sql` and
`20261224100000_square_terminal_staff_check.sql` must be applied first, in that order, and the Square webhook subscription needs the
`terminal.checkout.updated` event added (same URL as the deposit events).

### Sandbox

Square's sandbox has no real Terminal. It offers test device ids that act out
each outcome:

| Device id | What happens |
|---|---|
| `9fa747a2-25ff-48ee-b078-04381f7c828f` | Paid (amounts up to the equivalent of $25; larger stay pending) |
| `841100b9-ee60-4537-9bcf-e30b2ba5e215` | The customer cancels |
| `0a956d49-619a-4530-8e5e-8eac603ffc5e` | Times out |
| `da40d603-c2ea-4a65-8cfd-f42e36dab0c7` | Never picked up, so it can be cancelled |

### The real Terminal (needs the owner)

1. In the Square Dashboard, create a device code for the Terminal API
   (Devices → Device codes, or `POST /v2/devices/codes` with product type
   `TERMINAL_API`).
2. On the Terminal, sign in with that code. Square then reports the paired
   `device_id`.
3. Set `SQUARE_TERMINAL_DEVICE_ID` to it, and `SQUARE_ENVIRONMENT=production`
   only once the owner approves taking live payments.

## Staging rehearsal for #1537

See the [verification plan](plans/active/2026-12-21-terminal-rehearsal.md).

The [migration receipt](migrations.md) records the staging SQL under ledger
version `20261221162455`. Compare the SQL checksum before rehearsal. Do not
apply the file again just because its filename uses a different timestamp.
The production migration check is independent.

1. Confirm the staging project `btjnxvgkpdbfrrqxvkfj`, an isolated synthetic
   staff account, a synthetic Ready for collection visit and a sandbox seller.
   Obtain approval for the exact function deployments and configuration first.
   Keep the switch off during deployment. Deploy both `square-terminal` and
   `square-deposit-webhook` from the same reviewed revision. The latter also
   handles deposits, so preserve its existing events and signature verification.
2. Confirm the sandbox API token can read Payments and manage Terminal actions.
   Set the sandbox device, the exact staging browser origin, and the sandbox
   webhook URL and signature key. Never point a preview or a test phone at
   production. Check the staff config is disabled before enabling the switch.
3. With the switch enabled, use a fresh synthetic visit per case. Take £1 on
   the success device. Check one attempt, one settled booking and £1 in takings
   after both polling and webhook delivery. Compare the linked completed GBP
   Payment total. A missing or unrelated Payment must leave the attempt open
   and a completed webhook must return 503 for retry.
4. Repeat with buyer cancellation, timeout and staff cancellation. Check that
   unpaid visits remain unpaid. If the initial response is lost, keep the
   attempt open, refresh status with the same attempt ID and cancel once
   Square identifies the checkout. Never take another tender while uncertain.
   Test a second staff session and record any alternate-payment exposure
   before considering production. Verify the existing deposit flow separately.
5. To stop, disable new attempts, reconcile open attempts against sandbox
   Payments, and verify staff config again. Restore the previous webhook build,
   subscription and settings only after reconciliation. Preserve the ledger
   and attempt history. Record synthetic results and release identifiers only.

### Staging results, 21 December 2026 (22:13 to 22:16 UTC)

Run against `square-terminal` v11 and `square-deposit-webhook` v27, both built
from `1a62a90`, with both migrations applied. Square sandbox, a temporary staff
sign-in and six made-up bookings, called over HTTPS as the website calls it.
The screens themselves were not driven. All test records were deleted afterwards.

| Case | Result |
|---|---|
| Paid £1, status polled | Settled once: Paid in Full, card, £1.00, Completed, Payment ID stored |
| Paid £1, never polled | Settled by Square's webhook alone, about 2 seconds after the attempt opened |
| Start answer lost, then paid | Attempt stayed open, a cancel did not close it, two simultaneous status reads resent it, one settlement |
| Customer cancels / times out | Attempt `CANCELED` (`BUYER_CANCELED` / `TIMED_OUT`), booking still unpaid |
| Staff cancel from a second session | Attempt `CANCELED` (`SELLER_CANCELED`), booking still unpaid |
| Second session presses Card | Refused with 409, nothing sent |
| Second session records **cash** while the card is on the Terminal | **Accepted, and Square also took the card.** Cash record kept, attempt `already_paid` |

The never-polled case settles `terminal.checkout.updated` delivery: only that
branch of the webhook, or a status read, can settle an attempt, and there was no
status read. Every Square delivery seen in the log answered 200.

The customer-cancel, timeout and lost-answer attempts were opened with
`begin_square_terminal_checkout` directly, naming the sandbox device, so the
staging device secret was not changed.

Not covered: a Payment total that differs from the amount asked for. The sandbox
always takes the amount sent, so that rule rests on the automated tests and the
rolled-back database check in [migrations.md](migrations.md). The existing
deposit flow was not re-run.

Two gaps were found here. Both are fixed on #1537 and passed on staging on
24 December 2026 (next section):

1. **Double payment from a second screen.** Another screen, or the same page
   after a reload, still offered Cash, and the database accepted it. The
   database now refuses it and every screen shows the wait (see
   [One payment at a time](#one-payment-at-a-time)).
2. **"Cancelled. Nothing was taken." could be untrue.** If the answer to `start`
   was lost, Cancel showed that line without asking the server. It now asks
   first, and says so when it cannot find out.

### Staging results, 24 December 2026 (10:16 to 10:17 UTC)

Run against `square-terminal` v12 and `square-deposit-webhook` v28, both built
from `68a9cb0` and compared file by file after deployment, with
`20261224100000` applied. Square sandbox, a temporary staff sign-in
(`terminal-test-1537@example.invalid`) and 11 made-up bookings, called over HTTPS
as the website calls it. The screens themselves were not driven, on the website
or on an iPhone.

| Case | Result |
|---|---|
| Paid £1, status polled / webhook only / start answer lost | Settled once each: Paid in Full, card, £1.00 |
| Second session records cash or card while the amount is on the Terminal | Both refused (`terminal_in_progress`); a second start answers 409 |
| Staff cancel, customer cancel, staff cancel after a lost answer | Attempt `CANCELED`, booking unpaid, then cash accepted |
| Timeout, under ten minutes old | Cash and a new card payment refused; **Not paid on the Terminal** refused as too soon (409) |
| Timeout, over ten minutes old | Still in `open`, cash and card refused; `checked` cleared it, then cash accepted |
| Still waiting at Square, over ten minutes old | `checked` took it off the Terminal (`SELLER_CANCELED`), then cash accepted |
| Square never answered, over ten minutes old | `checked` cleared it without sending it to Square; a new card payment then settled |
| `checked` after a payment | Answered paid, changed nothing |

The two staff checks that cleared an attempt recorded who checked and when. The
over-ten-minutes cases were made by moving `created_at` back, not by waiting.
Not covered: Square completing a payment after staff cleared it, and an outage at
Square during the check. Both rest on the automated tests.

The £10 deposit flow was re-run against the same webhook build: a declined card
left the booking unpaid, a good card marked it Deposit Paid, a repeat was refused,
and a staff refund went from `refund_pending` to `refunded`. Every Square
delivery in the log answered 200.
