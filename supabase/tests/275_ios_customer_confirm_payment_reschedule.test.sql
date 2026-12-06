-- iPhone customer booking commands (20261201160000).
-- A client-supplied payment cannot settle a deposit. A Reconfirmed visit can
-- be rescheduled outside the notice window, is still blocked by a staff
-- override, and is still refused inside the window. confirm_customer_booking
-- confirms one owned Booked row and leaves everyone else's rows alone.

begin;
create extension if not exists pgtap with schema extensions;
select plan(37);

\ir fixtures/ensure_local_vault_secrets.psql

create or replace function pg_temp.open_day(p_offset int)
returns date language plpgsql as $$
declare d date := (now() at time zone 'Europe/London')::date + p_offset;
begin
  while extract(isodow from d) > 3 loop d := d + 1; end loop;
  return d;
end;
$$;

set local session_replication_role = replica;

insert into auth.users (id) values
  ('27300000-0000-4000-8000-000000000001'), -- customer
  ('27300000-0000-4000-8000-000000000002'), -- other customer
  ('27300000-0000-4000-8000-000000000003'); -- staff

insert into public.staff_profiles (user_id, role, display_name) values
  ('27300000-0000-4000-8000-000000000003', 'owner', 'pgTAP Override');

insert into public.humans (
  id, name, surname, address, customer_user_id, approved_at,
  policies_accepted_at, policies_version, deposit_required
) values
  (
    '27300000-0000-4000-8000-000000000010',
    'App', 'Customer', '1 Confirm Street',
    '27300000-0000-4000-8000-000000000001', now(), now(), '2026-12-test', true
  ),
  (
    '27300000-0000-4000-8000-000000000020',
    'Other', 'Customer', '2 Other Street',
    '27300000-0000-4000-8000-000000000002', now(), now(), '2026-12-test', false
  );

insert into public.dogs (id, name, breed, human_id, size) values
  (
    '27300000-0000-4000-8000-000000000011',
    'Biscuit', 'Poodle',
    '27300000-0000-4000-8000-000000000010', 'small'
  );

insert into public.bookings (
  id, booking_date, slot, dog_id, size, service, status, confirmed, payment
) values
  (
    '27300000-0000-4000-8000-000000000201',
    pg_temp.open_day(14), '09:00',
    '27300000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Reconfirmed', false, 'Due at Pick-up'
  ),
  (
    '27300000-0000-4000-8000-000000000202',
    (now() at time zone 'Europe/London')::date, '09:00',
    '27300000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Reconfirmed', false, 'Due at Pick-up'
  ),
  (
    '27300000-0000-4000-8000-000000000101',
    pg_temp.open_day(42), '08:30',
    '27300000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Booked', false, 'Due at Pick-up'
  ),
  (
    '27300000-0000-4000-8000-000000000104',
    pg_temp.open_day(42), '10:00',
    '27300000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Booked', false, 'Due at Pick-up'
  ),
  (
    '27300000-0000-4000-8000-000000000103',
    pg_temp.open_day(42), '11:00',
    '27300000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Arrived', false, 'Due at Pick-up'
  );

set local session_replication_role = default;

delete from public.salon_config;
insert into public.salon_config (settings) values
  ('{"minCancellationHours":24}'::jsonb);

select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

create temp table _paid as
select * from public.create_customer_booking_group(
  jsonb_build_array(jsonb_build_object(
    'dog_id', '27300000-0000-4000-8000-000000000011',
    'slot', '09:00',
    'service', 'full-groom',
    'payment', 'Deposit Paid'
  )),
  pg_temp.open_day(10)
);

set local role postgres;

select is(
  (select count(*) from _paid),
  1::bigint,
  'a customer group with a spoofed payment still creates one booking'
);

select is(
  (select payment from public.bookings where id = (select id from _paid)),
  'Due at Pick-up',
  'client payment Deposit Paid is stored as Due at Pick-up'
);

select ok(
  (select deposit_required
      and deposit_received_at is null
      and paid_at is null
      and coalesce(payment, '') not in ('Deposit Paid', 'Paid in Full')
   from public.bookings
   where id = (select id from _paid)),
  'the stored row does not satisfy a deposit'
);

select is(
  (select after_values->>'payment'
     from public.booking_payment_history
    where booking_id = (select id from _paid)
      and operation = 'INSERT'),
  'Due at Pick-up',
  'payment history records Due at Pick-up, not the client value'
);

-- Staff override visit, then mark it Reconfirmed. The gate must still fire.
select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);

do $$
begin
  perform public.create_staff_booking_group(
    jsonb_build_array(jsonb_build_object(
      'id', '27300000-0000-4000-8000-000000000301',
      'dog_id', '27300000-0000-4000-8000-000000000011',
      'slot', '09:00',
      'size', 'small',
      'service', 'Full Groom',
      'status', 'Booked',
      'confirmed', true,
      'staff_capacity_override', true
    )),
    pg_temp.open_day(35)
  );
end;
$$;

update public.bookings
   set status = 'Reconfirmed'
 where id = '27300000-0000-4000-8000-000000000301';

select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

create temp table _moved as
select * from public.reschedule_customer_booking(
  '27300000-0000-4000-8000-000000000201',
  jsonb_build_array(jsonb_build_object(
    'dog_id', '27300000-0000-4000-8000-000000000011',
    'slot', '10:00',
    'service', 'full-groom'
  )),
  pg_temp.open_day(21),
  'Moved from the app'
);

set local role postgres;

select is(
  (select count(*) from _moved),
  1::bigint,
  'a Reconfirmed booking outside the notice window reschedules'
);

select is(
  (select status from public.bookings
    where id = '27300000-0000-4000-8000-000000000201'),
  'Cancelled',
  'the original Reconfirmed row is cancelled'
);

select is(
  (select cancellation_cause from public.bookings
    where id = '27300000-0000-4000-8000-000000000201'),
  'reschedule',
  'the cancellation cause stays reschedule'
);

select ok(
  (select status = 'Booked' and booking_date = pg_temp.open_day(21)
     from public.bookings
    where id = (select id from _moved)),
  'the replacement is Booked on the requested open day'
);

set local role authenticated;

select throws_ok(
  $$ select * from public.reschedule_customer_booking(
       '27300000-0000-4000-8000-000000000301',
       '[{"dog_id":"27300000-0000-4000-8000-000000000011","slot":"11:00","service":"Full Groom"}]'::jsonb,
       (select pg_temp.open_day(28)),
       'Direct move must fail'
     ) $$,
  'SDR01',
  'staff_override_requires_approval',
  'a staff-override Reconfirmed booking is still blocked'
);

set local role postgres;

select is(
  (select status from public.bookings
    where id = '27300000-0000-4000-8000-000000000301'),
  'Reconfirmed',
  'the blocked override visit stays Reconfirmed'
);

set local role authenticated;

create temp table _override_request as
select public.request_customer_override_reschedule(
  '27300000-0000-4000-8000-000000000301',
  '[{"dog_id":"27300000-0000-4000-8000-000000000011","slot":"11:00","service":"Full Groom","addons":[]}]'::jsonb,
  pg_temp.open_day(28),
  'Please move this Reconfirmed visit'
) as receipt;

select is(
  (select receipt->>'status' from _override_request),
  'pending_staff',
  'a Reconfirmed staff-override visit can ask staff to move it'
);

select is(
  (select receipt->>'replayed' from _override_request),
  'false',
  'the first Reconfirmed override request is not a replay'
);

set local role postgres;

select ok(
  (select status = 'Reconfirmed'
      and booking_date = pg_temp.open_day(35)
      and staff_capacity_override
     from public.bookings
    where id = '27300000-0000-4000-8000-000000000301'),
  'the override request leaves the Reconfirmed booking where it is'
);

select ok(
  (select count(*) = 1
          and bool_and(reason_code = 'staff_capacity_override')
          and bool_and(status = 'pending_staff')
          and bool_and(target_booking_id = '27300000-0000-4000-8000-000000000301'::uuid)
     from public.booking_change_requests
    where id = (select (receipt->>'request_id')::uuid from _override_request)),
  'the pending request is bound to the Reconfirmed booking'
);

select ok(
  (select count(*) = 1
          and bool_and(kind = 'reschedule_request')
          and bool_and(not done)
     from public.salon_todos
    where booking_change_request_id = (
      select (receipt->>'request_id')::uuid from _override_request
    )),
  'one open staff to-do is linked to the Reconfirmed override request'
);

set local role authenticated;

select throws_ok(
  $$ select * from public.reschedule_customer_booking(
       '27300000-0000-4000-8000-000000000202',
       '[{"dog_id":"27300000-0000-4000-8000-000000000011","slot":"10:00","service":"full-groom"}]'::jsonb,
       (select pg_temp.open_day(28)),
       'Too late to move'
     ) $$,
  'SDC02',
  'cancellation_deadline_passed',
  'a Reconfirmed booking inside the notice window is still refused'
);

set local role postgres;

select is(
  (select status from public.bookings
    where id = '27300000-0000-4000-8000-000000000202'),
  'Reconfirmed',
  'the in-window refusal leaves the Reconfirmed row in place'
);

select is(
  (select count(*) from public.bookings
    where dog_id = '27300000-0000-4000-8000-000000000011'
      and booking_date = pg_temp.open_day(28)),
  0::bigint,
  'the in-window refusal creates no replacement'
);

select is(
  (select count(*)
     from smarter_dog_private.customer_cancellation_receipts
    where target_booking_id = '27300000-0000-4000-8000-000000000202'),
  0::bigint,
  'the in-window refusal writes no cancellation receipt'
);

select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);
set local role authenticated;

create temp table _override_decision as
select public.decide_customer_override_reschedule_request(
  (select (receipt->>'request_id')::uuid from _override_request),
  'approve',
  'Moved with the customer'
) as receipt;

select is(
  (select receipt->>'status' from _override_decision),
  'accepted',
  'staff can approve a request filed for a Reconfirmed override visit'
);

set local role postgres;

select ok(
  (select status = 'Booked'
      and booking_date = pg_temp.open_day(28)
      and slot = '11:00'
      and staff_capacity_override
     from public.bookings
    where id = '27300000-0000-4000-8000-000000000301'),
  'approval moves the Reconfirmed row in place and the date change returns it to Booked'
);

select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select is(
  public.confirm_customer_booking('27300000-0000-4000-8000-000000000101'),
  'Reconfirmed',
  'the owner of a Booked row confirms it'
);

set local role postgres;

select is(
  (select status from public.bookings
    where id = '27300000-0000-4000-8000-000000000101'),
  'Reconfirmed',
  'confirm advances Booked to Reconfirmed'
);

select is(
  (select reminder_confirmed_source from public.bookings
    where id = '27300000-0000-4000-8000-000000000101'),
  'customer',
  'confirm stamps the customer source the WhatsApp path uses'
);

select ok(
  (select reminder_confirmed_at is not null from public.bookings
    where id = '27300000-0000-4000-8000-000000000101'),
  'confirm sets reminder_confirmed_at'
);

select is(
  (select count(*) from public.booking_events
    where booking_id = '27300000-0000-4000-8000-000000000101'
      and event_type = 'reconfirmed'
      and actor_role = 'customer'),
  1::bigint,
  'confirm writes one customer reconfirmed event, the WhatsApp audit'
);

update public.bookings
   set reminder_confirmed_at = timestamptz '2020-01-01 00:00:00+00'
 where id = '27300000-0000-4000-8000-000000000101';

set local role authenticated;

select is(
  public.confirm_customer_booking('27300000-0000-4000-8000-000000000101'),
  'Reconfirmed',
  'confirming an already Reconfirmed booking returns Reconfirmed'
);

set local role postgres;

select is(
  (select reminder_confirmed_at from public.bookings
    where id = '27300000-0000-4000-8000-000000000101'),
  timestamptz '2020-01-01 00:00:00+00',
  'the second confirm does not rewrite reminder_confirmed_at'
);

select is(
  (select count(*) from public.booking_events
    where booking_id = '27300000-0000-4000-8000-000000000101'
      and event_type = 'reconfirmed'),
  1::bigint,
  'the second confirm does not write another event'
);

select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000002', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000002","role":"authenticated"}',
  true
);
set local role authenticated;

select throws_ok(
  $$ select public.confirm_customer_booking('27300000-0000-4000-8000-000000000104') $$,
  'SDK02',
  'booking_not_found_or_not_yours',
  'another customer cannot confirm the booking'
);

select throws_ok(
  $$ select public.confirm_customer_booking('27300000-0000-4000-8000-000000000999') $$,
  'SDK02',
  'booking_not_found_or_not_yours',
  'an unknown booking is the same refusal as one that is not yours'
);

set local role postgres;

select ok(
  (select status = 'Booked' and reminder_confirmed_at is null
     from public.bookings
    where id = '27300000-0000-4000-8000-000000000104'),
  'the non-owner refusal leaves the Booked row unstamped'
);

set local role authenticated;

select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);

select throws_ok(
  $$ select public.confirm_customer_booking('27300000-0000-4000-8000-000000000103') $$,
  'SDK01',
  'booking_not_confirmable',
  'a booking that is not Booked or Reconfirmed cannot be confirmed'
);

set local role postgres;

select is(
  (select status from public.bookings
    where id = '27300000-0000-4000-8000-000000000103'),
  'Arrived',
  'the wrong-status refusal leaves Arrived in place'
);

select ok(
  (select reminder_confirmed_at is null from public.bookings
    where id = '27300000-0000-4000-8000-000000000103'),
  'the wrong-status refusal does not stamp reminder_confirmed_at'
);

select ok(
  not has_function_privilege('anon', 'public.confirm_customer_booking(uuid)', 'EXECUTE')
  and not has_function_privilege('public', 'public.confirm_customer_booking(uuid)', 'EXECUTE')
  and not has_function_privilege('service_role', 'public.confirm_customer_booking(uuid)', 'EXECUTE'),
  'anon, public and service_role cannot execute confirm_customer_booking'
);

select ok(
  has_function_privilege('authenticated', 'public.confirm_customer_booking(uuid)', 'EXECUTE'),
  'authenticated can execute confirm_customer_booking'
);

select * from finish();
rollback;
