begin;
create extension if not exists pgtap with schema extensions;
select plan(14);
set local session_replication_role=replica;
insert into public.staff_profiles(user_id,role,display_name)
values ('29300000-0000-4000-8000-000000000001','staff','Care tester');
insert into public.humans(id,name,surname,customer_user_id) values
 ('29300000-0000-4000-8000-000000000010','Tester','One','29300000-0000-4000-8000-000000000002'),
 ('29300000-0000-4000-8000-000000000011','Tester','Two',null);
insert into public.dogs(id,human_id,name,size,groom_notes) values
 ('29300000-0000-4000-8000-000000000020','29300000-0000-4000-8000-000000000010','Luna','small','Existing'),
 ('29300000-0000-4000-8000-000000000021','29300000-0000-4000-8000-000000000011','Bella','small',null);
insert into public.bookings(id,booking_date,slot,dog_id,size,service,status) values
 ('29300000-0000-4000-8000-000000000030',current_date+7,'09:30','29300000-0000-4000-8000-000000000020','small','Full Groom','Booked'),
 ('29300000-0000-4000-8000-000000000031',current_date+7,'11:00','29300000-0000-4000-8000-000000000021','small','Full Groom','Booked'),
 ('29300000-0000-4000-8000-000000000032',current_date+8,'09:30','29300000-0000-4000-8000-000000000020','small','Full Groom','Cancelled');
insert into public.whatsapp_conversations(id,human_id,phone_e164)
 values ('29300000-0000-4000-8000-000000000040','29300000-0000-4000-8000-000000000010','+447700900293');
insert into public.whatsapp_messages(id,conversation_id,direction,role,content) values
 ('29300000-0000-4000-8000-000000000050','29300000-0000-4000-8000-000000000040','inbound','user','Long ears'),
 ('29300000-0000-4000-8000-000000000051','29300000-0000-4000-8000-000000000040','outbound','assistant','Okay');
insert into public.app_conversations(id,human_id) values
 ('29300000-0000-4000-8000-000000000060','29300000-0000-4000-8000-000000000010');
insert into public.app_messages(id,conversation_id,sender,body) values
 ('29300000-0000-4000-8000-000000000052','29300000-0000-4000-8000-000000000060','customer','Allergy');
set local session_replication_role=origin;

create function pg_temp.approve(dog int, message int, visit int, category text) returns void
language sql security invoker as $$
 insert into public.staff_dog_care (dog_id,source_message_id,booking_id,kind,body)
 values (('29300000-0000-4000-8000-0000000000'||dog)::uuid,
         ('29300000-0000-4000-8000-0000000000'||message)::uuid,
         ('29300000-0000-4000-8000-0000000000'||visit)::uuid, category, 'Staff wording');
$$;
set local request.jwt.claims='{"sub":"29300000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select throws_like($$select pg_temp.approve(21,50,null,'grooming')$$,'%row-level security%','different owner refused');
select throws_like($$select pg_temp.approve(20,51,null,'grooming')$$,'%row-level security%','outbound refused');
select throws_like($$select pg_temp.approve(20,50,31,'grooming')$$,'%row-level security%','different dog refused');
select throws_like($$select pg_temp.approve(20,50,32,'grooming')$$,'%row-level security%','cancelled visit refused');
select throws_like($$select pg_temp.approve(20,52,30,'welfare')$$,'%check constraint%','alerts are standing');
select pg_temp.approve(20,50,30,'grooming');
select pg_temp.approve(20,52,null,'welfare');
select is((select booking_id::text from public.staff_dog_care where kind='grooming'),'29300000-0000-4000-8000-000000000030','one named visit');
select is((select body from public.staff_dog_care where kind='welfare' and booking_id is null and created_by=auth.uid()),'Staff wording','approved private wording persisted with staff provenance');
select is((select groom_notes from public.dogs where name='Luna' and id='29300000-0000-4000-8000-000000000020'),'Existing','legacy field preserved');
select throws_like($$select pg_temp.approve(20,50,30,'grooming')$$,'%duplicate key%','double approval refused');
select ok(not has_table_privilege('anon','public.staff_dog_care','select'),'no anonymous reads');
set local request.jwt.claims='{"sub":"29300000-0000-4000-8000-000000000002","role":"authenticated"}';
select is((select count(*) from public.staff_dog_care),0::bigint,'dog owner cannot read staff notes');
select throws_like($$select pg_temp.approve(20,50,null,'welfare')$$,'%row-level security%','owner cannot approve');
delete from public.staff_dog_care;
set local request.jwt.claims='{"sub":"29300000-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select count(*) from public.staff_dog_care where dog_id='29300000-0000-4000-8000-000000000020'),2::bigint,'owner cannot delete');
delete from public.staff_dog_care where source_message_id='29300000-0000-4000-8000-000000000050';
select is((select kind from public.staff_dog_care where dog_id='29300000-0000-4000-8000-000000000020'),'welfare','undo only removes chosen record');
select * from finish();
rollback;
