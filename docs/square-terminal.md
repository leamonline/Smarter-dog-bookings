# Card payments on the counter Square Terminal

## Duplicate charges during containment

Automatic starts stay disabled. Open or refresh **Today** on the website or
iPhone to see pending refund checks, including bookings already collected.
Match the displayed amount and payment reference to the transactions in Square.
Check for an existing refund before taking action. If uncertain, leave the
warning open and reconcile with the salon owner.

After verifying that the duplicate has been refunded in Square, choose
**Confirm existing refund** and **Yes, already refunded** for that payment.
This records the signed-in staff member and time on that checkout. It does
not issue a refund, change the booking, clear another warning or release a
payment hold. Refresh other devices to see the confirmation. An unsuccessful
confirmation leaves the warning in place.

## Normal checkout when enabled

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
| `begin_square_terminal_checkout` | Locks the booking, refuses one that is not Ready for collection, already Paid in Full, or held by an open or `TIMED_OUT` attempt staff have not confirmed, closes open attempts staff have confirmed as `FAILED` with an `expired:` prefix so the unique index clears, and opens the new attempt. Stable `DETAIL` codes: `terminal_bad_amount`, `terminal_booking_not_found`, `terminal_not_ready`, `terminal_already_paid`, `terminal_in_progress` |
| `record_square_terminal_checkout` | Acquires locks in canonical order (`bookings FOR UPDATE`, then `square_terminal_checkouts FOR UPDATE`), records what Square says, and settles the booking the first time it reads `COMPLETED`. Safe to call any number of times, in any order. A finished attempt never reopens, but a late `COMPLETED` always wins, so money Square took always reaches the booking. Keeps all three settlement guards from `20261221210000`, protects `cancelled: TIMED_OUT`, `cancelled: ...`, and `expired:` error markers from non-`COMPLETED` overwrites, and adds `error` and `created_at` to its return JSON |
| `confirm_square_terminal_checked` | Service role only. Stamps `staff_checked_at` and `staff_checked_by` on an unresolved attempt at least ten minutes old. Returns `checked`, `too_soon`, `resolved` or `not_found`. Safe to repeat |
| `hold_payment_while_on_terminal` | Trigger on `bookings`. Refuses to mark a booking Paid in Full while an open or `CANCELED` (`TIMED_OUT`) attempt on it has not been confirmed by staff. For a booking that is not Ready for collection the hold ends by itself after ten minutes. `DETAIL` code `terminal_in_progress` |
| `square-terminal` Edge Function | Staff only. `config`, `start`, `status`, `cancel`, `find` (the latest attempt for one booking), `open` (every open or `TIMED_OUT` attempt staff have not confirmed, whatever its age) and `checked` (staff looked at the Terminal and the card was not charged). `checked` asks Square once more first, takes an attempt it still has open off the Terminal, and shows a payment if Square reports one. If Square does not answer, the staff check still counts. Returns additive `cancelReason`, `expired`, and `holdExpiresAt` fields. `status` (**Check again**) still re-queries Square for `TIMED_OUT` and `expired:` rows so a late `COMPLETED` can be recovered; `cancel` never calls Square cancel on them. The attempt id is the Square idempotency key and `reference_id`, so a lost answer is resent without charging twice |
| `square-deposit-webhook` | Also hears `terminal.checkout.updated` and calls the same record function, normalising `cancel_reason` to uppercase `cancelled: <REASON>`. Whichever of the phone's poll and the webhook arrives first settles the booking; the other changes nothing |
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

Ten minutes after `created_at` (never `updated_at`, which polling advances),
every screen, including one that has just been reloaded, says "We still don't
know if the card went through. Check the Terminal." Staff look for the amount on
the Terminal, then press **Check again** if it went through or **Not paid on the
Terminal** if it did not. One confirmation clears it for every screen. It works
with Square down or the Terminal switched off, so an outage cannot strand the
till. Today only offers it for a dog that is Ready for collection, so for a
booking in any other status the hold ends by itself after ten minutes.

On the next Terminal **Card** press after a confirmation,
`begin_square_terminal_checkout` marks the open row
`FAILED` with an `expired:` prefix so the one-open partial unique index clears;
if Square later reports `COMPLETED`, `record_square_terminal_checkout` still
records it (settling if unpaid or flagging `already_paid` if paid another way).

If the answer to `start` is lost, the screen asks the server what happened. It
says "Nothing was taken" only when the server or Square confirms it (and never
for `TIMED_OUT` or `expired:`). Otherwise it says it cannot tell, and offers
**Check again**, **Cancel card payment** and **Take payment another way**, for
staff who have looked at the Terminal.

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
