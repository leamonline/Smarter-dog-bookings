# Database routines · 6

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0251

**`public.settle_square_deposit_refund(uuid,text,text,text,int)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Reconcile Square refund evidence with the refund attempt. [Workflow](../workflows/money.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_payment_id uuid, p_square_refund_id text, p_square_status text, p_error text, p_amount_pence integer optional`. Result · `jsonb`.

- Referenced by `supabase/functions/_shared/squareDepositRefund.ts`, `supabase/functions/square-deposit-refund/handler.ts`, `supabase/functions/square-deposit-staff/handler.ts`, `supabase/functions/square-deposit-webhook/handler.ts`.
- Direct SQL · from `public.bookings`, `public.deposit_payments` · update `public.bookings`, `public.deposit_payments`.
- Calls · no further repository routine identified.
- Failure indicators · `not_found`, `partial_refund`, `refund_rejected`, `square_unreachable`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261212153400) → grant execute service_role (20261212153400).
- Test references · `supabase/functions/square-deposit-refund/handler.test.ts`, `supabase/functions/square-deposit-staff/handler.test.ts`, `supabase/functions/square-deposit-webhook/handler.test.ts`, `supabase/tests/266_square_deposit_payments.test.sql`.

### RPC0252

**`public.settle_staff_collection_notice(uuid,text,text,bool)`** · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql`

Record the result of an earlier collection-notice claim. [Workflow](../workflows/salon-day.md)

Reachable · application or service path with the stated role and record requirements. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_attempt_id uuid, p_state text, p_provider_id text, p_recorded boolean`. Result · `boolean`.

- Referenced by `supabase/functions/_shared/staffCollectionClaim.ts`.
- Direct SQL · update `public.staff_collection_notice_claims`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261128120000) → grant execute service_role (20261128120000).
- Test references · `supabase/tests/268_staff_collection_notice_claims.test.sql`.

### RPC0253

**`public.slots_are_hhmm(text[])`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

Check the time format of preferred and blocked starts. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_slots text[]`. Result · `boolean`.

- Referenced by  CHECK on humans preferred_slots and blocked_slots in `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`.
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260714120000) → revoke all public, anon (20260714134037) → grant execute authenticated, service_role (20260714134037). Later attributes · `supabase/migrations/20260819170000_pin_search_path_slots_and_deposit_reference.sql`
- Test references · `src/security/humanBookingRulesMigration.test.ts`, `supabase/tests/130_human_booking_rules_permissions.test.sql`.

### RPC0254

**`public.staff_approve_emergency_notifications(uuid,uuid[])`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Approve emergency notifications for the affected visits. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_closure_id uuid, p_visit_ids uuid[] optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `staffApproveEmergencyNotifications` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.emergency_closure_visits`, `public.emergency_closures` · insert into `public.emergency_closure_events` · update `public.emergency_closures`, `smarter_dog_private.emergency_rebooking_notifications`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `40001`, `42501`, `P0002`, `emergency_closure_not_active`, `emergency_closure_not_found`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000) → grant execute authenticated (20261215110000).
- Test references · `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql`.

### RPC0255

**`public.staff_customer_cancellation_history(uuid)`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

Read cancellation history for a customer under staff authority. [Workflow](../workflows/changes.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_human_id uuid`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/cancellationHistoryRepo.ts` · Wrapper candidates · `getCancellationHistory` · `src/components/modals/human-card/CancellationHistoryPanel.tsx`.
- Direct SQL · from `smarter_dog_private.late_cancellation_history`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`, `staff_only`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated,service_role (20261001160000) → grant execute authenticated (20261001160000).
- Test references · `supabase/tests/235_late_cancellation_history.test.sql`.

### RPC0256

**`public.staff_customer_no_show_history(uuid)`** · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql`

Read no-show history separately from cancellations. [Workflow](../workflows/changes.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_human_id uuid`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/noShowHistoryRepo.ts` · Wrapper candidates · `getNoShowHistory` · `src/components/modals/human-card/NoShowHistoryPanel.tsx`.
- Direct SQL · from `public.bookings`, `smarter_dog_private.policy_milestones` · join `public.dogs`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0346](database-7.md#rpc0346) `smarter_dog_private.no_show_count`.
- Failure indicators · `42501`, `staff_only`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261124200000) → grant execute authenticated (20261124200000) → revoke all public, anon, authenticated, service_role (20261130210000) → grant execute authenticated (20261130210000).
- Test references · `supabase/tests/235_late_cancellation_history.test.sql`, `supabase/tests/267_same_day_cancellation_is_no_show.test.sql`, `supabase/tests/272_no_show_window_through_london_today.test.sql`.

### RPC0257

**`public.staff_emergency_rebook_visit(uuid,date,jsonb,bool,text)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Apply a replacement appointment with staff authority. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_affected_visit_id uuid, p_target_date date, p_allocations jsonb, p_capacity_override boolean optional, p_note text optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `staffEmergencyRebookVisit` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.bookings`, `public.dogs`, `public.emergency_closure_visits`, `public.emergency_closures` · insert into `public.bookings`, `public.emergency_closure_events` · update `public.bookings`, `public.emergency_closure_visits`, `public.salon_todos`, `smarter_dog_private.emergency_rebooking_invitations`, `smarter_dog_private.emergency_rebooking_notifications`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0328](database-7.md#rpc0328) `smarter_dog_private.emergency_rebooking_maybe_auto_release`.
- Failure indicators · `22023`, `40001`, `42501`, `P0002`, `SDC04`, `affected_visit_already_resolved`, `affected_visit_not_found`, `cannot_rebook_onto_closed_date`, `emergency_visit_already_changed`, `invalid_staff_emergency_rebook_payload`, `replacement_visit_mismatch`. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000) → grant execute authenticated (20261215110000).
- Test references · `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.

### RPC0258

**`public.staff_mark_emergency_visit_manual_assistance(uuid,text)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Flag the affected visit as needing staff help. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_affected_visit_id uuid, p_note text optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `staffMarkEmergencyVisitManualAssistance` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.dogs`, `public.emergency_closure_visits`, `public.emergency_closures`, `public.humans` · insert into `public.emergency_closure_events` · update `public.emergency_closure_visits`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0327](database-7.md#rpc0327) `smarter_dog_private.emergency_rebooking_followup_todo`.
- Failure indicators · `40001`, `42501`, `P0002`, `affected_visit_already_resolved`, `affected_visit_not_found`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000) → grant execute authenticated (20261215110000).
- Test references · `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.

### RPC0259

**`public.staff_reenable_whatsapp_number(text,uuid[],timestamptz,text)`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

Restore WhatsApp contact only after checking the exact affected set, last stop and staff note. [Workflow](../workflows/messaging.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_phone text, p_human_ids uuid[], p_last_stop_at timestamptz, p_permission_note text`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `reenableWhatsappNumber` · `src/supabase/repositories/whatsappOptOutRepo.ts`.
- Direct SQL · from `public.humans`, `public.whatsapp_conversations` · insert into `public.whatsapp_opt_out_reenables` · update `public.humans`, `public.whatsapp_conversations`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0297](database-6.md#rpc0297) `public.whatsapp_phone_key`.
- Failure indicators · `42501`, `P0001`, `invalid_phone`, `nothing_to_reenable`, `permission_note_required`, `reenable_scope_changed`. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261014120000) → revoke all anon (20261014120000) → grant execute authenticated (20261014120000).
- Test references · `src/components/modals/HumanCardModal.component.test.jsx`, `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.component.test.jsx`, `src/engine/whatsappReenableContract.test.ts`, `src/security/whatsappOptOutFollowupsMigration.test.ts`, `src/security/whatsappReenableIsolation.test.ts`.

### RPC0260

**`public.staff_refund_booking_deposit(uuid,text)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Record a staff deposit refund decision. Provider settlement remains a separate step. [Workflow](../workflows/money.md)

Unknown · staff handler exists but no first-party caller was located. Check the operator integration and the IOS_DEPOSITS_ENABLED waiver gate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_booking_id uuid, p_reason text`. Result · `jsonb`.

- Referenced by `supabase/functions/square-deposit-staff/handler.ts`.
- Direct SQL · from `public.deposit_payments` · update `public.deposit_payments`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `42501`, `P0001`, `deposit_not_refundable`, `refund_reason_must_be_1_to_500_characters`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261212153400) → grant execute authenticated (20261212153400).
- Test references · `supabase/functions/square-deposit-staff/handler.test.ts`, `supabase/tests/266_square_deposit_payments.test.sql`.

### RPC0261

**`public.staff_reschedule_delivery(uuid,text,jsonb)`** · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql`

Claim or update delivery work associated with a staff move. [Workflow](../workflows/changes.md)

Gated · VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED is off by default. STAFF_RESCHEDULE_NOTIFICATION_ROUTE is unset for dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_operation_id uuid, p_action text, p_input jsonb`. Result · `jsonb`.

- Referenced by `supabase/functions/sms-send/handler.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-send/handler.ts`, `supabase/functions/whatsapp-send/staffReschedule.ts`.
- Direct SQL · from `public.bookings`, `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations` · join `public.bookings` · update `smarter_dog_private.staff_reschedule_attempt_events`, `smarter_dog_private.staff_reschedule_intents`. Other effects or returns · `return null`.
- Calls · [RPC0360](database-8.md#rpc0360) `smarter_dog_private.staff_reschedule_has_unresolved_predecessor`.
- Failure indicators · `22023`, `invalid_staff_reschedule_delivery_action`, `invalid_staff_reschedule_delivery_outcome`. Concurrency and retry evidence · `for update`, `p_operation_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211102200) → grant execute service_role (20261211102200) → revoke all public, anon, authenticated, service_role (20261213160000) → grant execute service_role (20261213160000).
- Test references · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`.

### RPC0262

**`public.staff_reschedule_notification(uuid,text,jsonb)`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

Apply the staff action and persist the associated notification intent. [Workflow](../workflows/changes.md)

Gated · VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED is off by default. STAFF_RESCHEDULE_NOTIFICATION_ROUTE is unset for dispatch. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_operation_id uuid, p_action text, p_input jsonb`. Result · `jsonb`.

- Referenced by `src/supabase/hooks/useTodos.ts`, `src/supabase/staffRescheduleNotification.ts`, `supabase/functions/whatsapp-send/staffReschedule.ts`.
- Direct SQL · from `public.booking_change_requests`, `public.booking_visits`, `public.bookings`, `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations` · join `smarter_dog_private.staff_reschedule_operations` · update `public.bookings`.
- Calls · [RPC0073](database-2.md#rpc0073) `public.decide_customer_override_reschedule_request` · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0345](database-7.md#rpc0345) `smarter_dog_private.move_staff_booking_with_notification` · [RPC0351](database-8.md#rpc0351) `smarter_dog_private.queue_staff_reschedule` · [RPC0365](database-8.md#rpc0365) `smarter_dog_private.undo_staff_booking_move_with_notification`.
- Failure indicators · `22023`, `40001`, `42501`, `P0002`, `invalid_staff_booking_edit`, `invalid_staff_reschedule_action`, `staff_required`, `staff_reschedule_not_found`, `staff_reschedule_stale`. Concurrency and retry evidence · `for update`, `p_operation_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211102200) → grant execute authenticated (20261211102200).
- Test references · `supabase/functions/whatsapp-send/staffReschedule.test.ts`, `supabase/tests/175_customer_override_reschedule_approval.test.sql`, `supabase/tests/282_staff_reschedule_notification_intents.test.sql`.

### RPC0263

**`public.staff_reschedule_reconciliation(text,jsonb)`** · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql`

Resolve a delivery that requires staff evidence without moving the dog again. [Workflow](../workflows/changes.md)

Gated · VITE_STAFF_RESCHEDULE_NOTIFICATIONS_ENABLED is off by default. STAFF_RESCHEDULE_NOTIFICATION_ROUTE is unset for dispatch. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_action text, p_input jsonb`. Result · `jsonb`.

- Referenced by `src/supabase/staffRescheduleReconciliation.ts`.
- Direct SQL · from `public.bookings`, `public.dogs`, `smarter_dog_private.staff_reschedule_intents`, `smarter_dog_private.staff_reschedule_operations` · insert into `smarter_dog_private.staff_reschedule_reviews` · join `public.bookings`, `public.humans`, `smarter_dog_private.staff_reschedule_operations` · update `smarter_dog_private.staff_reschedule_intents`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0361](database-8.md#rpc0361) `smarter_dog_private.staff_reschedule_sms_failure`.
- Failure indicators · `22023`, `40001`, `42501`, `invalid_staff_reschedule_review`, `staff_required`, `staff_reschedule_review_changed`, `staff_reschedule_review_requires_evidence_and_reason`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261211111932) → grant execute authenticated (20261211111932) → revoke all public, anon, authenticated, service_role (20261213160000) → grant execute authenticated (20261213160000).
- Test references · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`, `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql`.

### RPC0264

**`public.staff_resolve_emergency_visit(uuid,text,text,bool)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Record the resolution of an affected visit. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_affected_visit_id uuid, p_outcome text, p_note text, p_cancel_original_as_salon boolean optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `staffResolveEmergencyVisit` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.bookings`, `public.emergency_closure_visits`, `public.emergency_closures` · insert into `public.emergency_closure_events` · update `public.bookings`, `public.emergency_closure_visits`, `public.salon_todos`, `smarter_dog_private.emergency_rebooking_invitations`, `smarter_dog_private.emergency_rebooking_notifications`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0328](database-7.md#rpc0328) `smarter_dog_private.emergency_rebooking_maybe_auto_release`.
- Failure indicators · `22023`, `42501`, `P0002`, `affected_visit_not_found`, `emergency_resolution_note_required`, `emergency_visit_still_booked_on_closed_date`, `invalid_emergency_resolution_outcome`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000) → grant execute authenticated (20261215110000).
- Test references · `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.

### RPC0265

**`public.staff_retry_or_reconcile_emergency_notification(uuid,text,jsonb)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Retry a known failed emergency notice or reconcile uncertain delivery. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_notification_id uuid, p_action text, p_input jsonb optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `staffRetryOrReconcileEmergencyNotification` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.emergency_closure_visits`, `public.emergency_closures`, `public.humans`, `smarter_dog_private.emergency_rebooking_notifications` · insert into `public.emergency_closure_events` · update `smarter_dog_private.emergency_rebooking_notifications`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `40001`, `42501`, `P0002`, `invalid_notification_review_action`, `notification_cannot_be_suppressed`, `notification_not_awaiting_reconciliation`, `notification_not_found`, `notification_target_resolved`, `only_failed_notifications_can_be_retried`, `reconciliation_requires_evidence_and_reason`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215110000) → grant execute authenticated (20261215110000).
- Test references · `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`.

### RPC0266

**`public.staff_waive_booking_deposit(uuid,text)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Record a staff waiver of the booking deposit. [Workflow](../workflows/money.md)

Unknown · staff handler exists but no first-party caller was located. Check the operator integration and the IOS_DEPOSITS_ENABLED waiver gate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_booking_id uuid, p_reason text`. Result · `jsonb`.

- Referenced by `supabase/functions/square-deposit-staff/handler.ts`.
- Direct SQL · from `public.bookings`, `public.deposit_payments` · insert into `public.deposit_payments` · join `public.dogs` · update `public.bookings`, `public.deposit_payments`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `42501`, `P0001`, `P0002`, `booking_not_found`, `deposit_already_taken`, `deposit_charge_in_progress`, `waiver_reason_must_be_1_to_500_characters`. Concurrency and retry evidence · `for update`, `idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261212153400) → grant execute authenticated (20261212153400).
- Test references · `supabase/functions/square-deposit-staff/handler.test.ts`, `supabase/tests/266_square_deposit_payments.test.sql`.

### RPC0267

**`public.staff_whatsapp_number_opt_out_scope(text)`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

Return the affected humans and stop evidence for a proposed number-wide change. [Workflow](../workflows/messaging.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_phone text`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `getWhatsappNumberOptOutScope` · `src/supabase/repositories/whatsappOptOutRepo.ts`.
- Direct SQL · from `public.humans`, `public.whatsapp_conversations`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0297](database-6.md#rpc0297) `public.whatsapp_phone_key`.
- Failure indicators · `42501`, `P0001`, `invalid_phone`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261014120000) → revoke all anon (20261014120000) → grant execute authenticated (20261014120000).
- Test references · `src/components/modals/HumanCardModal.component.test.jsx`, `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.component.test.jsx`, `src/engine/whatsappReenableContract.test.ts`, `src/security/whatsappReenableIsolation.test.ts`, `src/supabase/repositories/whatsappOptOutRepo.test.ts`.

### RPC0268

**`public.stamp_booking_deposit()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Stamp the legacy deposit requirement, reference and deadline at booking. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0066](triggers.md#trigger0066) · [TRIGGER0067](triggers.md#trigger0067).
- Direct SQL · from `public.booking_visits`, `public.dogs` · join `public.humans`. Other effects or returns · `may set NEW.deposit_due_by`, `may set NEW.deposit_reference`, `may set NEW.deposit_required`, `return new`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0075](database-2.md#rpc0075) `public.deposit_due_by_for` · [RPC0077](database-2.md#rpc0077) `public.deposit_reference_for`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260714120000) → revoke all public, anon, authenticated (20260726144002).
- Test references · no direct test reference located.

### RPC0269

**`public.stamp_opt_out_timestamps()`** · `supabase/migrations/20260505210721_humans_opt_out_columns.sql`

Maintain the opt-out timestamps as contact choices change. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0093](triggers.md#trigger0093).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.email_opted_out_at`, `may set NEW.sms_opted_out_at`, `may set NEW.whatsapp_opted_out_at`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000). Later attributes · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql`
- Test references · no direct test reference located.

### RPC0270

**`public.submit_customer_signup(jsonb,jsonb)`** · `supabase/migrations/20261206154954_cross_breed_signup.sql`

Submit the completed signup for staff review. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_owner jsonb, p_dogs jsonb`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `submitCustomerSignup` · `src/supabase/hooks/useCustomerOnboardingActions.ts`.
- Direct SQL · from `public.humans` · insert into `public.dogs`, `public.signup_dog_photos` · update `public.humans`.
- Calls · [RPC0036](database-1.md#rpc0036) `public.canonical_single_breed_size` · [RPC0078](database-2.md#rpc0078) `public.derive_canonical_dog_size`.
- Failure indicators · `28000`, `P0001`, `not_authenticated`, `signup_not_pending`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260902150000) → revoke all anon (20260902150000) → revoke all authenticated (20260902150000) → grant execute authenticated (20260902150000) → revoke all public (20261004121000) → revoke all anon (20261004121000) → revoke all authenticated (20261004121000) → grant execute authenticated (20261004121000).
- Test references · `src/security/signupClaimsMigration.test.ts`, `supabase/tests/100_customer_write_permissions.test.sql`, `supabase/tests/184_signup_claims_existing_customer.test.sql`, `supabase/tests/262_signup_unknown_dog_age.test.sql`, `supabase/tests/275_cross_breed_signup.test.sql`.

### RPC0271

**`public.suggest_conversation_closures()`** · `supabase/migrations/20261020100000_status_vocabulary_stragglers.sql`

Identify conversations that may be ready for closure. [Workflow](../workflows/messaging.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `table(conversation_id uuid, reason text)`.

- Referenced by [CRON0018](jobs.md#cron0018).
- Direct SQL · from `public.bookings` · update `public.whatsapp_conversations`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260520200000) → grant execute service_role (20260520200000) → revoke execute anon, authenticated, public (20260615170000) → revoke all public, anon, authenticated (20261020100000) → grant execute service_role (20261020100000).
- Test references · `supabase/tests/255_status_vocabulary_stragglers.test.sql`.

### RPC0272

**`public.supersede_drafts_on_conversation_close()`** · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql`

Retire outstanding draft replies when a conversation closes. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0113](triggers.md#trigger0113).
- Direct SQL · update `public.whatsapp_drafts`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615170000).
- Test references · no direct test reference located.

### RPC0273

**`public.supersede_drafts_on_new_inbound()`** · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql`

Retire stale draft replies when a newer message arrives. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0127](triggers.md#trigger0127).
- Direct SQL · update `public.whatsapp_drafts`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615170000).
- Test references · no direct test reference located.

### RPC0274

**`public.sync_booking_visit_completion(uuid)`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

Synchronise the completion state of a visit. [Workflow](../workflows/salon-day.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `text`.

- Referenced by [RPC0276](database-6.md#rpc0276) · [RPC0277](database-6.md#rpc0277).
- Direct SQL · from `public.booking_visits`, `public.bookings` · update `public.booking_visits`. Other effects or returns · `return null`.
- Calls · [RPC0090](database-2.md#rpc0090) `public.emit_booking_visit_event`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144006).
- Test references · no direct test reference located.

### RPC0275

**`public.sync_legacy_booking_visit()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Keep legacy appointment membership and visit state in step. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0071](triggers.md#trigger0071).
- Direct SQL · no named application table operation matched. Other effects or returns · `return null`.
- Calls · [RPC0198](database-4.md#rpc0198) `public.recompute_legacy_booking_visit`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0276

**`public.sync_visit_completion_from_child()`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

Recalculate visit completion following a child booking change. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0072](triggers.md#trigger0072).
- Direct SQL · no named application table operation matched. Other effects or returns · `return null`.
- Calls · [RPC0274](database-6.md#rpc0274) `public.sync_booking_visit_completion`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0277

**`public.sync_visit_completion_on_confirmation()`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

Check for completion when a visit is confirmed. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0031](triggers.md#trigger0031).
- Direct SQL · no named application table operation matched. Other effects or returns · `return null`.
- Calls · [RPC0274](database-6.md#rpc0274) `public.sync_booking_visit_completion`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0278

**`public.sync_whatsapp_conversation_last_message()`** · `supabase/migrations/20260623120000_whatsapp_last_message.sql`

Refresh the conversation's last-message information. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0128](triggers.md#trigger0128).
- Direct SQL · update `public.whatsapp_conversations`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260625120000).
- Test references · `src/security/triggerFunctionGrants.test.ts`.

### RPC0279

**`public.sync_whatsapp_conversation_last_outbound()`** · `supabase/migrations/20260427145146_whatsapp_last_outbound_at.sql`

Refresh the last outbound information following a send. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0130](triggers.md#trigger0130).
- Direct SQL · update `public.whatsapp_conversations`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0280

**`public.update_booking_rules(jsonb)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Validate and persist staff changes to the booking rules. [Workflow](../workflows/booking.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_owner`.
Inputs · `p_rules jsonb`. Result · `jsonb`.

- Referenced by `src/supabase/client.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `updateBookingRules` · `src/components/layout/StaffRoutes.jsx`, `src/supabase/hooks/useBookingPolicyRuntime.ts`, `src/supabase/hooks/useSalonConfig.ts`.
- Direct SQL · from `public.booking_deposit_bank_instruction_versions`, `public.booking_policy_settings`, `public.booking_terms_publication_versions` · insert into `public.booking_deposit_bank_instruction_versions`, `public.booking_policy_settings_audit`, `public.booking_terms_publication_versions` · update `public.booking_policy_settings`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0061](database-2.md#rpc0061) `public.current_booking_rules` · [RPC0341](database-7.md#rpc0341) `smarter_dog_private.is_owner` · [RPC0347](database-7.md#rpc0347) `smarter_dog_private.normalise_booking_terms_url`.
- Failure indicators · `22023`, `42501`, `P0001`, `terms_publication_required_active`. Concurrency and retry evidence · `for update`, `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001).
- Test references · `e2e/settings-tabs.spec.ts`, `src/security/bookingPolicyRulesMigration.test.ts`, `src/supabase/hooks/useBookingPolicyRuntime.component.test.tsx`, `supabase/tests/145_booking_policy_rules.test.sql`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.

### RPC0281

**`public.update_customer_contact_details(text,text,text,text,text,bool,text,text,text)`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

Update the signed-in customer's contact information. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_name text, p_surname text, p_address text, p_postcode text optional, p_email text optional, p_whatsapp boolean optional, p_fb text optional, p_insta text optional, p_tiktok text optional`. Result · `table ( id uuid, name text, surname text, address text, postcode text, email text, whatsapp boolean, fb text, insta text, tiktok text )`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `updateCustomerContactDetails` · `src/supabase/hooks/useCustomerDashboardData.ts`.
- Direct SQL · update `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `28000`, `42501`, `no_linked_human`, `not_authenticated`, `profile_fields_required`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759).
- Test references · `src/components/customer/CustomerDashboard.profileSave.writePath.component.test.jsx`, `src/security/legalRiskTranche1Migration.test.ts`, `supabase/tests/100_customer_write_permissions.test.sql`, `supabase/tests/294_mcp_oauth_isolation.test.sql`.

### RPC0282

**`public.update_customer_dog(uuid,text,text,text,text)`** · `supabase/migrations/20270102030000_customer_breed_change_size_review.sql`

Update a dog available to the signed-in customer. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_dog_id uuid, p_name text, p_breed text optional, p_size text optional, p_dob text optional`. Result · `table ( id uuid, name text, breed text, size text, reported_size text, dob text, human_id uuid )`.

- Referenced by `ios/SmarterDog/SupabaseDogsClient.swift`, `src/supabase/rpc.ts` · Wrapper candidates · `updateCustomerDog` · `src/supabase/repositories/dogsRepo.ts`.
- Direct SQL · from `public.dogs`, `public.humans` · update `public.dogs`.
- Calls · [RPC0078](database-2.md#rpc0078) `public.derive_canonical_dog_size`.
- Failure indicators · `22023`, `28000`, `42704`, `dog_not_found`, `invalid_size`, `name_required`, `no_linked_human`, `not_authenticated`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759) → revoke all public (20260727120000) → revoke all anon (20260727120000) → revoke all authenticated (20260727120000) → grant execute authenticated (20260727120000).
- Test references · `src/security/legalRiskTranche1Migration.test.ts`, `src/security/pregnancyGate.test.ts`, `src/supabase/repositories/dogsRepo.test.ts`, `supabase/tests/100_customer_write_permissions.test.sql`, `supabase/tests/239_dog_size_check_todo.test.sql`.

### RPC0283

**`public.update_modified_column()`** · `supabase/migrations/20260330095121_initial_schema.sql`

Refresh the row's modification timestamp. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0002](triggers.md#trigger0002) · [TRIGGER0014](triggers.md#trigger0014) · [TRIGGER0021](triggers.md#trigger0021) · [TRIGGER0025](triggers.md#trigger0025) · [TRIGGER0037](triggers.md#trigger0037) · [TRIGGER0075](triggers.md#trigger0075) · [TRIGGER0077](triggers.md#trigger0077) · [TRIGGER0079](triggers.md#trigger0079) · [TRIGGER0083](triggers.md#trigger0083) · [TRIGGER0085](triggers.md#trigger0085) · [TRIGGER0087](triggers.md#trigger0087) · [TRIGGER0088](triggers.md#trigger0088) · [TRIGGER0089](triggers.md#trigger0089) · [TRIGGER0090](triggers.md#trigger0090) · [TRIGGER0094](triggers.md#trigger0094) · [TRIGGER0102](triggers.md#trigger0102) · [TRIGGER0103](triggers.md#trigger0103) · [TRIGGER0107](triggers.md#trigger0107) · [TRIGGER0112](triggers.md#trigger0112) · [TRIGGER0119](triggers.md#trigger0119) · [TRIGGER0122](triggers.md#trigger0122) · [TRIGGER0132](triggers.md#trigger0132) · [TRIGGER0133](triggers.md#trigger0133).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`, `sets NEW.updated_at`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0284

**`public.update_staff_booking_visit(uuid,int,jsonb,uuid,text)`** · `supabase/migrations/20260726144007_staff_visit_write_commands.sql`

Change a staff visit through the applicable policy command. [Workflow](../workflows/booking.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_expected_revision integer, p_changes jsonb, p_idempotency_key uuid, p_reason text`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `updateStaffBookingVisit` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0366](database-8.md#rpc0366) `smarter_dog_private.update_staff_visit_dispatch`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `p_expected_revision`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144007) → revoke all anon (20260726144007) → revoke all authenticated (20260726144007) → grant execute authenticated (20260726144007).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0285

**`public.validate_booking_calendar(date,text)`** · `supabase/migrations/20260830120000_seat_blocked_reason.sql`

Check the requested date, grid and calendar exceptions. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_date date, p_slot text`. Result · `void`.

- Referenced by [RPC0091](database-2.md#rpc0091).
- Direct SQL · from `public.day_settings`.
- Calls · [RPC0003](database-1.md#rpc0003) `public.active_slots_for`.
- Failure indicators · `P0001`, `calendar_closed`, `past_cutoff`, `past_date`, `seat_blocked`, `unavailable`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260603140000) → revoke all public, anon, authenticated, service_role (20260702130000) → revoke all public, anon, authenticated, service_role (20260702170000) → revoke all public, anon, authenticated, service_role (20260826120000) → revoke all public, anon, authenticated, service_role (20260830120000).
- Test references · `src/engine/capacityTrigger.test.ts`, `src/security/supabaseSecurityReview.test.ts`, `supabase/tests/182_gate_reason_codes.test.sql`, `supabase/tests/229_day_settings_closures.test.sql`.

### RPC0286

**`public.validate_booking_capacity()`** · `supabase/migrations/20261206100000_cancelled_sibling_guard_joins_only.sql`

Enforce the final appointment capacity decision, including the staff exception and daily limit. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0068](triggers.md#trigger0068).
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.salon_config`. Other effects or returns · `may set NEW.staff_capacity_override`, `may set NEW.staff_capacity_override_at`, `may set NEW.staff_capacity_override_by`, `return new`.
- Calls · [RPC0003](database-1.md#rpc0003) `public.active_slots_for` · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0109](database-3.md#rpc0109) `public.get_max_seats_for_slot` · [RPC0117](database-3.md#rpc0117) `public.get_seats_needed` · [RPC0118](database-3.md#rpc0118) `public.get_seats_used` · [RPC0134](database-3.md#rpc0134) `public.has_large_dog` · [RPC0140](database-3.md#rpc0140) `public.is_large_dog_slot` · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0144](database-3.md#rpc0144) `public.large_dog_can_share`.
- Failure indicators · `SDC03`, `booking_visit_already_cancelled`, `capacity_2_2_1`, `daily_cap`, `large_dog_ineligible`, `slot_full`, `unavailable`. Concurrency and retry evidence · `is not distinct from`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260618143000) → revoke all public, anon, authenticated, service_role (20260702150000) → revoke all public, anon, authenticated, service_role (20260702170000) → revoke all public, anon, authenticated, service_role (20260712115759) → revoke all public, anon, authenticated, service_role (20260826120000). Later attributes · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql`, `supabase/migrations/20260616120000_capacity_trigger_security_definer.sql`
- Test references · `ios/AuthCoreTests/BookingModelsTests.swift`, `src/engine/capacityTrigger.test.ts`, `src/security/legalRiskTranche1Migration.test.ts`, `supabase/tests/010_booking_gates.test.sql`, `supabase/tests/035_capacity_behaviour.test.sql`.

### RPC0287

**`public.visit_actionability(uuid,text,timestamptz)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Determine whether a visit can be acted on in its present state. [Workflow](../workflows/changes.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_intent text, p_at timestamptz`. Result · `jsonb`.

- Referenced by [RPC0103](database-3.md#rpc0103) · [RPC0149](database-3.md#rpc0149) · [RPC0189](database-4.md#rpc0189) · [RPC0312](database-7.md#rpc0312).
- Direct SQL · from `public.booking_policy_settings`, `public.booking_visits` · join `public.booking_lineages`.
- Calls · [RPC0289](database-6.md#rpc0289) `public.visit_start_at`.
- Failure indicators · `22023`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144001) → grant execute service_role (20260726144001).
- Test references · `src/security/bookingPolicyProjectionsMigration.test.ts`, `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/145_booking_policy_rules.test.sql`.

### RPC0288

**`public.visit_rows(uuid)`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Identify the underlying appointment rows for a visit. [Workflow](../workflows/records.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `setof public.bookings`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144000).
- Test references · `src/security/bookingVisitFoundationMigration.test.ts`, `supabase/tests/140_booking_visit_foundation.test.sql`.

### RPC0289

**`public.visit_start_at(uuid)`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Convert the visit's start into an instant for time-based checks. [Workflow](../workflows/availability.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `timestamptz`.

- Referenced by [RPC0039](database-1.md#rpc0039) · [RPC0072](database-2.md#rpc0072) · [RPC0203](database-5.md#rpc0203) · [RPC0287](database-6.md#rpc0287) · [RPC0320](database-7.md#rpc0320) · [RPC0370](database-8.md#rpc0370).
- Direct SQL · from `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144000).
- Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.

### RPC0290

**`public.waive_late_cancellation(uuid,text)`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

Record a waiver against historical late cancellation evidence. [Workflow](../workflows/changes.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_incident_id uuid, p_reason text`. Result · `void`.

- Referenced by `src/supabase/repositories/cancellationHistoryRepo.ts` · Wrapper candidates · `waiveCancellation` · `src/components/modals/human-card/CancellationHistoryPanel.tsx`.
- Direct SQL · update `smarter_dog_private.late_cancellation_history`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `42501`, `incident_missing_or_already_waived`, `staff_only`, `waiver_reason_required`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated,service_role (20261001160000) → grant execute authenticated (20261001160000).
- Test references · `supabase/tests/235_late_cancellation_history.test.sql`.

### RPC0291

**`public.waive_visit_deposit_requirement(uuid,int,text,uuid)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Waive the visit deposit under the visit policy controls. [Workflow](../workflows/money.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `waiveVisitDepositRequirement` · no other non-test browser reference located.
- Direct SQL · from `public.booking_visit_deposits`, `public.booking_visits`, `public.customer_credit_reservations` · insert into `public.booking_financial_ledger`, `public.booking_policy_audit` · update `public.booking_visit_deposits`, `public.booking_visits`, `public.customer_credit_reservations`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0320](database-7.md#rpc0320) `smarter_dog_private.confirm_booking_visit_core` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `22023`, `not_found`, `policy_not_active`, `stale_review`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0292

**`public.whatsapp_conversation_apply_opt_out()`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

Apply an existing opt-out to the conversation. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0114](triggers.md#trigger0114).
- Direct SQL · update `public.humans`. Other effects or returns · `return null`.
- Calls · [RPC0297](database-6.md#rpc0297) `public.whatsapp_phone_key`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261014120000) → revoke all anon (20261014120000) → revoke all authenticated (20261014120000).
- Test references · `supabase/tests/244_whatsapp_number_opt_out.test.sql`.

### RPC0293

**`public.whatsapp_conversation_guard_stop()`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

Reject conversation changes that would bypass a stop. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `current_setting`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0115](triggers.md#trigger0115).
- Direct SQL · no named application table operation matched. Other effects or returns · `may set NEW.whatsapp_last_stop_at`, `may set NEW.whatsapp_opted_out_at`, `return new`.
- Calls · [RPC0297](database-6.md#rpc0297) `public.whatsapp_phone_key`.
- Failure indicators · `P0001`, `whatsapp_reenable_needs_permission`, `whatsapp_stop_record_fixed`, `whatsapp_stopped_number_fixed`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261014120000) → revoke all anon (20261014120000) → revoke all authenticated (20261014120000).
- Test references · `supabase/tests/244_whatsapp_number_opt_out.test.sql`.

### RPC0294

**`public.whatsapp_conversation_supersede_stop_acks()`** · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql`

Supersede obsolete acknowledgements when the stop state changes. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0116](triggers.md#trigger0116).
- Direct SQL · update `public.whatsapp_drafts`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261016120000) → revoke all anon (20261016120000) → revoke all authenticated (20261016120000).
- Test references · `src/security/whatsappOptOutFollowupsMigration.test.ts`, `supabase/tests/249_whatsapp_stop_applications.test.sql`.

### RPC0295

**`public.whatsapp_drafts_guard_stop_ack()`** · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql`

Restrict drafts that purport to acknowledge an opt-out. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0120](triggers.md#trigger0120) · [TRIGGER0121](triggers.md#trigger0121).
- Direct SQL · from `public.whatsapp_conversations`. Other effects or returns · `may set NEW.rejected_reason`, `may set NEW.state`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`, `whatsapp_stop_ack_not_stopped`. Concurrency and retry evidence · `for share`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261017120000) → revoke all anon (20261017120000) → revoke all authenticated (20261017120000).
- Test references · `src/security/whatsappStopAckGuardsMigration.test.ts`, `supabase/tests/250_whatsapp_stop_ack_guards.test.sql`.

### RPC0296

**`public.whatsapp_meta_failure_summary(text)`** · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql`

Summarise failure information from the Meta delivery path. [Workflow](../workflows/messaging.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_errors text`. Result · `text`.

- Referenced by [RPC0200](database-4.md#rpc0200) · [RPC0201](database-5.md#rpc0201).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261012120000) → grant execute service_role (20261012120000).
- Test references · `supabase/tests/242_notification_log_meta_failed_reconciliation.test.sql`.

### RPC0297

**`public.whatsapp_phone_key(text)`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

Derive the shared comparison key for a WhatsApp number. [Workflow](../workflows/messaging.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_phone text`. Result · `text`.

- Referenced by [RPC0046](database-1.md#rpc0046) · [RPC0136](database-3.md#rpc0136) · [RPC0137](database-3.md#rpc0137) · [RPC0259](database-6.md#rpc0259) · [RPC0267](database-6.md#rpc0267) · [RPC0292](database-6.md#rpc0292) · [RPC0293](database-6.md#rpc0293).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261014120000) → revoke all anon (20261014120000) → revoke all authenticated (20261014120000).
- Test references · `supabase/tests/244_whatsapp_number_opt_out.test.sql`.

### RPC0298

**`public.whatsapp_stop_attempt_started_at()`** · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql`

Determine when the acknowledgement attempt began. [Workflow](../workflows/messaging.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `timestamptz`.

- Referenced by no indexed direct caller.
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261017120000) → revoke all anon (20261017120000) → revoke all authenticated (20261017120000) → grant execute service_role (20261017120000).
- Test references · `src/security/whatsappStopAckGuardsMigration.test.ts`, `supabase/tests/250_whatsapp_stop_ack_guards.test.sql`.

### RPC0299

**`public.whatsapp_stop_marker_applied_at(text)`** · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql`

Determine when the stop marker was applied. [Workflow](../workflows/messaging.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_meta_message_id text`. Result · `timestamptz`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.whatsapp_stop_applications`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261017120000) → revoke all anon (20261017120000) → revoke all authenticated (20261017120000) → grant execute service_role (20261017120000).
- Test references · `src/security/whatsappStopAckGuardsMigration.test.ts`, `supabase/tests/250_whatsapp_stop_ack_guards.test.sql`.

### RPC0300

**`public.withdraw_customer_booking_change_request(uuid,uuid)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Withdraw a pending visit change request on the customer path. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_request_id uuid, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `withdrawCustomerBookingChangeRequest` · no other non-test browser reference located.
- Direct SQL · from `public.booking_change_requests`, `public.booking_visits` · insert into `public.booking_policy_audit` · update `public.booking_change_destination_reservations`, `public.booking_change_requests`, `public.booking_visits`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `no_customer_record`, `not_found`, `policy_not_active`. Concurrency and retry evidence · `for update`, `p_idempotency_key`, `p_request_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144004) → revoke all anon (20260726144004) → revoke all authenticated (20260726144004) → grant execute authenticated (20260726144004).
- Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`.
