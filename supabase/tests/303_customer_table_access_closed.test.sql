-- Customers read through the customer views, not humans, dogs or bookings.
--
-- Two claims: the tables return a customer nothing, and everything that used
-- to lean on the old policies still works for its owner alone.
-- Fixtures are synthetic and the transaction rolls back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(35);

-- staff 303…001 · customer A 303…002 · customer B 303…003
set local session_replication_role = replica;
insert into auth.users (id) values
  ('30300000-0000-4000-8000-000000000001'),
  ('30300000-0000-4000-8000-000000000002'),
  ('30300000-0000-4000-8000-000000000003');
insert into public.staff_profiles (user_id, role, display_name) values
  ('30300000-0000-4000-8000-000000000001', 'owner', 'Synthetic Owner');
insert into public.humans (id, name, surname, address, customer_user_id, approved_at, notes, history_flag) values
  ('30300000-0000-4000-8000-000000000010', 'Ada', 'Shut303', '1 Test Lane',
   '30300000-0000-4000-8000-000000000002', now(), 'staff only', 'staff flag'),
  ('30300000-0000-4000-8000-000000000011', 'Bea', 'Shut303', '2 Test Lane',
   '30300000-0000-4000-8000-000000000003', now(), 'staff only', 'staff flag');
insert into public.dogs (id, name, breed, size, human_id, groom_notes, alerts) values
  ('30300000-0000-4000-8000-000000000020', 'Alfie', 'Pug', 'small',
   '30300000-0000-4000-8000-000000000010', 'staff only', array['staff alert']),
  ('30300000-0000-4000-8000-000000000021', 'Bruno', 'Pug', 'small',
   '30300000-0000-4000-8000-000000000011', 'staff only', array['staff alert']);
insert into public.bookings (id, booking_date, slot, dog_id, size, service, status, notes) values
  ('30300000-0000-4000-8000-000000000030', '2099-06-15', '09:00',
   '30300000-0000-4000-8000-000000000020', 'small', 'full-groom', 'Booked', 'staff only'),
  ('30300000-0000-4000-8000-000000000031', '2099-06-15', '09:30',
   '30300000-0000-4000-8000-000000000021', 'small', 'full-groom', 'Booked', 'staff only');
-- One row each for A (…0) and B (…1) in every table whose policy changed.
insert into public.app_conversations (id, human_id) values
  ('30300000-0000-4000-8000-000000000040', '30300000-0000-4000-8000-000000000010'),
  ('30300000-0000-4000-8000-000000000041', '30300000-0000-4000-8000-000000000011');
insert into public.app_messages (id, conversation_id, sender, body) values
  ('30300000-0000-4000-8000-000000000050', '30300000-0000-4000-8000-000000000040', 'customer', 'synthetic'),
  ('30300000-0000-4000-8000-000000000051', '30300000-0000-4000-8000-000000000041', 'customer', 'synthetic');
insert into public.calendar_feed_tokens (id, token, feed_type, human_id) values
  ('30300000-0000-4000-8000-000000000060', 'synthetic-303-a', 'customer', '30300000-0000-4000-8000-000000000010'),
  ('30300000-0000-4000-8000-000000000061', 'synthetic-303-b', 'customer', '30300000-0000-4000-8000-000000000011');
insert into public.deposit_payments (id, booking_id, original_booking_id, amount_pence, status, idempotency_key) values
  ('30300000-0000-4000-8000-000000000070', '30300000-0000-4000-8000-000000000030', '30300000-0000-4000-8000-000000000030', 1000, 'completed', 'synthetic-303-a'),
  ('30300000-0000-4000-8000-000000000071', '30300000-0000-4000-8000-000000000031', '30300000-0000-4000-8000-000000000031', 1000, 'completed', 'synthetic-303-b');
insert into public.human_trusted_contacts (human_id, trusted_id) values
  ('30300000-0000-4000-8000-000000000010', '30300000-0000-4000-8000-000000000011'),
  ('30300000-0000-4000-8000-000000000011', '30300000-0000-4000-8000-000000000010');
insert into public.notification_log (id, channel, trigger_type, human_id) values
  ('30300000-0000-4000-8000-000000000080', 'sms', 'confirmed', '30300000-0000-4000-8000-000000000010'),
  ('30300000-0000-4000-8000-000000000081', 'sms', 'confirmed', '30300000-0000-4000-8000-000000000011');
insert into public.waitlist_entries (id, human_id, target_date) values
  ('30300000-0000-4000-8000-000000000090', '30300000-0000-4000-8000-000000000010', '2099-06-15'),
  ('30300000-0000-4000-8000-000000000091', '30300000-0000-4000-8000-000000000011', '2099-06-15');
set local session_replication_role = origin;

-- ── The tables are closed to customers ───────────────────────────────
select is_empty(
  $$ select tablename || '.' || policyname from pg_policies
      where schemaname = 'public' and tablename in ('humans', 'dogs', 'bookings')
        and permissive = 'PERMISSIVE' and cmd in ('SELECT', 'ALL')
        and coalesce(qual, '') !~ '^\( SELECT is_staff\(\) AS is_staff\)$' $$,
  'only staff policies let anyone read humans, dogs or bookings');

set local role authenticated;
set local request.jwt.claims = '{"sub":"30300000-0000-4000-8000-000000000002","role":"authenticated"}';
select is_empty('select id from public.humans', 'a customer reads nothing from humans');
select is_empty('select id from public.dogs', 'a customer reads nothing from dogs');
select is_empty('select id from public.bookings', 'a customer reads nothing from bookings');
select is(public.search_humans_directory('Ada') -> 'rows', '[]'::jsonb, 'the staff customer search gives a customer nothing');

-- ── Their own information still works ────────────────────────────────
select results_eq('select id from public.customer_profile', $$ values ('30300000-0000-4000-8000-000000000010'::uuid) $$, 'own profile');
select results_eq('select id from public.customer_dogs', $$ values ('30300000-0000-4000-8000-000000000020'::uuid) $$, 'own dogs');
select results_eq('select id from public.customer_bookings', $$ values ('30300000-0000-4000-8000-000000000030'::uuid) $$, 'own bookings');
select results_eq('select id from public.app_conversations', $$ values ('30300000-0000-4000-8000-000000000040'::uuid) $$, 'own conversation only');
select results_eq('select id from public.app_messages', $$ values ('30300000-0000-4000-8000-000000000050'::uuid) $$, 'own messages only');
select results_eq('select id from public.calendar_feed_tokens', $$ values ('30300000-0000-4000-8000-000000000060'::uuid) $$, 'own calendar link only');
select results_eq('select id from public.deposit_payments', $$ values ('30300000-0000-4000-8000-000000000070'::uuid) $$, 'own deposit payments only');
select results_eq('select human_id from public.human_trusted_contacts', $$ values ('30300000-0000-4000-8000-000000000010'::uuid) $$, 'own trusted people only');
select results_eq('select id from public.notification_log', $$ values ('30300000-0000-4000-8000-000000000080'::uuid) $$, 'own notifications only');
select results_eq('select id from public.waitlist_entries', $$ values ('30300000-0000-4000-8000-000000000090'::uuid) $$, 'own waitlist entries only');
select ok(public.customer_owns_dog_photo_path('30300000-0000-4000-8000-000000000020/a.jpg'), 'own dog photos still open');
select ok(not public.customer_owns_dog_photo_path('30300000-0000-4000-8000-000000000021/a.jpg'), 'another dog''s photos stay shut');

-- ── Waitlist writes go straight to the table, so each one is checked ─
select lives_ok($$ insert into public.waitlist_entries (human_id, target_date) values ('30300000-0000-4000-8000-000000000010', '2099-06-16') $$, 'a customer can join the waitlist');
select throws_ok($$ insert into public.waitlist_entries (human_id, target_date) values ('30300000-0000-4000-8000-000000000011', '2099-06-17') $$, '42501', null, 'but not for someone else');
select results_eq($$ update public.waitlist_entries set preference = 'Morning' where target_date = '2099-06-16' returning preference $$, $$ values ('Morning') $$, 'a customer can change their own preference');
select is_empty($$ update public.waitlist_entries set preference = 'Morning' where id = '30300000-0000-4000-8000-000000000091' returning id $$, 'but not someone else''s');
select results_eq($$ delete from public.waitlist_entries where target_date = '2099-06-16' returning human_id $$, $$ values ('30300000-0000-4000-8000-000000000010'::uuid) $$, 'a customer can leave the waitlist');
select is_empty($$ delete from public.waitlist_entries where id = '30300000-0000-4000-8000-000000000091' returning id $$, 'but cannot remove someone else');

-- ── Staff are unaffected ─────────────────────────────────────────────
set local request.jwt.claims = '{"sub":"30300000-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select count(*) from public.humans where surname = 'Shut303' and notes = 'staff only'), 2::bigint, 'staff read customer notes');
select is((select count(*) from public.dogs where id::text like '30300000%' and groom_notes = 'staff only'), 2::bigint, 'staff read groom notes');
select is((select count(*) from public.bookings where id::text like '30300000%' and notes = 'staff only'), 2::bigint, 'staff read booking notes');
select is((select count(*) from public.app_messages where id::text like '30300000%'), 2::bigint, 'staff read app messages');
select is((select count(*) from public.deposit_payments where id::text like '30300000%'), 2::bigint, 'staff read deposit payments');
select is((select count(*) from public.waitlist_entries where id::text like '30300000%'), 2::bigint, 'staff read the waitlist');
select lives_ok($$ update public.humans set notes = 'edited' where id = '30300000-0000-4000-8000-000000000010' $$, 'staff can edit notes');

-- ── Connected apps and anonymous visitors ────────────────────────────
set local request.jwt.claims = '{"sub":"30300000-0000-4000-8000-000000000002","role":"authenticated","client_id":"chatgpt"}';
set local request.method = 'GET';
set local request.path = '/customer_bookings';
select lives_ok('select public.mcp_guard_api_request()', 'an app may still ask for the bookings view');
set local request.path = '/bookings';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'an app may not ask for the bookings table');
set local request.path = '/humans';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'an app may not ask for the humans table');
reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok('select 1 from public.bookings', '42501', null, 'anonymous visitors are refused bookings');
select throws_ok('select 1 from public.humans', '42501', null, 'anonymous visitors are refused customers');
reset role;

select * from finish();
rollback;
