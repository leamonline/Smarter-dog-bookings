begin;
create extension if not exists pgtap with schema extensions;
select plan(39);

\ir fixtures/ensure_local_vault_secrets.psql

insert into auth.users (id) values
  ('28200000-0000-4000-8000-000000000001'),
  ('28200000-0000-4000-8000-000000000002');
insert into public.staff_profiles (user_id, role, display_name) values
  ('28200000-0000-4000-8000-000000000001', 'staff', 'Reschedule fixture');

set local session_replication_role = replica;
insert into public.humans (id, name, surname) values
  ('28200000-0000-4000-8000-000000000010', 'Synthetic', 'Owner'),
  ('28200000-0000-4000-8000-000000000011', 'Synthetic', 'Contact');
insert into public.dogs (id, name, breed, size, human_id) values
  ('28200000-0000-4000-8000-000000000021', 'Luna', 'Poodle', 'small',
   '28200000-0000-4000-8000-000000000010'),
  ('28200000-0000-4000-8000-000000000022', 'Biscuit', 'Poodle', 'small',
   '28200000-0000-4000-8000-000000000010');
insert into public.bookings (id, dog_id, group_id, booking_date, slot, service, size, status,
  payment, price_override, confirmation_channel, notify_human_ids) values
  ('28200000-0000-4000-8000-000000000031', '28200000-0000-4000-8000-000000000021',
   '28200000-0000-4000-8000-000000000030', '2099-01-06', '09:00', 'full-groom', 'small', 'Booked',
   'Due at Pick-up', 42, 'whatsapp', array['28200000-0000-4000-8000-000000000011']::uuid[]),
  ('28200000-0000-4000-8000-000000000032', '28200000-0000-4000-8000-000000000022',
   '28200000-0000-4000-8000-000000000030', '2099-01-06', '09:30', 'full-groom', 'small', 'Booked',
   'Due at Pick-up', null, 'auto', null);
set local session_replication_role = origin;

insert into public.day_settings (setting_date, is_open, overrides)
values ('2099-01-06', true, '{}'), ('2099-01-07', true, '{}'), ('2099-01-08', true, '{}');

select ok(not has_function_privilege('authenticated',
  'smarter_dog_private.move_staff_booking_with_notification(uuid,uuid,integer,date,text,boolean)', 'execute'),
  'authenticated callers cannot execute the draft private move');
select ok(not has_function_privilege('authenticated',
  'smarter_dog_private.undo_staff_booking_move_with_notification(uuid)', 'execute'),
  'authenticated callers cannot execute the draft private Undo');

select set_config('request.jwt.claim.sub', '28200000-0000-4000-8000-000000000002', true);
select throws_ok($$select smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000041', '28200000-0000-4000-8000-000000000031',
  0, '2099-01-06', '10:00')$$, '42501', 'staff_required', 'ordinary authenticated user cannot move a booking');
select throws_ok($$select smarter_dog_private.undo_staff_booking_move_with_notification('28200000-0000-4000-8000-000000000041')$$,
  '42501', 'staff_required', 'ordinary authenticated user cannot undo');

select set_config('request.jwt.claim.sub', '28200000-0000-4000-8000-000000000001', true);
select is(smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000040', '28200000-0000-4000-8000-000000000031',
  0, '2099-01-06', '09:00'), 0, 'unchanged slot is a no-op');
select is(smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000041', '28200000-0000-4000-8000-000000000031',
  0, '2099-01-06', '10:00'), 1, 'staff can move the selected dog');
select is(smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000041', '28200000-0000-4000-8000-000000000031',
  0, '2099-01-06', '10:00'), 1, 'same operation can be replayed');
select throws_ok($$select smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000041', '28200000-0000-4000-8000-000000000031',
  0, '2099-01-06', '11:00')$$, '22023', 'staff_reschedule_key_reused', 'changed payload cannot replay');
select throws_ok($$select smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000042', '28200000-0000-4000-8000-000000000031',
  0, '2099-01-06', '11:00')$$, '40001', 'staff_reschedule_stale', 'stale booking revision is refused');

select results_eq($$select slot, staff_revision from public.bookings
  where id in ('28200000-0000-4000-8000-000000000031', '28200000-0000-4000-8000-000000000032') order by id$$,
  $$values ('10:00'::text, 1), ('09:30'::text, 0)$$, 'only the selected booking row moved');
select is((select price_override from public.bookings where id = '28200000-0000-4000-8000-000000000031'),
  42::numeric, 'move preserves the booking price override');
select results_eq($$select o.dog_id, o.moved_slot, i.recipient_id, i.kind, i.state, i.confirmation_channel
  from smarter_dog_private.staff_reschedule_operations o
  join smarter_dog_private.staff_reschedule_intents i on i.operation_id = o.id$$,
  $$values ('28200000-0000-4000-8000-000000000021'::uuid, '10:00'::text,
    '28200000-0000-4000-8000-000000000011'::uuid, 'move'::text, 'pending'::text, 'whatsapp'::text)$$,
  'one persisted intent covers only the selected dog and intended contact');

select is(smarter_dog_private.undo_staff_booking_move_with_notification('28200000-0000-4000-8000-000000000041'),
  2, 'Undo restores the original slot');
select is(smarter_dog_private.undo_staff_booking_move_with_notification('28200000-0000-4000-8000-000000000041'),
  2, 'Undo replay returns the same restored revision');
select is((select slot from public.bookings where id = '28200000-0000-4000-8000-000000000031'),
  '09:00', 'original time persisted');
select results_eq($$select kind, state from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28200000-0000-4000-8000-000000000041'$$,
  $$values ('move'::text, 'cancelled'::text)$$, 'unsent move is cancelled with no correction');

select is(smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000043', '28200000-0000-4000-8000-000000000031',
  2, '2099-01-07', '11:00'), 3, 'next move can change the date');
update smarter_dog_private.staff_reschedule_intents set state = 'sent'
where operation_id = '28200000-0000-4000-8000-000000000043';

select is(smarter_dog_private.undo_staff_booking_move_with_notification('28200000-0000-4000-8000-000000000043'),
  4, 'Undo after a confirmed send restores the booking');
select results_eq($$select o.dog_id, o.original_date, o.original_slot, i.recipient_id, i.state
  from smarter_dog_private.staff_reschedule_operations o
  join smarter_dog_private.staff_reschedule_intents i on i.operation_id = o.id
  where o.id = '28200000-0000-4000-8000-000000000043' and i.kind = 'correction'$$,
  $$values ('28200000-0000-4000-8000-000000000021'::uuid, '2099-01-06'::date, '09:00'::text,
    '28200000-0000-4000-8000-000000000011'::uuid, 'pending'::text)$$,
  'pending correction covers only the moved dog and the recipient of the original send');

select is(smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000044', '28200000-0000-4000-8000-000000000031',
  4, '2099-01-08', '11:00'), 5, 'staff can move the dog again');
update smarter_dog_private.staff_reschedule_intents set state = 'delivery_unknown'
where operation_id = '28200000-0000-4000-8000-000000000044';

select is(smarter_dog_private.undo_staff_booking_move_with_notification('28200000-0000-4000-8000-000000000044'),
  6, 'uncertain delivery does not block the booking reversal');
select results_eq($$select kind, state from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28200000-0000-4000-8000-000000000044' order by kind$$,
  $$values ('correction'::text, 'awaiting_reconciliation'::text), ('move'::text, 'delivery_unknown'::text)$$,
  'uncertain original delivery cannot trigger a correction automatically');

select throws_ok($$select smarter_dog_private.move_staff_booking_with_notification(
  '28200000-0000-4000-8000-000000000044', '28200000-0000-4000-8000-000000000031',
  4, '2099-01-08', '11:00')$$, '40001', 'staff_reschedule_stale', 'late replay cannot revive undone operation');
select is((select staff_revision from public.bookings where id = '28200000-0000-4000-8000-000000000032'),
  0, 'sibling booking was never touched by the sequence');
select is((select count(*) from smarter_dog_private.staff_reschedule_operations),
  3::bigint, 'only the committed moves create operations');

select ok(not has_function_privilege('authenticated',
  'public.staff_reschedule_delivery(uuid,text,jsonb)', 'execute'), 'delivery RPC is service-only');

select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000045', 'move',
  '{"bookingId":"28200000-0000-4000-8000-000000000031","revision":6,"date":"2099-01-06","slot":"10:00"}');
create temp table reserved_reschedule as select public.staff_reschedule_delivery(
  '28200000-0000-4000-8000-000000000045', 'claim', '{}') as claim;
select is((select state from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28200000-0000-4000-8000-000000000045'), 'reserved',
  'reserving dispatch has not yet crossed the send boundary');
select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000045', 'undo', '{}');
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000045', 'start',
  (select jsonb_build_object('attemptId', claim->>'attemptId') from reserved_reschedule)), 'false'::jsonb,
  'Undo cancels the reservation before provider contact');
select results_eq($$select kind, state from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28200000-0000-4000-8000-000000000045'$$,
  $$values ('move'::text, 'cancelled'::text)$$, 'cancelled reservation has no correction');

select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000046', 'move',
  '{"bookingId":"28200000-0000-4000-8000-000000000031","revision":8,"date":"2099-01-06","slot":"10:00"}');
create temp table started_reschedule as select public.staff_reschedule_delivery(
  '28200000-0000-4000-8000-000000000046', 'claim', '{}') as claim;
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000046', 'start',
  (select jsonb_build_object('attemptId', claim->>'attemptId') from started_reschedule)), 'true'::jsonb,
  'only the current reservation starts a provider attempt');
select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000046', 'undo', '{}');
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000046', 'settle',
  (select jsonb_build_object('attemptId', claim->>'attemptId', 'state', 'sent', 'providerId', 'synthetic')
   from started_reschedule)), 'true'::jsonb, 'provider acceptance can settle after Undo');
select results_eq($$select kind, state from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28200000-0000-4000-8000-000000000046' order by kind$$,
  $$values ('correction'::text, 'pending'::text), ('move'::text, 'sent'::text)$$,
  'confirmed acceptance releases the held correction without repeating the move');

select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000046', 'settle',
  (select jsonb_build_object('attemptId', claim->>'attemptId', 'state', 'sent', 'providerId', 'synthetic')
   from started_reschedule)), 'true'::jsonb, 'a persisted provider receipt can be replayed');
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000046', 'settle',
  (select jsonb_build_object('attemptId', claim->>'attemptId', 'state', 'delivery_unknown')
   from started_reschedule)), 'true'::jsonb, 'a lost response cannot overwrite a persisted provider receipt');

select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000047', 'move',
  '{"bookingId":"28200000-0000-4000-8000-000000000031","revision":10,"date":"2099-01-06","slot":"10:00"}');
create temp table whatsapp_reschedule as select public.staff_reschedule_delivery(
  '28200000-0000-4000-8000-000000000047', 'claim', '{}') as claim;
select is((select claim->>'channel' from whatsapp_reschedule), 'whatsapp', 'WhatsApp is the first choice');
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000047', 'fallback_sms',
  (select jsonb_build_object('attemptId', claim->>'attemptId') from whatsapp_reschedule)), 'true'::jsonb,
  'an unavailable WhatsApp route schedules SMS durably');
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000047', 'start',
  (select jsonb_build_object('attemptId', claim->>'attemptId', 'channel', 'whatsapp') from whatsapp_reschedule)),
  'false'::jsonb, 'the previous WhatsApp reservation cannot start');
create temp table sms_reschedule as select public.staff_reschedule_delivery(
  '28200000-0000-4000-8000-000000000047', 'claim', '{}') as claim;
select is((select claim->>'channel' from sms_reschedule), 'sms', 'recovery can pick up the SMS fallback');
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000047', 'fallback_sms',
  (select jsonb_build_object('attemptId', claim->>'attemptId') from sms_reschedule)), 'false'::jsonb,
  'a fallback can never schedule a second SMS');

select * from finish();
rollback;
