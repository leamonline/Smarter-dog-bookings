-- ADR 019 (#1588) & Read-only MCP enforcement (#1644/#1663):
-- OAuth 2.1 client_id isolation, restrictive RLS, direct-write trigger guards,
-- unconditional read-only enforcement (consent 'write' and prepare/confirm
-- RPCs disabled), cross-customer isolation, and immediate revocation.

begin;
create extension if not exists pgtap with schema extensions;
select plan(41);

\ir fixtures/ensure_local_vault_secrets.psql

-- Synthetic fixtures only. Dates are far-future Mondays/Tuesdays in 2099
-- (except the prior no-show row on London yesterday).
set local session_replication_role = replica;

insert into auth.users (id) values
  ('15880000-0000-4000-8000-000000000001'), -- Customer A (3 dogs)
  ('15880000-0000-4000-8000-000000000002'), -- Customer B (1 dog)
  ('15880000-0000-4000-8000-000000000003'); -- Staff user S

insert into public.staff_profiles (user_id, role, display_name) values
  ('15880000-0000-4000-8000-000000000003', 'owner', 'Synthetic Staff');

insert into public.humans (
  id, name, surname, address, customer_user_id, source,
  approved_at, policies_accepted_at, policies_version
) values
  (
    '15880000-0000-4000-8000-000000000011',
    'Alice', 'Synthetic', '1 Test Lane',
    '15880000-0000-4000-8000-000000000001',
    'existing', now(), now(), '2099-mcp-test'
  ),
  (
    '15880000-0000-4000-8000-000000000012',
    'Bob', 'Synthetic', '2 Test Lane',
    '15880000-0000-4000-8000-000000000002',
    'existing', now(), now(), '2099-mcp-test'
  );

insert into public.dogs (id, name, breed, human_id, size, is_pregnant) values
  ('15880000-0000-4000-8000-000000000101', 'Bella', 'Poodle', '15880000-0000-4000-8000-000000000011', 'small', false),
  ('15880000-0000-4000-8000-000000000102', 'Milo', 'Terrier', '15880000-0000-4000-8000-000000000011', 'medium', false),
  ('15880000-0000-4000-8000-000000000103', 'Otto', 'Golden Retriever', '15880000-0000-4000-8000-000000000012', 'large', false),
  ('15880000-0000-4000-8000-000000000104', 'PregnantPup', 'Spaniel', '15880000-0000-4000-8000-000000000011', 'small', true);

insert into public.customer_trusted_contacts (id, owner_human_id, name, surname, phone, relationship) values
  ('15880000-0000-4000-8000-000000000201', '15880000-0000-4000-8000-000000000011', 'Carol', 'Friend', '07700900111', 'Friend');

insert into public.waitlist_entries (id, human_id, target_date, requested_services, preference) values
  ('15880000-0000-4000-8000-000000000202', '15880000-0000-4000-8000-000000000011', date '2099-06-01', '{"15880000-0000-4000-8000-000000000101":"full-groom"}'::jsonb, 'Any time');

-- Seed one existing booking row for Alice so Bob's cross-customer read check
-- verifies zero visibility into Alice's bookings.
insert into public.bookings (
  id, dog_id, booking_date, slot, status, service, size, cancellation_cause
) values (
  '15880000-0000-4000-8000-000000000301',
  '15880000-0000-4000-8000-000000000101',
  (now() at time zone 'Europe/London')::date - 1,
  '09:00',
  'No-show',
  'full-groom',
  'small',
  'customer'
);

insert into public.day_settings (setting_date, is_open) values
  (date '2099-06-01', true),
  (date '2099-06-02', true),
  (date '2099-06-08', true),
  ((now() at time zone 'Europe/London')::date, true)
on conflict (setting_date) do update set is_open = true;

set local session_replication_role = origin;

update smarter_dog_private.policy_milestones
   set effective_at = (now() at time zone 'Europe/London') - interval '14 days'
 where key = 'same_day_no_show_v1';

delete from public.salon_config;
insert into public.salon_config (id, enforce_server_capacity, daily_dog_cap, settings, pricing) values (
  '15880000-0000-4000-8000-0000000000c0',
  true,
  14,
  '{"minCancellationHours":24,"depositBank":{"account":"SYNTHETIC"}}'::jsonb,
  '{"full-groom":{"small":4200,"medium":4600,"large":6000}}'::jsonb
);

-- ── 1. Privilege checks ──────────────────────────────────────────────
select ok(
  not has_function_privilege('anon', 'public.mcp_record_customer_consent(text,text,integer)', 'execute'),
  'anon cannot execute mcp_record_customer_consent'
);
select ok(
  not has_function_privilege('anon', 'public.mcp_confirm_booking_action(uuid,text)', 'execute'),
  'anon cannot execute mcp_confirm_booking_action'
);
select ok(
  has_function_privilege('authenticated', 'public.mcp_get_customer_context()', 'execute'),
  'authenticated can execute mcp_get_customer_context'
);

-- ── 2. Ordinary website & staff sessions keep working ────────────────
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000003","role":"authenticated","aud":"authenticated"}';
set local role authenticated;
select ok(public.is_staff(), 'direct staff session retains is_staff() = true');

-- Staff OAuth session is locked out of staff privileges and consent.
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000003","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select ok(not public.is_staff(), 'staff OAuth token has is_staff() = false');
select is((select count(*) from public.humans), 0::bigint, 'staff OAuth token sees zero humans');
select throws_ok(
  $$ select public.mcp_get_customer_context() $$,
  '42501',
  'staff_oauth_forbidden',
  'staff OAuth token rejected from mcp_get_customer_context'
);

-- Direct staff session cannot record customer consent either.
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000003","role":"authenticated","aud":"authenticated"}';
select throws_ok(
  $$ select * from public.mcp_record_customer_consent('chatgpt-staging-client', 'read', 3600) $$,
  '42501',
  'staff_oauth_forbidden',
  'staff session cannot create customer MCP consent'
);

-- Direct Customer A website session retains normal reads (incl. salon_config).
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated"}';
select is((select count(*) from public.customer_dogs), 3::bigint, 'website Customer A sees all 3 of their own dogs');
select is((select count(*) from public.salon_config), 1::bigint, 'website Customer A retains existing salon_config read');
select is(
  (public.mcp_get_customer_context() ->> 'approved')::boolean,
  true,
  'direct customer session succeeds in mcp_get_customer_context without OAuth client_id'
);
select is(
  public.mcp_get_customer_context() ->> 'permission_level',
  null,
  'direct customer session returns null permission_level in mcp_get_customer_context'
);

-- ── 3. Ungranted OAuth token sees nothing ────────────────────────────
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select is((select count(*) from public.customer_profile), 0::bigint, 'ungranted OAuth token sees 0 humans');
select is((select count(*) from public.customer_dogs), 0::bigint, 'ungranted OAuth token sees 0 dogs');
select is((select count(*) from public.customer_bookings), 0::bigint, 'ungranted OAuth token sees 0 bookings');
select is((select count(*) from public.salon_config), 0::bigint, 'ungranted OAuth token blocked from salon_config');
select throws_ok(
  $$ select * from public.mcp_record_customer_consent('chatgpt-staging-client', 'write', 3600) $$,
  '42501',
  'oauth_cannot_record_consent',
  'OAuth token cannot self-grant or escalate consent'
);
select throws_ok(
  $$ select public.mcp_get_customer_context() $$,
  '42501',
  'mcp_grant_inactive',
  'ungranted OAuth token refused by mcp_get_customer_context'
);

-- ── 4. Direct website session grants READ-ONLY consent ───────────────
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated"}';
select is(
  (select permission_level from public.mcp_record_customer_consent('chatgpt-staging-client', 'read', 3600)),
  'read',
  'website session records read-only MCP consent'
);

set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select is((select count(*) from public.customer_profile), 1::bigint, 'read-granted OAuth A sees only own human row');
select is((select count(*) from public.customer_dogs), 3::bigint, 'read-granted OAuth A sees only own 3 dogs (0 from B)');
select is((select count(*) from public.salon_config), 0::bigint, 'read-granted OAuth A still blocked from salon_config');
select is((select count(*) from public.customer_trusted_contacts), 0::bigint, 'read-granted OAuth A blocked from trusted contacts');
select is((select count(*) from public.waitlist_entries), 0::bigint, 'read-granted OAuth A blocked from waitlist_entries');
select is(
  (public.mcp_get_customer_context() ? 'depositBank'),
  false,
  'mcp_get_customer_context never exposes depositBank or raw settings'
);
select throws_ok(
  $$ select * from public.create_customer_booking_group('[{"dog_id":"15880000-0000-4000-8000-000000000101","slot":"09:00","service":"full-groom"}]'::jsonb, date '2099-06-01') $$,
  '42501',
  'oauth_direct_write_denied',
  'read-only OAuth token cannot call create_customer_booking_group directly'
);
select throws_ok(
  $$ select * from public.mcp_prepare_booking_action('create', 'read-attempt-1', repeat('a', 64), '{}'::jsonb, '{}'::jsonb) $$,
  '42501',
  'oauth_write_disabled',
  'read-only OAuth token cannot prepare booking actions (write disabled)'
);

-- ── 5. Write consent upgrade and prepare/confirm RPCs are disabled ───
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated"}';
select throws_ok(
  $$ select * from public.mcp_record_customer_consent('chatgpt-staging-client', 'write', 3600) $$,
  '42501',
  'oauth_write_disabled',
  'website session cannot upgrade MCP consent to write'
);

set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select is(
  public.mcp_get_customer_context() ->> 'permission_level',
  'read',
  'grant remains read-only after rejected write upgrade'
);
select throws_ok(
  $$ select public.update_customer_contact_details('Evil', 'Name', 'Nowhere', null, null, false, null, null, null) $$,
  '42501',
  'oauth_direct_write_denied',
  'read-granted OAuth token blocked from update_customer_contact_details'
);
select throws_ok(
  $$ select public.mcp_confirm_booking_action('15880000-0000-4000-8000-000000000999'::uuid, repeat('b', 64)) $$,
  '42501',
  'oauth_write_disabled',
  'mcp_confirm_booking_action fails closed with oauth_write_disabled'
);

-- Cross-customer isolation on read-only grants.
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated"}';
select ok(
  (select grant_id is not null from public.mcp_record_customer_consent('chatgpt-staging-client', 'read', 3600)),
  'Bob grants read-only consent'
);
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select is((select count(*) from public.customer_profile), 1::bigint, 'read-granted OAuth B sees only own human row');
select is((select count(*) from public.customer_dogs), 1::bigint, 'read-granted OAuth B sees only own 1 dog (0 from Alice)');
select is((select count(*) from public.customer_bookings), 0::bigint, 'read-granted OAuth B sees 0 bookings (cannot read Alice booking)');

-- Verify zero booking mutations occurred.
reset role;
select is(
  (select count(*) from public.bookings where booking_date in (date '2099-06-01', date '2099-06-02', date '2099-06-08')),
  0::bigint,
  'no bookings created on 2099-06-01, 2099-06-02 or 2099-06-08'
);
select is(
  (select count(*) from public.bookings),
  1::bigint,
  'total bookings count unchanged (only seeded row exists)'
);

-- ── 6. Immediate revocation stops reads without affecting Bob ────────
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
set local role authenticated;

select is(
  public.mcp_revoke_customer_grant('chatgpt-staging-client'),
  1,
  'mcp_revoke_customer_grant revokes Alice active grant'
);
select is((select count(*) from public.customer_dogs), 0::bigint, 'revoked OAuth token sees 0 dogs immediately');
select throws_ok(
  $$ select public.mcp_get_customer_context() $$,
  '42501',
  'mcp_grant_inactive',
  'revoked OAuth token refused by mcp_get_customer_context'
);

set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select is((select count(*) from public.customer_dogs), 1::bigint, 'revoking Alice leaves Bob read grant active');

select * from finish();
rollback;
