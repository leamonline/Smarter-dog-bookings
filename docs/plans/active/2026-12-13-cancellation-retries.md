# Safe cancellation retries

[Issue 1450](https://github.com/leamonline/Smarter-dog-bookings/issues/1450) · local work on main 2424158e, 13 December 2026.

The existing pending/sent index releases an uncertain failure and retains an earlier success across Restore. Assign an immutable UUID on each transition to Cancelled. Bind webhook, staff retry and SMS chase to that event and share the recipient claim across channels. Keep ambiguous failures and interrupted claims reserved. Release definitive refusals. Preserve reschedule exclusions and channel selection.

Run the cancellation and fallback Deno suites, staff card and payload Vitest suites, pgTAP and a competing insert in two local PostgreSQL sessions. Verify both orderings of a legacy caller and an upgraded caller. Never use customer data.

## Release boundary

The initial local-only plan envisaged a pause. The deployment request on 13 December superseded that plan. To keep cancellations available, [PR #1480](https://github.com/leamonline/Smarter-dog-bookings/pull/1480) first deploys a sender that accepts both schemas. Verify this deployment and let existing workers drain before applying the migration. Match the staged SQL digest and verify the production ledger and catalogue before merging [PR #1479](https://github.com/leamonline/Smarter-dog-bookings/pull/1479). Verify all three deployed functions and the staff build. During the interval between migration and deployment, old staff retries and SMS fallback claims fail closed. Fresh webhooks use the new event ID automatically. If the final release fails, retain the compatible sender and repair forward. Old writers without an event are refused. Old events have no trustworthy identity and need manual reconciliation. Do not infer a match from booking ID or time. Retain the ledger on failure. Reconcile affected notices with provider records before any manual follow-up. Never clear an uncertain claim to force a retry. A restore cannot recall a request already handed to a provider.

## Verification commands

Use the project CI fixture, which recreates historical grants and supplies the inert local Vault URL. From the repository root with the project CLI on PATH, run these commands against a fresh local stack.

```sh
fixture="$(mktemp -d)/cancellation-check"
node scripts/prepare-db-test-project.mjs "$fixture"
supabase --workdir "$fixture" db start
supabase --workdir "$fixture" test db
CONCURRENCY_LOCAL_STACK_CONFIRMED=1 bash scripts/verify-cancellation-concurrency.sh
deno test --allow-env supabase/functions/notify-booking-cancelled/ supabase/functions/reminder-sms-fallback/
npm test -- DeliveryFailureCard useDeliveryFailures useStaffMessaging bookingNotificationPayloadColumns
```

A customer cancellation stored as No-show still emits the original notice (ADR 015). The SMS chase retains its existing Cancelled-only check. Staff should see a warning for an uncertain send, including an interrupted pending attempt, and no automatic retry for that recipient. A failed WhatsApp and its uncertain fallback may appear together. The earlier failure must not reopen the retry.

## Local evidence, 13 December 2026

On the local candidate based on 2424158e, both migration replays reached the new migration. The 13 new pgTAP checks and the two-session race passed, as did the updated 31-test customer cancellation file. The clean run on PostgreSQL 17.6.1.143 had one failure in 2,336 assertions. Test 273 expected SQLSTATE 42501 for anonymous mark_whatsapp_conversation_read and got P0001 (not authorised). Repeating the 119 assertions in file 273 with the cancellation migration reversed inside a rolled-back local transaction reproduced exactly that failure. No permission policy was changed. CLI 2.109.1 generated matching public types. The 77 focused Edge and 45 focused app tests passed. Production rollout and provider reconciliation remain outside this local exercise.
