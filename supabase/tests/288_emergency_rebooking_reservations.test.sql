-- Emergency Rebooking (Milestone 2): private reservation enforcement,
-- replacement date validation (1..3, normally closed staffing auth, holiday
-- rejection, capacity guard), ordinary customer refusal, cross-closure
-- isolation, expiry/revocation, and portal/capacity gate enforcement.

begin;
create extension if not exists pgtap with schema extensions;
select plan(30);

\ir fixtures/ensure_local_vault_secrets.psql

-- Users: staff, customer A (Closure 1), customer B (ordinary/other), customer C (Closure 2)
insert into auth.users (id) values
  ('28700000-0000-4000-8000-000000000001'),
  ('28700000-0000-4000-8000-000000000002'),
  ('28700000-0000-4000-8000-000000000003'),
  ('28700000-0000-4000-8000-000000000004');
insert into public.staff_profiles (user_id, role, display_name) values
  ('28700000-0000-4000-8000-000000000001', 'staff', 'Reservation Staff');

insert into public.humans (id, name, surname, phone, whatsapp, approved_at, address, policies_accepted_at, customer_user_id, blocked_slots) values
  ('28700000-0000-4000-8000-000000000010', 'CustA', 'Displaced1', '07700900301', true, now(), '1 Test Way', now(), '28700000-0000-4000-8000-000000000002', '{}'),
  ('28700000-0000-4000-8000-000000000011', 'CustB', 'Ordinary',   '07700900302', true, now(), '2 Test Way', now(), '28700000-0000-4000-8000-000000000003', '{}'),
  ('28700000-0000-4000-8000-000000000012', 'CustC', 'Displaced2', '07700900303', true, now(), '3 Test Way', now(), '28700000-0000-4000-8000-000000000004', '{}');

insert into public.dogs (id, name, breed, size, human_id, is_pregnant) values
  ('28700000-0000-4000-8000-000000000021', 'Amber', 'Cocker', 'small', '28700000-0000-4000-8000-000000000010', false),
  ('28700000-0000-4000-8000-000000000022', 'Bertie', 'Cavapoo', 'medium', '28700000-0000-4000-8000-000000000010', false),
  ('28700000-0000-4000-8000-000000000023', 'Ruby', 'Terrier', 'small', '28700000-0000-4000-8000-000000000011', false),
  ('28700000-0000-4000-8000-000000000024', 'Oscar', 'Poodle', 'small', '28700000-0000-4000-8000-000000000012', false),
  ('28700000-0000-4000-8000-000000000025', 'Bump', 'Spaniel', 'small', '28700000-0000-4000-8000-000000000010', true);

-- Future dates:
-- 2099-03-02 = Monday (Closure 1 date)
-- 2099-03-09 = Monday (NO day_settings row — weekly default open; Replacement 1 for Closure 1)
-- 2099-03-10 = Tuesday (open; has existing booking for CustB; Replacement 2 for Closure 1)
-- 2099-03-12 = Thursday (normally closed; Replacement 3 for Closure 1 when staffingAuthorised=true)
-- 2099-03-16 = Monday (Closure 2 date)
-- 2099-03-17 = Tuesday (Replacement 1 for Closure 2)
-- 2099-03-23..2099-03-26 = Salon Holiday (Mon-Thu)
insert into public.day_settings (setting_date, is_open, overrides) values
  ('2099-03-02', true, '{}'),
  ('2099-03-10', true, '{}'),
  ('2099-03-16', true, '{}'),
  ('2099-03-17', true, '{}'),
  ('2099-03-31', true, '{}');

set local request.jwt.claims = '{"sub":"28700000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;

-- Create salon holiday 2099-03-23 .. 2099-03-26 (reopens 2099-03-30 Monday)
select public.save_salon_holiday(
  '28700000-0000-4000-8000-000000000090'::uuid, 0,
  current_date, '2099-03-23'::date, '2099-03-30'::date, true
);

-- Seed 2-dog visit for CustA on Closure 1 date (2099-03-02)
select count(*) from public.create_staff_booking_group(
  '[
    {"id":"28700000-0000-4000-8000-000000000101","dog_id":"28700000-0000-4000-8000-000000000021","slot":"08:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true},
    {"id":"28700000-0000-4000-8000-000000000102","dog_id":"28700000-0000-4000-8000-000000000022","slot":"09:00","size":"medium","service":"Bath & Brush","status":"Booked","confirmed":true}
  ]'::jsonb,
  '2099-03-02'
);

-- Seed existing booking for ordinary customer CustB on replacement date 2099-03-10 AND future open date 2099-03-30
select count(*) from public.create_staff_booking_group(
  '[
    {"id":"28700000-0000-4000-8000-000000000103","dog_id":"28700000-0000-4000-8000-000000000023","slot":"10:00","size":"small","service":"Full Groom","status":"Booked","confirmed":false}
  ]'::jsonb,
  '2099-03-10'
);

-- Seed visit for CustC on Closure 2 date (2099-03-16)
select count(*) from public.create_staff_booking_group(
  '[
    {"id":"28700000-0000-4000-8000-000000000104","dog_id":"28700000-0000-4000-8000-000000000024","slot":"09:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true}
  ]'::jsonb,
  '2099-03-16'
);

-- 1-4: Validation of replacement date bounds, normally-closed auth, and holiday rejection
select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "bad-0-dates",
    "closureDate": "2099-03-02",
    "reasonCode": "staff_sickness",
    "replacementDates": []
  }'::jsonb)$$,
  '22023', 'emergency_closure_requires_1_to_3_replacement_dates',
  'rejects 0 replacement dates'
);

select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "bad-4-dates",
    "closureDate": "2099-03-02",
    "reasonCode": "staff_sickness",
    "replacementDates": [
      {"date": "2099-03-09"},
      {"date": "2099-03-10"},
      {"date": "2099-03-11"},
      {"date": "2099-03-17"}
    ]
  }'::jsonb)$$,
  '22023', 'emergency_closure_requires_1_to_3_replacement_dates',
  'rejects more than 3 replacement dates'
);

select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "bad-thursday-no-auth",
    "closureDate": "2099-03-02",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-03-12"}]
  }'::jsonb)$$,
  '22023', 'replacement_date_closed_requires_staffing_auth',
  'normally closed replacement date rejected without explicit staffing authorisation'
);

select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "bad-holiday",
    "closureDate": "2099-03-02",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-03-23", "staffingAuthorised": true}]
  }'::jsonb)$$,
  '22023', 'emergency_closure_replacement_holiday_conflict',
  'holiday replacement date rejected even with staffing authorisation'
);

-- 5: Capacity sufficiency check — create 13 synthetic dogs/bookings on 2099-03-17 then try Closure 1 with 2 dogs -> insufficient capacity
do $$
declare
  i int;
  v_dog_id uuid;
begin
  for i in 1..13 loop
    v_dog_id := ('28700000-0000-4000-8000-' || lpad((200 + i)::text, 12, '0'))::uuid;
    insert into public.dogs (id, name, breed, size, human_id, is_pregnant)
    values (v_dog_id, 'Filler' || i, 'Poodle', 'small', '28700000-0000-4000-8000-000000000011', false);
    insert into public.bookings (booking_date, slot, dog_id, size, service, status, staff_capacity_override)
    values (
      '2099-03-17',
      (array['08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00'])[((i - 1) % 10) + 1],
      v_dog_id,
      'small', 'Full Groom', 'Booked', true
    );
  end loop;
end $$;

select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "bad-capacity",
    "closureDate": "2099-03-02",
    "reasonCode": "staff_sickness",
    "replacementDates": [{"date": "2099-03-17"}]
  }'::jsonb)$$,
  '22023', 'emergency_closure_insufficient_capacity',
  'rejects activation when remaining capacity is insufficient and partial resolution is off'
);

-- Clean up those 13 synthetic bookings and dogs before activating Closure 1 & 2
delete from public.bookings where booking_date = '2099-03-17';
delete from public.dogs where id::text like '28700000-0000-4000-8000-0000000002%';

-- 6: Activate Closure 1 with 3 replacement dates: Mon (no day_settings row), Tue (existing CustB booking), Thu (staffingAuthorised=true)
select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-1-ok",
    "closureDate": "2099-03-02",
    "reasonCode": "staff_sickness",
    "replacementDates": [
      {"date": "2099-03-09"},
      {"date": "2099-03-10"},
      {"date": "2099-03-12", "staffingAuthorised": true, "staffingNote": "Extra Thursday cover"}
    ]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  'Closure 1 activated with 3 replacement dates including staffing-authorised Thursday'
);

-- Activate Closure 2 (2099-03-16 -> 2099-03-17)
select is(
  (public.activate_emergency_closure('{
    "idempotencyKey": "closure-2-ok",
    "closureDate": "2099-03-16",
    "reasonCode": "emergency_closure",
    "replacementDates": [{"date": "2099-03-17"}]
  }'::jsonb)->>'affectedVisitCount')::int,
  1,
  'Closure 2 activated'
);

-- 8: Overlapping reservation on same replacement date is rejected
select throws_ok(
  $$select public.activate_emergency_closure('{
    "idempotencyKey": "closure-overlap",
    "closureDate": "2099-03-31",
    "reasonCode": "other",
    "replacementDates": [{"date": "2099-03-09"}]
  }'::jsonb)$$,
  '40001', 'emergency_closure_replacement_already_reserved',
  'cannot reserve a date already reserved by another active closure'
);

-- 9-15: Ordinary customer (CustB) availability reads & booking writes MUST hide/reject reserved dates
reset role;
set local request.jwt.claims = '{"sub":"28700000-0000-4000-8000-000000000003","role":"authenticated"}';
set local role authenticated;

select is(
  (select is_open from public.get_open_days('2099-03-08', '2099-03-14') where setting_date = '2099-03-09'),
  false,
  'get_open_days reports reserved Monday (even without day_settings row) as closed to ordinary customers'
);

select is(
  (select is_open from public.get_open_days('2099-03-08', '2099-03-14') where setting_date = '2099-03-12'),
  false,
  'get_open_days reports staffing-opened reserved Thursday as closed to ordinary customers'
);

select throws_ok(
  $$select public.create_customer_booking_group(
    '[{"dog_id":"28700000-0000-4000-8000-000000000023","slot":"09:00","service":"Full Groom","size":"small"}]'::jsonb,
    '2099-03-09'::date
  )$$,
  'P0001', 'That date is currently closed for online booking',
  'ordinary customer booking insert rejected on reserved Monday'
);

select throws_ok(
  $$select public.create_customer_booking_group(
    '[{"dog_id":"28700000-0000-4000-8000-000000000023","slot":"09:00","service":"Full Groom","size":"small"}]'::jsonb,
    '2099-03-12'::date
  )$$,
  'P0001', 'That date is currently closed for online booking',
  'ordinary customer booking insert rejected on reserved Thursday'
);

-- Existing booking on replacement date 2099-03-10 is preserved AND still confirmable by CustB!
select is(
  public.confirm_customer_booking('28700000-0000-4000-8000-000000000103'::uuid),
  'Reconfirmed',
  'existing booking on replacement date remains intact and confirmable by its owner'
);

-- CustB cannot reschedule their booking onto another reserved date (2099-03-09)
select throws_ok(
  $$select public.reschedule_customer_booking(
    '28700000-0000-4000-8000-000000000103'::uuid,
    '[{"dog_id":"28700000-0000-4000-8000-000000000023","slot":"09:00","service":"Full Groom"}]'::jsonb,
    '2099-03-09'::date,
    'Trying reserved date'
  )$$,
  'P0001', 'That date is currently closed for online booking',
  'ordinary customer reschedule rejected on reserved date'
);

-- Service-role availability RPCs also omit reserved dates
reset role;
set local request.jwt.claims = '';
set local role service_role;

select is(
  (select count(*) from public.get_small_medium_availability('2099-03-09', '2099-03-12')
    where booking_date in ('2099-03-09', '2099-03-10', '2099-03-12'))::int,
  0,
  'get_small_medium_availability hides all actively reserved dates'
);

select is(
  (select count(*) from public.get_large_dog_day_availability('2099-03-09', '2099-03-12')
    where booking_date in ('2099-03-09', '2099-03-10', '2099-03-12'))::int,
  0,
  'get_large_dog_day_availability hides all actively reserved dates'
);

-- Direct non-staff booking insert (e.g., WhatsApp path) is also blocked on reserved date
reset role;
select throws_ok(
  $$insert into public.bookings (booking_date, slot, dog_id, size, service, status)
    values ('2099-03-09', '10:30', '28700000-0000-4000-8000-000000000023', 'small', 'Full Groom', 'Booked')$$,
  'P0001', 'That date is currently closed for online booking',
  'direct non-staff booking insert rejected on reserved date'
);

-- 18-29: Invitation security, cross-closure denial, capacity/gate enforcement, and authorised multi-dog rebooking
set local role service_role;

-- Unknown token returns uniform unavailable
select is(
  public.emergency_rebooking_resolve_invitation(repeat('a', 64), false)->>'status',
  'unavailable',
  'unknown invitation token returns uniform unavailable'
);

-- Issue invitation for Closure 1 (CustA) and Closure 2 (CustC)
select ok(
  public.emergency_rebooking_issue_invitation(
    (select v.id from public.emergency_closure_visits v
       join public.emergency_closures c on c.id = v.closure_id
      where c.idempotency_key = 'closure-1-ok'),
    repeat('1', 64), 168, 'system', null
  ) is not null,
  'issued invitation for Closure 1'
);

select ok(
  public.emergency_rebooking_issue_invitation(
    (select v.id from public.emergency_closure_visits v
       join public.emergency_closures c on c.id = v.closure_id
      where c.idempotency_key = 'closure-2-ok'),
    repeat('2', 64), 168, 'system', null
  ) is not null,
  'issued invitation for Closure 2'
);

-- Verify CustA resolves ONLY Closure 1's 3 dates (no Closure 2 date, no CustB info)
select is(
  jsonb_array_length(public.emergency_rebooking_resolve_invitation(repeat('1', 64), true)->'reservedDates'),
  3,
  'Closure 1 invitation sees only Closure 1''s 3 authorised replacement dates'
);

-- Cross-closure isolation: CustC (Closure 2) CANNOT book onto Closure 1's reserved date (2099-03-09)
select throws_ok(
  $$select public.emergency_rebooking_submit_choice(
    repeat('2', 64),
    'rebook',
    jsonb_build_object(
      'idempotencyKey', 'cross-closure-attack',
      'targetDate', '2099-03-09',
      'allocations', jsonb_build_array(jsonb_build_object(
        'bookingId', '28700000-0000-4000-8000-000000000104',
        'dogId', '28700000-0000-4000-8000-000000000024',
        'slot', '09:00'
      ))
    )
  )$$,
  'P0001', 'replacement_date_not_authorised_for_closure',
  'displaced customer from Closure 2 cannot book Closure 1''s reserved date'
);

-- Expired invitation is rejected
reset role;
update smarter_dog_private.emergency_rebooking_invitations
   set expires_at = now() - interval '1 minute'
 where token_hash = repeat('2', 64);
set local role service_role;

select is(
  public.emergency_rebooking_resolve_invitation(repeat('2', 64), false)->>'status',
  'unavailable',
  'expired invitation resolves as unavailable'
);

select throws_ok(
  $$select public.emergency_rebooking_submit_choice(
    repeat('2', 64),
    'rebook',
    jsonb_build_object(
      'idempotencyKey', 'expired-attempt',
      'targetDate', '2099-03-17',
      'allocations', jsonb_build_array(jsonb_build_object(
        'bookingId', '28700000-0000-4000-8000-000000000104',
        'dogId', '28700000-0000-4000-8000-000000000024',
        'slot', '09:00'
      ))
    )
  )$$,
  'P0002', 'invitation_unavailable',
  'expired invitation cannot submit a replacement booking'
);

-- Revoking Closure 2's invitation (reissue then revoke) rejects submission
select ok(
  public.emergency_rebooking_issue_invitation(
    (select v.id from public.emergency_closure_visits v
       join public.emergency_closures c on c.id = v.closure_id
      where c.idempotency_key = 'closure-2-ok'),
    repeat('3', 64), 168, 'system', null
  ) is not null,
  'reissued invitation for Closure 2'
);
reset role;
update smarter_dog_private.emergency_rebooking_invitations
   set status = 'revoked', revoked_at = now(), revoked_reason = 'manual_revoke'
 where token_hash = repeat('3', 64);
set local role service_role;

select is(
  public.emergency_rebooking_resolve_invitation(repeat('3', 64), false)->>'status',
  'unavailable',
  'revoked invitation returns unavailable'
);

-- Capacity/slot rules STILL enforced for valid invitations:
-- CustB has 1 booking at 10:00 on 2099-03-10; adding 1 more leaves 0 seats free (or 1 seat free before);
-- trying to place 2 dogs in 10:00 must fail!
reset role;
set local request.jwt.claims = '{"sub":"28700000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
insert into public.bookings (booking_date, slot, dog_id, size, service, status)
values
  ('2099-03-10', '10:00', '28700000-0000-4000-8000-000000000024', 'small', 'Full Groom', 'Booked');
reset role;
set local role service_role;

select throws_ok(
  $$select public.emergency_rebooking_submit_choice(
    repeat('1', 64),
    'rebook',
    jsonb_build_object(
      'idempotencyKey', 'overbook-1000',
      'targetDate', '2099-03-10',
      'allocations', jsonb_build_array(
        jsonb_build_object('bookingId', '28700000-0000-4000-8000-000000000101', 'dogId', '28700000-0000-4000-8000-000000000021', 'slot', '10:00'),
        jsonb_build_object('bookingId', '28700000-0000-4000-8000-000000000102', 'dogId', '28700000-0000-4000-8000-000000000022', 'slot', '10:00')
      )
    )
  )$$,
  'P0001', 'Slot is full',
  'authorised invitation cannot bypass slot capacity trigger'
);

-- Authorised multi-dog rebooking onto Closure 1's staffing-authorised Thursday (2099-03-12) SUCCEEDS and auto-releases Closure 1!
select is(
  (public.emergency_rebooking_submit_choice(
    repeat('1', 64),
    'rebook',
    jsonb_build_object(
      'idempotencyKey', 'cust-a-rebook-1',
      'targetDate', '2099-03-12',
      'allocations', jsonb_build_array(
        jsonb_build_object('bookingId', '28700000-0000-4000-8000-000000000101', 'dogId', '28700000-0000-4000-8000-000000000021', 'slot', '08:30'),
        jsonb_build_object('bookingId', '28700000-0000-4000-8000-000000000102', 'dogId', '28700000-0000-4000-8000-000000000022', 'slot', '09:00')
      )
    )
  )->>'closureAutoReleased')::boolean,
  true,
  'authorised 2-dog rebooking succeeds on reserved Thursday and triggers auto-release'
);

-- Verify multi-dog replacement bookings share one non-null group_id and CustB's existing booking on 2099-03-10 stayed intact
reset role;
select is(
  (select count(distinct group_id) from public.bookings
    where booking_date = '2099-03-12' and dog_id in ('28700000-0000-4000-8000-000000000021', '28700000-0000-4000-8000-000000000022')
      and group_id is not null)::int,
  1,
  'multi-dog replacement bookings share one group_id'
);

select is(
  (select status from public.bookings where id = '28700000-0000-4000-8000-000000000103'),
  'Reconfirmed',
  'existing booking on replacement date remained untouched after closure activation and auto-release'
);

select * from finish();
rollback;
