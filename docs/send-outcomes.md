# Send outcomes: what `whatsapp-send` and `sms-send` promise

Status: **Stage 1, PR A** (server, additive). PR B changes the staff clients to
use this; PR C turns the observed checks into refusals. Neither is built yet.
Code: [`_shared/sendOutcome.ts`](../supabase/functions/_shared/sendOutcome.ts),
[`_shared/sendIdentity.ts`](../supabase/functions/_shared/sendIdentity.ts).

## Why

A send has three honest answers, and the code used to collapse them:

| Outcome | Meaning | Safe to retry? |
|---|---|---|
| `accepted` | The provider returned a message id. | n/a |
| `rejected` | The provider answered and refused (4xx with a JSON error, or 429). Nothing was created. | Yes, after the cause is fixed. |
| `unknown` | We cannot tell: a network failure or timeout, a 5xx, an unreadable answer, a 2xx with no message id. **It may have been sent.** | **No. Never automatically, and never from a plain Retry button.** |

Before this, a dropped connection after Twilio took a text was reported as
`500 "Twilio not configured"`, and a Meta failure of any kind put an approved
draft back to `pending`. Both invite a second send. The cancellation notice also
fell from WhatsApp to SMS to email on any failure: up to three copies.

429 is treated as `rejected` (refused before a message was created). That is an
assumption about both providers, pinned by a test.

Neither provider's send endpoint is known to accept an idempotency key (not
verified), so nothing here depends on one: **one request, one provider call,
no internal retry.**

## Response contract

Success:

```json
{ "ok": true, "recorded": true, "warnings": [] }
```

`recorded: false` means the message **went** but is not in the inbox. A warning
is never a reason to resend. Clients should clear the composer and close the
dialogue on `ok: true` (keeping the text invites a duplicate) and add a visible,
non-blocking notice for any warning that staff can act on. The staff website shows
nothing for two of them on typed replies and drafts:

- `conversation_not_updated`: a database trigger has already set that time.
- `conversation_human_conflict` by itself: two customers may share a number. It does
  show one if this customer's number is missing or unusable, because then nothing
  shows that it is the same number.

Failure:

```json
{ "ok": false, "outcome": "not_sent" | "unknown", "code": "…", "error": "…" }
```

`error` is always a complete sentence, because older clients print it as is.
Machine-readable codes are in `code`, not `reason`: `parseSupabaseFunctionError`
joins `error`, `reason` and `detail` into the toast.

| `code` | Status | Outcome |
|---|---|---|
| `provider_not_configured` | 500 | `not_sent` |
| `provider_rejected` | 502 | `not_sent` |
| `delivery_outcome_unknown` | 502 | `unknown` |

### Staff reply holds

Typed replies and AI drafts can also be refused by a
[staff reply hold](staff-reply-holds.md). All of these are `not_sent` unless
stated.

| `code` | Status | Meaning |
|---|---|---|
| `reply_held` | 409 | An earlier reply to this customer is still unclear. |
| `conversation_changed` | 409 | The customer wrote, or someone replied, since staff loaded the screen. |
| `reply_stopped` | 409 | Staff pressed Stop, the sender was too slow, someone else decided the draft, or another reply to the same person went first. |
| `app_out_of_date` | 409 | The request has no request ID or token, more than seven days after switch-on. |
| `request_mismatch` | 409 | The request ID belongs to a different reply. |
| `reply_already_handled` | 200 or 409 | A repeated request ID. `ok: true` if the first one was sent; otherwise `not_sent` or `unknown`. Never sent again. |
| `number_mismatch` | 409 | The number is not the conversation's, or for a first text the customer's. Nothing is recorded. Only while holds are on. |
| `bad_request_id` | 400 | The request ID is not a UUID, or the token is not text. |
| `customer_not_found` | 404 | No such customer or conversation. |
| `reply_hold_check_failed` | 503 | The database could not be asked. |

An answer may also carry `closed: true`: the request ID is finished with, so a new
send needs a new one. Without it a client keeps the ID, because `not_sent` can be
about this request only.

**The answer follows the database, not only the provider.** When Meta or Twilio does
not accept a reply:

| How the hold stands | Answer |
|---|---|
| Ended as not sent | The refusal, `not_sent`, with `closed: true`. |
| Still open, or the database did not answer | `delivery_outcome_unknown`, without `closed`. |
| Ended as sent, because staff confirmed a receipt meanwhile | `reply_already_handled`, `ok: true`. |
| Ended by the owner, or the customer was deleted | `reply_already_handled`, `unknown`, with `closed: true`. |

The opt-out gates keep their own statuses and `reason`s (409, 503
`opt_out_check_failed`); the 503 now also says `outcome: "not_sent"`.

### Warnings on a success

| Warning | Meaning |
|---|---|
| `message_not_recorded` | The message row could not be written. |
| `conversation_not_updated` | The row was written; the conversation's `last_outbound_at` did not move. |
| `conversation_unavailable` | No conversation to record on (the send had none and one could not be created). |
| `draft_supersede_failed` | A staff reply went, but older AI drafts could not be superseded. |
| `delivery_not_recorded` | A text was reported as not delivered before it was in the chat, and that could not be added. If the customer had replied STOP, that may not be recorded either. |
| `hold_not_released` | The reply went, but its hold could not be closed, so the customer may still show as held. |
| `conversation_not_completed` | A booking confirmation went, but the conversation could not be closed. |
| identity codes | See below. |

`confirm_buttons` keeps its own singular `warning` and its own rollback; it is
not changed in PR A (see "Known remaining exposure").

## Identity checks (observe-only in PR A)

`checkSendIdentity` compares what a request names: the endpoint's channel, the
destination number, the customer, and the conversation. Disagreements come back
as warnings and are logged (ids and codes only, never a number or a name).
**Nothing is refused**, so this adds no new way for a message to fail. The one
exception is separate: while [staff reply holds](staff-reply-holds.md) are on, a
reply whose number is not its conversation's or customer's is refused
(`number_mismatch`).

| Code | A send where… |
|---|---|
| `human_not_found` | `human_id` names no customer. |
| `human_phone_invalid` | The customer has no usable number. |
| `invalid_phone` | The destination is not a phone number. |
| `human_phone_mismatch` | The destination is not the customer's number. |
| `conversation_not_found` | `conversation_id` names no conversation. |
| `conversation_channel_mismatch` | The conversation is on the other channel (an SMS thread replied to over WhatsApp, or the reverse). |
| `conversation_phone_mismatch` | The destination is not the conversation's number. |
| `conversation_human_conflict` | The conversation is linked to a different customer. |

Numbers are compared with `phoneMatchKey`, so formatting never matters. A
conversation row with no `channel` is a WhatsApp one.

Modes covered by `whatsapp-send`: `draft`, `manual`, `template`, `flow`,
`book_entry`, `list`. `flow`, `book_entry` and `list` are called only by the
WhatsApp agent and stay observe-only for all of Stage 1: a wrong refusal would
silently stop booking-entry messages, and a mismatch needs a bug, not a user.
`confirm_buttons` derives its destination from the conversation and checks its
action belongs to it, so it is skipped.

## Unknown outcomes elsewhere

- **Draft approval.** After an unknown outcome the draft stays claimed
  (`approved` / `sent_after_edit`) so it cannot be approved twice. Only a
  definite rejection returns it to `pending`. Flow sessions likewise stay
  `active`.
- **Cancellation notices.** `notify-booking-cancelled` falls to SMS and email
  only after a *definite* refusal. After anything that may have gone out it
  stops and logs the row.
- **`notification_log`.** `status` only allows `sent | failed | pending`, and
  migrations are applied by hand, so an unknown outcome is stored as `failed`
  with an `error_message` starting `outcome unknown:`
  (`UNKNOWN_OUTCOME_PREFIX`). Writers: the cancellation, reminder, confirmation,
  broadcast and `reminder-send` paths and the SMS chase itself.
- **The hourly SMS chase** (`reminder-sms-fallback`) skips those rows: an unknown
  send has no message id, so no delivery receipt can ever clear it, and it would
  otherwise text a customer whose WhatsApp may have arrived. It also refuses to
  re-claim a booking after an *unconfirmed* chase of its own, because a failed
  claim row normally lets the next run try again. Trade-off: a reminder that
  genuinely did not arrive stays unsent until staff look at the failed row.
- **Only a definite failure is texted** (#1660). The same rule covers every
  uncertain send (`isUncertainDeliveryLogMessage`): a lost answer, an accept with
  no receipt, and a send cut off part-way and closed by the reaper. Time passing
  is not evidence. A reminder, confirmation or cancellation that WhatsApp accepted
  but has not confirmed after six hours raises one "Delivery not confirmed:" staff
  to-do. Its log row stays `sent` with a `Delivery unconfirmed:` note, which keeps
  the slot held and stops the to-do repeating.
- **Checked twice.** `reminder-sms-fallback/eligibility.ts` reads the receipt,
  bookings, moves since the notice, closure, recipient, SMS STOP and earlier
  attempts before the claim and again after it. If any of it has changed or cannot
  be read, the claim is released and nothing is sent. Rows that were one WhatsApp
  message share one text; separate visits on the same day are judged separately.
  If one dog in a message has since been cancelled or moved, its wording is out of
  date, so it is not resent.
- Which rows count as "may have gone" is one function,
  `failedSendMayHaveGone`: a 5xx with no outcome, a call that got no answer
  (status 0), or an `ok: true` that named no message. A 4xx or an explicit
  `outcome: "not_sent"` proves nothing was sent.

## Free-text marker

Free-text WhatsApp sends write `raw.sent_kind: "text"` (beside the existing
`sent_by`). Meta's response alone does not say what was sent, so without it a
failed message cannot be told apart from a template or an interactive one. PR B
offers "Retry" only on rows carrying it; every older row goes to review.

## Known remaining exposure (not changed in PR A)

- `confirm_buttons` rolls its booking action back to `pending` after any Meta
  failure, including an unknown outcome, so a second confirmation could be sent.
- `notify-customer-welcome` falls from WhatsApp to SMS to email in the same way
  as the cancellation path did, and has no test harness (it calls `serve()` at
  import).
- The `notify-*`, `broadcast-message` and `reminder-send` entrypoints call
  `serve()` at import and have no harness; their outcome wiring shares the tested
  `failedSendMayHaveGone` but is itself checked only by `deno check` and review.
- A reply typed into an open SMS thread goes out with `sms-send` in manual
  mode (`to`, `text`, `human_id`, and `conversation_id` only for that SMS
  thread). The WhatsApp template picker is not shown on an SMS thread, and a
  template send is not handed to `whatsapp-send` from there. WhatsApp, in-app
  and a thread with no channel keep their existing reply. An email thread
  still uses that existing reply path; which sender it should use is an open
  decision. Inbox Retry of a failed SMS still uses `sms-send` (the rendered
  text, without a `[template:…]` marker) and is not passed to `whatsapp-send`.
  A WhatsApp send that is still aimed at an SMS conversation stays
  observe-only and is flagged `conversation_channel_mismatch`.

## Rollout order

Merging deploys the changed Edge Functions together but not atomically. For a
moment a new caller can see an old `whatsapp-send` answer (`502 {"error":"Meta
send failed"}` with no `outcome`). Callers read that as "may have gone", which
is the safe direction: no fallback is tried and the row is marked for staff.
There is no database migration in PR A.

## Staff Today collection claims

The web and iPhone Staff Today clients pass the booking ID in `collection`
mode. The server resolves the owner, date and recipient and checks grouped
readiness. Only one claim for that recipient can reach either provider. A
known accepted response records the provider ID before any Inbox write.
Repeats replay the acceptance without sending. A definite refusal permits a
fresh explicit attempt. Pending and unknown attempts stay blocked across
devices and restarts.

For reconciliation, use the exact attempt ID and an opaque evidence
reference. The privileged `reconcile_staff_collection_notice` RPC may
record acceptance with the provider ID, or mark an attempt `not_sent` after
the operator has verified that the original request has ended and the
provider definitively did not accept it. A missing Inbox row, an elapsed
timeout or a negative search alone does not justify release.

Use Staff Today to send the collection template. The generic template picker
does not select it, and older collection callers receive a refusal. Roll out
the claim migration before the Edge deployment, then refresh website clients
and install the reviewed iPhone build. The existing WhatsApp delivery-failure
fallback continues to require its separate positive undeliverable evidence.

## Staff reschedule delivery review

When reschedule notifications are enabled, the Bookings diary shows unresolved
attempts in **Reschedule delivery reviews**. A row identifies the dog or dogs,
recipient, channel, attempt time and reference. Use the provider records or
Inbox evidence to confirm the outcome before acting. A timeout, a missing
Inbox entry or a negative search alone does not establish non-delivery.

Record the evidence reference and reason, then **Mark delivered** or
**Confirm unsent and authorise retry**. The second action queues one delivery
only while the saved appointment still matches the update. It closes a reversed
or superseded update. A confirmed original delivery can release a correction
already held by Undo. Staff cannot use a review to repeat the booking write.
