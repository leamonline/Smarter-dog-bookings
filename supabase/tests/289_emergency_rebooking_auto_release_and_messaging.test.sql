-- Emergency Rebooking (Milestone 1 & 2): deposit/payment preservation (manual
-- & Square deposit carry), duplicate idempotent rebooking, decline-dates
-- follow-up task, notification approval/delivery/failure/reconciliation, and
-- automatic reservation release preserving independently closed dates.

begin;
create extension if not exists pgtap with schema extensions;
select plan(32);

\ir fixtures/ensure_local_vault_secrets.psql

insert into auth.users (id) values
  ('28800000-0000-4000-8000-000000000001'),
  ('28800000-0000-4000-8000-000000000002'),
  ('28800000-0000-4000-8000-000000000003');
insert into public.staff_profiles (user_id, role, display_name) values
  ('28800000-0000-4000-8000-000000000001', 'staff', 'Release Staff');

insert into public.humans (id, name, surname, phone, whatsapp, approved_at, address, policies_accepted_at, deposit_required) values
  ('28800000-0000-4000-8000-000000000010', 'Deposit', 'Owner', '07700900401', true, now(), '10 Test Rd', now(), true),
  ('28800000-0000-4000-8000-000000000011', 'Decline', 'Owner', '07700900402', true, now(), '11 Test Rd', now(), false),
  ('28800000-0000-4000-8000-000000000012', 'Manual',  'Owner', '07700900403', true, now(), '12 Test Rd', now(), false);

insert into public.dogs (id, name, breed, size, human_id) values
  ('28800000-0000-4000-8000-000000000021', 'Willow', 'Cockapoo', 'small', '28800000-0000-4000-8000-000000000010'),
  ('28800000-0000-4000-8000-000000000022', 'Teddy',  'Poodle',   'small', '28800000-0000-4000-8000-000000000011'),
  ('28800000-0000-4000-8000-000000000023', 'Marley', 'Terrier',  'small', '28800000-0000-4000-8000-000000000012');

-- 2099-04-06 = Monday (closure date, 3 visits)
-- 2099-04-13 = Monday (replacement 1)
-- 2099-04-14 = Tuesday (replacement 2)
-- 2099-04-20 = Monday (second closure date to test independent closed day preservation)
insert into public.day_settings (setting_date, is_open, overrides) values
  ('2099-04-06', true, '{}'),
  ('2099-04-13', true, '{}'),
  ('2099-04-14', true, '{}'),
  ('2099-04-20', true, '{}');

set local request.jwt.claims = '{"sub":"28800000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

-- Create 3 visits on 2099-04-06
select count(*) from public.create_staff_booking_group(
  '[{"id":"28800000-0000-4000-8000-000000000101","dog_id":"28800000-0000-4000-8000-000000000021","slot":"08:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true,"payment":"Deposit Paid","addons":["Flea Bath"],"notes":"Gentle dryer"}]'::jsonb,
  '2099-04-06'
);
select count(*) from public.create_staff_booking_group(
  '[{"id":"28800000-0000-4000-8000-000000000102","dog_id":"28800000-0000-4000-8000-000000000022","slot":"09:30","size":"small","service":"Bath & Brush","status":"Booked","confirmed":true,"payment":"Paid in Full","paid_amount":38,"payment_method":"card"}]'::jsonb,
  '2099-04-06'
);
select count(*) from public.create_staff_booking_group(
  '[{"id":"28800000-0000-4000-8000-000000000103","dog_id":"28800000-0000-4000-8000-000000000023","slot":"10:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true}]'::jsonb,
  '2099-04-06'
);

-- Seed a completed Square deposit on Willow's booking (288...101)
reset role;
update public.bookings
   set notes = 'Gentle dryer'
 where id = '28800000-0000-4000-8000-000000000101';
insert into public.deposit_payments (
  booking_id, original_booking_id, human_id, amount_pence, status, square_payment_id, idempotency_key
) values (
  '28800000-0000-4000-8000-000000000101',
  '28800000-0000-4000-8000-000000000101',
  '28800000-0000-4000-8000-000000000010',
  1000,
  'completed',
  'sq_pay_288_1',
  'sq-idem-288-1'
);

set local request.jwt.claims = '{"sub":"28800000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

-- 1: Activate emergency closure for 2099-04-06 -> 2099-04-13 & 2099-04-14
select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-288-main",
    "closureDate": "2099-04-06",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-04-13"}, {"date": "2099-04-14"}]
  }'::jsonb)->>'affectedVisitCount')::int,
  3,
  'activated closure with 3 affected visits'
);

-- 2-4: Notification approval gate + delivery lifecycle + reconciliation + retry
reset role;
select is(
  (select count(*) from smarter_dog_private.emergency_rebooking_notifications
    where state = 'awaiting_approval')::int,
  3,
  'all 3 notifications start in awaiting_approval (separate confirmation required)'
);

set local request.jwt.claims = '{"sub":"28800000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.staff_approve_emergency_notifications(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    null
  )->>'approvedCount')::int,
  3,
  'staff approval moves all 3 notifications to pending'
);

-- Visit counts stay unresolved even after notification claim/start/send/delivery
reset role;
set local role service_role;

select ok(
  public.emergency_rebooking_delivery(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    'claim',
    '{}'::jsonb
  ) is not null,
  'delivery worker claims notification 1'
);

reset role;
select set_config(
  'test.attempt1',
  (select attempt_id::text from smarter_dog_private.emergency_rebooking_notifications where state = 'reserved' limit 1),
  true
);
set local role service_role;

select is(
  public.emergency_rebooking_delivery(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    'start',
    jsonb_build_object(
      'attemptId', current_setting('test.attempt1')::uuid,
      'channel', 'whatsapp'
    )
  ),
  'true'::jsonb,
  'delivery worker starts whatsapp send'
);

select is(
  public.emergency_rebooking_delivery(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    'settle',
    jsonb_build_object(
      'attemptId', current_setting('test.attempt1')::uuid,
      'state', 'sent',
      'providerId', 'wamid.test.288.1'
    )
  ),
  'true'::jsonb,
  'delivery worker settles whatsapp send as sent'
);

-- Definitive Meta non-delivery moves sent WhatsApp to pending SMS fallback once
select is(
  public.emergency_rebooking_delivery(
    null,
    'whatsapp_undelivered',
    '{"providerId": "wamid.test.288.1"}'::jsonb
  ),
  'true'::jsonb,
  'whatsapp_undelivered transitions sent WhatsApp notification to SMS fallback pending'
);

reset role;
select is(
  (select state || ':' || active_channel from smarter_dog_private.emergency_rebooking_notifications
    where failed_whatsapp_message_id = 'wamid.test.288.1'),
  'pending:sms',
  'fallback sets state=pending and active_channel=sms'
);

-- Simulate delivery_unknown on second claim; staff retry MUST refuse until reconciled!
set local role service_role;
select ok(
  public.emergency_rebooking_delivery(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    'claim', '{}'
  ) is not null,
  'delivery worker claims notification for ambiguous test'
);
reset role;
select set_config(
  'test.attempt2',
  (select attempt_id::text from smarter_dog_private.emergency_rebooking_notifications where state = 'reserved' limit 1),
  true
);
set local role service_role;
select is(
  public.emergency_rebooking_delivery(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    'start',
    jsonb_build_object('attemptId', current_setting('test.attempt2')::uuid, 'channel', 'sms')
  ),
  'true'::jsonb,
  'started second attempt'
);
select is(
  public.emergency_rebooking_delivery(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    'settle',
    jsonb_build_object('attemptId', current_setting('test.attempt2')::uuid, 'state', 'delivery_unknown')
  ),
  'true'::jsonb,
  'settled ambiguous outcome as delivery_unknown'
);

reset role;
select set_config(
  'test.notif2',
  (select id::text from smarter_dog_private.emergency_rebooking_notifications where state = 'delivery_unknown' limit 1),
  true
);
set local request.jwt.claims = '{"sub":"28800000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

select throws_ok(
  $$select public.staff_retry_or_reconcile_emergency_notification(
    current_setting('test.notif2')::uuid,
    'retry', '{}'
  )$$,
  '40001', 'only_failed_notifications_can_be_retried',
  'cannot blindly retry delivery_unknown without reconciliation'
);

select is(
  public.staff_retry_or_reconcile_emergency_notification(
    current_setting('test.notif2')::uuid,
    'reconcile_confirmed_unsent',
    '{"evidence": "Twilio log 404", "reason": "Confirmed not queued"}'::jsonb
  )->>'state',
  'pending',
  'reconcile_confirmed_unsent moves delivery_unknown safely back to pending'
);

-- Issue invitations for Visit 1 (Willow) and Visit 2 (Teddy)
reset role;
set local role service_role;

select ok(
  public.emergency_rebooking_issue_invitation(
    (select id from public.emergency_closure_visits where human_id = '28800000-0000-4000-8000-000000000010'),
    repeat('d', 64), 168, 'system', null
  ) is not null,
  'issued invitation for Willow (Deposit Owner)'
);
select ok(
  public.emergency_rebooking_issue_invitation(
    (select id from public.emergency_closure_visits where human_id = '28800000-0000-4000-8000-000000000011'),
    repeat('e', 64), 168, 'system', null
  ) is not null,
  'issued invitation for Teddy (Decline Owner)'
);

-- 16-19: Customer 1 (Willow) rebooks onto 2099-04-13: Square deposit carries, duplicate submit replays, closure stays active
select is(
  (public.emergency_rebooking_submit_choice(
    repeat('d', 64),
    'rebook',
    '{"idempotencyKey":"willow-rebook-1","targetDate":"2099-04-13","allocations":[{"bookingId":"28800000-0000-4000-8000-000000000101","dogId":"28800000-0000-4000-8000-000000000021","slot":"08:30"}]}'::jsonb
  )->>'closureAutoReleased')::boolean,
  false,
  'closure stays active while other visits remain unresolved'
);

select is(
  (public.emergency_rebooking_submit_choice(
    repeat('d', 64),
    'rebook',
    '{"idempotencyKey":"willow-rebook-1","targetDate":"2099-04-13","allocations":[{"bookingId":"28800000-0000-4000-8000-000000000101","dogId":"28800000-0000-4000-8000-000000000021","slot":"08:30"}]}'::jsonb
  )->>'replayed')::boolean,
  true,
  'duplicate customer submission replays stored receipt without creating duplicate booking'
);

reset role;
select is(
  (select dp.disposition || ':' || (dp.booking_id <> '28800000-0000-4000-8000-000000000101')::text
     from public.deposit_payments dp
    where dp.square_payment_id = 'sq_pay_288_1'),
  'carried:true',
  'Square deposit was carried onto Willow''s replacement booking without double-charging'
);

select is(
  (select payment || ':' || notes || ':' || array_to_string(addons, ',')
     from public.bookings
    where dog_id = '28800000-0000-4000-8000-000000000021'
      and booking_date = '2099-04-13'
      and status = 'Booked'),
  'Deposit Paid:Gentle dryer:Flea Bath',
  'replacement booking preserves payment, notes, and addons'
);

-- 20-22: Customer 2 (Teddy) selects "None of these dates work" -> creates staff follow-up task, stays unresolved, NO auto-release
set local role service_role;
select is(
  (public.emergency_rebooking_submit_choice(
    repeat('e', 64),
    'decline_dates',
    '{"note":"Away all next week"}'::jsonb
  )->>'closureAutoReleased')::boolean,
  false,
  'decline_dates does not release reservations'
);

reset role;
select is(
  (select resolution_status from public.emergency_closure_visits where human_id = '28800000-0000-4000-8000-000000000011'),
  'none_suitable',
  'declined visit has resolution_status = none_suitable'
);

select is(
  (select count(*) from public.salon_todos where human_id = '28800000-0000-4000-8000-000000000011' and not done)::int,
  1,
  'decline_dates leaves exactly one open to-do for the visit (no duplicate)'
);

select ok(
  (select t.kind = 'closure_rearrangement'
          and t.text like '%none of the offered dates work%'
          and t.id = (select followup_todo_id from public.emergency_closure_visits
                       where human_id = '28800000-0000-4000-8000-000000000011')
     from public.salon_todos t
    where t.human_id = '28800000-0000-4000-8000-000000000011' and not t.done),
  'decline_dates rewrites the existing closure to-do and links it as the follow-up'
);

-- Before resolving the last visit, independently mark 2099-04-14 as closed in day_settings
-- (simulating an independent closure on one of the replacement dates) to prove auto-release NEVER reopens it!
update public.day_settings set is_open = false where setting_date = '2099-04-14';

-- 23-26: Staff resolves Visit 3 (Marley) via manual rebook onto 2099-04-13; Visit 2 (Teddy) still unresolved -> NO release yet!
set local request.jwt.claims = '{"sub":"28800000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

select is(
  (public.staff_emergency_rebook_visit(
    (select id from public.emergency_closure_visits where human_id = '28800000-0000-4000-8000-000000000012'),
    '2099-04-13'::date,
    '[{"bookingId":"28800000-0000-4000-8000-000000000103","dogId":"28800000-0000-4000-8000-000000000023","slot":"09:30"}]'::jsonb,
    false,
    'Arranged by phone'
  )->>'closureAutoReleased')::boolean,
  false,
  'resolving Marley leaves closure active while Teddy (none_suitable) is unresolved'
);

-- Staff resolves Teddy (Visit 2) with explicit outcome (cancelling original as salon) -> triggers automatic release!
select throws_ok(
  $$select public.staff_resolve_emergency_visit(
    (select id from public.emergency_closure_visits where human_id = '28800000-0000-4000-8000-000000000011'),
    'cancelled_by_agreement',
    'Customer requested refund',
    false
  )$$,
  '22023', 'emergency_visit_still_booked_on_closed_date',
  'cannot resolve visit with active booking still on closed date unless cancelled'
);

select is(
  (public.staff_resolve_emergency_visit(
    (select id from public.emergency_closure_visits where human_id = '28800000-0000-4000-8000-000000000011'),
    'cancelled_by_agreement',
    'Customer requested refund',
    true
  )->>'closureAutoReleased')::boolean,
  true,
  'final staff resolution atomically triggers automatic reservation release'
);

-- 26-31: Post-release invariants
reset role;
select is(
  (select status from public.emergency_closures where idempotency_key = 'closure-288-main'),
  'resolved',
  'closure transitioned to resolved'
);

select is(
  (select count(*) from public.emergency_closure_reservations r
     join public.emergency_closures c on c.id = r.closure_id
    where c.idempotency_key = 'closure-288-main' and r.status = 'released')::int,
  2,
  'all reserved replacement dates released'
);

select is(
  (select is_open from public.day_settings where setting_date = '2099-04-14'),
  false,
  'auto-release NEVER reopens a date that was independently closed'
);

select is(
  (select count(*) from public.bookings
    where booking_date = '2099-04-13'
      and dog_id in ('28800000-0000-4000-8000-000000000021', '28800000-0000-4000-8000-000000000023')
      and status = 'Booked')::int,
  2,
  'confirmed replacement bookings remain intact after automatic release'
);

select is(
  (select count(*) from public.emergency_closure_events e
     join public.emergency_closures c on c.id = e.closure_id
    where c.idempotency_key = 'closure-288-main' and e.event_type = 'auto_release_completed')::int,
  1,
  'auto_release_completed audit event recorded exactly once'
);

-- Idempotent re-run of maybe_auto_release creates no duplicate event
select is(
  smarter_dog_private.emergency_rebooking_maybe_auto_release(
    (select id from public.emergency_closures where idempotency_key = 'closure-288-main'),
    'all_visits_resolved_staff',
    null
  ),
  false,
  'duplicate auto-release call is an idempotent no-op'
);

select * from finish();
rollback;
