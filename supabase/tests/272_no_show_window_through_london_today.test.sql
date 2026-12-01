-- The no-show window ends on London today (ADR 015, migration
-- 20261130210000). A future-dated no-show does not count. A no-show older
-- than 12 months does not appear in the staff history, even when go-live
-- is earlier than that. The go-live lower bound is unchanged.

begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

\ir fixtures/ensure_local_vault_secrets.psql

insert into auth.users (id) values
  ('27200000-0000-4000-8000-000000000001');
insert into public.staff_profiles (user_id, role, display_name) values
  ('27200000-0000-4000-8000-000000000001', 'owner', 'Window Owner');
insert into public.humans (id, name, surname) values
  ('27200000-0000-4000-8000-000000000010', 'Window', 'Owner');
insert into public.dogs (id, name, breed, size, human_id) values
  ('27200000-0000-4000-8000-000000000011', 'Window', 'Poodle', 'small',
   '27200000-0000-4000-8000-000000000010');

-- Earlier than the 13-month-old row, so the 12-month bound is what excludes it.
update smarter_dog_private.policy_milestones
   set effective_at = (now() at time zone 'Europe/London') - interval '24 months'
 where key = 'same_day_no_show_v1';

set local session_replication_role = replica;
insert into public.bookings (id, dog_id, booking_date, slot, status, service, size) values
  ('27200000-0000-4000-8000-000000000101', '27200000-0000-4000-8000-000000000011',
   (now() at time zone 'Europe/London')::date, '09:00', 'No-show', 'full-groom', 'small'),
  ('27200000-0000-4000-8000-000000000102', '27200000-0000-4000-8000-000000000011',
   (now() at time zone 'Europe/London')::date + 14, '09:00', 'No-show', 'full-groom', 'small'),
  ('27200000-0000-4000-8000-000000000103', '27200000-0000-4000-8000-000000000011',
   ((now() at time zone 'Europe/London') - interval '13 months')::date, '09:00', 'No-show', 'full-groom', 'small');
set local session_replication_role = origin;

select set_config(
  'request.jwt.claims',
  '{"sub":"27200000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
select set_config('request.jwt.claim.sub', '27200000-0000-4000-8000-000000000001', true);

select is(
  smarter_dog_private.no_show_count('27200000-0000-4000-8000-000000000010'),
  1,
  'a future-dated no-show does not count, and neither does one older than 12 months'
);

select is(
  (public.staff_customer_no_show_history('27200000-0000-4000-8000-000000000010')->>'count')::integer,
  1,
  'the staff history count uses the same window'
);

select is(
  (
    select array_agg(item->>'bookingDate' order by item->>'bookingDate')
      from jsonb_array_elements(
        public.staff_customer_no_show_history('27200000-0000-4000-8000-000000000010')->'items'
      ) item
  ),
  array[(now() at time zone 'Europe/London')::date::text],
  'the in-window history is London today only'
);

select ok(
  not exists (
    select 1
      from jsonb_array_elements(
        public.staff_customer_no_show_history('27200000-0000-4000-8000-000000000010')->'items'
      ) item
     where (item->>'bookingDate')::date
           = ((now() at time zone 'Europe/London') - interval '13 months')::date
  ),
  'a no-show older than 12 months does not appear in the in-window history'
);

select ok(
  not exists (
    select 1
      from jsonb_array_elements(
        public.staff_customer_no_show_history('27200000-0000-4000-8000-000000000010')->'items'
      ) item
     where (item->>'bookingDate')::date = (now() at time zone 'Europe/London')::date + 14
  ),
  'a future-dated no-show does not appear in the in-window history'
);

select * from finish();
rollback;
