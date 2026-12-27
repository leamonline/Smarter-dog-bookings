-- Overdue deposits are flagged for staff and never cancelled by the hourly
-- job; marking one received asks for the confirmation. Rolled back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(11);
\ir fixtures/ensure_local_vault_secrets.psql

insert into public.humans (id, name, surname, deposit_required) values
  ('29800000-0000-4000-8000-000000000010', 'DepositFixture298', 'Owner', true);
insert into public.dogs (id, name, breed, size, human_id) values
  ('29800000-0000-4000-8000-000000000011', 'Juniper', 'Poodle', 'small',
   '29800000-0000-4000-8000-000000000010');

select set_config('request.jwt.claims', '{"role":"service_role"}', true);

insert into public.bookings (id, dog_id, booking_date, slot, size, service, status)
values ('29800000-0000-4000-8000-000000000101',
        '29800000-0000-4000-8000-000000000011',
        date '2099-03-02', '09:00', 'small', 'full-groom', 'Booked');

select ok(
  (select deposit_required and deposit_reference is not null from public.bookings
    where id = '29800000-0000-4000-8000-000000000101'),
  'the fixture booking is stamped as awaiting a deposit');

update public.bookings set deposit_due_by = now() - interval '1 hour'
 where id = '29800000-0000-4000-8000-000000000101';

select is(public.run_legacy_deposit_auto_release(), 1, 'the overdue booking is flagged');
select is(
  (select status from public.bookings where id = '29800000-0000-4000-8000-000000000101'),
  'Booked', 'and is still booked');
select is(
  (select count(*)::int from public.salon_todos
    where human_id = '29800000-0000-4000-8000-000000000010' and not done
      and text like 'Deposit overdue: check the bank for %Juniper%'),
  1, 'staff get one to-do naming the reference and dog');
select is(public.run_legacy_deposit_auto_release(), 0, 'the next run does not flag it again');

update public.salon_todos set done = true
 where human_id = '29800000-0000-4000-8000-000000000010';
select is(public.run_legacy_deposit_auto_release(), 0, 'a ticked-off to-do does not come back');

update public.salon_todos set done = false
 where human_id = '29800000-0000-4000-8000-000000000010';
create temporary table before_requests on commit drop as
  select count(*)::int as n from net.http_request_queue;

update public.bookings set payment = 'Deposit Paid'
 where id = '29800000-0000-4000-8000-000000000101';

select is(
  (select count(*)::int from net.http_request_queue q
    where q.url like '%/notify-booking-confirmed'
      and convert_from(q.body, 'UTF8')::jsonb ->> 'type' = 'UPDATE'
      and convert_from(q.body, 'UTF8')::jsonb -> 'record' ->> 'id'
          = '29800000-0000-4000-8000-000000000101'),
  1, 'marking the deposit paid asks for the confirmation once');

select is(public.run_legacy_deposit_auto_release(), 0, 'a paid booking is not flagged');
select ok(
  (select bool_and(done) from public.salon_todos
    where human_id = '29800000-0000-4000-8000-000000000010'),
  'and its to-do is ticked off');

select lives_ok(
  $$ insert into public.notification_log (booking_id, human_id, channel, trigger_type, status)
     values ('29800000-0000-4000-8000-000000000101',
             '29800000-0000-4000-8000-000000000010', 'sms', 'deposit_request', 'pending') $$,
  'the log accepts a deposit request');

select ok(
  not has_function_privilege('authenticated', 'public.run_legacy_deposit_auto_release()', 'execute'),
  'signed-in users cannot run the check');

select * from finish();
rollback;
