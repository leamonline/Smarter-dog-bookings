# Database routines · 4

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0151

**`public.list_customer_trusted_humans()`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

Return trusted people available to the customer. [Workflow](../workflows/records.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `table ( id uuid, name text, surname text, phone text, relationship text )`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `listCustomerTrustedHumans` · `src/supabase/hooks/useCustomerDashboardData.ts`.
- Direct SQL · from `public.human_trusted_contacts` · join `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759).
- Test references · `src/components/customer/CustomerDashboard.profileSave.writePath.component.test.jsx`, `src/security/legalRiskTranche1Migration.test.ts`, `supabase/tests/120_trusted_contact_lock.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0152

**`public.list_emergency_closures(int)`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

List emergency closures for the staff workflow. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_limit integer optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `listEmergencyClosures` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215100000) → grant execute authenticated (20261215100000).
- Test references · no direct test reference located.

### RPC0153

**`public.list_staff_booking_policy_attention()`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

Identify visits requiring staff attention under the booking policy. [Workflow](../workflows/salon-day.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · `require_staff`.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/bookingPolicyRepo.ts` · Wrapper candidates · `listStaffBookingPolicyAttention` · no other non-test browser reference located.
- Direct SQL · from `public.booking_change_requests`, `public.booking_deposit_money_reconciliations`, `public.booking_financial_ledger`, `public.booking_service_prepayment_reconciliations`, `public.booking_visit_deposits`, `public.booking_visits` · join `public.booking_visit_deposits`, `public.booking_visits`.
- Calls · [RPC0226](database-5.md#rpc0226) `public.resolve_deposit_requirement` · [RPC0310](database-7.md#rpc0310) `smarter_dog_private.booking_policy_due_at_or_before` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144013) → grant execute authenticated (20260726144013).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyProjectionsMigration.test.ts`, `src/supabase/repositories/bookingPolicyRepo.test.ts`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.

### RPC0154

**`public.list_staff_booking_visit(uuid)`** · `supabase/migrations/20260726144013_staff_booking_policy_projections.sql`

Read a visit for staff use. [Workflow](../workflows/booking.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · `require_staff`.
Inputs · `p_visit_id uuid`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/bookingPolicyRepo.ts` · Wrapper candidates · `getStaffBookingVisit` · no other non-test browser reference located.
- Direct SQL · from `public.booking_change_destination_reservations`, `public.booking_change_requests`, `public.booking_deposit_money_reconciliations`, `public.booking_financial_ledger`, `public.booking_policy_audit`, `public.booking_policy_incident_audit`, `public.booking_policy_incidents`, `public.booking_service_prepayment_reconciliations`, `public.booking_visits`, `public.bookings` · join `public.booking_visit_bill_summary`, `public.booking_visit_deposits`, `public.booking_visits`, `public.dogs`, `public.humans`.
- Calls · [RPC0021](database-1.md#rpc0021) `public.booking_visit_data_quality` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144013) → grant execute authenticated (20260726144013).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyProjectionsMigration.test.ts`, `src/supabase/repositories/bookingPolicyRepo.test.ts`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.

### RPC0155

**`public.list_staff_unified_inbox()`** · `supabase/migrations/20261122170000_app_messaging.sql`

Load the combined staff conversation list. [Workflow](../workflows/messaging.md)

Gated · VITE_APP_INBOX_ENABLED defaults off for the staff overlay. SQL security **invoker**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `no declared arguments`. Result · `table ( thread_key text, human_id uuid, whatsapp_conversation_id uuid, app_conversation_id uuid, channels text[], last_channel text, last_message_at timestamptz, last_message_text text, last_message_direction text, staff_unread_count integer, phone_e164 text, customer_name text, customer_surname text, app_unread_count integer )`.

- Referenced by `src/supabase/hooks/useAppInboxOverlay.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `listStaffUnifiedInbox` · no other non-test browser reference located.
- Direct SQL · from `public.app_conversations`, `public.whatsapp_conversations` · join `public.humans`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `28000`, `42501`, `not_authenticated`, `not_staff`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261122170000) → grant execute authenticated (20261122170000).
- Test references · `supabase/tests/266_app_messaging.test.sql`.

### RPC0156

**`public.list_staff_unified_thread(uuid,uuid)`** · `supabase/migrations/20261122170000_app_messaging.sql`

Read messages for the selected combined thread. [Workflow](../workflows/messaging.md)

Gated · VITE_APP_INBOX_ENABLED defaults off for the staff overlay. SQL security **invoker**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_human_id uuid optional, p_whatsapp_conversation_id uuid optional`. Result · `table ( id uuid, channel text, direction text, body text, sent_at timestamptz, status text, sender text, staff_user_id uuid, error_message text, reaction_emoji text, media_path text, media_mime text, meta_message_id text, in_reply_to_meta_id text )`.

- Referenced by `src/supabase/hooks/useAppInboxOverlay.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `listStaffUnifiedThread` · no other non-test browser reference located.
- Direct SQL · from `public.app_messages`, `public.whatsapp_messages` · join `public.app_conversations`, `public.whatsapp_conversations`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `28000`, `42501`, `not_authenticated`, `not_staff`, `thread_required`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261122170000) → grant execute authenticated (20261122170000).
- Test references · `src/supabase/hooks/useAppInboxOverlay.component.test.jsx`, `supabase/tests/266_app_messaging.test.sql`.

### RPC0157

**`public.log_booking_capacity_event()`** · `supabase/migrations/20260622100000_daily_dog_cap.sql`

Record a capacity measurement independently of the booking itself. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `current_setting`, `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0054](triggers.md#trigger0054).
- Direct SQL · insert into `public.booking_capacity_audit`. Other effects or returns · `return null`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615170000).
- Test references · `src/engine/capacityTrigger.test.ts`.

### RPC0158

**`public.log_booking_denial(text,text,date,text,text,text,int,text,bool,bool,uuid)`** · `supabase/migrations/20261214120000_harden_telemetry_rpcs.sql`

Record a denied booking attempt for analysis. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.role`, `is_staff`.
Inputs · `p_reason_code text, p_source text optional, p_requested_date date optional, p_slot text optional, p_size text optional, p_service text optional, p_dog_count int optional, p_reason_detail text optional, p_alternative_shown boolean optional, p_alternative_taken boolean optional, p_human_id uuid optional`. Result · `uuid`.

- Referenced by `src/supabase/rpc.ts`, `supabase/functions/whatsapp-flow-endpoint/index.ts` · Wrapper candidates · `logBookingDenial` · `src/supabase/hooks/useCustomerBookingWizard.ts`.
- Direct SQL · insert into `public.booking_denials`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260702181000) → grant execute authenticated, service_role (20260702181000) → revoke execute public, anon, authenticated (20261214120000) → grant execute authenticated, service_role (20261214120000).
- Test references · `src/security/telemetryRpcHardening.test.ts`, `supabase/tests/050_booking_denials.test.sql`, `supabase/tests/286_telemetry_rpc_hardening.test.sql`.

### RPC0159

**`public.log_funnel_event(uuid,text,uuid,int,int,timestamptz,text,text,text)`** · `supabase/migrations/20261214120000_harden_telemetry_rpcs.sql`

Record a stage in the booking funnel. [Workflow](../workflows/booking.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.role`, `is_staff`.
Inputs · `p_session_id uuid, p_step text, p_human_id uuid optional, p_dog_count int optional, p_step_index int optional, p_occurred_at timestamptz optional, p_blocked_reason text optional, p_failure_code text optional, p_failure_detail text optional`. Result · `void`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `logFunnelEvent` · `src/supabase/hooks/useCustomerBookingWizard.ts`.
- Direct SQL · insert into `public.booking_funnel_events`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260830223000) → grant execute authenticated (20260830223000) → revoke execute public, anon, authenticated (20261214120000) → grant execute authenticated (20261214120000).
- Test references · `src/security/telemetryRpcHardening.test.ts`, `supabase/tests/070_booking_funnel.test.sql`, `supabase/tests/286_telemetry_rpc_hardening.test.sql`.

### RPC0160

**`public.mark_app_messages_read(uuid)`** · `supabase/migrations/20261122170000_app_messaging.sql`

Update read state and unread counters for the other party's messages. [Workflow](../workflows/messaging.md)

Reachable · native client. VITE_APP_INBOX_ENABLED defaults off for staff browser reads. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_conversation_id uuid`. Result · `table ( out_conversation_id uuid, out_unread_count integer )`.

- Referenced by `ios/SmarterDog/MessengerClient.swift`, `src/supabase/hooks/useAppInboxOverlay.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `markAppMessagesRead` · no other non-test browser reference located.
- Direct SQL · from `public.app_conversations`, `public.app_messages`, `public.humans` · update `public.app_conversations`, `public.app_messages`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `28000`, `42704`, `not_authenticated`, `not_found`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261122170000) → grant execute authenticated (20261122170000).
- Test references · `src/supabase/hooks/useAppInboxOverlay.component.test.jsx`, `supabase/tests/266_app_messaging.test.sql`.

### RPC0161

**`public.mark_booking_visit_no_show(uuid,int,text,uuid)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Record non-attendance at visit level. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `markBookingVisitNoShow` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0203](database-5.md#rpc0203) `public.record_booking_incident` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff`.
- Failure indicators · `policy_not_active`. Concurrency and retry evidence · `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0162

**`public.mark_reminder_confirmed(uuid)`** · `supabase/migrations/20260919130000_reconfirmed_from_customer_confirmation.sql`

Apply an eligible reminder reply to recent bookings. [Workflow](../workflows/salon-day.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_human_id uuid`. Result · `setof uuid`.

- Referenced by `supabase/functions/whatsapp-agent/handler.ts`.
- Direct SQL · from `public.dogs`, `public.notification_log` · update `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260531120000) → grant execute service_role (20260531120000) → revoke execute anon, authenticated, public (20260615150000) → revoke all public, anon, authenticated (20260825100000) → grant execute service_role (20260825100000) → revoke all public (20260919130000) → revoke all anon (20260919130000) → revoke all authenticated (20260919130000).
- Test references · `src/lib/whatsapp/reminderConfirmReply.test.ts`, `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/tests/181_staff_reminder_confirmation.test.sql`, `supabase/tests/226_reconfirmed_from_confirmation.test.sql`.

### RPC0163

**`public.mark_whatsapp_conversation_read(uuid)`** · `supabase/migrations/20260424021708_whatsapp_unread_count_fix.sql`

Clear the selected WhatsApp conversation's unread state. [Workflow](../workflows/messaging.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_conversation_id uuid`. Result · `void`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `markWhatsappConversationRead` · `src/supabase/hooks/useWhatsAppInbox.ts`.
- Direct SQL · update `public.whatsapp_conversations`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260424021708) → grant execute authenticated (20260424021708) → grant execute authenticated (20260520100000) → revoke execute anon (20261216220100).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0164

**`public.mcp_confirm_booking_action(uuid,text)`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Validate a prepared action and execute its stored operation under the customer grant. [Workflow](../workflows/booking.md)

Gated · MCP_CUSTOMER_AUTH_ENABLED off by default for consent. The tool path also requires MCP_CUSTOMER_ENABLED, off by default. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_confirmation_id uuid, p_expected_payload_hash text`. Result · `jsonb`.

- Referenced by `mcp/customerTools.ts`.
- Direct SQL · from `smarter_dog_private.mcp_pending_confirmations` · update `smarter_dog_private.mcp_pending_confirmations`.
- Calls · [RPC0028](database-1.md#rpc0028) `public.cancel_customer_booking` · [RPC0053](database-2.md#rpc0053) `public.create_customer_booking_group` · [RPC0221](database-5.md#rpc0221) `public.reschedule_customer_booking` · [RPC0337](database-7.md#rpc0337) `smarter_dog_private.has_active_mcp_grant` · [RPC0343](database-7.md#rpc0343) `smarter_dog_private.jwt_oauth_client_id`.
- Failure indicators · `22023`, `42501`, `P0001`, `confirmation_expired`, `confirmation_not_found`, `confirmation_payload_mismatch`, `invalid_mcp_action`, `oauth_write_grant_required`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261222180000) → grant execute authenticated (20261222180000).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `supabase/tests/294_mcp_oauth_isolation.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0165

**`public.mcp_get_customer_context()`** · `supabase/migrations/20261223134500_mcp_customer_context_unassigned_grant.sql`

Assemble the signed-in customer's context for MCP tools. [Workflow](../workflows/booking.md)

Gated · MCP_CUSTOMER_AUTH_ENABLED off by default for consent. The tool path also requires MCP_CUSTOMER_ENABLED, off by default. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by `mcp/consentPage.ts`, `mcp/customerTools.ts`.
- Direct SQL · from `public.dogs`, `public.humans`, `public.salon_config`, `public.staff_profiles`, `smarter_dog_private.mcp_customer_grants`.
- Calls · [RPC0343](database-7.md#rpc0343) `smarter_dog_private.jwt_oauth_client_id`.
- Failure indicators · `28000`, `42501`, `P0001`, `customer_not_approved`, `customer_not_linked`, `mcp_grant_inactive`, `not_authenticated`, `staff_oauth_forbidden`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261222180000) → grant execute authenticated (20261222180000) → revoke all public, anon, authenticated (20261223134500) → grant execute authenticated (20261223134500).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `mcp/vercelRuntime.test.ts`, `supabase/tests/294_mcp_oauth_isolation.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0166

**`public.mcp_guard_api_request()`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

Apply the OAuth request boundary before API execution. [Workflow](../workflows/records.md)

Reachable · database binding. SQL security **definer**. Direct identity checks or context reads · `auth.jwt`, `current_setting`, `mcp_oauth_grant_active`.
Inputs · `no declared arguments`. Result · `void`.

- Referenced by PostgREST authenticator pre-request hook in `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`.
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · `42501`, `oauth_endpoint_denied`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261223160000) → grant execute anon, authenticated, service_role (20261223160000).
- Test references · `mcp/oauthAllowlist.test.ts`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0167

**`public.mcp_oauth_grant_active(text)`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Verify that the current OAuth grant is still active. [Workflow](../workflows/records.md)

Reachable · checks OAuth context at the database boundary. MCP tool access separately requires enabled server flags. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_min_level text optional`. Result · `boolean`.

- Referenced by [POLICY0020](policies.md#policy0020) · [POLICY0048](policies.md#policy0048) · [POLICY0070](policies.md#policy0070).
- Direct SQL · no named application table operation matched.
- Calls · [RPC0337](database-7.md#rpc0337) `smarter_dog_private.has_active_mcp_grant` · [RPC0343](database-7.md#rpc0343) `smarter_dog_private.jwt_oauth_client_id`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261222180000) → grant execute authenticated (20261222180000).
- Test references · no direct test reference located.

### RPC0168

**`public.mcp_prepare_booking_action(text,text,text,jsonb,jsonb)`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Validate and store a proposed action for later confirmation. This does not reserve a slot. [Workflow](../workflows/booking.md)

Gated · MCP_CUSTOMER_AUTH_ENABLED off by default for consent. The tool path also requires MCP_CUSTOMER_ENABLED, off by default. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_action text, p_idempotency_key text, p_payload_hash text, p_summary jsonb, p_request_payload jsonb`. Result · `table ( confirmation_id uuid, expires_at timestamptz )`.

- Referenced by `mcp/customerTools.ts`.
- Direct SQL · from `smarter_dog_private.mcp_customer_grants`, `smarter_dog_private.mcp_pending_confirmations` · insert into `smarter_dog_private.mcp_pending_confirmations`.
- Calls · [RPC0337](database-7.md#rpc0337) `smarter_dog_private.has_active_mcp_grant` · [RPC0343](database-7.md#rpc0343) `smarter_dog_private.jwt_oauth_client_id`.
- Failure indicators · `22023`, `23505`, `42501`, `idempotency_key_conflict`, `invalid_idempotency_key`, `invalid_mcp_action`, `invalid_payload_hash`, `invalid_request_payload`, `invalid_summary`, `oauth_write_grant_required`. Concurrency and retry evidence · `idempotency_key`, `p_idempotency_key`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261222180000) → grant execute authenticated (20261222180000).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `supabase/tests/294_mcp_oauth_isolation.test.sql`.

### RPC0169

**`public.mcp_record_customer_consent(text,text,int)`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Persist the customer's decision for the MCP client. [Workflow](../workflows/records.md)

Gated · MCP_CUSTOMER_AUTH_ENABLED off by default for consent. The tool path also requires MCP_CUSTOMER_ENABLED, off by default. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_client_id text, p_permission_level text, p_ttl_seconds integer optional`. Result · `table ( grant_id uuid, permission_level text, expires_at timestamptz )`.

- Referenced by `mcp/consentPage.ts`.
- Direct SQL · from `public.humans`, `public.staff_profiles` · insert into `smarter_dog_private.mcp_customer_grants`.
- Calls · [RPC0343](database-7.md#rpc0343) `smarter_dog_private.jwt_oauth_client_id`.
- Failure indicators · `22023`, `28000`, `42501`, `P0001`, `customer_not_approved`, `customer_not_linked`, `invalid_client_id`, `invalid_permission_level`, `invalid_ttl_seconds`, `not_authenticated`, `oauth_cannot_record_consent`, `staff_oauth_forbidden`. Concurrency and retry evidence · `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261222180000) → grant execute authenticated (20261222180000).
- Test references · `supabase/tests/294_mcp_oauth_isolation.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0170

**`public.mcp_revoke_customer_grant(text)`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Revoke the customer's MCP grant. [Workflow](../workflows/records.md)

Gated · MCP_CUSTOMER_AUTH_ENABLED off by default for consent. The tool path also requires MCP_CUSTOMER_ENABLED, off by default. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_client_id text optional`. Result · `integer`.

- Referenced by `mcp/consentPage.ts`, `mcp/customerTools.ts`.
- Direct SQL · update `smarter_dog_private.mcp_customer_grants`, `smarter_dog_private.mcp_pending_confirmations`.
- Calls · [RPC0343](database-7.md#rpc0343) `smarter_dog_private.jwt_oauth_client_id`.
- Failure indicators · `28000`, `42501`, `not_authenticated`, `oauth_client_mismatch`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261222180000) → grant execute authenticated (20261222180000).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `supabase/tests/294_mcp_oauth_isolation.test.sql`.

### RPC0171

**`public.merge_humans(uuid,uuid)`** · `supabase/migrations/20261210020000_merge_humans_visit_child_preflight.sql`

Consolidate human records subject to relationship and visit checks. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_winner uuid, p_loser uuid`. Result · `void`.

- Referenced by [RPC0148](database-3.md#rpc0148) · `src/supabase/rpc.ts` · Wrapper candidates · `mergeHumans` · `src/components/layout/StaffModals.jsx`, `src/supabase/hooks/humans/useHumanLifecycle.ts`, `src/supabase/hooks/useHumans.ts`.
- Direct SQL · delete from `public.app_conversations`, `public.booking_lineages`, `public.booking_visits`, `public.humans` · from `public.app_conversations`, `public.app_messages`, `public.booking_visits`, `public.bookings`, `public.customer_booking_rule_overrides`, `public.dogs`, `public.human_trusted_contacts`, `public.humans` · join `public.booking_visits`, `public.bookings`, `public.dogs` · update `public.app_conversations`, `public.app_messages`, `public.bookings`, `public.customer_booking_rule_overrides`, `public.customer_trusted_contacts`, `public.dogs`, `public.human_trusted_contacts`, `public.humans`, `public.notification_log`, `public.waitlist_entries`, `public.whatsapp_conversations`, `smarter_dog_private.late_cancellation_history`.
- Calls · [RPC0096](database-2.md#rpc0096) `public.find_or_create_legacy_visit` · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0344](database-7.md#rpc0344) `smarter_dog_private.merge_has_blocking_visit_children`.
- Failure indicators · `P0001`, `merge_lock_conflict`, `merge_visit_linked_records`. Concurrency and retry evidence · `for update`, `nowait`, `pg_try_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260608120000) → revoke all anon (20260608120000) → grant execute authenticated (20260608120000) → revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759) → revoke all public (20261016120000) → revoke all anon (20261016120000) → revoke all authenticated (20261016120000) → grant execute authenticated (20261016120000) → revoke all public (20261115120100) → revoke all anon (20261115120100) → revoke all authenticated (20261115120100) → grant execute authenticated (20261115120100) → revoke all public (20261129120500) → revoke all anon (20261129120500) → revoke all authenticated (20261129120500) → grant execute authenticated (20261129120500) → revoke all public (20261210020000) → revoke all anon (20261210020000) → revoke all authenticated (20261210020000) → grant execute authenticated (20261210020000).
- Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`, `src/security/legalRiskTranche1Migration.test.ts`, `src/security/whatsappOptOutFollowupsMigration.test.ts`, `src/supabase/hooks/humans/useHumanLifecycle.component.test.jsx`, `src/supabase/hooks/useHumans.component.test.jsx`.

### RPC0172

**`public.normalise_trusted_contact_phone(text)`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

Normalise a trusted contact's telephone input before comparison. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_raw text`. Result · `text`.

- Referenced by [RPC0233](database-5.md#rpc0233).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `invalid_mobile`, `invalid_phone`, `phone_required`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261115120100) → revoke all anon (20261115120100) → revoke all authenticated (20261115120100).
- Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`.

### RPC0173

**`public.notify_on_booking_cancelled()`** · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql`

Initiate cancellation notification work for a qualifying change. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0041](triggers.md#trigger0041).
- Direct SQL · no named application table operation matched. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000) → revoke execute public, anon, authenticated (20260916120000).
- Test references · `supabase/tests/145_whatsapp_reschedule_notifications.test.sql`.

### RPC0174

**`public.notify_on_booking_insert()`** · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql`

Initiate confirmation work for a newly inserted appointment. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0055](triggers.md#trigger0055).
- Direct SQL · no named application table operation matched. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000) → revoke execute public, anon, authenticated (20260916120000).
- Test references · `supabase/tests/145_whatsapp_reschedule_notifications.test.sql`.

### RPC0175

**`public.notify_on_booking_ready()`** · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql`

Historical automatic ready notification. The binding was removed. [Workflow](../workflows/salon-day.md)

Retired · trigger removed, routine retained. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by no indexed direct caller.
- Direct SQL · no named application table operation matched. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000) → revoke execute public, anon, authenticated (20260916120000).
- Test references · no direct test reference located.

### RPC0176

**`public.notify_slack_booking_event()`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

Forward an eligible booking event for Slack alert processing. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0010](triggers.md#trigger0010).
- Direct SQL · no named application table operation matched. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260916090000).
- Test references · `supabase/tests/223_slack_alerts.test.sql`.

### RPC0177

**`public.notify_staff_booking_event()`** · `supabase/migrations/20260625140000_staff_web_push_triggers.sql`

Request an alert to staff for a booking event. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0011](triggers.md#trigger0011).
- Direct SQL · no named application table operation matched. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260701213000).
- Test references · no direct test reference located.

### RPC0178

**`public.notify_staff_inbound_message()`** · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql`

Request an alert to staff when a new message arrives. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0126](triggers.md#trigger0126).
- Direct SQL · from `public.whatsapp_conversations` · join `public.humans`. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260701213000).
- Test references · no direct test reference located.

### RPC0179

**`public.notify_staff_signup_review()`** · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql`

Request an alert when a signup needs review. [Workflow](../workflows/customers.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0106](triggers.md#trigger0106).
- Direct SQL · from `public.humans`. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260701213000).
- Test references · no direct test reference located.

### RPC0180

**`public.notify_staff_waitlist_joined()`** · `supabase/migrations/20260627130000_staff_push_trigger_guard.sql`

Request an alert when a customer joins the waiting list. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0111](triggers.md#trigger0111).
- Direct SQL · from `public.humans`. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260701213000).
- Test references · no direct test reference located.

### RPC0181

**`public.notify_waitlist_joined_trigger()`** · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql`

Start waitlist work on a qualifying join. [Workflow](../workflows/exceptions.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0110](triggers.md#trigger0110).
- Direct SQL · no named application table operation matched. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000) → revoke execute public, anon, authenticated (20260916120000).
- Test references · no direct test reference located.

### RPC0182

**`public.offer_waitlist_entry(uuid,jsonb,jsonb,text)`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

Offer an eligible place to a waiting customer. [Workflow](../workflows/exceptions.md)

Gated · WAITLIST_OFFERS_ENABLED defaults off for automatic offers. SQL security **definer**. Direct identity checks or context reads · `current_setting`.
Inputs · `p_id uuid, p_slots jsonb, p_snapshot jsonb, p_preference text`. Result · `timestamptz`.

- Referenced by `supabase/functions/waitlist-offers/index.ts`.
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.emergency_closure_reservations`, `public.waitlist_entries` · update `public.waitlist_entries`. Other effects or returns · `return null`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0369](database-8.md#rpc0369) `smarter_dog_private.waitlist_capacity`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated (20261216100000) → grant execute service_role (20261216100000).
- Test references · `supabase/tests/292_customer_waitlist.test.sql`.

### RPC0183

**`public.on_booking_completed_change()`** · `supabase/migrations/20260627160000_booking_completion.sql`

Apply the downstream changes associated with an appointment's completion state. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0056](triggers.md#trigger0056) · [TRIGGER0057](triggers.md#trigger0057).
- Direct SQL · from `public.bookings` · insert into `public.booking_events` · update `public.dogs`. Other effects or returns · `return new`.
- Calls · [RPC0014](database-1.md#rpc0014) `public.booking_event_party` · [RPC0227](database-5.md#rpc0227) `public.resolve_event_actor`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260701213000).
- Test references · no direct test reference located.

### RPC0184

**`public.pipeline_health_counts(int,int)`** · `supabase/migrations/20261020110000_pipeline_health_line.sql`

Return aggregate health indicators for the notification pipeline. [Workflow](../workflows/messaging.md)

Gated · the Slack alert path uses SLACK_ALERTS_ENABLED, off by default. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_pending_after_minutes integer, p_window_hours integer`. Result · `jsonb`.

- Referenced by `supabase/functions/slack-alerts/index.ts`.
- Direct SQL · from `public.notification_log`, `public.whatsapp_events`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261020110000) → grant execute service_role (20261020110000).
- Test references · `supabase/tests/256_pipeline_health_counts.test.sql`.

### RPC0185

**`public.policy_for_confirmation(timestamptz)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Resolve the policy used at confirmation. [Workflow](../workflows/booking.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_confirmed_at timestamptz`. Result · `text`.

- Referenced by [RPC0008](database-1.md#rpc0008) · [RPC0320](database-7.md#rpc0320) · [RPC0322](database-7.md#rpc0322) · [RPC0358](database-8.md#rpc0358).
- Direct SQL · from `public.booking_policy_versions`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144001).
- Test references · no direct test reference located.

### RPC0186

**`public.prepare_square_deposit_charge(uuid,uuid)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Validate the outstanding amount and prepare the card attempt before charging. [Workflow](../workflows/money.md)

Gated · IOS_DEPOSITS_ENABLED defaults off for new charges. Existing attempts can still settle. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_id uuid, p_customer_user_id uuid`. Result · `jsonb`.

- Referenced by `supabase/functions/square-deposit-charge/handler.ts`.
- Direct SQL · from `public.bookings`, `public.deposit_payments`, `public.dogs` · insert into `public.deposit_payments` · join `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · `booking_not_found`, `booking_not_payable`, `deposit_already_paid`, `deposit_not_required`, `deposit_waived`. Concurrency and retry evidence · `for update`, `idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261212153400) → grant execute service_role (20261212153400).
- Test references · `supabase/functions/square-deposit-charge/handler.test.ts`, `supabase/tests/266_square_deposit_payments.test.sql`.

### RPC0187

**`public.prevent_customer_critical_column_update()`** · `supabase/migrations/20260513070109_allow_customer_self_claim_user_id.sql`

Protect restricted fields from ordinary customer updates. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0098](triggers.md#trigger0098).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · `supabase/tests/244_whatsapp_number_opt_out.test.sql`.

### RPC0188

**`public.preview_booking_visit_backfill_reconciliation(text,text,jsonb)`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Preview the reconciliation of visit backfill evidence. [Workflow](../workflows/records.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_review_key text, p_action text, p_payload jsonb`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_visit_backfill_review`.
- Calls · [RPC0024](database-1.md#rpc0024) `public.booking_visit_reconciliation_snapshot` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `42501`, `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144000) → revoke all anon (20260726144000) → revoke all authenticated (20260726144000) → grant execute authenticated (20260726144000).
- Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.

### RPC0189

**`public.preview_customer_cancel_visit(uuid)`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

Preview the effect of a customer visit cancellation. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_visit_id uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `previewCustomerCancelVisit` · no other non-test browser reference located.
- Direct SQL · from `public.booking_policy_settings`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings` · insert into `smarter_dog_private.booking_change_reviews` · join `public.dogs`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0287](database-6.md#rpc0287) `public.visit_actionability` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0348](database-7.md#rpc0348) `smarter_dog_private.owned_human_id` · [RPC0367](database-8.md#rpc0367) `smarter_dog_private.visit_fingerprint`.
- Failure indicators · `P0001`, `policy_not_active`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144004) → revoke all anon (20260726144004) → revoke all authenticated (20260726144004) → grant execute authenticated (20260726144004).
- Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`.

### RPC0190

**`public.preview_emergency_closure(date,date[])`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Assess affected appointments and replacement availability without activating the closure. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_closure_date date, p_replacement_dates date[] optional`. Result · `jsonb`.

- Referenced by [RPC0001](database-1.md#rpc0001) · `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `previewEmergencyClosure` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.deposit_payments`, `public.emergency_closure_reservations`, `public.emergency_closures`, `public.salon_config`, `public.salon_holidays` · join `public.dogs`, `public.humans`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0143](database-3.md#rpc0143) `public.large_dog_can_fit_on_day` · [RPC0326](database-7.md#rpc0326) `smarter_dog_private.emergency_closure_diary_fingerprint` · [RPC0338](database-7.md#rpc0338) `smarter_dog_private.holiday_day_is_open`.
- Failure indicators · `22023`, `42501`, `closure_date_is_required`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215100000) → grant execute authenticated (20261215100000).
- Test references · `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`.

### RPC0191

**`public.preview_legacy_visit_opening_money(uuid,text,jsonb)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Preview the opening money position for a legacy visit. [Workflow](../workflows/money.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_visit_id uuid, p_classification text, p_evidence jsonb`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_visits`, `public.bookings`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0146](database-3.md#rpc0146) `public.legacy_visit_money_hash`.
- Failure indicators · `22023`, `42501`, `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144002) → revoke all anon (20260726144002) → revoke all authenticated (20260726144002) → grant execute authenticated (20260726144002).
- Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0192

**`public.prune_abandoned_signups()`** · `supabase/migrations/20260609180000_prune_signups_cleanup_auth_users.sql`

Remove eligible abandoned signups and attempt linked login cleanup. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `integer`.

- Referenced by [CRON0008](jobs.md#cron0008).
- Direct SQL · delete from `auth.users`, `public.humans` · from `public.dogs`, `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260609160000) → revoke all anon (20260609160000) → revoke all authenticated (20260609160000) → grant execute service_role (20260609160000) → revoke all public (20260609180000) → revoke all anon (20260609180000) → revoke all authenticated (20260609180000) → grant execute service_role (20260609180000).
- Test references · no direct test reference located.

### RPC0193

**`public.prune_measurement_telemetry()`** · `supabase/migrations/20260909150000_telemetry_retention_90_days.sql`

Delete measurement records outside the retention window. [Workflow](../workflows/operations.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `table (funnel_events_deleted integer, denials_deleted integer)`.

- Referenced by [CRON0009](jobs.md#cron0009).
- Direct SQL · delete from `public.booking_denials`, `public.booking_funnel_events`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260909150000) → grant execute service_role (20260909150000).
- Test references · `supabase/tests/222_telemetry_retention.test.sql`.

### RPC0194

**`public.prune_slack_alerts()`** · `supabase/migrations/20260916090000_slack_alerts_triggers_and_cron.sql`

Delete expired Slack alert records. [Workflow](../workflows/operations.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `integer`.

- Referenced by [CRON0010](jobs.md#cron0010).
- Direct SQL · delete from `public.slack_alerts`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260916090000) → grant execute service_role (20260916090000).
- Test references · `supabase/tests/223_slack_alerts.test.sql`.

### RPC0195

**`public.raise_dog_size_check_todo(uuid,uuid)`** · `supabase/migrations/20270102030000_customer_breed_change_size_review.sql`

Create or refresh the staff task for a missing dog size. [Workflow](../workflows/customers.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_dog_id uuid, p_expected_human_id uuid optional`. Result · `boolean`.

- Referenced by [RPC0082](database-2.md#rpc0082) · [RPC0220](database-5.md#rpc0220) · `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.dogs`, `public.salon_todos` · insert into `public.salon_todos` · join `public.humans`.
- Calls · [RPC0081](database-2.md#rpc0081) `public.dog_size_check_todo_text`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`, `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261008120000) → revoke all anon (20261008120000) → revoke all authenticated (20261008120000) → revoke all public (20261010210000) → revoke all anon (20261010210000) → revoke all authenticated (20261010210000).
- Test references · `supabase/tests/239_dog_size_check_todo.test.sql`, `supabase/tests/240_dog_size_check_race.test.sql`.

### RPC0196

**`public.reassign_deposit_payments_before_human_delete()`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Preserve the relationship to deposit payments during a human deletion. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0099](triggers.md#trigger0099).
- Direct SQL · from `public.bookings` · join `public.dogs` · update `public.deposit_payments`. Other effects or returns · `return old`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261212153400).
- Test references · no direct test reference located.

### RPC0197

**`public.reassign_legacy_booking_visit()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Move a legacy booking to the appropriate visit after a relevant change. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0036](triggers.md#trigger0036).
- Direct SQL · from `public.booking_visits`, `public.dogs` · join `public.bookings`. Other effects or returns · `may set NEW.visit_id`, `return new`.
- Calls · [RPC0096](database-2.md#rpc0096) `public.find_or_create_legacy_visit`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0198

**`public.recompute_legacy_booking_visit(uuid)`** · `supabase/migrations/20261020100000_status_vocabulary_stragglers.sql`

Refresh a legacy visit from its child bookings. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `void`.

- Referenced by [RPC0275](database-6.md#rpc0275).
- Direct SQL · from `public.booking_visits`, `public.bookings` · update `public.booking_visits`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0145](database-3.md#rpc0145) `public.legacy_visit_change_deadline`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144000) → revoke all public, anon, authenticated (20261020100000).
- Test references · `supabase/tests/255_status_vocabulary_stragglers.test.sql`.

### RPC0199

**`public.reconcile_notification_log_on_meta_delivery()`** · `supabase/migrations/20261101120000_notification_log_reconcile_meta_delivery.sql`

Reconcile a successful Meta delivery event with notification history. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0124](triggers.md#trigger0124).
- Direct SQL · from `public.notification_log` · update `public.notification_log`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `unique_violation`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261101120000).
- Test references · no direct test reference located.

### RPC0200

**`public.reconcile_notification_log_on_meta_failure()`** · `supabase/migrations/20261012120000_notification_log_meta_failed_reconciliation.sql`

Reconcile Meta failure evidence with notification history. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0125](triggers.md#trigger0125).
- Direct SQL · update `public.notification_log`. Other effects or returns · `return null`.
- Calls · [RPC0296](database-6.md#rpc0296) `public.whatsapp_meta_failure_summary`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261012120000).
- Test references · `supabase/tests/242_notification_log_meta_failed_reconciliation.test.sql`.
