# Payment history and correction

Status: Active in production from 27 September 2026
Issue: [#879](https://github.com/leamonline/Smarter-dog-bookings/issues/879)
Decision: [ADR 011](architecture/decisions/011-booking-payment-history.md)

## What the history means

`booking_payment_history` records successful persisted payment changes, with
before/after values, actor UUID, claimed database/API role and recording time.
It does not prove cash was received. A missing actor UUID means a database or
service action, not an identified member of staff. Values before installation
are unknown except for the state captured by the first subsequent edit.

The six captured fields are `payment`, `paid_amount`, `payment_method`,
`paid_at`, `deposit_amount` and `deposit_received_at`. Amounts retain their
existing pound units and precision. Price overrides, services, notes, names,
contacts and bank references are excluded. Reports keep reading bookings.

## Balances and cash-up in the #1638 candidate

**Release status**. These instructions require the [checkout changes](plans/active/2026-12-29-checkout-reconciliation.md) and the corresponding migration. They describe the candidate for review. Installation and live configuration are unverified.

1. Check the appointment price and any deposit before taking payment. Record a transfer only after checking the bank. In Booking Detail, use **Deposit received** for the transfer shown. When entering another deposit, choose its actual method and save it when received. If the method is unknown, leave it unknown.
2. For a £60 groom with a £15 deposit, take £45. Confirm the amount on the button and the method actually used. A £60 deposit leaves £0 to collect. Complete the handover without a second tender. With no deposit the balance is £60. A missing amount on **Deposit Paid** needs investigation before taking money.
3. Use **Today** or **Weekly Cash-Up** for receipts by London date. Check each method against independent evidence. A transfer received last Monday belongs to last Monday. A £45 cash balance taken today belongs to today. Expand **Deposits and balances** to see individual entries, including payments for appointments outside this week. Refresh after a correction or a payment made on another device.
4. A missing receipt report means reconciliation is incomplete. Retry the read. Never repeat the charge to make the figures match. Refer discrepancies to Sam or Leam and check refunds separately.

| Display | Meaning |
|---|---|
| Expected appointment value | Current service calculation including overrides and extras. Weekly estimates use open days. Prices can change. |
| Balances recorded | Final amounts on the selected appointments. Deposits are separate. A recorded payment can include a tip or adjustment. |
| Staff record | Booking amount and receipt time recorded. Verify physically or against the bank. Unknown final tenders have a separate bucket. |
| Square matched | Stored provider confirmation matches the recorded amount. For Terminal the requested amount, captured amount, booking and settlement must agree. This does not check a live account. |
| For review | Missing amounts, undated payments, ambiguous historical split payments, conflicting confirmations or a missing deposit method. Excluded from receipt totals. Undated items appear for review by appointment date only. |

### How to trace a difference

The staff-only `staff_checkout_receipts` read accepts one to seven inclusive London dates. It reads current records in one database snapshot. It never prices a receipt from the tariff or assumes the appointment date was the payment date. The date is when the receipt was recorded or the charge was confirmed in this system. A delayed confirmation can differ from the bank posting date.

- Check `bookings.deposit_amount`, `deposit_received_at` and `deposit_method` against the original receipt. A required booking paid directly in full may have a deposit timestamp without a separate payment. Entering a historical deposit during final settlement cannot recover the original date.
- Compare `paid_amount`, `paid_at` and `payment_method` with the balance receipt. Existing values are preserved. A legacy entry may contain the full appointment value. Check before correcting it. The six-field audit has no past deposit method or agreed service price. Restoring a different deposit clears the unproven tender.
- For card deposits, a new `deposit_payments.charge_confirmed_at` remains fixed through carry and replay. Older carried payments need a matching original booking. The stored payment identity moves with the credit. A copied emergency replacement is not a second receipt. Unrecorded, deleted or refunded booking history cannot be reconstructed from this report.
- The existing internal notification payload includes the new tender category. The send functions do not use it to decide whom to contact or what to say. Combined staff moves keep the same revision guard and notification command.

### Terminal reviews in the #1645 candidate

See [the staff procedure](square-terminal.md#when-a-receipt-needs-review) and [implementation plan](plans/active/2026-12-29-terminal-exceptions.md). The ordinary matched balance and ambiguous historical rows above are distinct from a verified exception.

- A verified exception carries its own `checkoutId` and `kind = terminal`. Use the actual card amount and the date first recorded by the server. The report does not add the requested amount. A decision made tomorrow cannot re-date today's payment.
- £47 cash followed by £47 on the reader means £94 gross, with £47 under each method. It creates one urgent staff case. Keep refunded amounts and evidence separate. A review never issues or implies a refund.
- £46 taken against £47 counts as £46 gross before and after review. Accepting £46 writes the booking payment once. ADR 011 records this state change. The staff review history records the receipt and decision even when the booking itself has not changed.
- The all-appointments query shows unresolved cases first, with two-payment cases prioritised. A booking-specific lookup also returns resolved decisions. A failed lookup must not be interpreted as an empty queue.

For [#1642](https://github.com/leamonline/Smarter-dog-bookings/issues/1642), the receipt and ADR 011 snapshots are accounting evidence. The staff note in `smarter_dog_private.terminal_exceptions` sits beside the decision and the receipt reference. Treat the row as mixed evidence requiring review. `reviewed_at` is the decision time. It cannot establish that a subsequently reopened dispute is closed. This change schedules no deletion and applies no blanket expiry to financial records.

### Pending card review

[Draft #1683](https://github.com/leamonline/Smarter-dog-bookings/pull/1683) owns the overdue booking hold in #1652. It is a separate release dependency. Its **review threshold** is the first overdue check at or after the original deposit deadline. The proposed job runs every minute. Staff check the original attempt, keep the slot and avoid a second charge. Time alone never establishes failure or expiry.

A WhatsApp attendance reply may move Booked to Reconfirmed. Both retain the same deposit requirement and deadline. A repeated reply cannot create a receipt or waiver. Only a confirmed payment outcome changes payment status. After a definitive failure, re-evaluate the unpaid policy. A provider expiry needs definitive evidence of non-payment. Unrecognised replies remain unresolved. The six-hour period in that draft starts on confirmed reminder delivery for a definitely unpaid booking. It is independent of card review. An earlier appointment or unconfirmed reminder requires immediate referral to Sam or Leam. Reconcile #1626 with #1683 and re-run both sets of tests together before release.

## Inspect and recover in booking details

Authenticated staff can open a booking, expand **Payment history** under
Services & payment, and review saved changes newest first. Each entry shows the
changed values, recording time, staff display name where one is available, and
any correction reason. The panel states clearly when history cannot be loaded;
it does not present an unavailable service as an empty history.

Choose **Restore** on the incorrect update, review the before-state, and enter a
short correction reason without customer or banking details. Recovery restores
all six captured payment fields together. It does not charge or refund anyone.
The interface sends the latest event id the staff member reviewed, so an
intervening write stops the restore and asks them to reload and review again.
After success, both the history and current booking data refresh.

## Operator fallback

Use an authenticated staff session against an explicitly approved environment.
These calls are the operator fallback; no command
below is authority to access or change production customer data.

1. Query history for the booking, descending by `id`. Read all relevant events;
   timestamps alone are not a safe ordering or concurrency token.
2. Identify the incorrect UPDATE. Inspect its `before_values` and the latest
   `after_values`. Verify the intended correction against real payment evidence.
3. Call `restore_booking_payment` with the booking UUID, the incorrect event's
   id, the latest event's id and a short reason without personal/banking data.
4. Re-read the booking and history. The returned bigint is the new correction
   event. Check its `restored_from`, reason and resulting values.

Example contract with synthetic placeholders (not executable customer repair):

```text
restore_booking_payment(
  p_booking_id: booking UUID,
  p_event_id: incorrect UPDATE event id,
  p_expected_latest_id: latest event id seen during review,
  p_reason: "Correct payment amount entered in error"
) -> new history event id
```

A restore replaces all six captured fields with the chosen before-state; it
leaves appointment status, dates, services and notes alone. If restoring an
older event, review intervening payment changes first: they will remain in
history, but their values may be replaced. This is a correction of records,
not a refund or a request to charge a customer.

Errors:

- `40001`: history/current values changed. Reload and review; never blindly
  retry with a fresh latest id.
- `42501`: staff access is required; do not fall back to a direct booking update.
- `22023`: invalid reason/event, already-current values, or existing triggers
  prevented an exact restore. The transaction is rolled back.
- `P0002`: the booking was deleted. Recovery does not recreate it.
- Lost network response: inspect the latest history before trying again. The
  original expected id prevents a retry from overwriting its successful result.

## Rollout and rollback

The migration was applied to the explicitly verified production project on
27 September 2026 after the full local database suite passed. The table, RLS,
grants, recovery function and enabled trigger were then verified in production.
History began accruing immediately. No application deployment is needed for
trigger coverage.

There is currently no automatic expiry. An owner decision is still required
before adding retention or authorised disposal; until then, preserve the audit
record.

Do not drop history on rollback. If a trigger must be disabled as an authorised
incident response, record the gap explicitly; writes during the gap have no
complete history. Never represent retained history as complete across a gap.

## Verification limits

Focused pgTAP tests can run in an embedded PostgreSQL runtime with a reduced
schema, but that does not prove integration with all Supabase migrations,
notification triggers or multi-session locking. The full DB workflow and a
real concurrent-write test remain required release evidence.
