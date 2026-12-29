# Row-level policies

Combine applicable permissive policies with OR, then require every applicable restrictive policy. USING controls visibility and existing rows. WITH CHECK controls proposed rows. The default-deny OAuth loop is inferred from permissive policy targets. Its catalogue result needs local replay. See the [access model](../data-model.md).

### POLICY0001

**`public.app_conversations / app_conversations_select`** · `supabase/migrations/20261122170000_app_messaging.sql`

`public.app_conversations for select to authenticated using ( (select public.is_staff()) or exists ( select 1 from public.humans h where h.id = app_conversations.human_id and h.customer_user_id = (select auth.uid()) ) )`

### POLICY0002

**`public.app_conversations / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.app_conversations as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0003

**`public.app_messages / app_messages_select`** · `supabase/migrations/20261122170000_app_messaging.sql`

`public.app_messages for select to authenticated using ( (select public.is_staff()) or exists ( select 1 from public.app_conversations c join public.humans h on h.id = c.human_id where c.id = app_messages.conversation_id and h.customer_user_id = (select auth.uid()) ) )`

### POLICY0004

**`public.app_messages / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.app_messages as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0005

**`public.app_settings / service_role only`** · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql`

`CREATE POLICY "service_role only" ON public.app_settings FOR ALL TO service_role USING (true) WITH CHECK (true)`

### POLICY0006

**`public.booking_capacity_audit / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0007

**`public.booking_capacity_audit / staff can read audit`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

`public.booking_capacity_audit for select to authenticated using (is_staff())`

### POLICY0008

**`public.booking_change_requests / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.booking_change_requests as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0009

**`public.booking_denials / booking_denials_staff_read`** · `supabase/migrations/20260702181000_booking_denials.sql`

`public.booking_denials for select to authenticated using (is_staff())`

### POLICY0010

**`public.booking_denials / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0011

**`public.booking_events / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0012

**`public.booking_events / staff_select_booking_events`** · `supabase/migrations/20260520250000_booking_events.sql`

`booking_events for select to authenticated using (is_staff())`

### POLICY0013

**`public.booking_funnel_events / booking_funnel_staff_read`** · `supabase/migrations/20260704120000_booking_funnel_events.sql`

`public.booking_funnel_events for select to authenticated using (is_staff())`

### POLICY0014

**`public.booking_funnel_events / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0015

**`public.booking_payment_history / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0016

**`public.booking_payment_history / staff_read_payment_history`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

`public.booking_payment_history for select to authenticated using ((select public.is_staff()))`

### POLICY0017

**`public.booking_policy_incidents / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.booking_policy_incidents as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0018

**`public.booking_visits / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.booking_visits as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0019

**`public.bookings / customer_select_own_bookings`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`humans.id = dogs.human_id where dogs.id = bookings.dog_id and humans.customer_user_id = (select auth.uid())))`

### POLICY0020

**`public.bookings / mcp_oauth_require_grant_select`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.bookings as restrictive for select to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '' or public.mcp_oauth_grant_active('read'))`

### POLICY0021

**`public.bookings / staff_delete_bookings`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

`public.bookings for delete to authenticated using ((select public.is_staff()))`

### POLICY0022

**`public.bookings / staff_insert_bookings`** · `supabase/migrations/20260603140100_lock_customer_booking_inserts.sql`

`public.bookings for insert to authenticated with check (is_staff())`

### POLICY0023

**`public.bookings / staff_select_bookings`** · `supabase/migrations/20260330095231_rls_policies.sql`

`bookings for select to authenticated using ((select is_staff()))`

### POLICY0024

**`public.bookings / staff_update_bookings`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

`public.bookings for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()))`

### POLICY0025

**`public.calendar_feed_tokens / manage_own_feed_tokens`** · `supabase/migrations/20260602090000_fix_calendar_feed_token_type_escalation.sql`

`public.calendar_feed_tokens for all to authenticated using ( ( staff_user_id = (select auth.uid()) and (select is_staff()) and feed_type = 'staff' ) or ( human_id in ( select id from public.humans where customer_user_id = (select auth.uid()) ) and feed_type = 'customer' ) ) with check ( ( staff_user_id = (select auth.uid()) and (select is_staff()) and feed_type = 'staff' ) or ( human_id in ( select id from public.humans where customer_user_id = (select auth.uid()) ) and feed_type = 'customer' ) )`

### POLICY0026

**`public.calendar_feed_tokens / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.calendar_feed_tokens as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0027

**`public.customer_phone_lookup_attempts / service_role only`** · `supabase/migrations/20260518160000_supabase_advisor_fixes.sql`

`CREATE POLICY "service_role only" ON public.customer_phone_lookup_attempts FOR ALL TO service_role USING (true) WITH CHECK (true)`

### POLICY0028

**`public.customer_trusted_contacts / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.customer_trusted_contacts as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0029

**`public.customer_trusted_contacts / staff_delete_customer_trusted_contacts`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

`public.customer_trusted_contacts for delete to authenticated using ((select public.is_staff()))`

### POLICY0030

**`public.customer_trusted_contacts / staff_select_customer_trusted_contacts`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

`public.customer_trusted_contacts for select to authenticated using ((select public.is_staff()))`

### POLICY0031

**`public.dashboard_summary_cache / service_role only`** · `supabase/migrations/20260520230000_dashboard_summary_cache.sql`

`dashboard_summary_cache for all to service_role using (true) with check (true)`

### POLICY0032

**`public.data_access_log / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0033

**`public.data_access_log / owner_select_data_access_log`** · `supabase/migrations/20260413140454_security_hardening.sql`

`CREATE POLICY "owner_select_data_access_log" ON data_access_log FOR SELECT TO authenticated USING ( EXISTS ( SELECT 1 FROM staff_profiles WHERE user_id = (SELECT auth.uid()) AND role = 'owner' ) )`

### POLICY0034

**`public.data_access_log / staff_insert_data_access_log`** · `supabase/migrations/20260413140454_security_hardening.sql`

`CREATE POLICY "staff_insert_data_access_log" ON data_access_log FOR INSERT TO authenticated WITH CHECK ((SELECT is_staff()) AND staff_user_id = (SELECT auth.uid()))`

### POLICY0035

**`public.day_settings / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0036

**`public.day_settings / staff_delete_day_settings`** · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql`

`public.day_settings for delete to authenticated using ((select is_staff()))`

### POLICY0037

**`public.day_settings / staff_insert_day_settings`** · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql`

`public.day_settings for insert to authenticated with check ((select is_staff()))`

### POLICY0038

**`public.day_settings / staff_select_day_settings`** · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql`

`public.day_settings for select to authenticated using ((select is_staff()))`

### POLICY0039

**`public.day_settings / staff_update_day_settings`** · `supabase/migrations/20260603160000_lock_day_settings_to_staff_and_rpc.sql`

`public.day_settings for update to authenticated using ((select is_staff())) with check ((select is_staff()))`

### POLICY0040

**`public.deposit_payments / deposit_payments_select`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

`public.deposit_payments for select to authenticated using ( public.is_staff() or exists ( select 1 from public.bookings b join public.dogs d on d.id = b.dog_id join public.humans h on h.id = d.human_id where b.id = deposit_payments.booking_id and h.customer_user_id = (select auth.uid()) ) )`

### POLICY0041

**`public.deposit_payments / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.deposit_payments as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0042

**`public.device_tokens / device_tokens_delete_own`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

`public.device_tokens for delete to authenticated using (user_id = (select auth.uid()))`

### POLICY0043

**`public.device_tokens / device_tokens_insert_own`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

`public.device_tokens for insert to authenticated with check ( user_id = (select auth.uid()) and role = case when (select public.is_staff()) then 'staff' else 'customer' end )`

### POLICY0044

**`public.device_tokens / device_tokens_select_own`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

`public.device_tokens for select to authenticated using (user_id = (select auth.uid()))`

### POLICY0045

**`public.device_tokens / device_tokens_update_own`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

`public.device_tokens for update to authenticated using (user_id = (select auth.uid())) with check ( user_id = (select auth.uid()) and role = case when (select public.is_staff()) then 'staff' else 'customer' end )`

### POLICY0046

**`public.device_tokens / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.device_tokens as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0047

**`public.dogs / customer_select_own_dogs`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "customer_select_own_dogs" ON dogs FOR SELECT TO authenticated USING (exists (select 1 from humans where humans.id = dogs.human_id and humans.customer_user_id = (select auth.uid())))`

### POLICY0048

**`public.dogs / mcp_oauth_require_grant_select`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.dogs as restrictive for select to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '' or public.mcp_oauth_grant_active('read'))`

### POLICY0049

**`public.dogs / staff_delete_dogs`** · `supabase/migrations/20260330095231_rls_policies.sql`

`dogs for delete to authenticated using ((select is_staff()))`

### POLICY0050

**`public.dogs / staff_insert_dogs`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

`public.dogs for insert to authenticated with check ((select public.is_staff()))`

### POLICY0051

**`public.dogs / staff_select_dogs`** · `supabase/migrations/20260330095231_rls_policies.sql`

`dogs for select to authenticated using ((select is_staff()))`

### POLICY0052

**`public.dogs / staff_update_dogs`** · `supabase/migrations/20260330095231_rls_policies.sql`

`dogs for update to authenticated using ((select is_staff())) with check ((select is_staff()))`

### POLICY0053

**`public.emergency_closure_events / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0054

**`public.emergency_closure_events / staff_select_emergency_closure_events`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`public.emergency_closure_events for select to authenticated using (public.is_staff())`

### POLICY0055

**`public.emergency_closure_reservations / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0056

**`public.emergency_closure_reservations / staff_select_emergency_closure_reservations`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`public.emergency_closure_reservations for select to authenticated using (public.is_staff())`

### POLICY0057

**`public.emergency_closure_visits / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0058

**`public.emergency_closure_visits / staff_select_emergency_closure_visits`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`public.emergency_closure_visits for select to authenticated using (public.is_staff())`

### POLICY0059

**`public.emergency_closures / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0060

**`public.emergency_closures / staff_select_emergency_closures`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

`public.emergency_closures for select to authenticated using (public.is_staff())`

### POLICY0061

**`public.groom_photos / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.groom_photos as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0062

**`public.groom_photos / staff_delete_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

`groom_photos for delete using ((select is_staff()))`. Subsequent changes · `supabase/migrations/20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles.sql alter policy staff_delete_groom_photos on public.groom_photos to authenticated`

### POLICY0063

**`public.groom_photos / staff_insert_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

`groom_photos for insert with check ((select is_staff()))`. Subsequent changes · `supabase/migrations/20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles.sql alter policy staff_insert_groom_photos on public.groom_photos to authenticated`

### POLICY0064

**`public.groom_photos / staff_select_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

`groom_photos for select using ((select is_staff()))`. Subsequent changes · `supabase/migrations/20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles.sql alter policy staff_select_groom_photos on public.groom_photos to authenticated`

### POLICY0065

**`public.groom_photos / staff_update_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

`groom_photos for update using ((select is_staff())) with check ((select is_staff()))`. Subsequent changes · `supabase/migrations/20260625120000_revoke_anon_trigger_grants_and_groom_photos_roles.sql alter policy staff_update_groom_photos on public.groom_photos to authenticated`

### POLICY0066

**`public.human_trusted_contacts / customer_select_own_trusted_contacts`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "customer_select_own_trusted_contacts" ON human_trusted_contacts FOR SELECT TO authenticated USING (exists (select 1 from humans where humans.id = human_trusted_contacts.human_id and humans.customer_user_id = (select auth.uid())))`

### POLICY0067

**`public.human_trusted_contacts / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.human_trusted_contacts as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0068

**`public.human_trusted_contacts / staff_all_trusted_contacts`** · `supabase/migrations/20260330095231_rls_policies.sql`

`human_trusted_contacts for all to authenticated using ((select is_staff())) with check ((select is_staff()))`

### POLICY0069

**`public.humans / customer_select_own_human`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "customer_select_own_human" ON humans FOR SELECT TO authenticated USING (customer_user_id = (select auth.uid()))`

### POLICY0070

**`public.humans / mcp_oauth_require_grant_select`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.humans as restrictive for select to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '' or public.mcp_oauth_grant_active('read'))`

### POLICY0071

**`public.humans / staff_delete_humans`** · `supabase/migrations/20260330095231_rls_policies.sql`

`humans for delete to authenticated using ((select is_staff()))`

### POLICY0072

**`public.humans / staff_insert_humans`** · `supabase/migrations/20260330095231_rls_policies.sql`

`humans for insert to authenticated with check ((select is_staff()))`

### POLICY0073

**`public.humans / staff_select_humans`** · `supabase/migrations/20260330095231_rls_policies.sql`

`humans for select to authenticated using ((select is_staff()))`

### POLICY0074

**`public.humans / staff_update_humans`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

`public.humans for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()))`

### POLICY0075

**`public.notification_dismissals / Staff can select notification dismissals`** · `supabase/migrations/20260624120000_notification_dismissals.sql`

`public.notification_dismissals for select to authenticated using (is_staff())`

### POLICY0076

**`public.notification_dismissals / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0077

**`public.notification_log / customer_select_own_notifications`** · `supabase/migrations/20260413140454_security_hardening.sql`

`CREATE POLICY "customer_select_own_notifications" ON notification_log FOR SELECT TO authenticated USING ( human_id IN ( SELECT id FROM humans WHERE customer_user_id = (SELECT auth.uid()) ) )`

### POLICY0078

**`public.notification_log / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0079

**`public.notification_log / staff_select_notification_log`** · `supabase/migrations/20260403160647_notification_log.sql`

`CREATE POLICY "staff_select_notification_log" ON notification_log FOR SELECT TO authenticated USING (is_staff())`

### POLICY0080

**`public.retention_marks / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0081

**`public.retention_marks / retention_marks_staff_all`** · `supabase/migrations/20260702182000_retention_marks.sql`

`public.retention_marks for all to authenticated using (is_staff()) with check (is_staff())`

### POLICY0082

**`public.salon_config / customer_select_salon_config`** · `supabase/migrations/20260401142945_phase2_booking.sql`

`salon_config for select to authenticated using (not is_staff())`

### POLICY0083

**`public.salon_config / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.salon_config as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0084

**`public.salon_config / owner_delete_salon_config`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "owner_delete_salon_config" ON salon_config FOR DELETE TO authenticated USING (exists (select 1 from staff_profiles where user_id = (select auth.uid()) and role = 'owner'))`

### POLICY0085

**`public.salon_config / owner_insert_salon_config`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "owner_insert_salon_config" ON salon_config FOR INSERT TO authenticated WITH CHECK (exists (select 1 from staff_profiles where user_id = (select auth.uid()) and role = 'owner'))`

### POLICY0086

**`public.salon_config / owner_update_salon_config`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "owner_update_salon_config" ON salon_config FOR UPDATE TO authenticated USING (exists (select 1 from staff_profiles where user_id = (select auth.uid()) and role = 'owner')) WITH CHECK (exists (select 1 from staff_profiles where user_id = (select auth.uid()) and role = 'owner'))`

### POLICY0087

**`public.salon_config / staff_select_salon_config`** · `supabase/migrations/20260330095231_rls_policies.sql`

`salon_config for select to authenticated using ((select is_staff()))`

### POLICY0088

**`public.salon_todos / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0089

**`public.salon_todos / staff_delete_salon_todos`** · `supabase/migrations/20260422073008_secure_salon_todos.sql`

`CREATE POLICY "staff_delete_salon_todos" ON salon_todos FOR DELETE TO authenticated USING ((SELECT is_staff()))`

### POLICY0090

**`public.salon_todos / staff_insert_salon_todos`** · `supabase/migrations/20260422073008_secure_salon_todos.sql`

`CREATE POLICY "staff_insert_salon_todos" ON salon_todos FOR INSERT TO authenticated WITH CHECK ((SELECT is_staff()))`

### POLICY0091

**`public.salon_todos / staff_select_salon_todos`** · `supabase/migrations/20260422073008_secure_salon_todos.sql`

`CREATE POLICY "staff_select_salon_todos" ON salon_todos FOR SELECT TO authenticated USING ((SELECT is_staff()))`

### POLICY0092

**`public.salon_todos / staff_update_salon_todos`** · `supabase/migrations/20260422073008_secure_salon_todos.sql`

`CREATE POLICY "staff_update_salon_todos" ON salon_todos FOR UPDATE TO authenticated USING ((SELECT is_staff())) WITH CHECK ((SELECT is_staff()))`

### POLICY0093

**`public.signup_dog_photos / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0094

**`public.signup_dog_photos / staff_read_signup_dog_photos`** · `supabase/migrations/20261206154954_cross_breed_signup.sql`

`public.signup_dog_photos for select to authenticated using ((select public.is_staff()))`

### POLICY0095

**`public.slack_alerts / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0096

**`public.slack_alerts / staff_select_slack_alerts`** · `supabase/migrations/20260915120000_slack_alerts_ledger.sql`

`public.slack_alerts for select to authenticated using (is_staff())`

### POLICY0097

**`public.square_terminal_checkouts / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0098

**`public.square_terminal_checkouts / staff_read_terminal_checkouts`** · `supabase/migrations/20261218120000_square_terminal_checkouts.sql`

`public.square_terminal_checkouts for select to authenticated using ((select public.is_staff()))`

### POLICY0099

**`public.staff_alert_prefs / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0100

**`public.staff_alert_prefs / staff_delete_own_alert_prefs`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_alert_prefs for delete to authenticated using (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0101

**`public.staff_alert_prefs / staff_insert_own_alert_prefs`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_alert_prefs for insert to authenticated with check (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0102

**`public.staff_alert_prefs / staff_select_own_alert_prefs`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_alert_prefs for select to authenticated using (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0103

**`public.staff_alert_prefs / staff_update_own_alert_prefs`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_alert_prefs for update to authenticated using (user_id = (select auth.uid()) and (select is_staff())) with check (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0104

**`public.staff_dog_care / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0105

**`public.staff_dog_care / staff_approve_care`** · `supabase/migrations/20261216220000_staff_dog_care.sql`

`public.staff_dog_care for insert to authenticated with check ( (select public.is_staff()) and exists ( select 1 from public.dogs d where d.id = staff_dog_care.dog_id and d.archived_at is null and (exists ( select 1 from public.whatsapp_messages m join public.whatsapp_conversations c on c.id = m.conversation_id where m.id = staff_dog_care.source_message_id and m.direction = 'inbound' and c.human_id = d.human_id ) or exists ( select 1 from public.app_messages m join public.app_conversations c on c.id = m.conversation_id where m.id = staff_dog_care.source_message_id and m.sender = 'customer' and c.human_id = d.human_id )) ) and (booking_id is null or exists ( select 1 from public.bookings b where b.id = staff_dog_care.booking_id and b.dog_id = staff_dog_care.dog_id and b.booking_date >= (now() at time zone 'Europe/London')::date and b.status in ('Booked', 'Reconfirmed', 'Arrived', 'Ready for collection') )) )`

### POLICY0106

**`public.staff_dog_care / staff_read_care`** · `supabase/migrations/20261216220000_staff_dog_care.sql`

`public.staff_dog_care for select to authenticated using ((select public.is_staff()))`

### POLICY0107

**`public.staff_dog_care / staff_remove_care`** · `supabase/migrations/20261216220000_staff_dog_care.sql`

`public.staff_dog_care for delete to authenticated using ((select public.is_staff()))`

### POLICY0108

**`public.staff_profiles / Owners can update any profile`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "Owners can update any profile" ON staff_profiles FOR UPDATE TO authenticated USING (exists (select 1 from staff_profiles sp where sp.user_id = (select auth.uid()) and sp.role = 'owner')) WITH CHECK (exists (select 1 from staff_profiles sp where sp.user_id = (select auth.uid()) and sp.role = 'owner'))`

### POLICY0109

**`public.staff_profiles / Staff can view all profiles`** · `supabase/migrations/20260413140454_security_hardening.sql`

`CREATE POLICY "Staff can view all profiles" ON staff_profiles FOR SELECT TO authenticated USING ((SELECT is_staff()))`

### POLICY0110

**`public.staff_profiles / Users can update own profile`** · `supabase/migrations/20260407212201_indexes_and_functions.sql`

`CREATE POLICY "Users can update own profile" ON staff_profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id AND role = (select sp.role from staff_profiles sp where sp.user_id = (select auth.uid())))`

### POLICY0111

**`public.staff_profiles / combined_update_staff_profiles`** · `supabase/migrations/20260422081058_performance_advisors.sql`

`staff_profiles for update to authenticated using ( ((select auth.uid()) = user_id) or is_owner() ) with check ( is_owner() or ( ((select auth.uid()) = user_id) and role = get_my_role() ) )`

### POLICY0112

**`public.staff_profiles / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0113

**`public.staff_push_subscriptions / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0114

**`public.staff_push_subscriptions / staff_delete_own_push_subscriptions`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_push_subscriptions for delete to authenticated using (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0115

**`public.staff_push_subscriptions / staff_insert_own_push_subscriptions`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_push_subscriptions for insert to authenticated with check (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0116

**`public.staff_push_subscriptions / staff_select_own_push_subscriptions`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_push_subscriptions for select to authenticated using (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0117

**`public.staff_push_subscriptions / staff_update_own_push_subscriptions`** · `supabase/migrations/20260625130000_staff_web_push.sql`

`public.staff_push_subscriptions for update to authenticated using (user_id = (select auth.uid()) and (select is_staff())) with check (user_id = (select auth.uid()) and (select is_staff()))`

### POLICY0118

**`public.waitlist_entries / combined_delete_waitlist_entries`** · `supabase/migrations/20260603150000_waitlist_combined_policies.sql`

`waitlist_entries for delete to authenticated using ( (select is_staff()) or exists ( select 1 from humans where humans.id = waitlist_entries.human_id and humans.customer_user_id = (select auth.uid()) ) )`

### POLICY0119

**`public.waitlist_entries / combined_insert_waitlist_entries`** · `supabase/migrations/20260603150000_waitlist_combined_policies.sql`

`waitlist_entries for insert to authenticated with check ( (select is_staff()) or exists ( select 1 from humans where humans.id = waitlist_entries.human_id and humans.customer_user_id = (select auth.uid()) ) )`

### POLICY0120

**`public.waitlist_entries / combined_select_waitlist_entries`** · `supabase/migrations/20260603150000_waitlist_combined_policies.sql`

`waitlist_entries for select to authenticated using ( (select is_staff()) or exists ( select 1 from humans where humans.id = waitlist_entries.human_id and humans.customer_user_id = (select auth.uid()) ) )`

### POLICY0121

**`public.waitlist_entries / mcp_oauth_block_unrelated`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

`public.waitlist_entries as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '') with check (coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '')`

### POLICY0122

**`public.waitlist_entries / waitlist_edit_preference`** · `supabase/migrations/20261216100000_customer_waitlist.sql`

`public.waitlist_entries for update to authenticated using (offered_until is null and exists (select from public.humans h where h.id = waitlist_entries.human_id and h.customer_user_id = (select auth.uid())))`

### POLICY0123

**`public.whatsapp_ai_action_audit / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0124

**`public.whatsapp_ai_action_audit / staff_select_ai_action_audit`** · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`

`whatsapp_ai_action_audit for select to authenticated using ((select is_staff()))`

### POLICY0125

**`public.whatsapp_booking_actions / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0126

**`public.whatsapp_booking_actions / staff_select_whatsapp_booking_actions`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_booking_actions for select to authenticated using (is_staff())`

### POLICY0127

**`public.whatsapp_booking_actions / staff_update_whatsapp_booking_actions`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_booking_actions for update to authenticated using (is_staff()) with check (is_staff())`

### POLICY0128

**`public.whatsapp_conversations / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0129

**`public.whatsapp_conversations / staff_select_whatsapp_conversations`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_conversations for select to authenticated using (is_staff())`

### POLICY0130

**`public.whatsapp_conversations / staff_update_whatsapp_conversations`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_conversations for update to authenticated using (is_staff()) with check (is_staff())`

### POLICY0131

**`public.whatsapp_drafts / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0132

**`public.whatsapp_drafts / staff_select_whatsapp_drafts`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_drafts for select to authenticated using (is_staff())`

### POLICY0133

**`public.whatsapp_drafts / staff_update_whatsapp_drafts`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_drafts for update to authenticated using (is_staff()) with check (is_staff())`

### POLICY0134

**`public.whatsapp_events / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0135

**`public.whatsapp_events / staff_select_whatsapp_events`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_events for select to authenticated using (is_staff())`

### POLICY0136

**`public.whatsapp_flow_sessions / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0137

**`public.whatsapp_flow_sessions / staff read flow sessions`** · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql`

`whatsapp_flow_sessions for select to authenticated using (public.is_staff())`

### POLICY0138

**`public.whatsapp_manage_sessions / whatsapp_manage_sessions_service_role_only`** · `supabase/migrations/20260710130000_security_advisor_hardening.sql`

`public.whatsapp_manage_sessions as restrictive for all to anon, authenticated using (false) with check (false)`

### POLICY0139

**`public.whatsapp_messages / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0140

**`public.whatsapp_messages / staff_select_whatsapp_messages`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_messages for select to authenticated using (is_staff())`

### POLICY0141

**`public.whatsapp_opt_out_reenables / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0142

**`public.whatsapp_opt_out_reenables / staff_read_whatsapp_opt_out_reenables`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

`public.whatsapp_opt_out_reenables for select to authenticated using (public.is_staff())`

### POLICY0143

**`public.whatsapp_templates / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0144

**`public.whatsapp_templates / owner_update_whatsapp_templates`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_templates for update to authenticated using ( exists ( select 1 from staff_profiles where user_id = (select auth.uid()) and role = 'owner' ) ) with check ( exists ( select 1 from staff_profiles where user_id = (select auth.uid()) and role = 'owner' ) )`

### POLICY0145

**`public.whatsapp_templates / staff_select_whatsapp_templates`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

`whatsapp_templates for select to authenticated using (is_staff())`

### POLICY0146

**`storage.objects / customer_delete_dog_photos`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

`storage.objects for delete to authenticated using (bucket_id = 'dog-photos' and public.customer_owns_dog_photo_path(name))`

### POLICY0147

**`storage.objects / customer_read_dog_photos`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

`storage.objects for select to authenticated using (bucket_id = 'dog-photos' and public.customer_owns_dog_photo_path(name))`

### POLICY0148

**`storage.objects / customer_upload_dog_photos`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

`storage.objects for insert to authenticated with check (bucket_id = 'dog-photos' and public.customer_owns_dog_photo_path(name))`

### POLICY0149

**`storage.objects / mcp_oauth_block_unrelated`** · `supabase/migrations/20261223160000_mcp_oauth_default_deny.sql`

`inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required`

### POLICY0150

**`storage.objects / staff_delete_dog_photos`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

`storage.objects for delete to authenticated using (bucket_id = 'dog-photos' and (select public.is_staff()))`

### POLICY0151

**`storage.objects / staff_delete_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

`storage.objects for delete using (bucket_id = 'groom-photos' and (select is_staff()))`

### POLICY0152

**`storage.objects / staff_read_dog_photos`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

`storage.objects for select to authenticated using (bucket_id = 'dog-photos' and (select public.is_staff()))`

### POLICY0153

**`storage.objects / staff_read_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

`storage.objects for select using (bucket_id = 'groom-photos' and (select is_staff()))`

### POLICY0154

**`storage.objects / staff_read_whatsapp_media`** · `supabase/migrations/20260711120000_whatsapp_inbound_media.sql`

`storage.objects for select using (bucket_id = 'whatsapp-media' and (select is_staff()))`

### POLICY0155

**`storage.objects / staff_upload_dog_photos`** · `supabase/migrations/20261121120000_staff_upload_dog_photos.sql`

`storage.objects for insert to authenticated with check ( bucket_id = 'dog-photos' and (select public.is_staff()) and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg&#124;webp)$' )`

### POLICY0156

**`storage.objects / staff_upload_groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

`storage.objects for insert with check (bucket_id = 'groom-photos' and (select is_staff()))`
