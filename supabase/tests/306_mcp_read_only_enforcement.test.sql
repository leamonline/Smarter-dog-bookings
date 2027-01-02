-- Read-only MCP enforcement (#1644 / #1663).
--
-- Verifies:
--   1. Website sessions cannot grant 'write', NULL or '' via
--      public.mcp_record_customer_consent(), while 'read' (explicit or default)
--      remains allowed.
--   2. A legacy pre-existing 'write' grant row still fails closed with
--      42501 / oauth_write_disabled on mcp_prepare_booking_action and
--      mcp_confirm_booking_action, and mcp_guard_api_request() rejects both
--      RPC paths with 42501 / oauth_endpoint_denied.
--   3. Read-only Data API paths remain allowed while write RPCs (including
--      booking mutations, profile edits, credit refund, trusted contacts and
--      app messages) are denied by mcp_guard_api_request().
--   4. Rejected direct write RPC calls leave business tables (bookings,
--      humans, dogs, customer_trusted_contacts, app_messages) unchanged.
--   5. Two synthetic customers (A & B) with two OAuth clients (C1 & C2)
--      enforce strict cross-account and cross-client isolation on reads and
--      revocations; revoking A+C1 stops A+C1 immediately while leaving A+C2
--      and B+C1 active.
--   6. Direct non-OAuth website and staff sessions remain completely unaffected.

begin;
create extension if not exists pgtap with schema extensions;
select plan(56);

\ir fixtures/ensure_local_vault_secrets.psql

-- Synthetic fixtures only.
set local session_replication_role = replica;

insert into auth.users (id) values
  ('16440000-0000-4000-8000-000000000001'), -- Customer A
  ('16440000-0000-4000-8000-000000000002'), -- Customer B
  ('16440000-0000-4000-8000-000000000003'); -- Staff user S

insert into public.staff_profiles (user_id, role, display_name) values
  ('16440000-0000-4000-8000-000000000003', 'owner', 'Synthetic Owner');

insert into public.humans (
  id, name, surname, address, customer_user_id, source,
  approved_at, policies_accepted_at, policies_version
) values
  (
    '16440000-0000-4000-8000-000000000011',
    'Alice', 'Synthetic', '1 Test Lane',
    '16440000-0000-4000-8000-000000000001',
    'existing', now(), now(), '2099-mcp-ro-test'
  ),
  (
    '16440000-0000-4000-8000-000000000012',
    'Bob', 'Synthetic', '2 Test Lane',
    '16440000-0000-4000-8000-000000000002',
    'existing', now(), now(), '2099-mcp-ro-test'
  );

insert into public.dogs (id, name, breed, human_id, size, is_pregnant) values
  ('16440000-0000-4000-8000-000000000101', 'Bella', 'Poodle', '16440000-0000-4000-8000-000000000011', 'small', false),
  ('16440000-0000-4000-8000-000000000102', 'Milo', 'Terrier', '16440000-0000-4000-8000-000000000011', 'medium', false),
  ('16440000-0000-4000-8000-000000000103', 'Otto', 'Golden Retriever', '16440000-0000-4000-8000-000000000012', 'large', false);

insert into public.bookings (
  id, dog_id, booking_date, slot, status, service, size, payment
) values (
  '16440000-0000-4000-8000-000000000301',
  '16440000-0000-4000-8000-000000000101',
  date '2099-06-01',
  '09:00',
  'Booked',
  'full-groom',
  'small',
  'Due at Pick-up'
);

insert into public.day_settings (setting_date, is_open) values
  (date '2099-06-01', true),
  (date '2099-06-08', true)
on conflict (setting_date) do update set is_open = true;

-- Seed a legacy pre-existing 'write' grant and unconsumed pending confirmation
-- directly as postgres to prove defence-in-depth fails closed even if such rows exist.
insert into smarter_dog_private.mcp_customer_grants (
  id, user_id, human_id, client_id, permission_level, granted_at, expires_at, revoked_at
) values (
  '16440000-0000-4000-8000-000000000401',
  '16440000-0000-4000-8000-000000000001',
  '16440000-0000-4000-8000-000000000011',
  'legacy-write-client',
  'write',
  now(),
  now() + interval '1 day',
  null
);

insert into smarter_dog_private.mcp_pending_confirmations (
  id, user_id, human_id, client_id, grant_id, action,
  idempotency_key, payload_hash, summary, request_payload, expires_at, consumed_at
) values (
  '16440000-0000-4000-8000-000000000501',
  '16440000-0000-4000-8000-000000000001',
  '16440000-0000-4000-8000-000000000011',
  'legacy-write-client',
  '16440000-0000-4000-8000-000000000401',
  'create',
  'legacy-idem-1',
  repeat('a', 64),
  '{}'::jsonb,
  '{"p_booking_date":"2099-06-08","p_bookings":[{"dog_id":"16440000-0000-4000-8000-000000000101","slot":"10:00","service":"full-groom"}]}'::jsonb,
  now() + interval '1 hour',
  null
);

set local session_replication_role = origin;

delete from public.salon_config;
insert into public.salon_config (id, enforce_server_capacity, daily_dog_cap, settings, pricing) values (
  '16440000-0000-4000-8000-0000000000c0',
  true,
  14,
  '{"minCancellationHours":24,"depositBank":{"account":"SYNTHETIC"}}'::jsonb,
  '{"full-groom":{"small":4200,"medium":4600,"large":6000}}'::jsonb
);

-- ── 1. Website session cannot grant 'write', NULL or '' ──────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated"}';

select throws_ok(
  $$ select * from public.mcp_record_customer_consent('client-c1', 'write', 3600) $$,
  '42501',
  'oauth_write_disabled',
  'website session cannot grant write permission'
);
select throws_ok(
  $$ select * from public.mcp_record_customer_consent('client-c1', null, 3600) $$,
  '42501',
  'oauth_write_disabled',
  'website session cannot grant NULL permission'
);
select throws_ok(
  $$ select * from public.mcp_record_customer_consent('client-c1', '', 3600) $$,
  '42501',
  'oauth_write_disabled',
  'website session cannot grant empty permission'
);

select is(
  (select permission_level from public.mcp_record_customer_consent('client-c1')),
  'read',
  'website session default permission grants read for Customer A client-c1'
);
select is(
  (select permission_level from public.mcp_record_customer_consent('client-c2', 'read', 3600)),
  'read',
  'website session grants read for Customer A client-c2'
);

set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated"}';
select is(
  (select permission_level from public.mcp_record_customer_consent('client-c1', 'read', 3600)),
  'read',
  'website session grants read for Customer B client-c1'
);

-- ── 2. Legacy pre-existing 'write' grant still fails closed ──────────
set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"legacy-write-client"}';

select throws_ok(
  $$ select * from public.mcp_prepare_booking_action('create', 'legacy-prepare', repeat('b', 64), '{}'::jsonb, '{}'::jsonb) $$,
  '42501',
  'oauth_write_disabled',
  'legacy write grant fails closed on mcp_prepare_booking_action'
);
select throws_ok(
  $$ select public.mcp_confirm_booking_action('16440000-0000-4000-8000-000000000501'::uuid, repeat('a', 64)) $$,
  '42501',
  'oauth_write_disabled',
  'legacy write grant fails closed on mcp_confirm_booking_action'
);

set local request.method = 'POST';
set local request.path = '/rpc/mcp_prepare_booking_action';
select throws_ok(
  'select public.mcp_guard_api_request()',
  '42501',
  'oauth_endpoint_denied',
  'mcp_guard_api_request rejects /rpc/mcp_prepare_booking_action for legacy write grant'
);
set local request.path = '/rpc/mcp_confirm_booking_action';
select throws_ok(
  'select public.mcp_guard_api_request()',
  '42501',
  'oauth_endpoint_denied',
  'mcp_guard_api_request rejects /rpc/mcp_confirm_booking_action for legacy write grant'
);

-- ── 3. Data API guard allowlist vs denied write RPCs ─────────────────
set local request.path = '/rpc/mcp_get_customer_context';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth allows /rpc/mcp_get_customer_context');
set local request.path = '/rpc/mcp_revoke_customer_grant';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth allows /rpc/mcp_revoke_customer_grant');
set local request.path = '/rpc/mcp_oauth_grant_active';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth allows /rpc/mcp_oauth_grant_active');
set local request.method = 'GET';
set local request.path = '/customer_bookings';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth allows GET /customer_bookings');
set local request.method = 'HEAD';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth allows HEAD /customer_bookings');
set local request.method = 'POST';
set local request.path = '/rpc/get_open_days';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth allows /rpc/get_open_days');

set local request.path = '/rpc/request_customer_credit_refund';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth denies /rpc/request_customer_credit_refund');
set local request.path = '/rpc/save_customer_trusted_contact';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth denies /rpc/save_customer_trusted_contact');
set local request.path = '/rpc/send_app_message';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth denies /rpc/send_app_message');
set local request.path = '/rpc/update_customer_contact_details';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth denies /rpc/update_customer_contact_details');
set local request.path = '/rpc/create_customer_booking_group';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth denies /rpc/create_customer_booking_group');
set local request.path = '/rpc/reschedule_customer_booking';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth denies /rpc/reschedule_customer_booking');
set local request.path = '/rpc/cancel_customer_booking';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth denies /rpc/cancel_customer_booking');

-- ── 4. Direct write RPCs fail closed and leave business tables intact ─
select throws_ok(
  $$ select * from public.create_customer_booking_group('[{"dog_id":"16440000-0000-4000-8000-000000000101","slot":"10:00","service":"full-groom"}]'::jsonb, date '2099-06-08') $$,
  '42501',
  'oauth_direct_write_denied',
  'direct create_customer_booking_group blocked even with legacy write grant'
);
select throws_ok(
  $$ select * from public.reschedule_customer_booking('16440000-0000-4000-8000-000000000301'::uuid, '[{"dog_id":"16440000-0000-4000-8000-000000000101","slot":"11:00","service":"full-groom"}]'::jsonb, date '2099-06-08', 'Move booking') $$,
  '42501',
  'oauth_direct_write_denied',
  'direct reschedule_customer_booking blocked even with legacy write grant'
);
select throws_ok(
  $$ select * from public.cancel_customer_booking('16440000-0000-4000-8000-000000000301'::uuid, 'Cancel attempt') $$,
  '42501',
  'oauth_direct_write_denied',
  'direct cancel_customer_booking blocked even with legacy write grant'
);
select throws_ok(
  $$ select public.update_customer_contact_details('Evil', 'Name', 'Nowhere', null, null, false, null, null, null) $$,
  '42501',
  'oauth_direct_write_denied',
  'direct update_customer_contact_details blocked'
);
select throws_ok(
  $$ select * from public.save_customer_trusted_contact(null, 'Eve', 'Blocked', '07700900112', 'Friend') $$,
  '42501',
  'oauth_direct_write_denied',
  'direct save_customer_trusted_contact blocked'
);
select throws_ok(
  $$ select * from public.send_app_message('Blocked message') $$,
  '42501',
  'oauth_direct_write_denied',
  'direct send_app_message blocked'
);

reset role;
select is(
  (select count(*) from public.bookings),
  1::bigint,
  'bookings row count unchanged after rejected writes'
);
select is(
  (select status || '|' || booking_date::text || '|' || slot
     from public.bookings
    where id = '16440000-0000-4000-8000-000000000301'),
  'Booked|2099-06-01|09:00',
  'seeded booking row completely unchanged after rejected writes'
);
select is(
  (select name || '|' || surname || '|' || address
     from public.humans
    where id = '16440000-0000-4000-8000-000000000011'),
  'Alice|Synthetic|1 Test Lane',
  'Alice human row completely unchanged after rejected profile edit'
);
select is(
  (select count(*) from public.dogs),
  3::bigint,
  'dogs row count unchanged after rejected writes'
);
select is(
  (select count(*) from public.customer_trusted_contacts),
  0::bigint,
  'customer_trusted_contacts unchanged after rejected write'
);
select is(
  (select count(*) from public.app_messages),
  0::bigint,
  'app_messages unchanged after rejected write'
);

-- ── 5. Cross-account and cross-client isolation (A, B, C1, C2) ───────
set local role authenticated;
set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"client-c1"}';
select is((select count(*) from public.customer_profile), 1::bigint, 'A+C1 sees only Alice profile');
select is((select count(*) from public.customer_dogs), 2::bigint, 'A+C1 sees only Alice 2 dogs');
select is((select count(*) from public.customer_bookings), 1::bigint, 'A+C1 sees only Alice 1 booking');

set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated","client_id":"client-c1"}';
select is((select count(*) from public.customer_profile), 1::bigint, 'B+C1 sees only Bob profile');
select is((select count(*) from public.customer_dogs), 1::bigint, 'B+C1 sees only Bob 1 dog');
select is((select count(*) from public.customer_bookings), 0::bigint, 'B+C1 sees 0 bookings (no access to Alice booking)');

set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"client-c1"}';
select throws_ok(
  $$ select public.mcp_revoke_customer_grant('client-c2') $$,
  '42501',
  'oauth_client_mismatch',
  'A+C1 cannot revoke A+C2'
);
select is(
  public.mcp_revoke_customer_grant('client-c1'),
  1,
  'A+C1 revokes its own grant'
);
select is((select count(*) from public.customer_dogs), 0::bigint, 'revoked A+C1 sees 0 dogs immediately');
select is((select count(*) from public.customer_bookings), 0::bigint, 'revoked A+C1 sees 0 bookings immediately');
select throws_ok(
  $$ select public.mcp_get_customer_context() $$,
  '42501',
  'mcp_grant_inactive',
  'revoked A+C1 rejected by mcp_get_customer_context'
);

set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"client-c2"}';
select is((select count(*) from public.customer_dogs), 2::bigint, 'revoking A+C1 leaves A+C2 active (2 dogs visible)');
select is((select count(*) from public.customer_bookings), 1::bigint, 'revoking A+C1 leaves A+C2 active (1 booking visible)');

set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated","client_id":"client-c1"}';
select is((select count(*) from public.customer_dogs), 1::bigint, 'revoking A+C1 leaves B+C1 active (1 dog visible)');

-- ── 6. Direct non-OAuth website and staff sessions stay unaffected ───
set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated"}';
select is((select count(*) from public.customer_dogs), 2::bigint, 'direct Customer A session still sees 2 dogs');
select is((select count(*) from public.customer_bookings), 1::bigint, 'direct Customer A session still sees 1 booking');
select is((select count(*) from public.salon_config), 1::bigint, 'direct Customer A session still reads salon_config');
set local request.method = 'POST';
set local request.path = '/rpc/save_customer_trusted_contact';
select lives_ok('select public.mcp_guard_api_request()', 'direct Customer A session passes API guard on write path');

set local request.jwt.claims = '{"sub":"16440000-0000-4000-8000-000000000003","role":"authenticated","aud":"authenticated"}';
select ok(public.is_staff(), 'direct staff session retains is_staff() = true');
select is((select count(*) from public.humans), 2::bigint, 'direct staff session sees both Alice and Bob');
set local request.path = '/rpc/mcp_confirm_booking_action';
select lives_ok('select public.mcp_guard_api_request()', 'direct staff session unaffected by OAuth API guard');

select * from finish();
rollback;
