-- Emergency Rebooking: invitation links and the delivery state machine the
-- emergency-rebooking-notify function drives.
--
--   * Each notified person holds their own link: issuing one replaces only
--     that person's earlier link, and only notified people can be issued one.
--   * claim -> start -> settle(sent) -> whatsapp_delivered.
--   * A definite WhatsApp failure falls back to SMS once; a 131026 bounce of a
--     sent invitation does the same; a stuck `sending` becomes delivery_unknown.
--   * The recovery job exists and only posts while there is work.

begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

\ir fixtures/ensure_local_vault_secrets.psql

insert into auth.users (id) values ('29100000-0000-4000-8000-000000000001');
insert into public.staff_profiles (user_id, role, display_name) values
  ('29100000-0000-4000-8000-000000000001', 'staff', 'Delivery Staff');

insert into public.humans (id, name, surname, phone, whatsapp, approved_at, address, policies_accepted_at, blocked_slots) values
  ('29100000-0000-4000-8000-000000000010', 'Owner',    'One',  '07700900601', true, now(), '1 Test Way', now(), '{}'),
  ('29100000-0000-4000-8000-000000000011', 'Partner',  'One',  '07700900602', true, now(), '1 Test Way', now(), '{}'),
  ('29100000-0000-4000-8000-000000000012', 'Stranger', 'Two',  '07700900603', true, now(), '2 Test Way', now(), '{}');

insert into public.dogs (id, name, breed, size, human_id, is_pregnant) values
  ('29100000-0000-4000-8000-000000000021', 'Pip', 'Cocker', 'small', '29100000-0000-4000-8000-000000000010', false);

insert into public.day_settings (setting_date, is_open, overrides) values
  ('2099-06-01', true, '{}'),
  ('2099-06-02', true, '{}');

set local request.jwt.claims = '{"sub":"29100000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select count(*) from public.create_staff_booking_group(
  '[{"id":"29100000-0000-4000-8000-000000000101","dog_id":"29100000-0000-4000-8000-000000000021","slot":"09:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true}]'::jsonb,
  '2099-06-01'
);
reset role;

-- The booking notifies the owner and their partner.
update public.bookings
   set notify_human_ids = array['29100000-0000-4000-8000-000000000010', '29100000-0000-4000-8000-000000000011']::uuid[]
 where id = '29100000-0000-4000-8000-000000000101';

set local request.jwt.claims = '{"sub":"29100000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-291",
    "closureDate": "2099-06-01",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-06-02", "staffingAuthorised": true}]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  '1: closure activates with one affected visit'
);
reset role;

create temp table t291 as
select c.id as closure_id, v.id as visit_id
  from public.emergency_closures c
  join public.emergency_closure_visits v on v.closure_id = c.id
 where c.idempotency_key = 'closure-291';
grant select on t291 to service_role, authenticated;

select is(
  (select count(*)::int from smarter_dog_private.emergency_rebooking_notifications n join t291 on n.closure_id = t291.closure_id),
  2,
  '2: one notification per notified person'
);

-- ── Per-recipient links ────────────────────────────────────────────────

set local role service_role;
select ok(
  public.emergency_rebooking_issue_invitation((select visit_id from t291), repeat('a', 64), 168, 'system', null,
    '29100000-0000-4000-8000-000000000010') is not null,
  '3: owner link issued'
);
select ok(
  public.emergency_rebooking_issue_invitation((select visit_id from t291), repeat('b', 64), 168, 'system', null,
    '29100000-0000-4000-8000-000000000011') is not null,
  '4: partner link issued'
);
select throws_ok(
  format('select public.emergency_rebooking_issue_invitation(%L, %L, 168, %L, null, %L)',
    (select visit_id from t291), repeat('c', 64), 'system', '29100000-0000-4000-8000-000000000012'),
  '22023', 'invitation_recipient_not_notified',
  '5: nobody outside the notified people can be issued a link'
);
reset role;

select is(
  (select array_agg(status order by token_hash) from smarter_dog_private.emergency_rebooking_invitations i join t291 on i.affected_visit_id = t291.visit_id),
  array['active', 'active']::text[],
  '6: the partner''s link did not revoke the owner''s'
);

set local role service_role;
select ok(
  public.emergency_rebooking_issue_invitation((select visit_id from t291), repeat('d', 64), 168, 'system', null,
    '29100000-0000-4000-8000-000000000010') is not null,
  '7: a second owner link issued'
);
reset role;

select is(
  (select jsonb_object_agg(token_hash, status) from smarter_dog_private.emergency_rebooking_invitations i join t291 on i.affected_visit_id = t291.visit_id),
  jsonb_build_object(repeat('a', 64), 'revoked', repeat('b', 64), 'active', repeat('d', 64), 'active'),
  '8: a new owner link replaces only the owner''s earlier one'
);

-- ── Delivery: claim -> start -> settle -> delivered ────────────────────

set local request.jwt.claims = '{"sub":"29100000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.staff_approve_emergency_notifications((select closure_id from t291), null)->>'approvedCount')::int,
  2,
  '9: staff approve both notifications'
);
reset role;

set local role service_role;
create temp table claim1 as
select public.emergency_rebooking_delivery((select closure_id from t291), 'claim', '{}') as c;
reset role;

select is((select c->>'channel' from claim1), 'whatsapp', '10: an auto-preference claim starts on WhatsApp');

set local role service_role;
select is(
  public.emergency_rebooking_delivery((select closure_id from t291), 'start',
    jsonb_build_object('attemptId', (select c->>'attemptId' from claim1), 'channel', 'whatsapp')),
  'true'::jsonb,
  '11: start moves the reserved attempt to sending'
);
select is(
  public.emergency_rebooking_delivery((select closure_id from t291), 'settle',
    jsonb_build_object('attemptId', (select c->>'attemptId' from claim1), 'state', 'sent', 'providerId', 'wamid.291-a')),
  'true'::jsonb,
  '12: settle records the provider id'
);
select is(
  public.emergency_rebooking_delivery((select closure_id from t291), 'settle',
    jsonb_build_object('attemptId', (select c->>'attemptId' from claim1), 'state', 'sent', 'providerId', 'wamid.291-a')),
  'true'::jsonb,
  '13: settling the same receipt again is idempotent'
);
select is(
  public.emergency_rebooking_delivery(null, 'whatsapp_delivered', '{"providerId":"wamid.291-a"}'),
  'true'::jsonb,
  '14: a delivery receipt for that message marks it delivered'
);
reset role;

select is(
  (select state from smarter_dog_private.emergency_rebooking_notifications where id = (select (c->>'notificationId')::uuid from claim1)),
  'delivered',
  '15: the first notification is delivered'
);

-- ── Second notification: WhatsApp definitely fails -> SMS ──────────────

set local role service_role;
create temp table claim2 as
select public.emergency_rebooking_delivery((select closure_id from t291), 'claim', '{}') as c;
select is(
  public.emergency_rebooking_delivery((select closure_id from t291), 'fallback_sms',
    jsonb_build_object('attemptId', (select c->>'attemptId' from claim2), 'failureCode', 'provider_rejected')),
  'true'::jsonb,
  '16: a definite WhatsApp refusal falls back to SMS'
);
create temp table claim3 as
select public.emergency_rebooking_delivery((select closure_id from t291), 'claim', '{}') as c;
reset role;

select is((select c->>'channel' from claim3), 'sms', '17: the re-claim is on SMS');

-- A stuck `sending` is never resent: recovery marks it delivery_unknown.
set local role service_role;
select public.emergency_rebooking_delivery((select closure_id from t291), 'start',
  jsonb_build_object('attemptId', (select c->>'attemptId' from claim3), 'channel', 'sms'));
reset role;
update smarter_dog_private.emergency_rebooking_notifications
   set attempted_at = now() - interval '5 minutes'
 where id = (select (c->>'notificationId')::uuid from claim3);
set local role service_role;
select public.emergency_rebooking_delivery(null, 'recover', '{}');
reset role;

select is(
  (select state from smarter_dog_private.emergency_rebooking_notifications where id = (select (c->>'notificationId')::uuid from claim3)),
  'delivery_unknown',
  '18: a stuck send becomes delivery_unknown for staff to reconcile'
);

set local role service_role;
select is(
  (select c from claim1) is not null and public.emergency_rebooking_delivery((select closure_id from t291), 'claim', '{}') is null,
  true,
  '19: nothing is left to claim, so nothing is resent automatically'
);
reset role;

select ok(
  exists (select 1 from cron.job where jobname = 'emergency-rebooking-notification-recovery'
            and command like '%emergency_rebooking_recovery%' and command like '%where exists%'),
  '20: the recovery job is scheduled and only posts while there is work'
);

select * from finish();
rollback;
