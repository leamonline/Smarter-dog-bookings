begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id) values
  ('28500000-0000-4000-8000-000000000001'),
  ('28500000-0000-4000-8000-000000000002'),
  ('28500000-0000-4000-8000-000000000003');

set local session_replication_role = replica;
insert into public.humans (id, name, surname, customer_user_id) values
  ('28500000-0000-4000-8000-000000000011', 'Synthetic', 'Tester', '28500000-0000-4000-8000-000000000001'),
  ('28500000-0000-4000-8000-000000000012', 'Synthetic', 'Other', '28500000-0000-4000-8000-000000000002');
set local session_replication_role = origin;

-- Shape and grants.
select is((select mode from public.app_booking_access where singleton), 'off', 'the switch starts off');
select ok(not has_table_privilege('authenticated', 'public.app_booking_access', 'select'),
  'customers cannot read the switch table');
select ok(not has_table_privilege('authenticated', 'public.app_booking_access', 'update'),
  'customers cannot change the switch');
select ok(not has_table_privilege('authenticated', 'public.app_booking_testers', 'insert'),
  'customers cannot add themselves as testers');
select ok(not has_function_privilege('anon', 'public.customer_app_booking_enabled()', 'execute'),
  'signed-out callers cannot ask');
select ok(has_function_privilege('authenticated', 'public.customer_app_booking_enabled()', 'execute'),
  'signed-in callers can ask');
select throws_ok($$update public.app_booking_access set mode = 'sometimes'$$, '23514', null,
  'only off, named and everyone are allowed');

-- Off: nobody.
insert into public.app_booking_testers (human_id) values ('28500000-0000-4000-8000-000000000011');
select set_config('request.jwt.claim.sub', '28500000-0000-4000-8000-000000000001', true);
select is(public.customer_app_booking_enabled(), false, 'off: a listed tester is off');

-- Named: only listed customers.
update public.app_booking_access set mode = 'named';
select is(public.customer_app_booking_enabled(), true, 'named: a listed tester is on');
select set_config('request.jwt.claim.sub', '28500000-0000-4000-8000-000000000002', true);
select is(public.customer_app_booking_enabled(), false, 'named: an unlisted customer is off');
select set_config('request.jwt.claim.sub', '28500000-0000-4000-8000-000000000003', true);
select is(public.customer_app_booking_enabled(), false, 'named: a login with no customer record is off');

-- Everyone: every signed-in caller.
update public.app_booking_access set mode = 'everyone';
select set_config('request.jwt.claim.sub', '28500000-0000-4000-8000-000000000002', true);
select is(public.customer_app_booking_enabled(), true, 'everyone: an unlisted customer is on');
select set_config('request.jwt.claim.sub', '', true);
select is(public.customer_app_booking_enabled(), false, 'everyone: no signed-in user is off');

-- A missing row fails closed.
delete from public.app_booking_access;
select set_config('request.jwt.claim.sub', '28500000-0000-4000-8000-000000000001', true);
select is(public.customer_app_booking_enabled(), false, 'no switch row: off');

select * from finish();
rollback;
