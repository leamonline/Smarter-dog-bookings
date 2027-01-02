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
   staging, with a synthetic staff account and a synthetic owner account.
4. With holds off: read a chat and send an in-app reply.
5. Turn holds on. On two browsers, send from one and then from the other without
   reloading. The second must be refused, and its words must stay.
6. Create unclear attempts through the service commands. Check Stop, confirm, note,
   ask the owner, the owner exit before and after ten minutes, and **Replies to
   check** for a customer with no chat.
7. Repeat the card and the list on a real phone and with VoiceOver.

**Pass:** each action makes exactly the chat rows, to-dos and history in
[staff reply holds](../../staff-reply-holds.md), and a staff account cannot use
the owner exit.

## Part B: deployed senders, no provider credentials

**Changes staging:** deploys `whatsapp-send`, `sms-send`, `whatsapp-agent` and
`twilio-status` from the #1704 commit.

Do not start unless Meta and Twilio secrets are absent from staging. There is no
general staging deploy workflow, so the exact commands, with the project ref
written out, need approval with this part.

1. Check that a typed reply ends as not sent, leaves no hold and returns its draft.
   This also shows what the functions do when their provider is not set up.
2. Do not break anything to force an error. The lost-answer cases are covered
   locally and by Part C.
3. Check that requests without staff sign-in, and receipts with a bad signature,
   are refused.

**Pass:** no outside message request is made, and no hold is left open.

## Part C: real messages to one phone

**Sends real messages and may cost money.** Needs the owner's yes for the phone,
the sending numbers, the number of messages and the time. Use one phone that the
owner holds, with their agreement, and test sending numbers that no customer uses.
If receipts for a sending number go to production, stop: moving them would affect
customers.

1. One WhatsApp reply and one text, both accepted. Check the receipt, the chat row
   and that the hold ends.
2. One WhatsApp reply whose result is deliberately not saved. The receipt must match
   by our reference, and staff must still have to confirm it. This needs a test-only
   build of the sender, shown to the owner first and removed afterwards.
3. The text proof: send one text whose status address carries our reference, and
   record whether Twilio returns it with a valid signature. This is step 2 of the
   parent plan. Until it passes, a text with a lost answer needs the owner exit.
4. While a hold is open, try every channel. No second message may arrive.

**Pass:** the phone receives exactly the number of messages planned.

## Stop at once if

- any request reaches the production project;
- a message goes to any phone but the agreed one;
- a second copy of a message arrives;
- a real customer's details are found on staging.

Then turn holds off, keep the records, and tell the owner before doing more.

## Clean-up and undoing it

- Set `enabled_at` to null. This stops new holds and keeps the evidence.
- Remove the synthetic rows by the IDs recorded when they were added.
- Put back the functions that were there before, or remove ones that were new.
  Remove any provider secrets added for Part C.
- The migration stays. It does nothing while holds are off.

## Evidence to keep

Date, commit, workflow run, checks and results, with no phone numbers, message
words or credentials. Record it on #1694 and in the parent plan.

## Order and recommendation

A, then B, then C. Run A first and alone: it sends nothing and covers most of the
risk. Passing all three does not approve production, a merge, or switching on.
