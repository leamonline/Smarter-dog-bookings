# Staff reply holds

When a staff reply may or may not have been sent, a hold stops anyone sending
that customer another one until the outcome is known. It covers typed replies
and AI drafts on WhatsApp, SMS and in-app messages, on every device. Reminders,
notices and templates are never held.

**Status:** database only and switched off. No sender, website or iPhone code
uses it yet. Plan: [staff reply holds](plans/active/2026-12-30-staff-reply-holds.md),
tracked on #1694.

Code: `supabase/migrations/20270101213000_staff_reply_holds.sql`. Tests:
`supabase/tests/302_staff_reply_holds.test.sql` and
`scripts/verify-staff-reply-holds-concurrency.sh`.

## How a reply goes out

1. **Claim.** The sender asks for the customer. If a hold is open, or the
   customer has written since staff loaded the screen, it is refused.
2. **Permission.** Immediately before calling WhatsApp or the SMS provider, the
   sender takes permission. It can be taken once. Staff can press Stop until
   then. A sender that has been paused for a minute is refused.
3. **Result.** A clear yes or no closes the hold. Anything else leaves it open.

## Who can do what

| Action | Who | Command |
|---|---|---|
| Claim, take permission, report the result | Senders (server only) | `claim_staff_reply`, `take_staff_reply_permission`, `settle_staff_reply` |
| Record a provider receipt | Webhooks (server only) | `record_staff_reply_receipt` |
| See holds and their history | Any signed-in staff | `list_staff_reply_holds` |
| Stop a reply that has not had permission | Any signed-in staff | `stop_staff_reply` |
| Close a hold on a receipt the server matched | Any signed-in staff | `confirm_staff_reply_match` |
| Add a note, or ask the owner to look | Any signed-in staff | `add_staff_reply_note` |
| Accept the risk and close as unknown | The owner only | `accept_staff_reply_risk` |

The owner can accept the risk only when ten minutes have passed since
permission, no receipt has been matched, and a reason is given. The outcome
stays recorded as unknown. Evidence that arrives later is added to the history
and raises a staff to-do. It never changes the record.

Nobody can read or write the tables directly, and time alone never closes a hold.

## What is kept

- The message words are deleted when the hold ends.
- History is deleted 90 days after the hold ends, by a nightly job. Open holds
  never expire.
- Deleting a customer ends their holds as "customer deleted", outcome unknown.
  Their name, number, words and notes go at once. What is left names nobody and
  goes after 90 days.
- Merging two customers moves a hold to the one that is kept.

## Choices made while building

The plan did not spell these out. The owner reviewed and accepted all of them on
1 January 2027.

- **A matched receipt does not close a hold by itself.** Staff confirm it.
- **A sender has one minute** between claiming and taking permission.
- **If a receipt and the sender disagree, the hold stays open.** When the receipt
  says accepted and the sender says refused, staff can still confirm the
  receipt.
- **An automatic AI draft has no screen**, so it skips the "has the customer
  written since" check and the seven-day cut-off. A hold still blocks it.
- **Two customers who share a phone number are held separately**, as the plan
  holds by customer. A thread with that number and no customer counts for both.
- **Staff names stay** in the history until its 90 days are up, including after a
  customer is deleted.

## Switching it on and off

An operator sets `smarter_dog_private.staff_reply_hold_settings.enabled_at`. That
time also starts the seven days in which older website versions still work.
Setting it back to null stops new holds and keeps the records. Do not switch it
on until the senders and the website use these commands, and never without the
owner's approval.
