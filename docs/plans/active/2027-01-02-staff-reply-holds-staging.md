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

## Before any part: read-only checks

Stop if any answer is unexpected.

1. The project ref and its status.
2. The migration ledger, and whether this migration's prerequisites are there.
3. That `supabase_url` in Vault names staging. Database triggers call functions at
   that address, so a wrong one could reach production. If it is missing they
   raise an error instead (`20260510235900`). Add no rows until it is right.
4. Which functions are deployed, and the **names** of their secrets, never values.
5. Which scheduled jobs are on.
6. That every person and number on staging is synthetic.
7. **Everything that can send a message out of staging.** For each deployed
   function: where it sends, any address override in its secrets by name, and
   whether provider secrets exist. Then the scheduled jobs and the rows waiting in
   any outgoing queue, such as reminders, fallback texts, pushes and Slack alerts.

**Isolate staging before Part A.** Nothing may be able to send except what the part
in hand approves. Either no provider secret is present, or every route is limited
to approved test destinations. Pausing a job or emptying a queue changes staging,
so it goes in the approval for Part A. Record what was changed, to put it back.

## Part A: database and website, no sending

**Changes staging:** applies one migration, adds synthetic rows, and turns holds
on for the test.

**To approve first:** marking #1703 ready for review. The staging workflow accepts
only the current head of an open pull request that is not a draft. This is not
approval to merge, and it goes back to draft afterwards. A file already applied
to staging cannot be edited, so any later fix is a new migration.

1. Dispatch "Apply named migrations to staging" from `main`, naming
   `20270101213000_staff_reply_holds.sql` and the #1703 head.
2. Read back the ledger checksum, the grants on all four private tables, and that
   `enabled_at` is null.
3. Run the website from the #1706 commit on a developer machine, pointed at
   staging, with a synthetic staff account and a synthetic owner account. Set
   `VITE_APP_INBOX_ENABLED=1`, and have a synthetic customer who is linked to an app
   account and already has an app conversation. Without these the in-app steps
   cannot run.
4. With holds off: read a chat and send an in-app reply.
5. Turn holds on. Test a stale screen with two browsers. The inbox reloads itself
   when a message arrives, which would hide the fault, so first block the second
   browser's realtime connection and confirm that it still shows the old thread.
   1. Send from the first browser. Count the chat rows.
   2. Send from the second. It must be refused, keep its words, and add no row.
   3. Restore its connection, let it reload, and send again. That must be accepted
      and add exactly one row.
6. Create unclear attempts through the service commands. Check Stop, confirm, note,
   ask the owner, the owner exit before and after ten minutes, and **Replies to
   check** for a customer with no chat.
7. Through the service commands, with two connections where they must overlap:
   - a delivery failure while the result is being saved, in both orders. The chat
     must show the failure;
   - a draft refused, approved again, and then a receipt for the first. The second
     must not get permission and the draft must stay used;
   - two customers with a reply under way each, then merged, and a number with one
     under way, then linked. Only the first may get permission.
8. Repeat the card and the list on a real phone and with VoiceOver.

**Pass:** each action makes exactly the chat rows, to-dos and history in
[staff reply holds](../../staff-reply-holds.md), and a staff account cannot use
the owner exit.

## Part B: deployed senders, no provider credentials

**Changes staging:** deploys `whatsapp-send`, `sms-send`, `whatsapp-agent` and
`twilio-status` from the #1704 commit.

Do not start unless Meta and Twilio secrets are absent from staging. There is no
general staging deploy workflow, so the exact commands, with the project ref
written out, need approval with this part.

1. Check a typed reply and an approved draft separately. Each must end as not sent
   and leave no hold, and the draft must be back for review. This also shows what
   the functions do when their provider is not set up.
2. Do not break anything to force an error. The lost-answer cases are covered
   locally and by Part C.
3. Check that requests without staff sign-in are refused.
4. Receipts need signing secrets, and the two endpoints answer differently:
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
5. Remove the made-up values.

**Pass:** no provider request is made, and no hold is left open.

## Part C: real messages to one phone

**Sends real messages and may cost money.** Needs the owner's yes for the phone,
the sending numbers, the number of messages and the time. Use one phone that the
owner holds, with their agreement, and test sending numbers that no customer uses.
If receipts for a sending number go to production, stop: moving them would affect
customers.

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

1. **Stop anything going out.** Remove the provider secrets from staging, and pause
   any job that sends.
2. **Let what has started finish.** Wait two minutes: a sender has one minute to
   take permission and then makes one call. Record every attempt still open.
3. **Only then turn holds off.** Turning them off first would let a second reply
   go while the first is still on its way.
4. Keep the records and tell the owner before doing more.

## Clean-up and undoing it

In this order, after a good run as well:

1. Stop sending, and let started attempts finish, as above.
2. Set `enabled_at` to null. This stops new holds and keeps the evidence.
3. Remove every provider and signing value added for the test. Do this before
   putting old senders back, because those do not check for holds.
4. Put back the functions that were there before, or remove ones that were new.
5. Save the evidence below with its details removed. Deleting a customer deletes
   their hold details, so this comes first.
6. Remove the synthetic rows by the IDs recorded when they were added.
7. Put back any job or queue that was paused.

The migration stays. It does nothing while holds are off.

## Evidence to keep

Date, commit, workflow run, checks and results, with no phone numbers, message
words or credentials. Record it on #1694 and in the parent plan.

## Order and recommendation

A, then B, then C. Run A first and alone: it sends nothing and covers most of the
risk. Passing all three does not approve production, a merge, or switching on.
