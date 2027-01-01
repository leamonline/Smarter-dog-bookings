begin;
create extension if not exists pgtap with schema extensions;
select plan(72);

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
 ('29600000-0000-4000-8000-000000000036',current_date,'12:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000037',current_date,'12:30','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000038',current_date,'13:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000039',current_date,'13:30','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up'),
 ('29600000-0000-4000-8000-000000000040',current_date,'14:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up');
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
    '29600000-0000-4000-8000-000000000030', 4700, 'dev', null) as id;
create temp table old_attempt as
  select pg_temp.historical_attempt(
    '29600000-0000-4000-8000-000000000032', 4200, 'dev', null) as id;
update public.square_terminal_checkouts set created_at = now() - interval '11 minutes'
  where id = (select id from old_attempt);
-- Too soon: nobody can clear a payment Square may still be waiting on.
select throws_ok($$select public.confirm_square_terminal_checked((select id from attempt), '29600000-0000-4000-8000-000000000001')$$,
  'P0001', 'A staff check is not provider confirmation. The payment remains unresolved.', 'staff cannot clear a fresh uncertain payment');
select is(public.confirm_square_terminal_checked('29600000-0000-4000-8000-0000000000ff', null),
  'not_found', 'an unknown payment cannot be confirmed');

-- As a second member of staff would, through RLS.
set local request.jwt.claims='{"sub":"29600000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
prepare take_cash(uuid) as
  update public.bookings set status='Completed', payment='Paid in Full', payment_method='cash', paid_amount=47 where id=$1;
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000030')$$, 'P0001',
  'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.',
  'cash is refused while the card is on the Terminal');
select lives_ok($$update public.bookings set notes='towel left behind' where id='29600000-0000-4000-8000-000000000030'$$,
  'the rest of the booking can still be edited');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'another booking is unaffected');
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000032')$$, 'P0001',
  'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.',
  'after ten minutes cash is still refused');
reset role;
select throws_ok($$select public.begin_square_terminal_checkout(
  '29600000-0000-4000-8000-000000000032', 4200, 'dev', null)$$, 'P0001', null,
  'and so is sending the card again');
select throws_ok($$select public.confirm_square_terminal_checked((select id from old_attempt), '29600000-0000-4000-8000-000000000001')$$,
  'P0001', 'A staff check is not provider confirmation. The payment remains unresolved.', 'staff cannot clear an aged uncertain payment');
select throws_ok($$select public.confirm_square_terminal_checked((select id from old_attempt), null)$$,
  'P0001', 'A staff check is not provider confirmation. The payment remains unresolved.', 'a second screen cannot clear it either');
select ok((select staff_checked_at is null and staff_checked_by is null
  from public.square_terminal_checkouts where id=(select id from old_attempt)), 'denied checks record no clearance');
-- A legacy staff-check timestamp is audit evidence only.
update public.square_terminal_checkouts set staff_checked_at=now(), staff_checked_by='29600000-0000-4000-8000-000000000001'
where id=(select id from old_attempt);
set local role authenticated;
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000032')$$, 'P0001', 'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.', 'historically checked attempts still hold cash');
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

-- All cancellations remain unresolved in temporary containment, even those
-- with a buyer/seller reason; do not infer absence of a completed Payment.
create temp table cancelled_empty as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000037', 4700, 'dev', null) as id;
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000037')$$, 'P0001', null, 'held while waiting');
select public.record_square_terminal_checkout((select id from cancelled_empty), 'sq_c', 'CANCELED', '', null, '');
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000037')$$, 'P0001', 'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.', 'empty cancellation reason cannot release cash');

create temp table cancelled_buyer as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000038', 4700, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from cancelled_buyer), 'sq_b', 'CANCELED', '', null, 'cancelled: BUYER_CANCELED');
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000038')$$, 'P0001', 'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.', 'buyer cancellation cannot release cash');

create temp table cancelled_seller as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000039', 4700, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from cancelled_seller), 'sq_s', 'CANCELED', '', null, 'cancelled: SELLER_CANCELED');
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000039')$$, 'P0001', 'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.', 'seller cancellation cannot release cash');

-- TIMED_OUT under 10 minutes retains the hold for both cash and a second Card attempt.
create temp table timed_out_fresh as
  select pg_temp.historical_attempt(
    '29600000-0000-4000-8000-000000000033', 4800, 'dev', null) as id;
create temp table timed_out_reply as
  select public.record_square_terminal_checkout(
    (select id from timed_out_fresh), 'sq_to_1', 'CANCELED', '', null, 'cancelled: TIMED_OUT') as res;
update public.square_terminal_checkouts set created_at = now() - interval '5 minutes'
  where id = (select id from timed_out_fresh);

select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000033')$$, 'P0001',
  'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.',
  'cash is refused while a TIMED_OUT attempt is under ten minutes old');
select is(pg_temp.refusal_code('29600000-0000-4000-8000-000000000033'), 'terminal_in_progress',
  'TIMED_OUT hold carries detail code terminal_in_progress');
select throws_ok($$select public.begin_square_terminal_checkout(
  '29600000-0000-4000-8000-000000000033', 4800, 'dev', null)$$, 'P0001',
  'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.',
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

-- Old timeout remains held even when a staff member had checked it before containment.
create temp table timed_out_old as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000034', 4700, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from timed_out_old), 'sq_to_old', 'CANCELED', '', null, 'cancelled: TIMED_OUT');
update public.square_terminal_checkouts set created_at=now()-interval '11 minutes', staff_checked_at=now()
where id=(select id from timed_out_old);
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000034')$$, 'P0001', null, 'aged previously checked timeout still holds cash');
select throws_ok($$select public.confirm_square_terminal_checked((select id from timed_out_old), null)$$,
  'P0001', 'A staff check is not provider confirmation. The payment remains unresolved.', 'staff cannot release an aged timeout');
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000034')$$, 'P0001', 'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.', 'cash remains blocked after a refused check');
select is((public.record_square_terminal_checkout((select id from timed_out_old), 'sq_to_old', 'COMPLETED', 'pay_to_old', 4800, ''))->>'outcome',
  'settled', 'late verified COMPLETED on aged TIMED_OUT settles');
select results_eq(
  $$select payment, payment_method, paid_amount, status from public.bookings where id='29600000-0000-4000-8000-000000000034'$$,
  $$values ('Paid in Full'::text, 'card'::text, 48::numeric, 'Completed'::text)$$,
  'booking row records the verified late card payment rather than cash');

-- Seed historical expired rows exactly as earlier versions wrote them.
create temp table aged_with_error as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000035', 4600, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from aged_with_error), 'sq_age_err', 'IN_PROGRESS', '', null, 'square_unreachable');
update public.square_terminal_checkouts set status='FAILED', created_at=now()-interval '11 minutes',
  error='expired: hold exceeded 10 minutes (square_unreachable)', staff_checked_at=now() where id=(select id from aged_with_error);

create temp table aged_empty_error as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000036', 4500, 'dev', null) as id;
select public.record_square_terminal_checkout((select id from aged_empty_error), 'sq_age_empty', 'IN_PROGRESS', '', null, '');
update public.square_terminal_checkouts set status='FAILED', created_at=now()-interval '11 minutes',
  error='expired: hold exceeded 10 minutes', staff_checked_at=now() where id=(select id from aged_empty_error);
select throws_ok($$select public.begin_square_terminal_checkout('29600000-0000-4000-8000-000000000035',4600,'dev',null)$$,
  'P0001','A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.','an expired attempt cannot start a replacement');
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000036')$$,
  'P0001','A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.','an expired attempt cannot take cash');
select results_eq(
  $$select status, error from public.square_terminal_checkouts where id = (select id from aged_empty_error)$$,
  $$values ('FAILED'::text, 'expired: hold exceeded 10 minutes'::text)$$,
  'historical expired marker remains intact');
select results_eq(
  $$select status, error from public.square_terminal_checkouts where id = (select id from aged_with_error)$$,
  $$values ('FAILED'::text, 'expired: hold exceeded 10 minutes (square_unreachable)'::text)$$,
  'historical expiry and diagnostic error remain intact');

-- A replacement admitted by the old system before containment is possible.
create temp table younger_replacement as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000035',4600,'dev',null) as id;
select public.record_square_terminal_checkout((select id from younger_replacement), 'sq_live', 'IN_PROGRESS', '', null, '');
select is((select count(*) from public.find_square_terminal_containment_attempt('29600000-0000-4000-8000-000000000035')),
  2::bigint, 'both the historical hold and live replacement are discoverable');
select is((select count(*) from public.list_square_terminal_containment_attempts()
  where booking_id='29600000-0000-4000-8000-000000000035'),
  2::bigint, 'open listing keeps both attempts');

-- The replacement settles first, then the older checkout charges too.
create temp table first_paid as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000036',4500,'dev',null) as id;
select public.record_square_terminal_checkout((select id from first_paid), 'sq_first', 'COMPLETED', 'pay_first', 4500, '');
select is(public.record_square_terminal_checkout((select id from aged_empty_error),
  'sq_age_empty', 'COMPLETED', 'pay_duplicate', 4500, '')->>'outcome',
  'already_paid', 'the older payment is a duplicate');
select is((select id from public.find_square_terminal_containment_attempt('29600000-0000-4000-8000-000000000036')
  where outcome='already_paid'), (select id from aged_empty_error), 'find preserves the older refund warning');
select is((select id from public.list_square_terminal_containment_attempts()
  where booking_id='29600000-0000-4000-8000-000000000036'), (select id from aged_empty_error),
  'reopening after both charges complete surfaces the duplicate even without a hold');
select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000036',4500,'dev',null);
select is((select count(*) from public.list_square_terminal_containment_attempts()
  where booking_id='29600000-0000-4000-8000-000000000036' and outcome='already_paid'),
  1::bigint, 'a simultaneous hold does not mask the refund warning');

select ok(not has_function_privilege('authenticated','public.confirm_square_terminal_refund(uuid,uuid)','execute')
  and not has_function_privilege('anon','public.confirm_square_terminal_refund(uuid,uuid)','execute'),
  'refund confirmations require the staff Edge handler');
select ok(not public.confirm_square_terminal_refund((select id from first_paid),'29600000-0000-4000-8000-000000000001'),
  'cannot confirm the ordinary settlement as a duplicate');
select ok(public.confirm_square_terminal_refund((select id from aged_empty_error),'29600000-0000-4000-8000-000000000001'),
  'staff can confirm the specific external refund');
select ok((select refund_confirmed_at is not null and refund_confirmed_by='29600000-0000-4000-8000-000000000001'
  and outcome='already_paid' and status='COMPLETED' from public.square_terminal_checkouts where id=(select id from aged_empty_error)),
  'refund attestation preserves the payment history');
select public.confirm_square_terminal_refund((select id from aged_empty_error),'29600000-0000-4000-8000-000000000002');
select public.record_square_terminal_checkout((select id from aged_empty_error),
  'sq_age_empty', 'COMPLETED', 'pay_duplicate', 4500, '');
select ok((select refund_confirmed_by='29600000-0000-4000-8000-000000000001'
  from public.square_terminal_checkouts where id=(select id from aged_empty_error)),
  'repeated confirmation and webhook delivery preserve the first staff confirmation');
select is((select status from public.list_square_terminal_containment_attempts()
  where booking_id='29600000-0000-4000-8000-000000000036'),'PENDING','only the warning disappears, the hold remains');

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
  'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.',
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

-- A booking that left Ready for collection still cannot take another payment.
create temp table left_ready as
  select pg_temp.historical_attempt('29600000-0000-4000-8000-000000000040', 4700, 'dev', null) as id;
update public.square_terminal_checkouts set created_at=now()-interval '11 minutes' where id=(select id from left_ready);
update public.bookings set status='Completed' where id='29600000-0000-4000-8000-000000000040';
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000040')$$, 'P0001','A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.',
  'leaving Ready for collection does not release the hold');
select is((select id from public.find_square_terminal_containment_attempt('29600000-0000-4000-8000-000000000035') where status <> 'COMPLETED'),
  (select id from younger_replacement), 'unresolved replacement remains visible after older payment completes');
select is((select id from public.list_square_terminal_containment_attempts() where booking_id='29600000-0000-4000-8000-000000000035'),
  (select id from younger_replacement), 'open listing also chooses unresolved replacement');

select public.record_square_terminal_checkout((select id from younger_replacement), 'sq_live', 'CANCEL_REQUESTED', '', null, '');
select is(public.record_square_terminal_checkout((select id from younger_replacement), 'sq_live', 'PENDING', '', null, '')->>'status',
  'CANCEL_REQUESTED','stale pending webhook cannot undo cancellation');
select is(public.record_square_terminal_checkout((select id from younger_replacement), 'sq_live', 'IN_PROGRESS', '', null, '')->>'status',
  'CANCEL_REQUESTED','stale in-progress status cannot undo cancellation');
select is((select status from public.square_terminal_checkouts where id=(select id from younger_replacement)),
  'CANCEL_REQUESTED','the protected status is durable');
select is(public.record_square_terminal_checkout((select id from younger_replacement), 'sq_live', 'CANCELED', '', null, '')->>'status',
  'CANCELED','authoritative cancellation still wins');

select is((select count(*) from public.find_square_terminal_containment_attempt('29600000-0000-4000-8000-000000000031')),
  0::bigint, 'unaffected booking has no recovery row');
select ok(not has_function_privilege('authenticated','public.find_square_terminal_containment_attempt(uuid)','execute')
  and not has_function_privilege('authenticated','public.list_square_terminal_containment_attempts()','execute'),
  'containment lookups are not directly callable by authenticated clients');
-- A concurrent stale manual checkout can reach a booking after Square settled.
-- Paid in Full -> Paid in Full must not overwrite its payment method or amount.
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000030')$$,'P0001',
  'A Terminal payment is already recorded. Reconcile it before taking another payment.',
  'a stale manual cash write cannot replace a verified Terminal settlement');
select results_eq(
  $$select payment, payment_method, paid_amount, status from public.bookings where id='29600000-0000-4000-8000-000000000030'$$,
  $$values ('Paid in Full'::text, 'card'::text, 47::numeric, 'Completed'::text)$$,
  'the verified card method and amount remain intact');
select lives_ok($$update public.bookings set notes='collected' where id='29600000-0000-4000-8000-000000000030'$$,
  'ordinary non-payment edits remain allowed after Terminal settlement');
select throws_ok($$update public.bookings set paid_amount=49 where id='29600000-0000-4000-8000-000000000030'$$,
  'P0001','A Terminal payment is already recorded. Reconcile it before taking another payment.',
  'changing only the amount cannot overwrite a verified Terminal settlement');
select lives_ok($$update public.bookings set payment='Paid in Full',payment_method='card',paid_amount=47 where id='29600000-0000-4000-8000-000000000030'$$,
  'an identical payment projection is idempotent');
-- Undo must not permit a new payment to a completed Terminal booking.
update public.bookings set payment='Due at Pick-up',status='Ready for collection' where id='29600000-0000-4000-8000-000000000030';
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000030')$$,'P0001',
  'A Terminal payment is already recorded. Reconcile it before taking another payment.',
  'historical completed attempt prevents a new tender after Undo');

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
