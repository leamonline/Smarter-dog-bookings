# Explicit indexes

Ordered CREATE and DROP statements. Includes unique and partial predicates. Implicit primary and unique backing indexes are represented by their constraints in the [data model](../data-model.md).

### INDEX0001

**`public.app_messages_conversation_created_idx`** · `supabase/migrations/20261122170000_app_messaging.sql`

`create index if not exists app_messages_conversation_created_idx on public.app_messages (conversation_id, created_at desc)`

### INDEX0002

**`public.app_messages_customer_unread_idx`** · `supabase/migrations/20261122170000_app_messaging.sql`

`create index if not exists app_messages_customer_unread_idx on public.app_messages (conversation_id) where sender = 'staff' and customer_read_at is null`

### INDEX0003

**`public.app_messages_staff_unread_idx`** · `supabase/migrations/20261122170000_app_messaging.sql`

`create index if not exists app_messages_staff_unread_idx on public.app_messages (conversation_id) where sender = 'customer' and staff_read_at is null`

### INDEX0004

**`public.booking_capacity_audit_booking_id_idx`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

`create index if not exists booking_capacity_audit_booking_id_idx on public.booking_capacity_audit (booking_id)`

### INDEX0005

**`public.booking_capacity_audit_created_at_idx`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

`create index if not exists booking_capacity_audit_created_at_idx on public.booking_capacity_audit (created_at desc)`

### INDEX0006

**`public.booking_change_destinations_request_revision_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_change_destinations_request_revision_idx on public.booking_change_destination_reservations (request_id, proposal_revision desc, id)`

### INDEX0007

**`public.booking_change_one_held_destination`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_change_one_held_destination on public.booking_change_destination_reservations(request_id) where state = 'held'`

### INDEX0008

**`public.booking_change_requests_one_open_per_visit`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_change_requests_one_open_per_visit on public.booking_change_requests(source_visit_id) where status in ('pending_staff','waiting_customer')`

### INDEX0009

**`public.booking_change_requests_pending_staff_queue_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_change_requests_pending_staff_queue_idx on public.booking_change_requests (received_at, id, source_visit_id) where status = 'pending_staff'`

### INDEX0010

**`public.booking_change_requests_proposed_received_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_change_requests_proposed_received_idx on public.booking_change_requests (proposed_visit_id, received_at, id) where proposed_visit_id is not null`

### INDEX0011

**`public.booking_change_requests_source_received_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_change_requests_source_received_idx on public.booking_change_requests (source_visit_id, received_at, id)`

### INDEX0012

**`public.booking_change_requests_target_booking_idx`** · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql`

`create index if not exists booking_change_requests_target_booking_idx on public.booking_change_requests(target_booking_id) where target_booking_id is not null`

### INDEX0013

**`public.booking_deposit_money_recon_one_open`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_deposit_money_recon_one_open on public.booking_deposit_money_reconciliations(visit_id) where state = 'open'`

### INDEX0014

**`public.booking_deposit_money_recon_open_idx`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

`create index if not exists booking_deposit_money_recon_open_idx on public.booking_deposit_money_reconciliations (visit_id) where state = 'open'`

### INDEX0015

**`public.booking_deposit_recon_visit_time_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_deposit_recon_visit_time_idx on public.booking_deposit_money_reconciliations (visit_id, opened_at, id)`

### INDEX0016

**`public.booking_deposit_transfer_one_active_source`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_deposit_transfer_one_active_source on public.booking_deposit_transfer_reservations(source_visit_id) where state = 'held'`

### INDEX0017

**`public.booking_deposit_transfer_one_source_per_destination`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_deposit_transfer_one_source_per_destination on public.booking_deposit_transfer_reservations(destination_visit_id)`

### INDEX0018

**`public.booking_deposit_transfer_one_use_per_satisfaction`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_deposit_transfer_one_use_per_satisfaction on public.booking_deposit_transfer_reservations(source_satisfaction_event_id)`

### INDEX0019

**`public.booking_events_visit_id_idx`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

`create index if not exists booking_events_visit_id_idx on public.booking_events(visit_id) where visit_id is not null`

### INDEX0020

**`public.booking_events_visit_outcome_unique`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

`create unique index if not exists booking_events_visit_outcome_unique on public.booking_events(outcome_key) where outcome_key is not null`

### INDEX0021

**`public.booking_financial_ledger_human_kind_idx`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create index booking_financial_ledger_human_kind_idx on public.booking_financial_ledger(human_id, event_kind)`

### INDEX0022

**`public.booking_financial_ledger_one_refund_settlement`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_financial_ledger_one_refund_settlement on public.booking_financial_ledger(settles_event_id) where event_kind in ('refund_paid','refund_cancelled')`

### INDEX0023

**`public.booking_financial_ledger_refund_due_idx`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

`create index if not exists booking_financial_ledger_refund_due_idx on public.booking_financial_ledger (human_id, visit_id) where event_kind = 'refund_due'`

### INDEX0024

**`public.booking_financial_ledger_refund_due_time_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_financial_ledger_refund_due_time_idx on public.booking_financial_ledger (due_at, id) where event_kind = 'refund_due'`

### INDEX0025

**`public.booking_financial_ledger_related_visit_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_financial_ledger_related_visit_idx on public.booking_financial_ledger (related_visit_id, recorded_at, id) where related_visit_id is not null`

### INDEX0026

**`public.booking_financial_ledger_settles_idx`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

`create index if not exists booking_financial_ledger_settles_idx on public.booking_financial_ledger (settles_event_id) where settles_event_id is not null`

### INDEX0027

**`public.booking_financial_ledger_visit_idx`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create index booking_financial_ledger_visit_idx on public.booking_financial_ledger(visit_id, recorded_at, id)`

### INDEX0028

**`public.booking_incident_audit_incident_time_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_incident_audit_incident_time_idx on public.booking_policy_incident_audit (incident_id, occurred_at, id)`

### INDEX0029

**`public.booking_late_deposit_one_open`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_late_deposit_one_open on public.booking_late_deposit_satisfaction_requests(visit_id) where state = 'pending'`

### INDEX0030

**`public.booking_payment_history_booking_id_idx`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

`create index booking_payment_history_booking_id_idx on public.booking_payment_history (booking_id, id desc)`

### INDEX0031

**`public.booking_policy_audit_visit_idx`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create index booking_policy_audit_visit_idx on public.booking_policy_audit(visit_id, occurred_at, id)`

### INDEX0032

**`public.booking_policy_incidents_human_date_idx`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create index booking_policy_incidents_human_date_idx on public.booking_policy_incidents(human_id, appointment_date) where waived_at is null`

### INDEX0033

**`public.booking_service_prepay_recon_open_idx`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

`create index if not exists booking_service_prepay_recon_open_idx on public.booking_service_prepayment_reconciliations (visit_id) where state = 'open'`

### INDEX0034

**`public.booking_service_prepayment_one_open`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_service_prepayment_one_open on public.booking_service_prepayment_reconciliations(visit_id) where state = 'open'`

### INDEX0035

**`public.booking_service_recon_visit_time_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_service_recon_visit_time_idx on public.booking_service_prepayment_reconciliations (visit_id, opened_at, id)`

### INDEX0036

**`public.booking_visit_deposits_awaiting_idx`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

`create index if not exists booking_visit_deposits_awaiting_idx on public.booking_visit_deposits (due_at) where state in ('awaiting_terms','awaiting_payment')`

### INDEX0037

**`public.booking_visit_deposits_v1_reference_unique`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index booking_visit_deposits_v1_reference_unique on public.booking_visit_deposits(customer_payment_reference) where origin = 'visit_v1' and customer_payment_reference is not null`

### INDEX0038

**`public.booking_visit_service_payments_visit_revision_idx`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create index booking_visit_service_payments_visit_revision_idx on public.booking_visit_service_payments (visit_id, bill_revision desc)`

### INDEX0039

**`public.booking_visits_active_confirmed_date_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_visits_active_confirmed_date_idx on public.booking_visits (booking_date, id, human_id) where lifecycle_state = 'active' and confirmation_state = 'confirmed'`

### INDEX0040

**`public.booking_visits_date_lifecycle_idx`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

`create index if not exists booking_visits_date_lifecycle_idx on public.booking_visits (booking_date, lifecycle_state)`

### INDEX0041

**`public.booking_visits_human_date_idx`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create index if not exists booking_visits_human_date_idx on public.booking_visits(human_id, booking_date)`

### INDEX0042

**`public.booking_visits_human_lifecycle_date_idx`** · `supabase/migrations/20260726144010_booking_visit_data_quality.sql`

`create index if not exists booking_visits_human_lifecycle_date_idx on public.booking_visits (human_id, lifecycle_state, booking_date desc)`

### INDEX0043

**`public.booking_visits_legacy_compat_identity`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create unique index if not exists booking_visits_legacy_compat_identity on public.booking_visits(human_id, booking_date, legacy_compat_key) where runtime_generation = 'legacy_compat'`

### INDEX0044

**`public.booking_visits_lineage_revision`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create unique index if not exists booking_visits_lineage_revision on public.booking_visits(lineage_id, revision)`

### INDEX0045

**`public.booking_visits_one_active_lineage`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create unique index if not exists booking_visits_one_active_lineage on public.booking_visits(lineage_id) where lifecycle_state = 'active'`

### INDEX0046

**`public.booking_visits_one_cancellation_continuation`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create unique index if not exists booking_visits_one_cancellation_continuation on public.booking_visits(continues_cancelled_visit_id) where continues_cancelled_visit_id is not null`

### INDEX0047

**`public.booking_visits_one_replacement`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create unique index if not exists booking_visits_one_replacement on public.booking_visits(supersedes_visit_id) where supersedes_visit_id is not null`

### INDEX0048

**`public.booking_visits_staff_approval_queue_idx`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

`create index if not exists booking_visits_staff_approval_queue_idx on public.booking_visits (approval_state, booking_date, id) where lifecycle_state = 'active' and confirmation_state = 'unconfirmed'`

### INDEX0049

**`public.bookings_no_duplicate_dog_per_slot`** · `supabase/migrations/20260919090000_expand_booking_statuses.sql`

`create unique index bookings_no_duplicate_dog_per_slot on public.bookings (booking_date, slot, dog_id) where status <> all (array['Cancelled'::text, 'No-show'::text])`

### INDEX0050

**`public.bookings_one_active_per_dog_slot`** · `supabase/migrations/20260919090000_expand_booking_statuses.sql`

`create unique index bookings_one_active_per_dog_slot on public.bookings (dog_id, booking_date, slot) where status <> all (array['Cancelled'::text, 'No-show'::text, 'Completed'::text])`

### INDEX0051

**`public.bookings_one_dog_per_visit`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create unique index if not exists bookings_one_dog_per_visit on public.bookings(visit_id, dog_id) where visit_id is not null`

### INDEX0052

**`public.bookings_status_idx`** · `supabase/migrations/20260507132300_performance_indexes.sql`

`CREATE INDEX IF NOT EXISTS bookings_status_idx ON public.bookings (status)`

### INDEX0053

**`public.bookings_visit_id_idx`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

`create index if not exists bookings_visit_id_idx on public.bookings(visit_id)`

### INDEX0054

**`public.cancellation_recipient_claim`** · `supabase/migrations/20261213120000_cancellation_retry_claims.sql`

`create unique index cancellation_recipient_claim on public.notification_log (booking_id, cancellation_event_id, human_id) where cancellation_event_id is not null and ( status in ('pending','sent') or error_message like 'outcome unknown:%' or error_message like 'reaped:%' or error_message like 'Delivery unconfirmed:%' )`

### INDEX0055

**`public.customer_booking_rule_overrides_one_current`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

`create unique index customer_booking_rule_overrides_one_current on public.customer_booking_rule_overrides(human_id) where effective_to is null`

### INDEX0056

**`public.customer_trusted_contacts_owner_idx`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

`create index if not exists customer_trusted_contacts_owner_idx on public.customer_trusted_contacts (owner_human_id)`

### INDEX0057

**`public.deposit_payments_booking_id`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

`create index if not exists deposit_payments_booking_id on public.deposit_payments (booking_id)`

### INDEX0058

**`public.deposit_payments_one_live_per_booking`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

`create unique index if not exists deposit_payments_one_live_per_booking on public.deposit_payments (booking_id) where status in ('pending', 'completed', 'refund_due', 'refund_pending')`

### INDEX0059

**`public.deposit_payments_refund_idempotency_key`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

`create unique index if not exists deposit_payments_refund_idempotency_key on public.deposit_payments (refund_idempotency_key) where refund_idempotency_key is not null`

### INDEX0060

**`public.deposit_payments_square_payment_id`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

`create unique index if not exists deposit_payments_square_payment_id on public.deposit_payments (square_payment_id) where square_payment_id is not null`

### INDEX0061

**`public.deposit_payments_square_refund_id`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

`create unique index if not exists deposit_payments_square_refund_id on public.deposit_payments (square_refund_id) where square_refund_id is not null`

### INDEX0062

**`public.device_tokens_apns_token_key`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

`create unique index if not exists device_tokens_apns_token_key on public.device_tokens (apns_token)`

### INDEX0063

**`public.device_tokens_user_id_idx`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

`create index if not exists device_tokens_user_id_idx on public.device_tokens (user_id)`

### INDEX0064

**`public.emergency_closure_events_closure_time_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_closure_events_closure_time_idx on public.emergency_closure_events (closure_id, occurred_at desc, id desc)`

### INDEX0065

**`public.emergency_closure_reservations_closure_pos_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_closure_reservations_closure_pos_idx on public.emergency_closure_reservations (closure_id, position)`

### INDEX0066

**`public.emergency_closure_reservations_one_active_date`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create unique index if not exists emergency_closure_reservations_one_active_date on public.emergency_closure_reservations (reserved_date) where status = 'active'`

### INDEX0067

**`public.emergency_closure_visits_closure_resolution_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_closure_visits_closure_resolution_idx on public.emergency_closure_visits (closure_id, resolution_status)`

### INDEX0068

**`public.emergency_closure_visits_human_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_closure_visits_human_idx on public.emergency_closure_visits (human_id)`

### INDEX0069

**`public.emergency_closure_visits_original_visit_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_closure_visits_original_visit_idx on public.emergency_closure_visits (original_visit_id)`

### INDEX0070

**`public.emergency_closures_one_active_per_date`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create unique index if not exists emergency_closures_one_active_per_date on public.emergency_closures (closure_date) where status = 'active'`

### INDEX0071

**`public.emergency_closures_status_date_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_closures_status_date_idx on public.emergency_closures (status, closure_date desc)`

### INDEX0072

**`public.humans_customer_user_id_idx`** · `supabase/migrations/20260507132300_performance_indexes.sql`

`CREATE INDEX IF NOT EXISTS humans_customer_user_id_idx ON public.humans (customer_user_id) WHERE customer_user_id IS NOT NULL`

### INDEX0073

**`public.humans_phone_normalised_idx`** · `supabase/migrations/20261004120000_reconcile_humans_with_prod.sql`

`create index if not exists humans_phone_normalised_idx on public.humans (phone_normalised) where phone_normalised <> ''`

### INDEX0074

**`public.humans_phone_unique`** · `supabase/migrations/20261004120000_reconcile_humans_with_prod.sql`

`create unique index if not exists humans_phone_unique on public.humans (phone) where phone is not null and phone <> ''`

### INDEX0075

**`public.idx_ai_action_audit_conversation`** · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`

`create index if not exists idx_ai_action_audit_conversation on whatsapp_ai_action_audit(conversation_id, created_at desc)`

### INDEX0076

**`public.idx_ai_action_audit_created`** · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`

`create index if not exists idx_ai_action_audit_created on whatsapp_ai_action_audit(created_at desc)`

### INDEX0077

**`public.idx_ai_action_audit_outcome`** · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`

`create index if not exists idx_ai_action_audit_outcome on whatsapp_ai_action_audit(outcome, created_at desc)`

### INDEX0078

**`public.idx_booking_denials_created`** · `supabase/migrations/20260702181000_booking_denials.sql`

`create index if not exists idx_booking_denials_created on public.booking_denials (created_at)`

### INDEX0079

**`public.idx_booking_denials_date`** · `supabase/migrations/20260702181000_booking_denials.sql`

`create index if not exists idx_booking_denials_date on public.booking_denials (requested_date)`

### INDEX0080

**`public.idx_booking_denials_human_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_booking_denials_human_id on public.booking_denials (human_id)`

### INDEX0081

**`public.idx_booking_events_booking_id`** · `supabase/migrations/20260520250000_booking_events.sql`

`create index if not exists idx_booking_events_booking_id on booking_events(booking_id)`

### INDEX0082

**`public.idx_booking_events_occurred_at`** · `supabase/migrations/20260520250000_booking_events.sql`

`create index if not exists idx_booking_events_occurred_at on booking_events(occurred_at desc)`

### INDEX0083

**`public.idx_booking_funnel_created`** · `supabase/migrations/20260704120000_booking_funnel_events.sql`

`create index if not exists idx_booking_funnel_created on public.booking_funnel_events (created_at)`

### INDEX0084

**`public.idx_booking_funnel_events_human_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_booking_funnel_events_human_id on public.booking_funnel_events (human_id)`

### INDEX0085

**`public.idx_booking_funnel_session`** · `supabase/migrations/20260704120000_booking_funnel_events.sql`

`create index if not exists idx_booking_funnel_session on public.booking_funnel_events (session_id)`

### INDEX0086

**`public.idx_bookings_date`** · `supabase/migrations/20260330095121_initial_schema.sql`

`create index idx_bookings_date on bookings(booking_date)`

### INDEX0087

**`public.idx_bookings_deposit_awaiting`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

`create index if not exists idx_bookings_deposit_awaiting on public.bookings (deposit_due_by) where deposit_required and status = 'Booked'`

### INDEX0088

**`public.idx_bookings_dog_id`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE INDEX IF NOT EXISTS idx_bookings_dog_id ON bookings(dog_id)`

### INDEX0089

**`public.idx_bookings_group_id`** · `supabase/migrations/20260401142945_phase2_booking.sql`

`create index if not exists idx_bookings_group_id on bookings(group_id) where group_id is not null`

### INDEX0090

**`public.idx_bookings_pickup_by_id`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE INDEX IF NOT EXISTS idx_bookings_pickup_by_id ON bookings(pickup_by_id)`

### INDEX0091

**`public.idx_bookings_staff_capacity_override_by`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_bookings_staff_capacity_override_by on public.bookings (staff_capacity_override_by)`

### INDEX0092

**`public.idx_bookings_whatsapp_conversation`** · `supabase/migrations/20260513140000_link_bookings_to_whatsapp.sql`

`create index if not exists idx_bookings_whatsapp_conversation on bookings(whatsapp_conversation_id) where whatsapp_conversation_id is not null`

### INDEX0093

**`public.idx_bookings_whatsapp_message_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_bookings_whatsapp_message_id on public.bookings (whatsapp_message_id)`

### INDEX0094

**`public.idx_calendar_feed_human`** · `supabase/migrations/20260414022635_calendar_feed_tokens.sql`

`create index idx_calendar_feed_human on calendar_feed_tokens(human_id) where human_id is not null`

### INDEX0095

**`public.idx_calendar_feed_staff`** · `supabase/migrations/20260414022635_calendar_feed_tokens.sql`

`create index idx_calendar_feed_staff on calendar_feed_tokens(staff_user_id) where staff_user_id is not null`

### INDEX0096

**`public.idx_calendar_feed_token`** · `supabase/migrations/20260414022635_calendar_feed_tokens.sql`

`create index idx_calendar_feed_token on calendar_feed_tokens(token) where is_active = true`

### INDEX0097

**`public.idx_customer_phone_lookup_attempts_ip_time`** · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql`

`create index if not exists idx_customer_phone_lookup_attempts_ip_time on public.customer_phone_lookup_attempts (ip, attempted_at desc)`

### INDEX0098

**`public.idx_data_access_log_created`** · `supabase/migrations/20260413140454_security_hardening.sql`

`CREATE INDEX idx_data_access_log_created ON data_access_log(created_at)`

### INDEX0099

**`public.idx_data_access_log_staff`** · `supabase/migrations/20260413140454_security_hardening.sql`

`CREATE INDEX idx_data_access_log_staff ON data_access_log(staff_user_id)`

### INDEX0100

**`public.idx_dogs_active`** · `supabase/migrations/20260608145000_dogs_archived_at.sql`

`create index if not exists idx_dogs_active on public.dogs (name) where archived_at is null`

### INDEX0101

**`public.idx_dogs_human_id`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE INDEX IF NOT EXISTS idx_dogs_human_id ON dogs(human_id)`

### INDEX0102

**`public.idx_groom_photos_booking_id`** · `supabase/migrations/20260422012809_groom_photos.sql`

`create index idx_groom_photos_booking_id on groom_photos(booking_id) where booking_id is not null`

### INDEX0103

**`public.idx_groom_photos_dog_id`** · `supabase/migrations/20260422012809_groom_photos.sql`

`create index idx_groom_photos_dog_id on groom_photos(dog_id)`

### INDEX0104

**`public.idx_human_trusted_contacts_trusted_id`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE INDEX IF NOT EXISTS idx_human_trusted_contacts_trusted_id ON human_trusted_contacts(trusted_id)`

### INDEX0105

**`public.idx_humans_active`** · `supabase/migrations/20260608130000_humans_archived_at.sql`

`create index if not exists idx_humans_active on public.humans (name, surname) where archived_at is null`

### INDEX0106

**`public.idx_humans_customer_user_id`** · `supabase/migrations/20260330095231_rls_policies.sql`

`create index if not exists idx_humans_customer_user_id on humans(customer_user_id)`

### INDEX0107

**`public.idx_humans_phone_unique_whatsapp_ai`** · `supabase/migrations/20260512160000_whatsapp_ai_humans_phone_unique.sql`

`create unique index if not exists idx_humans_phone_unique_whatsapp_ai on humans (phone) where source = 'whatsapp_ai' and phone is not null`

### INDEX0108

**`public.idx_humans_preferred_channel`** · `supabase/migrations/20260520210000_messaging_channel.sql`

`create index if not exists idx_humans_preferred_channel on humans(preferred_channel) where preferred_channel is not null`

### INDEX0109

**`public.idx_notification_log_booking`** · `supabase/migrations/20260403160647_notification_log.sql`

`CREATE INDEX idx_notification_log_booking ON notification_log(booking_id)`

### INDEX0110

**`public.idx_notification_log_human`** · `supabase/migrations/20260403160647_notification_log.sql`

`CREATE INDEX idx_notification_log_human ON notification_log(human_id)`

### INDEX0111

**`public.idx_notification_log_idempotent`** · `supabase/migrations/20261213120000_cancellation_retry_claims.sql`

`create unique index idx_notification_log_idempotent on public.notification_log (booking_id, trigger_type, human_id) where cancellation_event_id is null and status in ('pending','sent')`

### INDEX0112

**`public.idx_notification_log_staff_dedupe`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`create unique index if not exists idx_notification_log_staff_dedupe on public.notification_log (dedupe_key) where dedupe_key is not null`

### INDEX0113

**`public.idx_notification_log_status`** · `supabase/migrations/20260403160647_notification_log.sql`

`CREATE INDEX idx_notification_log_status ON notification_log(status)`

### INDEX0114

**`public.idx_retention_marks_created_by`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_retention_marks_created_by on public.retention_marks (created_by)`

### INDEX0115

**`public.idx_retention_marks_dog`** · `supabase/migrations/20260702182000_retention_marks.sql`

`create index if not exists idx_retention_marks_dog on public.retention_marks (dog_id)`

### INDEX0116

**`public.idx_salon_todos_booking_visit_id`** · `supabase/migrations/20260728214151_closure_integrity.sql`

`create index if not exists idx_salon_todos_booking_visit_id on public.salon_todos(booking_visit_id)`

### INDEX0117

**`public.idx_salon_todos_human_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_salon_todos_human_id on public.salon_todos (human_id)`

### INDEX0118

**`public.idx_salon_todos_open_closure_date`** · `supabase/migrations/20260728214151_closure_integrity.sql`

`create index if not exists idx_salon_todos_open_closure_date on public.salon_todos(closure_date) where kind = 'closure_rearrangement' and not done`

### INDEX0119

**`public.idx_slack_alerts_created_at`** · `supabase/migrations/20260915120000_slack_alerts_ledger.sql`

`create index if not exists idx_slack_alerts_created_at on public.slack_alerts (created_at desc)`

### INDEX0120

**`public.idx_slack_alerts_key`** · `supabase/migrations/20260915120000_slack_alerts_ledger.sql`

`create unique index if not exists idx_slack_alerts_key on public.slack_alerts (alert_key)`

### INDEX0121

**`public.idx_slack_alerts_queued`** · `supabase/migrations/20260915120000_slack_alerts_ledger.sql`

`create index if not exists idx_slack_alerts_queued on public.slack_alerts (created_at) where state = 'queued'`

### INDEX0122

**`public.idx_staff_push_subscriptions_user`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`create index if not exists idx_staff_push_subscriptions_user on public.staff_push_subscriptions(user_id)`

### INDEX0123

**`public.idx_waitlist_entries_human_id`** · `supabase/migrations/20260422081058_performance_advisors.sql`

`create index if not exists idx_waitlist_entries_human_id on waitlist_entries(human_id)`

### INDEX0124

**`public.idx_whatsapp_ai_action_audit_draft_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_ai_action_audit_draft_id on public.whatsapp_ai_action_audit (draft_id)`

### INDEX0125

**`public.idx_whatsapp_booking_actions_applied_booking_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_booking_actions_applied_booking_id on public.whatsapp_booking_actions (applied_booking_id)`

### INDEX0126

**`public.idx_whatsapp_booking_actions_awaiting_confirm`** · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql`

`create index if not exists idx_whatsapp_booking_actions_awaiting_confirm on whatsapp_booking_actions(state, customer_confirm_expires_at) where state = 'awaiting_customer_confirm'`

### INDEX0127

**`public.idx_whatsapp_booking_actions_confirm_msg`** · `supabase/migrations/20260512140000_whatsapp_autonomous_booking.sql`

`create index if not exists idx_whatsapp_booking_actions_confirm_msg on whatsapp_booking_actions(customer_confirm_message_id) where customer_confirm_message_id is not null`

### INDEX0128

**`public.idx_whatsapp_booking_actions_conversation`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_booking_actions_conversation on whatsapp_booking_actions(conversation_id)`

### INDEX0129

**`public.idx_whatsapp_booking_actions_decided_by`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_booking_actions_decided_by on public.whatsapp_booking_actions (decided_by)`

### INDEX0130

**`public.idx_whatsapp_booking_actions_draft_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_booking_actions_draft_id on public.whatsapp_booking_actions (draft_id)`

### INDEX0131

**`public.idx_whatsapp_booking_actions_pending`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_booking_actions_pending on whatsapp_booking_actions(state) where state = 'pending'`

### INDEX0132

**`public.idx_whatsapp_booking_actions_target`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_booking_actions_target on whatsapp_booking_actions(target_booking_id) where target_booking_id is not null`

### INDEX0133

**`public.idx_whatsapp_conversations_closed_at`** · `supabase/migrations/20260520200000_inbox_closure_model.sql`

`create index if not exists idx_whatsapp_conversations_closed_at on whatsapp_conversations(closed_at desc) where closed_at is not null`

### INDEX0134

**`public.idx_whatsapp_conversations_closed_by`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_conversations_closed_by on public.whatsapp_conversations (closed_by)`

### INDEX0135

**`public.idx_whatsapp_conversations_closure_suggested`** · `supabase/migrations/20260520200000_inbox_closure_model.sql`

`create index if not exists idx_whatsapp_conversations_closure_suggested on whatsapp_conversations(closure_suggested_at desc) where closure_suggested_at is not null and closed_at is null`

### INDEX0136

**`public.idx_whatsapp_conversations_human`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_conversations_human on whatsapp_conversations(human_id)`

### INDEX0137

**`public.idx_whatsapp_conversations_last_inbound`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_conversations_last_inbound on whatsapp_conversations(last_inbound_at desc)`

### INDEX0138

**`public.idx_whatsapp_conversations_state`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_conversations_state on whatsapp_conversations(state)`

### INDEX0139

**`public.idx_whatsapp_drafts_conversation`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_drafts_conversation on whatsapp_drafts(conversation_id, created_at desc)`

### INDEX0140

**`public.idx_whatsapp_drafts_decided_by`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_drafts_decided_by on public.whatsapp_drafts (decided_by)`

### INDEX0141

**`public.idx_whatsapp_drafts_handoff`** · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql`

`create index if not exists idx_whatsapp_drafts_handoff on whatsapp_drafts (state, created_at desc) where handoff_required = true`

### INDEX0142

**`public.idx_whatsapp_drafts_high_risk`** · `supabase/migrations/20260505104132_whatsapp_agent_risk_and_state.sql`

`create index if not exists idx_whatsapp_drafts_high_risk on whatsapp_drafts (state, created_at desc) where risk_level = 'high'`

### INDEX0143

**`public.idx_whatsapp_drafts_pending`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_drafts_pending on whatsapp_drafts(state) where state = 'pending'`

### INDEX0144

**`public.idx_whatsapp_drafts_trigger_message_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_drafts_trigger_message_id on public.whatsapp_drafts (trigger_message_id)`

### INDEX0145

**`public.idx_whatsapp_events_meta_msg`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_events_meta_msg on whatsapp_events(meta_message_id) where meta_message_id is not null`

### INDEX0146

**`public.idx_whatsapp_events_phone`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_events_phone on whatsapp_events(phone_e164) where phone_e164 is not null`

### INDEX0147

**`public.idx_whatsapp_events_received`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_events_received on whatsapp_events(received_at desc)`

### INDEX0148

**`public.idx_whatsapp_events_status`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_events_status on whatsapp_events(processing_status)`

### INDEX0149

**`public.idx_whatsapp_flow_sessions_booking_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_flow_sessions_booking_id on public.whatsapp_flow_sessions (booking_id)`

### INDEX0150

**`public.idx_whatsapp_flow_sessions_expires`** · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql`

`create index if not exists idx_whatsapp_flow_sessions_expires on whatsapp_flow_sessions (expires_at)`

### INDEX0151

**`public.idx_whatsapp_flow_sessions_human_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_flow_sessions_human_id on public.whatsapp_flow_sessions (human_id)`

### INDEX0152

**`public.idx_whatsapp_flow_sessions_phone`** · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql`

`create index if not exists idx_whatsapp_flow_sessions_phone on whatsapp_flow_sessions (phone_e164)`

### INDEX0153

**`public.idx_whatsapp_messages_conversation`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_messages_conversation on whatsapp_messages(conversation_id, sent_at desc)`

### INDEX0154

**`public.idx_whatsapp_messages_event_id`** · `supabase/migrations/20260710120000_performance_advisor_fk_indexes_and_pk.sql`

`create index if not exists idx_whatsapp_messages_event_id on public.whatsapp_messages (event_id)`

### INDEX0155

**`public.idx_whatsapp_messages_meta_msg`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create unique index idx_whatsapp_messages_meta_msg on whatsapp_messages(direction, meta_message_id) where meta_message_id is not null`

### INDEX0156

**`public.idx_whatsapp_messages_status`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_messages_status on whatsapp_messages(status) where status in ('queued', 'failed')`

### INDEX0157

**`public.idx_whatsapp_templates_name`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_templates_name on whatsapp_templates(name)`

### INDEX0158

**`public.idx_whatsapp_templates_status`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`create index idx_whatsapp_templates_status on whatsapp_templates(status)`

### INDEX0159

**`public.salon_todos_dog_id_idx`** · `supabase/migrations/20261010210000_dog_size_check_refresh.sql`

`create index if not exists salon_todos_dog_id_idx on public.salon_todos(dog_id)`

### INDEX0160

**`public.salon_todos_one_booking_change_request`** · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql`

`create unique index if not exists salon_todos_one_booking_change_request on public.salon_todos(booking_change_request_id) where booking_change_request_id is not null`

### INDEX0161

**`public.salon_todos_one_closure_visit_date`** · `supabase/migrations/20260728214151_closure_integrity.sql`

`create unique index if not exists salon_todos_one_closure_visit_date on public.salon_todos(booking_visit_id, closure_date) where kind = 'closure_rearrangement'`

### INDEX0162

**`public.salon_todos_one_open_per_dog`** · `supabase/migrations/20261008120000_dog_size_check_todo.sql`

`create unique index if not exists salon_todos_one_open_per_dog on public.salon_todos(dog_id) where dog_id is not null and done = false`

### INDEX0163

**`public.square_terminal_checkouts_booking`** · `supabase/migrations/20261218120000_square_terminal_checkouts.sql`

`create index if not exists square_terminal_checkouts_booking on public.square_terminal_checkouts (booking_id)`

### INDEX0164

**`public.square_terminal_checkouts_one_open`** · `supabase/migrations/20261218120000_square_terminal_checkouts.sql`

`create unique index if not exists square_terminal_checkouts_one_open on public.square_terminal_checkouts (booking_id) where status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED')`

### INDEX0165

**`public.staff_dog_care_booking`** · `supabase/migrations/20261216220000_staff_dog_care.sql`

`create index staff_dog_care_booking on public.staff_dog_care (booking_id) where booking_id is not null`

### INDEX0166

**`public.waitlist_by_day`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

`create index waitlist_by_day on public.waitlist_entries(target_date,created_at)`

### INDEX0167

**`public.whatsapp_conversations_phone_channel_key`** · `supabase/migrations/20260520210000_messaging_channel.sql`

`create unique index if not exists whatsapp_conversations_phone_channel_key on whatsapp_conversations(phone_e164, channel)`

### INDEX0168

**`public.whatsapp_drafts_one_opt_out_ack_per_stop`** · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql`

`create unique index if not exists whatsapp_drafts_one_opt_out_ack_per_stop on public.whatsapp_drafts (conversation_id, (tool_calls ->> 'stop_meta_message_id')) where (tool_calls ->> 'opt_out_acknowledgement') = 'true' and (tool_calls ->> 'stop_meta_message_id') is not null`

### INDEX0169

**`public.whatsapp_drafts_one_pending_opt_out_ack`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

`create unique index if not exists whatsapp_drafts_one_pending_opt_out_ack on public.whatsapp_drafts (conversation_id) where state = 'pending' and (tool_calls ->> 'opt_out_acknowledgement') = 'true'`

### INDEX0170

**`public.whatsapp_manage_sessions_expires_idx`** · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql`

`create index if not exists whatsapp_manage_sessions_expires_idx on public.whatsapp_manage_sessions (expires_at)`

### INDEX0171

**`public.whatsapp_manage_sessions_human_status_idx`** · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql`

`create index if not exists whatsapp_manage_sessions_human_status_idx on public.whatsapp_manage_sessions (human_id, status)`

### INDEX0172

**`public.whatsapp_messages_in_reply_to_idx`** · `supabase/migrations/20260601120000_whatsapp_reaction_fields.sql`

`create index if not exists whatsapp_messages_in_reply_to_idx on whatsapp_messages (in_reply_to_meta_id) where in_reply_to_meta_id is not null`

### INDEX0173

**`public.whatsapp_stop_applications_conversation_id_idx`** · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql`

`create index if not exists whatsapp_stop_applications_conversation_id_idx on public.whatsapp_stop_applications (conversation_id)`

### INDEX0174

**`smarter_dog_private.booking_change_reviews_customer_idx`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

`create index booking_change_reviews_customer_idx on smarter_dog_private.booking_change_reviews(customer_user_id, source_visit_id)`

### INDEX0175

**`smarter_dog_private.customer_cancellation_receipts_lookup_idx`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

`create index if not exists customer_cancellation_receipts_lookup_idx on smarter_dog_private.customer_cancellation_receipts ( customer_user_id, target_booking_id, cancel_reason, cancelled_at desc )`

### INDEX0176

**`smarter_dog_private.emergency_rebooking_claims_lookup_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_rebooking_claims_lookup_idx on smarter_dog_private.emergency_rebooking_claims (txid, closure_id, target_date, dog_id)`

### INDEX0177

**`smarter_dog_private.emergency_rebooking_notification_attempts_notif_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_rebooking_notification_attempts_notif_idx on smarter_dog_private.emergency_rebooking_notification_attempts (notification_id, happened_at desc)`

### INDEX0178

**`smarter_dog_private.emergency_rebooking_notifications_closure_state_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_rebooking_notifications_closure_state_idx on smarter_dog_private.emergency_rebooking_notifications (closure_id, state)`

### INDEX0179

**`smarter_dog_private.emergency_rebooking_notifications_provider_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_rebooking_notifications_provider_idx on smarter_dog_private.emergency_rebooking_notifications (provider_message_id) where provider_message_id is not null`

### INDEX0180

**`smarter_dog_private.emergency_rebooking_one_active_invite_per_recipient`** · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql`

`create unique index if not exists emergency_rebooking_one_active_invite_per_recipient on smarter_dog_private.emergency_rebooking_invitations (affected_visit_id, recipient_id) where status = 'active'`

### INDEX0181

**`smarter_dog_private.emergency_rebooking_rate_limits_bucket_idx`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`create index if not exists emergency_rebooking_rate_limits_bucket_idx on smarter_dog_private.emergency_rebooking_rate_limits (bucket, attempted_at desc)`

### INDEX0182

**`smarter_dog_private.late_cancellation_history_customer_time`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

`create index late_cancellation_history_customer_time on smarter_dog_private.late_cancellation_history(human_id,requested_at desc)`

### INDEX0183

**`smarter_dog_private.staff_reschedule_delivery_review_queue`** · `supabase/migrations/20261211111932_staff_reschedule_reconciliation.sql`

`create index staff_reschedule_delivery_review_queue on smarter_dog_private.staff_reschedule_intents (attempted_at, attempt_id) where state = 'delivery_unknown'`

### INDEX0184

**`smarter_dog_private.staff_reschedule_sms_attempts`** · `supabase/migrations/20261213160000_staff_reschedule_sms_retry.sql`

`create index staff_reschedule_sms_attempts on smarter_dog_private.staff_reschedule_attempt_events (attempt_id) where channel = 'sms'`
