begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

\ir fixtures/ensure_local_vault_secrets.psql

set local session_replication_role=replica;
insert into public.staff_profiles(user_id,role,display_name)
values ('29400000-0000-4000-8000-000000000001','staff','Till tester');
insert into public.humans(id,name,surname,customer_user_id) values
 ('29400000-0000-4000-8000-000000000010','Terminal','Owner','29400000-0000-4000-8000-000000000002');
insert into public.dogs(id,human_id,name,size) values
 ('29400000-0000-4000-8000-000000000020','29400000-0000-4000-8000-000000000010','Pip','small');
insert into public.bookings(id,booking_date,slot,dog_id,size,service,status,payment) values
 ('29400000-0000-4000-8000-000000000030',current_date,'09:00','29400000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29400000-0000-4000-8000-000000000031',current_date,'09:30','29400000-0000-4000-8000-000000000020','small','full-groom','Arrived','Due at Pick-up'),
 ('29400000-0000-4000-8000-000000000032',current_date,'10:00','29400000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up');
set local session_replication_role=origin;

-- These attempts were admitted before containment. Seed historical rows
-- directly as the test administrator; never bypass the new start RPC in app code.
create function pg_temp.historical_attempt(b uuid, amount integer, device text, staff uuid)
returns uuid language sql as $$
  insert into public.square_terminal_checkouts(booking_id, amount_pence, device_id, created_by)
  values(b, amount, device, staff) returning id
$$;


-- Only the service role may open or settle an attempt.
select ok(not has_function_privilege('authenticated',
  'public.begin_square_terminal_checkout(uuid,integer,text,uuid)','execute'), 'staff cannot open an attempt directly');
select ok(not has_function_privilege('authenticated',
  'public.record_square_terminal_checkout(uuid,text,text,text,integer,text)','execute'), 'staff cannot settle an attempt directly');
select ok(not has_table_privilege('authenticated','public.square_terminal_checkouts','insert'), 'no direct inserts');

select throws_like($$select public.begin_square_terminal_checkout(
  '29400000-0000-4000-8000-000000000031', 4200, 'dev', null)$$,
  '%ready to go home%', 'a dog not yet ready cannot be sent to the Terminal');
select throws_like($$select public.begin_square_terminal_checkout(
  '29400000-0000-4000-8000-000000000030', 0, 'dev', null)$$,
  '%cannot be taken%', 'a zero amount is refused');

select throws_like($$select public.begin_square_terminal_checkout(
  '29400000-0000-4000-8000-000000000030', 4700, 'dev', null)$$,
  '%disabled during reconciliation%', 'new automatic starts are disabled even for ready unpaid dogs');

create temp table attempt as
  select pg_temp.historical_attempt(
    '29400000-0000-4000-8000-000000000030', 4700, 'dev', '29400000-0000-4000-8000-000000000001') as id;
select isnt((select id from attempt), null, 'historical payment fixture exists');
select throws_like($$select public.begin_square_terminal_checkout(
  '29400000-0000-4000-8000-000000000030', 4700, 'dev', null)$$,
  '%payment is unresolved%', 'a second press while the first is live is refused');

select is((public.record_square_terminal_checkout((select id from attempt), 'sq_1', 'IN_PROGRESS', '', null, ''))->>'status',
  'IN_PROGRESS', 'progress is recorded');
select is((select payment from public.bookings where id='29400000-0000-4000-8000-000000000030'),
  'Due at Pick-up', 'nothing is settled while the card is still on the Terminal');

select is((public.record_square_terminal_checkout((select id from attempt), 'sq_1', 'COMPLETED', 'pay_1', 4700, ''))->>'outcome',
  'settled', 'a completed checkout settles the booking');
select results_eq(
  $$select payment, payment_method, paid_amount, status from public.bookings where id='29400000-0000-4000-8000-000000000030'$$,
  $$values ('Paid in Full'::text, 'card'::text, 47::numeric, 'Completed'::text)$$,
  'paid in full by card at the figure Square took, and collected, in one write');
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_1', 'PENDING', '', null, ''))->>'status',
  'COMPLETED', 'a finished attempt never moves back');
select is((select count(*) from public.square_terminal_checkouts where applied_at is not null), 1::bigint,
  'a repeat webhook settles nothing twice');

-- Paid another way once staff have confirmed the Terminal (20261224100000) and
-- Square then reports the card taken as well: flagged, never overwritten.
-- The cash payment is historical too (before the new hold was installed).
update public.bookings set payment='Paid in Full', payment_method='cash', paid_amount=42
  where id='29400000-0000-4000-8000-000000000032';
create temp table second_attempt as
  select pg_temp.historical_attempt(
    '29400000-0000-4000-8000-000000000032', 4200, 'dev', null) as id;
update public.square_terminal_checkouts set created_at=now()-interval '11 minutes', staff_checked_at=now()
  where id=(select id from second_attempt);
select is((public.record_square_terminal_checkout((select id from second_attempt), 'sq_2', 'COMPLETED', 'pay_2', 4200, ''))->>'outcome',
  'already_paid', 'a double payment is flagged for a refund');
select is((select payment_method from public.bookings where id='29400000-0000-4000-8000-000000000032'),
  'cash', 'the earlier payment is kept');

-- Closed here as cancelled before Square answered, then Square reports it
-- paid: the money still reaches the booking.
set local session_replication_role=replica;
insert into public.bookings(id,booking_date,slot,dog_id,size,service,status,payment) values
 ('29400000-0000-4000-8000-000000000033',current_date,'10:30','29400000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up');
set local session_replication_role=origin;
create temp table third_attempt as
  select pg_temp.historical_attempt(
    '29400000-0000-4000-8000-000000000033', 5000, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from third_attempt), '', 'CANCELED', '', null, 'cancelled before Square answered');
select is((public.record_square_terminal_checkout((select id from third_attempt), 'sq_3', 'COMPLETED', 'pay_3', 5000, ''))->>'outcome',
  'settled', 'a late COMPLETED from Square overrides a local cancel');
select is((select paid_amount from public.bookings where id='29400000-0000-4000-8000-000000000033'),
  50::numeric, 'and the booking records what Square took');

-- Reads: staff yes, a customer no.
set local request.jwt.claims='{"sub":"29400000-0000-4000-8000-000000000002","role":"authenticated"}';
set local role authenticated;
select is((select count(*) from public.square_terminal_checkouts), 0::bigint, 'a customer cannot read Terminal attempts');

select * from finish();
rollback;
