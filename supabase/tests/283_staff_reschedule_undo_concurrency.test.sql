-- Use two real backends to prove Undo waits for a dispatch claim and
-- persists a held correction when the original send may be in progress.
begin;
create extension if not exists pgtap with schema extensions;
create extension if not exists dblink with schema extensions;
select plan(4);

create temp table reschedule_dblink as
select format('hostaddr=%L port=%L dbname=%L user=%L password=postgres',
  host(inet_server_addr())::text, current_setting('port'), current_database(), session_user) as conn;
select extensions.dblink_connect('reschedule_dispatch', conn) from reschedule_dblink;
select extensions.dblink_connect('reschedule_undo', conn) from reschedule_dblink;

select extensions.dblink_exec('reschedule_dispatch', $fixture$
  begin;
  set local session_replication_role = replica;
  insert into auth.users (id) values ('28300000-0000-4000-8000-000000000001');
  insert into public.staff_profiles (user_id, role, display_name)
  values ('28300000-0000-4000-8000-000000000001', 'staff', 'Undo race');
  insert into public.humans (id, name, surname)
  values ('28300000-0000-4000-8000-000000000010', 'Synthetic', 'Undo race');
  insert into public.dogs (id, name, breed, size, human_id)
  values ('28300000-0000-4000-8000-000000000021', 'Luna', 'Poodle', 'small',
    '28300000-0000-4000-8000-000000000010');
  insert into public.bookings (id, dog_id, booking_date, slot, service, size, status, staff_revision)
  values ('28300000-0000-4000-8000-000000000031', '28300000-0000-4000-8000-000000000021',
    '2099-01-06', '10:00', 'full-groom', 'small', 'Booked', 1);
  insert into smarter_dog_private.staff_reschedule_operations (
    id, booking_id, dog_id, actor_id, expected_revision, original_date, original_slot,
    moved_date, moved_slot, moved_revision, capacity_override
  ) values (
    '28300000-0000-4000-8000-000000000041', '28300000-0000-4000-8000-000000000031',
    '28300000-0000-4000-8000-000000000021', '28300000-0000-4000-8000-000000000001', 0,
    '2099-01-06', '09:00', '2099-01-06', '10:00', 1, false
  );
  insert into smarter_dog_private.staff_reschedule_intents (
    operation_id, recipient_id, kind, state, confirmation_channel
  ) values (
    '28300000-0000-4000-8000-000000000041', '28300000-0000-4000-8000-000000000010',
    'move', 'pending', 'auto'
  );
  commit;
  begin;
  update smarter_dog_private.staff_reschedule_intents set state = 'sending'
  where operation_id = '28300000-0000-4000-8000-000000000041' and kind = 'move';
$fixture$);

select extensions.dblink_exec('reschedule_undo',
  $$set request.jwt.claim.sub = '28300000-0000-4000-8000-000000000001'$$);
create temp table reschedule_undo_backend as
select pid from extensions.dblink('reschedule_undo', 'select pg_backend_pid()') as backend(pid integer);
select extensions.dblink_send_query('reschedule_undo',
  $$select smarter_dog_private.undo_staff_booking_move_with_notification('28300000-0000-4000-8000-000000000041')$$);

do $wait$
declare
  deadline timestamptz := clock_timestamp() + interval '5 seconds';
begin
  while cardinality(pg_blocking_pids((select pid from reschedule_undo_backend))) = 0
      and clock_timestamp() < deadline loop
    perform pg_sleep(0.02);
  end loop;
end;
$wait$;

select ok(cardinality(pg_blocking_pids((select pid from reschedule_undo_backend))) > 0,
  'Undo waits for the row locked by the dispatch claim');
select extensions.dblink_exec('reschedule_dispatch', 'commit');
select is((select revision from extensions.dblink_get_result('reschedule_undo') as result(revision integer)),
  2, 'Undo completes after the dispatch claim commits');
select is((select slot from public.bookings where id = '28300000-0000-4000-8000-000000000031'),
  '09:00', 'the original slot was persisted');
select results_eq($$select kind, state from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28300000-0000-4000-8000-000000000041' order by kind$$,
  $$values ('correction'::text, 'awaiting_reconciliation'::text), ('move'::text, 'sending'::text)$$,
  'Undo preserves the in-flight original and holds the correction');

select extensions.dblink_disconnect('reschedule_undo');
select extensions.dblink_disconnect('reschedule_dispatch');
select * from finish();
rollback;

begin;
set local session_replication_role = replica;
delete from smarter_dog_private.staff_reschedule_intents where operation_id = '28300000-0000-4000-8000-000000000041';
delete from smarter_dog_private.staff_reschedule_operations where id = '28300000-0000-4000-8000-000000000041';
delete from public.bookings where id = '28300000-0000-4000-8000-000000000031';
delete from public.dogs where id = '28300000-0000-4000-8000-000000000021';
delete from public.humans where id = '28300000-0000-4000-8000-000000000010';
delete from public.staff_profiles where user_id = '28300000-0000-4000-8000-000000000001';
delete from auth.users where id = '28300000-0000-4000-8000-000000000001';
commit;
