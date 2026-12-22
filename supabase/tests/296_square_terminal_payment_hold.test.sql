begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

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
 ('29600000-0000-4000-8000-000000000032',current_date,'10:00','29600000-0000-4000-8000-000000000020','small','full-groom','Ready for collection','Due at Pick-up');
set local session_replication_role=origin;

create temp table attempt as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000030', 4700, 'dev', null) as id;
create temp table old_attempt as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000032', 4200, 'dev', null) as id;
update public.square_terminal_checkouts set created_at = now() - interval '11 minutes'
  where id = (select id from old_attempt);

-- As a second member of staff would, through RLS.
set local request.jwt.claims='{"sub":"29600000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
prepare take_cash(uuid) as
  update public.bookings set status='Completed', payment='Paid in Full', payment_method='cash', paid_amount=47 where id=$1;
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000030')$$, 'P0001',
  'A card payment for this booking is still on the Terminal. Cancel it first. If it will not cancel, try again ten minutes after it was sent.',
  'cash is refused while the card is on the Terminal');
select lives_ok($$update public.bookings set notes='towel left behind' where id='29600000-0000-4000-8000-000000000030'$$,
  'the rest of the booking can still be edited');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'another booking is unaffected');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000032')$$,
  'an attempt too old to still be on the Terminal does not strand the till');
reset role;

select is((select payment from public.bookings where id='29600000-0000-4000-8000-000000000030'),
  'Due at Pick-up', 'the refused cash was not recorded');

-- The refusal carries a stable code.
create function pg_temp.refusal_code() returns text language plpgsql as $f$
declare v text;
begin
  update public.bookings set payment='Paid in Full' where id='29600000-0000-4000-8000-000000000030';
  return null;
exception when sqlstate 'P0001' then
  get stacked diagnostics v = pg_exception_detail;
  return v;
end $f$;
select is(pg_temp.refusal_code(), 'terminal_in_progress', 'with the code terminal_in_progress');

-- Square's own settlement is not held up.
select is((public.record_square_terminal_checkout((select id from attempt), 'sq_h', 'COMPLETED', 'pay_h', 4700, ''))->>'outcome',
  'settled', 'the Terminal payment itself still settles');
select is((select payment_method from public.bookings where id='29600000-0000-4000-8000-000000000030'), 'card', 'as card');

-- Once cancelled, cash is accepted again.
update public.bookings set payment='Due at Pick-up', status='Ready for collection' where id='29600000-0000-4000-8000-000000000031';
create temp table cancelled as
  select public.begin_square_terminal_checkout(
    '29600000-0000-4000-8000-000000000031', 4700, 'dev', null) as id;
select throws_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'P0001', null, 'held while waiting');
select public.record_square_terminal_checkout((select id from cancelled), 'sq_c', 'CANCELED', '', null, '');
select lives_ok($$execute take_cash('29600000-0000-4000-8000-000000000031')$$, 'cash is accepted once the card is cancelled');

select ok(not has_function_privilege('authenticated','public.hold_payment_while_on_terminal()','execute'),
  'the trigger function cannot be called directly');

select * from finish();
rollback;
