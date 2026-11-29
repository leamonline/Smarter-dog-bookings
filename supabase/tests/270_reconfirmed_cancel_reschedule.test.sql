-- Reconfirmed bookings stay cancellable and reschedulable across portal,
-- WhatsApp cancel, and WhatsApp reschedule RPCs (20261129120000).

begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

\ir fixtures/ensure_local_vault_secrets.psql

select ((now() at time zone 'Europe/London')::time < time '23:50') as can_run_same_day \gset

create or replace function pg_temp.open_day(p_offset int)
returns date language plpgsql as $$
declare d date := (now() at time zone 'Europe/London')::date + p_offset;
begin
  while extract(isodow from d) > 3 loop d := d + 1; end loop;
  return d;
end;
$$;

set local session_replication_role = replica;
insert into auth.users (id) values
  ('27000000-0000-4000-8000-000000000001');
insert into public.humans (id, name, surname, customer_user_id) values
  ('27000000-0000-4000-8000-000000000002', 'Reconfirmed', 'Portal', '27000000-0000-4000-8000-000000000001'),
  ('27000000-0000-4000-8000-000000000003', 'Reconfirmed', 'WhatsApp', null);
insert into public.dogs (id, name, breed, human_id, size) values
  ('27000000-0000-4000-8000-000000000011', 'Biscuit', 'Poodle', '27000000-0000-4000-8000-000000000002', 'small'),
  ('27000000-0000-4000-8000-000000000012', 'Milo', 'Cockapoo', '27000000-0000-4000-8000-000000000003', 'small'),
  ('27000000-0000-4000-8000-000000000013', 'Pip', 'Terrier', '27000000-0000-4000-8000-000000000003', 'small');
insert into public.bookings (id, dog_id, group_id, booking_date, slot, status, service, size) values
  -- Portal: future Reconfirmed booking
  ('27000000-0000-4000-8000-000000000101', '27000000-0000-4000-8000-000000000011', null,
   (now() at time zone 'Europe/London')::date + 7, '09:00', 'Reconfirmed', 'full-groom', 'small'),
  -- Portal: same-day Reconfirmed booking
  ('27000000-0000-4000-8000-000000000102', '27000000-0000-4000-8000-000000000011', null,
   (now() at time zone 'Europe/London')::date, '23:59', 'Reconfirmed', 'full-groom', 'small'),
  -- WhatsApp cancel by id / group: Reconfirmed bookings
  ('27000000-0000-4000-8000-000000000201', '27000000-0000-4000-8000-000000000012', null,
   (now() at time zone 'Europe/London')::date + 7, '09:30', 'Reconfirmed', 'full-groom', 'small'),
  ('27000000-0000-4000-8000-000000000202', '27000000-0000-4000-8000-000000000013', '27000000-0000-4000-8000-000000000200',
   (now() at time zone 'Europe/London')::date + 8, '10:00', 'Reconfirmed', 'full-groom', 'small'),
  -- WhatsApp atomic reschedule: Reconfirmed booking
  ('27000000-0000-4000-8000-000000000301', '27000000-0000-4000-8000-000000000012', null,
   pg_temp.open_day(30), '10:30', 'Reconfirmed', 'full-groom', 'small');
set local session_replication_role = origin;

insert into public.whatsapp_flow_sessions (flow_token, phone_e164, human_id, flow_type, status, expires_at) values
  ('reconfirmed-flow-token-1', '+447700900270', '27000000-0000-4000-8000-000000000003', 'cancel_reschedule', 'active', now() + interval '1 hour');

-- ── Portal: cancelling future Reconfirmed booking succeeds ──────────
select set_config('request.jwt.claim.sub', '27000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"27000000-0000-4000-8000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select lives_ok(
  $$select * from public.cancel_customer_booking('27000000-0000-4000-8000-000000000101', 'Plans changed')$$,
  'customer portal can cancel a future Reconfirmed booking'
);
set local role postgres;
select is(
  (select status from public.bookings where id = '27000000-0000-4000-8000-000000000101'),
  'Cancelled',
  'cancelling a future Reconfirmed booking writes Cancelled'
);

\if :can_run_same_day
set local role authenticated;
select lives_ok(
  $$select * from public.cancel_customer_booking('27000000-0000-4000-8000-000000000102', 'Ill today')$$,
  'customer portal can cancel a same-day Reconfirmed booking'
);
set local role postgres;
select is(
  (select status from public.bookings where id = '27000000-0000-4000-8000-000000000102'),
  'No-show',
  'cancelling a same-day Reconfirmed booking classifies to No-show'
);
\else
select skip('after 23:50 London time a same-day appointment has started', 2);
\endif

-- ── WhatsApp cancel & reschedule RPCs accept Reconfirmed ────────────
set local role postgres;
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claims', '{"role":"service_role"}', true);

select is(
  (select cancelled_count from public.cancel_whatsapp_booking_by_id(
    '27000000-0000-4000-8000-000000000201',
    '27000000-0000-4000-8000-000000000003',
    'Customer cancelled on WhatsApp'
  )),
  1,
  'cancel_whatsapp_booking_by_id cancels a Reconfirmed booking'
);
select is(
  (select status from public.bookings where id = '27000000-0000-4000-8000-000000000201'),
  'Cancelled',
  'WhatsApp by-id cancel writes Cancelled on the Reconfirmed row'
);

select is(
  (select cancelled_count from public.cancel_whatsapp_booking_group(
    '27000000-0000-4000-8000-000000000200',
    '27000000-0000-4000-8000-000000000003',
    'Customer cancelled group on WhatsApp'
  )),
  1,
  'cancel_whatsapp_booking_group cancels a Reconfirmed group'
);

select lives_ok(
  format(
    $$select * from public.reschedule_whatsapp_booking_group(
        p_bookings := jsonb_build_array(jsonb_build_object(
          'dog_id', '27000000-0000-4000-8000-000000000012',
          'slot', '11:00',
          'service', 'full-groom'
        )),
        p_booking_date := %L::date,
        p_human_id := '27000000-0000-4000-8000-000000000003',
        p_old_booking_id := '27000000-0000-4000-8000-000000000301',
        p_expected_old_ids := array['27000000-0000-4000-8000-000000000301']::uuid[],
        p_reason := 'Moving slot',
        p_flow_token := 'reconfirmed-flow-token-1',
        p_expected_old_snapshot := jsonb_build_array(jsonb_build_object(
          'booking_id', '27000000-0000-4000-8000-000000000301',
          'dog_id', '27000000-0000-4000-8000-000000000012',
          'booking_date', %L::date,
          'slot', '10:30',
          'service', 'full-groom'
        ))
      )$$,
    pg_temp.open_day(37)::text,
    pg_temp.open_day(30)::text
  ),
  'reschedule_whatsapp_booking_group moves a Reconfirmed booking'
);

select is(
  (select status from public.bookings where id = '27000000-0000-4000-8000-000000000301'),
  'Cancelled',
  'reschedule_whatsapp_booking_group cancels the old Reconfirmed row'
);

select * from finish();
rollback;
