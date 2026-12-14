-- Emergency Rebooking: what release does to a normally closed day that an
-- emergency closure opened for replacements (opened_by_closure).
--
--   * While the closure is active, only displaced customers (through their
--     invitation) and staff can book it.
--   * Nobody booked on it at release -> it goes back to its prior setting
--     (closed).
--   * Anyone booked on it at release -> it stays open, and its free times
--     join ordinary online booking.
--   * Release never reopens a day staff closed again in the meantime.
--
-- Also: a follow-up on a displaced visit reuses its closure to-do.

begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

\ir fixtures/ensure_local_vault_secrets.psql

insert into auth.users (id) values
  ('28900000-0000-4000-8000-000000000001'),
  ('28900000-0000-4000-8000-000000000002');
insert into public.staff_profiles (user_id, role, display_name) values
  ('28900000-0000-4000-8000-000000000001', 'staff', 'Release Staff');

insert into public.humans (id, name, surname, phone, whatsapp, approved_at, address, policies_accepted_at, customer_user_id, blocked_slots) values
  ('28900000-0000-4000-8000-000000000010', 'One',      'Owner',    '07700900501', true, now(), '1 Test Way', now(), null, '{}'),
  ('28900000-0000-4000-8000-000000000011', 'Two',      'Owner',    '07700900502', true, now(), '2 Test Way', now(), null, '{}'),
  ('28900000-0000-4000-8000-000000000012', 'Three',    'Owner',    '07700900503', true, now(), '3 Test Way', now(), null, '{}'),
  ('28900000-0000-4000-8000-000000000013', 'Ordinary', 'Customer', '07700900504', true, now(), '4 Test Way', now(), '28900000-0000-4000-8000-000000000002', '{}');

insert into public.dogs (id, name, breed, size, human_id, is_pregnant) values
  ('28900000-0000-4000-8000-000000000021', 'Pip',     'Cocker',  'small', '28900000-0000-4000-8000-000000000010', false),
  ('28900000-0000-4000-8000-000000000022', 'Moss',    'Poodle',  'small', '28900000-0000-4000-8000-000000000011', false),
  ('28900000-0000-4000-8000-000000000023', 'Fern',    'Terrier', 'small', '28900000-0000-4000-8000-000000000012', false),
  ('28900000-0000-4000-8000-000000000024', 'Biscuit', 'Cavapoo', 'small', '28900000-0000-4000-8000-000000000013', false);

-- 2099-05-04 Mon  closure A    2099-05-07 Thu  replacement for A (no day_settings row)
-- 2099-05-11 Mon  closure B    2099-05-14 Thu  replacement for B (no row)
-- 2099-05-18 Mon  closure C    2099-05-21 Thu  replacement for C (no row)
insert into public.day_settings (setting_date, is_open, overrides) values
  ('2099-05-04', true, '{}'),
  ('2099-05-11', true, '{}'),
  ('2099-05-18', true, '{}');

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

select count(*) from public.create_staff_booking_group(
  '[{"id":"28900000-0000-4000-8000-000000000101","dog_id":"28900000-0000-4000-8000-000000000021","slot":"09:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true}]'::jsonb,
  '2099-05-04'
);
select count(*) from public.create_staff_booking_group(
  '[{"id":"28900000-0000-4000-8000-000000000102","dog_id":"28900000-0000-4000-8000-000000000022","slot":"09:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true}]'::jsonb,
  '2099-05-11'
);
select count(*) from public.create_staff_booking_group(
  '[{"id":"28900000-0000-4000-8000-000000000103","dog_id":"28900000-0000-4000-8000-000000000023","slot":"09:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true}]'::jsonb,
  '2099-05-18'
);

-- ── Closure A: nobody moves to the opened Thursday ──────────────────────

select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-290-a",
    "closureDate": "2099-05-04",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-05-07", "staffingAuthorised": true}]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  '1: closure A activates with the Thursday staffed'
);

reset role;
select is(
  (select is_open from public.day_settings where setting_date = '2099-05-07'),
  true,
  '2: activation opened the normally closed Thursday'
);

-- A follow-up reuses the visit's closure to-do rather than adding a second.
set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select public.staff_mark_emergency_visit_manual_assistance(
  (select id from public.emergency_closure_visits where human_id = '28900000-0000-4000-8000-000000000010'),
  'Needs a call about the new time'
);

reset role;
select ok(
  (select count(*) = 1
          and bool_and(t.kind = 'closure_rearrangement')
          and bool_and(t.text like '%needs manual assistance%')
     from public.salon_todos t
    where t.human_id = '28900000-0000-4000-8000-000000000010' and not t.done),
  '3: manual assistance leaves one open to-do: the rewritten closure to-do'
);

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.staff_resolve_emergency_visit(
    (select id from public.emergency_closure_visits where human_id = '28900000-0000-4000-8000-000000000010'),
    'cancelled_by_agreement',
    'Customer will rebook later',
    true
  )->>'closureAutoReleased')::boolean,
  true,
  '4: resolving the only visit releases closure A'
);

reset role;
select is(
  (select r.status from public.emergency_closure_reservations r
     join public.emergency_closures c on c.id = r.closure_id
    where c.idempotency_key = 'closure-290-a'),
  'released',
  '5: the empty Thursday reservation is released'
);

select ok(
  not smarter_dog_private.holiday_day_is_open(
    '2099-05-07',
    (select is_open from public.day_settings where setting_date = '2099-05-07')
  ),
  '6: the empty Thursday is back to closed'
);

select is(
  (select e.payload->'reclosedDates' from public.emergency_closure_events e
     join public.emergency_closures c on c.id = e.closure_id
    where c.idempotency_key = 'closure-290-a' and e.event_type = 'auto_release_completed'),
  '["2099-05-07"]'::jsonb,
  '7: the release event records the re-closed date'
);

-- ── Closure B: a displaced customer moves to the opened Thursday ────────

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-290-b",
    "closureDate": "2099-05-11",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-05-14", "staffingAuthorised": true}]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  '8: closure B activates with Thursday 14 May staffed'
);

-- While the closure is active, an ordinary customer can neither see nor book it.
set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000002","role":"authenticated"}';
set local role authenticated;

select is(
  (select is_open from public.get_open_days('2099-05-10', '2099-05-16') where setting_date = '2099-05-14'),
  false,
  '9: while reserved, get_open_days hides the Thursday from ordinary customers'
);

select throws_ok(
  $$select public.create_customer_booking_group(
    '[{"dog_id":"28900000-0000-4000-8000-000000000024","slot":"10:00","service":"Full Groom","size":"small"}]'::jsonb,
    '2099-05-14'::date
  )$$,
  'P0001', 'That date is currently closed for online booking',
  '10: while reserved, an ordinary customer cannot book the Thursday'
);

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.staff_emergency_rebook_visit(
    (select id from public.emergency_closure_visits where human_id = '28900000-0000-4000-8000-000000000011'),
    '2099-05-14'::date,
    '[{"bookingId":"28900000-0000-4000-8000-000000000102","dogId":"28900000-0000-4000-8000-000000000022","slot":"09:00"}]'::jsonb,
    false,
    'Moved to the extra Thursday'
  )->>'closureAutoReleased')::boolean,
  true,
  '11: rebooking the only visit onto the Thursday releases closure B'
);

reset role;
select is(
  (select r.status from public.emergency_closure_reservations r
     join public.emergency_closures c on c.id = r.closure_id
    where c.idempotency_key = 'closure-290-b'),
  'released',
  '12: the Thursday reservation is released'
);

select is(
  (select is_open from public.day_settings where setting_date = '2099-05-14'),
  true,
  '13: a Thursday with a booking on it stays open'
);

select is(
  (select e.payload->'reclosedDates' from public.emergency_closure_events e
     join public.emergency_closures c on c.id = e.closure_id
    where c.idempotency_key = 'closure-290-b' and e.event_type = 'auto_release_completed'),
  '[]'::jsonb,
  '14: nothing is re-closed when the Thursday holds a booking'
);

-- Its free times now join ordinary online booking.
set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000002","role":"authenticated"}';
set local role authenticated;
select is(
  (select is_open from public.get_open_days('2099-05-10', '2099-05-16') where setting_date = '2099-05-14'),
  true,
  '15: after release, get_open_days shows the Thursday to ordinary customers'
);

reset role;
select ok(
  (select count(*) from public.get_small_medium_availability('2099-05-14', '2099-05-14')) > 0,
  '16: after release, the Thursday''s free times are offered for booking'
);

-- ── Closure C: staff close the opened Thursday again before release ─────

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-290-c",
    "closureDate": "2099-05-18",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-05-21", "staffingAuthorised": true}]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  '17: closure C activates with Thursday 21 May staffed'
);

reset role;
update public.day_settings set is_open = false where setting_date = '2099-05-21';

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select public.staff_resolve_emergency_visit(
  (select id from public.emergency_closure_visits where human_id = '28900000-0000-4000-8000-000000000012'),
  'cancelled_by_agreement',
  'Customer will rebook later',
  true
);

reset role;
select is(
  (select is_open from public.day_settings where setting_date = '2099-05-21'),
  false,
  '18: release leaves a Thursday staff closed again exactly as staff left it'
);

select * from finish();
rollback;
