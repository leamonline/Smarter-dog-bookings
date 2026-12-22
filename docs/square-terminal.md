# Card payments on the counter Square Terminal

Staff check a dog out on the iPhone or the website's Today page. When the
Terminal is switched on,
**Card £47** sends £47 to the Square Terminal on the counter instead of only
recording "card" on the booking. The customer taps, inserts or swipes there.
When Square confirms the payment, the server marks the booking **Paid in Full**,
method **card**, `paid_amount` = what Square took, and moves it from
**Ready for collection** to **Completed**, in one write. That is the same write
the manual check-out makes, so takings and reports need no change.

Tips go into the figure on the phone first ("Change amount"), as the owner
decided on 18 December 2026. Tipping on the Terminal is switched off, so the
Terminal never asks the customer for more.

Both the iPhone Today screen and the website's `/staff/today` check-out talk to
the Terminal. Cash, and every check-out while the Terminal is switched off,
is recorded straight away as before.

## How it fits together

| Piece | What it does |
|---|---|
| `public.square_terminal_checkouts` | One row per attempt. Staff can read it; only the service role writes. One open attempt per booking (unique partial index) |
| `begin_square_terminal_checkout` | Locks the booking, refuses one that is not Ready for collection, already Paid in Full, or already on the Terminal, and opens the attempt. Stable `DETAIL` codes: `terminal_bad_amount`, `terminal_booking_not_found`, `terminal_not_ready`, `terminal_already_paid`, `terminal_in_progress` |
| `record_square_terminal_checkout` | Records what Square says and settles the booking the first time it reads `COMPLETED`. Safe to call any number of times, in any order. A finished attempt never reopens, but a late `COMPLETED` always wins, so money Square took always reaches the booking. Since `20261221210000` it also ignores a message for a different Square checkout, refuses `COMPLETED` without a Payment ID and a positive amount, and keeps the first Payment and amount once completed; the reason comes back as `ignored` |
| `hold_payment_while_on_terminal` | Trigger on `bookings`. Refuses to mark a booking Paid in Full while an attempt younger than ten minutes is open on it. `DETAIL` code `terminal_in_progress` |
| `square-terminal` Edge Function | Staff only. `config`, `start`, `status`, `cancel`, `find` (the latest attempt for one booking) and `open` (every attempt still holding a booking). The attempt id is the Square idempotency key and `reference_id`, so a lost answer is resent without charging twice |
| `square-deposit-webhook` | Also hears `terminal.checkout.updated` and calls the same record function. Whichever of the phone's poll and the webhook arrives first settles the booking; the other changes nothing |
| iPhone (`StaffTerminal.swift`) | Shows "Waiting for card on the Terminal… £47" with **Cancel card payment**, then the result. Polls every 2 seconds for up to about 5 minutes |
| Website (`engine/squareTerminal.ts`, `supabase/hooks/useSquareTerminal.ts`, `CheckoutChain.jsx`) | The same wait, Cancel, **Check again** and result on the dog's card, with the same rules (the engine mirrors the Swift). It writes no booking itself: Realtime moves the dog to Collected once the server has settled it. Offline or sample mode means switched off |

### One payment at a time

While a card is on the Terminal, no screen can record another payment for that
booking. The database refuses it, whichever screen, app version or person tries.
Every Today screen also asks for the open payments when it opens, when staff
come back to it, and when a payment is refused, so it shows the same wait and
Cancel instead of the pay buttons. A screen that is already open and in use does
not change until one of those happens; the database still refuses the payment.

The hold lets go when Square says the payment is finished, or ten minutes after
it was sent. Square drops an unanswered checkout five minutes after creating it,
and a lost attempt is never put back on the Terminal for a card after five
minutes, so by then nothing can be waiting. The time limit is there so an outage
at Square cannot stop the salon taking money.

If the answer to `start` is lost, the screen asks the server what happened. It
says "Nothing was taken" only when the server or Square says so. Otherwise it
says it cannot tell, and offers **Check again**, **Cancel card payment** and
**Take payment another way**, for staff who have looked at the Terminal.

If the booking was still paid another way while the card was on the
Terminal, the booking is left alone, the attempt's `outcome` is
`already_paid`, and the phone says to refund one of them in Square.

If the Terminal is out of action, staff cancel and press **Card taken another
way**, which records the card payment by hand as before.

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
`20261221210000_square_terminal_settlement_guard.sql` and
`20261222020000_square_terminal_payment_hold.sql` must be applied first, in that order, and the Square webhook subscription needs the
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

Two gaps were found, and are **fixed in code on #1537 but not yet on staging**.
The fixes need `20261222020000` and a new `square-terminal` deployment there,
then the second-screen and lost-answer cases above run again:

1. **Double payment from a second screen.** Another screen, or the same page
   after a reload, still offered Cash, and the database accepted it. The
   database now refuses it and every screen shows the wait (see
   [One payment at a time](#one-payment-at-a-time)).
2. **"Cancelled. Nothing was taken." could be untrue.** If the answer to `start`
   was lost, Cancel showed that line without asking the server. It now asks
   first, and says so when it cannot find out.
