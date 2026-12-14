-- Emergency Rebooking: what release does to a normally closed day that an
-- emergency closure opened for replacements (opened_by_closure).
--
--   * No bookings left on it  -> it goes back to its prior setting (closed).
--   * Replacement bookings on it -> it stays open for those bookings and for
--     staff, but private: status retained_staff_only keeps ordinary customers
--     off it in the availability RPCs and the booking triggers.
--   * A later closure may take over a retained day. It inherits the original
--     "was closed" record, so its own release can still close the day.

begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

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
  ('28900000-0000-4000-8000-000000000021', 'Pip',   'Cocker',  'small', '28900000-0000-4000-8000-000000000010', false),
  ('28900000-0000-4000-8000-000000000022', 'Moss',  'Poodle',  'small', '28900000-0000-4000-8000-000000000011', false),
  ('28900000-0000-4000-8000-000000000023', 'Fern',  'Terrier', 'small', '28900000-0000-4000-8000-000000000012', false),
  ('28900000-0000-4000-8000-000000000024', 'Biscuit', 'Cavapoo', 'small', '28900000-0000-4000-8000-000000000013', false);

-- 2099-05-04 Mon  closure A          2099-05-07 Thu  replacement for A (no day_settings row)
-- 2099-05-11 Mon  closure B          2099-05-14 Thu  replacement for B, then for C (no row)
-- 2099-05-18 Mon  closure C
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

-- ── Closure A: the opened Thursday holds no bookings at release ─────────

select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-289-a",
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
  '3: resolving the only visit releases closure A'
);

reset role;
select is(
  (select r.status from public.emergency_closure_reservations r
     join public.emergency_closures c on c.id = r.closure_id
    where c.idempotency_key = 'closure-289-a'),
  'released',
  '4: the empty Thursday reservation is released'
);

select ok(
  not smarter_dog_private.holiday_day_is_open(
    '2099-05-07',
    (select is_open from public.day_settings where setting_date = '2099-05-07')
  ),
  '5: the empty Thursday is back to closed'
);

select is(
  (select e.payload->'reclosedDates' from public.emergency_closure_events e
     join public.emergency_closures c on c.id = e.closure_id
    where c.idempotency_key = 'closure-289-a' and e.event_type = 'auto_release_completed'),
  '["2099-05-07"]'::jsonb,
  '6: the release event records the re-closed date'
);

-- ── Closure B: a replacement booking lands on the opened Thursday ───────

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-289-b",
    "closureDate": "2099-05-11",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-05-14", "staffingAuthorised": true}]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  '7: closure B activates with Thursday 14 May staffed'
);

select is(
  (public.staff_emergency_rebook_visit(
    (select id from public.emergency_closure_visits where human_id = '28900000-0000-4000-8000-000000000011'),
    '2099-05-14'::date,
    '[{"bookingId":"28900000-0000-4000-8000-000000000102","dogId":"28900000-0000-4000-8000-000000000022","slot":"09:00"}]'::jsonb,
    false,
    'Moved to the extra Thursday'
  )->>'closureAutoReleased')::boolean,
  true,
  '8: rebooking the only visit onto the Thursday releases closure B'
);

reset role;
select is(
  (select r.status from public.emergency_closure_reservations r
     join public.emergency_closures c on c.id = r.closure_id
    where c.idempotency_key = 'closure-289-b'),
  'retained_staff_only',
  '9: a Thursday holding replacement bookings is retained for staff only'
);

select is(
  (select is_open from public.day_settings where setting_date = '2099-05-14'),
  true,
  '10: the retained Thursday stays open for its replacement booking'
);

-- The ordinary customer must never see or book the retained Thursday.
set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000002","role":"authenticated"}';
set local role authenticated;

select is(
  (select is_open from public.get_open_days('2099-05-10', '2099-05-16') where setting_date = '2099-05-14'),
  false,
  '11: get_open_days hides the retained Thursday from ordinary customers'
);

select throws_ok(
  $$select public.create_customer_booking_group(
    '[{"dog_id":"28900000-0000-4000-8000-000000000024","slot":"10:00","service":"Full Groom","size":"small"}]'::jsonb,
    '2099-05-14'::date
  )$$,
  'P0001', 'That date is currently closed for online booking',
  '12: an ordinary customer cannot book the retained Thursday'
);

reset role;
select is(
  (select count(*) from public.get_small_medium_availability('2099-05-14', '2099-05-14'))::int,
  0,
  '13: small/medium availability omits the retained Thursday'
);

-- Staff keep full use of the day.
set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (select count(*) from public.create_staff_booking_group(
    '[{"id":"28900000-0000-4000-8000-000000000104","dog_id":"28900000-0000-4000-8000-000000000024","slot":"10:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true}]'::jsonb,
    '2099-05-14'
  ))::int,
  1,
  '14: staff can still book the retained Thursday'
);

-- ── Closure C: takes over the retained Thursday ─────────────────────────

select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "closure-289-c-unstaffed",
    "closureDate": "2099-05-18",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-05-14"}]
  }'::jsonb)$$,
  '22023', 'replacement_date_closed_requires_staffing_auth',
  '15: a retained Thursday still counts as normally closed and needs staffing'
);

select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-289-c",
    "closureDate": "2099-05-18",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-05-14", "staffingAuthorised": true}]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  '16: closure C takes over the retained Thursday'
);

reset role;
select is(
  (select r.release_reason from public.emergency_closure_reservations r
     join public.emergency_closures c on c.id = r.closure_id
    where c.idempotency_key = 'closure-289-b'),
  'superseded',
  '17: closure B''s retained row is superseded by closure C'
);

select ok(
  (select r.opened_by_closure and r.was_normally_closed and r.prior_day_is_open is null
     from public.emergency_closure_reservations r
     join public.emergency_closures c on c.id = r.closure_id
    where c.idempotency_key = 'closure-289-c'),
  '18: closure C inherits the original closed state of the Thursday'
);

-- Flagging manual assistance reuses the visit's closure to-do (no duplicate).
set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select public.staff_mark_emergency_visit_manual_assistance(
  (select id from public.emergency_closure_visits where human_id = '28900000-0000-4000-8000-000000000012'),
  'Needs a call about the new time'
);

reset role;
select ok(
  (select count(*) = 1
          and bool_and(t.kind = 'closure_rearrangement')
          and bool_and(t.text like '%needs manual assistance%')
     from public.salon_todos t
    where t.human_id = '28900000-0000-4000-8000-000000000012' and not t.done),
  '18a: manual assistance leaves one open to-do: the rewritten closure to-do'
);

-- Clear the Thursday, then resolve closure C: the day must close again.
update public.bookings
   set status = 'Cancelled'
 where booking_date = '2099-05-14';

set local request.jwt.claims = '{"sub":"28900000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select is(
  (public.staff_resolve_emergency_visit(
    (select id from public.emergency_closure_visits where human_id = '28900000-0000-4000-8000-000000000012'),
    'cancelled_by_agreement',
    'Customer will rebook later',
    true
  )->>'closureAutoReleased')::boolean,
  true,
  '19: resolving closure C releases it'
);

reset role;
select ok(
  not smarter_dog_private.holiday_day_is_open(
    '2099-05-14',
    (select is_open from public.day_settings where setting_date = '2099-05-14')
  ),
  '20: once empty, the inherited Thursday goes back to closed'
);

select * from finish();
rollback;
