begin;
create extension if not exists pgtap with schema extensions;
select plan(74);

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
update smarter_dog_private.staff_reschedule_intents set state = 'delivery_unknown', attempted_at = now(),
  attempt_id = '28200000-0000-4000-8000-000000000144', delivery_channel = 'whatsapp'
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
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000045','claim','{}'),
  null::jsonb, 'a newer update cannot overtake an uncertain earlier attempt to the same recipient');
select is(public.staff_reschedule_reconciliation('confirmed_unsent',
  '{"operationId":"28200000-0000-4000-8000-000000000044","attemptId":"28200000-0000-4000-8000-000000000144",
    "evidence":"synthetic-declined-attempt","reason":"Provider confirms the undone update was not sent"}')->>'state',
  'cancelled', 'confirmed non-delivery closes a reversed move without a retry');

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

-- Existing diary/edit callers can change the slot and booking fields in one write.
select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000048', 'edit',
  '{"bookingId":"28200000-0000-4000-8000-000000000031","revision":11,"patch":{"slot":"11:30","price_override":55,"payment":"Deposit Paid","deposit_amount":15,"deposit_method":"bank_transfer"}}');
select results_eq($$select slot, price_override, deposit_method, deposit_amount from public.bookings where id = '28200000-0000-4000-8000-000000000031'$$,
  $$values ('11:30'::text, 55::numeric, 'bank_transfer'::text, 15::numeric)$$, 'ordinary edit saves the time, edited price and deposit together');
select is((select moved_slot from smarter_dog_private.staff_reschedule_operations
  where id = '28200000-0000-4000-8000-000000000048'), '11:30', 'ordinary edit queues the persisted slot');
select is((select count(*) from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28200000-0000-4000-8000-000000000048'), 1::bigint,
  'ordinary edit creates only the selected booking notification');

-- Simulate a worker lost before starting, and one lost after starting.
update smarter_dog_private.staff_reschedule_intents set attempted_at = now() - interval '3 minutes'
where operation_id = '28200000-0000-4000-8000-000000000047';
update smarter_dog_private.staff_reschedule_intents set state = 'sending', attempted_at = now() - interval '3 minutes',
  attempt_id = '28200000-0000-4000-8000-000000000148', delivery_channel = 'whatsapp'
where operation_id = '28200000-0000-4000-8000-000000000048';
create temp table recovered_reschedules as select public.staff_reschedule_delivery(null, 'recover', '{}') as recovered;
select ok((select recovered ? '28200000-0000-4000-8000-000000000047' from recovered_reschedules),
  'a reservation lost before sending is eligible for recovery');
select ok((select not (recovered ? '28200000-0000-4000-8000-000000000048') from recovered_reschedules),
  'an abandoned provider attempt is excluded from the retry queue');
select is((select state from smarter_dog_private.staff_reschedule_intents
  where operation_id = '28200000-0000-4000-8000-000000000048'), 'delivery_unknown',
  'the sweeper records abandoned provider work as unknown');

select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000049', 'move',
  '{"bookingId":"28200000-0000-4000-8000-000000000031","revision":12,"date":"2099-01-06","slot":"10:30"}');
select public.staff_reschedule_reconciliation('confirmed_unsent',
  '{"operationId":"28200000-0000-4000-8000-000000000048","attemptId":"28200000-0000-4000-8000-000000000148",
    "evidence":"synthetic-declined-attempt","reason":"Provider confirms no send for the superseded time"}');
create temp table delivered_attempt as select public.staff_reschedule_delivery(
  '28200000-0000-4000-8000-000000000049', 'claim', '{}') as claim;
select public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000049', 'start',
  (select jsonb_build_object('attemptId', claim->>'attemptId', 'channel', 'whatsapp') from delivered_attempt));
select public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000049', 'settle',
  (select jsonb_build_object('attemptId', claim->>'attemptId', 'state', 'sent', 'providerId', 'synthetic-failure')
   from delivered_attempt));
select is(public.staff_reschedule_delivery(null, 'whatsapp_undelivered', '{"providerId":"unmatched"}'),
  'false'::jsonb, 'an unrelated provider message cannot trigger SMS');
select is(public.staff_reschedule_delivery(null, 'whatsapp_undelivered', '{"providerId":"synthetic-failure"}'),
  'true'::jsonb, 'confirmed non-delivery queues SMS for an accepted WhatsApp update');
select is(public.staff_reschedule_delivery(null, 'whatsapp_undelivered', '{"providerId":"synthetic-failure"}'),
  'false'::jsonb, 'replayed non-delivery cannot queue SMS twice');
select is(public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000049', 'claim', '{}')->>'channel',
  'sms', 'the delayed fallback is recoverable as SMS');

select ok(exists (
  select 1 from smarter_dog_private.staff_reschedule_attempt_events
  where operation_id = '28200000-0000-4000-8000-000000000049'
    and state = 'sent' and channel = 'whatsapp' and provider_message_id = 'synthetic-failure'
) and exists (
  select 1 from smarter_dog_private.staff_reschedule_attempt_events
  where operation_id = '28200000-0000-4000-8000-000000000049'
    and state = 'reserved' and channel = 'sms' and provider_message_id is null
), 'the WhatsApp receipt stays in history and is never attributed to SMS');

select set_config('request.jwt.claim.sub', '28200000-0000-4000-8000-000000000002', true);
select throws_ok($$select public.staff_reschedule_reconciliation('list', '{}')$$,
  '42501', 'staff_required', 'a non-staff user cannot list delivery reviews');
select set_config('request.jwt.claim.sub', '28200000-0000-4000-8000-000000000001', true);

-- Turn the already-reserved SMS fallback into an uncertain provider attempt.
create temp table reviewable_sms as
select attempt_id from smarter_dog_private.staff_reschedule_intents
where operation_id = '28200000-0000-4000-8000-000000000049';
select public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000049','start',
  (select jsonb_build_object('attemptId', attempt_id, 'channel', 'sms') from reviewable_sms));
select public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000049','settle',
  (select jsonb_build_object('attemptId', attempt_id, 'state', 'delivery_unknown') from reviewable_sms));

select ok(exists (
  select 1 from jsonb_array_elements(public.staff_reschedule_reconciliation('list', '{}')) item
  where item->>'attemptId' = (select attempt_id::text from reviewable_sms)
    and item->>'channel' = 'sms' and item->>'dogs' = 'Luna'
), 'staff see the exact uncertain attempt and affected dog');
select throws_ok(
  format($$select public.staff_reschedule_reconciliation('delivered',
    jsonb_build_object('operationId','28200000-0000-4000-8000-000000000049','attemptId',%L,'reason','Checked receipt'))$$,
    (select attempt_id from reviewable_sms)),
  '22023', 'staff_reschedule_review_requires_evidence_and_reason', 'review requires provider evidence');

select is(public.staff_reschedule_reconciliation('delivered',
  (select jsonb_build_object('operationId','28200000-0000-4000-8000-000000000049','attemptId',attempt_id,
    'evidence','synthetic-delivery-receipt','reason','Delivery confirmed in provider records') from reviewable_sms))->>'state',
  'sent', 'confirmed delivery closes the intent');
select results_eq($$select actor_id, outcome, resulting_state, evidence_reference
  from smarter_dog_private.staff_reschedule_reviews where attempt_id = (select attempt_id from reviewable_sms)$$,
  $$values ('28200000-0000-4000-8000-000000000001'::uuid, 'delivered'::text, 'sent'::text, 'synthetic-delivery-receipt'::text)$$,
  'review stores the staff identity, decision and provider evidence');
select is((select staff_revision from public.bookings where id = '28200000-0000-4000-8000-000000000031'),
  13, 'recording delivery leaves the booking untouched');
select throws_ok(
  format($$select public.staff_reschedule_reconciliation('confirmed_unsent',
    jsonb_build_object('operationId','28200000-0000-4000-8000-000000000049','attemptId',%L,
    'evidence','synthetic','reason','Repeated review'))$$, (select attempt_id from reviewable_sms)),
  '40001', 'staff_reschedule_review_changed', 'a reviewed attempt cannot be queued again');

select public.staff_reschedule_notification('28200000-0000-4000-8000-000000000050', 'move',
  '{"bookingId":"28200000-0000-4000-8000-000000000031","revision":13,"date":"2099-01-06","slot":"11:00"}');
create temp table reviewable_whatsapp as select public.staff_reschedule_delivery(
  '28200000-0000-4000-8000-000000000050','claim','{}')->>'attemptId' as attempt_id;
select public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000050','start',
  (select jsonb_build_object('attemptId', attempt_id, 'channel','whatsapp') from reviewable_whatsapp));
select public.staff_reschedule_delivery('28200000-0000-4000-8000-000000000050','settle',
  (select jsonb_build_object('attemptId',attempt_id,'state','delivery_unknown') from reviewable_whatsapp));
select is(public.staff_reschedule_reconciliation('confirmed_unsent',
  (select jsonb_build_object('operationId','28200000-0000-4000-8000-000000000050','attemptId',attempt_id,
    'evidence','synthetic-provider-check','reason','Provider confirmed the update was never sent') from reviewable_whatsapp))->>'state',
  'pending', 'confirmed non-delivery authorises one retry');
create temp table reviewed_retry as select public.staff_reschedule_delivery(
  '28200000-0000-4000-8000-000000000050','claim','{}') as claim;
select is((select claim->>'channel' from reviewed_retry), 'sms', 'confirmed WhatsApp non-delivery uses the approved fallback');
select ok((select claim->>'attemptId' from reviewed_retry) <> (select attempt_id from reviewable_whatsapp),
  'the authorised retry gets a fresh attempt ID');
select is((select staff_revision from public.bookings where id = '28200000-0000-4000-8000-000000000031'),
  14, 'authorising another delivery does not repeat the booking move');

create temp table failed_sms as select jsonb_build_object(
  'operationId','28200000-0000-4000-8000-000000000050','attemptId',claim->>'attemptId',
  'channel','sms','state','unsent','failureCode','provider_rejected','evidence','synthetic-ticket','reason','Provider configuration fixed'
) as payload from reviewed_retry;
select public.staff_reschedule_delivery((payload->>'operationId')::uuid, 'start', payload) from failed_sms;
savepoint unclassified;
select public.staff_reschedule_delivery((payload->>'operationId')::uuid, 'settle',
  payload || '{"failureCode":"unexpected"}') from failed_sms;
select throws_ok($$select public.staff_reschedule_reconciliation('confirmed_unsent', payload) from failed_sms$$,
  '40001', 'staff_reschedule_review_changed', 'unclassified failures cannot authorise an SMS retry');
rollback to unclassified;
select public.staff_reschedule_delivery((payload->>'operationId')::uuid, 'settle', payload) from failed_sms;
select ok(exists (select 1 from jsonb_array_elements(public.staff_reschedule_reconciliation('list','{}')) r, failed_sms
  where r->>'attemptId' = payload->>'attemptId' and r->>'state' = 'unsent'
    and r->>'channel' = 'sms' and r->>'failureCode' = 'provider_rejected'),
  'a failed SMS is reviewable as unsent');
select throws_ok($$select public.staff_reschedule_reconciliation('delivered', payload) from failed_sms$$,
  '40001', 'staff_reschedule_review_changed', 'a failed SMS cannot be marked delivered');
select throws_ok($$select public.staff_reschedule_reconciliation('confirmed_unsent', payload - 'reason') from failed_sms$$,
  '22023', 'staff_reschedule_review_requires_evidence_and_reason', 'a failed SMS needs a reason');
update public.humans set sms_opted_out = true where id in
  ('28200000-0000-4000-8000-000000000010','28200000-0000-4000-8000-000000000011');
select throws_ok($$select public.staff_reschedule_reconciliation('confirmed_unsent', payload) from failed_sms$$,
  '40001', 'staff_reschedule_review_changed', 'an opt-out blocks a previously listed retry');
select ok(not exists (select 1 from jsonb_array_elements(public.staff_reschedule_reconciliation('list','{}')) r, failed_sms
  where r->>'attemptId' = payload->>'attemptId'), 'an opted-out recipient leaves the SMS retry queue');
update public.humans set sms_opted_out = false where id in
  ('28200000-0000-4000-8000-000000000010','28200000-0000-4000-8000-000000000011');
create temp table before_retry as select to_jsonb(b) as snapshot from public.bookings b
  where id = '28200000-0000-4000-8000-000000000031';
select is((select public.staff_reschedule_reconciliation('confirmed_unsent', payload)->>'state' from failed_sms),
  'pending', 'staff can requeue a failed SMS');
select throws_ok($$select public.staff_reschedule_reconciliation('confirmed_unsent', payload) from failed_sms$$,
  '40001', 'staff_reschedule_review_changed', 'the same review cannot queue two sends');
create temp table sms_retry as select public.staff_reschedule_delivery(
  (payload->>'operationId')::uuid,'claim','{}') as claim from failed_sms;
select ok((select claim->>'attemptId' <> payload->>'attemptId' and claim->>'channel' = 'sms' from sms_retry, failed_sms),
  'the same operation gets a new SMS attempt');
select is((select to_jsonb(b) from public.bookings b where id = '28200000-0000-4000-8000-000000000031'),
  (select snapshot from before_retry), 'retry leaves the entire booking unchanged');
select public.staff_reschedule_delivery((payload->>'operationId')::uuid, 'settle',
  payload || jsonb_build_object('attemptId',claim->>'attemptId')) from sms_retry, failed_sms;
select ok(not exists (select 1 from jsonb_array_elements(public.staff_reschedule_reconciliation('list','{}')) r, sms_retry
  where r->>'attemptId' = claim->>'attemptId'), 'a skipped SMS has no retry action');

select * from finish();
rollback;
