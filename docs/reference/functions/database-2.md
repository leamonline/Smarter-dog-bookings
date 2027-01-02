# Database routines · 2

[Ledger](../coverage.md#rpc) · [Access model](../data-model.md) · [Migration IDs](migrations.md)

These are static contracts at the pinned revision. The signature is the schema and normalised argument types. Optional defaults remain in the cited definition. Read a trigger function with its binding for OLD, NEW and the firing condition. SQL references follow the final definitions. Other paths are literal references, including wrappers, and may be gated. A private routine is not a PostgREST endpoint. Privileges are explicit operations, not an effective ACL. Role inheritance, schema access, transaction-local settings, guards, RLS and dynamic SQL can narrow or expand them.

The direct operations exclude indirect writes and may include branches that do not run together. Follow linked calls and table triggers. An uncaught exception aborts the enclosing statement. JSON refusals may return normally. Do not repeat an uncertain mutation without finding the matching receipt or reconciling the stored state. Test references are lexical leads, not execution results. Numeric references in access statements are migration filename prefixes.

For the visit dispatchers, replay_receipt looks up the caller scope, key and payload hash before the later mutation locks. Customer scopes are personal and staff share a scope. store_receipt ignores insert conflicts and does not reread the winner. Inference · concurrent duplicate calls may receive different results. After a timeout, keep the original key, verify state and compare the stored result before any fresh command.

### RPC0051

**`public.confirm_customer_booking(uuid)`** · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql`

Confirm an eligible appointment for the signed-in customer. [Workflow](../workflows/salon-day.md)

Gated · the native reminder action is DEBUG only in ios/SmarterDog/CustomerFeature.swift. Database permissions are separate. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_booking_id uuid`. Result · `text`.

- Referenced by `ios/SmarterDog/BookingReminder.swift`.
- Direct SQL · from `public.booking_visits`, `public.bookings`, `public.dogs` · join `public.dogs`, `public.humans` · update `public.booking_change_requests`, `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `SDK01`, `SDK02`, `SDW00`, `booking_changed`, `booking_in_past`, `booking_not_confirmable`, `booking_not_found_or_not_yours`, `booking_status`. Concurrency and retry evidence · `for share`, `for update`, `nowait`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261201160000) → revoke all anon (20261201160000) → revoke all authenticated (20261201160000) → revoke all service_role (20261201160000) → grant execute authenticated (20261201160000) → revoke all public (20261205120000) → revoke all anon (20261205120000) → revoke all authenticated (20261205120000) → revoke all service_role (20261205120000) → grant execute authenticated (20261205120000).
- Test references · `ios/AuthCoreTests/BookingReminderTests.swift`, `src/security/iosApiContract.test.ts`, `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql`, `supabase/tests/276_ios_confirm_visit_and_approval_dates.test.sql`, `supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql`.

### RPC0052

**`public.confirm_square_terminal_checked(uuid,uuid)`** · `supabase/migrations/20261224100000_square_terminal_staff_check.sql`

Record a staff check on an unresolved Terminal attempt. [Workflow](../workflows/money.md)

Gated · SQUARE_TERMINAL_ENABLED defaults off for new checkouts. Existing attempts have a separate recovery path. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_checkout_id uuid, p_staff_user_id uuid`. Result · `text`.

- Referenced by `supabase/functions/square-terminal/handler.ts`.
- Direct SQL · from `public.bookings`, `public.square_terminal_checkouts` · update `public.square_terminal_checkouts`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20261224100000) → grant execute service_role (20261224100000).
- Test references · `supabase/functions/square-terminal/handler.test.ts`, `supabase/tests/296_square_terminal_payment_hold.test.sql`.

### RPC0053

**`public.create_customer_booking_group(jsonb,date)`** · `supabase/migrations/20261201160000_ios_customer_confirm_payment_reschedule.sql`

Commit an approved customer's group of one to four distinct dogs in one transaction. [Workflow](../workflows/booking.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_bookings jsonb, p_booking_date date`. Result · `table (id uuid)`.

- Referenced by [RPC0164](database-4.md#rpc0164) · [RPC0222](database-5.md#rpc0222) · `ios/SmarterDog/SupabaseBookingClient.swift`, `src/components/customer/booking/BookingWizard.tsx`, `src/supabase/rpc.ts` · Wrapper candidates · `createCustomerBookingGroup` · `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · from `public.dogs`, `public.humans` · insert into `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `28000`, `42704`, `P0001`, `awaiting_approval`, `dog_not_owned`, `dog_size_unconfirmed`, `profile_incomplete`. Concurrency and retry evidence · `for update`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260603140000) → revoke all anon (20260603140000) → revoke all authenticated (20260603140000) → grant execute authenticated (20260603140000) → revoke all public (20260608160000) → revoke all anon (20260608160000) → revoke all authenticated (20260608160000) → grant execute authenticated (20260608160000) → revoke all public (20260609140000) → revoke all anon (20260609140000) → revoke all authenticated (20260609140000) → grant execute authenticated (20260609140000) → revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759) → revoke all public (20261019120000) → revoke all anon (20261019120000) → revoke all authenticated (20261019120000) → grant execute authenticated (20261019120000) → revoke all public (20261201160000) → revoke all anon (20261201160000) → revoke all authenticated (20261201160000) → grant execute authenticated (20261201160000).
- Test references · `ios/AuthCoreTests/BookingWireTests.swift`, `src/components/customer/booking/BookingWizard.failureVisibility.component.test.tsx`, `src/engine/denials.test.ts`, `src/security/atomicRescheduleMigration.test.ts`, `src/security/iosApiContract.test.ts`.

### RPC0054

**`public.create_customer_dog(text,text,text,uuid)`** · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql`

Register a dog under the customer account. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_name text, p_breed text optional, p_size text optional, p_human_id uuid optional`. Result · `table ( id uuid, name text, breed text, size text, reported_size text, human_id uuid )`.

- Referenced by `ios/SmarterDog/SupabaseDogsClient.swift`, `src/supabase/rpc.ts` · Wrapper candidates · `createCustomerDog` · `src/supabase/repositories/dogsRepo.ts`.
- Direct SQL · from `public.humans` · insert into `public.dogs`.
- Calls · [RPC0078](database-2.md#rpc0078) `public.derive_canonical_dog_size`.
- Failure indicators · `22023`, `28000`, `42501`, `invalid_size`, `name_required`, `no_linked_human`, `not_authenticated`, `not_your_human`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260712115759) → revoke all anon (20260712115759) → revoke all authenticated (20260712115759) → grant execute authenticated (20260712115759) → revoke all public (20260727120000) → revoke all anon (20260727120000) → revoke all authenticated (20260727120000) → grant execute authenticated (20260727120000).
- Test references · `src/security/customerDogRpc.test.ts`, `src/security/legalRiskTranche1Migration.test.ts`, `supabase/tests/000_schema_smoke.test.sql`, `supabase/tests/100_customer_write_permissions.test.sql`, `supabase/tests/239_dog_size_check_todo.test.sql`.

### RPC0055

**`public.create_pending_customer()`** · `supabase/migrations/20260609140000_join_the_pack_signup.sql`

Establish a pending signup record. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `table (id uuid)`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `createPendingCustomer` · `src/supabase/hooks/useCustomerAuth.ts`.
- Direct SQL · from `auth.users`, `public.humans` · insert into `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · `28000`, `no_verified_phone`, `not_authenticated`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260609140000) → revoke all anon (20260609140000) → grant execute authenticated (20260609140000).
- Test references · `src/supabase/hooks/useCustomerAuth.component.test.jsx`.

### RPC0056

**`public.create_staff_booking_from_conversation(uuid,jsonb)`** · `supabase/migrations/20260614140000_staff_quick_book_from_conversation.sql`

Create a staff booking associated with an Inbox conversation. [Workflow](../workflows/booking.md)

Dormant · a wrapper exists in src/supabase/rpc.ts but no ordinary application call to that wrapper was located. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_conversation_id uuid, p_payload jsonb`. Result · `uuid`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `createStaffBookingFromConversation` · no other non-test browser reference located.
- Direct SQL · from `public.dogs`, `public.whatsapp_conversations` · insert into `public.whatsapp_booking_actions` · update `public.bookings`.
- Calls · [RPC0006](database-1.md#rpc0006) `public.apply_whatsapp_booking_action` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260614140000) → revoke all anon (20260614140000) → grant execute authenticated (20260614140000).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0057

**`public.create_staff_booking_group(jsonb,date)`** · `supabase/migrations/20261209070000_staff_booking_group_conversation_link.sql`

Insert a staff selection for one day under the caller's permissions. [Workflow](../workflows/booking.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_bookings jsonb, p_booking_date date`. Result · `setof public.bookings`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `createStaffBookingGroup` · `src/supabase/hooks/useBookings.ts`.
- Direct SQL · from `public.dogs`, `public.whatsapp_conversations` · insert into `public.bookings`.
- Calls · [RPC0059](database-2.md#rpc0059) `public.create_staff_visit` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `22023`, `42501`, `42704`. Concurrency and retry evidence · `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260701230000) → revoke all anon (20260701230000) → revoke all authenticated (20260701230000) → grant execute authenticated (20260701230000) → revoke all public (20260726144000) → revoke all anon (20260726144000) → revoke all authenticated (20260726144000) → grant execute authenticated (20260726144000) → revoke all public (20261209070000) → revoke all anon (20261209070000) → revoke all authenticated (20261209070000) → grant execute authenticated (20261209070000).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/security/staffBookingGroupRpc.test.ts`, `src/supabase/hooks/useBookings.component.test.jsx`, `supabase/tests/140_booking_visit_foundation.test.sql`, `supabase/tests/175_customer_override_reschedule_approval.test.sql`.

### RPC0058

**`public.create_staff_booking_visit(jsonb,date,uuid,uuid,text,text)`** · `supabase/migrations/20260726144009_staff_terms_notice_and_transfer_legs.sql`

Submit a staff-created visit to the visit policy path. [Workflow](../workflows/booking.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_bookings jsonb, p_booking_date date, p_human_id uuid, p_idempotency_key uuid, p_terms_notice_method text, p_source text optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `createStaffBookingVisit` · no other non-test browser reference located.
- Direct SQL · no named application table operation matched.
- Calls · [RPC0321](database-7.md#rpc0321) `smarter_dog_private.create_staff_visit_dispatch`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144009) → revoke all anon (20260726144009) → revoke all authenticated (20260726144009) → grant execute authenticated (20260726144009).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/170_staff_visit_write_commands.test.sql`.

### RPC0059

**`public.create_staff_visit(uuid,date,text)`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Create the staff visit through the applicable command implementation. [Workflow](../workflows/booking.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `p_human_id uuid, p_date date, p_key text`. Result · `uuid`.

- Referenced by [RPC0057](database-2.md#rpc0057).
- Direct SQL · no named application table operation matched.
- Calls · [RPC0096](database-2.md#rpc0096) `public.find_or_create_legacy_visit` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144000) → revoke all anon (20260726144000) → revoke all authenticated (20260726144000) → grant execute authenticated (20260726144000).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0060

**`public.create_whatsapp_booking_group(jsonb,date,uuid)`** · `supabase/migrations/20260619120000_whatsapp_group_booking_rpc.sql`

Commit the linked WhatsApp customer's booking group under service authority. [Workflow](../workflows/booking.md)

Gated · WhatsApp intent entry uses WHATSAPP_BOOK_ENTRY_ENABLED, off by default. Existing buttons or sessions can take a separate path. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_bookings jsonb, p_booking_date date, p_human_id uuid`. Result · `table (id uuid)`.

- Referenced by [RPC0224](database-5.md#rpc0224) · `supabase/functions/whatsapp-flow-endpoint/db.ts`.
- Direct SQL · from `public.dogs` · insert into `public.bookings`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `42704`. Concurrency and retry evidence · `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260619120000) → revoke all anon (20260619120000) → revoke all authenticated (20260619120000) → grant execute service_role (20260619120000).
- Test references · no direct test reference located.

### RPC0061

**`public.current_booking_rules()`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

Read the current rules for the staff or internal caller. [Workflow](../workflows/booking.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by [RPC0280](database-6.md#rpc0280) · `src/supabase/client.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `getBookingRules` · `src/hooks/customerBooking/useDepositRequirement.ts`, `src/supabase/hooks/useBookingPolicyRuntime.ts`, `src/supabase/hooks/useCustomerAvailability.ts`, `src/supabase/hooks/useCustomerBookingWizard.ts`.
- Direct SQL · from `public.booking_policy_settings`, `public.booking_terms_publication_versions`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001).
- Test references · `e2e/settings-tabs.spec.ts`, `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/supabase/hooks/useBookingPolicyRuntime.component.test.tsx`, `src/supabase/hooks/useSalonConfig.component.test.jsx`, `supabase/tests/145_booking_policy_rules.test.sql`.

### RPC0062

**`public.current_customer_booking_rules()`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

Project booking rules for the customer experience. [Workflow](../workflows/booking.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `jsonb`.

- Referenced by `ios/SmarterDog/SupabaseBookingClient.swift`, `src/hooks/customerBooking/usePortalPolicy.ts`, `src/supabase/customerSession.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `getCustomerBookingRules` · `src/supabase/customerBookingRules.ts`.
- Direct SQL · from `public.booking_policy_settings`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0314](database-7.md#rpc0314) `smarter_dog_private.cancellation_notice_hours`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001) → revoke all public (20261001160000) → revoke all anon (20261001160000) → revoke all authenticated (20261001160000) → grant execute authenticated (20261001160000).
- Test references · `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`, `src/components/customer/booking/BookingWizard.failureVisibility.component.test.tsx`.

### RPC0063

**`public.customer_app_booking_enabled()`** · `supabase/migrations/20261214090000_customer_app_booking_switch.sql`

Check app booking mode and account eligibility. A build entitlement is separate. [Workflow](../workflows/booking.md)

Reachable · eligibility check. app_booking_access.mode initially off prevents native booking. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `no declared arguments`. Result · `boolean`.

- Referenced by `ios/SmarterDog/SupabaseBookingClient.swift`.
- Direct SQL · from `public.app_booking_access`, `public.app_booking_testers` · join `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261214090000) → revoke all anon (20261214090000) → revoke all authenticated (20261214090000) → grant execute authenticated (20261214090000).
- Test references · `supabase/tests/285_customer_app_booking_switch.test.sql`.

### RPC0064

**`public.customer_change_deadline_preview(date,text)`** · `supabase/migrations/20261110140000_portal_switches_read_typed_settings.sql`

Preview the applicable customer change deadline without moving a booking. [Workflow](../workflows/changes.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_booking_date date, p_slot text`. Result · `jsonb`.

- Referenced by `src/hooks/customerBooking/useChangeDeadlinePreview.ts`, `src/supabase/hooks/useOnlineMove.ts`, `src/supabase/rpc.ts` · Wrapper candidates · `getCustomerChangeDeadlinePreview` · `src/supabase/customerBookingRules.ts`.
- Direct SQL · from `public.booking_policy_settings`, `public.salon_config`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260906100000) → revoke all anon (20260906100000) → revoke all authenticated (20260906100000) → grant execute authenticated (20260906100000) → revoke all public (20261110140000) → revoke all anon (20261110140000) → revoke all authenticated (20261110140000) → grant execute authenticated (20261110140000).
- Test references · `src/components/customer/CustomerDashboard.nextAppointment.component.test.jsx`, `src/hooks/customerBooking/readHooks.component.test.tsx`, `supabase/tests/221_change_deadline_preview.test.sql`, `supabase/tests/261_portal_switches_read_typed_settings.test.sql`.

### RPC0065

**`public.customer_credit_balance(uuid)`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

Determine credit available after relevant adjustments. [Workflow](../workflows/money.md)

Partial · reference found. See caller gates before treating it as a user action. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_human_id uuid`. Result · `jsonb`.

- Referenced by [RPC0104](database-3.md#rpc0104) · [RPC0121](database-3.md#rpc0121) · [RPC0218](database-5.md#rpc0218).
- Direct SQL · from `public.booking_financial_ledger`, `public.customer_credit_reservations`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144002).
- Test references · `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.

### RPC0066

**`public.customer_owns_dog_photo_path(text)`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

Check whether a photo path belongs to a dog accessible to this customer. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_name text`. Result · `boolean`.

- Referenced by [POLICY0146](policies.md#policy0146) · [POLICY0147](policies.md#policy0147) · [POLICY0148](policies.md#policy0148).
- Direct SQL · from `public.dogs` · join `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261115120000) → revoke all anon (20261115120000) → revoke all authenticated (20261115120000) → grant execute authenticated (20261115120000).
- Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`, `supabase/tests/263_customer_dog_photos.test.sql`.

### RPC0067

**`public.customer_phone_login_state(text)`** · `supabase/migrations/20260609100000_customer_password_auth.sql`

Resolve phone sign-in eligibility behind the pre-authentication handler. [Workflow](../workflows/customers.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_phone text`. Result · `TABLE (on_file boolean, has_password boolean)`.

- Referenced by `supabase/functions/customer-phone-on-file/handler.ts`.
- Direct SQL · from `auth.users`, `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260609100000) → revoke all anon (20260609100000) → revoke all authenticated (20260609100000).
- Test references · no direct test reference located.

### RPC0068

**`public.customer_phone_lookup_attempts_cleanup()`** · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql`

Remove old customer phone lookup attempts. [Workflow](../workflows/customers.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `void`.

- Referenced by no indexed direct caller.
- Direct SQL · delete from `public.customer_phone_lookup_attempts`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260511110000) → revoke all anon (20260511110000) → revoke all authenticated (20260511110000).
- Test references · no direct test reference located.

### RPC0069

**`public.customer_phone_lookup_rate_limit(text,int,int)`** · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql`

Account for a phone lookup against abuse limits. [Workflow](../workflows/customers.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_ip text, p_window_seconds int optional, p_max_attempts int optional`. Result · `boolean`.

- Referenced by `supabase/functions/customer-phone-on-file/handler.ts`, `supabase/functions/postcode-lookup/index.ts`.
- Direct SQL · from `public.customer_phone_lookup_attempts` · insert into `public.customer_phone_lookup_attempts`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260511110000) → revoke all anon (20260511110000) → revoke all authenticated (20260511110000).
- Test references · `src/security/supabaseSecurityReview.test.ts`.

### RPC0070

**`public.customer_phone_on_file(text)`** · `supabase/migrations/20260511093000_customer_phone_on_file.sql`

Determine whether the submitted number is on file. [Workflow](../workflows/customers.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_phone text`. Result · `boolean`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.humans`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260511093000) → revoke all authenticated (20260511093000) → grant execute anon (20260511093000) → grant execute authenticated (20260511093000) → revoke execute anon (20260511110000) → revoke execute authenticated (20260511110000).
- Test references · no direct test reference located.

### RPC0071

**`public.deactivate_calendar_tokens_on_customer_unlink()`** · `supabase/migrations/20260521130000_deactivate_calendar_tokens_on_unlink.sql`

Invalidate existing feed access on account unlink. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0092](triggers.md#trigger0092).
- Direct SQL · update `public.calendar_feed_tokens`. Other effects or returns · `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260615130000).
- Test references · no direct test reference located.

### RPC0072

**`public.decide_booking_change_request(uuid,int,text,text,uuid,bool)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Decide a visit-level change request. [Workflow](../workflows/changes.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_request_id uuid, p_expected_request_revision integer, p_decision text, p_reason text, p_idempotency_key uuid, p_record_incident boolean optional`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `decideBookingChangeRequest` · no other non-test browser reference located.
- Direct SQL · from `public.booking_change_requests`, `public.booking_customer_contact_events`, `public.booking_policy_incidents`, `public.booking_visits` · insert into `public.booking_policy_audit` · update `public.booking_change_destination_reservations`, `public.booking_change_requests`, `public.booking_visits`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0203](database-5.md#rpc0203) `public.record_booking_incident` · [RPC0289](database-6.md#rpc0289) `public.visit_start_at` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt`.
- Failure indicators · `22023`, `P0001`, `policy_not_active`, `stale_review`. Concurrency and retry evidence · `for update`, `p_idempotency_key`, `p_request_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `src/supabase/rpcBookingPolicyRevision.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`, `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0073

**`public.decide_customer_override_reschedule_request(uuid,text,text)`** · `supabase/migrations/20261205120000_ios_confirm_visit_and_approval_dates.sql`

Resolve a requested move that needs the original capacity override preserved. [Workflow](../workflows/changes.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_request_id uuid, p_decision text, p_reason text`. Result · `jsonb`.

- Referenced by [RPC0262](database-6.md#rpc0262) · `src/supabase/rpc.ts` · Wrapper candidates · `decideCustomerOverrideRescheduleRequest` · `src/supabase/hooks/useTodos.ts`.
- Direct SQL · from `public.booking_change_requests`, `public.booking_visits`, `public.bookings` · update `public.booking_change_requests`, `public.bookings`, `public.salon_todos`.
- Calls · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff`.
- Failure indicators · `22023`, `SDR03`, `decision_must_be_approve_or_deny`, `decision_reason_must_be_1_to_500_characters`, `requested_booking_date_must_not_be_in_the_past`, `requested_date_in_past`, `reschedule_request_already_decided`, `reschedule_request_source_changed`, `unknown_reschedule_request`. Concurrency and retry evidence · `for update`, `p_request_id`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, service_role (20260728133020) → grant execute authenticated (20260728133020) → revoke all public, anon, service_role (20261201160000) → grant execute authenticated (20261201160000) → revoke all public, anon, service_role (20261205120000) → grant execute authenticated (20261205120000).
- Test references · `src/security/customerOverrideRescheduleMigration.test.ts`, `supabase/tests/175_customer_override_reschedule_approval.test.sql`, `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql`, `supabase/tests/276_ios_confirm_visit_and_approval_dates.test.sql`.

### RPC0074

**`public.decline_booking_visit(uuid,int,text,uuid)`** · `supabase/migrations/20260726144005_staff_visit_policy_commands.sql`

Decline the prospective visit under the visit policy. [Workflow](../workflows/booking.md)

Dormant · V1_ONLY_COMMANDS in src/security/bookingPolicyInactiveIsolation.test.ts checks for application callers in browser source. This test does not block runtime execution. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `require_staff`.
Inputs · `p_visit_id uuid, p_expected_visit_revision integer, p_customer_reason text, p_idempotency_key uuid`. Result · `jsonb`.

- Referenced by `src/supabase/rpc.ts` · Wrapper candidates · `declineBookingVisit` · no other non-test browser reference located.
- Direct SQL · from `public.booking_visits`, `public.customer_credit_reservations` · insert into `public.booking_financial_ledger`, `public.booking_policy_audit` · update `public.booking_deposit_transfer_reservations`, `public.booking_visits`, `public.bookings`, `public.customer_credit_reservations`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0308](database-7.md#rpc0308) `smarter_dog_private.blocked_receipt` · [RPC0319](database-7.md#rpc0319) `smarter_dog_private.close_open_change_requests` · [RPC0356](database-8.md#rpc0356) `smarter_dog_private.replay_receipt` · [RPC0357](database-8.md#rpc0357) `smarter_dog_private.require_staff` · [RPC0364](database-8.md#rpc0364) `smarter_dog_private.store_receipt` · [RPC0368](database-8.md#rpc0368) `smarter_dog_private.visit_receipt`.
- Failure indicators · `22023`, `not_found`, `policy_not_active`, `stale_review`, `state_not_eligible`. Concurrency and retry evidence · `for update`, `idempotency_key`, `p_idempotency_key`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144005) → revoke all anon (20260726144005) → revoke all authenticated (20260726144005) → grant execute authenticated (20260726144005).
- Test references · `src/security/bookingPolicyInactiveIsolation.test.ts`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.

### RPC0075

**`public.deposit_due_by_for(timestamptz,date,text)`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

Compute the deadline used for collecting a deposit. [Workflow](../workflows/money.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_created timestamptz, p_date date, p_slot text`. Result · `timestamptz`.

- Referenced by [RPC0268](database-6.md#rpc0268).
- Direct SQL · from `public.salon_config`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260714120000).
- Test references · no direct test reference located.

### RPC0076

**`public.deposit_payment_for_square_event(text,text)`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Match a Square event to the corresponding deposit payment. [Workflow](../workflows/money.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_square_payment_id text, p_reference_id text`. Result · `jsonb`.

- Referenced by `supabase/functions/square-deposit-webhook/handler.ts`.
- Direct SQL · from `public.deposit_payments`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261212153400) → grant execute service_role (20261212153400).
- Test references · `supabase/functions/square-deposit-webhook/handler.test.ts`, `supabase/tests/266_square_deposit_payments.test.sql`.

### RPC0077

**`public.deposit_reference_for(uuid,date)`** · `supabase/migrations/20260714120000_human_booking_rules_and_deposits.sql`

Derive the booking's transfer reference. [Workflow](../workflows/money.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_owner uuid, p_date date`. Result · `text`.

- Referenced by [RPC0268](database-6.md#rpc0268).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260714120000). Later attributes · `supabase/migrations/20260819170000_pin_search_path_slots_and_deposit_reference.sql`
- Test references · no direct test reference located.

### RPC0078

**`public.derive_canonical_dog_size(text)`** · `supabase/migrations/20260727120000_customer_canonical_breed_size.sql`

Derive the dog size used for review and booking. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_breed text`. Result · `text`.

- Referenced by [RPC0054](database-2.md#rpc0054) · [RPC0270](database-6.md#rpc0270) · [RPC0282](database-6.md#rpc0282).
- Direct SQL · no named application table operation matched. Other effects or returns · `return null`.
- Calls · [RPC0036](database-1.md#rpc0036) `public.canonical_single_breed_size`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260727120000) → revoke all anon (20260727120000) → revoke all authenticated (20260727120000).
- Test references · no direct test reference located.

### RPC0079

**`public.dismiss_delivery_failure(uuid)`** · `supabase/migrations/20260624120000_notification_dismissals.sql`

Dismiss a delivery failure from the staff review queue. [Workflow](../workflows/messaging.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `p_booking_id uuid`. Result · `void`.

- Referenced by `src/supabase/hooks/useDeliveryFailures.ts`.
- Direct SQL · insert into `public.notification_dismissals`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`. Concurrency and retry evidence · `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260624120000) → revoke all anon (20260624120000) → grant execute authenticated (20260624120000).
- Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.

### RPC0080

**`public.dispatch_square_deposit_refund()`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

Initiate the refund dispatch leg. A dispatched request is still awaiting provider evidence. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0081](triggers.md#trigger0081).
- Direct SQL · no named application table operation matched. Other effects or returns · `net.http_post`, `return new`.
- Calls · [RPC0123](database-3.md#rpc0123) `public.get_supabase_url` · [RPC0124](database-3.md#rpc0124) `public.get_webhook_secret`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20261212153400).
- Test references · no direct test reference located.

### RPC0081

**`public.dog_size_check_todo_text(text,text,text,text,text)`** · `supabase/migrations/20270102030000_customer_breed_change_size_review.sql`

Construct the size-review task description. [Workflow](../workflows/customers.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **invoker**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_dog_name text, p_breed text, p_owner text, p_reported text, p_size_before text`. Result · `text`.

- Referenced by [RPC0195](database-4.md#rpc0195) · [RPC0209](database-5.md#rpc0209).
- Direct SQL · no named application table operation matched.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20270102030000) → revoke all anon (20270102030000) → revoke all authenticated (20270102030000).
- Test references · `supabase/tests/306_customer_breed_change_keeps_size_decision.test.sql`.

### RPC0082

**`public.dogs_size_check_todo()`** · `supabase/migrations/20261010210000_dog_size_check_refresh.sql`

Re-evaluate the size-review task after a dog row changes. [Workflow](../workflows/customers.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0086](triggers.md#trigger0086).
- Direct SQL · update `public.salon_todos`. Other effects or returns · `return null`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0195](database-4.md#rpc0195) `public.raise_dog_size_check_todo` · [RPC0209](database-5.md#rpc0209) `public.refresh_dog_size_check_todo`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261008120000) → revoke all anon (20261008120000) → revoke all authenticated (20261008120000) → revoke all public (20261010210000) → revoke all anon (20261010210000) → revoke all authenticated (20261010210000).
- Test references · no direct test reference located.

### RPC0083

**`public.emergency_rebooking_delivery(uuid,text,jsonb)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Record or recover an emergency notification attempt. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_closure_id uuid, p_action text, p_input jsonb optional`. Result · `jsonb`.

- Referenced by `supabase/functions/_shared/emergencyRebookingDelivery.ts`, `supabase/functions/emergency-rebooking-notify/dispatch.ts`, `supabase/functions/whatsapp-agent/handler.ts`.
- Direct SQL · from `public.dogs`, `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures`, `public.humans`, `smarter_dog_private.emergency_rebooking_notifications` · insert into `public.emergency_closure_events`, `smarter_dog_private.emergency_rebooking_notification_attempts` · join `public.emergency_closure_visits`, `smarter_dog_private.emergency_rebooking_notifications` · update `smarter_dog_private.emergency_rebooking_notifications`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `attempt_id_required`, `invalid_emergency_rebooking_delivery_action`, `invalid_emergency_rebooking_delivery_outcome`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261215110000) → grant execute service_role (20261215110000).
- Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql`.

### RPC0084

**`public.emergency_rebooking_issue_invitation(uuid,text,int,text,uuid,uuid)`** · `supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql`

Issue a rebooking invitation scoped to the affected visit. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_affected_visit_id uuid, p_token_hash text, p_ttl_hours integer optional, p_actor_type text optional, p_actor_id uuid optional, p_recipient_id uuid optional`. Result · `uuid`.

- Referenced by `supabase/functions/emergency-rebooking-notify/dispatch.ts`.
- Direct SQL · from `public.emergency_closure_visits`, `public.emergency_closures`, `smarter_dog_private.emergency_rebooking_notifications` · insert into `public.emergency_closure_events`, `smarter_dog_private.emergency_rebooking_invitations` · update `smarter_dog_private.emergency_rebooking_invitations`.
- Calls · no further repository routine identified.
- Failure indicators · `22023`, `P0002`, `affected_visit_not_found`, `invalid_invitation_actor`, `invalid_invitation_parameters`, `invitation_recipient_not_notified`, `invitation_target_not_active`. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261215120000) → grant execute service_role (20261215120000).
- Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/functions/emergency-rebooking-notify/dispatch.test.ts`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql`.

### RPC0085

**`public.emergency_rebooking_rate_limit(text,int,int)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Account for an emergency invitation request against its limit. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_bucket text, p_window_seconds integer, p_max_attempts integer`. Result · `boolean`.

- Referenced by `supabase/functions/emergency-rebooking-invite/handler.ts`.
- Direct SQL · delete from `smarter_dog_private.emergency_rebooking_rate_limits` · from `smarter_dog_private.emergency_rebooking_rate_limits` · insert into `smarter_dog_private.emergency_rebooking_rate_limits`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261215110000) → grant execute service_role (20261215110000).
- Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/functions/emergency-rebooking-invite/handler.test.ts`.

### RPC0086

**`public.emergency_rebooking_resolve_invitation(text,bool)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Resolve an invitation into the customer's rebooking context. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_token_hash text, p_record_view boolean optional`. Result · `jsonb`.

- Referenced by `supabase/functions/emergency-rebooking-invite/handler.ts`.
- Direct SQL · from `public.bookings`, `public.day_settings`, `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures`, `public.humans`, `public.salon_config`, `public.salon_holidays`, `smarter_dog_private.emergency_rebooking_invitations` · insert into `public.emergency_closure_events` · join `public.bookings`, `public.dogs` · update `smarter_dog_private.emergency_rebooking_invitations`.
- Calls · [RPC0002](database-1.md#rpc0002) `public.active_slots` · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0338](database-7.md#rpc0338) `smarter_dog_private.holiday_day_is_open`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261215110000) → grant execute service_role (20261215110000).
- Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`.

### RPC0087

**`public.emergency_rebooking_submit_choice(text,text,jsonb)`** · `supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql`

Submit the invitation holder's selected response. [Workflow](../workflows/exceptions.md)

Gated · emergency workflow. VITE_EMERGENCY_REBOOKING_ENABLED for browser controls and EMERGENCY_REBOOKING_ENABLED for the invitation route default off. Direct SQL authority is separate. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_token_hash text, p_action text, p_input jsonb optional`. Result · `jsonb`.

- Referenced by `supabase/functions/emergency-rebooking-invite/handler.ts`.
- Direct SQL · delete from `smarter_dog_private.emergency_rebooking_claims` · from `public.bookings`, `public.day_settings`, `public.dogs`, `public.emergency_closure_reservations`, `public.emergency_closure_visits`, `public.emergency_closures`, `public.humans`, `public.salon_holidays`, `smarter_dog_private.emergency_rebooking_invitations`, `smarter_dog_private.emergency_rebooking_receipts` · insert into `public.bookings`, `public.emergency_closure_events`, `smarter_dog_private.emergency_rebooking_claims`, `smarter_dog_private.emergency_rebooking_receipts` · update `public.bookings`, `public.emergency_closure_visits`, `public.salon_todos`, `smarter_dog_private.emergency_rebooking_invitations`.
- Calls · [RPC0015](database-1.md#rpc0015) `public.booking_occupies_seat` · [RPC0327](database-7.md#rpc0327) `smarter_dog_private.emergency_rebooking_followup_todo` · [RPC0328](database-7.md#rpc0328) `smarter_dog_private.emergency_rebooking_maybe_auto_release` · [RPC0338](database-7.md#rpc0338) `smarter_dog_private.holiday_day_is_open`.
- Failure indicators · `22023`, `40001`, `P0001`, `P0002`, `SDC04`, `affected_visit_already_resolved`, `calendar_closed`, `dog_size_unconfirmed`, `emergency_visit_already_changed`, `invalid_emergency_rebooking_action`, `invalid_rebooking_allocations`, `invalid_target_date`, `invitation_unavailable`, `past_date`, `rebooking_idempotency_conflict`, `rebooking_idempotency_key_required`, `replacement_date_not_authorised_for_closure`, `replacement_visit_mismatch`, `same_dog_already_booked`. Concurrency and retry evidence · `for update`, `idempotency_key`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20261215110000) → grant execute service_role (20261215110000).
- Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`.

### RPC0088

**`public.emit_booking_created_event()`** · `supabase/migrations/20260617120000_booking_events_actor.sql`

Emit creation history for a new appointment. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0047](triggers.md#trigger0047).
- Direct SQL · insert into `public.booking_events`. Other effects or returns · `return new`.
- Calls · [RPC0014](database-1.md#rpc0014) `public.booking_event_party` · [RPC0227](database-5.md#rpc0227) `public.resolve_event_actor`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615170000).
- Test references · no direct test reference located.

### RPC0089

**`public.emit_booking_update_event()`** · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql`

Record meaningful booking state changes in event history. [Workflow](../workflows/salon-day.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0048](triggers.md#trigger0048).
- Direct SQL · insert into `public.booking_events`. Other effects or returns · `return new`.
- Calls · [RPC0014](database-1.md#rpc0014) `public.booking_event_party` · [RPC0227](database-5.md#rpc0227) `public.resolve_event_actor`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute anon, authenticated, public (20260615170000) → revoke execute public, anon, authenticated (20260825100000) → revoke execute public, anon, authenticated (20261124200000).
- Test references · no direct test reference located.

### RPC0090

**`public.emit_booking_visit_event(uuid,text,text,timestamptz,text)`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

Append a visit event to the policy history. [Workflow](../workflows/booking.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_visit_id uuid, p_event_type text, p_outcome_key text, p_requested_at timestamptz optional, p_cancel_reason text optional`. Result · `uuid`.

- Referenced by [RPC0274](database-6.md#rpc0274).
- Direct SQL · from `public.booking_visits`, `public.bookings` · insert into `public.booking_events` · join `public.dogs`, `public.humans`. Other effects or returns · `return null`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144006).
- Test references · `supabase/tests/165_visit_policy_events.test.sql`.

### RPC0091

**`public.enforce_booking_calendar()`** · `supabase/migrations/20260615160000_booking_integrity_hardening.sql`

Apply calendar validation to the proposed row. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0049](triggers.md#trigger0049).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff` · [RPC0285](database-6.md#rpc0285) `public.validate_booking_calendar`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated, service_role (20260603140000).
- Test references · `supabase/tests/010_booking_gates.test.sql`.

### RPC0092

**`public.enforce_dog_not_pregnant()`** · `supabase/migrations/20260623130000_dog_pregnancy_gate.sql`

Run the dog pregnancy check at the write boundary. [Workflow](../workflows/availability.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0050](triggers.md#trigger0050).
- Direct SQL · no named application table operation matched. Other effects or returns · `return new`.
- Calls · [RPC0010](database-1.md#rpc0010) `public.assert_booking_dog_not_pregnant` · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260625120000).
- Test references · `src/security/pregnancyGate.test.ts`, `src/security/triggerFunctionGrants.test.ts`, `supabase/tests/010_booking_gates.test.sql`.

### RPC0093

**`public.enforce_human_slot_blocks()`** · `supabase/migrations/20260826120000_gate_reason_codes.sql`

Check requested times against human-specific blocks. [Workflow](../workflows/availability.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0051](triggers.md#trigger0051).
- Direct SQL · from `public.dogs` · join `public.humans`. Other effects or returns · `return new`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `P0001`, `customer_slot_blocked`. Concurrency and retry evidence · `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260714120000) → revoke all public, anon, authenticated (20260826120000).
- Test references · `src/engine/denials.test.ts`, `supabase/tests/182_gate_reason_codes.test.sql`.

### RPC0094

**`public.ensure_legacy_booking_visit()`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Ensure a legacy booking has a visit association. [Workflow](../workflows/records.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0034](triggers.md#trigger0034).
- Direct SQL · from `public.booking_visits`, `public.dogs` · join `public.bookings`. Other effects or returns · `may set NEW.id`, `may set NEW.visit_id`, `return new`.
- Calls · [RPC0096](database-2.md#rpc0096) `public.find_or_create_legacy_visit`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000).
- Test references · no direct test reference located.

### RPC0095

**`public.extend_refund_calendar(jsonb,text,date,text)`** · `supabase/migrations/20260726144003_refund_calendar_coverage_warnings.sql`

Extend the calendar used to calculate refund deadlines. [Workflow](../workflows/money.md)

Unknown · no direct caller identified. Check role privileges and dynamic dispatch. SQL security **definer**. Direct identity checks or context reads · `auth.uid`, `is_owner`.
Inputs · `p_holidays jsonb, p_calendar_version text, p_covers_to date, p_calendar_source text optional`. Result · `jsonb`.

- Referenced by no indexed direct caller.
- Direct SQL · from `public.booking_refund_calendar_coverage` · insert into `public.booking_refund_calendar_coverage`, `public.booking_refund_non_working_days`.
- Calls · [RPC0020](database-1.md#rpc0020) `public.booking_refund_calendar_status` · [RPC0341](database-7.md#rpc0341) `smarter_dog_private.is_owner`.
- Failure indicators · `22023`, `42501`. Concurrency and retry evidence · `on conflict`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260726144003) → revoke all anon (20260726144003) → revoke all authenticated (20260726144003) → grant execute authenticated (20260726144003).
- Test references · `supabase/tests/168_refund_calendar_coverage.test.sql`.

### RPC0096

**`public.find_or_create_legacy_visit(uuid,date,text)`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

Locate or establish the legacy visit for a booking. [Workflow](../workflows/records.md)

Reachable · internal operation through the referenced SQL path, subject to its caller checks. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `p_human_id uuid, p_date date, p_key text`. Result · `uuid`.

- Referenced by [RPC0004](database-1.md#rpc0004) · [RPC0059](database-2.md#rpc0059) · [RPC0094](database-2.md#rpc0094) · [RPC0171](database-4.md#rpc0171) · [RPC0197](database-4.md#rpc0197).
- Direct SQL · from `public.booking_visits` · insert into `public.booking_lineages`, `public.booking_visits`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `on conflict`, `pg_advisory_xact_lock`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public, anon, authenticated (20260726144000).
- Test references · `supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql`.

### RPC0097

**`public.fire_whatsapp_agent()`** · `supabase/migrations/20260916120000_guard_outbound_notification_triggers.sql`

Start the WhatsApp agent path from a database event. [Workflow](../workflows/messaging.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0123](triggers.md#trigger0123).
- Direct SQL · from `public.app_settings`. Other effects or returns · `net.http_post`, `return new`.
- Calls · no further repository routine identified.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke execute public, anon, authenticated (20260731100000) → revoke execute public, anon, authenticated (20260916120000).
- Test references · no direct test reference located.

### RPC0098

**`public.flag_deposit_after_no_show()`** · `supabase/migrations/20261130210000_no_show_window_through_london_today.sql`

Re-evaluate the deposit requirement after a no-show using distinct attendance dates. [Workflow](../workflows/money.md)

Reachable through a row event. SQL security **definer**. Direct identity checks or context reads · none identified in this body.
Inputs · `no declared arguments`. Result · `trigger`.

- Referenced by [TRIGGER0052](triggers.md#trigger0052).
- Direct SQL · from `public.dogs`, `public.humans` · update `public.humans`. Other effects or returns · `return new`.
- Calls · [RPC0346](database-7.md#rpc0346) `smarter_dog_private.no_show_count`.
- Failure indicators · no explicit error code located. Concurrency and retry evidence · `for update`, `is not distinct from`. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20261122160000) → revoke all anon (20261122160000) → revoke all authenticated (20261122160000) → revoke all public (20261124200000) → revoke all anon (20261124200000) → revoke all authenticated (20261124200000) → revoke all public (20261130210000) → revoke all anon (20261130210000) → revoke all authenticated (20261130210000).
- Test references · `supabase/tests/266_no_show_sets_deposit_required.test.sql`.

### RPC0099

**`public.get_ai_whatsapp_settings()`** · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql`

Read the global WhatsApp automation setting before considering person-specific permission. [Workflow](../workflows/messaging.md)

Reachable · application or service path with the stated role and record requirements. SQL security **definer**. Direct identity checks or context reads · `is_staff`.
Inputs · `no declared arguments`. Result · `table ( enabled boolean, updated_at timestamptz, updated_by uuid )`.

- Referenced by `src/supabase/repositories/aiMessagingRepo.ts` · Wrapper candidates · `getAiWhatsAppSetting` · `src/components/views/settings/AiWhatsAppSettings.jsx`.
- Direct SQL · from `public.ai_whatsapp_settings`.
- Calls · [RPC0142](database-3.md#rpc0142) `public.is_staff`.
- Failure indicators · `42501`, `staff_only`. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260727121000) → revoke all anon (20260727121000) → revoke all authenticated (20260727121000) → grant execute authenticated (20260727121000).
- Test references · `supabase/tests/132_ai_whatsapp_controls.test.sql`.

### RPC0100

**`public.get_blocked_seats(date,date)`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

Return blocked seats for the requested dates. [Workflow](../workflows/availability.md)

Reachable · invoked in the linked workflow subject to the caller and data checks below. SQL security **definer**. Direct identity checks or context reads · `auth.uid`.
Inputs · `p_start date, p_end date`. Result · `table(setting_date date, slot text, seat_index int)`.

- Referenced by `ios/SmarterDog/SupabaseBookingClient.swift`, `mcp/customerTools.ts`, `src/components/customer/booking/DateSelection.tsx`, `src/supabase/rpc.ts` · Wrapper candidates · `getBlockedSeats` · `src/supabase/repositories/bookingsRepo.ts`.
- Direct SQL · from `public.day_settings`, `public.humans`, `public.waitlist_entries`.
- Calls · [RPC0017](database-1.md#rpc0017) `public.booking_policy_runtime` · [RPC0304](database-7.md#rpc0304) `smarter_dog_private.assert_customer_range`.
- Failure indicators · exception without an extracted code. Concurrency and retry evidence · no explicit lock or replay marker located. A lock alone gives no replay guarantee.
- Access statements in order · revoke all public (20260627120000) → revoke all anon (20260627120000) → revoke all authenticated (20260627120000) → grant execute authenticated (20260627120000) → revoke all public (20260726144001) → revoke all anon (20260726144001) → revoke all authenticated (20260726144001) → grant execute authenticated (20260726144001) → revoke all public (20261216100000) → revoke all anon (20261216100000) → revoke all authenticated (20261216100000) → grant execute authenticated (20261216100000).
- Test references · `mcp/customerTools.test.ts`, `mcp/oauthAllowlist.test.ts`, `src/components/customer/booking/DateSelection.paging.component.test.tsx`, `src/security/customerCapacityReadDisclosure.test.ts`, `supabase/tests/229_day_settings_closures.test.sql`.
