-- ADR 019 (#1588): OAuth 2.1 client_id isolation, restrictive RLS,
-- direct-write trigger guards, two-step confirmation replay/rollback,
-- ADR 015 same-day no-show classification, and immediate revocation.

begin;
create extension if not exists pgtap with schema extensions;
select plan(49);

\ir fixtures/ensure_local_vault_secrets.psql

-- Synthetic fixtures only. Dates are far-future Mondays/Tuesdays in 2099
-- (except the London-today same-day no-show check at 23:59).
set local session_replication_role = replica;

insert into auth.users (id) values
  ('15880000-0000-4000-8000-000000000001'), -- Customer A (2 dogs)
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

-- Seed one prior unwaived no-show inside the last 12 months for Alice so a
-- same-day cancellation triggers the 2nd no-show deposit rule (ADR 015).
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
  'oauth_write_grant_required',
  'read-only OAuth token cannot prepare booking actions'
);

-- ── 5. Website upgrades to WRITE consent; direct RPC writes stay blocked ─
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated"}';
select is(
  (select permission_level from public.mcp_record_customer_consent('chatgpt-staging-client', 'write', 3600)),
  'write',
  'website session upgrades MCP consent to write'
);

set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select throws_ok(
  $$ select * from public.create_customer_booking_group('[{"dog_id":"15880000-0000-4000-8000-000000000101","slot":"09:00","service":"full-groom"}]'::jsonb, date '2099-06-01') $$,
  '42501',
  'oauth_direct_write_denied',
  'write-granted OAuth token still blocked from direct create_customer_booking_group'
);
select throws_ok(
  $$ select public.update_customer_contact_details('Evil', 'Name', 'Nowhere', null, null, false, null, null, null) $$,
  '42501',
  'oauth_direct_write_denied',
  'write-granted OAuth token blocked from update_customer_contact_details'
);

-- Prepare and confirm an atomic 2-dog booking group.
select confirmation_id as create_conf_id
  from public.mcp_prepare_booking_action(
    'create',
    'idem-create-2dog',
    repeat('b', 64),
    '{"dogs":["Bella","Milo"],"date":"2099-06-01"}'::jsonb,
    '{"p_booking_date":"2099-06-01","p_bookings":[{"dog_id":"15880000-0000-4000-8000-000000000101","slot":"09:00","service":"full-groom"},{"dog_id":"15880000-0000-4000-8000-000000000102","slot":"09:00","service":"full-groom"}]}'::jsonb
  ) \gset

select throws_ok(
  format($$ select public.mcp_confirm_booking_action(%L::uuid, repeat('c', 64)) $$, :'create_conf_id'),
  'P0001',
  'confirmation_payload_mismatch',
  'tampered payload hash is rejected'
);

select is(
  (select jsonb_array_length(public.mcp_confirm_booking_action(:'create_conf_id'::uuid, repeat('b', 64)) -> 'booking_ids')),
  2,
  'confirmed 2-dog booking returns 2 booking IDs'
);
select is(
  (select count(*) from public.customer_bookings where booking_date = date '2099-06-01' and status = 'Booked' and payment = 'Due at Pick-up' and group_id is not null),
  2::bigint,
  'actual 2-row group persisted in public.bookings with shared group_id and Due at Pick-up'
);
select is(
  (public.mcp_confirm_booking_action(:'create_conf_id'::uuid, repeat('b', 64)) ->> 'replayed')::boolean,
  true,
  'duplicate confirmation replays stored receipt without creating extra rows'
);
select is(
  (select count(*) from public.customer_bookings where booking_date = date '2099-06-01' and status = 'Booked'),
  2::bigint,
  'duplicate confirmation leaves exactly 2 rows in bookings'
);

-- Cross-customer isolation: Customer B tries confirming Alice's ID.
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated"}';
select ok(
  (select grant_id is not null from public.mcp_record_customer_consent('chatgpt-staging-client', 'write', 3600)),
  'Bob grants write consent'
);
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000002","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select throws_ok(
  format($$ select public.mcp_confirm_booking_action(%L::uuid, repeat('b', 64)) $$, :'create_conf_id'),
  'P0001',
  'confirmation_not_found',
  'Customer B cannot confirm Customer A confirmation ID'
);

-- Multi-dog atomic rollback: Alice prepares 1 valid dog + 1 pregnant dog.
set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
select confirmation_id as rollback_conf_id
  from public.mcp_prepare_booking_action(
    'create',
    'idem-rollback-pregnant',
    repeat('d', 64),
    '{"dogs":["Bella","PregnantPup"],"date":"2099-06-02"}'::jsonb,
    '{"p_booking_date":"2099-06-02","p_bookings":[{"dog_id":"15880000-0000-4000-8000-000000000101","slot":"10:00","service":"full-groom"},{"dog_id":"15880000-0000-4000-8000-000000000104","slot":"10:00","service":"full-groom"}]}'::jsonb
  ) \gset

select throws_ok(
  format($$ select public.mcp_confirm_booking_action(%L::uuid, repeat('d', 64)) $$, :'rollback_conf_id'),
  'P0001',
  null,
  'pregnant dog fails the 2-dog create'
);
select is(
  (select count(*) from public.customer_bookings where booking_date = date '2099-06-02'),
  0::bigint,
  'failed 2-dog create rolls back valid dog 1 atomically'
);

-- Reschedule the 2-dog group from 2099-06-01 to 2099-06-08.
select id as first_booking_id
  from public.customer_bookings
 where booking_date = date '2099-06-01' and status = 'Booked'
 order by id
 limit 1 \gset

select confirmation_id as resched_conf_id
  from public.mcp_prepare_booking_action(
    'reschedule',
    'idem-resched-2dog',
    repeat('e', 64),
    '{"from":"2099-06-01","to":"2099-06-08"}'::jsonb,
    jsonb_build_object(
      'p_booking_id', :'first_booking_id',
      'p_booking_date', '2099-06-08',
      'p_reason', 'Need a later date',
      'p_bookings', jsonb_build_array(
        jsonb_build_object('dog_id', '15880000-0000-4000-8000-000000000101', 'slot', '11:00', 'service', 'full-groom'),
        jsonb_build_object('dog_id', '15880000-0000-4000-8000-000000000102', 'slot', '11:00', 'service', 'full-groom')
      )
    )
  ) \gset

select is(
  (select jsonb_array_length(public.mcp_confirm_booking_action(:'resched_conf_id'::uuid, repeat('e', 64)) -> 'booking_ids')),
  2,
  'reschedule moves both dogs to 2099-06-08'
);
select is(
  (select count(*) from public.customer_bookings where booking_date = date '2099-06-08' and status = 'Booked'),
  2::bigint,
  '2 new rows exist on 2099-06-08 after reschedule'
);

-- Cancel the moved 2-dog group.
select id as moved_booking_id
  from public.customer_bookings
 where booking_date = date '2099-06-08' and status = 'Booked'
 order by id
 limit 1 \gset

select confirmation_id as cancel_conf_id
  from public.mcp_prepare_booking_action(
    'cancel',
    'idem-cancel-2dog',
    repeat('f', 64),
    '{"date":"2099-06-08"}'::jsonb,
    jsonb_build_object('p_booking_id', :'moved_booking_id', 'p_reason', 'Plans changed')
  ) \gset

select is(
  (select (public.mcp_confirm_booking_action(:'cancel_conf_id'::uuid, repeat('f', 64)) ->> 'cancelled_count')::integer),
  2,
  'cancel_customer_booking via MCP cancels whole 2-dog group'
);
select is(
  (select count(*) from public.customer_bookings where booking_date = date '2099-06-08' and status = 'Cancelled'),
  2::bigint,
  'both moved dogs are persisted as Cancelled'
);

-- ADR 015 same-day cancellation -> No-show and 2nd no-show triggers deposit_required.
reset role;
set local session_replication_role = replica;
insert into public.bookings (id, dog_id, booking_date, slot, status, service, size) values (
  '15880000-0000-4000-8000-000000000302',
  '15880000-0000-4000-8000-000000000102',
  (now() at time zone 'Europe/London')::date,
  '23:59',
  'Booked',
  'full-groom',
  'medium'
);
set local session_replication_role = origin;

set local request.jwt.claims = '{"sub":"15880000-0000-4000-8000-000000000001","role":"authenticated","aud":"authenticated","client_id":"chatgpt-staging-client"}';
set local role authenticated;

select confirmation_id as sameday_conf_id
  from public.mcp_prepare_booking_action(
    'cancel',
    'idem-cancel-sameday',
    repeat('1', 64),
    '{"sameDay":true}'::jsonb,
    '{"p_booking_id":"15880000-0000-4000-8000-000000000302","p_reason":"Dog unwell"}'::jsonb
  ) \gset

select is(
  (select (public.mcp_confirm_booking_action(:'sameday_conf_id'::uuid, repeat('1', 64)) ->> 'cancelled_count')::integer),
  1,
  'same-day cancellation succeeds via MCP'
);
select is(
  (select status from public.customer_bookings where id = '15880000-0000-4000-8000-000000000302'),
  'No-show',
  'ADR 015: same-day customer cancellation via MCP saves status No-show'
);
select ok(
  (select deposit_required from public.customer_profile where id = '15880000-0000-4000-8000-000000000011'),
  'ADR 015: 2nd no-show inside 12 months turns on humans.deposit_required via trigger'
);

-- Immediate revocation stops reads and pending confirmations.
select confirmation_id as pre_revoke_conf_id
  from public.mcp_prepare_booking_action(
    'create',
    'idem-pre-revoke',
    repeat('2', 64),
    '{}'::jsonb,
    '{"p_booking_date":"2099-06-01","p_bookings":[{"dog_id":"15880000-0000-4000-8000-000000000101","slot":"12:00","service":"full-groom"}]}'::jsonb
  ) \gset

select is(
  public.mcp_revoke_customer_grant('chatgpt-staging-client'),
  1,
  'mcp_revoke_customer_grant revokes the active grant'
);
select is((select count(*) from public.customer_dogs), 0::bigint, 'revoked OAuth token sees 0 dogs immediately');
select throws_ok(
  format($$ select public.mcp_confirm_booking_action(%L::uuid, repeat('2', 64)) $$, :'pre_revoke_conf_id'),
  '42501',
  'oauth_write_grant_required',
  'revoked OAuth token cannot confirm previously prepared action'
);

select * from finish();
rollback;
