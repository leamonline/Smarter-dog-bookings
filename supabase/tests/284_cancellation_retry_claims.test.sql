begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

-- Isolate the stamp from capacity, outbound webhooks and visit side effects.
alter table public.bookings disable trigger user;
alter table public.bookings enable trigger stamp_cancellation_event;
insert into public.humans(id,name,surname) values
 ('28400000-0000-4000-8000-000000000001','Synthetic','Owner'),
 ('28400000-0000-4000-8000-000000000002','Synthetic','Contact');
insert into public.dogs(id,name,breed,size,human_id) values
 ('28400000-0000-4000-8000-000000000003','Test','Poodle','small','28400000-0000-4000-8000-000000000001');
insert into public.bookings(id,dog_id,booking_date,slot,service,size,status)
values ('28400000-0000-4000-8000-000000000004','28400000-0000-4000-8000-000000000003',
 '2099-01-06','09:00','full-groom','small','Booked');
create temp view subject as select * from public.bookings where id='28400000-0000-4000-8000-000000000004';
update subject set status='Cancelled';
create temp table first_event as select cancellation_event_id as event from subject;
create function pg_temp.claim(kind text default 'cancelled', recipient int default 1,
  event_id uuid default null) returns void language sql as $$
  insert into public.notification_log(booking_id,human_id,channel,trigger_type,status,cancellation_event_id)
  select id,('28400000-0000-4000-8000-00000000000'||recipient)::uuid,'sms',kind,'pending',
    coalesce(event_id, cancellation_event_id) from subject;
$$;
select ok((select event is not null from first_event),'transition stamped');
select throws_ok($$insert into public.notification_log(booking_id,human_id,channel,trigger_type)
  select id,'28400000-0000-4000-8000-000000000001','sms','cancelled' from subject$$,
  '23514',null,'legacy caller cannot take the first claim');
select lives_ok('select pg_temp.claim()', 'first attempt');
update public.notification_log set status='failed',error_message='outcome unknown: lost response'
  where booking_id=(select id from subject);
select throws_ok('select pg_temp.claim()', '23505',null,'ambiguous replay blocked');
select throws_ok($$select pg_temp.claim('cancelled_sms_fallback')$$,'23505',null,'chase shares claim');
select throws_ok($$insert into public.notification_log(booking_id,human_id,channel,trigger_type)
  select id,'28400000-0000-4000-8000-000000000001','sms','cancelled_sms_fallback' from subject$$,
  '23514',null,'legacy fallback cannot bypass an existing claim');
select lives_ok($$select pg_temp.claim('cancelled',2)$$,'second recipient independent');
update public.notification_log set status='failed',error_message='rejected'
  where booking_id=(select id from subject) and status='pending';
select lives_ok($$select pg_temp.claim('cancelled',2)$$,'confirmed refusal retryable');
update public.notification_log set status='failed',error_message='reaped: stuck pending'
  where booking_id=(select id from subject) and status='pending';
select throws_ok($$select pg_temp.claim('cancelled',2)$$,'23505',null,'interrupted send stays reserved');
update subject set status='Booked';
select is((select cancellation_event_id from subject),null::uuid,'restore clears identity');
update subject set status='Cancelled';
select isnt((select cancellation_event_id from subject),(select event from first_event),'new identity');
select throws_ok($$select pg_temp.claim('cancelled_sms_fallback',1,event) from first_event$$,
  '23514',null,'stale chase cannot use new cancellation');
select lives_ok('select pg_temp.claim()', 'fresh cancellation allowed');
select * from finish();
rollback;
