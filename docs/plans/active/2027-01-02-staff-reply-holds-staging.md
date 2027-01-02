# Staging test plan: staff reply holds

Status: draft for the owner's approval. Nothing here has been run.
Issue: #1694. Covers #1703 (database), #1704 (senders) and #1706 (website).
Parent plan: [staff reply holds](2026-12-30-staff-reply-holds.md).

Staging is `btjnxvgkpdbfrrqxvkfj`. Production is `nlzhllhkigmsvrzduefz`, and no
step touches it. Approving this plan approves none of its parts. Each part needs
its own yes, naming the exact commit.

## What local tests could not show

- The migration applies to staging's own history and data.
- The functions behave the same once deployed.
- Meta returns our reference on a real receipt.
- Whether a Twilio receipt can carry our reference at all.
- Whether old copies of a function can outlive a change to its secrets.

## Before any part: read-only checks

These need their own yes, because they read a hosted project. Stop if any answer is
unexpected.

1. The project ref and its status.
2. The migration ledger, and whether this migration's prerequisites are there.
3. That `supabase_url` in Vault names staging. Database triggers call functions at
   that address, so a wrong one could reach production. If it is missing they
   raise an error instead (`20260510235900`). Add no rows until it is right.
4. That no function in staging's **database** still contains the production ref.
   Some older migrations had it written in, and later ones replaced them.
5. Which Edge Functions are deployed, and the **names** of their secrets, never
   values. Note when each was last deployed.
6. Which scheduled jobs are on, and what each one calls.
7. That every person and number on staging is synthetic.
8. The rows waiting in every outgoing queue: reminders, fallback texts, pushes, Slack
   alerts, waitlist offers, and `net.http_request_queue`, which holds calls that the
   database has not made yet.

## Isolation, before Part A and again before each part

**No part may start until nothing can leave staging except what that part approves.**
Part A and Part B approve nothing at all: no request to Meta, Twilio, Resend, Slack,
Apple, a browser push service, Square or Anthropic, even one that would fail.

Show it with evidence, not by asking:

| Way out | What must be shown |
|---|---|
| Provider secrets | None of these names exist: `META_ACCESS_TOKEN`, `TWILIO_*`, `RESEND_API_KEY`, `SLACK_*`, push and Apple keys, `SQUARE_*`, `ANTHROPIC_API_KEY`. |
| Functions still running | Functions read most of these **when they start**, so a running copy keeps a removed secret. Redeploy every function that could send, after the removal, or show from its logs that the old copy has ended. |
| Addresses that can be overridden | `WHATSAPP_SEND_URL` is unset. `whatsapp-agent` and `apply-customer-confirm` both use it, and it could point at production. So is `TWILIO_STATUS_CALLBACK_URL`. |
| Database calls | Vault names staging, no database function names production, and `net.http_request_queue` is empty. |
| Scheduled jobs | Every job that sends is paused, by name. |
| Waiting work | Every row due to be sent is listed. None is released by this test. |

If a secret is there, stop and ask. Removing it, redeploying, pausing a job or
clearing a queue each changes staging, so each goes in the approval for Part A by
name. Record what was changed.

## Part A: database and website, no sending

**Changes staging:** applies one migration, adds synthetic rows, and turns holds
on for the test. Deploys no function.

**To approve first:** the isolation changes above, and marking #1703 ready for
review. The staging workflow accepts only the current head of an open pull request
that is not a draft. This is not approval to merge, and it goes back to draft
afterwards. A file already applied to staging cannot be edited, so any later fix is a
new migration.

1. Dispatch "Apply named migrations to staging" from `main`, naming
   `20270102120000_staff_reply_holds.sql` and the #1703 head.
2. Read back the ledger checksum, the grants on all four private tables, and that
   `enabled_at` is null. From this moment the trigger on outgoing chat rows is on,
   whatever the switch says. Add one outgoing synthetic chat row and check that it is
   stored and the chat's last reply time moves.
3. Run the website from the #1706 commit, **connected to staging and nothing else**:
   1. Use a fresh clone with no `.env` files. A normal `.env.local` names production.
   2. Put `VITE_SUPABASE_URL=https://btjnxvgkpdbfrrqxvkfj.supabase.co`, staging's
      publishable key and `VITE_APP_INBOX_ENABLED=1` in the shell, which wins over
      any file. Leave `VITE_SUPABASE_ANON_KEY`, Sentry and PostHog unset.
   3. Start `npm run dev:live`. **Before signing in**, the red banner must name
      `btjnxvgkpdbfrrqxvkfj`, and the browser's network list must show no Supabase
      address but that one. Otherwise close it.
   4. Sign in with a synthetic staff account, and a synthetic owner account. Use a
      synthetic customer who is linked to an app account and already has an app
      conversation.
4. In this part the website may send **in-app replies only**. Do not press Send or
   Approve in a WhatsApp or text chat: that calls a deployed function, which belongs
   to Part B.
5. With holds off: read a chat and send an in-app reply.
6. Turn holds on. Test a stale screen with two browsers. The inbox reloads itself
   when a message arrives, which would hide the fault, so first block the second
   browser's realtime connection and confirm that it still shows the old thread.
   1. Send from the first browser. Count the chat rows.
   2. Send from the second. It must be refused, keep its words, and add no row.
   3. Restore its connection, let it reload, and send again. That must be accepted
      and add exactly one row.
7. Create unclear attempts through the service commands. Check Stop, confirm, note,
   ask the owner, the owner exit before and after ten minutes, and **Replies to
   check** for a customer with no chat.
8. Through the service commands, with two connections where they must overlap:

   | Overlap | Must happen |
   |---|---|
   | A delivery failure is recorded **before** the result is saved | The attempt and the chat row both say failed. |
   | A delivery failure is recorded **after** the result is saved | The attempt says failed. The chat row still says sent: this command does not change it. The receipt function does, which is Part B. |
   | Failed and delivered receipts at the same moment | The attempt says delivered. |
   | Stop, just before a draft gets permission | Nothing gets permission, and the draft is waiting for review. |
   | A draft refused, approved again, then a receipt for the first | No permission for the second, and the draft stays used. |
   | Two customers with a reply under way each, then merged | Only the first gets permission. |
   | The same, but the first is **settled as sent before** the second asks | Still only the first. |
   | A number with a reply under way, then linked | Only the first gets permission. |
   | A moved attempt waiting for its result while its customer is deleted | It ends as customer deleted, with no details kept. PostgreSQL may cancel one of the two. Repeat that one. |

9. Repeat the card and the list on a real phone and with VoiceOver, including
   closing the list while the last reply is still being saved.

**Pass:** each action makes exactly the chat rows, to-dos and history in
[staff reply holds](../../staff-reply-holds.md), a staff account cannot use
the owner exit, and the function logs and request queue show no call to a provider.

**End of Part A.** Turn holds off. Show that no attempt is open, or list each one and
why. Then stop: Part B needs its own yes.

## Part B: deployed senders, no provider credentials

**Changes staging:** deploys `whatsapp-send`, `sms-send`, `whatsapp-agent` and
`twilio-status` from the #1704 commit, and turns holds on again.

**Start only with** holds off, no open attempt, and the isolation table shown again
*after* the deployment, because a deployment starts new copies of each function.
There is no general staging deploy workflow, so the exact commands, with the project
ref written out, need approval with this part.

1. Check a typed reply and an approved draft separately. Each must end as not sent
   and leave no hold, and the draft must be back for review. This also shows what
   the functions do when their provider is not set up.
2. Try a first text with another synthetic customer's number. It must be refused with
   `number_mismatch`, make no thread and leave no hold.
3. Do not break anything to force an error. The lost-answer cases are covered
   locally and by Part C.
4. Check that requests without staff sign-in are refused.
5. Receipts need signing secrets, and the two endpoints answer differently:
   - `twilio-status` answers 500 before it looks at a signature while its secrets
     are missing, so without them a 500 proves nothing;
   - `whatsapp-webhook` answers 200 to a bad signature on purpose, and stores the
     event as invalid.

   So add made-up signing values, which no provider knows. They need this part's
   approval. Twilio's token is also a sending credential, so leave its account and
   sender unset and confirm again that no text can go. Then send one good and one
   bad signature to each, for a typed reply and for an approved draft. Judge by the
   rows: a bad one must change no hold, draft or chat row. For WhatsApp the stored
   event must also be marked invalid and never processed.
6. With good signatures, on synthetic replies settled as sent, check **both** the
   attempt and the chat row: a failure after the result, and failed and delivered
   together, sent at the same moment. The chat must say failed for the first and
   delivered for the second.
7. Remove the made-up values.

**Pass:** no provider request is made, and no hold is left open.

**End of Part B.** Turn holds off, show that no attempt is open, and show that the
made-up values are gone. Part C needs its own yes.

## Part C: real messages to one phone

**Sends real messages and may cost money.** Needs the owner's yes for the phone,
the sending numbers, the number of messages and the time. Use one phone that the
owner holds, with their agreement, and test sending numbers that no customer uses.
If receipts for a sending number go to production, stop: moving them would affect
customers.

**Start only with** holds off, no open attempt, and the isolation table shown again
for everything but WhatsApp and text. Our own code is not enough of a limit here:
limit the destination **at the provider** as well. Use a Meta test number, which can
message only the numbers on its list, and a separate Twilio account or subaccount
that can reach only the agreed phone. If the provider cannot be limited, stop and ask.

1. One WhatsApp reply and one text, both accepted. Check the receipt, the chat row
   and that the hold ends.
2. One WhatsApp reply whose result is deliberately not saved. The receipt must match
   by our reference, and staff must still have to confirm it. Before confirming,
   while the hold is open, try a typed reply on WhatsApp, text and in the app, and
   an AI draft. All four must be refused.
3. The text proof, which is step 2 of the parent plan. Until it passes, a text with
   a lost answer needs the owner exit. Today every text gives Twilio the same status
   address, and `twilio-status` checks the signature against that fixed address, so
   the released code cannot do this. In the test build:
   1. send one text whose status address is the configured one plus
      `?ref=<attempt id>`;
   2. have `twilio-status` check the signature against that full address, and take
      the reference only from a receipt that passes;
   3. record whether `ref` comes back, whether the signature passes, and whether the
      same receipt with `ref` altered is refused. All three must be yes.

**The test build** for 2 and 3 is its own commit on its own branch, never merged.
Its difference from #1704 is shown to the owner, and it needs its own approval. It
acts only for the one agreed number. Remove it as soon as the step ends.

**Pass:** the provider's own log shows exactly the planned number of send requests,
the phone receives the same number, and every blocked try adds neither.

## Stop at once if

- any request reaches the production project;
- a message goes to any phone but the agreed one;
- a second copy of a message arrives;
- a real customer's details are found on staging.

Then, in this order:

1. **Stop anything going out.** Remove the provider secrets from staging, pause any
   job that sends, and redeploy the senders. A running copy keeps the secret it
   started with, so removing it is not enough.
2. **Show that what had started has finished.** A fixed wait proves nothing.
   Supabase lets a function run for 150 seconds on Free or 400 on paid plans. So look
   for both: the log shows every sender call has ended, or 400 seconds have passed
   since the last one began; and no attempt has permission without a result. List any
   that do. They stay held.
3. **Only then turn holds off.** Turning them off first would let a second reply
   go while the first is still on its way.
4. Keep the records and tell the owner before doing more.

## Clean-up and undoing it

In this order, after a good run as well:

1. Stop sending, and show that started work has finished, as above.
2. Set `enabled_at` to null. This stops new holds and keeps the evidence.
3. Remove every provider and signing value added for the test. Do this before
   putting old senders back, because those do not check for holds.
4. Put back the functions that were there before, or remove ones that were new.
5. Save the evidence below with its details removed. Deleting a customer deletes
   their hold details, so this comes first.
6. Remove the synthetic rows by the IDs recorded when they were added. Do this while
   the jobs are still paused, because removing and adding rows can queue messages.
7. **Nothing that was paused comes back by itself.** List what has built up in each
   queue since it was paused, and who each row is for. The owner decides, queue by
   queue, whether to clear it or let it go. Secrets go back only after that, and a job
   only after its queue has been checked.

The migration stays. While holds are off it refuses nothing, but it is not idle: the
trigger on outgoing chat rows always runs, the nightly clean-up still deletes history
past its 90 days, and links, merges and deletions still move or end attempts that
were already there.

## Evidence to keep

Date, commit, workflow run, checks and results, with no phone numbers, message
words or credentials. Record it on #1694 and in the parent plan.

## Order and recommendation

A, then B, then C. Run A first and alone: it sends nothing and covers most of the
risk. Passing all three does not approve production, a merge, or switching on.
