# Database routines · 3

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0101

**`public.get_booking_visit_backfill_review()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

List visit backfill cases that need review. [Workflow](../workflows/records.md)

Dormant · a wrapper exists in src/supabase/rpc.ts but no ordinary application call to that wrapper was located. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `getBookingVisitBackfillReview` · no other non-test browser reference located.
- Direct SQL · from `public.booking_visit_backfill_review`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144000) → revoke all anon (20260726144000) → revoke all authenticated (20260726144000) → grant execute authenticated (20260726144000).
- Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.

### RPC0102

**`public.get_booking_visit_policy_events(date,date)`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

Read the policy event history for a visit. [Workflow](../workflows/records.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_from date, p_to date`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_visit_policy_events`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144006) → revoke all anon (20260726144006) → revoke all authenticated (20260726144006) → grant execute authenticated (20260726144006).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0103

**`public.get_customer_booking_visit_capabilities(uuid)`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Compute the customer actions available for the requested visit. [Workflow](../workflows/changes.md)

Dormant · a wrapper exists in src/supabase/rpc.ts but no ordinary application call to that wrapper was located. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_visit_id uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `getCustomerBookingVisitCapabilities` · no other non-test browser reference located.
- Direct SQL · from `public.booking_visits` · join `public.humans`.
- Calls · [RPC0287](database-6.md#rpc0287) `public.visit_actionability`.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/145_booking_policy_rules.test.sql`.

### RPC0104

**`public.get_customer_credit_balance()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Return the signed-in customer's available credit. [Workflow](../workflows/money.md)

Dormant · a wrapper exists in src/supabase/rpc.ts but no ordinary application call to that wrapper was located. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `getCustomerCreditBalance` · no other non-test browser reference located.
- Direct SQL · from `public.humans`.
- Calls · [RPC0065](database-2.md#rpc0065) `public.customer_credit_balance`.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144002) → revoke all anon (20260726144002) → revoke all authenticated (20260726144002) → grant execute authenticated (20260726144002).
- Test references · no direct test reference located.

### RPC0105

**`public.get_dog_grooming_intervals()`** · `supabase/migrations/20260702183000_retention_interval_rpc.sql`

Derive grooming intervals from dog history. [Workflow](../workflows/records.md)

Reachable · application or service path with the stated role and record requirements. SQL security **invoker**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `table ( dog_id uuid, visit_count int, median_interval_days numeric, last_groomed_date date, first_groomed_date date, last_service text )`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `getDogGroomingIntervals` · `src/hooks/useRetentionData.ts`.
- Direct SQL · from `public.bookings`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260702183000) → grant execute authenticated (20260702183000).
- Test references · `supabase/tests/060_retention.test.sql`.

### RPC0106

**`public.get_emergency_closure_dashboard(uuid,date)`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

Assemble staff progress and unresolved work for an emergency closure. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_closure_id uuid optional, p_closure_date date optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/emergencyRebookingRepo.ts` · Wrapper candidates · `getEmergencyClosureDashboard` · `src/supabase/hooks/useEmergencyRebooking.ts`.
- Direct SQL · from `public.emergency_closure_events`, `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures`, `smarter_dog_private.emergency_rebooking_invitations`, `smarter_dog_private.emergency_rebooking_notifications` · join `public.humans`. Other effects or returns · `return null`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261215100000) → grant execute authenticated (20261215100000).
- Test references · `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`.

### RPC0107

**`public.get_immediate_slots()`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

List same-day starts that survive the immediate booking checks. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `table (setting_date date, slot text)`.

- Referenced by `ios/SmarterDog/SupabaseBookingClient.swift`, `mcp/customerTools.ts`, `src/supabase/client.type-contract.ts`, `src/supabase/rpc.ts`, `supabase/functions/whatsapp-flow-endpoint/db.ts` · Wrapper candidates · `getImmediateSlots` · `src/supabase/client.type-contract.ts`, `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · from `public.day_settings`, `public.emergency_closure_reservations`.
- Calls · [RPC0003](database-1.md#rpc0003) `public.active_slots_for`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260702130000) → grant execute authenticated, service_role (20260702130000) → revoke all public, anon, authenticated, service_role (20260702170000) → grant execute authenticated, service_role (20260702170000) → revoke all public, anon, authenticated, service_role (20261215110000) → grant execute authenticated, service_role (20261215110000).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `src/components/customer/booking/DateSelection.lastminute.component.test.tsx`, `src/components/customer/booking/SlotSelection.lastminute.component.test.tsx`, `src/security/customerCapacityReadDisclosure.test.ts`.

### RPC0108

**`public.get_large_dog_day_availability(date,date)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Calculate availability for a large dog on the requested day. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_from date, p_to date`. Result · `table (booking_date date, has_capacity boolean)`.

- Referenced by `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.emergency_closure_reservations` · join `public.day_settings`.
- Calls · [RPC0002](database-1.md#rpc0002) `public.active_slots` · [RPC0143](database-3.md#rpc0143) `public.large_dog_can_fit_on_day`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260428224246) → grant execute authenticated, service_role (20260428224246) → revoke execute anon, authenticated, public (20260615180000) → revoke all public, anon, authenticated (20260702130000) → grant execute service_role (20260702130000) → revoke all public, anon, authenticated (20261215110000) → grant execute service_role (20261215110000).
- Test references · `src/security/customerCapacityReadDisclosure.test.ts`, `src/security/emergencyRebookingMigration.test.ts`, `supabase/functions/whatsapp-agent/__tests__/dispatch.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/tests/232_internal_capacity_helpers_locked.test.sql`.

### RPC0109

**`public.get_max_seats_for_slot(int,int[])`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

Evaluate the neighbouring-slot limit for the proposed start. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_slot_index integer, p_seats_used integer[]`. Result · `integer`.

- Referenced by [RPC0120](database-3.md#rpc0120) · [RPC0143](database-3.md#rpc0143) · [RPC0286](database-6.md#rpc0286).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · no object-specific statement matched.
- Test references · `src/engine/capacityTrigger.test.ts`.

### RPC0110

**`public.get_my_role()`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

Resolve the connected user's staff role. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.jwt`, `auth.uid`.
Inputs · `no declared arguments`. Result · `text`.

- Referenced by [POLICY0111](policies.md#policy0111).
- Direct SQL · from `public.staff_profiles`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260710130000).
- Test references · no direct test reference located.

### RPC0111

**`public.get_occupancy_range(date,date)`** · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql`

Return occupancy over a bounded date range. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_from date, p_to date`. Result · `table(booking_date date, slot text, size text)`.

- Referenced by `ios/SmarterDog/SupabaseBookingClient.swift`, `src/components/customer/booking/DateSelection.tsx`, `src/supabase/rpc.ts` · Wrapper candidates · `getOccupancyRange` · `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · from `public.bookings`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0304](database-7.md#rpc0304) `smarter_dog_private.assert_customer_range`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260622110000) → revoke all anon (20260622110000) → revoke all authenticated (20260622110000) → grant execute authenticated (20260622110000) → revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001) → revoke all public (20260823080000) → revoke all anon (20260823080000) → revoke all authenticated (20260823080000) → grant execute authenticated (20260823080000) → revoke all public (20260919090100) → revoke all anon (20260919090100) → revoke all authenticated (20260919090100) → grant execute authenticated (20260919090100).
- Test references · `src/components/customer/booking/BookingWizard.horizon.component.test.tsx`, `src/components/customer/booking/DateSelection.fullday.component.test.tsx`, `src/engine/bookingLifecycle.test.ts`, `src/security/customerCapacityReadDisclosure.test.ts`, `supabase/tests/232_internal_capacity_helpers_locked.test.sql`.

### RPC0112

**`public.get_open_days(date,date)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Resolve opening days and dated exceptions for the requested range. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_start date, p_end date`. Result · `table(setting_date date, is_open boolean)`.

- Referenced by `ios/SmarterDog/SupabaseBookingClient.swift`, `mcp/customerTools.ts`, `src/components/customer/booking/DateSelection.tsx`, `src/supabase/rpc.ts` · Wrapper candidates · `getOpenDays` · `src/supabase/hooks/useCustomerAvailability.ts`.
- Direct SQL · from `public.day_settings`, `public.emergency_closure_reservations`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0304](database-7.md#rpc0304) `smarter_dog_private.assert_customer_range`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260522120000) → grant execute authenticated (20260522120000) → revoke all public (20260603130000) → revoke all anon (20260603130000) → revoke all authenticated (20260603130000) → grant execute authenticated (20260603130000) → revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001) → revoke all public (20261215110000) → revoke all anon (20261215110000) → revoke all authenticated (20261215110000) → grant execute authenticated (20261215110000).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `src/components/customer/booking/BookingWizard.horizon.component.test.tsx`, `src/components/customer/booking/BookingWizard.smoothSteps.component.test.tsx`, `src/components/customer/booking/DateSelection.fullday.component.test.tsx`.

### RPC0113

**`public.get_or_create_calendar_feed_token(text)`** · `supabase/migrations/20260414022643_fix_calendar_token_search_path.sql`

Obtain a scoped calendar subscription token. Treat the result as a credential. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_feed_type text`. Result · `text`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `getOrCreateCalendarFeedToken` · `src/supabase/hooks/calendarFeedActions.ts`.
- Direct SQL · from `public.calendar_feed_tokens`, `public.humans` · insert into `public.calendar_feed_tokens`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · grant execute authenticated (20260414022635).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0114

**`public.get_public_holiday_notices()`** · `supabase/migrations/20260906080000_holiday_reopening_default_open.sql`

Expose holiday information within its customer notice window. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `table(id uuid, notice_from date, closed_from date, reopens_on date, phase text)`.

- Referenced by `src/supabase/hooks/useHolidayNotices.ts`, `website/src/hooks/useHolidayNotices.js`.
- Direct SQL · from `public.day_settings`, `public.salon_holidays`.
- Calls · [RPC0338](database-7.md#rpc0338) `smarter_dog_private.holiday_day_is_open`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated (20260905141035) → grant execute anon,authenticated,service_role (20260905141035) → revoke all public,anon,authenticated (20260906080000) → grant execute anon,authenticated,service_role (20260906080000).
- Test references · `supabase/tests/220_holiday_notices.test.sql`, `website/e2e/holiday-notice.spec.js`, `website/src/hooks/useHolidayNotices.test.js`.

### RPC0115

**`public.get_public_open_days()`** · `supabase/migrations/20260807120000_public_availability_calendar.sql`

Provide the public opening-day projection. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `table( setting_date date, is_open boolean, is_fully_booked boolean )`.

- Referenced by `mcp/booking.ts`, `website/src/hooks/useOpenDays.js`.
- Direct SQL · from `public.bookings`, `public.salon_config` · join `public.day_settings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260807120000) → revoke all anon (20260807120000) → revoke all authenticated (20260807120000) → grant execute anon, authenticated, service_role (20260807120000).
- Test references · `mcp/booking.test.ts`, `supabase/tests/180_public_read_rpcs.test.sql`, `supabase/tests/272_table_privilege_removal.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`, `website/e2e/holiday-notice.spec.js`.

### RPC0116

**`public.get_public_salon_facts()`** · `supabase/migrations/20260803120000_get_public_salon_facts_rpc.sql`

Provide non-customer salon information to public consumers. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `table ( business_name text, business_phone text, business_email text, business_address text, business_hours jsonb, closures jsonb, updated_at timestamptz )`.

- Referenced by `mcp/booking.ts`, `website/src/hooks/useSalonFacts.js`.
- Direct SQL · from `public.salon_config`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260803120000) → revoke all anon (20260803120000) → revoke all authenticated (20260803120000) → grant execute anon, authenticated, service_role (20260803120000).
- Test references · `mcp/booking.test.ts`, `supabase/tests/180_public_read_rpcs.test.sql`, `supabase/tests/258_drop_large_dog_slots.test.sql`, `supabase/tests/260_drop_enforce_capacity.test.sql`, `supabase/tests/272_table_privilege_removal.test.sql`.

### RPC0117

**`public.get_seats_needed(text,text)`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

Calculate seat demand for a proposed appointment. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_size text, p_slot text`. Result · `integer`.

- Referenced by [RPC0118](database-3.md#rpc0118) · [RPC0120](database-3.md#rpc0120) · [RPC0143](database-3.md#rpc0143) · [RPC0286](database-6.md#rpc0286).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · no object-specific statement matched.
- Test references · no direct test reference located.

### RPC0118

**`public.get_seats_used(date,text,uuid)`** · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql`

Count seat use by existing appointments. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_date date, p_slot text, p_exclude_id uuid optional`. Result · `integer`.

- Referenced by [RPC0120](database-3.md#rpc0120) · [RPC0143](database-3.md#rpc0143) · [RPC0286](database-6.md#rpc0286) · `supabase/functions/whatsapp-agent/handler.ts`.
- Direct SQL · from `public.bookings`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0117](database-3.md#rpc0117) `public.get_seats_needed`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260519055000) → grant execute authenticated, anon, service_role (20260519055000) → revoke execute anon, authenticated, public (20260615180000) → revoke all public (20260919090100) → revoke all anon (20260919090100) → revoke all authenticated (20260919090100) → grant execute authenticated (20260919090100) → revoke execute public, anon, authenticated (20260929170000).
- Test references · `src/engine/bookingLifecycle.test.ts`, `src/engine/capacityTrigger.test.ts`, `src/security/customerCapacityReadDisclosure.test.ts`, `supabase/tests/232_internal_capacity_helpers_locked.test.sql`.

### RPC0119

**`public.get_slot_occupancy(date)`** · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql`

Calculate occupancy for the requested slot. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_date date`. Result · `table(slot text, size text)`.

- Referenced by `mcp/customerTools.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `getSlotOccupancy` · `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · from `public.bookings`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260603120000) → revoke all anon (20260603120000) → revoke all authenticated (20260603120000) → grant execute authenticated (20260603120000) → revoke all public (20260919090100) → revoke all anon (20260919090100) → revoke all authenticated (20260919090100) → grant execute authenticated (20260919090100).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `src/components/customer/booking/BookingWizard.smoothSteps.component.test.tsx`, `src/engine/bookingLifecycle.test.ts`, `src/security/customerCapacityReadDisclosure.test.ts`.

### RPC0120

**`public.get_small_medium_availability(date,date)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Calculate the available starts for small and medium dogs. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_from date, p_to date`. Result · `table (booking_date date, slot text)`.

- Referenced by `scripts/whatsapp-eval/capture.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.bookings`, `public.emergency_closure_reservations`, `public.salon_config` · join `public.day_settings`.
- Calls · [RPC0002](database-1.md#rpc0002) `public.active_slots` · [RPC0003](database-1.md#rpc0003) `public.active_slots_for` · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0109](database-3.md#rpc0109) `public.get_max_seats_for_slot` · [RPC0117](database-3.md#rpc0117) `public.get_seats_needed` · [RPC0118](database-3.md#rpc0118) `public.get_seats_used` · [RPC0134](database-3.md#rpc0134) `public.has_large_dog` · [RPC0140](database-3.md#rpc0140) `public.is_large_dog_slot` · [RPC0144](database-3.md#rpc0144) `public.large_dog_can_share`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260428055019) → grant execute authenticated, service_role (20260428055019) → revoke execute anon, authenticated, public (20260615180000) → revoke all public, anon, authenticated (20260702130000) → grant execute service_role (20260702130000) → revoke all public, anon, authenticated (20260702150000) → grant execute service_role (20260702150000) → revoke all public, anon, authenticated (20260702170000) → grant execute service_role (20260702170000) → revoke all public, anon, authenticated (20261019150000) → grant execute service_role (20261019150000) → revoke all public, anon, authenticated (20261215110000) → grant execute service_role (20261215110000).
- Test references · `src/engine/capacityTrigger.test.ts`, `src/security/customerCapacityReadDisclosure.test.ts`, `src/security/emergencyRebookingMigration.test.ts`, `supabase/functions/whatsapp-agent/__tests__/dispatch.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`.

### RPC0121

**`public.get_staff_customer_credit_balance(uuid)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Inspect credit for a customer under staff authority. [Workflow](../workflows/money.md)

Dormant · a wrapper exists in src/supabase/rpc.ts but no ordinary application call to that wrapper was located. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_human_id uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `getStaffCustomerCreditBalance` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0065](database-2.md#rpc0065) `public.customer_credit_balance` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144002) → revoke all anon (20260726144002) → revoke all authenticated (20260726144002) → grant execute authenticated (20260726144002).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0122

**`public.get_staff_holidays()`** · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql`

Read holiday records for staff administration. [Workflow](../workflows/availability.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `setof public.salon_holidays`.

- Referenced by `src/supabase/holidays.ts`, `src/supabase/repositories/inboxWorkingSchedule.ts` · Wrapper candidates · `fetchInboxWorkingSchedule` · `src/supabase/hooks/useInboxWaitingTimes.ts`.
- Direct SQL · from `public.salon_holidays`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public,anon,authenticated (20260905141035) → grant execute authenticated (20260905141035).
- Test references · `src/supabase/repositories/inboxWorkingSchedule.test.ts`, `supabase/tests/220_holiday_notices.test.sql`.

### RPC0123

**`public.get_supabase_url()`** · `supabase/migrations/20260510235900_drop_supabase_url_fallback.sql`

Resolve the configured service address for internal calls. [Workflow](../workflows/operations.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `text`.

- Referenced by [CRON0001](jobs.md#cron0001) · [CRON0002](jobs.md#cron0002) · [CRON0003](jobs.md#cron0003) · [CRON0004](jobs.md#cron0004) · [CRON0006](jobs.md#cron0006) · [CRON0011](jobs.md#cron0011) · [CRON0012](jobs.md#cron0012) · [CRON0013](jobs.md#cron0013) · [CRON0014](jobs.md#cron0014) · [CRON0015](jobs.md#cron0015) · [CRON0016](jobs.md#cron0016) · [CRON0017](jobs.md#cron0017) · [CRON0019](jobs.md#cron0019) · [RPC0080](database-2.md#rpc0080) · [RPC0173](database-4.md#rpc0173) · [RPC0174](database-4.md#rpc0174) · [RPC0175](database-4.md#rpc0175) · [RPC0176](database-4.md#rpc0176) · [RPC0177](database-4.md#rpc0177) · [RPC0178](database-4.md#rpc0178) · [RPC0179](database-4.md#rpc0179) · [RPC0180](database-4.md#rpc0180) · [RPC0181](database-4.md#rpc0181).
- Direct SQL · from `vault.decrypted_secrets`.
- Calls · no further repository routine identified.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public (20260507132400) → revoke execute anon (20260507132400) → revoke execute authenticated (20260507132400) → grant execute postgres (20260507132400) → revoke execute public (20260510235900) → revoke execute anon (20260510235900) → revoke execute authenticated (20260510235900) → grant execute postgres (20260510235900).
- Test references · `src/security/cronUrlsDehardcoded.test.ts`, `supabase/tests/030_extra_slots.test.sql`, `supabase/tests/040_booking_lifecycle_timestamps.test.sql`, `supabase/tests/090_booking_completion_insert.test.sql`, `supabase/tests/224_outbound_trigger_guards.test.sql`.

### RPC0124

**`public.get_webhook_secret()`** · `supabase/migrations/20260505210120_webhook_secret_via_vault.sql`

Resolve the server credential used for internal webhook requests. Never log the result. [Workflow](../workflows/operations.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `text`.

- Referenced by [CRON0001](jobs.md#cron0001) · [CRON0002](jobs.md#cron0002) · [CRON0003](jobs.md#cron0003) · [CRON0004](jobs.md#cron0004) · [CRON0006](jobs.md#cron0006) · [CRON0011](jobs.md#cron0011) · [CRON0012](jobs.md#cron0012) · [CRON0013](jobs.md#cron0013) · [CRON0014](jobs.md#cron0014) · [CRON0015](jobs.md#cron0015) · [CRON0016](jobs.md#cron0016) · [CRON0017](jobs.md#cron0017) · [CRON0019](jobs.md#cron0019) · [RPC0080](database-2.md#rpc0080) · [RPC0173](database-4.md#rpc0173) · [RPC0174](database-4.md#rpc0174) · [RPC0175](database-4.md#rpc0175) · [RPC0176](database-4.md#rpc0176) · [RPC0177](database-4.md#rpc0177) · [RPC0178](database-4.md#rpc0178) · [RPC0179](database-4.md#rpc0179) · [RPC0180](database-4.md#rpc0180) · [RPC0181](database-4.md#rpc0181).
- Direct SQL · from `vault.decrypted_secrets`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public (20260505210120) → revoke execute anon (20260505210120) → revoke execute authenticated (20260505210120) → grant execute postgres (20260505210120).
- Test references · no direct test reference located.

### RPC0125

**`public.guard_backfill_reconciliation_audit()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Protect the history of backfill reconciliation. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0020](triggers.md#trigger0020).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0126

**`public.guard_booking_change_request_destination()`** · `supabase/migrations/20260728133020_customer_override_reschedule_approval.sql`

Guard the destination associated with a booking change request. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0005](triggers.md#trigger0005).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0127

**`public.guard_booking_policy_ledger_rows()`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Protect policy ledger records against uncontrolled changes. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0008](triggers.md#trigger0008) · [TRIGGER0017](triggers.md#trigger0017) · [TRIGGER0019](triggers.md#trigger0019).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0128

**`public.guard_booking_policy_versions()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Protect policy version records and their activation state. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `current_setting`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0018](triggers.md#trigger0018).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0129

**`public.guard_booking_visit_linkage()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Protect the booking-to-visit association. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0028](triggers.md#trigger0028).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · `src/security/bookingVisitFoundationMigration.test.ts`.

### RPC0130

**`public.guard_booking_visit_terms_acknowledgement()`** · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql`

Protect evidence that the visit terms were acknowledged. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0029](triggers.md#trigger0029).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0131

**`public.guard_booking_visit_terms_snapshot()`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Protect the stored version of the terms for the visit. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0030](triggers.md#trigger0030).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0132

**`public.guard_immutable_booking_row()`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Refuse changes to booking rows protected by the immutability rule. [Workflow](../workflows/booking.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0012](triggers.md#trigger0012) · [TRIGGER0013](triggers.md#trigger0013) · [TRIGGER0015](triggers.md#trigger0015) · [TRIGGER0016](triggers.md#trigger0016) · [TRIGGER0023](triggers.md#trigger0023).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · `supabase/tests/179_trigger_function_grants.test.sql`.

### RPC0133

**`public.guard_whatsapp_reschedule_receipt()`** · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql`

Protect WhatsApp reschedule evidence used on replay. [Workflow](../workflows/changes.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0131](triggers.md#trigger0131).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260723090000).
- Test references · no direct test reference located.

### RPC0134

**`public.has_large_dog(date,text,uuid)`** · `supabase/migrations/20260919090100_no_show_frees_its_seat.sql`

Identify an occupying large dog at the requested start. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_date date, p_slot text, p_exclude_id uuid optional`. Result · `boolean`.

- Referenced by [RPC0120](database-3.md#rpc0120) · [RPC0143](database-3.md#rpc0143) · [RPC0286](database-6.md#rpc0286) · `supabase/functions/whatsapp-agent/handler.ts`.
- Direct SQL · from `public.bookings`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260519055000) → grant execute authenticated, anon, service_role (20260519055000) → revoke execute anon, authenticated, public (20260615180000) → revoke all public (20260919090100) → revoke all anon (20260919090100) → revoke all authenticated (20260919090100) → grant execute authenticated (20260919090100) → revoke execute public, anon, authenticated (20260929170000).
- Test references · `src/engine/bookingLifecycle.test.ts`, `src/security/customerCapacityReadDisclosure.test.ts`, `supabase/tests/232_internal_capacity_helpers_locked.test.sql`.

### RPC0135

**`public.hold_payment_while_on_terminal()`** · `supabase/migrations/20261224100000_square_terminal_staff_check.sql`

Prevent conflicting manual payment while a Terminal attempt holds the booking. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `current_setting`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0053](triggers.md#trigger0053).
- Direct SQL · from `public.square_terminal_checkouts`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · `P0001`, `terminal_in_progress`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261222020000) → revoke execute public, anon, authenticated (20261224100000).
- Test references · `supabase/tests/296_square_terminal_payment_hold.test.sql`.

### RPC0136

**`public.humans_apply_number_opt_out()`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

Apply an existing number-level opt-out to the human row. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0095](triggers.md#trigger0095).
- Direct SQL · from `public.whatsapp_conversations`. Other effects or returns · `may set NEW.whatsapp_opted_out`, `may set NEW.whatsapp_opted_out_at`, `may set NEW.whatsapp_opted_out_reason`, `return new`.
- Calls · [RPC0297](database-6.md#rpc0297) `public.whatsapp_phone_key`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `is not distinct from`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261014120000) → revoke all anon (20261014120000) → revoke all authenticated (20261014120000).
- Test references · `supabase/tests/244_whatsapp_number_opt_out.test.sql`.

### RPC0137

**`public.humans_guard_whatsapp_reenable()`** · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql`

Stop a general profile edit from bypassing the WhatsApp re-enable process. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `current_setting`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0096](triggers.md#trigger0096).
- Direct SQL · from `public.whatsapp_conversations`. Other effects or returns · `return new`.
- Calls · [RPC0297](database-6.md#rpc0297) `public.whatsapp_phone_key`.
- Failure indicators · `P0001`, `whatsapp_reenable_needs_permission`. Concurrency and retry evidence · `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261014120000) → revoke all anon (20261014120000) → revoke all authenticated (20261014120000) → revoke all public (20261016120000) → revoke all anon (20261016120000) → revoke all authenticated (20261016120000).
- Test references · `src/security/whatsappOptOutFollowupsMigration.test.ts`, `src/security/whatsappStopAckGuardsMigration.test.ts`, `supabase/tests/244_whatsapp_number_opt_out.test.sql`.

### RPC0138

**`public.humans_refresh_size_check_todos()`** · `supabase/migrations/20261010210000_dog_size_check_refresh.sql`

Refresh dog size checks after a human record changes. [Workflow](../workflows/customers.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0097](triggers.md#trigger0097).
- Direct SQL · from `public.salon_todos`. Other effects or returns · `return null`.
- Calls · [RPC0209](database-5.md#rpc0209) `public.refresh_dog_size_check_todo`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261008120000) → revoke all anon (20261008120000) → revoke all authenticated (20261008120000) → revoke all public (20261010210000) → revoke all anon (20261010210000) → revoke all authenticated (20261010210000).
- Test references · no direct test reference located.

### RPC0139

**`public.increment_conversation_unread(uuid)`** · `supabase/migrations/20260424001657_whatsapp_agent_trigger.sql`

Increment the conversation unread count. [Workflow](../workflows/messaging.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `conversation_id uuid`. Result · `void`.

- Referenced by no indexed direct caller.
- Direct SQL · update `public.whatsapp_conversations`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public (20260424001657) → grant execute service_role (20260424001657).
- Test references · no direct test reference located.

### RPC0140

**`public.is_large_dog_slot(text)`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

Recognise start times eligible for a large dog. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_slot text`. Result · `boolean`.

- Referenced by [RPC0120](database-3.md#rpc0120) · [RPC0143](database-3.md#rpc0143) · [RPC0286](database-6.md#rpc0286).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · no object-specific statement matched.
- Test references · no direct test reference located.

### RPC0141

**`public.is_owner()`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

Check the owner role for the current session. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.jwt`, `auth.uid`.
Inputs · `no declared arguments`. Result · `boolean`.

- Referenced by [POLICY0111](policies.md#policy0111).
- Direct SQL · from `public.staff_profiles`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · no object-specific statement matched.
- Test references · `supabase/tests/297_mcp_oauth_default_deny.test.sql`.

### RPC0142

**`public.is_staff()`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

Check whether the current session belongs to a staff member. [Workflow](../workflows/records.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.jwt`, `auth.uid`.
Inputs · `no declared arguments`. Result · `boolean`.

- Referenced by [POLICY0001](policies.md#policy0001) · [POLICY0003](policies.md#policy0003) · [POLICY0007](policies.md#policy0007) · [POLICY0009](policies.md#policy0009) · [POLICY0012](policies.md#policy0012) · [POLICY0013](policies.md#policy0013) · [POLICY0016](policies.md#policy0016) · [POLICY0021](policies.md#policy0021) · [POLICY0022](policies.md#policy0022) · [POLICY0023](policies.md#policy0023) · [POLICY0024](policies.md#policy0024) · [POLICY0025](policies.md#policy0025) · [POLICY0029](policies.md#policy0029) · [POLICY0030](policies.md#policy0030) · [POLICY0034](policies.md#policy0034) · [POLICY0036](policies.md#policy0036) · [POLICY0037](policies.md#policy0037) · [POLICY0038](policies.md#policy0038) · [POLICY0039](policies.md#policy0039) · [POLICY0040](policies.md#policy0040) · [POLICY0043](policies.md#policy0043) · [POLICY0045](policies.md#policy0045) · [POLICY0049](policies.md#policy0049) · [POLICY0050](policies.md#policy0050) · [POLICY0051](policies.md#policy0051) · [POLICY0052](policies.md#policy0052) · [POLICY0054](policies.md#policy0054) · [POLICY0056](policies.md#policy0056) · [POLICY0058](policies.md#policy0058) · [POLICY0060](policies.md#policy0060) · [POLICY0062](policies.md#policy0062) · [POLICY0063](policies.md#policy0063) · [POLICY0064](policies.md#policy0064) · [POLICY0065](policies.md#policy0065) · [POLICY0068](policies.md#policy0068) · [POLICY0071](policies.md#policy0071) · [POLICY0072](policies.md#policy0072) · [POLICY0073](policies.md#policy0073) · [POLICY0074](policies.md#policy0074) · [POLICY0075](policies.md#policy0075) · [POLICY0079](policies.md#policy0079) · [POLICY0081](policies.md#policy0081) · [POLICY0082](policies.md#policy0082) · [POLICY0087](policies.md#policy0087) · [POLICY0089](policies.md#policy0089) · [POLICY0090](policies.md#policy0090) · [POLICY0091](policies.md#policy0091) · [POLICY0092](policies.md#policy0092) · [POLICY0094](policies.md#policy0094) · [POLICY0096](policies.md#policy0096) · [POLICY0098](policies.md#policy0098) · [POLICY0100](policies.md#policy0100) · [POLICY0101](policies.md#policy0101) · [POLICY0102](policies.md#policy0102) · [POLICY0103](policies.md#policy0103) · [POLICY0105](policies.md#policy0105) · [POLICY0106](policies.md#policy0106) · [POLICY0107](policies.md#policy0107) · [POLICY0109](policies.md#policy0109) · [POLICY0114](policies.md#policy0114) · [POLICY0115](policies.md#policy0115) · [POLICY0116](policies.md#policy0116) · [POLICY0117](policies.md#policy0117) · [POLICY0118](policies.md#policy0118) · [POLICY0119](policies.md#policy0119) · [POLICY0120](policies.md#policy0120) · [POLICY0124](policies.md#policy0124) · [POLICY0126](policies.md#policy0126) · [POLICY0127](policies.md#policy0127) · [POLICY0129](policies.md#policy0129) · [POLICY0130](policies.md#policy0130) · [POLICY0132](policies.md#policy0132) · [POLICY0133](policies.md#policy0133) · [POLICY0135](policies.md#policy0135) · [POLICY0137](policies.md#policy0137) · [POLICY0140](policies.md#policy0140) · [POLICY0142](policies.md#policy0142) · [POLICY0145](policies.md#policy0145) · [POLICY0150](policies.md#policy0150) · [POLICY0151](policies.md#policy0151) · [POLICY0152](policies.md#policy0152) · [POLICY0153](policies.md#policy0153) · [POLICY0154](policies.md#policy0154) · [POLICY0155](policies.md#policy0155) · [POLICY0156](policies.md#policy0156) · [RPC0001](database-1.md#rpc0001) · [RPC0006](database-1.md#rpc0006) · [RPC0009](database-1.md#rpc0009) · [RPC0020](database-1.md#rpc0020) · [RPC0047](database-1.md#rpc0047) · [RPC0049](database-1.md#rpc0049) · [RPC0056](database-2.md#rpc0056) · [RPC0057](database-2.md#rpc0057) · [RPC0059](database-2.md#rpc0059) · [RPC0061](database-2.md#rpc0061) · [RPC0079](database-2.md#rpc0079) · [RPC0082](database-2.md#rpc0082) · [RPC0091](database-2.md#rpc0091) · [RPC0092](database-2.md#rpc0092) · [RPC0093](database-2.md#rpc0093) · [RPC0099](database-2.md#rpc0099) · [RPC0101](database-3.md#rpc0101) · [RPC0102](database-3.md#rpc0102) · [RPC0105](database-3.md#rpc0105) · [RPC0106](database-3.md#rpc0106) · [RPC0113](database-3.md#rpc0113) · [RPC0121](database-3.md#rpc0121) · [RPC0122](database-3.md#rpc0122) · [RPC0148](database-3.md#rpc0148) · [RPC0152](database-4.md#rpc0152) · [RPC0155](database-4.md#rpc0155) · [RPC0156](database-4.md#rpc0156) · [RPC0157](database-4.md#rpc0157) · [RPC0158](database-4.md#rpc0158) · [RPC0159](database-4.md#rpc0159) · [RPC0160](database-4.md#rpc0160) · [RPC0163](database-4.md#rpc0163) · [RPC0171](database-4.md#rpc0171) · [RPC0187](database-4.md#rpc0187) · [RPC0188](database-4.md#rpc0188) · [RPC0190](database-4.md#rpc0190) · [RPC0191](database-4.md#rpc0191) · [RPC0206](database-5.md#rpc0206) · [RPC0213](database-5.md#rpc0213) · [RPC0216](database-5.md#rpc0216) · [RPC0229](database-5.md#rpc0229) · [RPC0230](database-5.md#rpc0230) · [RPC0234](database-5.md#rpc0234) · [RPC0237](database-5.md#rpc0237) · [RPC0238](database-5.md#rpc0238) · [RPC0254](database-6.md#rpc0254) · [RPC0255](database-6.md#rpc0255) · [RPC0256](database-6.md#rpc0256) · [RPC0257](database-6.md#rpc0257) · [RPC0258](database-6.md#rpc0258) · [RPC0259](database-6.md#rpc0259) · [RPC0260](database-6.md#rpc0260) · [RPC0262](database-6.md#rpc0262) · [RPC0263](database-6.md#rpc0263) · [RPC0264](database-6.md#rpc0264) · [RPC0265](database-6.md#rpc0265) · [RPC0266](database-6.md#rpc0266) · [RPC0267](database-6.md#rpc0267) · [RPC0286](database-6.md#rpc0286) · [RPC0290](database-6.md#rpc0290) · [RPC0316](database-7.md#rpc0316) · [RPC0329](database-7.md#rpc0329) · [RPC0332](database-7.md#rpc0332) · [RPC0345](database-7.md#rpc0345) · [RPC0353](database-8.md#rpc0353) · [RPC0357](database-8.md#rpc0357) · [RPC0365](database-8.md#rpc0365) · `supabase/functions/broadcast-message/index.ts`, `supabase/functions/dashboard-summary/index.ts`, `supabase/functions/emergency-rebooking-notify/handler.ts`, `supabase/functions/notify-booking-reminder/index.ts`, `supabase/functions/notify-customer-welcome/index.ts`, `supabase/functions/register-device-token/handler.ts`, `supabase/functions/reminder-send/index.ts`, `supabase/functions/resend-booking-notification/index.ts`, `supabase/functions/sms-send/handler.ts`, `supabase/functions/square-deposit-staff/handler.ts`, `supabase/functions/square-terminal/handler.ts`, `supabase/functions/staff-invite/handler.ts`, `supabase/functions/whatsapp-generate-reply/index.ts`, `supabase/functions/whatsapp-media/index.ts`, `supabase/functions/whatsapp-send/handler.ts`, `supabase/functions/whatsapp-update-notes/index.ts`.
- Direct SQL · from `public.staff_profiles`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · no object-specific statement matched.
- Test references · `src/engine/whatsappReenableContract.test.ts`, `src/security/aiWhatsappControls.test.ts`, `src/security/customerPhotosTrustedContactsMigration.test.ts`, `src/security/edgeFunctionAuthContract.test.ts`, `src/security/emergencyRebookingMigration.test.ts`.

### RPC0143

**`public.large_dog_can_fit_on_day(date)`** · `supabase/migrations/20261019170000_large_dog_availability_matches_trigger.sql`

Assess whether a large dog can fit given the other appointments on that date. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_date date`. Result · `boolean`.

- Referenced by [RPC0001](database-1.md#rpc0001) · [RPC0108](database-3.md#rpc0108) · [RPC0190](database-4.md#rpc0190).
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.salon_config`.
- Calls · [RPC0003](database-1.md#rpc0003) `public.active_slots_for` · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0109](database-3.md#rpc0109) `public.get_max_seats_for_slot` · [RPC0117](database-3.md#rpc0117) `public.get_seats_needed` · [RPC0118](database-3.md#rpc0118) `public.get_seats_used` · [RPC0134](database-3.md#rpc0134) `public.has_large_dog` · [RPC0140](database-3.md#rpc0140) `public.is_large_dog_slot` · [RPC0144](database-3.md#rpc0144) `public.large_dog_can_share`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260428224246) → grant execute authenticated, service_role (20260428224246) → revoke execute anon, authenticated, public (20260615180000) → revoke all public, anon, authenticated (20260702170000) → grant execute service_role (20260702170000) → revoke all public, anon, authenticated (20261019170000) → grant execute service_role (20261019170000).
- Test references · `src/security/customerCapacityReadDisclosure.test.ts`, `supabase/tests/232_internal_capacity_helpers_locked.test.sql`, `supabase/tests/254_large_dog_availability_matches_trigger.test.sql`.

### RPC0144

**`public.large_dog_can_share(text)`** · `supabase/migrations/20260331083432_capacity_trigger.sql`

Decide whether the large dog can share its start with a non-large dog. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_slot text`. Result · `boolean`.

- Referenced by [RPC0120](database-3.md#rpc0120) · [RPC0143](database-3.md#rpc0143) · [RPC0286](database-6.md#rpc0286).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · no object-specific statement matched.
- Test references · no direct test reference located.

### RPC0145

**`public.legacy_visit_change_deadline(date,text)`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Calculate the applicable change deadline for an older visit. [Workflow](../workflows/changes.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_date date, p_slot text`. Result · `timestamptz`.

- Referenced by [RPC0004](database-1.md#rpc0004) · [RPC0198](database-4.md#rpc0198).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144000).
- Test references · `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.

### RPC0146

**`public.legacy_visit_money_hash(uuid)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Fingerprint the legacy money state used to detect stale reconciliation. [Workflow](../workflows/money.md)

Partial · the linked administrative or backfill routine has no confirmed regular caller. Operator use is not determined. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid`. Result · `text`.

- Referenced by [RPC0191](database-4.md#rpc0191) · [RPC0206](database-5.md#rpc0206).
- Direct SQL · from `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144002).
- Test references · no direct test reference located.

### RPC0147

**`public.link_customer_to_human()`** · `supabase/migrations/20260609120000_fix_link_customer_phone_normalisation.sql`

Attach the signed-in customer to the corresponding human record. [Workflow](../workflows/customers.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `TABLE ( id uuid, name text, surname text, phone text, sms boolean, whatsapp boolean, email text, fb text, insta text, tiktok text, address text, customer_user_id uuid, has_password boolean )`.

- Referenced by `ios/SmarterDog/SupabaseSessionClient.swift`, `mcp/consentPage.ts`, `src/supabase/hooks/useCustomerAuth.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `linkCustomerToHuman` · `src/supabase/hooks/useCustomerAuth.ts`.
- Direct SQL · from `auth.users`, `public.humans` · update `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · `28000`, `no_verified_phone`, `not_authenticated`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260609120000) → revoke all anon (20260609120000) → revoke all authenticated (20260609120000) → grant execute authenticated (20260609120000).
- Test references · `src/security/iosApiContract.test.ts`, `src/security/iosProjectIsolation.test.ts`, `src/security/supabaseSecurityReview.test.ts`, `src/supabase/hooks/useCustomerAuth.component.test.jsx`.

### RPC0148

**`public.link_pending_signup(uuid,uuid)`** · `supabase/migrations/20260902120000_link_pending_signup.sql`

Resolve a pending signup by linking it to the existing record and approving the result. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_existing uuid, p_pending uuid`. Result · `void`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `linkPendingSignup` · `src/components/layout/StaffModals.jsx`, `src/supabase/hooks/humans/useHumanLifecycle.ts`, `src/supabase/hooks/useHumans.ts`.
- Direct SQL · from `public.humans` · update `public.humans`, `public.salon_todos`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0171](database-4.md#rpc0171) `public.merge_humans`.
- Failure indicators · `22023`, `42501`, `42704`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260902120000) → revoke all anon (20260902120000) → grant execute authenticated (20260902120000).
- Test references · `src/components/modals/human-card/usePendingSignupLink.claim.component.test.jsx`, `src/security/linkPendingSignupMigration.test.ts`, `src/security/signupClaimsMigration.test.ts`, `src/supabase/hooks/humans/useHumanLifecycle.component.test.jsx`, `supabase/tests/183_link_pending_signup.test.sql`.

### RPC0149

**`public.list_customer_booking_visits(bool)`** · `supabase/migrations/20260726144011_customer_visit_projection.sql`

List visits belonging to the customer. [Workflow](../workflows/booking.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_include_history boolean optional`. Result · `jsonb`.

- Referenced by `src/supabase/repositories/bookingPolicyRepo.ts` · Wrapper candidates · `listCustomerBookingVisits` · no other non-test browser reference located.
- Direct SQL · from `public.booking_change_destination_reservations`, `public.booking_change_requests`, `public.booking_deposit_money_reconciliations`, `public.booking_financial_ledger`, `public.booking_policy_settings`, `public.booking_service_prepayment_reconciliations`, `public.booking_visit_deposits`, `public.booking_visits`, `public.bookings`, `public.humans` · join `public.booking_deposit_bank_instruction_versions`, `public.booking_terms_publication_versions`, `public.booking_visit_deposits`, `public.dogs`.
- Calls · [RPC0021](database-1.md#rpc0021) `public.booking_visit_data_quality` · [RPC0022](database-1.md#rpc0022) `public.booking_visit_malformed_children` · [RPC0287](database-6.md#rpc0287) `public.visit_actionability` · [RPC0323](database-7.md#rpc0323) `smarter_dog_private.customer_change_review_reason` · [RPC0324](database-7.md#rpc0324) `smarter_dog_private.customer_quality_note`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144011) → revoke all anon (20260726144011) → revoke all authenticated (20260726144011) → grant execute authenticated (20260726144011).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/bookingPolicyProjectionsMigration.test.ts`, `src/supabase/repositories/bookingPolicyRepo.test.ts`, `supabase/tests/172_booking_policy_projections.test.sql`.

### RPC0150

**`public.list_customer_trusted_contacts()`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

Return the customer's trusted contacts. [Workflow](../workflows/records.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `table ( id uuid, name text, surname text, phone text, relationship text )`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `listCustomerTrustedContacts` · `src/supabase/hooks/useCustomerDashboardData.ts`.
- Direct SQL · from `public.customer_trusted_contacts` · join `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261115120100) → revoke all anon (20261115120100) → revoke all authenticated (20261115120100) → grant execute authenticated (20261115120100).
- Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`, `supabase/tests/264_customer_trusted_contacts.test.sql`.
