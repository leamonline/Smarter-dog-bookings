# Prevent duplicate staff replies after an uncertain send

Status: Draft
Issue: #1694. Related: #1691, #1660, #1511
Base: `claude/sweet-thompson-8sjdzw` at `2615f4576a03df2a272cd4a9724a1332fe77ccb1`
Last verified: 2026-12-30 (source only; no hosted system was inspected)
Owners: messaging database, `whatsapp-send` / `sms-send`, receipt webhooks, staff inbox, iPhone Messages
Dependencies: agreed order with #1660; the later stages in [send outcomes](../../send-outcomes.md)
Related requirements: REQ-AI-001 and REQ-UX-001 in part; none covers duplicate typed replies
Related ADRs: None yet. [ADR 017](../../architecture/decisions/017-postgresql-native-durable-job-mechanism.md) should be checked before the schema is designed

This plan records product direction. It does not authorise a migration, merge,
deployment, activation or customer contact.

**Nothing under "Desired behaviour" or later is built unless it says so.**

### Goal

A typed reply or AI draft whose result is unclear blocks further typed replies
and drafts to that customer, on every channel and device, until exact evidence
settles it or the owner accepts a recorded risk.

### Why

A lost provider answer does not mean the message was lost. Sending again can
give the customer two copies. #1691 brings replies to the iPhone, and its hold
lives only in one running copy of the app.

### Current behaviour

Confirmed in source at the base commit:

- `whatsapp-send` and `sms-send` make one provider call, do not retry, and
  return `unknown` when the answer is unclear. They write no message row for an
  `unknown` result, so an empty thread does not prove that nothing was sent.
- Typed replies have no request ID, claim or hold. Two requests make two
  provider calls. `send_app_message` inserts a new row on every call.
- The WhatsApp 24-hour window and opt-outs are checked on the server.
- An AI draft can be approved once. After an unclear send it stays claimed. A
  crash can leave it looking sent.
- The iPhone hold in #1691 (`uncertain` in `StaffMessagesModel.swift`) is in
  memory and keyed by inbox line. It is set only after an unclear result
  returns. It does not survive an app restart, a new model or a crash during the
  send, and other devices cannot see it. Two lines for one customer are held
  separately.
- The iPhone compares the displayed channel with its own cached messages. It
  does not ask the server, so a newer message can be missed.
- Receipts are matched only by the provider's message ID.
- Durable claims before sending exist for
  [collection notices](2026-11-28-collection-notice-claims.md), staff
  reschedules and emergency rebooking, but not for typed replies.
- `public.is_owner()` and `smarter_dog_private.is_owner()` check the signed-in
  account's role. Existing booking-policy commands use the private version.

A synthetic test ran the real WhatsApp and SMS handlers with every network call
stubbed. It is not in the repository.

| Case | Provider calls | Message rows |
|---|---|---|
| Answer lost | 1 | 0 |
| Answer lost, then the same reply again | 2 | 1 |
| Same reply from two sessions | 2 | 2 |

Not verified: live roles and rules, the live SMS receipt setting, the Supabase
plan, and whether the network layer can repeat a provider call. The iPhone and
in-app findings come from reading the code, not from running it.

### Desired behaviour

#### What a hold does

A hold opens when a send starts and closes on a clear result. If the result is
unclear or the sender crashes, it stays open.

| While a hold is open | Behaviour |
|---|---|
| Typed replies on WhatsApp, SMS and in-app | Blocked for that customer, on every line and number |
| AI drafts, approved by staff or sent automatically | Blocked; the draft stays pending |
| Reading, incoming messages and STOP handling | Unchanged; a STOP acknowledgement sent as a draft waits |
| Reminders, booking and collection notices, templates | Not blocked |

An unlinked number is held by conversation, then by customer once it is linked.
A customer merge keeps the hold. Time never clears one. Nothing resends
automatically.

#### Three separate facts

These are stored and shown separately, and never merged into one "sent" label:

1. **Sender:** stopped before permission, may still be running, or finished.
2. **Provider:** refused, accepted or unknown.
3. **Delivery:** delivered, failed or not known.

Provider acceptance is not delivery.

#### Evidence that closes a hold

The server matches evidence to the exact attempt. Staff can review and confirm a
match, but cannot type in an ID or use a note as proof.

| Evidence for this attempt | Recorded as |
|---|---|
| Stopped before permission to send | Not sent |
| Clear provider refusal | Not sent |
| Provider answer or receipt showing accepted or sent | Sent, delivery not confirmed |
| Delivered or read receipt | Delivered |
| Final failure receipt | Accepted, not delivered |
| In-app message stored with this request ID | Stored, not necessarily seen |

A match needs one of these:

- the provider's answer, saved by that sender with its message ID
- a signed receipt carrying our attempt reference
- the in-app request ID

A WhatsApp quote-reply counts only if the quoted message ID is already linked to
our reference.

These never close a hold: screenshots, quoted words, "nothing arrived", similar
timing, an empty thread, a provider search that finds nothing, elapsed time or a
missing receipt. They can be added as notes.

Closing on an exact match is safe while the sender may still be running only if
its one provider call has been used and nothing can repeat it.

#### Who can do what

| Person | Can do |
|---|---|
| Any signed-in staff member | Stop an attempt before permission, confirm a server match, add notes, ask the owner to review |
| Owner only | Accept the risk when the outcome cannot be established |

"On shift" is a salon rule. The repository has no rota or clock-in data, so the
system can record who acted but cannot check their shift.

#### Owner risk exit

The owner chose this route on 30 December 2026.

- It opens after ten minutes and a check for matched receipts. Neither is proof.
- It warns that the original may still arrive and, if the sender has not
  reported finishing, may still go out.
- It records the owner's account and name, the time, the reason, the checks made
  and the sender's last known state.
- It does not ask for the password again. The owner decided this on 1 January
  2027. The server still checks that the signed-in account is an owner.
- The hold lifts, but the outcome stays "Unknown, owner accepted risk". It is
  never changed to sent or not sent.
- An uncertain draft stays retired. Staff write a new reply.
- Later evidence is added to the history and raises a staff to-do.

The trade-off: if the owner is away, typed replies to that customer wait. Staff
can still phone.

#### History and deletion

The owner decided this on 1 January 2027.

- An open hold never expires.
- Message words are deleted as soon as the hold ends.
- The rest of an attempt's history is deleted automatically 90 days after the
  attempt is settled or the owner accepts the risk. Meta can keep trying a
  normal message for up to 30 days, so this leaves time to look into a late one.
- If a customer is deleted, any open hold ends as "customer deleted", with the
  outcome left unknown. Their name, number, message words and staff notes go
  straight away. Only an anonymous record stays until the 90 days are up.

#### Older versions

The owner decided this on 1 January 2027.

- Holds apply to every version from switch-on.
- For seven days, website versions that send no request ID or freshness token
  can still send when there is no hold. They do not get the newer-message check.
- After seven days the server refuses those sends and asks staff to refresh.
- The new iPhone Messages page gets no grace period. It is unreleased, so its
  first release must send both. Other staff iPhone texts must be checked before
  the cut-off is switched on.

### Scope

Typed staff replies and AI drafts on WhatsApp, SMS and in-app; their attempt
records, holds, evidence and history; the staff website and iPhone screens that
show them.

### Non-goals

- Changing reminders, notices, templates or marketing.
- Fixing #1660 in the same pull requests.
- Changing the WhatsApp window, STOP or channel policy.
- Building a rota or clock-in.
- Storing incoming SMS.

### Relevant code

- `supabase/functions/whatsapp-send/handler.ts`: `handleManualMode`,
  `handleDraftMode`, `callMeta`, `providerFailure`.
- `supabase/functions/sms-send/handler.ts` and `_shared/twilio.ts`.
- `supabase/functions/_shared/staffCollectionClaim.ts` and
  `20261128120000_staff_collection_notice_claims.sql`: the pattern to follow.
- `supabase/functions/whatsapp-agent/handler.ts`: `handleStatus` for WhatsApp
  receipts, and automatic senders that use manual or draft mode.
- `supabase/functions/apply-customer-confirm/handler.ts`: an automatic sender
  that uses manual mode.
- `supabase/functions/twilio-status/handler.ts`: SMS receipts.
- `20261122170000_app_messaging.sql`: `send_app_message`.
- `20261223160000_mcp_oauth_default_deny.sql`: current owner checks.
- `20260422081058_performance_advisors.sql`: the staff profile update rule.
- `src/supabase/hooks/inbox/`, `src/supabase/appInbox.ts` and
  `src/components/views/inbox/thread/ComposePanel.jsx`: website sending.
- `ios/SmarterDog/StaffMessagesModel.swift`, `StaffMessagesView.swift` and
  `SupabaseStaffMessagesClient.swift`: iPhone sending in #1691.

### Architecture

PostgreSQL is the authority for attempts, holds and permission to send. Clients
display that state and cannot write it directly.

1. The client sends a request ID and a token for the messages staff had seen.
   The token is fetched before the messages, so it cannot be newer than the
   screen.
2. The sender runs the current window and STOP checks.
3. The database locks the customer, checks for a hold and newer activity, and
   records the attempt. If this fails, nothing is sent.
4. Just before the provider call, the sender takes a single-use permission.
   Staff can press Stop until then. The database lets only one of them win.
5. The sender makes one call, then records the result and that it finished.

A repeated request ID returns the earlier result and never sends again.

After permission is given, the database cannot recall the call. A delayed sender
should give up before calling, but a small gap remains. The 15-second provider
timeout stops our code waiting; it does not recall the request. Supabase stops a
function after [150 seconds on Free or 400 on paid plans](https://supabase.com/docs/guides/functions/limits),
so ten minutes is a sensible wait, not evidence.

#### Channel freshness limits

A send is refused if the customer has written on any stored channel, or another
typed staff reply has gone out, since the token was issued. This cannot catch:

- a message that arrives just after the check
- a WhatsApp message that has not reached the database
- an incoming SMS, because no code was found that stores one

### Data/database changes

Proposed, append-only and idempotent. Final names and columns belong in the
migration review.

- An attempts table with the request ID, customer or conversation, channel,
  staff account, the three states above, provider ID and times. The message
  words are kept only while the hold is open.
- An add-only history of attempts, results, matches, decisions and late receipts.
- Storage for receipts that arrive early or match no attempt.
- Commands to claim, take permission, stop, settle and confirm a match, plus a
  separate owner-only command to accept risk.
- An update to customer merging so holds follow the kept customer.
- No direct client access to the tables. Generated types need updating.

### API changes

- `whatsapp-send` and `sms-send` accept a request ID and freshness token, and
  return distinct codes for "held", "messages changed" and "already handled".
- WhatsApp sends set `biz_opaque_callback_data`, which Meta
  [returns on receipts](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/status).
  The current code does not set it.
- A new staff in-app send command saves the message and request ID together, and
  can cancel an unused ID so that a late request is refused.
- `send_app_message` keeps working for customers. Its staff path must also obey
  holds, or older clients could bypass them.

### UI changes

- A hold card shows the words, channel, sender, time and the three states.
- Actions match the person's role. The owner exit has its own warning and reason.
- A changed conversation reloads and keeps the unsent text.
- Recent automatic messages appear beside a hold so they are not mistaken for
  the uncertain reply.
- States use words as well as colour, and work with a keyboard, VoiceOver and
  large text.

### Security/privacy considerations

- The owner exit takes identity from the sign-in, never from the request. It is
  the only way to record accepted risk, and background senders cannot use it.
- Automatic senders are identified by verified credentials, not a label in the
  request.
- Only signed receipts count as evidence.
- Message words are cleared when the hold ends. Notes should not quote customers.
- A shared or unlocked owner login would defeat the owner restriction. The owner
  accepted this by choosing not to ask for the password again.
- The 90-day clean-up and customer deletion rules above need database tests.

### Dependencies

**#1660 stays separate.** It covers automatic SMS after uncertain WhatsApp
notices. `reminder-sms-fallback` reads `notification_log`, so typed replies do
not trigger it.

- Both plans need the same rule: a missing or unreadable receipt does not prove
  failure. The fallback already skips sends marked `unknown`. It still texts an
  accepted reminder or confirmation that has no positive receipt after six
  hours, and #1660 reports that it ignores a failed receipt lookup.
- A typed-reply hold does not stop a reminder. A fallback claim does not clear a
  hold.
- Both may change `sms-send`, shared outcome code and receipt handling. Agree the
  order first and allow one writer at a time.

**#1691 stays a draft** until it uses the shared hold. Its description and
`docs/app-inbox.md` must not promise more protection than exists.

**Uncommitted local iOS work** is reported in eight files, including
`StaffRootView`, `StaffMessagesView`, `StaffDiaryView` and `StaffDiaryModel`. It
has not been compared with this branch. Reconcile it before further iPhone work,
and do not overwrite it.

### Risks

| Risk | Response |
|---|---|
| A message arrives late after the owner accepts the risk | Warn first, record it, raise a to-do. Meta can keep trying a normal message for [up to 30 days](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-messages/); Twilio can queue a text for [up to 10 hours](https://www.twilio.com/docs/api/errors/30045) |
| No receipt ever arrives | Owner exit; staff can phone |
| SMS receipts cannot carry our reference | Every text with a lost answer needs the owner exit |
| An older sender or client avoids the hold | Enforce on every server route; let old senders finish before switch-on |
| The hold store is unavailable | Refuse the send |

### Migration/rollout

Every hosted step needs separate approval and follows
[the migration procedure](../../migrations.md) and
[release skill](../../../.agents/skills/smarter-dog-release/SKILL.md).

1. Apply the database change before merging its pull request.
2. Deploy senders and receipt handling with the switch off.
3. Release the website hold card and owner exit.
4. Prove the whole route on staging with test numbers.
5. Let older senders finish, then switch on in production.

Do not switch holds on before the owner exit works, or a customer could be
blocked with no way out.

To roll back, turn the switch off and keep the records. This removes the
protection, so review open holds first.

### Implementation sequence

1. Agree the #1660 order.
2. Prove on staging whether SMS receipts can carry our reference.
3. Database: attempts, holds, history, owner exit, merge handling and tests.
4. Senders and receipts, with the switch off.
5. Website.
6. Reconcile the local iOS work, then update #1691.
7. Staging evidence, then a separate production decision.

### Testing

- Lost answer, crash before and after permission, restart and second device.
- Two lines for one customer, unlinked numbers and customer merges.
- Stop and send at the same moment; a sender paused on each side of permission.
- Two sends at once and repeated request IDs: one provider call.
- Early, late, conflicting, repeated and unmatched receipts.
- Weak evidence never closes a hold, and acceptance never shows as delivery.
- An approved or automatic draft cannot avoid a hold, and a held draft is kept.
- The owner is accepted; staff, customers, signed-out users and background
  services are refused.
- Staff cannot promote themselves to owner.
- A receipt and an owner decision that land together are both kept.
- Older versions cannot avoid a hold, and are refused clearly after seven days.
- History is deleted after 90 days, open holds are not, and deleting a customer
  removes their details at once.
- Typed replies running beside the #1660 fallback.
- Real iPhone behaviour, then staging with test numbers.

Run the repository checks in [AGENTS.md](../../../AGENTS.md), including
`npm run check:edge-types`, the Deno tests, `npm run test:db` and
`npm run test:db:concurrency`.

### Observability

Count open holds, their age, owner exits, unmatched receipts and evidence that
contradicts a decision. Do not log message words or customer details.

### Documentation updates

[Send outcomes](../../send-outcomes.md), [app inbox](../../app-inbox.md),
[messaging policy](../../messaging-policy.md), the WhatsApp agent guide, the iOS
API contract, the generated reference and the operations runbook.

### Definition of done

- Every gate below is closed with linked evidence.
- An unclear send blocks that customer on a second device and after a restart.
- No tested path makes a second provider call for one attempt.
- Only exact evidence, a recorded owner decision or deleting the customer ends a
  hold.
- Staging and production evidence are recorded separately.

#### Gates

**Authorisation**

- [ ] The owner exit exists and passes its role tests.
- [ ] A test proves that staff cannot promote themselves. The rule appears to
      prevent it, but no such test was found.
- [ ] Live rules and owner accounts are confirmed.

**Receipts**

- [ ] WhatsApp receipts are matched by our reference.
- [ ] SMS receipts are proven to carry it, or the limit is accepted.
- [ ] SMS receipts are confirmed as switched on in production.
- [ ] The network layer is shown not to repeat a provider call.

**Older clients**

- [ ] Holds apply on every staff send route, including `send_app_message`.
- [ ] Older versions get a clear refusal.
- [ ] The seven-day cut-off works, and no current staff send is caught by it.

**Rollout**

- [x] The #1660 order is agreed. It went first and merged in #1699.
- [ ] The local iOS work is reconciled.
- [ ] The database, sender, website and iPhone changes are ready in that order.
- [ ] The full route passes on staging.

### Open questions

None for the owner at present. The password, history and older-version questions
were decided on 1 January 2027 and are recorded above. The gates still need
evidence.

## Checkpoint

- **Revision and ownership:** the database stage (step 3) is written on
  `claude/1694-staff-reply-holds-db`, from `b3340ff`. #1660 is settled: it
  merged first, in #1699.
- **Evidence for the database stage, 1 January 2027, local database only:** the full pgTAP suite and
  the seven races in `scripts/verify-staff-reply-holds-concurrency.sh` pass.
  Nothing has been applied to staging or production, and no website or iPhone
  code uses it. Gates stay open until their evidence covers the whole
  route.
- **Changed while building:** see
  [choices made in the database stage](../../staff-reply-holds.md#choices-made-while-building),
  accepted by the owner on 1 January 2027.
- **Senders (step 4), 1 January 2027:** written on
  `claude/1694-staff-reply-holds-senders`, stacked on the database branch. The
  Deno tests pass, and the real senders and receipt handlers were run against a
  local database with fake providers. The staff in-app send is not claimed by a
  sender: `send_staff_app_reply` does it in the database.
- **Website (step 5), 1 January 2027:** written on
  `claude/1694-staff-reply-holds-website`, stacked on the senders branch. The
  sending, reading and hold actions were run with signed-in staff and owner
  accounts against a local database. Not checked on staging or with VoiceOver.
- **Independent review, 1 January 2027:** eight findings on the three draft pull
  requests, all reproduced with failing tests and fixed on the branch each
  belongs to. The database tests are in `303_staff_reply_hold_review.test.sql`,
  and an eighth race was added.
- **Second independent review, 2 January 2027:** eleven numbered findings, all
  reproduced with failing tests and fixed on the branch each belongs to. Three were
  blockers in the database: a late receipt during a second approval of a draft, a
  receipt arriving while the result was being saved, and two replies under way for
  customers who were then merged or linked. Three races were added. Differences
  that apply with holds off are listed in each pull request.
- **Third independent review, 2 January 2027:** eleven findings. In the database:
  Stop could leave a draft approved that never went, and a second reply could follow
  a settled one after a merge. Both failed new tests first and are fixed. So are two
  of the suspected deadlocks, which were reproduced with real connections, and one
  more case found while testing: two replies to one unlinked number. 36 database
  checks and four races cover them.
- **Staging:** the [test plan](2027-01-02-staff-reply-holds-staging.md) was rewritten
  after the third review: isolation is shown with evidence before every part, each
  part starts and ends with holds off, and nothing paused restarts by itself. It is a
  draft for the owner's approval. Nothing has been run.
- **Next:** the iPhone app (step 6), with the switch off. Step 2, the SMS receipt
  proof, needs its own approval. Tracked on #1694.
