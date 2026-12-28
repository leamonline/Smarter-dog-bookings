# Database routines · 7

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0301

**`public.withdraw_customer_booking_visit(uuid,uuid,text)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Forward the authenticated customer's withdrawal with statement time to the internal dispatcher. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_idempotency_key uuid, p_reason text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `withdrawCustomerBookingVisit` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0370](database-8.md#rpc0370) `smarter_dog_private.withdraw_customer_visit_dispatch`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144004) → revoke all anon (20260726144004) → revoke all authenticated (20260726144004) → grant execute authenticated (20260726144004).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`.

### RPC0302

**`smarter_dog_private.advance_staff_booking_revision()`** · `supabase/migrations/20261128123000_staff_booking_revision.sql`

Advance the appointment revision used to protect staff moves. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0045](triggers.md#trigger0045).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.staff_revision`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261128123000).
- Test references · no direct test reference located.

### RPC0303

**`smarter_dog_private.apply_square_deposit_outcome(uuid,text,text,date,text,timestamptz)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Apply the deposit outcome where eligible. A returned outcome alone does not prove a row changed. Pending charges can defer forfeiture or refund. [Workflow](../workflows/money.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_id uuid, p_status text, p_cause text, p_date date, p_slot text, p_at timestamptz`. Result · `text`.

- Referenced by [RPC0005](database-1.md#rpc0005) · [RPC0250](database-5.md#rpc0250).
- Direct SQL · update `public.deposit_payments`. Other effects or returns · `return null`.
- Calls · [RPC0359](database-8.md#rpc0359) `smarter_dog_private.square_deposit_outcome`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261212153400).
- Test references · no direct test reference located.

### RPC0304

**`smarter_dog_private.assert_customer_range(text,date,date)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Enforce the bounded disclosure window for customer availability queries. [Workflow](../workflows/availability.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_label text, p_start date, p_end date`. Result · `void`.

- Referenced by [RPC0100](database-2.md#rpc0100) · [RPC0111](database-3.md#rpc0111) · [RPC0112](database-3.md#rpc0112).
- Direct SQL · from `public.booking_policy_settings`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime`.
- Failure indicators · `22023`, `P0001`, `booking_horizon_exceeded`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144001).
- Test references · no direct test reference located.

### RPC0305

**`smarter_dog_private.attach_carried_square_deposit(uuid)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Attach a pending or completed carry for the same dog in the same transaction. Return the payment identifier or null. [Workflow](../workflows/money.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_new_booking_id uuid`. Result · `uuid`.

- Referenced by [RPC0011](database-1.md#rpc0011).
- Direct SQL · from `public.bookings`, `public.deposit_payments` · join `public.bookings` · update `public.bookings`, `public.deposit_payments`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261212153400).
- Test references · `supabase/tests/266_square_deposit_payments.test.sql`.

### RPC0306

**`smarter_dog_private.audit_late_cancellation()`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

Audit changes to historical late-cancellation records. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0134](triggers.md#trigger0134).
- Direct SQL · insert into `smarter_dog_private.late_cancellation_history_audit`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated,service_role (20261001160000).
- Test references · no direct test reference located.

### RPC0307

**`smarter_dog_private.begin_visit_command_context(uuid)`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

Begin transaction-local context for a visit command. [Workflow](../workflows/booking.md)

Dormant · no continuing production caller located in the static trace. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `void`.

- Referenced by no indexed direct caller.
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144006).
- Test references · no direct test reference located.

### RPC0308

**`smarter_dog_private.blocked_receipt(text,uuid,timestamptz,text)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Build a blocked response with empty booking identifiers and any reason or context. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_reason text, p_visit_id uuid optional, p_deadline timestamptz optional, p_staff_alert_key text optional`. Result · `jsonb`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0030](database-1.md#rpc0030) · [RPC0072](database-2.md#rpc0072) · [RPC0074](database-2.md#rpc0074) · [RPC0161](database-4.md#rpc0161) · [RPC0189](database-4.md#rpc0189) · [RPC0203](database-5.md#rpc0203) · [RPC0205](database-5.md#rpc0205) · [RPC0208](database-5.md#rpc0208) · [RPC0218](database-5.md#rpc0218) · [RPC0228](database-5.md#rpc0228) · [RPC0242](database-5.md#rpc0242) · [RPC0247](database-5.md#rpc0247) · [RPC0249](database-5.md#rpc0249) · [RPC0291](database-6.md#rpc0291) · [RPC0300](database-6.md#rpc0300) · [RPC0312](database-7.md#rpc0312) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `src/security/bookingPolicyInactiveIsolation.test.ts`.

### RPC0309

**`smarter_dog_private.booking_guide_price_pence(text,text)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Calculate the indicative service price in pence. [Workflow](../workflows/money.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_service text, p_size text`. Result · `integer`.

- Referenced by `public.booking_visit_bill_summary`.
- Direct SQL · from `public.salon_config`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144002).
- Test references · `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.

### RPC0310

**`smarter_dog_private.booking_policy_due_at_or_before(timestamptz,timestamptz)`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

Check whether the policy is due by the specified instant. [Workflow](../workflows/booking.md)

Partial · internal dependency. Reachability depends on the calling branch. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_due_at timestamptz, p_at timestamptz`. Result · `boolean`.

- Referenced by [RPC0153](database-4.md#rpc0153).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144013).
- Test references · `src/security/bookingPolicyProjectionsMigration.test.ts`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.

### RPC0311

**`smarter_dog_private.cancel_booking_impl(uuid,text,bool)`** · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql`

Lock the dated group before cancellation or replacement. Recheck identity, target and trimmed reason against the latest cancellation evidence after taking locks. [Workflow](../workflows/changes.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_booking_id uuid, p_reason text, p_enforce_notice boolean`. Result · `table ( target_booking_id uuid, booking_group_id uuid, cancelled_booking_ids uuid[], cancelled_count integer, cancelled_at timestamptz )`.

- Referenced by [RPC0028](database-1.md#rpc0028) · [RPC0222](database-5.md#rpc0222).
- Direct SQL · from `public.booking_events`, `public.booking_policy_settings`, `public.bookings`, `public.dogs`, `public.humans`, `public.salon_config`, `smarter_dog_private.customer_cancellation_receipts` · insert into `smarter_dog_private.customer_cancellation_receipts` · join `public.bookings`, `public.dogs` · update `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `28000`, `SDC01`, `SDC02`, `SDC03`, `SDR05`, `appointment_already_started`, `booking_not_cancellable`, `booking_policy_settings_missing`, `cancellation_deadline_passed`, `cancellation_reason_must_be_1_to_500_characters`, `no_linked_human`, `not_authenticated`, `online_cancellation_disabled`, `online_rescheduling_disabled`, `salon_config_not_singleton`. Concurrency and retry evidence · `for update`, `is not distinct from`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261001160000) → revoke all public, anon, authenticated, service_role (20261110140000) → revoke all public, anon, authenticated, service_role (20261124200000) → revoke all public, anon, authenticated, service_role (20261129120000).
- Test references · `src/security/atomicRescheduleMigration.test.ts`, `src/security/iosBookingCancel.test.ts`, `supabase/tests/221_change_deadline_preview.test.sql`, `supabase/tests/235_late_cancellation_history.test.sql`.

### RPC0312

**`smarter_dog_private.cancel_customer_visit_dispatch(uuid,uuid,uuid,text,text,timestamptz,text)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Dispatch the customer cancellation using the customer-scoped receipt. [Workflow](../workflows/changes.md)

Gated · previous_day_1500_v1 effective_at initially unset in booking_policy_versions. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_visit_id uuid, p_review_id uuid, p_idempotency_key uuid, p_reason text, p_paid_deposit_outcome text, p_at timestamptz, p_runtime_override text optional`. Result · `jsonb`.

- Referenced by [RPC0029](database-1.md#rpc0029).
- Direct SQL · from `public.booking_policy_settings`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings`, `smarter_dog_private.booking_change_reviews` · insert into `public.booking_financial_ledger`, `public.booking_policy_audit` · update `public.booking_visits`, `public.bookings`, `smarter_dog_private.booking_change_reviews`.
- Calls · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at` · [RPC0212](database-5.md#rpc0212) `public.refund_due_at_verified` · [RPC0287](database-6.md#rpc0287) `public.visit_actionability` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0319](database-7.md#rpc0319) `smarter_dog_private.close_open_change_requests` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0367](database-8.md#rpc0367) `smarter_dog_private.visit_fingerprint` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `22023`, `financial_review_required`, `no_customer_record`, `not_found`, `policy_not_active`, `review_required`. Concurrency and retry evidence · `for share`, `for update`, `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144004).
- Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`.

### RPC0313

**`smarter_dog_private.cancel_staff_visit_dispatch(uuid,int,uuid,text,text,text,bool,text,timestamptz,text,uuid,timestamptz)`** · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql`

Dispatch a staff visit cancellation. The replay comparison does not cover every incident field. [Workflow](../workflows/changes.md)

Gated · previous_day_1500_v1 effective_at initially unset in booking_policy_versions. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_revision integer, p_idempotency_key uuid, p_reason text, p_paid_deposit_outcome text, p_prepayment_handling text, p_record_incident boolean, p_incident_kind text, p_at timestamptz, p_runtime_override text optional, p_prepayment_target_visit_id uuid optional, p_prepayment_refund_due_at timestamptz optional`. Result · `jsonb`.

- Referenced by [RPC0031](database-1.md#rpc0031).
- Direct SQL · from `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings` · insert into `public.booking_financial_ledger`, `public.booking_policy_audit`, `public.booking_service_prepayment_reconciliations` · update `public.booking_service_prepayment_reconciliations`, `public.booking_visits`, `public.bookings`.
- Calls · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at` · [RPC0203](database-5.md#rpc0203) `public.record_booking_incident` · [RPC0212](database-5.md#rpc0212) `public.refund_due_at_verified` · [RPC0319](database-7.md#rpc0319) `smarter_dog_private.close_open_change_requests` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0362](database-8.md#rpc0362) `smarter_dog_private.staff_visit_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `invalid_paid_deposit_outcome`, `not_found`, `prepayment_handling_required`, `prepayment_refund_date_in_past`, `prepayment_refund_date_required`, `prepayment_transfer_target_invalid`, `stale_review`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_expected_revision`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144008) → revoke all public, anon, authenticated, service_role (20260726144009).
- Test references · `src/security/bookingVisitRowRevisionMigration.test.ts`, `supabase/tests/170_staff_visit_write_commands.test.sql`.

### RPC0314

**`smarter_dog_private.cancellation_notice_hours()`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

Resolve the cancellation notice interval. [Workflow](../workflows/changes.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `numeric`.

- Referenced by [RPC0062](database-2.md#rpc0062) · [RPC0353](database-8.md#rpc0353).
- Direct SQL · from `public.salon_config`.
- Calls · no further repository routine identified.
- Failure indicators · `cancellation_settings_ambiguous`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated,service_role (20261001160000).
- Test references · no direct test reference located.

### RPC0315

**`smarter_dog_private.check_cancellation_claim()`** · `supabase/migrations/20261213120000_cancellation_retry_claims.sql`

Check the claim protecting a cancellation notification attempt. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0100](triggers.md#trigger0100).
- Direct SQL · from `public.bookings`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `23514`. Concurrency and retry evidence · `for share`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261213120000).
- Test references · no direct test reference located.

### RPC0316

**`smarter_dog_private.check_waitlist_join()`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

Serialise joins for a human and date. A non-empty service map brings additional date, closure, reservation and dog checks. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0109](triggers.md#trigger0109).
- Direct SQL · from `public.booking_policy_settings`, `public.day_settings`, `public.dogs`, `public.emergency_closure_reservations`, `public.humans`, `public.waitlist_entries`. Other effects or returns · `may set NEW.created_at`, `may set NEW.joined_capacity`, `may set NEW.offer_delivery`, `may set NEW.offered_slots`, `may set NEW.offered_until`, `return new`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0369](database-8.md#rpc0369) `smarter_dog_private.waitlist_capacity`.
- Failure indicators · `check_violation`, `insufficient_privilege`, `unique_violation`. Concurrency and retry evidence · `pg_advisory_xact_lock`, `unique_violation`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261216100000).
- Test references · no direct test reference located.

### RPC0317

**`smarter_dog_private.classify_same_day_customer_cancellation()`** · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql`

Classify a same-day customer cancellation as a no-show. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0033](triggers.md#trigger0033).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.status`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261124200000).
- Test references · `supabase/tests/267_same_day_cancellation_is_no_show.test.sql`.

### RPC0318

**`smarter_dog_private.clear_cancellation_cause()`** · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql`

Clear a cancellation cause that no longer applies. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0038](triggers.md#trigger0038).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.cancellation_cause`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated,service_role (20261001160000) → revoke all public,anon,authenticated,service_role (20261124200000).
- Test references · no direct test reference located.

### RPC0319

**`smarter_dog_private.close_open_change_requests(uuid,uuid)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Close outstanding change requests when their underlying visit changes. [Workflow](../workflows/changes.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_except_request_id uuid optional`. Result · `void`.

- Referenced by [RPC0074](database-2.md#rpc0074) · [RPC0208](database-5.md#rpc0208) · [RPC0312](database-7.md#rpc0312) · [RPC0313](database-7.md#rpc0313) · [RPC0358](database-8.md#rpc0358) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · update `public.booking_change_destination_reservations`, `public.booking_change_requests`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · no direct test reference located.

### RPC0320

**`smarter_dog_private.confirm_booking_visit_core(uuid,text,timestamptz,text,text,uuid,uuid[])`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Confirm a visit, replay prior confirmation or return a review requirement for a started visit outside the retrospective branch. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_visit_id uuid, p_branch text, p_at timestamptz, p_actor_scope text, p_reason text optional, p_attendance_evidence_id uuid optional, p_service_evidence_ids uuid[] optional`. Result · `jsonb`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0208](database-5.md#rpc0208) · [RPC0291](database-6.md#rpc0291).
- Direct SQL · from `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings` · insert into `public.booking_policy_audit` · update `public.booking_visits`.
- Calls · [RPC0037](database-1.md#rpc0037) `public.change_deadline_for` · [RPC0185](database-4.md#rpc0185) `public.policy_for_confirmation` · [RPC0289](database-6.md#rpc0289) `public.visit_start_at`.
- Failure indicators · `22023`, `P0001`, `staff_review_required`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144004).
- Test references · `supabase/tests/155_customer_visit_commands.test.sql`.

### RPC0321

**`smarter_dog_private.create_staff_visit_dispatch(jsonb,date,uuid,uuid,text,timestamptz,text,text)`** · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql`

Dispatch a staff visit creation under the applicable policy. [Workflow](../workflows/booking.md)

Gated · previous_day_1500_v1 effective_at initially unset in booking_policy_versions. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_bookings jsonb, p_booking_date date, p_human_id uuid, p_idempotency_key uuid, p_source text, p_at timestamptz, p_runtime_override text optional, p_terms_notice_method text optional`. Result · `jsonb`.

- Referenced by [RPC0058](database-2.md#rpc0058).
- Direct SQL · insert into `public.booking_policy_audit`.
- Calls · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at` · [RPC0322](database-7.md#rpc0322) `smarter_dog_private.create_staff_visit_v1` · [RPC0340](database-7.md#rpc0340) `smarter_dog_private.insert_staff_visit_rows` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0362](database-8.md#rpc0362) `smarter_dog_private.staff_visit_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `P0002`. Concurrency and retry evidence · `p_idempotency_key`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144009).
- Test references · `supabase/tests/170_staff_visit_write_commands.test.sql`.

### RPC0322

**`smarter_dog_private.create_staff_visit_v1(uuid,date,timestamptz,text,text)`** · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql`

Create the staff visit under the newer policy rules. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_human_id uuid, p_date date, p_at timestamptz, p_source text, p_notice_method text optional`. Result · `uuid`.

- Referenced by [RPC0321](database-7.md#rpc0321).
- Direct SQL · from `public.booking_policy_settings` · insert into `public.booking_lineages`, `public.booking_visit_deposits`, `public.booking_visits`.
- Calls · [RPC0037](database-1.md#rpc0037) `public.change_deadline_for` · [RPC0185](database-4.md#rpc0185) `public.policy_for_confirmation`.
- Failure indicators · `P0002`, `policy_setup_incomplete`, `terms_notice_required`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144009).
- Test references · no direct test reference located.

### RPC0323

**`smarter_dog_private.customer_change_review_reason(text)`** · `supabase/migrations/20260726144011_customer_visit_projection.sql`

Determine the reason a requested change needs review. [Workflow](../workflows/changes.md)

Partial · internal dependency. Reachability depends on the calling branch. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_reason text`. Result · `text`.

- Referenced by [RPC0149](database-3.md#rpc0149).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144011).
- Test references · no direct test reference located.

### RPC0324

**`smarter_dog_private.customer_quality_note(text)`** · `supabase/migrations/20260726144011_customer_visit_projection.sql`

Derive the customer data quality note. [Workflow](../workflows/customers.md)

Partial · internal dependency. Reachability depends on the calling branch. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_quality text`. Result · `text`.

- Referenced by [RPC0149](database-3.md#rpc0149).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144011).
- Test references · no direct test reference located.

### RPC0325

**`smarter_dog_private.destination_hash(date,jsonb)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Compare a proposed destination with the stored change evidence. [Workflow](../workflows/changes.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_date date, p_slot_assignments jsonb`. Result · `text`.

- Referenced by [RPC0219](database-5.md#rpc0219) · [RPC0352](database-8.md#rpc0352).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · no direct test reference located.

### RPC0326

**`smarter_dog_private.emergency_closure_diary_fingerprint(date,date[])`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Fingerprint the diary used by the closure preview so activation can detect drift. [Workflow](../workflows/exceptions.md)

Gated · emergency feature switches default off for the initiating browser and delivery routes. See the linked emergency workflow. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_closure_date date, p_replacement_dates date[] optional`. Result · `text`.

- Referenced by [RPC0001](database-1.md#rpc0001) · [RPC0190](database-4.md#rpc0190).
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.emergency_closure_reservations`, `public.salon_holidays`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215100000).
- Test references · no direct test reference located.

### RPC0327

**`smarter_dog_private.emergency_rebooking_followup_todo(public.emergency_closure_visits,date,text)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Create follow-up work for an emergency rebooking. [Workflow](../workflows/exceptions.md)

Gated · emergency feature switches default off for the initiating browser and delivery routes. See the linked emergency workflow. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit public.emergency_closure_visits, p_closure_date date, p_text text`. Result · `uuid`.

- Referenced by [RPC0087](database-2.md#rpc0087) · [RPC0258](database-6.md#rpc0258).
- Direct SQL · from `public.salon_todos` · insert into `public.salon_todos` · update `public.salon_todos`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000).
- Test references · no direct test reference located.

### RPC0328

**`smarter_dog_private.emergency_rebooking_maybe_auto_release(uuid,text,uuid)`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Release replacement capacity once the closure meets its release conditions. [Workflow](../workflows/exceptions.md)

Gated · emergency feature switches default off for the initiating browser and delivery routes. See the linked emergency workflow. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_closure_id uuid, p_trigger text, p_actor_id uuid optional`. Result · `boolean`.

- Referenced by [RPC0001](database-1.md#rpc0001) · [RPC0087](database-2.md#rpc0087) · [RPC0257](database-6.md#rpc0257) · [RPC0264](database-6.md#rpc0264).
- Direct SQL · from `public.bookings`, `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures` · insert into `public.emergency_closure_events` · update `public.day_settings`, `public.emergency_closure_reservations`, `public.emergency_closures`, `smarter_dog_private.emergency_rebooking_invitations`, `smarter_dog_private.emergency_rebooking_notifications`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · `22023`, `invalid_auto_release_trigger`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215100000).
- Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`.

### RPC0329

**`smarter_dog_private.enforce_emergency_reservation()`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Guard reserved replacement capacity from unrelated appointment writes. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0032](triggers.md#trigger0032).
- Direct SQL · from `public.emergency_closure_reservations`, `smarter_dog_private.emergency_rebooking_claims`. Other effects or returns · `return new`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `P0001`, `calendar_closed`. Concurrency and retry evidence · `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000).
- Test references · no direct test reference located.

### RPC0330

**`smarter_dog_private.finish_waitlist_offer()`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

Finish a waitlist offer against its current state. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0040](triggers.md#trigger0040).
- Direct SQL · delete from `public.waitlist_entries` · from `public.bookings`. Other effects or returns · `return new`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated (20261216100000).
- Test references · no direct test reference located.

### RPC0331

**`smarter_dog_private.guard_active_booking_on_closed_day()`** · `supabase/migrations/20260927204500_closed_day_guard_no_show_revival.sql`

Prevent active bookings on a closed day. The guard excludes Cancelled and Completed but includes No-show. [Workflow](../workflows/availability.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0070](triggers.md#trigger0070).
- Direct SQL · from `public.day_settings`, `public.salon_todos`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `SCL03`, `active_booking_requires_open_day_or_closure_task`. Concurrency and retry evidence · `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260728214151) → revoke all public, anon, authenticated, service_role (20260927204500).
- Test references · no direct test reference located.

### RPC0332

**`smarter_dog_private.guard_change_request_emergency_reserved()`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Protect replacement capacity against competing change requests. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0006](triggers.md#trigger0006).
- Direct SQL · from `public.emergency_closure_reservations`. Other effects or returns · `return new`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `P0001`, `calendar_closed`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000).
- Test references · no direct test reference located.

### RPC0333

**`smarter_dog_private.guard_closure_rearrangement_task()`** · `supabase/migrations/20260728214151_closure_integrity.sql`

Protect the relationship between diary closures and rearrangement work. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `current_setting`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0104](triggers.md#trigger0104).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`, `return old`.
- Calls · no further repository routine identified.
- Failure indicators · `SCL02`, `closure_task_identity_is_immutable`, `closure_task_requires_guarded_command`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260728214151).
- Test references · no direct test reference located.

### RPC0334

**`smarter_dog_private.guard_day_closure_has_tasks()`** · `supabase/migrations/20260728214151_closure_integrity.sql`

Require rearrangement work for the affected bookings before closure. No-show still counts for this guard. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0080](triggers.md#trigger0080).
- Direct SQL · from `public.bookings`, `public.salon_todos`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `SCL03`, `closure_requires_linked_rearrangement_tasks`. Concurrency and retry evidence · `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260728214151).
- Test references · no direct test reference located.

### RPC0335

**`smarter_dog_private.guard_holiday_diary()`** · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql`

Enforce holiday diary restrictions at the write boundary. [Workflow](../workflows/availability.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0078](triggers.md#trigger0078).
- Direct SQL · from `public.salon_holidays`. Other effects or returns · `return new`, `return old`.
- Calls · [RPC0338](database-7.md#rpc0338) `smarter_dog_private.holiday_day_is_open`.
- Failure indicators · `23514`, `40001`, `holiday_dates_managed_in_settings`, `holiday_diary_busy_retry`. Concurrency and retry evidence · `pg_try_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated,service_role (20260905141035) → revoke all public,anon,authenticated,service_role (20260906080000).
- Test references · no direct test reference located.

### RPC0336

**`smarter_dog_private.guard_oauth_write()`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `auth.jwt`, `current_setting`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0001](triggers.md#trigger0001) · [TRIGGER0003](triggers.md#trigger0003) · [TRIGGER0035](triggers.md#trigger0035) · [TRIGGER0073](triggers.md#trigger0073) · [TRIGGER0076](triggers.md#trigger0076) · [TRIGGER0082](triggers.md#trigger0082) · [TRIGGER0084](triggers.md#trigger0084) · [TRIGGER0091](triggers.md#trigger0091) · [TRIGGER0108](triggers.md#trigger0108).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`, `return old`.
- Calls · no further repository routine identified.
- Failure indicators · `42501`, `oauth_direct_write_denied`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261222180000).
- Test references · no direct test reference located.

### RPC0337

**`smarter_dog_private.has_active_mcp_grant(text)`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Check user, client, live grant, approval and required permission. A staff profile disqualifies the caller. [Workflow](../workflows/records.md)

Reachable · checks OAuth context at the database boundary. MCP tool access separately requires enabled server flags. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_min_level text optional`. Result · `boolean`.

- Referenced by [RPC0164](database-4.md#rpc0164) · [RPC0167](database-4.md#rpc0167) · [RPC0168](database-4.md#rpc0168).
- Direct SQL · from `public.staff_profiles`, `smarter_dog_private.mcp_customer_grants` · join `public.humans`.
- Calls · [RPC0343](database-7.md#rpc0343) `smarter_dog_private.jwt_oauth_client_id`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261222180000).
- Test references · no direct test reference located.

### RPC0338

**`smarter_dog_private.holiday_day_is_open(date,bool)`** · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql`

Resolve opening status for the holiday diary check. [Workflow](../workflows/availability.md)

Gated · emergency feature switches default off for the initiating browser and delivery routes. See the linked emergency workflow. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_date date, p_is_open boolean`. Result · `boolean`.

- Referenced by [RPC0001](database-1.md#rpc0001) · [RPC0086](database-2.md#rpc0086) · [RPC0087](database-2.md#rpc0087) · [RPC0114](database-3.md#rpc0114) · [RPC0190](database-4.md#rpc0190) · [RPC0234](database-5.md#rpc0234) · [RPC0335](database-7.md#rpc0335).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260906080000).
- Test references · `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.

### RPC0339

**`smarter_dog_private.in_visit_command_context(uuid)`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

Test for the transaction-local visit command context. [Workflow](../workflows/booking.md)

Dormant · no continuing production caller located in the static trace. SQL security **invoker**. Direct identity checks or context reads · `current_setting`, `current_user`, `session_user`.
Inputs · `p_visit_id uuid`. Result · `boolean`.

- Referenced by no indexed direct caller.
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144006).
- Test references · no direct test reference located.

### RPC0340

**`smarter_dog_private.insert_staff_visit_rows(uuid,date,jsonb)`** · `supabase/migrations/20260726144007_staff_visit_write_commands.sql`

Insert the underlying staff visit rows. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_booking_date date, p_bookings jsonb`. Result · `uuid[]`.

- Referenced by [RPC0321](database-7.md#rpc0321).
- Direct SQL · from `public.dogs` · insert into `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `42704`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144007).
- Test references · no direct test reference located.

### RPC0341

**`smarter_dog_private.is_owner()`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

Resolve owner authority for the internal check. [Workflow](../workflows/records.md)

Partial · the linked administrative or backfill routine has no confirmed regular caller. Operator use is not determined. SQL security **definer**. Direct identity checks or context reads · `auth.jwt`, `auth.uid`.
Inputs · `no declared arguments`. Result · `boolean`.

- Referenced by [RPC0095](database-2.md#rpc0095) · [RPC0246](database-5.md#rpc0246) · [RPC0280](database-6.md#rpc0280).
- Direct SQL · from `public.staff_profiles`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144001).
- Test references · `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0342

**`smarter_dog_private.is_valid_booking_terms_url(text)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Validate the proposed booking terms address. [Workflow](../workflows/booking.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_url text`. Result · `boolean`.

- Referenced by [RPC0347](database-7.md#rpc0347) · `public.booking_policy_settings` · `public.booking_terms_publication_versions`.
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144001).
- Test references · `supabase/tests/145_booking_policy_rules.test.sql`.

### RPC0343

**`smarter_dog_private.jwt_oauth_client_id()`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Read the OAuth client identifier from the current session claims. [Workflow](../workflows/records.md)

Reachable · checks OAuth context at the database boundary. MCP tool access separately requires enabled server flags. SQL security **invoker**. Direct identity checks or context reads · `auth.jwt`.
Inputs · `no declared arguments`. Result · `text`.

- Referenced by [RPC0164](database-4.md#rpc0164) · [RPC0165](database-4.md#rpc0165) · [RPC0167](database-4.md#rpc0167) · [RPC0168](database-4.md#rpc0168) · [RPC0169](database-4.md#rpc0169) · [RPC0170](database-4.md#rpc0170) · [RPC0337](database-7.md#rpc0337).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261222180000).
- Test references · no direct test reference located.

### RPC0344

**`smarter_dog_private.merge_has_blocking_visit_children(uuid)`** · `supabase/migrations/20261210020000_merge_humans_visit_child_preflight.sql`

Detect visit children that prevent the requested human merge. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_loser uuid`. Result · `boolean`.

- Referenced by [RPC0171](database-4.md#rpc0171).
- Direct SQL · from `public.booking_visits` · join `public.booking_visits`.
- Calls · no further repository routine identified.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · `for update`, `nowait`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261210020000).
- Test references · no direct test reference located.

### RPC0345

**`smarter_dog_private.move_staff_booking_with_notification(uuid,uuid,int,date,text,bool)`** · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql`

Apply the move and queue notices. A matching replay needs an unchanged revision. Stale attempts raise 40001. [Workflow](../workflows/changes.md)

Gated · staff notice intents require VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED, off by default. The delivery route is initially unset. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_operation_id uuid, p_booking_id uuid, p_expected_revision integer, p_date date, p_slot text, p_capacity_override boolean optional`. Result · `integer`.

- Referenced by [RPC0262](database-6.md#rpc0262).
- Direct SQL · from `public.bookings`, `public.dogs`, `smarter_dog_private.staff_reschedule_operations` · insert into `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations` · update `public.bookings`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `40001`, `42501`, `P0002`, `booking_not_found`, `booking_not_movable`, `invalid_staff_reschedule`, `staff_required`, `staff_reschedule_key_reused`, `staff_reschedule_stale`. Concurrency and retry evidence · `for update`, `is not distinct from`, `p_expected_revision`, `p_operation_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211095900).
- Test references · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`.

### RPC0346

**`smarter_dog_private.no_show_count(uuid)`** · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql`

Count the customer's qualifying no-show history. [Workflow](../workflows/changes.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_human_id uuid`. Result · `integer`.

- Referenced by [RPC0098](database-2.md#rpc0098) · [RPC0256](database-6.md#rpc0256).
- Direct SQL · from `public.bookings`, `smarter_dog_private.policy_milestones` · join `public.dogs`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261124200000) → revoke all public, anon, authenticated, service_role (20261130210000).
- Test references · `supabase/tests/272_no_show_window_through_london_today.test.sql`.

### RPC0347

**`smarter_dog_private.normalise_booking_terms_url(text)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Normalise the booking terms address. [Workflow](../workflows/booking.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_url text`. Result · `text`.

- Referenced by [RPC0280](database-6.md#rpc0280).
- Direct SQL · no named application table operation matched. Other effects or returns · `return null`.
- Calls · [RPC0342](database-7.md#rpc0342) `smarter_dog_private.is_valid_booking_terms_url`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144001).
- Test references · `supabase/tests/145_booking_policy_rules.test.sql`.

### RPC0348

**`smarter_dog_private.owned_human_id()`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Resolve a single human from the current user ID. This lookup alone does not check approval or archive state. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `uuid`.

- Referenced by [RPC0030](database-1.md#rpc0030) · [RPC0158](database-4.md#rpc0158) · [RPC0159](database-4.md#rpc0159) · [RPC0189](database-4.md#rpc0189) · [RPC0218](database-5.md#rpc0218) · [RPC0300](database-6.md#rpc0300) · [RPC0312](database-7.md#rpc0312) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · from `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `src/security/telemetryRpcHardening.test.ts`, `supabase/tests/286_telemetry_rpc_hardening.test.sql`.

### RPC0349

**`smarter_dog_private.payload_fingerprint(jsonb)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Fingerprint the ordered request payload for later comparison. [Workflow](../workflows/booking.md)

Dormant · no continuing production caller located in the static trace. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_bookings jsonb`. Result · `text`.

- Referenced by no indexed direct caller.
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · no direct test reference located.

### RPC0350

**`smarter_dog_private.protect_waitlist_offer()`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

Protect capacity held by a waitlist offer. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0069](triggers.md#trigger0069).
- Direct SQL · from `public.bookings`, `public.salon_config`, `public.waitlist_entries`. Other effects or returns · `return new`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · `P0001`, `slot_full`. Concurrency and retry evidence · `is not distinct from`, `pg_advisory_xact_lock_shared`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated (20261216100000).
- Test references · no direct test reference located.
