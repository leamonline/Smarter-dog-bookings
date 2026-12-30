# Trigger bindings

The event text includes column filters and WHEN clauses where present. Multiple triggers of the same kind fire by name. A binding documents a possible event, not a successful operation. The nine OAuth write guards come from a table loop.

### TRIGGER0001

**`public.app_conversations / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.app_conversations`. `before insert or update or delete on public.app_conversations for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0002

**`public.app_conversations / app_conversations_updated`** · `supabase/migrations/20261122170000_app_messaging.sql`

**Reachable** on qualifying writes to `public.app_conversations`. `before update on public.app_conversations for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0003

**`public.app_messages / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.app_messages`. `before insert or update or delete on public.app_messages for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0004

**`public.booking_change_requests / ct_booking_change_request`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_change_requests`. `after insert or update on public.booking_change_requests deferrable initially deferred for each row`. Calls `public.check_booking_change_request` · [RPC0038](database-1.md#rpc0038).

Check consistency of a stored visit change request. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0005

**`public.booking_change_requests / trg_guard_booking_change_request_destination`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_change_requests`. `before update on public.booking_change_requests for each row`. Calls `public.guard_booking_change_request_destination` · [RPC0126](database-3.md#rpc0126).

Guard the destination associated with a booking change request. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0006

**`public.booking_change_requests / trg_guard_change_request_emergency_reserved`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

**Reachable** on qualifying writes to `public.booking_change_requests`. `before insert or update of requested_booking_date on public.booking_change_requests for each row`. Calls `smarter_dog_private.guard_change_request_emergency_reserved` · [RPC0332](database-7.md#rpc0332).

Protect replacement capacity against competing change requests. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `src/security/emergencyRebookingMigration.test.ts`.

### TRIGGER0007

**`public.booking_customer_contact_events / trg_check_booking_contact_event`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_customer_contact_events`. `before insert on public.booking_customer_contact_events for each row`. Calls `public.check_booking_contact_event` · [RPC0039](database-1.md#rpc0039).

Check the integrity of the contact evidence attached to a booking. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0008

**`public.booking_deposit_bank_instruction_versions / trg_guard_bank_instructions`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

**Reachable** on qualifying writes to `public.booking_deposit_bank_instruction_versions`. `before update or delete on public.booking_deposit_bank_instruction_versions for each row`. Calls `public.guard_booking_policy_ledger_rows` · [RPC0127](database-3.md#rpc0127).

Protect policy ledger records against uncontrolled changes. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0009

**`public.booking_deposit_transfer_reservations / ct_booking_deposit_transfer`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_deposit_transfer_reservations`. `after insert or update on public.booking_deposit_transfer_reservations deferrable initially deferred for each row`. Calls `public.check_booking_deposit_transfer` · [RPC0040](database-1.md#rpc0040).

Enforce consistency of deposit transfers between bookings. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0010

**`public.booking_events / trg_slack_alerts_booking_event`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

**Reachable** on qualifying writes to `public.booking_events`. `after insert on public.booking_events for each row`. Calls `public.notify_slack_booking_event` · [RPC0176](database-4.md#rpc0176).

Forward an eligible booking event for Slack alert processing. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/223_slack_alerts.test.sql`.

### TRIGGER0011

**`public.booking_events / trg_staff_push_booking_event`** · `supabase/migrations/20260625140000_staff_web_push_triggers.sql`

**Reachable** on qualifying writes to `public.booking_events`. `after insert on public.booking_events for each row`. Calls `public.notify_staff_booking_event` · [RPC0177](database-4.md#rpc0177).

Request an alert to staff for a booking event. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/145_whatsapp_reschedule_notifications.test.sql`.

### TRIGGER0012

**`public.booking_financial_ledger / trg_guard_booking_financial_ledger`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_financial_ledger`. `before update or delete on public.booking_financial_ledger for each row`. Calls `public.guard_immutable_booking_row` · [RPC0132](database-3.md#rpc0132).

Refuse changes to booking rows protected by the immutability rule. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0013

**`public.booking_legacy_money_audit / trg_guard_booking_legacy_money_audit`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_legacy_money_audit`. `before update or delete on public.booking_legacy_money_audit for each row`. Calls `public.guard_immutable_booking_row` · [RPC0132](database-3.md#rpc0132).

Refuse changes to booking rows protected by the immutability rule. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0014

**`public.booking_lineages / booking_lineages_updated`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_lineages`. `before update on public.booking_lineages for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0015

**`public.booking_policy_audit / trg_guard_booking_policy_audit`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_policy_audit`. `before update or delete on public.booking_policy_audit for each row`. Calls `public.guard_immutable_booking_row` · [RPC0132](database-3.md#rpc0132).

Refuse changes to booking rows protected by the immutability rule. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0016

**`public.booking_policy_incident_audit / trg_guard_booking_policy_incident_audit`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_policy_incident_audit`. `before update or delete on public.booking_policy_incident_audit for each row`. Calls `public.guard_immutable_booking_row` · [RPC0132](database-3.md#rpc0132).

Refuse changes to booking rows protected by the immutability rule. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0017

**`public.booking_policy_settings_audit / trg_guard_booking_policy_settings_audit`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

**Reachable** on qualifying writes to `public.booking_policy_settings_audit`. `before update or delete on public.booking_policy_settings_audit for each row`. Calls `public.guard_booking_policy_ledger_rows` · [RPC0127](database-3.md#rpc0127).

Protect policy ledger records against uncontrolled changes. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0018

**`public.booking_policy_versions / trg_guard_booking_policy_versions`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_policy_versions`. `before update or delete on public.booking_policy_versions for each row`. Calls `public.guard_booking_policy_versions` · [RPC0128](database-3.md#rpc0128).

Protect policy version records and their activation state. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.

### TRIGGER0019

**`public.booking_terms_publication_versions / trg_guard_terms_publications`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

**Reachable** on qualifying writes to `public.booking_terms_publication_versions`. `before update or delete on public.booking_terms_publication_versions for each row`. Calls `public.guard_booking_policy_ledger_rows` · [RPC0127](database-3.md#rpc0127).

Protect policy ledger records against uncontrolled changes. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0020

**`public.booking_visit_backfill_reconciliation_audit / trg_guard_backfill_reconciliation_audit`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_visit_backfill_reconciliation_audit`. `before update or delete on public.booking_visit_backfill_reconciliation_audit for each row`. Calls `public.guard_backfill_reconciliation_audit` · [RPC0125](database-3.md#rpc0125).

Protect the history of backfill reconciliation. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0021

**`public.booking_visit_deposits / booking_visit_deposits_updated`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_visit_deposits`. `before update on public.booking_visit_deposits for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0022

**`public.booking_visit_deposits / ct_booking_visit_deposit_evidence`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_visit_deposits`. `after insert or update on public.booking_visit_deposits deferrable initially deferred for each row`. Calls `public.check_booking_visit_deposit_evidence` · [RPC0043](database-1.md#rpc0043).

Check that the visit's deposit state is backed by evidence. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0023

**`public.booking_visit_service_payments / trg_guard_booking_visit_service_payments`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.booking_visit_service_payments`. `before update or delete on public.booking_visit_service_payments for each row`. Calls `public.guard_immutable_booking_row` · [RPC0132](database-3.md#rpc0132).

Refuse changes to booking rows protected by the immutability rule. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0024

**`public.booking_visits / booking_visits_row_revision`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `before update on public.booking_visits for each row`. Calls `public.bump_booking_visit_row_revision` · [RPC0025](database-1.md#rpc0025).

Advance the version used to detect a stale visit edit. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `src/security/bookingVisitFoundationMigration.test.ts`.

### TRIGGER0025

**`public.booking_visits / booking_visits_updated`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `before update on public.booking_visits for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0026

**`public.booking_visits / ct_booking_visit_axes`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `after insert or update on public.booking_visits deferrable initially deferred for each row`. Calls `public.check_booking_visit_axes` · [RPC0041](database-1.md#rpc0041).

Check the allowed combination of visit state fields. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0027

**`public.booking_visits / ct_booking_visit_lineage_edges`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `after insert or update on public.booking_visits deferrable initially deferred for each row`. Calls `public.check_booking_visit_lineage_edges` · [RPC0044](database-1.md#rpc0044).

Check the links between original and replacement visits. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.

### TRIGGER0028

**`public.booking_visits / trg_guard_booking_visit_linkage`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `before update on public.booking_visits for each row`. Calls `public.guard_booking_visit_linkage` · [RPC0129](database-3.md#rpc0129).

Protect the booking-to-visit association. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0029

**`public.booking_visits / trg_guard_booking_visit_terms_ack`** · `supabase/migrations/20260726144008_staff_prepayment_and_terms_notice.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `before update on public.booking_visits for each row`. Calls `public.guard_booking_visit_terms_acknowledgement` · [RPC0130](database-3.md#rpc0130).

Protect evidence that the visit terms were acknowledged. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0030

**`public.booking_visits / trg_guard_booking_visit_terms_snapshot`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `before update on public.booking_visits for each row`. Calls `public.guard_booking_visit_terms_snapshot` · [RPC0131](database-3.md#rpc0131).

Protect the stored version of the terms for the visit. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0031

**`public.booking_visits / zz_sync_visit_completion_on_confirmation`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

**Reachable** on qualifying writes to `public.booking_visits`. `after update of confirmation_state on public.booking_visits for each row`. Calls `public.sync_visit_completion_on_confirmation` · [RPC0277](database-6.md#rpc0277).

Check for completion when a visit is confirmed. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0032

**`public.bookings / a_enforce_emergency_reservation`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert or update of booking_date, status on public.bookings for each row`. Calls `smarter_dog_private.enforce_emergency_reservation` · [RPC0329](database-7.md#rpc0329).

Guard reserved replacement capacity from unrelated appointment writes. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `src/security/emergencyRebookingMigration.test.ts`.

### TRIGGER0033

**`public.bookings / aa_classify_same_day_customer_cancellation`** · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update of status on public.bookings for each row when (new.status = 'Cancelled' and old.status is distinct from new.status)`. Calls `smarter_dog_private.classify_same_day_customer_cancellation` · [RPC0317](database-7.md#rpc0317).

Classify a same-day customer cancellation as a no-show. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0034

**`public.bookings / aa_ensure_legacy_booking_visit`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert on public.bookings for each row`. Calls `public.ensure_legacy_booking_visit` · [RPC0094](database-2.md#rpc0094).

Ensure a legacy booking has a visit association. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql`.

### TRIGGER0035

**`public.bookings / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert or update or delete on public.bookings for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0036

**`public.bookings / aa_reassign_legacy_booking_visit`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update of booking_date, dog_id on public.bookings for each row`. Calls `public.reassign_legacy_booking_visit` · [RPC0197](database-4.md#rpc0197).

Move a legacy booking to the appropriate visit after a relevant change. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0037

**`public.bookings / bookings_updated`** · `supabase/migrations/20260330095121_initial_schema.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update on bookings for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0038

**`public.bookings / clear_cancellation_cause`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update of status on public.bookings for each row`. Calls `smarter_dog_private.clear_cancellation_cause` · [RPC0318](database-7.md#rpc0318).

Clear a cancellation cause that no longer applies. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0039

**`public.bookings / ct_booking_visit_consistency`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert or update on public.bookings deferrable initially deferred for each row`. Calls `public.check_booking_visit_consistency` · [RPC0042](database-1.md#rpc0042).

Check the visit against its related booking rows. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/228_contract_migration_against_real_rows.test.sql`.

### TRIGGER0040

**`public.bookings / finish_waitlist_offer`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert or update of booking_date,status on public.bookings for each row`. Calls `smarter_dog_private.finish_waitlist_offer` · [RPC0330](database-7.md#rpc0330).

Finish a waitlist offer against its current state. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0041

**`public.bookings / notify_booking_cancelled_trigger`** · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql`

**Reachable** on qualifying writes to `public.bookings`. `after update on public.bookings deferrable initially immediate for each row when (old.status is distinct from new.status and (new.status = 'Cancelled' or (new.status = 'No-show' and new.cancellation_cause = 'customer' and old.status is distinct from 'Cancelled')))`. Calls `public.notify_on_booking_cancelled` · [RPC0173](database-4.md#rpc0173).

Initiate cancellation notification work for a qualifying change. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `src/security/supabaseSecurityReview.test.ts`.

### TRIGGER0042

**`public.bookings / stamp_cancellation_event`** · `supabase/migrations/20261213120000_cancellation_retry_claims.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert or update on public.bookings for each row`. Calls `smarter_dog_private.stamp_cancellation_event` · [RPC0363](database-8.md#rpc0363).

Stamp the cancellation event used to distinguish notification attempts. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/284_cancellation_retry_claims.test.sql`.

### TRIGGER0043

**`public.bookings / trg_apply_square_deposit_on_booking_status`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

**Reachable** on qualifying writes to `public.bookings`. `after update of status on public.bookings for each row`. Calls `public.apply_square_deposit_on_booking_status` · [RPC0005](database-1.md#rpc0005).

Apply the card deposit decision when an appointment changes status. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0044

**`public.bookings / trg_attach_carried_square_deposit`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert on public.bookings for each row`. Calls `public.attach_carried_square_deposit_on_insert` · [RPC0011](database-1.md#rpc0011).

Connect a carried card deposit to the replacement insert. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0045

**`public.bookings / trg_bookings_advance_staff_revision`** · `supabase/migrations/20261128123000_staff_booking_revision.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert or update on public.bookings for each row`. Calls `smarter_dog_private.advance_staff_booking_revision` · [RPC0302](database-7.md#rpc0302).

Advance the appointment revision used to protect staff moves. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0046

**`public.bookings / trg_bookings_set_snapshots`** · `supabase/migrations/20260513120000_booking_breed_owner_snapshots.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert on bookings for each row`. Calls `public.set_booking_snapshots` · [RPC0245](database-5.md#rpc0245).

Capture booking-time snapshots of linked information. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0047

**`public.bookings / trg_emit_booking_created_event`** · `supabase/migrations/20260617120000_booking_events_actor.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert on bookings for each row`. Calls `public.emit_booking_created_event` · [RPC0088](database-2.md#rpc0088).

Emit creation history for a new appointment. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0048

**`public.bookings / trg_emit_booking_update_event`** · `supabase/migrations/20260617120000_booking_events_actor.sql`

**Reachable** on qualifying writes to `public.bookings`. `after update on bookings for each row`. Calls `public.emit_booking_update_event` · [RPC0089](database-2.md#rpc0089).

Record meaningful booking state changes in event history. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0049

**`public.bookings / trg_enforce_booking_calendar`** · `supabase/migrations/20260615160000_booking_integrity_hardening.sql`

**Reachable** on qualifying writes to `public.bookings`. `BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW`. Calls `public.enforce_booking_calendar` · [RPC0091](database-2.md#rpc0091).

Apply calendar validation to the proposed row. [Workflow](../workflows/availability.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `src/security/supabaseSecurityReview.test.ts`, `supabase/tests/000_schema_smoke.test.sql`.

### TRIGGER0050

**`public.bookings / trg_enforce_dog_not_pregnant`** · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert on public.bookings for each row`. Calls `public.enforce_dog_not_pregnant` · [RPC0092](database-2.md#rpc0092).

Run the dog pregnancy check at the write boundary. [Workflow](../workflows/availability.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `src/security/pregnancyGate.test.ts`, `supabase/tests/000_schema_smoke.test.sql`.

### TRIGGER0051

**`public.bookings / trg_enforce_human_slot_blocks`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert or update on public.bookings for each row`. Calls `public.enforce_human_slot_blocks` · [RPC0093](database-2.md#rpc0093).

Check requested times against human-specific blocks. [Workflow](../workflows/availability.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0052

**`public.bookings / trg_flag_deposit_after_no_show`** · `supabase/migrations/20261122160000_no_show_sets_deposit_required.sql`

**Reachable** on qualifying writes to `public.bookings`. `after update of status on public.bookings for each row when (new.status is distinct from old.status and new.status = 'No-show')`. Calls `public.flag_deposit_after_no_show` · [RPC0098](database-2.md#rpc0098).

Re-evaluate the deposit requirement after a no-show using distinct attendance dates. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0053

**`public.bookings / trg_hold_payment_while_on_terminal`** · `supabase/migrations/20261222020000_square_terminal_payment_hold.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update on public.bookings for each row when (new.payment = 'Paid in Full' and old.payment is distinct from new.payment)`. Calls `public.hold_payment_while_on_terminal` · [RPC0135](database-3.md#rpc0135).

Prevent conflicting manual payment while a Terminal attempt holds the booking. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0054

**`public.bookings / trg_log_booking_capacity_event`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert or update on public.bookings for each row`. Calls `public.log_booking_capacity_event` · [RPC0157](database-4.md#rpc0157).

Record a capacity measurement independently of the booking itself. [Workflow](../workflows/availability.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0055

**`public.bookings / trg_notify_booking_insert`** · `supabase/migrations/20260506153101_fix_security_notifications_status.sql`

**Reachable** on qualifying writes to `public.bookings`. `AFTER INSERT ON public.bookings FOR EACH ROW`. Calls `public.notify_on_booking_insert` · [RPC0174](database-4.md#rpc0174).

Initiate confirmation work for a newly inserted appointment. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0056

**`public.bookings / trg_on_booking_completed_change`** · `supabase/migrations/20260627160000_booking_completion.sql`

**Reachable** on qualifying writes to `public.bookings`. `after update on public.bookings for each row when (old.status is distinct from new.status and (new.status = 'Completed' or old.status = 'Completed'))`. Calls `public.on_booking_completed_change` · [RPC0183](database-4.md#rpc0183).

Apply the downstream changes associated with an appointment's completion state. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0057

**`public.bookings / trg_on_booking_completed_insert`** · `supabase/migrations/20260709120000_booking_completion_insert_coverage.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert on public.bookings for each row when (new.status = 'Completed')`. Calls `public.on_booking_completed_change` · [RPC0183](database-4.md#rpc0183).

Apply the downstream changes associated with an appointment's completion state. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0058

**`public.bookings / trg_record_booking_payment_history`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert or update or delete on public.bookings for each row`. Calls `public.record_booking_payment_history` · [RPC0204](database-5.md#rpc0204).

Append evidence of a change in payment state. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0059

**`public.bookings / trg_reset_reminder_on_reschedule`** · `supabase/migrations/20260706120000_reset_reminder_on_reschedule.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update on public.bookings for each row when (old.booking_date is distinct from new.booking_date)`. Calls `public.reset_reminder_on_reschedule` · [RPC0225](database-5.md#rpc0225).

Clear the old reminder state when the appointment date changes. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0060

**`public.bookings / trg_set_booking_completed_at`** · `supabase/migrations/20260627160000_booking_completion.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update on public.bookings for each row when (old.status is distinct from new.status and (new.status = 'Completed' or old.status = 'Completed'))`. Calls `public.set_booking_completed_at` · [RPC0239](database-5.md#rpc0239).

Maintain the completion timestamp as appointment status changes. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0061

**`public.bookings / trg_set_booking_completed_at_insert`** · `supabase/migrations/20260709120000_booking_completion_insert_coverage.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert on public.bookings for each row when (new.status = 'Completed')`. Calls `public.set_booking_completed_at` · [RPC0239](database-5.md#rpc0239).

Maintain the completion timestamp as appointment status changes. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0062

**`public.bookings / trg_set_booking_creator`** · `supabase/migrations/20260627150000_booking_creator.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert on public.bookings for each row`. Calls `public.set_booking_creator` · [RPC0240](database-5.md#rpc0240).

Record the booking creator. [Workflow](../workflows/booking.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0063

**`public.bookings / trg_set_booking_deposit_received_at`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update on public.bookings for each row when (old.payment is distinct from new.payment)`. Calls `public.set_booking_deposit_received_at` · [RPC0241](database-5.md#rpc0241).

Maintain the time at which deposit receipt was recorded. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0064

**`public.bookings / trg_set_booking_lifecycle_timestamps`** · `supabase/migrations/20260702180000_booking_lifecycle_timestamps.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update on public.bookings for each row when (old.status is distinct from new.status)`. Calls `public.set_booking_lifecycle_timestamps` · [RPC0243](database-5.md#rpc0243).

Maintain appointment lifecycle times on status transitions. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/040_booking_lifecycle_timestamps.test.sql`.

### TRIGGER0065

**`public.bookings / trg_set_booking_paid_at`** · `supabase/migrations/20260704130000_payment_method_and_paid_at.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update on public.bookings for each row when (old.payment is distinct from new.payment)`. Calls `public.set_booking_paid_at` · [RPC0244](database-5.md#rpc0244).

Maintain payment method, amount and timestamp in step with payment status. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/080_payment_paid_at.test.sql`.

### TRIGGER0066

**`public.bookings / trg_stamp_booking_deposit`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert on public.bookings for each row`. Calls `public.stamp_booking_deposit` · [RPC0268](database-6.md#rpc0268).

Stamp the legacy deposit requirement, reference and deadline at booking. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0067

**`public.bookings / trg_stamp_booking_deposit_reschedule`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

**Reachable** on qualifying writes to `public.bookings`. `before update of booking_date, slot on public.bookings for each row`. Calls `public.stamp_booking_deposit` · [RPC0268](database-6.md#rpc0268).

Stamp the legacy deposit requirement, reference and deadline at booking. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0068

**`public.bookings / trg_validate_booking_capacity`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

**Reachable** on qualifying writes to `public.bookings`. `BEFORE INSERT OR UPDATE ON bookings FOR EACH ROW`. Calls `public.validate_booking_capacity` · [RPC0286](database-6.md#rpc0286).

Enforce the final appointment capacity decision, including the staff exception and daily limit. [Workflow](../workflows/availability.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/000_schema_smoke.test.sql`.

### TRIGGER0069

**`public.bookings / z_waitlist_offer`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert or update on public.bookings for each row`. Calls `smarter_dog_private.protect_waitlist_offer` · [RPC0350](database-7.md#rpc0350).

Protect capacity held by a waitlist offer. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0070

**`public.bookings / zz_guard_active_booking_on_closed_day`** · `supabase/migrations/20260728214151_closure_integrity.sql`

**Reachable** on qualifying writes to `public.bookings`. `before insert or update of booking_date, status, visit_membership_state, visit_id, dog_id on public.bookings for each row`. Calls `smarter_dog_private.guard_active_booking_on_closed_day` · [RPC0331](database-7.md#rpc0331).

Prevent active bookings on a closed day. The guard excludes Cancelled and Completed but includes No-show. [Workflow](../workflows/availability.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0071

**`public.bookings / zz_sync_legacy_booking_visit`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert or delete or update of status, payment, deposit_required, deposit_received_at, booking_date, dog_id, visit_id, visit_membership_state on public.bookings for each row`. Calls `public.sync_legacy_booking_visit` · [RPC0275](database-6.md#rpc0275).

Keep legacy appointment membership and visit state in step. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0072

**`public.bookings / zz_sync_visit_completion`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

**Reachable** on qualifying writes to `public.bookings`. `after insert or delete or update of status, visit_id, visit_membership_state on public.bookings for each row`. Calls `public.sync_visit_completion_from_child` · [RPC0276](database-6.md#rpc0276).

Recalculate visit completion following a child booking change. [Workflow](../workflows/salon-day.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0073

**`public.calendar_feed_tokens / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.calendar_feed_tokens`. `before insert or update or delete on public.calendar_feed_tokens for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0074

**`public.customer_credit_reservations / ct_customer_credit_reservation`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.customer_credit_reservations`. `after insert or update on public.customer_credit_reservations deferrable initially deferred for each row`. Calls `public.check_customer_credit_reservation` · [RPC0045](database-1.md#rpc0045).

Check the validity of a reservation against customer credit. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0075

**`public.customer_credit_reservations / customer_credit_reservations_updated`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

**Reachable** on qualifying writes to `public.customer_credit_reservations`. `before update on public.customer_credit_reservations for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0076

**`public.customer_trusted_contacts / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.customer_trusted_contacts`. `before insert or update or delete on public.customer_trusted_contacts for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0077

**`public.customer_trusted_contacts / customer_trusted_contacts_updated`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

**Reachable** on qualifying writes to `public.customer_trusted_contacts`. `before update on public.customer_trusted_contacts for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0078

**`public.day_settings / aa_guard_holiday_diary`** · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql`

**Reachable** on qualifying writes to `public.day_settings`. `before insert or update of is_open, setting_date or delete on public.day_settings for each row`. Calls `smarter_dog_private.guard_holiday_diary` · [RPC0335](database-7.md#rpc0335).

Enforce holiday diary restrictions at the write boundary. [Workflow](../workflows/availability.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0079

**`public.day_settings / day_settings_updated`** · `supabase/migrations/20260330095121_initial_schema.sql`

**Reachable** on qualifying writes to `public.day_settings`. `before update on day_settings for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0080

**`public.day_settings / trg_guard_day_closure_has_tasks`** · `supabase/migrations/20260728214151_closure_integrity.sql`

**Reachable** on qualifying writes to `public.day_settings`. `before insert or update of is_open, setting_date on public.day_settings for each row`. Calls `smarter_dog_private.guard_day_closure_has_tasks` · [RPC0334](database-7.md#rpc0334).

Require rearrangement work for the affected bookings before closure. No-show still counts for this guard. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/178_closure_legacy_task_repair.test.sql`.

### TRIGGER0081

**`public.deposit_payments / trg_dispatch_square_deposit_refund`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

**Reachable** on qualifying writes to `public.deposit_payments`. `after update of status on public.deposit_payments for each row when ( new.status = 'refund_due' and old.status in ('completed', 'forfeited', 'pending') )`. Calls `public.dispatch_square_deposit_refund` · [RPC0080](database-2.md#rpc0080).

Initiate the refund dispatch leg. A dispatched request is still awaiting provider evidence. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0082

**`public.device_tokens / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.device_tokens`. `before insert or update or delete on public.device_tokens for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0083

**`public.device_tokens / device_tokens_updated`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

**Reachable** on qualifying writes to `public.device_tokens`. `before update on public.device_tokens for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0084

**`public.dogs / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.dogs`. `before insert or update or delete on public.dogs for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0085

**`public.dogs / dogs_updated`** · `supabase/migrations/20260330095121_initial_schema.sql`

**Reachable** on qualifying writes to `public.dogs`. `before update on dogs for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0086

**`public.dogs / trg_dogs_size_check_todo`** · `supabase/migrations/20261008120000_dog_size_check_todo.sql`

**Reachable** on qualifying writes to `public.dogs`. `after insert or update of size, reported_size, breed, name, archived_at, human_id on public.dogs for each row`. Calls `public.dogs_size_check_todo` · [RPC0082](database-2.md#rpc0082).

Re-evaluate the size-review task after a dog row changes. [Workflow](../workflows/customers.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0087

**`public.emergency_closure_reservations / emergency_closure_reservations_updated`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

**Reachable** on qualifying writes to `public.emergency_closure_reservations`. `before update on public.emergency_closure_reservations for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0088

**`public.emergency_closure_visits / emergency_closure_visits_updated`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

**Reachable** on qualifying writes to `public.emergency_closure_visits`. `before update on public.emergency_closure_visits for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0089

**`public.emergency_closures / emergency_closures_updated`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

**Reachable** on qualifying writes to `public.emergency_closures`. `before update on public.emergency_closures for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0090

**`public.groom_photos / groom_photos_updated`** · `supabase/migrations/20260422012809_groom_photos.sql`

**Reachable** on qualifying writes to `public.groom_photos`. `before update on groom_photos for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0091

**`public.humans / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.humans`. `before insert or update or delete on public.humans for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0092

**`public.humans / humans_deactivate_tokens_on_unlink`** · `supabase/migrations/20260521130000_deactivate_calendar_tokens_on_unlink.sql`

**Reachable** on qualifying writes to `public.humans`. `after update of customer_user_id on humans for each row when (old.customer_user_id is not null and new.customer_user_id is null)`. Calls `public.deactivate_calendar_tokens_on_customer_unlink` · [RPC0071](database-2.md#rpc0071).

Invalidate existing feed access on account unlink. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0093

**`public.humans / humans_stamp_opt_out_timestamps`** · `supabase/migrations/20260505210721_humans_opt_out_columns.sql`

**Reachable** on qualifying writes to `public.humans`. `BEFORE UPDATE ON humans FOR EACH ROW WHEN ( OLD.sms_opted_out IS DISTINCT FROM NEW.sms_opted_out OR OLD.whatsapp_opted_out IS DISTINCT FROM NEW.whatsapp_opted_out OR OLD.email_opted_out IS DISTINCT FROM NEW.email_opted_out )`. Calls `public.stamp_opt_out_timestamps` · [RPC0269](database-6.md#rpc0269).

Maintain the opt-out timestamps as contact choices change. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0094

**`public.humans / humans_updated`** · `supabase/migrations/20260330095121_initial_schema.sql`

**Reachable** on qualifying writes to `public.humans`. `before update on humans for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0095

**`public.humans / trg_humans_apply_number_opt_out`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

**Reachable** on qualifying writes to `public.humans`. `before insert or update of phone on public.humans for each row`. Calls `public.humans_apply_number_opt_out` · [RPC0136](database-3.md#rpc0136).

Apply an existing number-level opt-out to the human row. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/246_whatsapp_opt_out_number_race.test.sql`.

### TRIGGER0096

**`public.humans / trg_humans_guard_whatsapp_reenable`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

**Reachable** on qualifying writes to `public.humans`. `before update of whatsapp_opted_out, whatsapp_opted_out_reason on public.humans for each row when ((old.whatsapp_opted_out is true and new.whatsapp_opted_out is not true) or (old.whatsapp_opted_out_reason is not distinct from 'asked_on_whatsapp' and new.whatsapp_opted_out_reason is distinct from 'asked_on_whatsapp'))`. Calls `public.humans_guard_whatsapp_reenable` · [RPC0137](database-3.md#rpc0137).

Stop a general profile edit from bypassing the WhatsApp re-enable process. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0097

**`public.humans / trg_humans_refresh_size_check_todos`** · `supabase/migrations/20261008120000_dog_size_check_todo.sql`

**Reachable** on qualifying writes to `public.humans`. `after update of name, surname on public.humans for each row when (old.name is distinct from new.name or old.surname is distinct from new.surname)`. Calls `public.humans_refresh_size_check_todos` · [RPC0138](database-3.md#rpc0138).

Refresh dog size checks after a human record changes. [Workflow](../workflows/customers.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0098

**`public.humans / trg_prevent_customer_critical_update`** · `supabase/migrations/20260414163119_restrict_customer_self_update.sql`

**Reachable** on qualifying writes to `public.humans`. `BEFORE UPDATE ON humans FOR EACH ROW`. Calls `public.prevent_customer_critical_column_update` · [RPC0187](database-4.md#rpc0187).

Protect restricted fields from ordinary customer updates. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0099

**`public.humans / trg_reassign_deposit_payments_before_human_delete`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

**Reachable** on qualifying writes to `public.humans`. `before delete on public.humans for each row`. Calls `public.reassign_deposit_payments_before_human_delete` · [RPC0196](database-4.md#rpc0196).

Preserve the relationship to deposit payments during a human deletion. [Workflow](../workflows/money.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0100

**`public.notification_log / check_cancellation_claim`** · `supabase/migrations/20261213120000_cancellation_retry_claims.sql`

**Reachable** on qualifying writes to `public.notification_log`. `before insert or update of channel on public.notification_log for each row when (new.status = 'pending')`. Calls `smarter_dog_private.check_cancellation_claim` · [RPC0315](database-7.md#rpc0315).

Check the claim protecting a cancellation notification attempt. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0101

**`public.notification_log / trg_reconcile_notification_log_row_with_meta`** · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql`

**Reachable** on qualifying writes to `public.notification_log`. `before insert or update of provider_message_id, status on public.notification_log for each row when (new.channel = 'whatsapp' and new.status = 'sent' and new.provider_message_id is not null)`. Calls `public.reconcile_notification_log_row_with_meta` · [RPC0201](database-5.md#rpc0201).

Match an individual notification row to its Meta evidence. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0102

**`public.retention_marks / retention_marks_updated`** · `supabase/migrations/20260702182000_retention_marks.sql`

**Reachable** on qualifying writes to `public.retention_marks`. `before update on public.retention_marks for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0103

**`public.salon_config / salon_config_updated`** · `supabase/migrations/20260330095121_initial_schema.sql`

**Reachable** on qualifying writes to `public.salon_config`. `before update on salon_config for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0104

**`public.salon_todos / trg_guard_closure_rearrangement_task`** · `supabase/migrations/20260728214151_closure_integrity.sql`

**Reachable** on qualifying writes to `public.salon_todos`. `before update or delete on public.salon_todos for each row`. Calls `smarter_dog_private.guard_closure_rearrangement_task` · [RPC0333](database-7.md#rpc0333).

Protect the relationship between diary closures and rearrangement work. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0105

**`public.salon_todos / trg_salon_todos_keep_size_check_done`** · `supabase/migrations/20261008120000_dog_size_check_todo.sql`

**Reachable** on qualifying writes to `public.salon_todos`. `before update of done on public.salon_todos for each row when (old.done and not new.done and new.dog_id is not null)`. Calls `public.salon_todos_keep_size_check_done` · [RPC0232](database-5.md#rpc0232).

Preserve the completion constraint on dog size tasks. [Workflow](../workflows/customers.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0106

**`public.salon_todos / trg_staff_push_signup_review`** · `supabase/migrations/20260625140000_staff_web_push_triggers.sql`

**Reachable** on qualifying writes to `public.salon_todos`. `after insert on public.salon_todos for each row when (new.kind = 'signup_review')`. Calls `public.notify_staff_signup_review` · [RPC0179](database-4.md#rpc0179).

Request an alert when a signup needs review. [Workflow](../workflows/customers.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0107

**`public.staff_profiles / staff_profiles_updated`** · `supabase/migrations/20260330095135_auth_staff_profiles.sql`

**Reachable** on qualifying writes to `public.staff_profiles`. `before update on staff_profiles for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0108

**`public.waitlist_entries / aa_guard_oauth_write`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

**Reachable** on qualifying writes to `public.waitlist_entries`. `before insert or update or delete on public.waitlist_entries for each row`. Calls `smarter_dog_private.guard_oauth_write` · [RPC0336](database-7.md#rpc0336).

Reject OAuth writes outside the permitted command route. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0109

**`public.waitlist_entries / check_waitlist_join`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

**Reachable** on qualifying writes to `public.waitlist_entries`. `before insert on public.waitlist_entries for each row`. Calls `smarter_dog_private.check_waitlist_join` · [RPC0316](database-7.md#rpc0316).

Serialise joins for a human and date. A non-empty service map brings additional date, closure, reservation and dog checks. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0110

**`public.waitlist_entries / on_waitlist_insert`** · `supabase/migrations/20260413135120_waitlist_pg_net_trigger.sql`

**Reachable** on qualifying writes to `public.waitlist_entries`. `AFTER INSERT ON waitlist_entries FOR EACH ROW`. Calls `public.notify_waitlist_joined_trigger` · [RPC0181](database-4.md#rpc0181).

Start waitlist work on a qualifying join. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/292_customer_waitlist.test.sql`.

### TRIGGER0111

**`public.waitlist_entries / trg_staff_push_waitlist_joined`** · `supabase/migrations/20260625140000_staff_web_push_triggers.sql`

**Reachable** on qualifying writes to `public.waitlist_entries`. `after insert on public.waitlist_entries for each row`. Calls `public.notify_staff_waitlist_joined` · [RPC0180](database-4.md#rpc0180).

Request an alert when a customer joins the waiting list. [Workflow](../workflows/exceptions.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0112

**`public.whatsapp_booking_actions / whatsapp_booking_actions_updated`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

**Reachable** on qualifying writes to `public.whatsapp_booking_actions`. `before update on whatsapp_booking_actions for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0113

**`public.whatsapp_conversations / trg_supersede_drafts_on_conversation_close`** · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql`

**Reachable** on qualifying writes to `public.whatsapp_conversations`. `after update on whatsapp_conversations for each row`. Calls `public.supersede_drafts_on_conversation_close` · [RPC0272](database-6.md#rpc0272).

Retire outstanding draft replies when a conversation closes. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0114

**`public.whatsapp_conversations / trg_whatsapp_conversation_apply_opt_out`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

**Reachable** on qualifying writes to `public.whatsapp_conversations`. `after insert or update of whatsapp_opted_out_at on public.whatsapp_conversations for each row when (new.whatsapp_opted_out_at is not null and new.channel = 'whatsapp')`. Calls `public.whatsapp_conversation_apply_opt_out` · [RPC0292](database-6.md#rpc0292).

Apply an existing opt-out to the conversation. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `supabase/tests/246_whatsapp_opt_out_number_race.test.sql`.

### TRIGGER0115

**`public.whatsapp_conversations / trg_whatsapp_conversation_guard_stop`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

**Reachable** on qualifying writes to `public.whatsapp_conversations`. `before insert or update of whatsapp_opted_out_at, whatsapp_last_stop_at, phone_e164, channel on public.whatsapp_conversations for each row`. Calls `public.whatsapp_conversation_guard_stop` · [RPC0293](database-6.md#rpc0293).

Reject conversation changes that would bypass a stop. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0116

**`public.whatsapp_conversations / trg_whatsapp_conversation_supersede_stop_acks`** · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql`

**Reachable** on qualifying writes to `public.whatsapp_conversations`. `after update of whatsapp_opted_out_at on public.whatsapp_conversations for each row when (old.whatsapp_opted_out_at is not null and new.whatsapp_opted_out_at is null)`. Calls `public.whatsapp_conversation_supersede_stop_acks` · [RPC0294](database-6.md#rpc0294).

Supersede obsolete acknowledgements when the stop state changes. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0117

**`public.whatsapp_conversations / trg_whatsapp_conversations_reopen_on_new_inbound`** · `supabase/migrations/20260614120000_clear_snooze_on_inbound.sql`

**Reachable** on qualifying writes to `public.whatsapp_conversations`. `before update on whatsapp_conversations for each row`. Calls `public.reopen_on_new_inbound` · [RPC0215](database-5.md#rpc0215).

Reopen a conversation when the customer sends a new message. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0118

**`public.whatsapp_conversations / whatsapp_agent_state_revision`** · `supabase/migrations/20261002140000_whatsapp_agent_state_revision.sql`

**Reachable** on qualifying writes to `public.whatsapp_conversations`. `before update on public.whatsapp_conversations for each row`. Calls `public.bump_whatsapp_agent_state_revision` · [RPC0027](database-1.md#rpc0027).

Advance the version checked by competing agent state updates. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0119

**`public.whatsapp_conversations / whatsapp_conversations_updated`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

**Reachable** on qualifying writes to `public.whatsapp_conversations`. `before update on whatsapp_conversations for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0120

**`public.whatsapp_drafts / trg_whatsapp_drafts_guard_stop_ack`** · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql`

**Reachable** on qualifying writes to `public.whatsapp_drafts`. `before insert on public.whatsapp_drafts for each row`. Calls `public.whatsapp_drafts_guard_stop_ack` · [RPC0295](database-6.md#rpc0295).

Restrict drafts that purport to acknowledge an opt-out. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · `src/security/whatsappStopAckGuardsMigration.test.ts`, `supabase/tests/250_whatsapp_stop_ack_guards.test.sql`.

### TRIGGER0121

**`public.whatsapp_drafts / trg_whatsapp_drafts_guard_stop_ack_restore`** · `supabase/migrations/20261017120000_whatsapp_stop_ack_guards.sql`

**Reachable** on qualifying writes to `public.whatsapp_drafts`. `before update of state on public.whatsapp_drafts for each row when (new.state = 'pending' and old.state is distinct from 'pending')`. Calls `public.whatsapp_drafts_guard_stop_ack` · [RPC0295](database-6.md#rpc0295).

Restrict drafts that purport to acknowledge an opt-out. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0122

**`public.whatsapp_drafts / whatsapp_drafts_updated`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

**Reachable** on qualifying writes to `public.whatsapp_drafts`. `before update on whatsapp_drafts for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0123

**`public.whatsapp_events / whatsapp_events_fire_agent`** · `supabase/migrations/20260424001657_whatsapp_agent_trigger.sql`

**Reachable** on qualifying writes to `public.whatsapp_events`. `after insert on whatsapp_events for each row when (new.signature_valid = true and new.processing_status = 'pending')`. Calls `public.fire_whatsapp_agent` · [RPC0097](database-2.md#rpc0097).

Start the WhatsApp agent path from a database event. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0124

**`public.whatsapp_messages / trg_reconcile_notification_log_on_meta_delivery`** · `supabase/migrations/20261101120000_notification_log_reconcile_meta_delivery.sql`

**Reachable** on qualifying writes to `public.whatsapp_messages`. `after update of status on public.whatsapp_messages for each row when (new.status in ('delivered', 'read') and old.status = 'failed' and new.direction = 'outbound' and new.meta_message_id is not null)`. Calls `public.reconcile_notification_log_on_meta_delivery` · [RPC0199](database-4.md#rpc0199).

Reconcile a successful Meta delivery event with notification history. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0125

**`public.whatsapp_messages / trg_reconcile_notification_log_on_meta_failure`** · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql`

**Reachable** on qualifying writes to `public.whatsapp_messages`. `after update of status on public.whatsapp_messages for each row when (new.status = 'failed' and old.status is distinct from 'failed' and new.direction = 'outbound' and new.meta_message_id is not null)`. Calls `public.reconcile_notification_log_on_meta_failure` · [RPC0200](database-4.md#rpc0200).

Reconcile Meta failure evidence with notification history. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0126

**`public.whatsapp_messages / trg_staff_push_inbound_message`** · `supabase/migrations/20260625140000_staff_web_push_triggers.sql`

**Reachable** on qualifying writes to `public.whatsapp_messages`. `after insert on public.whatsapp_messages for each row when (new.direction = 'inbound')`. Calls `public.notify_staff_inbound_message` · [RPC0178](database-4.md#rpc0178).

Request an alert to staff when a new message arrives. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0127

**`public.whatsapp_messages / trg_supersede_drafts_on_new_inbound`** · `supabase/migrations/20260520240000_auto_supersede_stale_drafts.sql`

**Reachable** on qualifying writes to `public.whatsapp_messages`. `after insert on whatsapp_messages for each row`. Calls `public.supersede_drafts_on_new_inbound` · [RPC0273](database-6.md#rpc0273).

Retire stale draft replies when a newer message arrives. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0128

**`public.whatsapp_messages / trg_whatsapp_last_message`** · `supabase/migrations/20260623120000_whatsapp_last_message.sql`

**Reachable** on qualifying writes to `public.whatsapp_messages`. `after insert on whatsapp_messages for each row`. Calls `public.sync_whatsapp_conversation_last_message` · [RPC0278](database-6.md#rpc0278).

Refresh the conversation's last-message information. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0129

**`public.whatsapp_messages / whatsapp_messages_bump_unread`** · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql`

**Reachable** on qualifying writes to `public.whatsapp_messages`. `after insert on whatsapp_messages for each row`. Calls `public.bump_conversation_unread` · [RPC0026](database-1.md#rpc0026).

Reflect a new message in the conversation unread count. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0130

**`public.whatsapp_messages / whatsapp_messages_sync_last_outbound`** · `supabase/migrations/20260427145146_whatsapp_last_outbound_at.sql`

**Reachable** on qualifying writes to `public.whatsapp_messages`. `after insert on whatsapp_messages for each row`. Calls `public.sync_whatsapp_conversation_last_outbound` · [RPC0279](database-6.md#rpc0279).

Refresh the last outbound information following a send. [Workflow](../workflows/messaging.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0131

**`public.whatsapp_reschedule_receipts / trg_guard_whatsapp_reschedule_receipt`** · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql`

**Reachable** on qualifying writes to `public.whatsapp_reschedule_receipts`. `before update on public.whatsapp_reschedule_receipts for each row`. Calls `public.guard_whatsapp_reschedule_receipt` · [RPC0133](database-3.md#rpc0133).

Protect WhatsApp reschedule evidence used on replay. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0132

**`public.whatsapp_templates / whatsapp_templates_updated`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

**Reachable** on qualifying writes to `public.whatsapp_templates`. `before update on whatsapp_templates for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0133

**`smarter_dog_private.emergency_rebooking_notifications / emergency_rebooking_notifications_updated`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

**Reachable** on qualifying writes to `smarter_dog_private.emergency_rebooking_notifications`. `before update on smarter_dog_private.emergency_rebooking_notifications for each row`. Calls `public.update_modified_column` · [RPC0283](database-6.md#rpc0283).

Refresh the row's modification timestamp. [Workflow](../workflows/records.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0134

**`smarter_dog_private.late_cancellation_history / audit_late_cancellation`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

**Reachable** on qualifying writes to `smarter_dog_private.late_cancellation_history`. `after insert or update on smarter_dog_private.late_cancellation_history for each row`. Calls `smarter_dog_private.audit_late_cancellation` · [RPC0306](database-7.md#rpc0306).

Audit changes to historical late-cancellation records. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.

### TRIGGER0135

**`smarter_dog_private.staff_reschedule_intents / record_staff_reschedule_attempt_event`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

**Reachable** on qualifying writes to `smarter_dog_private.staff_reschedule_intents`. `after update on smarter_dog_private.staff_reschedule_intents for each row when (old.state is distinct from new.state or old.attempt_id is distinct from new.attempt_id)`. Calls `smarter_dog_private.record_staff_reschedule_attempt_event` · [RPC0354](database-8.md#rpc0354).

Append evidence about a staff reschedule delivery attempt. [Workflow](../workflows/changes.md). The writer must pass the applicable table or RPC gate. The binding runs in that transaction. INSERT supplies NEW, DELETE supplies OLD and UPDATE supplies both. A BEFORE return can change or suppress the row. An AFTER return is ignored. See the linked body for writes, refusals and replay guards. An uncaught failure rolls back the statement. Retrying the write can fire the trigger again. Test references · no direct test reference located.
