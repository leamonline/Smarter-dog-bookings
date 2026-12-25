begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

\ir fixtures/ensure_local_vault_secrets.psql

set local session_replication_role=replica;
insert into public.humans(id,name,surname) values
 ('29500000-0000-4000-8000-000000000010','Guard','Owner');
insert into public.dogs(id,human_id,name,size) values
 ('29500000-0000-4000-8000-000000000020','29500000-0000-4000-8000-000000000010','Bramble','small');
insert into public.bookings(id,booking_date,slot,dog_id,size,service,status,payment) values
 ('29500000-0000-4000-8000-000000000030',current_date,'09:00','29500000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29500000-0000-4000-8000-000000000031',current_date,'09:30','29500000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up');
set local session_replication_role=origin;

-- These attempts were admitted before containment. Seed historical rows
-- directly as the test administrator; never bypass the new start RPC in app code.
create function pg_temp.historical_attempt(b uuid, amount integer, device text, staff uuid)
returns uuid language sql as $$
  insert into public.square_terminal_checkouts(booking_id, amount_pence, device_id, created_by)
  values(b, amount, device, staff) returning id
$$;


create temp table attempt as
  select pg_temp.historical_attempt(
    '29500000-0000-4000-8000-000000000030', 4700, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'IN_PROGRESS', '', null, '');

-- 1. COMPLETED with no verified Payment or amount is not paid.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', '', null, ''))->>'ignored',
  'unverified_completion', 'COMPLETED with no Payment or amount is refused');
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_a', null, ''))->>'ignored',
  'unverified_completion', 'COMPLETED with a Payment but no amount is refused');
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_a', 0, ''))->>'ignored',
  'unverified_completion', 'COMPLETED for nothing is refused');
select results_eq(
  $$select c.status, b.payment from public.square_terminal_checkouts c join public.bookings b on b.id = c.booking_id
    where c.id = (select id from attempt)$$,
  $$values ('IN_PROGRESS'::text, 'Due at Pick-up'::text)$$,
  'the attempt stays open and the booking unpaid');

-- 2. A message for a different Square checkout changes nothing.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_other', 'COMPLETED', 'pay_x', 9900, ''))->>'ignored',
  'checkout_mismatch', 'another checkout''s completion is ignored');
select is((select payment from public.bookings where id='29500000-0000-4000-8000-000000000030'),
  'Due at Pick-up', 'and does not settle the booking');

-- The real, verified completion still settles it, at the figure Square took.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_a', 4800, ''))->>'outcome',
  'settled', 'a verified completion settles');
select is((select paid_amount from public.bookings where id='29500000-0000-4000-8000-000000000030'),
  48::numeric, 'at the amount Square took, not the amount asked for');

-- 3. A conflicting completion after settlement keeps the first record.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_b', 4700, ''))->>'ignored',
  'conflicting_completion', 'a conflicting replay is refused');
select results_eq(
  $$select square_payment_id, taken_pence from public.square_terminal_checkouts where id = (select id from attempt)$$,
  $$values ('pay_a'::text, 4800)$$,
  'the first verified Payment and amount are kept');
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_a', 4800, ''))->>'ignored',
  null, 'the same completion again is a harmless repeat');

-- A local cancel then a verified late COMPLETED still reaches the booking.
create temp table late as
  select pg_temp.historical_attempt(
    '29500000-0000-4000-8000-000000000031', 5000, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from late), '', 'CANCELED', '', null, 'cancelled before Square answered');
select is((public.record_square_terminal_checkout((select id from late), 'sq_l', 'COMPLETED', 'pay_l', 5000, ''))->>'outcome',
  'settled', 'a verified late COMPLETED still beats a local cancel');

select * from finish();
rollback;
