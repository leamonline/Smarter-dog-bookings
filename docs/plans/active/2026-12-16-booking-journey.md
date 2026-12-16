# Customer booking journey and waitlist

## Goal and authority
Implement the customer request in the web portal. Keep booking RPCs, London dates, deposit, approval, holidays, emergency closures and active policy authoritative. Existing waitlist entries are per human and date. Existing join mail goes to staff only.

## Steps
1. Update BookingWizard and its five steps. Exercise repeat, drafts, unavailable dogs, degraded availability, last minute, shared arrival, review, change requests and receipts.
2. Extend waitlist_entries additively. Test customer ownership, duplicate joins and preference edits. Reuse staff list and allow customer withdrawal.
3. Verify matching and reservation behaviour separately from joining. Never represent a queue entry as a booking. Do not enable live sends or apply hosted migrations.
4. Run npm run typecheck, focused Vitest suites, build, migration and browser checks. Check phone and desktop for overflow and action visibility.

## Release and rollback
Apply schema before frontend after review. Revert frontend first to roll back. Preserve waitlist data. No production access or external communications in this task.

## Offer activation
The migration schedules a two-minute queue check. The worker defaults to inactive. Deploy the reviewed schema and waitlist-offers function before enabling the customer UI. Check the webhook secret and URL helpers on the chosen environment. Run supabase/tests/292_customer_waitlist.test.sql and scripts/verify-waitlist-concurrency.sh on the isolated local stack. Use synthetic contacts in staging with provider test doubles before any live activation.

The offer worker uses WAITLIST_OFFERS_ENABLED=true. The hold defaults to 30 minutes and reads app.waitlist_hold_minutes from the database session. For WhatsApp, WAITLIST_WHATSAPP_TEMPLATE must name an approved en_GB utility template accepting four body parameters in order (date, drop-off, UK deadline, portal URL). Without the template eligible recipients use SMS or email. Check operational opt-outs, missing channels and provider rejection. Pending or unknown attempts need staff reconciliation. Provider acceptance is not a delivery receipt. Disable the worker flag to pause offers and leave existing holds to expire.

Only future dates with requested services qualify for automation. Historic staff entries remain manual. The first eligible request per changed day gets one offer. Declining removes the entry. Expired offers remain visible as ended and cannot be accepted. Only a separately confirmed booking or reschedule goes through the existing authoritative customer commands.
