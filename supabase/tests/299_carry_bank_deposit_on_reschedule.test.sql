-- A received bank-transfer deposit moves with an online reschedule. Rolled back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(7);
\ir fixtures/ensure_local_vault_secrets.psql

set local session_replication_role = replica;

insert into auth.users (id) values ('29900000-0000-4000-8000-000000000002');
insert into public.humans (
  id, name, surname, address, customer_user_id, approved_at,
  policies_accepted_at, policies_version, deposit_required
) values (
  '29900000-0000-4000-8000-000000000001', 'DepositFixture299', 'Owner', '1 Test Street',
  '29900000-0000-4000-8000-000000000002', now(), now(), '2026-07-test', true
);
insert into public.dogs (id, name, breed, human_id, size) values
  ('29900000-0000-4000-8000-000000000011', 'Paid Dog', 'Poodle', '29900000-0000-4000-8000-000000000001', 'small'),
  ('29900000-0000-4000-8000-000000000012', 'Unpaid Dog', 'Poodle', '29900000-0000-4000-8000-000000000001', 'small');

insert into public.bookings (
  id, booking_date, slot, dog_id, size, service, status, confirmed, payment,
  deposit_required, deposit_reference, deposit_amount, deposit_received_at, deposit_due_by
) values
  ('29900000-0000-4000-8000-000000000101',
   (date_trunc('week', current_date) + interval '21 days')::date, '09:00',
   '29900000-0000-4000-8000-000000000011', 'small', 'full-groom', 'Booked', false,
   'Deposit Paid', true, 'SDG-PA2D', 10, timestamptz '2026-01-02 12:00+00', null),
  ('29900000-0000-4000-8000-000000000102',
   (date_trunc('week', current_date) + interval '35 days')::date, '09:00',
   '29900000-0000-4000-8000-000000000012', 'small', 'full-groom', 'Booked', false,
   'Due at Pick-up', true, 'SDG-NP2D', 10, null, now() + interval '1 day');

delete from public.salon_config;
insert into public.salon_config (settings) values
  ('{"minCancellationHours":24,"customerPortal":{"allowCancellations":true}}'::jsonb);

set local session_replication_role = default;

select set_config('request.jwt.claims',
  '{"sub":"29900000-0000-4000-8000-000000000002","role":"authenticated"}', true);
set local role authenticated;

create temp table _paid as
select * from public.reschedule_customer_booking(
  '29900000-0000-4000-8000-000000000101',
  '[{"dog_id":"29900000-0000-4000-8000-000000000011","slot":"09:00","service":"full-groom"}]'::jsonb,
  (date_trunc('week', current_date) + interval '28 days')::date, 'Moved online');
create temp table _unpaid as
select * from public.reschedule_customer_booking(
  '29900000-0000-4000-8000-000000000102',
  '[{"dog_id":"29900000-0000-4000-8000-000000000012","slot":"09:00","service":"full-groom"}]'::jsonb,
  (date_trunc('week', current_date) + interval '42 days')::date, 'Moved online');

set local role postgres;

select is(
  (select payment from public.bookings where id in (select id from _paid)),
  'Deposit Paid', 'the replacement booking shows the deposit as paid');
select is(
  (select deposit_received_at from public.bookings where id in (select id from _paid)),
  timestamptz '2026-01-02 12:00+00', 'and keeps when the money arrived');
select is(
  (select deposit_reference from public.bookings where id in (select id from _paid)),
  'SDG-PA2D', 'and keeps the reference the customer used');
select is(
  (select count(*)::int from smarter_dog_private.bank_deposit_carries), 0,
  'nothing is left waiting to be claimed');
select is(
  (select count(*)::int from net.http_request_queue q
    where convert_from(q.body, 'UTF8')::jsonb ->> 'type' = 'UPDATE'
      and q.url like '%/notify-booking-confirmed'
      and (convert_from(q.body, 'UTF8')::jsonb -> 'record' ->> 'id')::uuid
          in (select id from _paid)),
  1, 'the confirmation for the new time is asked for once');
select ok(
  (select deposit_received_at is null and payment = 'Due at Pick-up' and deposit_required
     from public.bookings where id in (select id from _unpaid)),
  'an unpaid deposit is still owed after a reschedule');
select ok(
  not has_function_privilege('authenticated', 'public.carry_bank_deposit_on_insert()', 'execute'),
  'customers cannot call the carry directly');

select * from finish();
rollback;
