# Database routines · 8

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0351

**`smarter_dog_private.queue_staff_reschedule(uuid,public.bookings[],public.bookings[])`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

Queue the recipient intents for a staff reschedule. [Workflow](../workflows/changes.md)

Gated · staff notice intents require VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED, off by default. The delivery route is initially unset. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_operation_id uuid, p_before public.bookings[], p_after public.bookings[]`. Result · `void`.

- Referenced by [RPC0262](database-6.md#rpc0262).
- Direct SQL · insert into `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations` · join `public.dogs`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `p_operation_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211102200).
- Test references · no direct test reference located.

### RPC0352

**`smarter_dog_private.record_late_booking_change_core(uuid,text,text,timestamptz,text,text,date,jsonb,uuid)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Open a late change request or return its prior request identifier, status and replay outcome. [Workflow](../workflows/changes.md)

Dormant · no continuing production caller located in the static trace. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_visit_id uuid, p_kind text, p_channel text, p_requested_at timestamptz, p_provider_message_id text, p_customer_message text, p_requested_booking_date date, p_slot_assignments jsonb, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_change_requests`, `public.booking_visits` · insert into `public.booking_change_requests`, `public.booking_policy_audit` · update `public.booking_visits`.
- Calls · [RPC0325](database-7.md#rpc0325) `smarter_dog_private.destination_hash`.
- Failure indicators · `22023`, `P0001`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144004).
- Test references · `supabase/tests/155_customer_visit_commands.test.sql`.

### RPC0353

**`smarter_dog_private.record_late_cancellation()`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

Historical late-cancellation recorder. Same-day classification replaced the triggering event. [Workflow](../workflows/changes.md)

Retired · trigger removed, routine retained. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.bookings`, `public.dogs` · insert into `smarter_dog_private.late_cancellation_history` · update `smarter_dog_private.late_cancellation_history`. Other effects or returns · `return new`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0314](database-7.md#rpc0314) `smarter_dog_private.cancellation_notice_hours`.
- Failure indicators · `22023`, `SDC03`, `appointment_already_started`, `customer_cancellation_owner_required`, `customer_cancellation_reason_required`. Concurrency and retry evidence · `is not distinct from`, `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated,service_role (20261001160000).
- Test references · no direct test reference located.

### RPC0354

**`smarter_dog_private.record_staff_reschedule_attempt_event()`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

Append evidence about a staff reschedule delivery attempt. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0135](triggers.md#trigger0135).
- Direct SQL · insert into `smarter_dog_private.staff_reschedule_attempt_events`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211102200).
- Test references · no direct test reference located.

### RPC0355

**`smarter_dog_private.repair_legacy_active_closure_tasks()`** · `supabase/migrations/20260729062815_closure_legacy_active_task_repair.sql`

Repair older active closure tasks during migration and return the count. [Workflow](../workflows/exceptions.md)

Dormant · no ongoing caller after migration. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `integer`.

- Referenced by one-off invocation in `supabase/migrations/20260729062815_closure_legacy_active_task_repair.sql`.
- Direct SQL · delete from `public.salon_todos` · from `public.bookings`, `public.salon_todos` · insert into `public.salon_todos` · join `public.day_settings`, `public.dogs`, `public.humans`, `public.salon_todos`.
- Calls · no further repository routine identified.
- Failure indicators · `legacy_closure_task_repair_incomplete`. Concurrency and retry evidence · `on conflict`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260729062815).
- Test references · `supabase/tests/178_closure_legacy_task_repair.test.sql`.

### RPC0356

**`smarter_dog_private.replay_receipt(text,uuid,text)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Read a command receipt. Missing key raises 22023, no row returns null, a mismatched hash raises P0001 and a match returns the stored response. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_scope text, p_key uuid, p_request_hash text`. Result · `jsonb`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0030](database-1.md#rpc0030) · [RPC0072](database-2.md#rpc0072) · [RPC0074](database-2.md#rpc0074) · [RPC0203](database-5.md#rpc0203) · [RPC0205](database-5.md#rpc0205) · [RPC0208](database-5.md#rpc0208) · [RPC0218](database-5.md#rpc0218) · [RPC0228](database-5.md#rpc0228) · [RPC0242](database-5.md#rpc0242) · [RPC0247](database-5.md#rpc0247) · [RPC0249](database-5.md#rpc0249) · [RPC0291](database-6.md#rpc0291) · [RPC0300](database-6.md#rpc0300) · [RPC0312](database-7.md#rpc0312) · [RPC0313](database-7.md#rpc0313) · [RPC0321](database-7.md#rpc0321) · [RPC0358](database-8.md#rpc0358) · [RPC0366](database-8.md#rpc0366) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · from `smarter_dog_private.booking_command_receipts`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `P0001`. Concurrency and retry evidence · `idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · `src/security/bookingVisitRowRevisionMigration.test.ts`.

### RPC0357

**`smarter_dog_private.require_staff()`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Require staff authority before executing an internal operation. [Workflow](../workflows/records.md)

Partial · internal dependency. Reachability depends on the calling branch. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `void`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0072](database-2.md#rpc0072) · [RPC0073](database-2.md#rpc0073) · [RPC0074](database-2.md#rpc0074) · [RPC0153](database-4.md#rpc0153) · [RPC0154](database-4.md#rpc0154) · [RPC0161](database-4.md#rpc0161) · [RPC0203](database-5.md#rpc0203) · [RPC0205](database-5.md#rpc0205) · [RPC0208](database-5.md#rpc0208) · [RPC0228](database-5.md#rpc0228) · [RPC0242](database-5.md#rpc0242) · [RPC0247](database-5.md#rpc0247) · [RPC0249](database-5.md#rpc0249) · [RPC0291](database-6.md#rpc0291) · [RPC0313](database-7.md#rpc0313) · [RPC0321](database-7.md#rpc0321) · [RPC0358](database-8.md#rpc0358) · [RPC0366](database-8.md#rpc0366).
- Direct SQL · no named application table operation matched.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyProjectionsMigration.test.ts`, `src/security/customerOverrideRescheduleMigration.test.ts`.

### RPC0358

**`smarter_dog_private.reschedule_staff_visit_dispatch(uuid,int,date,jsonb,uuid,text,timestamptz,text)`** · `supabase/migrations/20260726144007_staff_visit_write_commands.sql`

Dispatch the staff move under the applicable visit policy. [Workflow](../workflows/changes.md)

Gated · previous_day_1500_v1 effective_at initially unset in booking_policy_versions. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_revision integer, p_booking_date date, p_slot_assignments jsonb, p_idempotency_key uuid, p_reason text, p_at timestamptz, p_runtime_override text optional`. Result · `jsonb`.

- Referenced by [RPC0223](database-5.md#rpc0223).
- Direct SQL · from `public.booking_deposit_transfer_reservations`, `public.booking_financial_ledger`, `public.booking_policy_settings`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings` · insert into `public.booking_deposit_transfer_reservations`, `public.booking_financial_ledger`, `public.booking_policy_audit`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings` · join `public.bookings` · update `public.booking_visits`, `public.bookings`.
- Calls · [RPC0003](database-1.md#rpc0003) `public.active_slots_for` · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at` · [RPC0037](database-1.md#rpc0037) `public.change_deadline_for` · [RPC0185](database-4.md#rpc0185) `public.policy_for_confirmation` · [RPC0319](database-7.md#rpc0319) `smarter_dog_private.close_open_change_requests` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0362](database-8.md#rpc0362) `smarter_dog_private.staff_visit_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `deposit_state_not_transferable`, `deposit_transfer_already_used`, `deposit_transfer_evidence_incomplete`, `invalid_slot_assignments`, `not_found`, `stale_review`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_expected_revision`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144007).
- Test references · `src/security/bookingVisitRowRevisionMigration.test.ts`, `src/security/staffVisitRescheduleMigration.test.ts`, `supabase/tests/170_staff_visit_write_commands.test.sql`.

### RPC0359

**`smarter_dog_private.square_deposit_outcome(text,text,date,text,timestamptz)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Map no-show to forfeiture, reschedule cancellation to pending carry and other cancellation to refund due. Otherwise return null. [Workflow](../workflows/money.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_status text, p_cause text, p_date date, p_slot text, p_at timestamptz`. Result · `text`.

- Referenced by [RPC0303](database-7.md#rpc0303).
- Direct SQL · no named application table operation matched. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261212153400).
- Test references · `supabase/tests/266_square_deposit_payments.test.sql`.

### RPC0360

**`smarter_dog_private.staff_reschedule_has_unresolved_predecessor(smarter_dog_private.staff_reschedule_operations,uuid)`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

Determine whether an earlier uncertain notice blocks a subsequent dispatch. [Workflow](../workflows/changes.md)

Gated · staff notice intents require VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED, off by default. The delivery route is initially unset. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_operation smarter_dog_private.staff_reschedule_operations, p_recipient_id uuid`. Result · `boolean`.

- Referenced by [RPC0261](database-6.md#rpc0261).
- Direct SQL · from `smarter_dog_private.staff_reschedule_intents` · join `smarter_dog_private.staff_reschedule_operations`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211102200).
- Test references · no direct test reference located.

### RPC0361

**`smarter_dog_private.staff_reschedule_sms_failure(smarter_dog_private.staff_reschedule_intents)`** · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql`

Classify the SMS failure for a staff move. [Workflow](../workflows/changes.md)

Gated · staff notice intents require VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED, off by default. The delivery route is initially unset. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `intent smarter_dog_private.staff_reschedule_intents`. Result · `text`.

- Referenced by [RPC0263](database-6.md#rpc0263).
- Direct SQL · from `public.humans`, `smarter_dog_private.staff_reschedule_attempt_events`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261213160000).
- Test references · no direct test reference located.

### RPC0362

**`smarter_dog_private.staff_visit_receipt(uuid,text,uuid,jsonb)`** · `supabase/migrations/20260726144007_staff_visit_write_commands.sql`

Construct the staff response with booking identifiers, revision and detail. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_outcome text, p_replacement_visit_id uuid optional, p_detail jsonb optional`. Result · `jsonb`.

- Referenced by [RPC0313](database-7.md#rpc0313) · [RPC0321](database-7.md#rpc0321) · [RPC0358](database-8.md#rpc0358) · [RPC0366](database-8.md#rpc0366).
- Direct SQL · from `public.booking_visits`, `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144007).
- Test references · `src/security/staffVisitRescheduleMigration.test.ts`.

### RPC0363

**`smarter_dog_private.stamp_cancellation_event()`** · `supabase/migrations/20261213120000_cancellation_retry_claims.sql`

Stamp the cancellation event used to distinguish notification attempts. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0042](triggers.md#trigger0042).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.cancellation_event_id`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261213120000).
- Test references · `supabase/tests/284_cancellation_retry_claims.test.sql`.

### RPC0364

**`smarter_dog_private.store_receipt(text,uuid,text,jsonb)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Insert the command response once. A conflicting insert returns null and does not fetch the winning receipt. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_scope text, p_key uuid, p_request_hash text, p_response jsonb`. Result · `jsonb`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0030](database-1.md#rpc0030) · [RPC0072](database-2.md#rpc0072) · [RPC0074](database-2.md#rpc0074) · [RPC0203](database-5.md#rpc0203) · [RPC0205](database-5.md#rpc0205) · [RPC0208](database-5.md#rpc0208) · [RPC0218](database-5.md#rpc0218) · [RPC0228](database-5.md#rpc0228) · [RPC0242](database-5.md#rpc0242) · [RPC0247](database-5.md#rpc0247) · [RPC0249](database-5.md#rpc0249) · [RPC0291](database-6.md#rpc0291) · [RPC0300](database-6.md#rpc0300) · [RPC0312](database-7.md#rpc0312) · [RPC0313](database-7.md#rpc0313) · [RPC0321](database-7.md#rpc0321) · [RPC0358](database-8.md#rpc0358) · [RPC0366](database-8.md#rpc0366) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · insert into `smarter_dog_private.booking_command_receipts`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `idempotency_key`, `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · no direct test reference located.

### RPC0365

**`smarter_dog_private.undo_staff_booking_move_with_notification(uuid)`** · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql`

Reverse an individual move by its original actor. Check the revision, handle pending notices and queue corrections for sent ones. [Workflow](../workflows/changes.md)

Gated · staff notice intents require VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED, off by default. The delivery route is initially unset. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_operation_id uuid`. Result · `integer`.

- Referenced by [RPC0262](database-6.md#rpc0262).
- Direct SQL · from `public.bookings`, `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations` · insert into `smarter_dog_private.staff_reschedule_intents` · update `public.bookings`, `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `40001`, `42501`, `P0002`, `booking_not_found`, `group_approval_does_not_support_undo`, `staff_required`, `staff_reschedule_not_found`, `staff_reschedule_stale`. Concurrency and retry evidence · `for update`, `p_operation_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211095900).
- Test references · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`, `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql`.

### RPC0366

**`smarter_dog_private.update_staff_visit_dispatch(uuid,int,jsonb,uuid,text,timestamptz,text)`** · `supabase/migrations/20260726144007_staff_visit_write_commands.sql`

Dispatch a staff visit edit. Its replay hash omits the reason and expected revision. [Workflow](../workflows/booking.md)

Gated · previous_day_1500_v1 effective_at initially unset in booking_policy_versions. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_revision integer, p_changes jsonb, p_idempotency_key uuid, p_reason text, p_at timestamptz, p_runtime_override text optional`. Result · `jsonb`.

- Referenced by [RPC0284](database-6.md#rpc0284).
- Direct SQL · from `public.booking_visits` · insert into `public.booking_policy_audit` · join `public.bookings` · update `public.booking_visits`, `public.bookings`.
- Calls · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0362](database-8.md#rpc0362) `smarter_dog_private.staff_visit_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `invalid_changes`, `no_changes`, `not_found`, `stale_review`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `p_expected_revision`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144007).
- Test references · `src/security/bookingVisitRowRevisionMigration.test.ts`, `src/security/staffVisitRescheduleMigration.test.ts`, `supabase/tests/170_staff_visit_write_commands.test.sql`.

### RPC0367

**`smarter_dog_private.visit_fingerprint(uuid)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Fingerprint the visit for a stale-state check. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `text`.

- Referenced by [RPC0189](database-4.md#rpc0189) · [RPC0312](database-7.md#rpc0312).
- Direct SQL · from `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · `supabase/tests/155_customer_visit_commands.test.sql`, `supabase/tests/170_staff_visit_write_commands.test.sql`.

### RPC0368

**`smarter_dog_private.visit_receipt(uuid,text,uuid,jsonb,text)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Assemble customer timing, terms and money information. Payment instructions require an awaiting-payment state and instruction identifier. [Workflow](../workflows/booking.md)

Dormant · internal visit command path. See V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts and the unset effective date. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_outcome text, p_replacement_visit_id uuid optional, p_money_outcome jsonb optional, p_outcome_key text optional`. Result · `jsonb`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0074](database-2.md#rpc0074) · [RPC0208](database-5.md#rpc0208) · [RPC0228](database-5.md#rpc0228) · [RPC0291](database-6.md#rpc0291) · [RPC0300](database-6.md#rpc0300) · [RPC0312](database-7.md#rpc0312) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · from `public.booking_deposit_bank_instruction_versions`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144004).
- Test references · no direct test reference located.

### RPC0369

**`smarter_dog_private.waitlist_capacity(date)`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

Fingerprint bookings, date overrides, daily cap and the latest active offer expiry to detect a changed waitlist state. This value is not a seat count. [Workflow](../workflows/exceptions.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `day_date date`. Result · `text`.

- Referenced by [RPC0182](database-4.md#rpc0182) · [RPC0316](database-7.md#rpc0316).
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.salon_config`, `public.waitlist_entries`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated (20261216100000).
- Test references · no direct test reference located.

### RPC0370

**`smarter_dog_private.withdraw_customer_visit_dispatch(uuid,uuid,text,timestamptz,text)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Check visit policy, state and customer ownership before withdrawal. [Workflow](../workflows/changes.md)

Gated · previous_day_1500_v1 effective_at initially unset in booking_policy_versions. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_visit_id uuid, p_idempotency_key uuid, p_reason text, p_at timestamptz, p_runtime_override text optional`. Result · `jsonb`.

- Referenced by [RPC0301](database-7.md#rpc0301).
- Direct SQL · from `public.booking_deposit_money_reconciliations`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings`, `public.customer_credit_reservations` · insert into `public.booking_deposit_money_reconciliations`, `public.booking_financial_ledger`, `public.booking_policy_audit` · update `public.booking_deposit_transfer_reservations`, `public.booking_visits`, `public.bookings`, `public.customer_credit_reservations`.
- Calls · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at` · [RPC0289](database-6.md#rpc0289) `public.visit_start_at` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0319](database-7.md#rpc0319) `smarter_dog_private.close_open_change_requests` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `no_customer_record`, `not_found`, `policy_not_active`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144004).
- Test references · `supabase/tests/155_customer_visit_commands.test.sql`.
