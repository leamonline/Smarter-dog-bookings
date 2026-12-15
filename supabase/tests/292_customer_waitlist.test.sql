begin;
create extension if not exists pgtap with schema extensions;
select plan(8);
alter table public.waitlist_entries disable trigger on_waitlist_insert;
set local session_replication_role=replica;
insert into public.humans(id,name,surname,customer_user_id) values
 ('10101010-0000-4000-8000-000000000001','Test','One','30101010-0000-4000-8000-000000000001'),
 ('10101010-0000-4000-8000-000000000002','Test','Two','30101010-0000-4000-8000-000000000002');
insert into public.dogs(id,human_id,name,size) values
 ('20101010-0000-4000-8000-000000000001','10101010-0000-4000-8000-000000000001','Test','small');
insert into public.day_settings(setting_date,is_open) values(current_date+7,true) on conflict(setting_date) do update set is_open=true;
set local session_replication_role=origin;
set local request.jwt.claims='{"sub":"30101010-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
insert into public.waitlist_entries(human_id,target_date,requested_services,preference,offered_until)
 values ('10101010-0000-4000-8000-000000000001',current_date+7,'{"20101010-0000-4000-8000-000000000001":"full-groom"}','Morning',now()+interval '3 days');
select is((select preference from public.waitlist_entries),'Morning','saved preference');
select is((select offered_until from public.waitlist_entries),null::timestamptz,'owner cannot forge a hold');
select throws_ok($$insert into public.waitlist_entries(human_id,target_date) values('10101010-0000-4000-8000-000000000001',current_date+7)$$,'23505','Already waiting for this date','duplicate refused');
update public.waitlist_entries set preference='Afternoon';
select is((select preference from public.waitlist_entries),'Afternoon','owner can edit');
select ok(not has_function_privilege('authenticated','public.offer_waitlist_entry(uuid,jsonb,jsonb,text)','execute'),'offer restricted');
set local request.jwt.claims='{"sub":"30101010-0000-4000-8000-000000000002","role":"authenticated"}';
select is((select count(*) from public.waitlist_entries),0::bigint,'other owner cannot see entry');
delete from public.waitlist_entries;
set local request.jwt.claims='{"sub":"30101010-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select count(*) from public.waitlist_entries),1::bigint,'other owner cannot remove it');
delete from public.waitlist_entries;
select is((select count(*) from public.waitlist_entries),0::bigint,'owner may leave');
select * from finish();
rollback;
