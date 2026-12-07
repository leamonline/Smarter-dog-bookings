-- 20261205120000: confirm_customer_booking confirms the whole visit and never
-- one that has already happened; an already Reconfirmed visit is a write-free
-- success; repeat calls are idempotent; confirming cannot get a staff-override
-- visit past the approval gate; staff cannot approve a move onto a past date.

begin;
create extension if not exists pgtap with schema extensions;
select plan(54);

\ir fixtures/ensure_local_vault_secrets.psql

create or replace function pg_temp.open_day(p_offset int)
returns date language plpgsql as $$
declare d date := (now() at time zone 'Europe/London')::date + p_offset;
begin
  while extract(isodow from d) > 3 loop d := d + 1; end loop;
  return d;
end;
$$;

create or replace function pg_temp.london_today()
returns date language sql as $$
  select (now() at time zone 'Europe/London')::date
$$;

set local session_replication_role = replica;

insert into auth.users (id) values
  ('27600000-0000-4000-8000-000000000001'), -- customer
  ('27600000-0000-4000-8000-000000000002'), -- other customer
  ('27600000-0000-4000-8000-000000000003'); -- staff

insert into public.staff_profiles (user_id, role, display_name) values
  ('27600000-0000-4000-8000-000000000003', 'owner', 'pgTAP Confirm Guard');

insert into public.humans (
  id, name, surname, address, customer_user_id, approved_at,
  policies_accepted_at, policies_version
) values
  (
    '27600000-0000-4000-8000-000000000010',
    'Guard', 'Customer', '1 Past Lane',
    '27600000-0000-4000-8000-000000000001', now(), now(), '2026-12-test'
  ),
  (
    '27600000-0000-4000-8000-000000000020',
    'Other', 'Customer', '2 Past Lane',
    '27600000-0000-4000-8000-000000000002', now(), now(), '2026-12-test'
  );

insert into public.dogs (id, name, breed, human_id, size) values
  (
    '27600000-0000-4000-8000-000000000011',
    'Pebble', 'Cockapoo',
    '27600000-0000-4000-8000-000000000010', 'small'
  ),
  (
    '27600000-0000-4000-8000-000000000012',
    'Shingle', 'Cockapoo',
    '27600000-0000-4000-8000-000000000010', 'small'
  ),
  (
    '27600000-0000-4000-8000-000000000013',
    'Gravel', 'Poodle',
    '27600000-0000-4000-8000-000000000010', 'small'
  );

insert into public.bookings (
  id, booking_date, slot, dog_id, size, service, status, confirmed, payment,
  reminder_confirmed_at, reminder_confirmed_source
) values
  -- Booked, a week ago: never closed.
  (
    '27600000-0000-4000-8000-000000000101',
    (now() at time zone 'Europe/London')::date - 7, '09:00',
    '27600000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Booked', false, 'Due at Pick-up', null, null
  ),
  -- Booked, yesterday.
  (
    '27600000-0000-4000-8000-000000000102',
    (now() at time zone 'Europe/London')::date - 1, '13:00',
    '27600000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Booked', false, 'Due at Pick-up', null, null
  ),
  -- Booked, London today.
  (
    '27600000-0000-4000-8000-000000000103',
    (now() at time zone 'Europe/London')::date, '08:30',
    '27600000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Booked', false, 'Due at Pick-up', null, null
  ),
  -- Booked, future.
  (
    '27600000-0000-4000-8000-000000000104',
    pg_temp.open_day(14), '10:00',
    '27600000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Booked', false, 'Due at Pick-up', null, null
  ),
  -- Reconfirmed, a week ago: confirmed while it was current.
  (
    '27600000-0000-4000-8000-000000000105',
    (now() at time zone 'Europe/London')::date - 7, '11:00',
    '27600000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Reconfirmed', false, 'Due at Pick-up',
    timestamptz '2020-01-01 00:00:00+00', 'customer'
  ),
  -- Completed, future (a status that never confirms).
  (
    '27600000-0000-4000-8000-000000000106',
    pg_temp.open_day(21), '11:00',
    '27600000-0000-4000-8000-000000000011',
    'small', 'full-groom', 'Completed', false, 'Due at Pick-up', null, null
  );

set local session_replication_role = default;

delete from public.salon_config;
insert into public.salon_config (settings) values
  ('{"minCancellationHours":24}'::jsonb);

-- Act as the customer.
select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

-- ── Past bookings ────────────────────────────────────────────────────────
select throws_ok(
  $$ select public.confirm_customer_booking('27600000-0000-4000-8000-000000000101') $$,
  'SDK01',
  'booking_not_confirmable',
  'a Booked row dated a week ago cannot be confirmed'
);

select throws_ok(
  $$ select public.confirm_customer_booking('27600000-0000-4000-8000-000000000102') $$,
  'SDK01',
  'booking_not_confirmable',
  'a Booked row dated yesterday cannot be confirmed'
);

do $$
declare v_detail text;
begin
  perform public.confirm_customer_booking('27600000-0000-4000-8000-000000000101');
exception when sqlstate 'SDK01' then
  get stacked diagnostics v_detail = pg_exception_detail;
  perform set_config('pgtap.past_detail', v_detail, true);
end;
$$;

select is(
  current_setting('pgtap.past_detail', true),
  'booking_in_past',
  'the past refusal carries DETAIL booking_in_past'
);

-- A repeat attempt on the past row is refused the same way.
select throws_ok(
  $$ select public.confirm_customer_booking('27600000-0000-4000-8000-000000000101') $$,
  'SDK01',
  'booking_not_confirmable',
  'a repeat attempt on a past Booked row is refused again'
);

set local role postgres;

select ok(
  (select bool_and(status = 'Booked'
                   and reminder_confirmed_at is null
                   and reminder_confirmed_source is null)
     from public.bookings
    where id in ('27600000-0000-4000-8000-000000000101',
                 '27600000-0000-4000-8000-000000000102')),
  'refused past rows stay Booked with no confirmation stamp'
);

select is(
  (select count(*) from public.booking_events
    where booking_id in ('27600000-0000-4000-8000-000000000101',
                         '27600000-0000-4000-8000-000000000102')
      and event_type = 'reconfirmed'),
  0::bigint,
  'refused past rows have no reconfirmed event'
);

-- ── Reconfirmed visits ───────────────────────────────────────────────────
set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000105'),
  'Reconfirmed',
  'an already Reconfirmed past visit returns Reconfirmed (the contract''s repeat-confirm success)'
);

set local role postgres;

select ok(
  (select status = 'Reconfirmed'
      and reminder_confirmed_at = timestamptz '2020-01-01 00:00:00+00'
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000105'),
  'the Reconfirmed past visit is not rewritten'
);

select is(
  (select count(*) from public.booking_events
    where booking_id = '27600000-0000-4000-8000-000000000105'),
  0::bigint,
  'the Reconfirmed past visit gains no event'
);

-- ── Today and future ─────────────────────────────────────────────────────
set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000103'),
  'Reconfirmed',
  'a Booked row dated London today can be confirmed'
);

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000104'),
  'Reconfirmed',
  'a future Booked row can be confirmed'
);

set local role postgres;

select ok(
  (select bool_and(status = 'Reconfirmed'
                   and reminder_confirmed_source = 'customer'
                   and reminder_confirmed_at is not null)
     from public.bookings
    where id in ('27600000-0000-4000-8000-000000000103',
                 '27600000-0000-4000-8000-000000000104')),
  'today and future rows are Reconfirmed with the customer stamp'
);

update public.bookings
   set reminder_confirmed_at = timestamptz '2021-06-01 00:00:00+00'
 where id = '27600000-0000-4000-8000-000000000104';

-- ── Repeat / idempotent calls ───────────────────────────────────────────
set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000104'),
  'Reconfirmed',
  'a second confirm of the future row succeeds'
);

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000104'),
  'Reconfirmed',
  'a third confirm of the future row succeeds'
);

set local role postgres;

select is(
  (select reminder_confirmed_at from public.bookings
    where id = '27600000-0000-4000-8000-000000000104'),
  timestamptz '2021-06-01 00:00:00+00',
  'repeat confirms do not rewrite reminder_confirmed_at'
);

select is(
  (select count(*) from public.booking_events
    where booking_id = '27600000-0000-4000-8000-000000000104'
      and event_type = 'reconfirmed'),
  1::bigint,
  'repeat confirms leave exactly one reconfirmed event'
);

-- ── Other statuses and other people ─────────────────────────────────────
set local role authenticated;

select throws_ok(
  $$ select public.confirm_customer_booking('27600000-0000-4000-8000-000000000106') $$,
  'SDK01',
  'booking_not_confirmable',
  'a Completed row is not confirmable'
);

select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000002', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000002","role":"authenticated"}',
  true
);

select throws_ok(
  $$ select public.confirm_customer_booking('27600000-0000-4000-8000-000000000102') $$,
  'SDK02',
  'booking_not_found_or_not_yours',
  'another customer gets SDK02 for a past row, not a date hint'
);

set local role postgres;

select ok(
  not has_function_privilege('anon', 'public.confirm_customer_booking(uuid)', 'execute')
  and not has_function_privilege('service_role', 'public.confirm_customer_booking(uuid)', 'execute')
  and has_function_privilege('authenticated', 'public.confirm_customer_booking(uuid)', 'execute'),
  'only authenticated may execute confirm_customer_booking after the replacement'
);

-- ── Approval boundary: confirming does not bypass staff-override approval ─
select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);

do $$
begin
  perform public.create_staff_booking_group(
    jsonb_build_array(jsonb_build_object(
      'id', '27600000-0000-4000-8000-000000000301',
      'dog_id', '27600000-0000-4000-8000-000000000011',
      'slot', '09:00',
      'size', 'small',
      'service', 'Full Groom',
      'status', 'Booked',
      'confirmed', true,
      'staff_capacity_override', true
    )),
    pg_temp.open_day(35)
  );
end;
$$;

select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000301'),
  'Reconfirmed',
  'the customer can confirm their staff-override visit'
);

select throws_ok(
  $$ select * from public.reschedule_customer_booking(
       '27600000-0000-4000-8000-000000000301',
       '[{"dog_id":"27600000-0000-4000-8000-000000000011","slot":"11:00","service":"Full Groom"}]'::jsonb,
       (select pg_temp.open_day(28)),
       'Confirmed, now move it directly'
     ) $$,
  'SDR01',
  'staff_override_requires_approval',
  'confirming a staff-override visit does not let it skip approval'
);

set local role postgres;

select ok(
  (select status = 'Reconfirmed'
      and booking_date = pg_temp.open_day(35)
      and staff_capacity_override
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000301'),
  'the refused direct move leaves the confirmed override visit where it was'
);

set local role authenticated;

create temp table _req as
select public.request_customer_override_reschedule(
  '27600000-0000-4000-8000-000000000301',
  '[{"dog_id":"27600000-0000-4000-8000-000000000011","slot":"11:00","service":"Full Groom","addons":[]}]'::jsonb,
  pg_temp.open_day(28),
  'Please move my confirmed visit'
) as receipt;

-- Repeat request with identical content replays rather than duplicating.
create temp table _req_again as
select public.request_customer_override_reschedule(
  '27600000-0000-4000-8000-000000000301',
  '[{"dog_id":"27600000-0000-4000-8000-000000000011","slot":"11:00","service":"Full Groom","addons":[]}]'::jsonb,
  pg_temp.open_day(28),
  'Please move my confirmed visit'
) as receipt;

select is(
  (select receipt->>'status' from _req),
  'pending_staff',
  'the confirmed override visit files an approval request'
);

select ok(
  (select (a.receipt->>'request_id') = (b.receipt->>'request_id')
      and b.receipt->>'replayed' = 'true'
     from _req a, _req_again b),
  'an identical repeat request replays the same request'
);

-- The customer cannot approve their own request.
select throws_ok(
  format(
    $f$ select public.decide_customer_override_reschedule_request(%L::uuid, 'approve', 'Self approval') $f$,
    (select receipt->>'request_id' from _req)
  ),
  '42501',
  'Staff only',
  'a customer cannot approve their own override request'
);

set local role postgres;

select ok(
  (select status = 'Reconfirmed' and booking_date = pg_temp.open_day(35)
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000301'),
  'a refused self-approval moves nothing'
);

-- Staff approve.
select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);
set local role authenticated;

create temp table _decision as
select public.decide_customer_override_reschedule_request(
  (select (receipt->>'request_id')::uuid from _req),
  'approve',
  'Moved with the customer'
) as receipt;

create temp table _decision_again as
select public.decide_customer_override_reschedule_request(
  (select (receipt->>'request_id')::uuid from _req),
  'approve',
  'Moved with the customer'
) as receipt;

select is(
  (select receipt->>'status' from _decision),
  'accepted',
  'staff approve the request for the confirmed override visit'
);

select is(
  (select receipt->>'replayed' from _decision_again),
  'true',
  'a repeat approval is a replay, not a second move'
);

set local role postgres;

select ok(
  (select status = 'Booked'
      and booking_date = pg_temp.open_day(28)
      and slot = '11:00'
      and staff_capacity_override
      and reminder_confirmed_at is null
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000301'),
  'approval moves the row, keeps the override and drops the old-date confirmation back to Booked'
);

-- The moved visit can be confirmed again for its new date.
select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000301'),
  'Reconfirmed',
  'the moved visit can be confirmed for its new date'
);

set local role postgres;

select is(
  (select count(*) from public.booking_events
    where booking_id = '27600000-0000-4000-8000-000000000301'
      and event_type = 'reconfirmed'),
  2::bigint,
  'one reconfirmed event per confirmed date'
);

-- ── Whole-visit confirm ──────────────────────────────────────────────────
select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);

do $$
begin
  -- Two dogs, one visit.
  perform public.create_staff_booking_group(
    jsonb_build_array(
      jsonb_build_object('id', '27600000-0000-4000-8000-000000000401',
        'dog_id', '27600000-0000-4000-8000-000000000011', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true),
      jsonb_build_object('id', '27600000-0000-4000-8000-000000000402',
        'dog_id', '27600000-0000-4000-8000-000000000012', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true)
    ),
    pg_temp.open_day(49)
  );
  -- Same customer, another date: another visit.
  perform public.create_staff_booking_group(
    jsonb_build_array(
      jsonb_build_object('id', '27600000-0000-4000-8000-000000000403',
        'dog_id', '27600000-0000-4000-8000-000000000013', 'slot', '11:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true)
    ),
    pg_temp.open_day(56)
  );
  -- Two dogs, one visit; one will already be Reconfirmed.
  perform public.create_staff_booking_group(
    jsonb_build_array(
      jsonb_build_object('id', '27600000-0000-4000-8000-000000000411',
        'dog_id', '27600000-0000-4000-8000-000000000011', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true),
      jsonb_build_object('id', '27600000-0000-4000-8000-000000000412',
        'dog_id', '27600000-0000-4000-8000-000000000012', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true)
    ),
    pg_temp.open_day(63)
  );
  -- Two dogs, one visit; one will have arrived.
  perform public.create_staff_booking_group(
    jsonb_build_array(
      jsonb_build_object('id', '27600000-0000-4000-8000-000000000421',
        'dog_id', '27600000-0000-4000-8000-000000000011', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true),
      jsonb_build_object('id', '27600000-0000-4000-8000-000000000422',
        'dog_id', '27600000-0000-4000-8000-000000000012', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true)
    ),
    pg_temp.open_day(70)
  );
end;
$$;

set local role postgres;

select ok(
  (select count(distinct visit_id) = 1 and bool_and(visit_id is not null)
     from public.bookings
    where id in ('27600000-0000-4000-8000-000000000401',
                 '27600000-0000-4000-8000-000000000402')),
  'fixture: the two-dog group shares one visit'
);

update public.bookings set status = 'Reconfirmed'
 where id = '27600000-0000-4000-8000-000000000411';

set local session_replication_role = replica;
update public.bookings set status = 'Arrived'
 where id = '27600000-0000-4000-8000-000000000422';
set local session_replication_role = default;

select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000401'),
  'Reconfirmed',
  'confirming one dog of a two-dog visit succeeds'
);

set local role postgres;

select ok(
  (select count(*) = 2
          and bool_and(status = 'Reconfirmed'
                       and reminder_confirmed_source = 'customer'
                       and reminder_confirmed_at is not null)
     from public.bookings
    where id in ('27600000-0000-4000-8000-000000000401',
                 '27600000-0000-4000-8000-000000000402')),
  'both dogs of the visit are Reconfirmed with the customer stamp'
);

select is(
  (select status from public.bookings
    where id = '27600000-0000-4000-8000-000000000403'),
  'Booked',
  'the customer''s booking on another visit is untouched'
);

select is(
  (select count(*) from public.booking_events
    where booking_id in ('27600000-0000-4000-8000-000000000401',
                         '27600000-0000-4000-8000-000000000402')
      and event_type = 'reconfirmed'),
  2::bigint,
  'one reconfirmed event per dog'
);

set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000402'),
  'Reconfirmed',
  'confirming the visit again through the other dog succeeds'
);

set local role postgres;

select is(
  (select count(*) from public.booking_events
    where booking_id in ('27600000-0000-4000-8000-000000000401',
                         '27600000-0000-4000-8000-000000000402')
      and event_type = 'reconfirmed'),
  2::bigint,
  'the repeat visit confirm writes no event'
);

set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000411'),
  'Reconfirmed',
  'confirming through an already Reconfirmed dog succeeds'
);

set local role postgres;

select ok(
  (select status = 'Reconfirmed' and reminder_confirmed_source = 'customer'
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000412'),
  'an already Reconfirmed dog brings its Booked sibling along'
);

select ok(
  (select status = 'Reconfirmed' and reminder_confirmed_at is null
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000411'),
  'the already Reconfirmed dog itself is not rewritten'
);

set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000421'),
  'Reconfirmed',
  'confirming a visit with an arrived dog succeeds for the booked one'
);

select throws_ok(
  $$ select public.confirm_customer_booking('27600000-0000-4000-8000-000000000422') $$,
  'SDK01',
  'booking_not_confirmable',
  'an arrived dog cannot be the confirm target'
);

set local role postgres;

select ok(
  (select bool_and(case id
                     when '27600000-0000-4000-8000-000000000421' then status = 'Reconfirmed'
                     else status = 'Arrived' end)
     from public.bookings
    where id in ('27600000-0000-4000-8000-000000000421',
                 '27600000-0000-4000-8000-000000000422')),
  'the arrived dog stays Arrived'
);

-- ── Approval refuses a requested date that has passed ───────────────────
select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);

do $$
begin
  perform public.create_staff_booking_group(
    jsonb_build_array(jsonb_build_object(
      'id', '27600000-0000-4000-8000-000000000501',
      'dog_id', '27600000-0000-4000-8000-000000000013',
      'slot', '09:00', 'size', 'small', 'service', 'Full Groom',
      'status', 'Booked', 'confirmed', true, 'staff_capacity_override', true
    )),
    pg_temp.open_day(77)
  );
end;
$$;

select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select throws_ok(
  $$ select public.request_customer_override_reschedule(
       '27600000-0000-4000-8000-000000000501',
       '[{"dog_id":"27600000-0000-4000-8000-000000000013","slot":"11:00","service":"Full Groom","addons":[]}]'::jsonb,
       (select pg_temp.london_today() - 1),
       'Yesterday please'
     ) $$,
  '22023',
  'requested_booking_date_must_not_be_in_the_past',
  'a customer cannot request a London date that has passed'
);

create temp table _stale as
select public.request_customer_override_reschedule(
  '27600000-0000-4000-8000-000000000501',
  '[{"dog_id":"27600000-0000-4000-8000-000000000013","slot":"11:00","service":"Full Groom","addons":[]}]'::jsonb,
  pg_temp.open_day(84),
  'Please move this one'
) as receipt;

set local role postgres;

-- Age the request: its requested date has now passed (staff took too long).
set local session_replication_role = replica;
update public.booking_change_requests
   set requested_booking_date = pg_temp.london_today() - 1
 where id = (select (receipt->>'request_id')::uuid from _stale);
set local session_replication_role = default;

select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);
set local role authenticated;

select throws_ok(
  format(
    $f$ select public.decide_customer_override_reschedule_request(%L::uuid, 'approve', 'Too late') $f$,
    (select receipt->>'request_id' from _stale)
  ),
  '22023',
  'requested_booking_date_must_not_be_in_the_past',
  'staff cannot approve a move onto a date that has passed'
);

set local role postgres;

select ok(
  (select status = 'Booked' and booking_date = pg_temp.open_day(77)
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000501')
  and (select status = 'pending_staff'
         from public.booking_change_requests
        where id = (select (receipt->>'request_id')::uuid from _stale)),
  'the refused approval moves nothing and leaves the request pending'
);

set local role authenticated;

select is(
  public.decide_customer_override_reschedule_request(
    (select (receipt->>'request_id')::uuid from _stale),
    'deny',
    'The date has passed'
  )->>'status',
  'declined',
  'staff can still deny the stale request'
);

set local role postgres;

-- ── A pending override request survives the customer's own confirm ──────
select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);

do $$
begin
  perform public.create_staff_booking_group(
    jsonb_build_array(jsonb_build_object(
      'id', '27600000-0000-4000-8000-000000000601',
      'dog_id', '27600000-0000-4000-8000-000000000013',
      'slot', '09:00', 'size', 'small', 'service', 'Full Groom',
      'status', 'Booked', 'confirmed', true, 'staff_capacity_override', true
    )),
    pg_temp.open_day(91)
  );
  perform public.create_staff_booking_group(
    jsonb_build_array(jsonb_build_object(
      'id', '27600000-0000-4000-8000-000000000602',
      'dog_id', '27600000-0000-4000-8000-000000000012',
      'slot', '09:00', 'size', 'small', 'service', 'Full Groom',
      'status', 'Booked', 'confirmed', true, 'staff_capacity_override', true
    )),
    pg_temp.open_day(98)
  );
end;
$$;

select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000001', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

create temp table _fresh as
select public.request_customer_override_reschedule(
  '27600000-0000-4000-8000-000000000601',
  '[{"dog_id":"27600000-0000-4000-8000-000000000013","slot":"11:00","service":"Full Groom","addons":[]}]'::jsonb,
  pg_temp.open_day(105),
  'Move it, then I confirm'
) as receipt;

create temp table _stale_other as
select public.request_customer_override_reschedule(
  '27600000-0000-4000-8000-000000000602',
  '[{"dog_id":"27600000-0000-4000-8000-000000000012","slot":"11:00","service":"Full Groom","addons":[]}]'::jsonb,
  pg_temp.open_day(112),
  'Move this one too'
) as receipt;

set local role postgres;
-- Something else changes the second visit after its request was made.
update public.bookings set payment = 'Deposit Paid'
 where id = '27600000-0000-4000-8000-000000000602';

set local role authenticated;

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000601'),
  'Reconfirmed',
  'the customer confirms a visit that has a pending move request'
);

select is(
  public.confirm_customer_booking('27600000-0000-4000-8000-000000000602'),
  'Reconfirmed',
  'the customer confirms the visit whose request is already stale'
);

set local role postgres;

select ok(
  (select r.source_revision = v.row_revision
     from public.booking_change_requests r
     join public.booking_visits v on v.id = r.source_visit_id
    where r.id = (select (receipt->>'request_id')::uuid from _fresh)),
  'the fresh request is carried forward to the confirmed visit revision'
);

select set_config('request.jwt.claim.sub', '27600000-0000-4000-8000-000000000003', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27600000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);
set local role authenticated;

select is(
  public.decide_customer_override_reschedule_request(
    (select (receipt->>'request_id')::uuid from _fresh),
    'approve',
    'Moved after the customer confirmed'
  )->>'status',
  'accepted',
  'staff can approve a request after the customer confirmed the visit'
);

select throws_ok(
  format(
    $f$ select public.decide_customer_override_reschedule_request(%L::uuid, 'approve', 'Stale') $f$,
    (select receipt->>'request_id' from _stale_other)
  ),
  'SDR03',
  'reschedule_request_source_changed',
  'a request made stale by another change is still refused after a confirm'
);

set local role postgres;

select ok(
  (select status = 'Booked' and booking_date = pg_temp.open_day(105) and slot = '11:00'
     from public.bookings
    where id = '27600000-0000-4000-8000-000000000601'),
  'the approved move lands and returns the visit to Booked for its new date'
);

select * from finish();
rollback;
