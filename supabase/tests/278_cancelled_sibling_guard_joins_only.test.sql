-- 20261206100000: an existing dog in a partly cancelled group can be edited.
--
-- A customer books two dogs as one group (group_id set); staff cancel one.
-- Before this migration validate_booking_capacity() refused EVERY update of
-- the remaining dog with SDC03 booking_visit_already_cancelled, so it could
-- not be confirmed (customer or WhatsApp) or even have its notes edited. The
-- guard now applies only to rows joining the group on that date, and to
-- reviving a cancelled row; both are still refused here.
--
-- Every write below runs with triggers enabled. Synthetic Mondays in 2099.

begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

\ir fixtures/ensure_local_vault_secrets.psql

-- Fixture setup only. Every assertion runs with the real triggers.
set local session_replication_role = replica;

insert into public.humans (id, name, surname, address)
values ('27800000-0000-4000-8000-000000000010', 'pgTAP 278', 'Partial Group', '278 Synthetic Street');

insert into public.dogs (id, name, breed, human_id, size, is_pregnant)
select
  ('27810000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid,
  'Partial' || i, 'Poodle',
  '27800000-0000-4000-8000-000000000010', 'small', false
from generate_series(1, 5) as i;

-- Group G on 2099-03-09: dog 1 still Booked, dog 2 cancelled by staff.
-- Dog 3 is in G on another date; dog 4 is in another group on 2099-03-09.
insert into public.bookings (id, group_id, booking_date, slot, dog_id, size, service, status, cancel_reason)
values
  ('27820001-0000-4000-8000-000000000001', '27830000-0000-4000-8000-000000000001',
   date '2099-03-09', '09:00', '27810000-0000-4000-8000-000000000001', 'small', 'full-groom', 'Booked', null),
  ('27820002-0000-4000-8000-000000000001', '27830000-0000-4000-8000-000000000001',
   date '2099-03-09', '09:00', '27810000-0000-4000-8000-000000000002', 'small', 'full-groom', 'Cancelled', 'Staff cancelled'),
  ('27820003-0000-4000-8000-000000000001', '27830000-0000-4000-8000-000000000001',
   date '2099-03-16', '09:00', '27810000-0000-4000-8000-000000000003', 'small', 'full-groom', 'Booked', null),
  ('27820004-0000-4000-8000-000000000001', '27830000-0000-4000-8000-000000000002',
   date '2099-03-09', '10:00', '27810000-0000-4000-8000-000000000004', 'small', 'full-groom', 'Booked', null);

set local session_replication_role = default;

-- ── 1. The remaining dog can be edited and confirmed ─────────────────
select lives_ok(
  $$update public.bookings set notes = 'Prefers a short trim'
     where id = '27820001-0000-4000-8000-000000000001'$$,
  'a staff notes edit on the remaining dog is allowed'
);

select lives_ok(
  $$update public.bookings
       set status = 'Reconfirmed',
           reminder_confirmed_at = now(),
           reminder_confirmed_source = 'customer'
     where id = '27820001-0000-4000-8000-000000000001'$$,
  'confirming the remaining dog (the customer and WhatsApp write) is allowed'
);

select is(
  (select status || '|' || coalesce(notes, '') || '|' || reminder_confirmed_source
     from public.bookings where id = '27820001-0000-4000-8000-000000000001'),
  'Reconfirmed|Prefers a short trim|customer',
  'the row carries both writes'
);

-- ── 2. The guard still guards ────────────────────────────────────────
select throws_ok(
  $$update public.bookings set status = 'Booked'
     where id = '27820002-0000-4000-8000-000000000001'$$,
  'SDC03',
  'booking_visit_already_cancelled',
  'reviving the cancelled dog is still refused'
);

select throws_ok(
  $$insert into public.bookings (id, group_id, booking_date, slot, dog_id, size, service, status)
    values ('27820005-0000-4000-8000-000000000001', '27830000-0000-4000-8000-000000000001',
            date '2099-03-09', '10:30', '27810000-0000-4000-8000-000000000005', 'small', 'full-groom', 'Booked')$$,
  'SDC03',
  'booking_visit_already_cancelled',
  'a new booking cannot join the group on the date with the cancelled dog'
);

select throws_ok(
  $$update public.bookings set group_id = '27830000-0000-4000-8000-000000000001'
     where id = '27820004-0000-4000-8000-000000000001'$$,
  'SDC03',
  'booking_visit_already_cancelled',
  'another booking cannot be regrouped into it'
);

select throws_ok(
  $$update public.bookings set booking_date = date '2099-03-09'
     where id = '27820003-0000-4000-8000-000000000001'$$,
  'SDC03',
  'booking_visit_already_cancelled',
  'a member on another date cannot be moved onto that date'
);

select is(
  (select count(*) from public.bookings
    where group_id = '27830000-0000-4000-8000-000000000001'
      and booking_date = date '2099-03-09'
      and status = 'Cancelled'),
  1::bigint,
  'the cancelled dog stays cancelled'
);

select * from finish();
rollback;
