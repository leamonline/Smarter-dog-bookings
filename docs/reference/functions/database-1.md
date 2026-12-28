# Database routines · 1

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0001

**`public.activate_emergency_closure(jsonb)`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Activate the checked closure, create the rearrangement work and reserve replacement capacity against a diary snapshot. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_input jsonb`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `activateEmergencyClosure` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.emergency_closure_reservations`, `public.emergency_closures`, `public.salon_holidays` · insert into `public.day_settings`, `public.emergency_closure_events`, `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures`, `smarter_dog_private.emergency_rebooking_notifications`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0047](database-1.md#rpc0047) `public.close_day_with_rearrangement_tasks` · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0143](database-3.md#rpc0143) `public.large_dog_can_fit_on_day` · [RPC0190](database-4.md#rpc0190) `public.preview_emergency_closure` · [RPC0326](database-7.md#rpc0326) `smarter_dog_private.emergency_closure_diary_fingerprint` · [RPC0328](database-7.md#rpc0328) `smarter_dog_private.emergency_rebooking_maybe_auto_release` · [RPC0338](database-7.md#rpc0338) `smarter_dog_private.holiday_day_is_open`.
- Failure indicators · `22023`, `40001`, `42501`, `closure_date_is_required`, `emergency_closure_already_active`, `emergency_closure_date_must_not_be_past`, `emergency_closure_diary_stale`, `emergency_closure_idempotency_conflict`, `emergency_closure_idempotency_key_required`, `emergency_closure_insufficient_capacity`, `emergency_closure_note_too_long`, `emergency_closure_replacement_already_reserved`, `emergency_closure_replacement_holiday_conflict`, `emergency_closure_requires_1_to_3_replacement_dates`, `invalid_emergency_closure_payload`, `invalid_emergency_closure_reason`, `invalid_replacement_date`, `replacement_date_closed_requires_staffing_auth`, `replacement_date_must_be_future_and_distinct_from_closure`, `replacement_dates_must_be_distinct`. Concurrency and retry evidence · `for update`, `idempotency_key`, `on conflict`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215100000) → grant execute authenticated (20261215100000).
- Test references · `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`, `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql`.

### RPC0002

**`public.active_slots()`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

Supply the standard start-time grid before dated exceptions. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `text[]`.

- Referenced by [RPC0003](database-1.md#rpc0003) · [RPC0086](database-2.md#rpc0086) · [RPC0108](database-3.md#rpc0108) · [RPC0120](database-3.md#rpc0120).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · no object-specific statement matched.
- Test references · no direct test reference located.

### RPC0003

**`public.active_slots_for(date)`** · `supabase/migrations/20260702170000_extra_slots_bookable.sql`

Combine standard starts with dated extra slots. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_date date`. Result · `text[]`.

- Referenced by [RPC0107](database-3.md#rpc0107) · [RPC0120](database-3.md#rpc0120) · [RPC0143](database-3.md#rpc0143) · [RPC0285](database-6.md#rpc0285) · [RPC0286](database-6.md#rpc0286) · [RPC0358](database-8.md#rpc0358).
- Direct SQL · from `public.day_settings`.
- Calls · [RPC0002](database-1.md#rpc0002) `public.active_slots`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260702170000).
- Test references · `src/engine/capacityTrigger.test.ts`, `src/security/staffVisitRescheduleMigration.test.ts`, `supabase/tests/030_extra_slots.test.sql`.

### RPC0004

**`public.apply_booking_visit_backfill_reconciliation(text,text,text,jsonb,text,uuid)`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Apply a reviewed visit backfill correction against its recorded evidence. [Workflow](../workflows/records.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · `current_user`.
Inputs · `p_review_key text, p_expected_hash text, p_action text, p_payload jsonb, p_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_visit_backfill_reconciliation_audit`, `public.booking_visit_backfill_review`, `public.booking_visits`, `public.bookings` · insert into `public.booking_visit_backfill_reconciliation_audit` · join `public.booking_visits`, `public.dogs` · update `public.booking_visits`, `public.bookings`.
- Calls · [RPC0024](database-1.md#rpc0024) `public.booking_visit_reconciliation_snapshot` · [RPC0096](database-2.md#rpc0096) `public.find_or_create_legacy_visit` · [RPC0145](database-3.md#rpc0145) `public.legacy_visit_change_deadline`.
- Failure indicators · `22023`, `P0001`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_idempotency_key`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144000) → revoke all anon (20260726144000) → revoke all authenticated (20260726144000) → revoke all service_role (20260726144000).
- Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.

### RPC0005

**`public.apply_square_deposit_on_booking_status()`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Apply the card deposit decision when an appointment changes status. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0043](triggers.md#trigger0043).
- Direct SQL · update `public.deposit_payments`. Other effects or returns · `return new`.
- Calls · [RPC0303](database-7.md#rpc0303) `smarter_dog_private.apply_square_deposit_outcome`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261212153400).
- Test references · no direct test reference located.

### RPC0006

**`public.apply_whatsapp_booking_action(uuid)`** · `supabase/migrations/20261201230000_restrict_apply_whatsapp_booking_action_callers.sql`

Turn a reviewed WhatsApp booking proposal into one diary entry. [Workflow](../workflows/booking.md)

Reachable · staff proposal decision. The separate AI_AUTONOMOUS_BOOKING_ENABLED path defaults off and has an additional risk conflict. SQL security **definer**. Direct identity checks or context reads · `auth.role`, `auth.uid`, `is_staff`.
Inputs · `p_action_id uuid`. Result · `uuid`.

- Referenced by [RPC0056](database-2.md#rpc0056) · `src/supabase/rpc.ts`, `supabase/functions/apply-customer-confirm/handler.ts` · Wrapper candidates · `applyWhatsappBookingAction` · `src/supabase/hooks/inbox/useBookingActionDecisions.ts`.
- Direct SQL · from `public.dogs`, `public.whatsapp_booking_actions`, `public.whatsapp_conversations`, `public.whatsapp_drafts` · insert into `public.bookings` · update `public.whatsapp_booking_actions`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260427151411) → grant execute authenticated (20260427151411) → grant execute authenticated (20260520100100) → revoke all public (20261201230000) → revoke all anon (20261201230000) → grant execute authenticated (20261201230000) → grant execute service_role (20261201230000).
- Test references · `src/security/supabaseSecurityReview.test.ts`, `src/supabase/hooks/inbox/useBookingActionDecisions.component.test.jsx`, `supabase/tests/273_gated_function_authorisation.test.sql`, `supabase/tests/274_apply_whatsapp_booking_action_callers.test.sql`.

### RPC0007

**`public.apply_whatsapp_stop(uuid,text)`** · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql`

Record a number-wide stop linked to the inbound message. [Workflow](../workflows/messaging.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_conversation_id uuid, p_meta_message_id text`. Result · `jsonb`.

- Referenced by `supabase/functions/whatsapp-agent/handler.ts`.
- Direct SQL · from `public.whatsapp_conversations` · insert into `public.whatsapp_stop_applications` · update `public.whatsapp_conversations`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`, `already_applied`, `invalid_conversation`. Concurrency and retry evidence · `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261016120000) → revoke all anon (20261016120000) → revoke all authenticated (20261016120000) → grant execute service_role (20261016120000).
- Test references · `src/security/whatsappOptOutFollowupsMigration.test.ts`, `src/security/whatsappStopAckGuardsMigration.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`, `supabase/tests/249_whatsapp_stop_applications.test.sql`.

### RPC0008

**`public.approve_booking_visit(uuid,int,uuid,text)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Move a visit through staff approval under the visit policy. [Workflow](../workflows/booking.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_idempotency_key uuid, p_reason text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `approveBookingVisit` · no other non-test browser reference located.
- Direct SQL · from `public.booking_policy_settings`, `public.booking_visit_deposits`, `public.booking_visits`, `public.customer_credit_reservations` · insert into `public.booking_financial_ledger`, `public.booking_policy_audit`, `public.booking_visit_deposits` · update `public.booking_deposit_transfer_reservations`, `public.booking_visits`, `public.customer_credit_reservations`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0185](database-4.md#rpc0185) `public.policy_for_confirmation` · [RPC0226](database-5.md#rpc0226) `public.resolve_deposit_requirement` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0320](database-7.md#rpc0320) `smarter_dog_private.confirm_booking_visit_core` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `not_found`, `policy_not_active`, `stale_review`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `idempotency_key`, `on conflict`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0009

**`public.approve_customer_signup(uuid)`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

Approve a submitted customer after checking dog size. Existing-record linking is a separate operation. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_human_id uuid`. Result · `void`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `approveCustomerSignup` · `src/supabase/hooks/humans/useHumanLifecycle.ts`.
- Direct SQL · from `public.dogs`, `public.humans` · join `public.humans` · update `public.humans`, `public.salon_todos`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`, `P0001`, `signup_dog_size_unconfirmed`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260609140000) → revoke all anon (20260609140000) → grant execute authenticated (20260609140000) → revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759).
- Test references · `src/security/legalRiskTranche1Migration.test.ts`, `src/supabase/hooks/humans/useHumanLifecycle.component.test.jsx`, `src/supabase/hooks/useHumans.component.test.jsx`, `supabase/tests/100_customer_write_permissions.test.sql`.

### RPC0010

**`public.assert_booking_dog_not_pregnant(uuid)`** · `supabase/migrations/20260826120000_gate_reason_codes.sql`

Refuse a dog that fails the pregnancy restriction. [Workflow](../workflows/booking.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_dog_id uuid`. Result · `void`.

- Referenced by [RPC0092](database-2.md#rpc0092).
- Direct SQL · from `public.dogs`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`, `pregnant`. Concurrency and retry evidence · `for share`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260623130000) → revoke all anon (20260623130000) → revoke all authenticated (20260623130000) → revoke all public (20260826120000) → revoke all anon (20260826120000) → revoke all authenticated (20260826120000).
- Test references · `src/security/pregnancyGate.test.ts`, `supabase/tests/182_gate_reason_codes.test.sql`.

### RPC0011

**`public.attach_carried_square_deposit_on_insert()`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Connect a carried card deposit to the replacement insert. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0044](triggers.md#trigger0044).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · [RPC0305](database-7.md#rpc0305) `smarter_dog_private.attach_carried_square_deposit`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261212153400).
- Test references · no direct test reference located.

### RPC0012

**`public.begin_square_deposit_refund(uuid)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Reserve the refund attempt. Provider settlement follows separately. [Workflow](../workflows/money.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_payment_id uuid`. Result · `jsonb`.

- Referenced by `supabase/functions/_shared/squareDepositRefund.ts`, `supabase/functions/square-deposit-refund/handler.ts`, `supabase/functions/square-deposit-staff/handler.ts`.
- Direct SQL · from `public.deposit_payments` · update `public.deposit_payments`.
- Calls · no further repository routine identified.
- Failure indicators · `no_square_payment`, `not_found`, `not_refundable`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261212153400) → grant execute service_role (20261212153400).
- Test references · `supabase/functions/square-deposit-refund/handler.test.ts`, `supabase/functions/square-deposit-staff/handler.test.ts`.

### RPC0013

**`public.begin_square_terminal_checkout(uuid,int,text,uuid)`** · `supabase/migrations/20261224100000_square_terminal_staff_check.sql`

Establish the Terminal payment attempt before contacting Square. [Workflow](../workflows/money.md)

Gated · SQUARE_TERMINAL_ENABLED defaults off for new checkouts. Existing attempts have a separate recovery path. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_id uuid, p_amount_pence integer, p_device_id text, p_staff_user_id uuid`. Result · `uuid`.

- Referenced by `supabase/functions/square-terminal/handler.ts`.
- Direct SQL · from `public.bookings`, `public.square_terminal_checkouts` · insert into `public.square_terminal_checkouts` · update `public.square_terminal_checkouts`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`, `terminal_already_paid`, `terminal_bad_amount`, `terminal_booking_not_found`, `terminal_in_progress`, `terminal_not_ready`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261218120000) → grant execute service_role (20261218120000) → revoke execute public, anon, authenticated (20261222020000) → grant execute service_role (20261222020000) → revoke execute public, anon, authenticated (20261224100000) → grant execute service_role (20261224100000).
- Test references · `supabase/functions/square-terminal/handler.test.ts`, `supabase/tests/294_square_terminal_checkouts.test.sql`, `supabase/tests/295_square_terminal_settlement_guard.test.sql`, `supabase/tests/296_square_terminal_payment_hold.test.sql`.

### RPC0014

**`public.booking_event_party(bookings)`** · `supabase/migrations/20260520250000_booking_events.sql`

Resolve the party associated with a booking event. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking bookings`. Result · `table(customer_name text, dog_name text, dog_breed text)`.

- Referenced by [RPC0088](database-2.md#rpc0088) · [RPC0089](database-2.md#rpc0089) · [RPC0183](database-4.md#rpc0183).
- Direct SQL · from `public.dogs`, `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615150000).
- Test references · no direct test reference located.

### RPC0015

**`public.booking_occupies_seat(text)`** · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql`

Decide whether the appointment counts against available seats. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_status text`. Result · `boolean`.

- Referenced by [RPC0001](database-1.md#rpc0001) · [RPC0086](database-2.md#rpc0086) · [RPC0087](database-2.md#rpc0087) · [RPC0111](database-3.md#rpc0111) · [RPC0118](database-3.md#rpc0118) · [RPC0119](database-3.md#rpc0119) · [RPC0120](database-3.md#rpc0120) · [RPC0134](database-3.md#rpc0134) · [RPC0143](database-3.md#rpc0143) · [RPC0182](database-4.md#rpc0182) · [RPC0190](database-4.md#rpc0190) · [RPC0198](database-4.md#rpc0198) · [RPC0271](database-6.md#rpc0271) · [RPC0286](database-6.md#rpc0286) · [RPC0326](database-7.md#rpc0326) · [RPC0328](database-7.md#rpc0328) · [RPC0329](database-7.md#rpc0329) · [RPC0330](database-7.md#rpc0330) · [RPC0350](database-7.md#rpc0350) · [RPC0369](database-8.md#rpc0369).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260919090100) → revoke all anon (20260919090100) → revoke all authenticated (20260919090100) → grant execute authenticated (20260919090100).
- Test references · `src/engine/bookingLifecycle.test.ts`, `src/engine/capacityTrigger.test.ts`, `src/security/supabaseSecurityReview.test.ts`, `supabase/tests/255_status_vocabulary_stragglers.test.sql`.

### RPC0016

**`public.booking_payment_snapshot(public.bookings)`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

Build the payment state used to compare and record changes. [Workflow](../workflows/money.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking public.bookings`. Result · `jsonb`.

- Referenced by [RPC0204](database-5.md#rpc0204) · [RPC0229](database-5.md#rpc0229).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260927160000).
- Test references · `supabase/tests/230_booking_payment_history.test.sql`.

### RPC0017

**`public.booking_policy_runtime()`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Resolve the current booking policy at the point of use. [Workflow](../workflows/booking.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `text`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0030](database-1.md#rpc0030) · [RPC0062](database-2.md#rpc0062) · [RPC0072](database-2.md#rpc0072) · [RPC0074](database-2.md#rpc0074) · [RPC0100](database-2.md#rpc0100) · [RPC0111](database-3.md#rpc0111) · [RPC0112](database-3.md#rpc0112) · [RPC0161](database-4.md#rpc0161) · [RPC0189](database-4.md#rpc0189) · [RPC0203](database-5.md#rpc0203) · [RPC0205](database-5.md#rpc0205) · [RPC0208](database-5.md#rpc0208) · [RPC0218](database-5.md#rpc0218) · [RPC0228](database-5.md#rpc0228) · [RPC0231](database-5.md#rpc0231) · [RPC0241](database-5.md#rpc0241) · [RPC0242](database-5.md#rpc0242) · [RPC0247](database-5.md#rpc0247) · [RPC0249](database-5.md#rpc0249) · [RPC0268](database-6.md#rpc0268) · [RPC0280](database-6.md#rpc0280) · [RPC0291](database-6.md#rpc0291) · [RPC0300](database-6.md#rpc0300) · [RPC0304](database-7.md#rpc0304) · `src/supabase/customerSession.ts`.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated, anon, service_role (20260726144001).
- Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyRulesMigration.test.ts`, `src/security/customerCapacityReadDisclosure.test.ts`, `src/security/triggerFunctionGrants.test.ts`.

### RPC0018

**`public.booking_policy_runtime_at(timestamptz)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Evaluate policy selection for a supplied instant. [Workflow](../workflows/booking.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_at timestamptz`. Result · `text`.

- Referenced by [RPC0017](database-1.md#rpc0017) · [RPC0019](database-1.md#rpc0019) · [RPC0312](database-7.md#rpc0312) · [RPC0313](database-7.md#rpc0313) · [RPC0321](database-7.md#rpc0321) · [RPC0358](database-8.md#rpc0358) · [RPC0366](database-8.md#rpc0366) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · from `public.booking_policy_versions`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260726144001).
- Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/145_booking_policy_rules.test.sql`.

### RPC0019

**`public.booking_policy_runtime_status()`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Expose policy activation state for inspection. [Workflow](../workflows/booking.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by `src/supabase/client.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `getBookingPolicyRuntimeStatus` · `src/supabase/hooks/useBookingPolicyRuntime.ts`.
- Direct SQL · from `public.booking_policy_versions`.
- Calls · [RPC0018](database-1.md#rpc0018) `public.booking_policy_runtime_at`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated, anon, service_role (20260726144001).
- Test references · `e2e/settings-tabs.spec.ts`, `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyRulesMigration.test.ts`, `src/security/triggerFunctionGrants.test.ts`, `src/supabase/hooks/useBookingPolicyRuntime.component.test.tsx`.

### RPC0020

**`public.booking_refund_calendar_status()`** · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql`

Report refund calendar readiness. [Workflow](../workflows/money.md)

Partial · the linked administrative or backfill routine has no confirmed regular caller. Operator use is not determined. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by [RPC0095](database-2.md#rpc0095).
- Direct SQL · from `public.booking_policy_settings`, `public.booking_refund_calendar_coverage`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144003) → revoke all anon (20260726144003) → revoke all authenticated (20260726144003) → grant execute authenticated (20260726144003).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/168_refund_calendar_coverage.test.sql`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0021

**`public.booking_visit_data_quality(uuid)`** · `supabase/migrations/20260726144012_data_quality_local_only.sql`

Evaluate visit data quality ahead of reconciliation. [Workflow](../workflows/records.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `text`.

- Referenced by [RPC0149](database-3.md#rpc0149) · [RPC0154](database-4.md#rpc0154).
- Direct SQL · from `public.booking_deposit_money_reconciliations`, `public.booking_service_prepayment_reconciliations`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings` · join `public.dogs`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144010) → revoke all public, anon, authenticated (20260726144012).
- Test references · `supabase/tests/172_booking_policy_projections.test.sql`.

### RPC0022

**`public.booking_visit_malformed_children(uuid)`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

Detect child bookings with invalid visit membership. [Workflow](../workflows/records.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `jsonb`.

- Referenced by [RPC0149](database-3.md#rpc0149).
- Direct SQL · from `public.bookings` · join `public.booking_visits`, `public.dogs`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144010).
- Test references · no direct test reference located.

### RPC0023

**`public.booking_visit_money_summary(uuid)`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

Summarise the financial evidence for one visit. [Workflow](../workflows/money.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_financial_ledger`, `public.booking_visit_service_payments`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144010).
- Test references · no direct test reference located.

### RPC0024

**`public.booking_visit_reconciliation_snapshot(uuid[])`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Capture the state used to validate a proposed backfill repair. [Workflow](../workflows/records.md)

Partial · the linked administrative or backfill routine has no confirmed regular caller. Operator use is not determined. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_ids uuid[]`. Result · `jsonb`.

- Referenced by [RPC0004](database-1.md#rpc0004) · [RPC0188](database-4.md#rpc0188).
- Direct SQL · from `public.booking_visits`, `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144000).
- Test references · no direct test reference located.

### RPC0025

**`public.bump_booking_visit_row_revision()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Advance the version used to detect a stale visit edit. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0024](triggers.md#trigger0024).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.row_revision`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144000).
- Test references · no direct test reference located.

### RPC0026

**`public.bump_conversation_unread()`** · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql`

Reflect a new message in the conversation unread count. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0129](triggers.md#trigger0129).
- Direct SQL · update `public.whatsapp_conversations`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0027

**`public.bump_whatsapp_agent_state_revision()`** · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql`

Advance the version checked by competing agent state updates. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0118](triggers.md#trigger0118).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.agent_state_rev`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261002140000).
- Test references · no direct test reference located.

### RPC0028

**`public.cancel_customer_booking(uuid,text)`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

Submit the signed-in customer's cancellation under the current booking rules. [Workflow](../workflows/changes.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_id uuid, p_reason text`. Result · `table (target_booking_id uuid, booking_group_id uuid, cancelled_booking_ids uuid[], cancelled_count integer, cancelled_at timestamptz)`.

- Referenced by [RPC0164](database-4.md#rpc0164) · `ios/SmarterDog/SupabaseBookingClient.swift`, `src/supabase/rpc.ts` · Wrapper candidates · `cancelCustomerBooking` · `src/supabase/hooks/useCustomerBookingActions.ts`, `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0311](database-7.md#rpc0311) `smarter_dog_private.cancel_booking_impl`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759) → revoke all public,anon,authenticated (20261001160000) → grant execute authenticated (20261001160000).
- Test references · `ios/AuthCoreTests/BookingWireTests.swift`, `src/security/atomicRescheduleMigration.test.ts`, `src/security/iosApiContract.test.ts`, `src/security/iosBookingCancel.test.ts`, `src/security/iosProjectIsolation.test.ts`.

### RPC0029

**`public.cancel_customer_booking_visit(uuid,uuid,uuid,text,text)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Cancel a customer visit using the visit command path. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_review_id uuid, p_idempotency_key uuid, p_reason text optional, p_paid_deposit_outcome text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `cancelCustomerBookingVisit` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0312](database-7.md#rpc0312) `smarter_dog_private.cancel_customer_visit_dispatch`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144004) → revoke all anon (20260726144004) → revoke all authenticated (20260726144004) → grant execute authenticated (20260726144004).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`.

### RPC0030

**`public.cancel_customer_credit_refund(uuid,uuid)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Withdraw a credit refund request where its state permits. [Workflow](../workflows/money.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_refund_due_id uuid, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `cancelCustomerCreditRefund` · no other non-test browser reference located.
- Direct SQL · from `public.booking_financial_ledger` · insert into `public.booking_financial_ledger`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `P0001`, `policy_not_active`. Concurrency and retry evidence · `idempotency_key`, `p_idempotency_key`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144004) → revoke all anon (20260726144004) → revoke all authenticated (20260726144004) → grant execute authenticated (20260726144004).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`.

### RPC0031

**`public.cancel_staff_booking_visit(uuid,int,uuid,text,text,text,bool,text,uuid,timestamptz)`** · `supabase/migrations/20260726144008_staff_prepayment_and_terms_notice.sql`

Submit a visit cancellation with staff authority. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_expected_revision integer, p_idempotency_key uuid, p_reason text optional, p_paid_deposit_outcome text optional, p_prepayment_handling text optional, p_record_incident boolean optional, p_incident_kind text optional, p_prepayment_target_visit_id uuid optional, p_prepayment_refund_due_at timestamptz optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `cancelStaffBookingVisit` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0313](database-7.md#rpc0313) `smarter_dog_private.cancel_staff_visit_dispatch`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `p_expected_revision`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144008) → revoke all anon (20260726144008) → revoke all authenticated (20260726144008) → grant execute authenticated (20260726144008).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0032

**`public.cancel_whatsapp_booking_by_id(uuid,uuid,text)`** · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql`

Cancel the named WhatsApp appointment for the supplied owner. [Workflow](../workflows/changes.md)

Gated · WhatsApp management entry uses WHATSAPP_MANAGE_BOOKING_ENABLED, off by default. Existing sessions and direct service authority are separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_id uuid, p_human_id uuid, p_reason text optional`. Result · `table (cancelled_count int, booking_ids uuid[], group_id uuid)`.

- Referenced by `supabase/functions/apply-customer-confirm/handler.ts`.
- Direct SQL · from `public.bookings`, `public.dogs` · update `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260619130000) → grant execute service_role (20260619130000) → revoke all public, anon, authenticated (20261001160000) → grant execute service_role (20261001160000) → revoke all public, anon, authenticated (20261129120000) → grant execute service_role (20261129120000).
- Test references · `supabase/tests/235_late_cancellation_history.test.sql`, `supabase/tests/267_same_day_cancellation_is_no_show.test.sql`, `supabase/tests/270_reconfirmed_cancel_reschedule.test.sql`.

### RPC0033

**`public.cancel_whatsapp_booking_by_id_for_reschedule(uuid,uuid,text)`** · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql`

Apply the cancellation leg of a WhatsApp move for one booking. [Workflow](../workflows/changes.md)

Gated · WhatsApp management entry uses WHATSAPP_MANAGE_BOOKING_ENABLED, off by default. Existing sessions and direct service authority are separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_id uuid, p_human_id uuid, p_reason text optional`. Result · `table (cancelled_count int, booking_ids uuid[], group_id uuid)`.

- Referenced by `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.bookings`, `public.dogs` · update `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261001160000) → grant execute service_role (20261001160000) → revoke all public, anon, authenticated (20261129120000) → grant execute service_role (20261129120000).
- Test references · `supabase/tests/235_late_cancellation_history.test.sql`.

### RPC0034

**`public.cancel_whatsapp_booking_group(uuid,uuid,text)`** · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql`

Cancel a WhatsApp booking group together. [Workflow](../workflows/changes.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_group_id uuid, p_human_id uuid, p_reason text optional`. Result · `table (cancelled_count int, booking_ids uuid[], group_id uuid)`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.bookings`, `public.dogs` · join `public.dogs` · update `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `ambiguous_recurring_group`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260619130000) → grant execute service_role (20260619130000) → revoke all public, anon, authenticated (20261001160000) → grant execute service_role (20261001160000) → revoke all public, anon, authenticated (20261129120000) → grant execute service_role (20261129120000).
- Test references · `supabase/tests/270_reconfirmed_cancel_reschedule.test.sql`.

### RPC0035

**`public.cancel_whatsapp_booking_group_for_reschedule(uuid,uuid,text)`** · `supabase/migrations/20261129120000_reconfirmed_status_cancel_reschedule.sql`

Apply the old-group leg of a WhatsApp move. [Workflow](../workflows/changes.md)

Gated · WhatsApp management entry uses WHATSAPP_MANAGE_BOOKING_ENABLED, off by default. Existing sessions and direct service authority are separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_group_id uuid, p_human_id uuid, p_reason text optional`. Result · `table (cancelled_count int, booking_ids uuid[], group_id uuid)`.

- Referenced by `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.bookings`, `public.dogs` · join `public.dogs` · update `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `ambiguous_recurring_group`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261001160000) → grant execute service_role (20261001160000) → revoke all public, anon, authenticated (20261129120000) → grant execute service_role (20261129120000).
- Test references · no direct test reference located.

### RPC0036

**`public.canonical_single_breed_size(text)`** · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql`

Resolve a single recognised breed to its canonical size. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_breed text`. Result · `text`.

- Referenced by [RPC0078](database-2.md#rpc0078) · [RPC0270](database-6.md#rpc0270).
- Direct SQL · no named application table operation matched. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260727120000) → revoke all anon (20260727120000) → revoke all authenticated (20260727120000).
- Test references · `src/constants/breeds.test.ts`.

### RPC0037

**`public.change_deadline_for(text,date,text)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Calculate the policy deadline for an appointment change. [Workflow](../workflows/changes.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_policy_code text, p_booking_date date, p_start_slot text`. Result · `timestamptz`.

- Referenced by [RPC0226](database-5.md#rpc0226) · [RPC0320](database-7.md#rpc0320) · [RPC0322](database-7.md#rpc0322) · [RPC0358](database-8.md#rpc0358).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `unknown_booking_policy`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144001).
- Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/145_booking_policy_rules.test.sql`, `supabase/tests/155_customer_visit_commands.test.sql`, `supabase/tests/160_staff_visit_policy_commands.test.sql`, `supabase/tests/165_visit_policy_events.test.sql`.

### RPC0038

**`public.check_booking_change_request()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Check consistency of a stored visit change request. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0004](triggers.md#trigger0004).
- Direct SQL · from `public.booking_change_requests`, `public.booking_visits`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0039

**`public.check_booking_contact_event()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Check the integrity of the contact evidence attached to a booking. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0007](triggers.md#trigger0007).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · [RPC0289](database-6.md#rpc0289) `public.visit_start_at`.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0040

**`public.check_booking_deposit_transfer()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Enforce consistency of deposit transfers between bookings. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0009](triggers.md#trigger0009).
- Direct SQL · from `public.booking_deposit_transfer_reservations`, `public.booking_financial_ledger`, `public.booking_visits`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0041

**`public.check_booking_visit_axes()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Check the allowed combination of visit state fields. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0026](triggers.md#trigger0026).
- Direct SQL · from `public.booking_visits`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0042

**`public.check_booking_visit_consistency()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Check the visit against its related booking rows. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0039](triggers.md#trigger0039).
- Direct SQL · from `public.booking_visits`, `public.bookings`, `public.dogs`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0043

**`public.check_booking_visit_deposit_evidence()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Check that the visit's deposit state is backed by evidence. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0022](triggers.md#trigger0022).
- Direct SQL · from `public.booking_deposit_money_reconciliations`, `public.booking_financial_ledger`, `public.booking_visit_deposits`, `public.booking_visits`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0044

**`public.check_booking_visit_lineage_edges()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Check the links between original and replacement visits. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0027](triggers.md#trigger0027).
- Direct SQL · from `public.booking_visits`, `public.bookings`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0045

**`public.check_customer_credit_reservation()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Check the validity of a reservation against customer credit. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0074](triggers.md#trigger0074).
- Direct SQL · from `public.booking_financial_ledger`, `public.customer_credit_reservations`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0046

**`public.claim_staff_collection_notice(uuid,uuid,text,text)`** · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql`

Claim a collection notice before attempting delivery. [Workflow](../workflows/salon-day.md)

Reachable · application or service path with the stated role and record requirements. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_id uuid, p_recipient_id uuid, p_phone text, p_channel text`. Result · `jsonb`.

- Referenced by `supabase/functions/_shared/staffCollectionClaim.ts`.
- Direct SQL · from `public.bookings`, `public.human_trusted_contacts`, `public.humans`, `public.staff_collection_notice_claims` · insert into `public.staff_collection_notice_claims` · join `public.dogs`.
- Calls · [RPC0297](database-6.md#rpc0297) `public.whatsapp_phone_key`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261128120000) → grant execute service_role (20261128120000).
- Test references · `supabase/functions/_shared/staffCollectionClaim.test.ts`, `supabase/tests/268_staff_collection_notice_claims.test.sql`.

### RPC0047

**`public.close_day_with_rearrangement_tasks(date)`** · `supabase/migrations/20260728214151_closure_integrity.sql`

Close the date and retain tasks for customers who still need another appointment. [Workflow](../workflows/exceptions.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_date date`. Result · `jsonb`.

- Referenced by [RPC0001](database-1.md#rpc0001) · [RPC0234](database-5.md#rpc0234) · `src/supabase/rpc.ts` · Wrapper candidates · `closeDayWithRearrangementTasks` · `src/supabase/hooks/useDaySettings.ts`.
- Direct SQL · from `public.bookings`, `public.salon_todos` · insert into `public.day_settings`, `public.salon_todos` · join `public.dogs`, `public.humans`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22004`, `42501`, `SCL04`, `closure_booking_missing_visit`, `closure_date_is_required`. Concurrency and retry evidence · `on conflict`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, service_role (20260728214151) → grant execute authenticated (20260728214151).
- Test references · `src/supabase/hooks/useDaySettings.component.test.jsx`, `supabase/tests/177_closure_integrity.test.sql`.

### RPC0048

**`public.compare_and_set_whatsapp_agent_state(uuid,bigint,jsonb)`** · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql`

Replace agent state only when the expected version still matches. [Workflow](../workflows/messaging.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_conversation_id uuid, p_expected_revision bigint, p_state jsonb`. Result · `table(saved boolean, agent_state jsonb, agent_state_rev bigint)`.

- Referenced by `supabase/functions/whatsapp-agent/handler.ts`.
- Direct SQL · from `public.whatsapp_conversations` · update `public.whatsapp_conversations`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `invalid_agent_state_update`. Concurrency and retry evidence · `p_expected_revision`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261002140000) → grant execute service_role (20261002140000).
- Test references · `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/tests/236_whatsapp_agent_state_revision.test.sql`.

### RPC0049

**`public.complete_closure_rearrangement_task(uuid)`** · `supabase/migrations/20260728214151_closure_integrity.sql`

Resolve a rearrangement task for a closed day. [Workflow](../workflows/exceptions.md)

Reachable · application or service path with the stated role and record requirements. SQL security **invoker**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_task_id uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `completeClosureRearrangementTask` · `src/supabase/hooks/useTodos.ts`.
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.salon_todos` · update `public.salon_todos`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`, `SCL01`, `SCL05`, `closure_visit_still_booked`, `unknown_closure_rearrangement_task`. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, service_role (20260728214151) → grant execute authenticated (20260728214151).
- Test references · `supabase/tests/177_closure_integrity.test.sql`, `supabase/tests/178_closure_legacy_task_repair.test.sql`.

### RPC0050

**`public.complete_customer_profile(text,text,text,text,text)`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

Complete the linked customer profile. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_name text, p_surname text, p_address text, p_postcode text optional, p_policies_version text optional`. Result · `table ( id uuid, name text, surname text, address text, postcode text, policies_accepted_at timestamptz, policies_version text )`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `completeCustomerProfile` · `src/supabase/hooks/useCustomerOnboardingActions.ts`.
- Direct SQL · update `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `28000`, `42501`, `no_linked_human`, `not_authenticated`, `profile_fields_required`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759).
- Test references · `src/security/legalRiskTranche1Migration.test.ts`, `supabase/tests/100_customer_write_permissions.test.sql`.
