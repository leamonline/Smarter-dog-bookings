-- #1652. Everything, including pg_net's transactional queue, rolls back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
\ir fixtures/ensure_local_vault_secrets.psql

select is(smarter_dog_private.deposit_window('2030-01-08 09:00Z','2030-01-07 09:00Z','2030-01-07 14:59Z'),
  'wait','one minute remains');
select is(smarter_dog_private.deposit_window('2030-01-08 09:00Z','2030-01-07 09:00Z','2030-01-07 15:00Z'),
  'recheck','exactly six hours requires a final check');
select is(smarter_dog_private.deposit_window('2030-01-07 13:00Z',null,'2030-01-07 09:00Z'),
  'refer','an appointment at 13:00 today cannot have the full grace period');
select is(smarter_dog_private.deposit_window('2030-01-08 09:00Z',null,'2030-01-07 15:00Z'),
  'unconfirmed','without delivery no amount of time suffices');
select is((select count(*)::int from cron.job where jobname='deposit-auto-release'),1,
  'only one overdue sweep remains');
select ok((select command like '%run_legacy_deposit_auto_release%' from cron.job
           where jobname='deposit-auto-release'), 'no inline cancellation job');
select ok(not has_function_privilege('authenticated','public.deposit_reminder_event(text,jsonb)','execute')
  and not has_function_privilege('anon','public.run_legacy_deposit_auto_release()','execute')
  and has_function_privilege('service_role','public.deposit_reminder_event(text,jsonb)','execute'),
  'no client can assert delivery or run the job');
select ok(not has_table_privilege('authenticated','smarter_dog_private.deposit_reminders','select'),
  'case state is private');

insert into public.salon_config(settings) select '{}'::jsonb where not exists(select from public.salon_config);
update public.salon_config set settings=coalesce(settings,'{}')-'depositBank';

create function pg_temp.fixture(n integer) returns uuid language sql immutable as $$
  select ('30000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid
$$;
set local session_replication_role=replica;
insert into auth.users(id) values(pg_temp.fixture(71)),(pg_temp.fixture(72));
insert into public.staff_profiles(user_id,role,display_name) values(pg_temp.fixture(72),'owner','Synthetic');
insert into public.humans(id,name,surname,phone,customer_user_id,sms_opted_out)
values(pg_temp.fixture(50),'Synthetic','Deposit','07700'||'900300',pg_temp.fixture(71),false);
insert into public.dogs(id,human_id,name,size)
select pg_temp.fixture(100+n),pg_temp.fixture(50),'Synthetic '||n,'small' from generate_series(1,17) n;
-- One real legacy visit per obligation except the paid sibling in row 2.
insert into public.bookings(id,booking_date,slot,dog_id,size,service,status,payment,deposit_required,
                          deposit_reference,deposit_due_by,visit_id)
select pg_temp.fixture(n),day,'09:00',pg_temp.fixture(100+n),'small','full-groom',
       case when n in (1,3) then 'Reconfirmed' else 'Booked' end,
       case when n=2 then 'Deposit Paid' else 'Due at Pick-up' end,n<>4,
       'SDG-TEST',now()-interval '1 minute',
       public.find_or_create_legacy_visit(pg_temp.fixture(50),day,'test-'||case when n=2 then 1 else n end)
from generate_series(1,17) n
cross join lateral (select case when n=5 then current_date-1 else
  date_trunc('week',current_date)::date+14+7*(case when n=2 then 1 else n end) end as day) dates;
update public.bookings set deposit_received_at=now()-interval '1 hour',deposit_amount=10 where id=pg_temp.fixture(2);
update public.booking_visits set runtime_generation='visit_v1',legacy_compat_key=null
 where id=(select visit_id from public.bookings where id=pg_temp.fixture(7));
insert into public.deposit_payments(booking_id,original_booking_id,human_id,amount_pence,currency,status,idempotency_key)
values(pg_temp.fixture(6),pg_temp.fixture(6),pg_temp.fixture(50),1000,'GBP','waived','test-waiver');
set local session_replication_role=origin;

create function pg_temp.step(n int,ev text) returns jsonb language sql as $$
  select smarter_dog_private.advance_deposit(pg_temp.fixture(n),ev)
$$;
create function pg_temp.case_id(n int) returns uuid language sql as $$
  select id from smarter_dog_private.deposit_reminders where booking_id=pg_temp.fixture(n)
$$;
create function pg_temp.event(n int,ev text) returns jsonb language sql as $$
  select public.deposit_reminder_event(ev,jsonb_build_object(
    'case',pg_temp.case_id(n),'phone','+44'||'7700900300','sid','test-sid-'||n))
$$;
create function pg_temp.state(n int) returns text language sql as $$
  select state from smarter_dog_private.deposit_reminders where booking_id=pg_temp.fixture(n)
$$;
create function pg_temp.deliver(n int) returns void language plpgsql as $$
begin
  perform pg_temp.event(n,'claim');
  perform pg_temp.event(n,'accepted');
  perform pg_temp.event(n,'delivered');
end;
$$;
select pg_temp.step(8,'tick');
select is(pg_temp.state(8),'review','disabled by default, holds and refers');
update smarter_dog_private.deposit_reminder_control set enabled=true;
select public.prepare_square_deposit_charge(pg_temp.fixture(3),pg_temp.fixture(71));
select is(public.run_legacy_deposit_auto_release(),0,'original deadline alone never releases');
select is(pg_temp.state(1),'queued','reconfirmed still owes one deposit');
select ok(pg_temp.case_id(2) is null and pg_temp.case_id(4) is null and pg_temp.case_id(6) is null,
  'settled sibling, exempt and waived are protected');
select ok(pg_temp.case_id(7) is null,'v1 not claimed while legacy is active');
select is(pg_temp.state(5),'review','too little time means review');
select is(pg_temp.state(3),'waiting','pending card payment waits');
select is(public.run_legacy_deposit_auto_release(),0,'repeated sweep does not cancel');
select is((select count(*)::int from public.salon_todos where id=pg_temp.case_id(3) and not done),1,
  'one actionable payment review');
select is((pg_temp.event(1,'claim')->>'claimed')::boolean,true,'one send claim');
select ok(not (pg_temp.event(1,'claim') ? 'claimed'),'duplicate job cannot send twice');
select pg_temp.event(1,'accepted');
select is(pg_temp.state(1),'submitted','acceptance alone is unconfirmed');
select public.deposit_reminder_event('delivered','{"sid":"test-sid-1","phone":"wrong"}');
select is(pg_temp.state(1),'submitted','wrong destination cannot start grace');
select pg_temp.event(1,'delivered');
select is(pg_temp.state(1),'grace','bound delivery starts grace');
update smarter_dog_private.deposit_reminders set delivered_at=clock_timestamp()-interval '5 hours 59 minutes'
 where id=pg_temp.case_id(1);
select pg_temp.event(1,'delivered');
select is(public.run_legacy_deposit_auto_release(),0,'14:59 after a 09:00 receipt holds');
select ok((select delivered_at < now()-interval '5 hours' from smarter_dog_private.deposit_reminders
           where id=pg_temp.case_id(1)),'duplicate callback did not shift grace');
update smarter_dog_private.deposit_reminders set delivered_at=clock_timestamp()-interval '6 hours' where id=pg_temp.case_id(1);
select is(public.run_legacy_deposit_auto_release(),1,'at six hours definitely unpaid releases once');
select is(public.run_legacy_deposit_auto_release(),0,'duplicate worker does not release twice');
select ok((select status='Cancelled' and cancellation_cause='system' from public.bookings where id=pg_temp.fixture(1)),
  'saved cancellation is a system event, never a customer strike');
select ok((select payment='Deposit Paid' and deposit_amount=10 and deposit_received_at is not null
           and status='Booked' from public.bookings where id=pg_temp.fixture(2)),
  'paid sibling and original receipt survive');
select pg_temp.event(9,'failed');
select is(pg_temp.state(9),'review','failed sender holds and escalates');
select pg_temp.event(10,'claim');
select pg_temp.event(10,'accepted');
update smarter_dog_private.deposit_reminders set submitted_at=now()-interval '20 minutes' where id=pg_temp.case_id(10);
select pg_temp.event(10,'delivered');
select is(pg_temp.state(10),'review','late evidence after missing receipt cannot retrospectively release');

select pg_temp.deliver(11);
select public.prepare_square_deposit_charge(pg_temp.fixture(11),pg_temp.fixture(71));
select pg_temp.step(11,'tick');
select is(pg_temp.state(11),'card_wait','in-flight card during grace is not a bank release task');
update smarter_dog_private.deposit_reminders set delivered_at=clock_timestamp()-interval '7 hours' where id=pg_temp.case_id(11);
select is(public.run_legacy_deposit_auto_release(),0,'no elapsed time proves card failure');
select public.settle_square_deposit_charge(id,'test-charge','COMPLETED',1000,'GBP',null)
  from public.deposit_payments where booking_id=pg_temp.fixture(11);
select public.settle_square_deposit_charge(id,'test-charge','COMPLETED',1000,'GBP',null)
  from public.deposit_payments where booking_id=pg_temp.fixture(11);
select pg_temp.step(11,'tick');
select ok((select status='Booked' and payment='Deposit Paid' and deposit_amount=10 and deposit_received_at is not null
 from public.bookings where id=pg_temp.fixture(11)) and pg_temp.state(11)='closed',
 'late success and replay preserve the slot and record payment once');
select public.settle_square_deposit_charge(id,null,'FAILED',null,null,'declined')
 from public.deposit_payments where booking_id=pg_temp.fixture(3);
select pg_temp.step(3,'tick');
select is(pg_temp.state(3),'queued','proven failure returns to overdue policy without charging again');

select pg_temp.deliver(12);
update public.bookings set slot='09:30' where id=pg_temp.fixture(12);
select pg_temp.step(12,'tick');
select is(pg_temp.state(12),'review','stale grace cannot cancel a moved appointment');
update public.humans set sms_opted_out=true where id=pg_temp.fixture(50);
select ok(not (pg_temp.event(13,'claim') ? 'claimed') and
  (select status='Booked' from public.bookings where id=pg_temp.fixture(13)), 'STOP after selection blocks dispatch');
update public.humans set sms_opted_out=false where id=pg_temp.fixture(50);

-- A configured transfer route requires real evidence at each boundary.
-- Use an empty configuration object, never bank details.
update public.salon_config set settings=jsonb_set(settings,'{depositBank}','{}');
delete from smarter_dog_private.deposit_reminders where booking_id=pg_temp.fixture(14);
select pg_temp.step(14,'tick');
select is(pg_temp.state(14),'bank_initial','no transfer receipt alone is insufficient');
select set_config('request.jwt.claims',jsonb_build_object('sub',pg_temp.fixture(71),'role','authenticated')::text,true);
select throws_ok($$select public.check_overdue_deposit_transfer(pg_temp.case_id(14),'bank_initial')$$,
  '42501','Staff only','customer cannot verify transfers');
select set_config('request.jwt.claims',jsonb_build_object('sub',pg_temp.fixture(72),'role','authenticated')::text,true);
select public.check_overdue_deposit_transfer(pg_temp.case_id(14),'bank_initial');
select pg_temp.deliver(14);
update smarter_dog_private.deposit_reminders set delivered_at=clock_timestamp()-interval '6 hours' where id=pg_temp.case_id(14);
select pg_temp.step(14,'tick');
select is(pg_temp.state(14),'bank_final','verify again at the end of grace');
update public.bookings set payment='Deposit Paid',deposit_amount=10 where id=pg_temp.fixture(14);
select public.check_overdue_deposit_transfer(pg_temp.case_id(14),'bank_final');
select ok((select status='Booked' and deposit_received_at is not null from public.bookings where id=pg_temp.fixture(14)),
  'concurrent transfer wins over a stale release action');

-- A positive final bank check releases automatically, never on the stale
-- initial phase. Both checks are recorded against the authenticated staff ID.
delete from smarter_dog_private.deposit_reminders where booking_id=pg_temp.fixture(16);
select pg_temp.step(16,'tick');
select public.check_overdue_deposit_transfer(pg_temp.case_id(16),'bank_initial');
select pg_temp.deliver(16);
update smarter_dog_private.deposit_reminders set delivered_at=now()-interval '7 hours' where id=pg_temp.case_id(16);
select pg_temp.step(16,'tick');
select public.check_overdue_deposit_transfer(pg_temp.case_id(16),'bank_initial');
select is(pg_temp.state(16),'bank_final','replaying the first check cannot authorise release');
select public.check_overdue_deposit_transfer(pg_temp.case_id(16),'bank_final');
select ok((select initial_checked_by=pg_temp.fixture(72) and final_checked_by=pg_temp.fixture(72)
              and state='released' from smarter_dog_private.deposit_reminders where id=pg_temp.case_id(16))
           and (select status='Cancelled' from public.bookings where id=pg_temp.fixture(16)),
          'verified absence at both checks releases the intended booking');
select is((select count(*)::int from public.salon_todos where id=pg_temp.case_id(16)),0,
  'a resolved task is removed');

-- Make both cases independently actionable BEFORE the simulated cut-over.
-- A failed precondition must not accidentally make this test green.
update public.salon_config set settings=settings-'depositBank';
select ok(pg_temp.event(15,'preview') ? 'phone','otherwise eligible action is available before activation');
select pg_temp.deliver(17);
update smarter_dog_private.deposit_reminders set delivered_at=clock_timestamp()-interval '7 hours'
  where booking_id=pg_temp.fixture(17);
select is(pg_temp.state(17),'grace','unpaid case at release boundary before activation');
select set_config('smarter_dog.booking_policy_latch','previous_day_1500_v1',true);
update public.booking_policy_versions set effective_at=now()-interval '1 day' where code='previous_day_1500_v1';
select is(public.run_legacy_deposit_auto_release(),0,'policy activation disables every legacy release');
select ok(not (pg_temp.event(15,'claim') ? 'claimed'),'activation also disables legacy sender');
select is(pg_temp.state(15),'queued','activation did not advance an eligible sender');
select ok((select status='Booked' from public.bookings where id=pg_temp.fixture(17))
  and pg_temp.state(17)='grace','activation preserves an otherwise releasable appointment');
select * from finish();
rollback;
