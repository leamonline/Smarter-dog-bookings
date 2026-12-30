begin;
create extension if not exists pgtap with schema extensions;
select plan(38);

\ir fixtures/ensure_local_vault_secrets.psql

set local session_replication_role=replica;
insert into public.staff_profiles(user_id,role,display_name)
values ('29500000-0000-4000-8000-000000000001','staff','Synthetic reviewer');
insert into public.humans(id,name,surname) values
 ('29500000-0000-4000-8000-000000000010','Guard','Owner');
insert into public.dogs(id,human_id,name,size) values
 ('29500000-0000-4000-8000-000000000020','29500000-0000-4000-8000-000000000010','Bramble','small');
insert into public.bookings(id,booking_date,slot,dog_id,size,service,status,payment) values
 ('29500000-0000-4000-8000-000000000030',current_date,'09:00','29500000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29500000-0000-4000-8000-000000000032',current_date,'10:00','29500000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29500000-0000-4000-8000-000000000031',current_date,'09:30','29500000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up');
set local session_replication_role=origin;

create temp table attempt as
  select public.begin_square_terminal_checkout(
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

-- The verified payment is evidence, but a different amount requires review.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_a', 4800, ''))->>'outcome',
  'amount_mismatch', 'a verified overpayment does not auto-settle');
select is((select paid_amount from public.bookings where id='29500000-0000-4000-8000-000000000030'),
  null::numeric, 'the booking is still unpaid before the overpayment review');

-- 3. A conflicting completion during review keeps the first record.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_b', 4700, ''))->>'ignored',
  'conflicting_completion', 'a conflicting replay is refused');
select results_eq(
  $$select square_payment_id, taken_pence from public.square_terminal_checkouts where id = (select id from attempt)$$,
  $$values ('pay_a'::text, 4800)$$,
  'the first verified Payment and amount are kept');
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_a', 'COMPLETED', 'pay_a', 4800, ''))->>'ignored',
  null, 'the same completion again is a harmless repeat');

-- A mismatch never completes the appointment by itself, even on replay.
select is((select status from public.bookings where id='29500000-0000-4000-8000-000000000030'),
  'Ready for collection', 'the appointment has not completed');
select throws_ok($$update public.bookings set status='Completed' where id='29500000-0000-4000-8000-000000000030'$$,
  'P0001', null, 'a completed-only write cannot bypass review');
select throws_ok($$update public.bookings set payment='Paid in Full',payment_method='cash',paid_amount=47
  where id='29500000-0000-4000-8000-000000000030'$$,'P0001',null,'a second tender is blocked');
select throws_ok($$select public.begin_square_terminal_checkout(
  '29500000-0000-4000-8000-000000000030',4700,'dev',null)$$,'P0001',null,
  'a second card attempt cannot start during review');

create temp table low as select public.begin_square_terminal_checkout(
  '29500000-0000-4000-8000-000000000032',4700,'dev',null) as id;
select is(public.record_square_terminal_checkout((select id from low),'sq_low','COMPLETED','pay_a',4600,'')->>'ignored',
  'duplicate_payment', 'one provider payment cannot be credited to two attempts');
select is(public.record_square_terminal_checkout((select id from low),'sq_low','COMPLETED','pay_low',4600,'')->>'outcome',
  'amount_mismatch','a short payment also needs review');
select results_eq(
  $$select payment,paid_amount,status from public.bookings where id='29500000-0000-4000-8000-000000000032'$$,
  $$values ('Due at Pick-up'::text,null::numeric,'Ready for collection'::text)$$,
  'the £46 callback has not changed payment or appointment status');

select ok(not has_function_privilege('anon','public.staff_terminal_exceptions(uuid)','execute')
  and not has_function_privilege('anon','public.resolve_terminal_exception(uuid,text,text)','execute')
  and not has_table_privilege('authenticated','smarter_dog_private.terminal_exceptions','update'),
  'anonymous users cannot access reviews and app users cannot directly write decisions');
-- Simulate a decision the following London day without advancing the clock.
update public.square_terminal_checkouts
  set applied_at = ((now() at time zone 'Europe/London')::date - 1 + time '23:59') at time zone 'Europe/London'
  where id = (select id from low);
grant select on attempt, low to authenticated;
set local request.jwt.claims='{"sub":"29500000-0000-4000-8000-000000000002","role":"authenticated"}';
set local role authenticated;
select throws_ok($$select public.staff_terminal_exceptions()$$,'42501',null,'customer cannot read the queue');
select throws_ok($$select public.resolve_terminal_exception((select id from attempt),'accepted_actual','Checked')$$,
  '42501',null,'customer cannot resolve a difference');
set local request.jwt.claims='{"sub":"29500000-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select count(*) from jsonb_array_elements(public.staff_terminal_exceptions()) x
  where x->>'checkoutId' = (select id::text from attempt) and x->>'outcome' is null
   and (x->>'requestedPence')::int=4700 and (x->>'takenPence')::int=4800),
   1::bigint, 'reload returns one review with both figures');
select throws_ok($$select public.resolve_terminal_exception((select id from attempt),'accepted_actual','  ')$$,
  '22023',null,'review requires a note');
select throws_ok($$select public.resolve_terminal_exception((select id from attempt),'reconciled','Checked')$$,
  '22023',null,'a second tender decision cannot accept a difference');
create temp view disputed_receipts as
  select x from jsonb_array_elements(public.staff_checkout_receipts(
    (now() at time zone 'Europe/London')::date - 1,(now() at time zone 'Europe/London')::date)) x
  where x->>'bookingId' in ('29500000-0000-4000-8000-000000000030','29500000-0000-4000-8000-000000000032');
select results_eq($$select x->>'kind',x->>'method',x->>'evidence',(x->>'amount')::numeric
                     from disputed_receipts order by (x->>'amount')::numeric$$,
  $$values ('terminal'::text,'card'::text,'verified'::text,46::numeric),('terminal','card','verified',48)$$,
  'the pending decisions account for actual receipts once, not two £47 requests');
create temp table first_decision as select public.resolve_terminal_exception(
  (select id from attempt),'accepted_actual','Checked receipt and agreed actual amount') as result;
select ok((select result->>'reviewedBy'='29500000-0000-4000-8000-000000000001'
  and result->>'reviewedAt' is not null and result->>'outcome'='accepted_actual' from first_decision),
  'review stores the authenticated reviewer, time and outcome');
select is(public.resolve_terminal_exception((select id from attempt),'accepted_actual','Checked receipt and agreed actual amount'),
  (select result from first_decision), 'a lost response can be recovered without another decision');
select throws_ok($$select public.resolve_terminal_exception((select id from attempt),'accepted_actual','Change result')$$,
  'P0001','terminal_already_reviewed','a different decision cannot replace the first');
select is(public.resolve_terminal_exception((select id from low),'accepted_actual','Reviewed short payment')->>'outcome',
  'accepted_actual','a reviewed short payment can complete');
select results_eq($$select paid_amount,payment,payment_method,status from public.bookings
  where id in ('29500000-0000-4000-8000-000000000030','29500000-0000-4000-8000-000000000032') order by paid_amount$$,
  $$values (46::numeric,'Paid in Full'::text,'card'::text,'Completed'::text),(48,'Paid in Full','card','Completed')$$,
  'only the verified amounts are written on acceptance');
select is((select count(*) from public.booking_payment_history
  where booking_id='29500000-0000-4000-8000-000000000030' and operation='UPDATE'
    and (after_values->>'paid_amount')::numeric=48),1::bigint,'one attributable booking payment change');
select is((select sum((x->>'amount')::numeric) from disputed_receipts),94::numeric,
  'reviewed receipts are not duplicated as balances');
select is((select (x->>'day')::date from disputed_receipts where x->>'checkoutId'=(select id::text from low)),
  (now() at time zone 'Europe/London')::date - 1,'review cannot re-date yesterday’s receipt');
select is((select (paid_at at time zone 'Europe/London')::date from public.bookings
   where id='29500000-0000-4000-8000-000000000032'),
   (now() at time zone 'Europe/London')::date - 1,'the booking keeps the original receipt date');
select is(jsonb_array_length(public.staff_terminal_exceptions('29500000-0000-4000-8000-000000000030')),
  1,'reviewed evidence remains in the booking history');
select is((select count(*) from jsonb_array_elements(public.staff_terminal_exceptions()) x
  where x->>'checkoutId' in (select id::text from attempt union all select id::text from low)),0::bigint,
  'reviewed differences leave the open queue');
reset role;
select is(public.record_square_terminal_checkout((select id from attempt),'sq_a','COMPLETED','pay_a',4800,'')->>'outcome',
  'amount_mismatch','a replay after acceptance preserves original evidence');

-- A local cancel then a verified late COMPLETED still reaches the booking.
create temp table late as
  select public.begin_square_terminal_checkout(
    '29500000-0000-4000-8000-000000000031', 5000, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from late), '', 'CANCELED', '', null, 'cancelled before Square answered');
select is((public.record_square_terminal_checkout((select id from late), 'sq_l', 'COMPLETED', 'pay_l', 5000, ''))->>'outcome',
  'settled', 'a verified late COMPLETED still beats a local cancel');

select * from finish();
rollback;
