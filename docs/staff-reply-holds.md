# Staff reply holds

When a staff reply may or may not have been sent, a hold stops anyone sending
that customer another one until the outcome is known. It covers typed replies
and AI drafts on WhatsApp, SMS and in-app messages, on every device. Reminders,
notices and templates are never held.

**Status:** database and senders written, switched off. No website or iPhone
code uses it yet. Plan: [staff reply holds](plans/active/2026-12-30-staff-reply-holds.md),
tracked on #1694.

Code: `supabase/migrations/20270101213000_staff_reply_holds.sql`. Tests:
`supabase/tests/302_staff_reply_holds.test.sql`,
`supabase/tests/303_staff_reply_hold_review.test.sql` and
`scripts/verify-staff-reply-holds-concurrency.sh`. Senders:
`supabase/functions/_shared/staffReplyHold.ts`, used by `whatsapp-send`,
`sms-send`, `whatsapp-agent` and `twilio-status`.

## How a reply goes out

1. **Claim.** The sender asks for the customer. If a hold is open, or the
   conversation has moved on since staff loaded the screen, it is refused. It
   moves on when the customer writes, or when any staff reply is settled as sent
   or as unknown. A reply that was not sent does not count. The sender also names
   the number it will use, which must be the conversation's, or for a first text
   the customer's. Otherwise nothing is recorded and nothing is sent.
2. **Permission.** Immediately before calling WhatsApp or the SMS provider, the
   sender takes permission. It can be taken once. Staff can press Stop until
   then. The same step marks an AI draft as used, so Stop comes before both or
   after both. A sender that has been paused for a minute is refused. So is one
   whose draft is no longer waiting or turns out to have gone already, and one that
   is the second reply to the same person after a link or a merge. That holds even
   when the first has already been settled, unless it was refused.
3. **Result.** A clear yes or no closes the hold. Anything else leaves it open.

A reply belongs to the customer staff chose and the thread it appears in. The
hold is found from either one. A WhatsApp or SMS claim with no thread is answered
`thread_required`, so a hold is never saved where staff cannot open it.

**When a hold ends, everything that follows from it changes in the same step:**

- **Sent:** the reply is written to the chat once, as sent, delivered or not
  delivered, whichever the receipts say. The sender's own write then finds it there.
- **Not sent:** a draft that had been used goes back for review, or is superseded if the
  customer has written since or the chat was closed. It is never offered again
  while another attempt with the same draft went or may have gone.

A result and a receipt for the same message take turns, so a delivery failure that
arrives while the result is being saved is never lost. If a receipt says delivered
after one said failed, delivered wins, in the hold and in the chat.

A text can fail before the database knows which reply it was. The failure and its
code are kept, and handed to the sender with its result. The code matters because it
can mean the customer has asked for no more texts.

The result also tells the sender how the attempt ended. That is what staff are told,
because it can differ from what the provider told the sender: staff may have
confirmed a receipt meanwhile.

## What the senders do

Only a reply typed by signed-in staff (`manual` mode) and an AI draft are
claimed. An automatic sender that uses `manual` mode, such as a booking
acknowledgement, is a notice and is not held.

- **If the database cannot be asked, nothing is sent.** This is also true while
  holds are off, because the sender cannot know that they are off.
- **The database decides what happens to a draft.** A held, stopped or refused
  one goes back for review. If a receipt says it went and the sender says it was
  refused, it stays approved, so it cannot be sent twice, and staff are told the
  outcome is unknown. With a hold, the sender never changes the draft itself.
  While holds are on the database also clears the older drafts a reply answers, so
  one that arrives while the reply is going stays.
- **A text names the customer staff chose and its thread**, also on a number that
  two customers share. A first text creates its thread before sending, so there
  is somewhere to show the hold. This happens only while holds are on.
- **A reply whose number is not its conversation's, or for a first text the
  customer's, is refused** while holds are on, because the hold would protect the
  wrong customer. No thread is made and nothing is recorded. While they are off it
  still goes, with a warning. If the customer's saved number is out of date, staff
  correct it first.
- **Staff are told what the database says happened**, not only what the provider
  said. See [send outcomes](send-outcomes.md#staff-reply-holds).
- **`closed: true` in an answer** means that the request ID is finished with. A
  "not sent" without it is about that request only, and an earlier one with the
  same ID may have gone.
- **An SMS receipt is saved to the hold before the chat**, so a failure that
  arrives while the sender is still working is not lost. The sender then records
  its reason, and the STOP if that is what it was.
- **WhatsApp receipts** carry our reference, so they match even when Meta's
  answer was lost. **SMS receipts match by Twilio's message ID only.** A text
  whose answer was lost has no ID, so it needs the owner exit.
- A WhatsApp receipt that cannot be saved is not retried, which leaves the hold
  in place. An SMS one answers 500, and Twilio retries it if
  `TWILIO_STATUS_CALLBACK_URL` is set up to (see `twilio-status/handler.ts`).

Clients may send `request_id` (a UUID, one per reply) and `freshness_token`
(from `get_staff_reply_token`). The answers are in
[send outcomes](send-outcomes.md#staff-reply-holds).

With holds off, a delivery failure that arrives before the message has been
written to the chat still shows as sent, as it did before this work.

If the sender is stopped, or cannot reach the database twice, after a text has
failed early, that failure and its STOP are not recorded. The hold stays open, and
Twilio refuses the next text to that number, which records the STOP then.

These apply with holds on or off:

- A WhatsApp failure can no longer replace "delivered" or "read" saved at the same
  moment. A failure that loses that way has no other effect: no fallback text, no
  change to the notification log. When the failure is saved first, it stays, as
  before, unless the message is a held reply. Then the database corrects it.
- "That message is already saved" counts as recorded only when the saved row is this
  message in this chat.

**Release order:** apply the migration before deploying these senders. Without
it, every typed reply and AI draft is refused.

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
and raises a staff to-do. It never changes the record. The same happens when a
receipt shows that a reply recorded as not sent was accepted after all, including
one that then failed to arrive.

Asking the owner makes one to-do per reply, also for a number with no customer.
It moves to the customer when the number is linked or two customers are merged.

Nobody can read or write the tables directly, and time alone never closes a hold.

## What is kept

- The message words in the hold are deleted when it ends. If the reply went,
  they are in the chat like any other message.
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
- **Two replies can be under way for one customer only after a link or a merge.**
  The first to ask for permission goes and the other is refused, unless the first
  was refused by the provider.
- **Staff names stay** in the history until its 90 days are up, including after a
  customer is deleted.

## Known limits

- **Deleting a customer while their chat is busy** can make PostgreSQL cancel one
  of the two as a deadlock. This happens without holds too, because other triggers
  take the same rows in another order. Nothing is half-saved. The sender reports its
  result a second time. If both fail, the customer stays held for staff to settle.
- **The chat trigger is always on.** It makes an incoming message wait for its
  conversation before it is stored, with holds on or off.

## Switching it on and off

An operator sets `smarter_dog_private.staff_reply_hold_settings.enabled_at`. That
time also starts the seven days in which older website versions still work.
Setting it back to null stops new holds and keeps the records. Do not switch it
on until the website uses these commands, and never without the
owner's approval.
