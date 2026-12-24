begin;
create extension if not exists pgtap with schema extensions;
select plan(44);

\ir fixtures/ensure_local_vault_secrets.psql

set local session_replication_role=replica;
insert into public.staff_profiles(user_id,role,display_name)
values ('29600000-0000-4000-8000-000000000001','staff','Till tester');
insert into public.humans(id,name,surname) values
 ('29600000-0000-4000-8000-000000000010','Hold','Owner');
insert into public.dogs(id,human_id,name,size) values
 ('29600000-0000-4000-8000-000000000020','29600000-0000-4000-8000-000000000010','Mabel','small');
insert into public.bookings(id,booking_date,slot,dog_id,size,service,status,payment) values
 ('29600000-0000-4000-8000-000000000030',current_date,'09:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000031',current_date,'09:30','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000032',current_date,'10:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000033',current_date,'10:30','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000034',current_date,'11:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000035',current_date,'11:30','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000036',current_date,'12:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up');
set local session_replication_role=origin;

create temp table attempt as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000030', 4700, 'dev', null) as id;
create temp table old_attempt as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000032', 4200, 'dev', null) as id;
update public.square_terminal_checkouts set created_at = now() - interval '11 minutes'
  where id = (select id from old_attempt);
-- Too soon: nobody can clear a payment Square may still be waiting on.
select is(public.confirm_square_terminal_checked((select id from attempt), '29600000-0000-4000-8000-000000000001'),
  'too_soon', 'staff cannot confirm a payment under ten minutes old');
select is(public.confirm_square_terminal_checked('29600000-0000-4000-8000-0000000000ff', null),
  'not_found', 'an unknown payment cannot be confirmed');

-- As a second member of staff would, through RLS.
set local request.jwt.claims='{"sub":"29600000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
prepare take_cash(uuid) as
  update public.bookings set status='Completed', payment='Paid in Full', payment_method='cash', paid_amount=47 where id=$1;
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000030')$$, 'P0001',
  'A card payment for this booking is still on the Terminal. Cancel it first. If it will not cancel, check the Terminal and confirm it on Today ten minutes after it was sent.',
  'cash is refused while the card is on the Terminal');
select lives_ok($$update public.bookings set notes='towel left behind' where id='29600000-0000-4000-8000-000000000030'$$,
  'the rest of the booking can still be edited');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'another booking is unaffected');
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000032')$$, 'P0001',
  'We still do not know whether the Terminal took this card payment. Check the Terminal, then confirm it on Today.',
  'after ten minutes cash is still refused until staff confirm they checked the Terminal');
reset role;
select throws_ok($$select public.begin_square_terminal_checkout(
  '29600000-0000-4000-8000-000000000032', 4200, 'dev', null)$$, 'P0001', null,
  'and so is sending the card again');
select is(public.confirm_square_terminal_checked((select id from old_attempt), '29600000-0000-4000-8000-000000000001'),
  'checked', 'staff confirm it was not paid on the Terminal');
select is(public.confirm_square_terminal_checked((select id from old_attempt), null),
  'checked', 'a second screen confirming changes nothing');
select ok((select staff_checked_at is not null and staff_checked_by = '29600000-0000-4000-8000-000000000001'
  from public.square_terminal_checkouts where id = (select id from old_attempt)), 'who confirmed is kept');
set local role authenticated;
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000032')$$, 'then cash is accepted');
reset role;

select is((select payment from public.bookings where id='29600000-0000-4000-8000-000000000030'),
  'Due at Pick-up', 'the refused cash was not recorded');

-- The refusal carries a stable code.
create function pg_temp.refusal_code(p_booking_id uuid) returns text language plpgsql as $f$
declare v text;
begin
  update public.bookings set payment='Paid in Full' where id=p_booking_id;
  return null;
exception when sqlstate 'P0001' then
  get stacked diagnostics v = pg_exception_detail;
  return v;
end $f$;
select is(pg_temp.refusal_code('29600000-0000-4000-8000-000000000030'), 'terminal_in_progress', 'with the code terminal_in_progress');

-- Square's own settlement is not held up.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_h', 'COMPLETED', 'pay_h', 4700, ''))->>'outcome',
  'settled', 'the Terminal payment itself still settles');
select is((select payment_method from public.bookings where id='29600000-0000-4000-8000-000000000030'), 'card', 'as card');

-- Once cancelled without timeout (empty, BUYER_CANCELED, SELLER_CANCELED), cash is accepted again.
update public.bookings set payment='Due at Pick-up', status='Ready for collection' where id='29600000-0000-4000-8000-000000000031';
create temp table cancelled_empty as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000031', 4700, 'dev', null) as id;
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'P0001', null, 'held while waiting');
select public.record_square_terminal_checkout((select id from cancelled_empty), 'sq_c', 'CANCELED', '', null, '');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'cash is accepted once the card is cancelled with empty reason');

update public.bookings set payment='Due at Pick-up', status='Ready for collection' where id='29600000-0000-4000-8000-000000000031';
create temp table cancelled_buyer as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000031', 4700, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from cancelled_buyer), 'sq_b', 'CANCELED', '', null, 'cancelled: BUYER_CANCELED');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'cash is accepted once the customer cancels');

update public.bookings set payment='Due at Pick-up', status='Ready for collection' where id='29600000-0000-4000-8000-000000000031';
create temp table cancelled_seller as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000031', 4700, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from cancelled_seller), 'sq_s', 'CANCELED', '', null, 'cancelled: SELLER_CANCELED');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'cash is accepted once staff cancel');

-- TIMED_OUT under 10 minutes retains the hold for both cash and a second Card attempt.
create temp table timed_out_fresh as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000033', 4800, 'dev', null) as id;
create temp table timed_out_reply as
  select public.record_square_terminal_checkout(
    (select id from timed_out_fresh), 'sq_to_1', 'CANCELED', '', null, 'cancelled: TIMED_OUT') as res;
update public.square_terminal_checkouts set created_at = now() - interval '5 minutes'
  where id = (select id from timed_out_fresh);

select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000033')$$, 'P0001',
  'A card payment for this booking timed out on the Terminal and may still go through. Check the Terminal, then confirm it on Today ten minutes after it was sent.',
  'cash is refused while a TIMED_OUT attempt is under ten minutes old');
select is(pg_temp.refusal_code('29600000-0000-4000-8000-000000000033'), 'terminal_in_progress',
  'TIMED_OUT hold carries detail code terminal_in_progress');
select throws_ok($$select public.begin_square_terminal_checkout(
  '29600000-0000-4000-8000-000000000033', 4800, 'dev', null)$$, 'P0001',
  'A card payment for this booking timed out on the Terminal and may still go through. Check the Terminal, then confirm it on Today ten minutes after it was sent.',
  'a second Terminal Card press is refused while TIMED_OUT is under ten minutes old');
select ok(
  ((select res from timed_out_reply) ? 'error')
  and ((select res from timed_out_reply) ? 'created_at')
  and ((select res from timed_out_reply)->>'error') = 'cancelled: TIMED_OUT'
  and nullif((select res from timed_out_reply)->>'created_at', '') is not null,
  'record_square_terminal_checkout returns error and created_at');

-- Error markers cannot be wiped by later non-COMPLETED polls.
select public.record_square_terminal_checkout(
  (select id from timed_out_fresh), 'sq_to_1', '', '', null, 'square_unreachable');
select results_eq(
  $$select status, error from public.square_terminal_checkouts where id = (select id from timed_out_fresh)$$,
  $$values ('CANCELED'::text, 'cancelled: TIMED_OUT'::text)$$,
  'stale square_unreachable does not overwrite cancelled: TIMED_OUT');
select public.record_square_terminal_checkout(
  (select id from timed_out_fresh), 'sq_to_1', 'CANCELED', '', null, 'cancelled: SELLER_CANCELED');
select results_eq(
  $$select status, error from public.square_terminal_checkouts where id = (select id from timed_out_fresh)$$,
  $$values ('CANCELED'::text, 'cancelled: TIMED_OUT'::text)$$,
  'later SELLER_CANCELED does not downgrade cancelled: TIMED_OUT');

-- Verified late COMPLETED after TIMED_OUT still settles the booking.
select is((public.record_square_terminal_checkout(
  (select id from timed_out_fresh), 'sq_to_1', 'COMPLETED', 'pay_to_1', 4800, ''))->>'outcome',
  'settled', 'verified late COMPLETED after TIMED_OUT settles');
select results_eq(
  $$select payment, payment_method, paid_amount, status from public.bookings where id='29600000-0000-4000-8000-000000000033'$$,
  $$values ('Paid in Full'::text, 'card'::text, 48::numeric, 'Completed'::text)$$,
  'booking row reflects the late card payment after TIMED_OUT');

-- Aged TIMED_OUT (>10 min) releases cash once confirmed; subsequent late COMPLETED records already_paid and keeps cash.
create temp table timed_out_old as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000034', 4700, 'dev', null) as id;
select public.record_square_terminal_checkout(
  (select id from timed_out_old), 'sq_to_old', 'CANCELED', '', null, 'cancelled: TIMED_OUT');
update public.square_terminal_checkouts set created_at = now() - interval '11 minutes'
  where id = (select id from timed_out_old);
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000034')$$, 'P0001', null,
  'cash is refused after a TIMED_OUT attempt passes ten minutes unconfirmed');
select is(public.confirm_square_terminal_checked((select id from timed_out_old), null), 'checked', 'staff confirm the timed-out one');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000034')$$,
  'cash succeeds once staff confirm a TIMED_OUT attempt');
select is((public.record_square_terminal_checkout(
  (select id from timed_out_old), 'sq_to_old', 'COMPLETED', 'pay_to_old', 4700, ''))->>'outcome',
  'already_paid', 'late COMPLETED on aged TIMED_OUT after cash is flagged already_paid');
select results_eq(
  $$select payment, payment_method, paid_amount, status from public.bookings where id='29600000-0000-4000-8000-000000000034'$$,
  $$values ('Paid in Full'::text, 'cash'::text, 47::numeric, 'Completed'::text)$$,
  'booking row keeps the cash payment');

-- Aged IN_PROGRESS (>10 min) auto-expires to FAILED with expired: prefix on next begin,
-- preserving any prior diagnostic error and resisting non-COMPLETED downgrades.
create temp table aged_with_error as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000035', 4600, 'dev', null) as id;
select public.record_square_terminal_checkout(
  (select id from aged_with_error), 'sq_age_err', 'IN_PROGRESS', '', null, 'square_unreachable');
update public.square_terminal_checkouts set created_at = now() - interval '11 minutes'
  where id = (select id from aged_with_error);
select public.confirm_square_terminal_checked((select id from aged_with_error), null);
select public.begin_square_terminal_checkout('29600000-0000-4000-8000-000000000035', 4600, 'dev', null);

create temp table aged_empty_error as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000036', 4500, 'dev', null) as id;
select public.record_square_terminal_checkout(
  (select id from aged_empty_error), 'sq_age_empty', 'IN_PROGRESS', '', null, '');
update public.square_terminal_checkouts set created_at = now() - interval '11 minutes'
  where id = (select id from aged_empty_error);
select public.confirm_square_terminal_checked((select id from aged_empty_error), null);
select public.begin_square_terminal_checkout('29600000-0000-4000-8000-000000000036', 4500, 'dev', null);

select results_eq(
  $$select status, error from public.square_terminal_checkouts where id = (select id from aged_empty_error)$$,
  $$values ('FAILED'::text, 'expired: hold exceeded 10 minutes'::text)$$,
  'aged IN_PROGRESS with empty error lazily expires to FAILED with expired: prefix');
select results_eq(
  $$select status, error from public.square_terminal_checkouts where id = (select id from aged_with_error)$$,
  $$values ('FAILED'::text, 'expired: hold exceeded 10 minutes (square_unreachable)'::text)$$,
  'aged IN_PROGRESS with prior error keeps expired: prefix and prior diagnostic');

-- Non-COMPLETED record calls must not revert or overwrite an expired FAILED row.
select public.record_square_terminal_checkout(
  (select id from aged_with_error), 'sq_age_err', 'CANCELED', '', null, 'cancelled: SELLER_CANCELED');
select public.record_square_terminal_checkout(
  (select id from aged_with_error), 'sq_age_err', 'IN_PROGRESS', '', null, 'square_unreachable');
select results_eq(
  $$select status, error from public.square_terminal_checkouts where id = (select id from aged_with_error)$$,
  $$values ('FAILED'::text, 'expired: hold exceeded 10 minutes (square_unreachable)'::text)$$,
  'non-COMPLETED record does not downgrade expired FAILED row or overwrite its error');

-- A non-COMPLETED settling marker must never bypass the hold trigger.
select set_config('app.square_terminal_settling_checkout', (select id::text from aged_with_error), true);
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000035')$$, 'P0001',
  'A card payment for this booking is still on the Terminal. Cancel it first. If it will not cancel, check the Terminal and confirm it on Today ten minutes after it was sent.',
  'settling marker fails closed when the referenced attempt is not COMPLETED');
select set_config('app.square_terminal_settling_checkout', '', true);

-- Verified late COMPLETED still settles an expired attempt when the booking is unpaid,
-- even while a replacement PENDING attempt is open.
select is((public.record_square_terminal_checkout(
  (select id from aged_with_error), 'sq_age_err', 'COMPLETED', 'pay_age_err', 4600, ''))->>'outcome',
  'settled', 'late verified COMPLETED on expired attempt settles unpaid booking');
select is(coalesce(current_setting('app.square_terminal_settling_checkout', true), ''), '',
  'settling marker is cleared after settlement');
select results_eq(
  $$select payment, payment_method, paid_amount, status from public.bookings where id='29600000-0000-4000-8000-000000000035'$$,
  $$values ('Paid in Full'::text, 'card'::text, 46::numeric, 'Completed'::text)$$,
  'booking row reflects the late card payment on the expired attempt');

select is(public.confirm_square_terminal_checked((select id from aged_with_error), null),
  'resolved', 'a payment Square has settled cannot be confirmed as unpaid');

-- Today only offers the check for a dog that is ready to go home, so an
-- unconfirmed attempt must not lock the payment of a booking in any other state.
update public.bookings set status='Ready for collection', payment='Due at Pick-up' where id='29600000-0000-4000-8000-000000000031';
create temp table left_ready as
  select public.begin_square_terminal_checkout('29600000-0000-4000-8000-000000000031', 4700, 'dev', null) as id;
update public.square_terminal_checkouts set created_at = now() - interval '11 minutes' where id = (select id from left_ready);
update public.bookings set status='Completed' where id='29600000-0000-4000-8000-000000000031';
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$,
  'an old unconfirmed attempt never locks a booking that has left Ready for collection');

select ok(not has_function_privilege('authenticated','public.confirm_square_terminal_checked(uuid,uuid)','execute'),
  'staff confirm through the Edge Function only');
select ok(not has_function_privilege('authenticated','public.hold_payment_while_on_terminal()','execute'),
  'the trigger function cannot be called directly');
select ok(
  not has_function_privilege('authenticated','public.begin_square_terminal_checkout(uuid,integer,text,uuid)','execute')
  and not has_function_privilege('authenticated','public.record_square_terminal_checkout(uuid,text,text,text,integer,text)','execute'),
  'begin and record remain service_role only');

select * from finish();
rollback;
