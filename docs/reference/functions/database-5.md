# Database routines · 5

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0201

**`public.reconcile_notification_log_row_with_meta()`** · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql`

Match an individual notification row to its Meta evidence. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0101](triggers.md#trigger0101).
- Direct SQL · from `public.whatsapp_messages`. Other effects or returns · `may set NEW.error_message`, `may set NEW.status`, `return new`.
- Calls · [RPC0296](database-6.md#rpc0296) `public.whatsapp_meta_failure_summary`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261012120000).
- Test references · `supabase/tests/242_notification_log_meta_failed_reconciliation.test.sql`.

### RPC0202

**`public.reconcile_staff_collection_notice(uuid,text,text,text)`** · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql`

Resolve a collection attempt using staff evidence. [Workflow](../workflows/salon-day.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_attempt_id uuid, p_state text, p_provider_id text, p_evidence text`. Result · `boolean`.

- Referenced by no indexed direct caller.
- Direct SQL · update `public.staff_collection_notice_claims`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261128120000) → grant execute service_role (20261128120000).
- Test references · `supabase/tests/268_staff_collection_notice_claims.test.sql`.

### RPC0203

**`public.record_booking_incident(uuid,int,text,text,uuid)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Record a visit incident under the booking policy. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_kind text, p_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by [RPC0072](database-2.md#rpc0072) · [RPC0161](database-4.md#rpc0161) · [RPC0313](database-7.md#rpc0313) · `src/supabase/rpc.ts` · Wrapper candidates · `recordBookingIncident` · no other non-test browser reference located.
- Direct SQL · from `public.booking_customer_contact_events`, `public.booking_visits` · insert into `public.booking_policy_incident_audit`, `public.booking_policy_incidents` · update `public.booking_visits`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0289](database-6.md#rpc0289) `public.visit_start_at` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `P0001`, `policy_not_active`, `stale_review`. Concurrency and retry evidence · `for update`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0204

**`public.record_booking_payment_history()`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

Append evidence of a change in payment state. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `auth.role`, `auth.uid`, `current_setting`, `session_user`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0058](triggers.md#trigger0058).
- Direct SQL · insert into `public.booking_payment_history`. Other effects or returns · `return null`.
- Calls · [RPC0016](database-1.md#rpc0016) `public.booking_payment_snapshot`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260927160000).
- Test references · no direct test reference located.

### RPC0205

**`public.record_customer_booking_contact(uuid,int,text,timestamptz,uuid,text)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Record contact with the customer for the visit. [Workflow](../workflows/messaging.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_channel text, p_contacted_at timestamptz, p_idempotency_key uuid, p_provider_message_id text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `recordCustomerBookingContact` · no other non-test browser reference located.
- Direct SQL · from `public.booking_customer_contact_events`, `public.booking_visits` · insert into `public.booking_customer_contact_events` · update `public.booking_visits`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `not_found`, `policy_not_active`, `stale_review`. Concurrency and retry evidence · `for update`, `idempotency_key`, `on conflict`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0206

**`public.record_legacy_visit_opening_money(uuid,text,text,jsonb,text,uuid)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Establish a legacy visit's opening financial position. [Workflow](../workflows/money.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `current_user`, `is_staff`.
Inputs · `p_visit_id uuid, p_expected_hash text, p_classification text, p_evidence jsonb, p_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_legacy_money_audit`, `public.booking_visit_deposits`, `public.booking_visits` · insert into `public.booking_deposit_money_reconciliations`, `public.booking_financial_ledger`, `public.booking_legacy_money_audit`, `public.booking_service_prepayment_reconciliations`, `public.booking_visit_deposits` · update `public.booking_visits`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0146](database-3.md#rpc0146) `public.legacy_visit_money_hash`.
- Failure indicators · `22023`, `42501`, `P0001`. Concurrency and retry evidence · `for update`, `idempotency_key`, `on conflict`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144002) → revoke all anon (20260726144002) → revoke all authenticated (20260726144002) → grant execute authenticated (20260726144002).
- Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0207

**`public.record_square_terminal_checkout(uuid,text,text,text,int,text)`** · `supabase/migrations/20261222020000_square_terminal_payment_hold.sql`

Apply the verified Terminal outcome to the matching checkout. [Workflow](../workflows/money.md)

Gated · SQUARE_TERMINAL_ENABLED defaults off for new checkouts. Existing attempts have a separate recovery path. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_checkout_id uuid, p_square_checkout_id text, p_status text, p_square_payment_id text, p_taken_pence integer, p_error text`. Result · `jsonb`.

- Referenced by `supabase/functions/square-deposit-webhook/handler.ts`, `supabase/functions/square-terminal/handler.ts`.
- Direct SQL · from `public.bookings`, `public.square_terminal_checkouts` · update `public.bookings`, `public.square_terminal_checkouts`.
- Calls · no further repository routine identified.
- Failure indicators · `already_paid`, `booking_gone`, `settled`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261218120000) → grant execute service_role (20261218120000) → revoke execute public, anon, authenticated (20261221210000) → grant execute service_role (20261221210000) → revoke execute public, anon, authenticated (20261222020000) → grant execute service_role (20261222020000).
- Test references · `supabase/functions/square-deposit-webhook/handler.test.ts`, `supabase/tests/294_square_terminal_checkouts.test.sql`, `supabase/tests/295_square_terminal_settlement_guard.test.sql`, `supabase/tests/296_square_terminal_payment_hold.test.sql`.

### RPC0208

**`public.record_visit_deposit_outcome(uuid,int,text,timestamptz,text,uuid,text)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Record the outcome of a visit-level deposit decision. [Workflow](../workflows/money.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_outcome text, p_bank_received_at timestamptz, p_staff_reference text, p_idempotency_key uuid, p_reason text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `recordVisitDepositOutcome` · no other non-test browser reference located.
- Direct SQL · from `public.booking_visit_deposits`, `public.booking_visits` · insert into `public.booking_financial_ledger`, `public.booking_policy_audit` · update `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0319](database-7.md#rpc0319) `smarter_dog_private.close_open_change_requests` · [RPC0320](database-7.md#rpc0320) `smarter_dog_private.confirm_booking_visit_core` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `22023`, `P0001`, `not_found`, `policy_not_active`, `stale_review`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0209

**`public.refresh_dog_size_check_todo(uuid)`** · `supabase/migrations/20270102030000_customer_breed_change_size_review.sql`

Refresh or close the named dog's size task. [Workflow](../workflows/customers.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_dog_id uuid`. Result · `boolean`.

- Referenced by [RPC0082](database-2.md#rpc0082) · [RPC0138](database-3.md#rpc0138).
- Direct SQL · from `public.dogs` · join `public.humans` · update `public.salon_todos`.
- Calls · [RPC0081](database-2.md#rpc0081) `public.dog_size_check_todo_text`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261010210000) → revoke all anon (20261010210000) → revoke all authenticated (20261010210000).
- Test references · `supabase/tests/241_dog_size_check_refresh_race.test.sql`.

### RPC0210

**`public.refund_calendar_coverage_for(timestamptz)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Determine whether the requested refund period is covered by the calendar. [Workflow](../workflows/money.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_from timestamptz`. Result · `uuid`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_refund_calendar_coverage`.
- Calls · [RPC0211](database-5.md#rpc0211) `public.refund_due_at`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144002).
- Test references · `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.

### RPC0211

**`public.refund_due_at(timestamptz)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Calculate a refund deadline under the applicable calendar rules. [Workflow](../workflows/money.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_from timestamptz`. Result · `timestamptz`.

- Referenced by [RPC0210](database-5.md#rpc0210) · [RPC0212](database-5.md#rpc0212).
- Direct SQL · from `public.booking_refund_non_working_days`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144002).
- Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `src/security/bookingRefundCalendarCoverageMigration.test.ts`, `src/supabase/bookingVisitReceipt.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/168_refund_calendar_coverage.test.sql`.

### RPC0212

**`public.refund_due_at_verified(timestamptz)`** · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql`

Calculate the refund deadline using verified coverage. [Workflow](../workflows/money.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_from timestamptz`. Result · `table (due_at timestamptz, coverage_id uuid, calendar_source text)`.

- Referenced by [RPC0218](database-5.md#rpc0218) · [RPC0228](database-5.md#rpc0228) · [RPC0312](database-7.md#rpc0312) · [RPC0313](database-7.md#rpc0313).
- Direct SQL · from `public.booking_refund_calendar_coverage`.
- Calls · [RPC0211](database-5.md#rpc0211) `public.refund_due_at`.
- Failure indicators · `P0001`, `refund_calendar_coverage_missing`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144003).
- Test references · `src/security/bookingRefundCalendarCoverageMigration.test.ts`, `supabase/tests/168_refund_calendar_coverage.test.sql`, `supabase/tests/172_booking_policy_projections.test.sql`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.

### RPC0213

**`public.reject_customer_signup(uuid,text)`** · `supabase/migrations/20260609140000_join_the_pack_signup.sql`

Decline the pending customer signup. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_human_id uuid, p_reason text optional`. Result · `void`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `rejectCustomerSignup` · `src/supabase/hooks/humans/useHumanLifecycle.ts`.
- Direct SQL · update `public.humans`, `public.salon_todos`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260609140000) → revoke all anon (20260609140000) → grant execute authenticated (20260609140000).
- Test references · `src/supabase/hooks/humans/useHumanLifecycle.component.test.jsx`, `src/supabase/hooks/useHumans.component.test.jsx`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0214

**`public.remove_customer_trusted_contact(uuid)`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

Remove the selected trusted contact from the customer's list. [Workflow](../workflows/records.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_id uuid`. Result · `boolean`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `removeCustomerTrustedContact` · `src/supabase/hooks/useCustomerDashboardData.ts`.
- Direct SQL · delete from `public.customer_trusted_contacts` · from `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · `28000`, `42704`, `contact_not_found`, `no_linked_human`, `not_authenticated`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261115120100) → revoke all anon (20261115120100) → revoke all authenticated (20261115120100) → grant execute authenticated (20261115120100).
- Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`, `supabase/tests/264_customer_trusted_contacts.test.sql`.

### RPC0215

**`public.reopen_on_new_inbound()`** · `supabase/migrations/20260614120000_clear_snooze_on_inbound.sql`

Reopen a conversation when the customer sends a new message. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0117](triggers.md#trigger0117).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.closed_at`, `may set NEW.closure_reason`, `may set NEW.closure_suggested_at`, `may set NEW.closure_suggested_reason`, `may set NEW.snoozed_until`, `may set NEW.state`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615170000).
- Test references · `supabase/tests/257_booking_confirmation_completes_conversation.test.sql`.

### RPC0216

**`public.replace_trusted_contacts(uuid,jsonb)`** · `supabase/migrations/20260610150000_replace_trusted_contacts_rpc.sql`

Replace trusted contact associations for the selected owner. [Workflow](../workflows/records.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_human_id uuid, p_contacts jsonb optional`. Result · `void`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `replaceTrustedContacts` · `src/supabase/hooks/humans/useTrustedContacts.ts`.
- Direct SQL · delete from `public.human_trusted_contacts` · from `public.humans` · insert into `public.human_trusted_contacts`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260610150000) → revoke all anon (20260610150000) → grant execute authenticated (20260610150000).
- Test references · `src/supabase/hooks/humans/useTrustedContacts.component.test.jsx`, `src/supabase/hooks/useHumans.component.test.jsx`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0217

**`public.replay_whatsapp_reschedule_receipt(text,uuid)`** · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql`

Look up the prior WhatsApp reschedule result before repeating the change. [Workflow](../workflows/changes.md)

Gated · WhatsApp management entry uses WHATSAPP_MANAGE_BOOKING_ENABLED, off by default. Existing sessions and direct service authority are separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_flow_token text, p_human_id uuid`. Result · `table ( new_booking_ids uuid[], cancelled_booking_ids uuid[] )`.

- Referenced by `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.whatsapp_flow_sessions`, `public.whatsapp_reschedule_receipts`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `P0002`, `reschedule_flow_session_mismatch`. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260723090000) → grant execute service_role (20260723090000).
- Test references · `supabase/tests/140_whatsapp_atomic_reschedule.test.sql`.

### RPC0218

**`public.request_customer_credit_refund(int,uuid)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Request a refund of customer credit. [Workflow](../workflows/money.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_amount_pence integer, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `requestCustomerCreditRefund` · no other non-test browser reference located.
- Direct SQL · insert into `public.booking_financial_ledger`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0065](database-2.md#rpc0065) `public.customer_credit_balance` · [RPC0212](database-5.md#rpc0212) `public.refund_due_at_verified` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `P0001`, `policy_not_active`. Concurrency and retry evidence · `idempotency_key`, `p_idempotency_key`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144004) → revoke all anon (20260726144004) → revoke all authenticated (20260726144004) → grant execute authenticated (20260726144004).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0219

**`public.request_customer_override_reschedule(uuid,jsonb,date,text)`** · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql`

Submit a proposed move for staff review where an override prevents a direct change. [Workflow](../workflows/changes.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_booking_id uuid, p_bookings jsonb, p_booking_date date, p_reason text`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `requestCustomerOverrideReschedule` · `src/supabase/hooks/useCustomerBookingWizard.ts`, `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · from `public.booking_change_requests`, `public.booking_visits`, `public.bookings`, `public.humans`, `public.salon_todos` · insert into `public.booking_change_requests`, `public.salon_todos` · join `public.dogs`, `public.humans`.
- Calls · [RPC0325](database-7.md#rpc0325) `smarter_dog_private.destination_hash`.
- Failure indicators · `22023`, `28000`, `SDC03`, `SDC04`, `SDR02`, `SDR04`, `booking_does_not_require_staff_override_approval`, `booking_not_cancellable`, `invalid_reschedule_request_payload`, `not_authenticated`, `replacement_visit_mismatch`, `requested_booking_date_must_not_be_in_the_past`, `reschedule_reason_must_be_1_to_500_characters`, `reschedule_request_already_pending`. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, service_role (20260728133020) → grant execute authenticated (20260728133020) → revoke all public, anon, service_role (20261201160000) → grant execute authenticated (20261201160000) → revoke all public, anon, service_role (20261205120000) → grant execute authenticated (20261205120000).
- Test references · `src/security/customerOverrideRescheduleMigration.test.ts`, `supabase/tests/175_customer_override_reschedule_approval.test.sql`, `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql`, `supabase/tests/276_ios_confirm_visit_and_approval_dates.test.sql`, `supabase/tests/280_merge_humans_pending_reschedule_request.test.sql`.

### RPC0220

**`public.request_dog_size_check(uuid)`** · `supabase/migrations/20261008120000_dog_size_check_todo.sql`

Request staff confirmation of an unconfirmed dog size. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_dog_id uuid`. Result · `boolean`.

- Referenced by `src/supabase/repositories/dogsRepo.ts` · Wrapper candidates · `requestSizeCheck` · `src/supabase/hooks/useCustomerDogActions.ts`.
- Direct SQL · from `public.dogs`, `public.humans`.
- Calls · [RPC0195](database-4.md#rpc0195) `public.raise_dog_size_check_todo`.
- Failure indicators · `28000`, `42704`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261008120000) → revoke all anon (20261008120000) → grant execute authenticated (20261008120000).
- Test references · `src/supabase/repositories/dogsRepo.test.ts`, `supabase/tests/239_dog_size_check_todo.test.sql`, `supabase/tests/240_dog_size_check_race.test.sql`.

### RPC0221

**`public.reschedule_customer_booking(uuid,jsonb,date,text)`** · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql`

Route an eligible customer move through the current booking change path. [Workflow](../workflows/changes.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_booking_id uuid, p_bookings jsonb, p_booking_date date, p_reason text`. Result · `table (id uuid)`.

- Referenced by [RPC0164](database-4.md#rpc0164) · `ios/SmarterDog/SupabaseBookingClient.swift`, `src/components/customer/booking/BookingWizard.tsx`, `src/supabase/rpc.ts` · Wrapper candidates · `rescheduleCustomerBooking` · `src/supabase/hooks/useCustomerBookingWizard.ts`, `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · from `public.bookings` · join `public.dogs`, `public.humans`.
- Calls · [RPC0222](database-5.md#rpc0222) `public.reschedule_customer_booking_direct_unchecked`.
- Failure indicators · `28000`, `SDC03`, `SDR01`, `booking_not_cancellable`, `not_authenticated`, `staff_override_requires_approval`. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, service_role (20260728133020) → grant execute authenticated (20260728133020) → revoke all public, anon, service_role (20261201160000) → grant execute authenticated (20261201160000).
- Test references · `src/security/atomicRescheduleMigration.test.ts`, `src/security/customerOverrideRescheduleMigration.test.ts`, `src/supabase/repositories/bookingsRepo.test.ts`, `supabase/tests/117_customer_reschedule.test.sql`, `supabase/tests/175_customer_override_reschedule_approval.test.sql`.

### RPC0222

**`public.reschedule_customer_booking_direct_unchecked(uuid,jsonb,date,text)`** · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql`

Perform the underlying direct move. Review the calling wrapper's override checks. [Workflow](../workflows/changes.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_booking_id uuid, p_bookings jsonb, p_booking_date date, p_reason text`. Result · `table (id uuid)`.

- Referenced by [RPC0221](database-5.md#rpc0221).
- Direct SQL · from `public.booking_events`, `public.bookings`, `smarter_dog_private.customer_reschedule_receipts` · insert into `smarter_dog_private.customer_reschedule_receipts` · join `public.dogs`, `public.humans`.
- Calls · [RPC0053](database-2.md#rpc0053) `public.create_customer_booking_group` · [RPC0311](database-7.md#rpc0311) `smarter_dog_private.cancel_booking_impl`.
- Failure indicators · `22023`, `28000`, `P0001`, `SDC03`, `SDC04`, `booking_not_cancellable`, `not_authenticated`, `original_booking_cancellation_failed`, `replacement_booking_count_mismatch`, `replacement_visit_mismatch`, `reschedule_reason_must_be_1_to_500_characters`. Concurrency and retry evidence · `for update`, `is not distinct from`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, service_role (20260719182343) → grant execute authenticated (20260719182343) → revoke all public, anon, authenticated, service_role (20260728133020) → revoke all public,anon,authenticated,service_role (20261001160000) → revoke all public,anon,authenticated,service_role (20261201160000). Later attributes · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql`
- Test references · `src/security/atomicRescheduleMigration.test.ts`, `src/security/customerOverrideRescheduleMigration.test.ts`, `supabase/tests/175_customer_override_reschedule_approval.test.sql`.

### RPC0223

**`public.reschedule_staff_booking_visit(uuid,int,date,jsonb,uuid,text)`** · `supabase/migrations/20260726144007_staff_visit_write_commands.sql`

Move a visit with staff authority. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_expected_revision integer, p_booking_date date, p_slot_assignments jsonb, p_idempotency_key uuid, p_reason text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `rescheduleStaffBookingVisit` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0358](database-8.md#rpc0358) `smarter_dog_private.reschedule_staff_visit_dispatch`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `p_expected_revision`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144007) → revoke all anon (20260726144007) → revoke all authenticated (20260726144007) → grant execute authenticated (20260726144007).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0224

**`public.reschedule_whatsapp_booking_group(jsonb,date,uuid,uuid,uuid,uuid[],text,text,date,text,jsonb,jsonb)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Replace the WhatsApp group's appointments and retain replay evidence. [Workflow](../workflows/changes.md)

Gated · WhatsApp management entry uses WHATSAPP_MANAGE_BOOKING_ENABLED, off by default. Existing sessions and direct service authority are separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_bookings jsonb, p_booking_date date, p_human_id uuid, p_old_group_id uuid optional, p_old_booking_id uuid optional, p_expected_old_ids uuid[] optional, p_reason text optional, p_flow_token text optional, p_expected_old_date date optional, p_expected_old_slot text optional, p_expected_services jsonb optional, p_expected_old_snapshot jsonb optional`. Result · `table ( new_booking_ids uuid[], cancelled_booking_ids uuid[], replayed boolean )`.

- Referenced by `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.bookings`, `public.dogs`, `public.whatsapp_flow_sessions`, `public.whatsapp_reschedule_receipts` · insert into `public.whatsapp_reschedule_receipts` · join `public.bookings`, `public.dogs` · update `public.bookings`, `public.whatsapp_flow_sessions`.
- Calls · [RPC0060](database-2.md#rpc0060) `public.create_whatsapp_booking_group`.
- Failure indicators · `22023`, `P0002`, `reschedule_already_completed`, `reschedule_flow_session_mismatch`, `reschedule_idempotency_conflict`, `reschedule_old_visit_changed`, `reschedule_old_visit_unavailable`, `reschedule_replacement_booking_count_mismatch`, `reschedule_replacement_dog_mismatch`. Concurrency and retry evidence · `for update`, `is not distinct from`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260723090000) → grant execute service_role (20260723090000) → revoke all public, anon, authenticated (20261129120000) → grant execute service_role (20261129120000) → revoke all public, anon, authenticated (20261212153400) → grant execute service_role (20261212153400).
- Test references · `supabase/tests/140_whatsapp_atomic_reschedule.test.sql`, `supabase/tests/145_whatsapp_reschedule_notifications.test.sql`, `supabase/tests/270_reconfirmed_cancel_reschedule.test.sql`.

### RPC0225

**`public.reset_reminder_on_reschedule()`** · `supabase/migrations/20260919130000_reconfirmed_from_customer_confirmation.sql`

Clear the old reminder state when the appointment date changes. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0059](triggers.md#trigger0059).
- Direct SQL · delete from `public.notification_log`. Other effects or returns · `date change clears reminder evidence and returns Reconfirmed to Booked`, `may set NEW.reminder_confirmed_at`, `may set NEW.reminder_confirmed_source`, `may set NEW.status`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260706120000) → revoke execute public, anon, authenticated (20260825100000) → revoke execute public, anon, authenticated (20260919130000).
- Test references · no direct test reference located.

### RPC0226

**`public.resolve_deposit_requirement(uuid,date,timestamptz,text)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Resolve whether the customer must leave a deposit for this booking. [Workflow](../workflows/money.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_human_id uuid, p_booking_date date, p_eligibility_at timestamptz, p_policy_code text`. Result · `jsonb`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0153](database-4.md#rpc0153).
- Direct SQL · from `public.booking_policy_incidents`, `public.booking_policy_settings`, `public.booking_visits`, `public.customer_booking_rule_overrides`.
- Calls · [RPC0037](database-1.md#rpc0037) `public.change_deadline_for`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144002).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.

### RPC0227

**`public.resolve_event_actor(text)`** · `supabase/migrations/20260617120000_booking_events_actor.sql`

Determine who is responsible for the recorded event. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_source text optional`. Result · `table(actor_id uuid, actor_role text, actor_name text)`.

- Referenced by [RPC0088](database-2.md#rpc0088) · [RPC0089](database-2.md#rpc0089) · [RPC0183](database-4.md#rpc0183) · [RPC0240](database-5.md#rpc0240).
- Direct SQL · from `public.humans`, `public.staff_profiles`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260617120000).
- Test references · no direct test reference located.

### RPC0228

**`public.resolve_visit_deposit_money(uuid,int,text,uuid,text)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Resolve outstanding visit-level deposit money. [Workflow](../workflows/money.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_resolution text, p_idempotency_key uuid, p_reason text`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `resolveVisitDepositMoney` · no other non-test browser reference located.
- Direct SQL · from `public.booking_deposit_money_reconciliations`, `public.booking_visit_deposits`, `public.booking_visits` · insert into `public.booking_financial_ledger`, `public.booking_policy_audit` · update `public.booking_deposit_money_reconciliations`, `public.booking_visit_deposits`, `public.booking_visits`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0212](database-5.md#rpc0212) `public.refund_due_at_verified` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `22023`, `not_found`, `policy_not_active`, `stale_review`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0229

**`public.restore_booking_payment(uuid,bigint,bigint,text)`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

Restore booking payment state from the authorised recovery path. [Workflow](../workflows/money.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_booking_id uuid, p_event_id bigint, p_expected_latest_id bigint, p_reason text`. Result · `bigint`.

- Referenced by `src/supabase/hooks/useBookingPaymentHistory.ts`.
- Direct SQL · from `public.booking_payment_history`, `public.bookings` · update `public.bookings`.
- Calls · [RPC0016](database-1.md#rpc0016) `public.booking_payment_snapshot` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `40001`, `42501`, `P0002`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260927160000) → grant execute authenticated (20260927160000).
- Test references · `src/supabase/hooks/useBookingPaymentHistory.component.test.tsx`, `supabase/tests/230_booking_payment_history.test.sql`.

### RPC0230

**`public.revoke_calendar_feed_token(text)`** · `supabase/migrations/20260414022635_calendar_feed_tokens.sql`

Invalidate the scoped calendar subscription. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_feed_type text`. Result · `void`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `revokeCalendarFeedToken` · `src/supabase/hooks/calendarFeedActions.ts`.
- Direct SQL · from `public.humans` · update `public.calendar_feed_tokens`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · grant execute authenticated (20260414022635).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0231

**`public.run_legacy_deposit_auto_release()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Release eligible unpaid legacy bookings after their deadline. [Workflow](../workflows/money.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `integer`.

- Referenced by [CRON0005](jobs.md#cron0005).
- Direct SQL · from `public.booking_visits` · update `public.bookings`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144002).
- Test references · `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.

### RPC0232

**`public.salon_todos_keep_size_check_done()`** · `supabase/migrations/20261008120000_dog_size_check_todo.sql`

Preserve the completion constraint on dog size tasks. [Workflow](../workflows/customers.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0105](triggers.md#trigger0105).
- Direct SQL · from `public.dogs`, `public.salon_todos`. Other effects or returns · `may set NEW.done`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for share`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261008120000) → revoke all anon (20261008120000) → revoke all authenticated (20261008120000).
- Test references · no direct test reference located.

### RPC0233

**`public.save_customer_trusted_contact(uuid,text,text,text,text)`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

Add or update one customer trusted contact. [Workflow](../workflows/records.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_id uuid, p_name text, p_surname text, p_phone text, p_relationship text`. Result · `table ( id uuid, name text, surname text, phone text, relationship text )`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `saveCustomerTrustedContact` · `src/supabase/hooks/useCustomerDashboardData.ts`.
- Direct SQL · from `public.customer_trusted_contacts`, `public.humans` · insert into `public.customer_trusted_contacts` · update `public.customer_trusted_contacts`.
- Calls · [RPC0172](database-4.md#rpc0172) `public.normalise_trusted_contact_phone`.
- Failure indicators · `22023`, `28000`, `42704`, `contact_not_found`, `name_required`, `name_too_long`, `no_linked_human`, `not_authenticated`, `relationship_too_long`, `too_many_contacts`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261115120100) → revoke all anon (20261115120100) → revoke all authenticated (20261115120100) → grant execute authenticated (20261115120100).
- Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`, `supabase/tests/264_customer_trusted_contacts.test.sql`.

### RPC0234

**`public.save_salon_holiday(uuid,int,date,date,date,bool)`** · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql`

Save a holiday after validating its notice, closure and return dates. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_id uuid, p_revision integer, p_notice_from date, p_closed_from date, p_reopens_on date, p_enabled boolean`. Result · `jsonb`.

- Referenced by `src/supabase/holidays.ts`.
- Direct SQL · from `public.day_settings`, `public.salon_holidays` · insert into `public.salon_holidays` · update `public.salon_holidays`.
- Calls · [RPC0047](database-1.md#rpc0047) `public.close_day_with_rearrangement_tasks` · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0338](database-7.md#rpc0338) `smarter_dog_private.holiday_day_is_open`.
- Failure indicators · `22023`, `40001`, `42501`, `holiday_changed_reload`, `holiday_invalid_dates`, `holiday_overlaps_existing`, `holiday_reopening_must_be_future`, `holiday_reopening_must_be_open_in_diary`. Concurrency and retry evidence · `on conflict`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated (20260905141035) → grant execute authenticated (20260905141035) → revoke all public,anon,authenticated (20260906080000) → grant execute authenticated (20260906080000).
- Test references · `supabase/tests/220_holiday_notices.test.sql`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`.

### RPC0235

**`public.search_dogs_directory(text,text,bool,bool,text,text,int,int)`** · `supabase/migrations/20260608150000_search_dogs_directory_rpc.sql`

Search the dog directory under its access checks. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_search text optional, p_size text optional, p_alert boolean optional, p_incomplete boolean optional, p_letter text optional, p_sort text optional, p_limit integer optional, p_offset integer optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `searchDogsDirectory` · `src/supabase/hooks/dogs/useDogsDirectory.ts`, `src/supabase/repositories/staffSearchRepo.ts`.
- Direct SQL · from `public.dogs` · join `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260608150000) → revoke all anon (20260608150000) → grant execute authenticated (20260608150000).
- Test references · `e2e-bootprobe/boot-request-order.spec.ts`, `src/supabase/hooks/useDogs.component.test.jsx`, `src/supabase/hooks/useDogs.deferral.component.test.jsx`, `src/supabase/repositories/staffSearchRepo.test.ts`.

### RPC0236

**`public.search_humans_directory(text,bool,bool,bool,bool,bool,text,text,int,int)`** · `supabase/migrations/20260721134152_hide_unfinished_self_signup_shells.sql`

Search the human directory under its access checks. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_search text optional, p_flagged boolean optional, p_no_dogs boolean optional, p_no_phone boolean optional, p_whatsapp boolean optional, p_pending boolean optional, p_letter text optional, p_sort text optional, p_limit integer optional, p_offset integer optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `searchHumansDirectory` · `src/supabase/hooks/humans/useHumansData.ts`, `src/supabase/repositories/staffSearchRepo.ts`.
- Direct SQL · from `public.dogs`, `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260609200000) → revoke all anon (20260609200000) → grant execute authenticated (20260609200000) → revoke all public (20260721134152) → revoke all anon (20260721134152) → grant execute authenticated (20260721134152).
- Test references · `e2e-bootprobe/boot-request-order.spec.ts`, `src/supabase/hooks/humans/useHumansData.deferral.component.test.jsx`, `src/supabase/hooks/useHumans.component.test.jsx`, `supabase/tests/135_humans_directory_visibility.test.sql`.

### RPC0237

**`public.send_app_message(text,uuid)`** · `supabase/migrations/20261122170000_app_messaging.sql`

Store an in-app message and update the recipient's thread state. [Workflow](../workflows/messaging.md)

Reachable · native customer messaging. Staff overlay uses VITE_APP_INBOX_ENABLED, off by default. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_body text, p_human_id uuid optional`. Result · `table ( out_id uuid, out_conversation_id uuid, out_human_id uuid, out_sender text, out_body text, out_created_at timestamptz )`.

- Referenced by `ios/SmarterDog/MessengerClient.swift`, `src/supabase/appInbox.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `sendAppMessage` · no other non-test browser reference located.
- Direct SQL · from `public.humans` · insert into `public.app_conversations`, `public.app_messages`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `28000`, `42704`, `account_archived`, `empty_message`, `human_not_found`, `human_required`, `message_too_long`, `no_linked_human`, `not_authenticated`. Concurrency and retry evidence · `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261122170000) → grant execute authenticated (20261122170000).
- Test references · `src/supabase/appInbox.test.ts`, `supabase/tests/266_app_messaging.test.sql`.

### RPC0238

**`public.set_ai_whatsapp_enabled(bool)`** · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql`

Change the global WhatsApp automation switch. [Workflow](../workflows/messaging.md)

Reachable · any staff role passes the identity check. No owner requirement in the function. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_enabled boolean`. Result · `table ( enabled boolean, updated_at timestamptz, updated_by uuid )`.

- Referenced by `src/supabase/repositories/aiMessagingRepo.ts` · Wrapper candidates · `setAiWhatsAppEnabled` · `src/components/views/settings/AiWhatsAppSettings.jsx`.
- Direct SQL · from `public.ai_whatsapp_settings` · update `public.ai_whatsapp_settings`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `42501`, `P0001`, `ai_whatsapp_settings_missing`, `enabled_required`, `staff_only`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260727121000) → revoke all anon (20260727121000) → revoke all authenticated (20260727121000) → grant execute authenticated (20260727121000).
- Test references · `supabase/tests/132_ai_whatsapp_controls.test.sql`.

### RPC0239

**`public.set_booking_completed_at()`** · `supabase/migrations/20260627160000_booking_completion.sql`

Maintain the completion timestamp as appointment status changes. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0060](triggers.md#trigger0060) · [TRIGGER0061](triggers.md#trigger0061).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.completed_at`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260701213000).
- Test references · no direct test reference located.

### RPC0240

**`public.set_booking_creator()`** · `supabase/migrations/20260627150000_booking_creator.sql`

Record the booking creator. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0062](triggers.md#trigger0062).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.created_by_id`, `may set NEW.created_by_name`, `may set NEW.created_by_role`, `return new`.
- Calls · [RPC0227](database-5.md#rpc0227) `public.resolve_event_actor`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260701213000).
- Test references · no direct test reference located.

### RPC0241

**`public.set_booking_deposit_received_at()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Maintain the time at which deposit receipt was recorded. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0063](triggers.md#trigger0063).
- Direct SQL · from `public.booking_visits`. Other effects or returns · `may set NEW.deposit_received_at`, `return new`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260714120000) → revoke all public, anon, authenticated (20260726144002).
- Test references · no direct test reference located.

### RPC0242

**`public.set_booking_incident_waiver(uuid,int,bool,text,uuid)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Record the waiver decision for a booking incident. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_incident_id uuid, p_expected_incident_revision integer, p_waived boolean, p_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `setBookingIncidentWaiver` · no other non-test browser reference located.
- Direct SQL · from `public.booking_policy_incidents` · insert into `public.booking_policy_incident_audit` · update `public.booking_policy_incidents`, `public.booking_visits`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `P0001`, `policy_not_active`, `stale_review`. Concurrency and retry evidence · `for update`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/supabase/rpcBookingPolicyRevision.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0243

**`public.set_booking_lifecycle_timestamps()`** · `supabase/migrations/20260919120000_contract_booking_statuses.sql`

Maintain appointment lifecycle times on status transitions. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0064](triggers.md#trigger0064).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.checked_in_at`, `may set NEW.ready_at`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260702180000) → revoke execute public, anon, authenticated (20260919090000) → revoke execute public, anon, authenticated (20260919120000).
- Test references · no direct test reference located.

### RPC0244

**`public.set_booking_paid_at()`** · `supabase/migrations/20260704130000_payment_method_and_paid_at.sql`

Maintain payment method, amount and timestamp in step with payment status. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0065](triggers.md#trigger0065).
- Direct SQL · no named application table operation matched. Other effects or returns · `clears paid time, method and amount outside Paid in Full`, `may set NEW.paid_amount`, `may set NEW.paid_at`, `may set NEW.payment_method`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260704130000).
- Test references · no direct test reference located.

### RPC0245

**`public.set_booking_snapshots()`** · `supabase/migrations/20260525120000_fix_partial_owner_name_snapshot.sql`

Capture booking-time snapshots of linked information. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0046](triggers.md#trigger0046).
- Direct SQL · from `public.dogs` · join `public.humans`. Other effects or returns · `may set NEW.breed_snapshot`, `may set NEW.dog_name_snapshot`, `may set NEW.owner_name_snapshot`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615170000).
- Test references · no direct test reference located.

### RPC0246

**`public.set_customer_booking_intake_enabled(bool,text)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Change the customer intake control. [Workflow](../workflows/booking.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_owner`.
Inputs · `p_enabled boolean, p_reason text`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_policy_settings` · insert into `public.booking_policy_settings_audit` · update `public.booking_policy_settings`.
- Calls · [RPC0341](database-7.md#rpc0341) `smarter_dog_private.is_owner`.
- Failure indicators · `22023`, `42501`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001).
- Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/145_booking_policy_rules.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0247

**`public.set_customer_deposit_override(uuid,text,text,uuid)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Change the individual customer's deposit override. [Workflow](../workflows/money.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_human_id uuid, p_mode text, p_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `setCustomerDepositOverride` · no other non-test browser reference located.
- Direct SQL · insert into `public.booking_policy_audit`, `public.customer_booking_rule_overrides` · update `public.customer_booking_rule_overrides`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `policy_not_active`. Concurrency and retry evidence · `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0248

**`public.set_customer_dog_photo(uuid,text)`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

Set the linked customer's dog photo reference. [Workflow](../workflows/records.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_dog_id uuid, p_photo_path text`. Result · `table ( photo_path text, previous_photo_path text )`.

- Referenced by `ios/SmarterDog/DogPhotoClient.swift`, `src/supabase/hooks/useCustomerDogPhoto.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `setCustomerDogPhoto` · `src/supabase/hooks/useCustomerDogPhoto.ts`.
- Direct SQL · from `public.dogs`, `public.humans`, `storage.objects` · update `public.dogs`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `28000`, `42704`, `dog_not_found`, `invalid_photo_path`, `no_linked_human`, `not_authenticated`, `photo_not_uploaded`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261115120000) → revoke all anon (20261115120000) → revoke all authenticated (20261115120000) → grant execute authenticated (20261115120000).
- Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`, `supabase/tests/263_customer_dog_photos.test.sql`.

### RPC0249

**`public.settle_booking_refund_due(uuid,timestamptz,text,uuid,text)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Resolve an outstanding visit refund obligation. [Workflow](../workflows/money.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_refund_due_id uuid, p_actual_paid_at timestamptz, p_bank_reference text, p_idempotency_key uuid, p_reason text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `settleBookingRefundDue` · no other non-test browser reference located.
- Direct SQL · from `public.booking_financial_ledger` · insert into `public.booking_financial_ledger` · update `public.booking_visits`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `P0001`, `policy_not_active`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0250

**`public.settle_square_deposit_charge(uuid,text,text,int,text,text)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Reconcile Square payment evidence with the prepared deposit attempt. [Workflow](../workflows/money.md)

Gated · IOS_DEPOSITS_ENABLED defaults off for new charges. Existing attempts can still settle. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_payment_id uuid, p_square_payment_id text, p_square_status text, p_amount_pence integer, p_currency text, p_error text`. Result · `jsonb`.

- Referenced by `supabase/functions/square-deposit-charge/handler.ts`, `supabase/functions/square-deposit-webhook/handler.ts`.
- Direct SQL · from `public.bookings`, `public.deposit_payments` · update `public.bookings`, `public.deposit_payments`.
- Calls · [RPC0303](database-7.md#rpc0303) `smarter_dog_private.apply_square_deposit_outcome`.
- Failure indicators · `amount_mismatch`, `declined`, `not_found`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261212153400) → grant execute service_role (20261212153400).
- Test references · `supabase/functions/square-deposit-webhook/handler.test.ts`, `supabase/tests/266_square_deposit_payments.test.sql`.
