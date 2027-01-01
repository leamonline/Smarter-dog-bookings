-- Customer views: customer_profile, customer_dogs and customer_bookings carry
-- a fixed list of columns and only the caller's own rows. Fixtures are synthetic and the transaction rolls back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(25);

-- staff 302…001 · customer A 302…002 · customer B 302…003 · no record 302…004
set local session_replication_role = replica;
insert into auth.users (id) values
  ('30200000-0000-4000-8000-000000000001'),
  ('30200000-0000-4000-8000-000000000002'),
  ('30200000-0000-4000-8000-000000000003'),
  ('30200000-0000-4000-8000-000000000004');
insert into public.staff_profiles (user_id, role, display_name) values
  ('30200000-0000-4000-8000-000000000001', 'owner', 'Synthetic Owner');
insert into public.humans (id, name, surname, address, customer_user_id, approved_at, notes, history_flag) values
  ('30200000-0000-4000-8000-000000000010', 'Ada', 'View302', '1 Test Lane',
   '30200000-0000-4000-8000-000000000002', now(), 'staff only', 'staff flag'),
  ('30200000-0000-4000-8000-000000000011', 'Bea', 'View302', '2 Test Lane',
   '30200000-0000-4000-8000-000000000003', now(), 'staff only', 'staff flag');
insert into public.dogs (id, name, breed, size, human_id, groom_notes, alerts) values
  ('30200000-0000-4000-8000-000000000020', 'Alfie', 'Pug', 'small',
   '30200000-0000-4000-8000-000000000010', 'staff only', array['staff alert']),
  ('30200000-0000-4000-8000-000000000021', 'Bruno', 'Pug', 'small',
   '30200000-0000-4000-8000-000000000011', 'staff only', array['staff alert']);
insert into public.bookings (id, booking_date, slot, dog_id, size, service, status, notes) values
  ('30200000-0000-4000-8000-000000000030', '2099-06-15', '09:00',
   '30200000-0000-4000-8000-000000000020', 'small', 'full-groom', 'Booked', 'staff only'),
  ('30200000-0000-4000-8000-000000000031', '2099-06-15', '09:30',
   '30200000-0000-4000-8000-000000000021', 'small', 'full-groom', 'Booked', 'staff only');
set local session_replication_role = origin;

-- ── The column lists are the protection, so they are pinned exactly ──
select columns_are('public', 'customer_profile', array[
  'id', 'name', 'surname', 'address', 'policies_accepted_at', 'approved_at',
  'signup_submitted_at', 'claims_human_id', 'preferred_slots', 'blocked_slots',
  'deposit_required'], 'customer_profile carries only customer-safe columns');
select columns_are('public', 'customer_dogs', array[
  'id', 'human_id', 'name', 'breed', 'size', 'reported_size', 'is_pregnant',
  'dob', 'sex', 'last_groomed_date', 'photo_path'],
  'customer_dogs carries only customer-safe columns');
select columns_are('public', 'customer_bookings', array[
  'id', 'human_id', 'dog_id', 'dog_name', 'dog_breed', 'dog_size',
  'booking_date', 'slot', 'size', 'service', 'addons', 'status', 'payment',
  'paid_amount', 'deposit_required', 'deposit_received_at', 'deposit_amount',
  'deposit_reference', 'deposit_due_by', 'staff_capacity_override',
  'group_id', 'visit_id', 'created_at'],
  'customer_bookings carries only customer-safe columns');

-- ── Shape: read only, signed-in only, caller's own rights ────────────
select is(
  (select count(*) from pg_class c
    where c.oid in ('public.customer_profile'::regclass, 'public.customer_dogs'::regclass,
                    'public.customer_bookings'::regclass)
      and 'security_invoker=true' = any (c.reloptions)),
  3::bigint, 'all three views run with the caller''s rights');
select is_empty(
  $$ select v, r, p
       from unnest(array['public.customer_profile', 'public.customer_dogs', 'public.customer_bookings']) v,
            unnest(array['anon', 'authenticated']) r,
            unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']) p
      where has_table_privilege(r, v, p) and not (r = 'authenticated' and p = 'SELECT') $$,
  'signed-in users may only read, and anonymous users may do nothing');
select is_empty(
  $$ select p.proname from pg_proc p
      where p.pronamespace = 'smarter_dog_private'::regnamespace
        and p.proname in ('customer_profile_rows', 'customer_dog_rows', 'customer_booking_rows')
        and (has_function_privilege('anon', p.oid, 'execute')
             or not p.prosecdef
             or not coalesce(p.proconfig::text, '') like '%search_path%') $$,
  'the row functions are definer, pin search_path and refuse anonymous callers');

-- ── Customer A sees their own rows and nobody else's ─────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"30200000-0000-4000-8000-000000000002","role":"authenticated"}';
select results_eq('select id, name from public.customer_profile',
  $$ values ('30200000-0000-4000-8000-000000000010'::uuid, 'Ada') $$, 'customer reads only their own profile');
select results_eq('select id, human_id from public.customer_dogs',
  $$ values ('30200000-0000-4000-8000-000000000020'::uuid, '30200000-0000-4000-8000-000000000010'::uuid) $$,
  'customer reads only their own dogs');
select results_eq('select id, dog_name, dog_breed, dog_size, human_id from public.customer_bookings',
  $$ values ('30200000-0000-4000-8000-000000000030'::uuid, 'Alfie', 'Pug', 'small',
             '30200000-0000-4000-8000-000000000010'::uuid) $$,
  'customer reads only their own bookings, with the dog''s details');
select is_empty(
  $$ select 1 from public.customer_bookings where id = '30200000-0000-4000-8000-000000000031' $$,
  'naming another customer''s booking finds nothing');
select throws_ok('select notes from public.customer_bookings', '42703', null, 'booking notes cannot be asked for');
select throws_ok('select history_flag from public.customer_profile', '42703', null, 'the history flag cannot be asked for');
select throws_ok('select groom_notes from public.customer_dogs', '42703', null, 'groom notes cannot be asked for');
select throws_ok($$ update public.customer_bookings set status = 'Cancelled' $$, null, null, 'the view cannot be written to');

-- ── Customer B, a login with no record, and staff ────────────────────
set local request.jwt.claims = '{"sub":"30200000-0000-4000-8000-000000000003","role":"authenticated"}';
select results_eq('select id from public.customer_bookings',
  $$ values ('30200000-0000-4000-8000-000000000031'::uuid) $$, 'a second customer reads only theirs');
set local request.jwt.claims = '{"sub":"30200000-0000-4000-8000-000000000004","role":"authenticated"}';
select is((select count(*) from public.customer_profile) + (select count(*) from public.customer_dogs)
  + (select count(*) from public.customer_bookings), 0::bigint, 'a login with no customer record reads nothing');
set local request.jwt.claims = '{"sub":"30200000-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select count(*) from public.customer_profile), 0::bigint, 'staff are not customers, so the view is empty for them');
select is((select notes from public.bookings where id = '30200000-0000-4000-8000-000000000030'),
  'staff only', 'staff still read booking notes from the table');

-- ── Connected apps (ChatGPT) need an active grant ────────────────────
set local request.jwt.claims = '{"sub":"30200000-0000-4000-8000-000000000002","role":"authenticated","client_id":"chatgpt"}';
select is((select count(*) from public.customer_bookings), 0::bigint, 'an app without permission reads nothing');
reset role;
insert into smarter_dog_private.mcp_customer_grants (user_id, human_id, client_id, permission_level, expires_at)
  values ('30200000-0000-4000-8000-000000000002', '30200000-0000-4000-8000-000000000010', 'chatgpt', 'read', now() + interval '1 day');
set local role authenticated;
select is((select count(*) from public.customer_bookings), 1::bigint, 'an app with permission reads the customer''s bookings');
set local request.method = 'GET';
set local request.path = '/customer_bookings';
select lives_ok('select public.mcp_guard_api_request()', 'an app may ask for the bookings view');
set local request.path = '/customer_profile';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'an app may not ask for the profile view');
set local request.path = '/customer_bookings';
set local request.method = 'PATCH';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'an app may not write to the bookings view');

reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok('select 1 from public.customer_bookings', '42501', null, 'anonymous visitors are refused the bookings view');
select throws_ok('select 1 from public.customer_profile', '42501', null, 'anonymous visitors are refused the profile view');
reset role;

select * from finish();
rollback;
