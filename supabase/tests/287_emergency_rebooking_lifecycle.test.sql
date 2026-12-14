-- Emergency Rebooking (Milestone 1): closure lifecycle, visit grouping,
-- mixed-status handling, zero-visit auto-release, idempotency, stale diary
-- rejection, and staff-only RLS / RPC authorisation.

begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

\ir fixtures/ensure_local_vault_secrets.psql

-- Fixed synthetic users: staff + ordinary customer
insert into auth.users (id) values
  ('28600000-0000-4000-8000-000000000001'),
  ('28600000-0000-4000-8000-000000000002');
insert into public.staff_profiles (user_id, role, display_name) values
  ('28600000-0000-4000-8000-000000000001', 'staff', 'Emergency Staff');

insert into public.humans (id, name, surname, phone, whatsapp, approved_at, address, policies_accepted_at) values
  ('28600000-0000-4000-8000-000000000010', 'Alice', 'MultiVisit', '07700900286', true, now(), '1 Test St', now()),
  ('28600000-0000-4000-8000-000000000011', 'Bob', 'Mixed', '07700900287', true, now(), '2 Test St', now()),
  ('28600000-0000-4000-8000-000000000012', 'Clara', 'Started', '07700900288', true, now(), '3 Test St', now());

update public.humans
   set customer_user_id = '28600000-0000-4000-8000-000000000002'
 where id = '28600000-0000-4000-8000-000000000010';

insert into public.dogs (id, name, breed, size, human_id) values
  ('28600000-0000-4000-8000-000000000021', 'Pip', 'Poodle', 'small', '28600000-0000-4000-8000-000000000010'),
  ('28600000-0000-4000-8000-000000000022', 'Bramble', 'Spaniel', 'medium', '28600000-0000-4000-8000-000000000010'),
  ('28600000-0000-4000-8000-000000000023', 'Clover', 'Terrier', 'small', '28600000-0000-4000-8000-000000000010'),
  ('28600000-0000-4000-8000-000000000024', 'Barnaby', 'Lab', 'small', '28600000-0000-4000-8000-000000000011'),
  ('28600000-0000-4000-8000-000000000025', 'Milly', 'Pug', 'small', '28600000-0000-4000-8000-000000000011'),
  ('28600000-0000-4000-8000-000000000026', 'Hugo', 'Cockapoo', 'small', '28600000-0000-4000-8000-000000000012'),
  ('28600000-0000-4000-8000-000000000027', 'Nora', 'Dachshund', 'small', '28600000-0000-4000-8000-000000000012');

-- Use future Mondays/Tuesdays far out so calendar rules treat them as open
-- 2099-02-02 = Monday (closure date with mixed bookings)
-- 2099-02-09 = Monday (replacement 1)
-- 2099-02-10 = Tuesday (replacement 2)
-- 2099-02-16 = Monday (zero-visit closure date)
-- 2099-02-17 = Tuesday (replacement for zero-visit closure)
insert into public.day_settings (setting_date, is_open, overrides) values
  ('2099-02-02', true, '{}'),
  ('2099-02-09', true, '{}'),
  ('2099-02-10', true, '{}'),
  ('2099-02-16', true, '{}'),
  ('2099-02-17', true, '{}');

-- Act as staff to create bookings via the real staff RPC so visit_id + triggers run
set local request.jwt.claims = '{"sub":"28600000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

-- Visit 1 (Alice): 2-dog grouped visit (Pip + Bramble)
select count(*) from public.create_staff_booking_group(
  '[
    {"id":"28600000-0000-4000-8000-000000000101","dog_id":"28600000-0000-4000-8000-000000000021","slot":"08:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true},
    {"id":"28600000-0000-4000-8000-000000000102","dog_id":"28600000-0000-4000-8000-000000000022","slot":"09:00","size":"medium","service":"Bath & Brush","status":"Reconfirmed","confirmed":true}
  ]'::jsonb,
  '2099-02-02'
);

-- Visit 2 (Alice, SAME customer, SAME day, DIFFERENT visit!): singleton Clover
select count(*) from public.create_staff_booking_group(
  '[
    {"id":"28600000-0000-4000-8000-000000000103","dog_id":"28600000-0000-4000-8000-000000000023","slot":"10:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true}
  ]'::jsonb,
  '2099-02-02'
);

-- Excluded statuses (Completed, Cancelled, No-show) on 2099-02-02
select count(*) from public.create_staff_booking_group(
  '[
    {"id":"28600000-0000-4000-8000-000000000104","dog_id":"28600000-0000-4000-8000-000000000024","slot":"10:30","size":"small","service":"Full Groom","status":"Completed","confirmed":true},
    {"id":"28600000-0000-4000-8000-000000000105","dog_id":"28600000-0000-4000-8000-000000000025","slot":"11:00","size":"small","service":"Full Groom","status":"No-show","confirmed":false}
  ]'::jsonb,
  '2099-02-02'
);

-- Already-started (Arrived) and mixed-status visit on 2099-02-02
select count(*) from public.create_staff_booking_group(
  '[
    {"id":"28600000-0000-4000-8000-000000000106","dog_id":"28600000-0000-4000-8000-000000000026","slot":"11:30","size":"small","service":"Full Groom","status":"Arrived","confirmed":true}
  ]'::jsonb,
  '2099-02-02'
);

reset role;

-- 1-4: Ordinary customer & anon cannot call staff RPCs or read/write closure tables
set local request.jwt.claims = '{"sub":"28600000-0000-4000-8000-000000000002","role":"authenticated"}';
set local role authenticated;

select throws_ok(
  $$select public.preview_emergency_closure('2099-02-02'::date, array['2099-02-09'::date])$$,
  '42501', 'Staff only',
  'customer cannot preview an emergency closure'
);
select throws_ok(
  $$select public.activate_emergency_closure('{"idempotencyKey":"k1","closureDate":"2099-02-02","reasonCode":"staff_sickness","replacementDates":[{"date":"2099-02-09"}]}'::jsonb)$$,
  '42501', 'Staff only',
  'customer cannot activate an emergency closure'
);
select is((select count(*) from public.emergency_closures), 0::bigint, 'customer sees zero emergency_closures rows via RLS');

reset role;
set local request.jwt.claims = '';
set local role anon;
select ok(not has_function_privilege('anon', 'public.preview_emergency_closure(date, date[])', 'execute'),
  'anon cannot execute preview_emergency_closure');

-- Switch to staff for preview & activation tests
reset role;
set local request.jwt.claims = '{"sub":"28600000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

-- 5-9: Preview identifies 2 separate visits for Alice, 3 dogs, excludes Completed/No-show, flags Arrived
select is(
  (public.preview_emergency_closure('2099-02-02'::date, array['2099-02-09'::date, '2099-02-10'::date])->>'totalAffectedVisits')::int,
  2,
  'preview keeps Alice''s two separate visits on the same day distinct'
);
select is(
  (public.preview_emergency_closure('2099-02-02'::date, array['2099-02-09'::date])->>'totalAffectedDogs')::int,
  3,
  'preview counts 3 affected dogs across the 2 displaceable visits'
);
select is(
  jsonb_array_length(public.preview_emergency_closure('2099-02-02'::date, array['2099-02-09'::date])->'excludedBookings'),
  2,
  'preview excludes Completed and No-show rows'
);
select is(
  jsonb_array_length(public.preview_emergency_closure('2099-02-02'::date, array['2099-02-09'::date])->'flaggedVisits'),
  1,
  'preview flags Arrived visit for staff review'
);
select is(
  public.preview_emergency_closure('2099-02-02'::date, array['2099-02-09'::date])->'flaggedVisits'->0->>'flagReason',
  'already_started',
  'preview labels Arrived visit as already_started'
);

-- 10: Stale diary fingerprint is rejected
select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "idem-stale-1",
    "closureDate": "2099-02-02",
    "reasonCode": "staff_sickness",
    "expectedDiaryFingerprint": "00000000000000000000000000000000",
    "replacementDates": [{"date": "2099-02-09"}]
  }'::jsonb)$$,
  '40001', 'emergency_closure_diary_stale',
  'activate_emergency_closure rejects stale diary fingerprint'
);

-- 11-15: Activate closure atomically with real fingerprint
select is(
  (public.activate_emergency_closure(jsonb_build_object(
    'idempotencyKey', 'idem-closure-1',
    'closureDate', '2099-02-02',
    'reasonCode', 'staff_sickness',
    'internalNote', 'Synthetic sickness cover',
    'expectedDiaryFingerprint', public.preview_emergency_closure('2099-02-02'::date, array['2099-02-09'::date, '2099-02-10'::date])->>'diaryFingerprint',
    'replacementDates', jsonb_build_array(
      jsonb_build_object('date', '2099-02-09'),
      jsonb_build_object('date', '2099-02-10')
    )
  ))->>'replayed')::boolean,
  false,
  'initial activation is not a replay'
);

select is(
  (select is_open from public.day_settings where setting_date = '2099-02-02'),
  false,
  'closure date is atomically marked closed in day_settings'
);

select is(
  (select count(*) from public.emergency_closure_visits v
    join public.emergency_closures c on c.id = v.closure_id
   where c.closure_date = '2099-02-02')::int,
  2,
  'two distinct emergency_closure_visits rows persisted (Alice''s two visits never merged)'
);

select is(
  (select count(*) from public.salon_todos t
   where t.kind = 'closure_rearrangement' and t.closure_date = '2099-02-02' and not t.done)::int,
  4,
  'linked closure_rearrangement tasks created for all non-Completed/Cancelled visits on the closed date'
);

select is(
  (select count(*) from public.emergency_closure_reservations r
    join public.emergency_closures c on c.id = r.closure_id
   where c.closure_date = '2099-02-02' and r.status = 'active')::int,
  2,
  'both replacement dates are actively reserved'
);

-- 16-18: Idempotent replay, idempotency conflict, and duplicate active closure rejection
select is(
  (public.activate_emergency_closure(jsonb_build_object(
    'idempotencyKey', 'idem-closure-1',
    'closureDate', '2099-02-02',
    'reasonCode', 'staff_sickness',
    'replacementDates', jsonb_build_array(
      jsonb_build_object('date', '2099-02-09'),
      jsonb_build_object('date', '2099-02-10')
    )
  ))->>'replayed')::boolean,
  true,
  'exact retry with same idempotencyKey replays cleanly'
);

select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "idem-closure-1",
    "closureDate": "2099-02-02",
    "reasonCode": "emergency_closure",
    "replacementDates": [{"date": "2099-02-09"}]
  }'::jsonb)$$,
  '22023', 'emergency_closure_idempotency_conflict',
  'reusing idempotencyKey with different parameters is refused'
);

select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "idem-closure-different",
    "closureDate": "2099-02-02",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-02-17"}]
  }'::jsonb)$$,
  '40001', 'emergency_closure_already_active',
  'cannot activate a second active closure for the same date'
);

-- 19-22: Zero-affected-visit closure immediately resolves and releases reservations while keeping closure_date closed
select is(
  (public.activate_emergency_closure(jsonb_build_object(
    'idempotencyKey', 'idem-zero-visits',
    'closureDate', '2099-02-16',
    'reasonCode', 'emergency_closure',
    'replacementDates', jsonb_build_array(jsonb_build_object('date', '2099-02-17'))
  ))->>'autoReleased')::boolean,
  true,
  'zero-affected-visit closure auto-releases immediately'
);

select is(
  (select status from public.emergency_closures where idempotency_key = 'idem-zero-visits'),
  'resolved',
  'zero-visit closure transitions straight to resolved'
);

select is(
  (select r.status from public.emergency_closure_reservations r
    join public.emergency_closures c on c.id = r.closure_id
   where c.idempotency_key = 'idem-zero-visits'),
  'released',
  'zero-visit closure releases its replacement reservation immediately'
);

select is(
  (select is_open from public.day_settings where setting_date = '2099-02-16'),
  false,
  'zero-visit closure still leaves closure_date closed in day_settings'
);

-- 23-24: Dashboard and audit trail visibility for staff
select is(
  (public.get_emergency_closure_dashboard(null, '2099-02-02'::date)->'summary'->>'awaitingNotification')::int,
  2,
  'dashboard shows 2 visits awaiting notification approval'
);

select ok(
  exists (
    select 1 from public.emergency_closure_events e
    join public.emergency_closures c on c.id = e.closure_id
    where c.idempotency_key = 'idem-zero-visits'
      and e.event_type = 'zero_visits_auto_released'
  ),
  'zero_visits_auto_released audit event is recorded'
);

select * from finish();
rollback;
