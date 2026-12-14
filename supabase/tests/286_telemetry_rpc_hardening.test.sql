-- Telemetry RPC hardening (#1365, #1366; parent #1346 / AE-01.F2a + F2b).
--
-- Verifies:
--   1. Non-staff authenticated callers have human_id bound to
--      smarter_dog_private.owned_human_id() (mismatched, null, or unlinked).
--   2. Staff and service_role callers retain explicit p_human_id attribution.
--   3. Oversize and non-canonical inputs are clamped/normalised without
--      raising, preserving fire-and-forget wizard telemetry.
--   4. Direct table inserts violating the length CHECK backstops fail (23514).
--   5. Anon cannot execute either RPC (42501).

begin;
create extension if not exists pgtap with schema extensions;
select plan(22);

-- Seed isolated synthetic users, staff profile, and two customer humans.
insert into auth.users (id) values
  ('28600000-0000-4000-8000-000000000001'), -- staff
  ('28600000-0000-4000-8000-000000000002'), -- customer A
  ('28600000-0000-4000-8000-000000000003'), -- customer B
  ('28600000-0000-4000-8000-000000000004'); -- unlinked authenticated user

insert into public.staff_profiles (id, user_id, role, display_name) values
  (
    '28600000-0000-4000-8000-000000000011',
    '28600000-0000-4000-8000-000000000001',
    'staff',
    'Synthetic Telemetry Staff'
  );

insert into public.humans (id, name, surname, phone, customer_user_id) values
  (
    '28600000-0000-4000-8000-000000000021',
    'Alice', 'Synthetic', '07700 900 861',
    '28600000-0000-4000-8000-000000000002'
  ),
  (
    '28600000-0000-4000-8000-000000000022',
    'Bob', 'Synthetic', '07700 900 862',
    '28600000-0000-4000-8000-000000000003'
  );

create temporary table _denial_ids (
  label text primary key,
  id uuid not null
) on commit drop;
grant select, insert on table _denial_ids to authenticated, service_role;

-- ── 1. log_booking_denial ownership binding (#1365) ─────────────────────

-- Customer A passes Customer B's human_id -> stored row must bind to Customer A.
select set_config('request.jwt.claim.sub', '28600000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claims', '{"sub":"28600000-0000-4000-8000-000000000002","role":"authenticated"}', true);
set local role authenticated;

insert into _denial_ids (label, id)
values (
  'cust_a_spoof_b',
  public.log_booking_denial(
    'capacity_2_2_1', 'portal', current_date, '10:00', 'small', 'full-groom',
    1, 'spoofed human', false, false,
    '28600000-0000-4000-8000-000000000022'::uuid
  )
);

-- (1)
select isnt(
  (select id from _denial_ids where label = 'cust_a_spoof_b'),
  null,
  'customer A logging a denial with mismatched p_human_id still succeeds'
);

insert into _denial_ids (label, id)
values (
  'cust_a_null',
  public.log_booking_denial(
    'slot_full', 'portal', current_date, '10:30', 'medium', 'full-groom',
    1, null, false, false, null
  )
);

-- Unlinked authenticated user passes Bob's id and a nonexistent id -> both store null.
select set_config('request.jwt.claim.sub', '28600000-0000-4000-8000-000000000004', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claims', '{"sub":"28600000-0000-4000-8000-000000000004","role":"authenticated"}', true);

insert into _denial_ids (label, id)
values (
  'unlinked_spoof_b',
  public.log_booking_denial(
    'daily_cap', 'portal', current_date, '11:00', 'small', 'full-groom',
    1, null, false, false,
    '28600000-0000-4000-8000-000000000022'::uuid
  )
),
(
  'unlinked_nonexistent',
  public.log_booking_denial(
    'daily_cap', 'portal', current_date, '11:30', 'small', 'full-groom',
    1, null, false, false,
    '28600000-0000-4000-8000-999999999999'::uuid
  )
);

-- service_role passes Bob's human_id -> preserved.
reset role;
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'service_role', true);
select set_config('request.jwt.claims', '{"role":"service_role"}', true);
set local role service_role;

insert into _denial_ids (label, id)
values (
  'service_role_b',
  public.log_booking_denial(
    'capacity_2_2_1', 'whatsapp_flow', current_date, '12:00', 'small', 'full-groom',
    1, 'whatsapp flow denial', true, false,
    '28600000-0000-4000-8000-000000000022'::uuid
  )
);

-- Staff passes Bob's human_id -> preserved.
reset role;
select set_config('request.jwt.claim.sub', '28600000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claims', '{"sub":"28600000-0000-4000-8000-000000000001","role":"authenticated"}', true);
set local role authenticated;

insert into _denial_ids (label, id)
values (
  'staff_b',
  public.log_booking_denial(
    'seat_blocked', 'staff', current_date, '12:30', 'small', 'full-groom',
    1, 'staff recorded', false, false,
    '28600000-0000-4000-8000-000000000022'::uuid
  )
);

reset role;

-- (2)
select is(
  (select bd.human_id from public.booking_denials bd
    join _denial_ids d on d.id = bd.id where d.label = 'cust_a_spoof_b'),
  '28600000-0000-4000-8000-000000000021'::uuid,
  'log_booking_denial overwrites mismatched p_human_id with caller owned human_id'
);
-- (3)
select is(
  (select bd.human_id from public.booking_denials bd
    join _denial_ids d on d.id = bd.id where d.label = 'cust_a_null'),
  '28600000-0000-4000-8000-000000000021'::uuid,
  'log_booking_denial resolves owned human_id when customer passes null'
);
-- (4)
select is(
  (select bd.human_id from public.booking_denials bd
    join _denial_ids d on d.id = bd.id where d.label = 'unlinked_spoof_b'),
  null::uuid,
  'log_booking_denial stores null human_id for unlinked caller passing another human_id'
);
-- (5)
select is(
  (select bd.human_id from public.booking_denials bd
    join _denial_ids d on d.id = bd.id where d.label = 'unlinked_nonexistent'),
  null::uuid,
  'log_booking_denial stores null human_id for unlinked caller passing nonexistent uuid'
);
-- (6)
select is(
  (select bd.human_id from public.booking_denials bd
    join _denial_ids d on d.id = bd.id where d.label = 'service_role_b'),
  '28600000-0000-4000-8000-000000000022'::uuid,
  'log_booking_denial preserves explicit p_human_id for service_role'
);
-- (7)
select is(
  (select bd.human_id from public.booking_denials bd
    join _denial_ids d on d.id = bd.id where d.label = 'staff_b'),
  '28600000-0000-4000-8000-000000000022'::uuid,
  'log_booking_denial preserves explicit p_human_id for staff'
);

-- Anon cannot execute log_booking_denial.
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'anon', true);
select set_config('request.jwt.claims', '', true);
set local role anon;

-- (8)
select throws_ok(
  $$ select public.log_booking_denial('capacity_2_2_1', 'portal') $$,
  '42501', null,
  'anon cannot execute log_booking_denial'
);

reset role;

-- ── 2. log_funnel_event ownership binding (#1365) ───────────────────────

select set_config('request.jwt.claim.sub', '28600000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claims', '{"sub":"28600000-0000-4000-8000-000000000002","role":"authenticated"}', true);
set local role authenticated;

-- (9)
select lives_ok(
  $$ select public.log_funnel_event(
       '28600001-0000-4000-8000-000000000001'::uuid,
       'started',
       '28600000-0000-4000-8000-000000000022'::uuid,
       2
     ) $$,
  'customer A logging a funnel event with mismatched p_human_id succeeds'
);

select public.log_funnel_event(
  '28600001-0000-4000-8000-000000000002'::uuid,
  'select_dogs',
  null,
  2
);

-- Unlinked caller passing Bob's human_id -> null.
select set_config('request.jwt.claim.sub', '28600000-0000-4000-8000-000000000004', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claims', '{"sub":"28600000-0000-4000-8000-000000000004","role":"authenticated"}', true);

select public.log_funnel_event(
  '28600001-0000-4000-8000-000000000003'::uuid,
  'started',
  '28600000-0000-4000-8000-000000000022'::uuid,
  1
);

-- Staff caller passing Bob's human_id -> preserved.
select set_config('request.jwt.claim.sub', '28600000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claims', '{"sub":"28600000-0000-4000-8000-000000000001","role":"authenticated"}', true);

select public.log_funnel_event(
  '28600001-0000-4000-8000-000000000004'::uuid,
  'booked',
  '28600000-0000-4000-8000-000000000022'::uuid,
  1
);

reset role;

-- (10)
select is(
  (select human_id from public.booking_funnel_events
    where session_id = '28600001-0000-4000-8000-000000000001'::uuid),
  '28600000-0000-4000-8000-000000000021'::uuid,
  'log_funnel_event overwrites mismatched p_human_id with caller owned human_id'
);
-- (11)
select is(
  (select human_id from public.booking_funnel_events
    where session_id = '28600001-0000-4000-8000-000000000002'::uuid),
  '28600000-0000-4000-8000-000000000021'::uuid,
  'log_funnel_event resolves owned human_id when customer passes null'
);
-- (12)
select is(
  (select human_id from public.booking_funnel_events
    where session_id = '28600001-0000-4000-8000-000000000003'::uuid),
  null::uuid,
  'log_funnel_event stores null human_id for unlinked caller passing another human_id'
);
-- (13)
select is(
  (select human_id from public.booking_funnel_events
    where session_id = '28600001-0000-4000-8000-000000000004'::uuid),
  '28600000-0000-4000-8000-000000000022'::uuid,
  'log_funnel_event preserves explicit p_human_id for staff'
);

-- Anon cannot execute log_funnel_event.
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'anon', true);
select set_config('request.jwt.claims', '', true);
set local role anon;

-- (14)
select throws_ok(
  $$ select public.log_funnel_event('28600001-0000-4000-8000-000000000005'::uuid, 'started') $$,
  '42501', null,
  'anon cannot execute log_funnel_event'
);

reset role;

-- ── 3. Bounded & whitelisted inputs (#1366) ─────────────────────────────

select set_config('request.jwt.claim.sub', '28600000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config('request.jwt.claims', '{"sub":"28600000-0000-4000-8000-000000000002","role":"authenticated"}', true);
set local role authenticated;

insert into _denial_ids (label, id)
values (
  'oversize_denial',
  public.log_booking_denial(
    repeat('r', 200),
    repeat('s', 200),
    current_date,
    repeat('9', 100),
    repeat('z', 100),
    repeat('g', 200),
    999,
    repeat('d', 1500),
    false,
    false,
    null
  )
);

-- (15)
select isnt(
  (select id from _denial_ids where label = 'oversize_denial'),
  null,
  'log_booking_denial accepts oversize/unknown inputs without raising'
);

insert into _denial_ids (label, id)
values (
  'valid_denial',
  public.log_booking_denial(
    'capacity_2_2_1', 'portal', current_date, '12:30', 'Large', 'full-groom',
    2, 'Slot is full', false, false, null
  )
);

-- (18)
select lives_ok(
  $$ select public.log_funnel_event(
       '28600001-0000-4000-8000-000000000006'::uuid,
       repeat('x', 500),
       null,
       -5,
       -1,
       '2026-12-14T00:00:00Z'::timestamptz,
       'invalid_blocker',
       'invalid_failure',
       repeat('f', 1000)
     ) $$,
  'log_funnel_event accepts oversize/unknown inputs without raising'
);

select public.log_funnel_event(
  '28600001-0000-4000-8000-000000000007'::uuid,
  'confirm_failed',
  null,
  2,
  5,
  '2026-12-14T00:00:00Z'::timestamptz,
  null,
  'server_error',
  '[23505] duplicate'
);

reset role;

-- (16)
select is(
  (select array[
     bd.reason_code,
     bd.source,
     char_length(bd.slot)::text,
     coalesce(bd.size, '<null>'),
     char_length(bd.service)::text,
     coalesce(bd.dog_count::text, '<null>'),
     char_length(bd.reason_detail)::text
   ]
   from public.booking_denials bd
   join _denial_ids d on d.id = bd.id
   where d.label = 'oversize_denial'),
  array['unknown', 'unknown', '16', '<null>', '64', '<null>', '300'],
  'log_booking_denial whitelists reason/source/size/dog_count and clamps text lengths'
);

-- (17)
select is(
  (select array[
     bd.reason_code,
     bd.source,
     bd.slot,
     bd.size,
     bd.service,
     bd.dog_count::text,
     bd.reason_detail
   ]
   from public.booking_denials bd
   join _denial_ids d on d.id = bd.id
   where d.label = 'valid_denial'),
  array['capacity_2_2_1', 'portal', '12:30', 'large', 'full-groom', '2', 'Slot is full'],
  'log_booking_denial stores valid canonical values accurately'
);

-- (19)
select is(
  (select array[
     step,
     coalesce(dog_count::text, '<null>'),
     coalesce(step_index::text, '<null>'),
     coalesce(blocked_reason, '<null>'),
     coalesce(failure_code, '<null>'),
     char_length(failure_detail)::text
   ]
   from public.booking_funnel_events
   where session_id = '28600001-0000-4000-8000-000000000006'::uuid),
  array['unknown', '<null>', '<null>', '<null>', '<null>', '300'],
  'log_funnel_event whitelists step/dog_count/codes and truncates failure_detail to 300 chars'
);

-- (20)
select is(
  (select array[step, dog_count::text, failure_code, failure_detail]
   from public.booking_funnel_events
   where session_id = '28600001-0000-4000-8000-000000000007'::uuid),
  array['confirm_failed', '2', 'server_error', '[23505] duplicate'],
  'log_funnel_event stores valid canonical confirm_failed event accurately'
);

-- ── 4. Table-level CHECK backstops (#1366) ──────────────────────────────

-- (21)
select throws_ok(
  $$ insert into public.booking_denials (reason_code, source, reason_detail)
     values ('unknown', 'portal', repeat('a', 301)) $$,
  '23514', null,
  'booking_denials rejects direct insert exceeding 300 chars in reason_detail'
);

-- (22)
select throws_ok(
  $$ insert into public.booking_funnel_events (session_id, step)
     values ('28600001-0000-4000-8000-000000000008'::uuid, repeat('s', 65)) $$,
  '23514', null,
  'booking_funnel_events rejects direct insert exceeding 64 chars in step'
);

select * from finish();
rollback;
