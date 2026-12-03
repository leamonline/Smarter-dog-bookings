-- apply_whatsapp_booking_action is staff or service_role only, in every state.
--
-- Customers confirm by tapping WhatsApp buttons. They never call this RPC.
-- A non-owner and the owning customer are both refused on a confirmed action,
-- and that refusal writes nothing. service_role can apply a confirmed action.
-- Staff can still apply a pending action. anon has no EXECUTE.
-- Fixtures are synthetic and the transaction rolls back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

-- staff  274…001
-- owner  274…002   owns the dog and the conversation
-- other  274…003   a different customer

insert into auth.users (id) values
  ('27400000-0000-4000-8000-000000000001'),
  ('27400000-0000-4000-8000-000000000002'),
  ('27400000-0000-4000-8000-000000000003');

insert into public.staff_profiles (user_id, role, display_name) values
  ('27400000-0000-4000-8000-000000000001', 'staff', 'Apply Gate Staff');

create or replace function pg_temp.future_open_day(p_offset int)
returns date language plpgsql as $$
declare d date := current_date + p_offset;
begin
  while extract(isodow from d) not in (1, 2, 3) loop
    d := d + 1;
  end loop;
  return d;
end;
$$;

set local session_replication_role = replica;

insert into public.humans (id, name, surname, customer_user_id) values
  ('27400000-0000-4000-8000-000000000010', 'Ada', 'Apply274',
   '27400000-0000-4000-8000-000000000002'),
  ('27400000-0000-4000-8000-000000000011', 'Bea', 'Apply274',
   '27400000-0000-4000-8000-000000000003');

insert into public.dogs (id, name, breed, size, human_id, is_pregnant) values
  ('27400000-0000-4000-8000-000000000021', 'Ash', 'Poodle', 'small',
   '27400000-0000-4000-8000-000000000010', false);

insert into public.whatsapp_conversations (id, phone_e164, human_id) values
  ('27400000-0000-4000-8000-000000000031', '+447000274001',
   '27400000-0000-4000-8000-000000000010');

insert into public.whatsapp_booking_actions (id, conversation_id, action, payload, state)
values
  (
    '27400000-0000-4000-8000-000000000041',
    '27400000-0000-4000-8000-000000000031',
    'create',
    jsonb_build_object(
      'dog_id', '27400000-0000-4000-8000-000000000021',
      'booking_date', pg_temp.future_open_day(44)::text,
      'slot', '11:30',
      'service', 'full-groom'),
    'confirmed'
  ),
  (
    '27400000-0000-4000-8000-000000000042',
    '27400000-0000-4000-8000-000000000031',
    'create',
    jsonb_build_object(
      'dog_id', '27400000-0000-4000-8000-000000000021',
      'booking_date', pg_temp.future_open_day(44)::text,
      'slot', '12:00',
      'service', 'full-groom'),
    'confirmed'
  ),
  (
    '27400000-0000-4000-8000-000000000043',
    '27400000-0000-4000-8000-000000000031',
    'create',
    jsonb_build_object(
      'dog_id', '27400000-0000-4000-8000-000000000021',
      'booking_date', pg_temp.future_open_day(44)::text,
      'slot', '10:00',
      'service', 'full-groom'),
    'confirmed'
  ),
  (
    '27400000-0000-4000-8000-000000000044',
    '27400000-0000-4000-8000-000000000031',
    'create',
    jsonb_build_object(
      'dog_id', '27400000-0000-4000-8000-000000000021',
      'booking_date', pg_temp.future_open_day(30)::text,
      'slot', '09:00',
      'service', 'full-groom'),
    'pending'
  );

set local session_replication_role = default;

select ok(
  not has_function_privilege(
    'anon', 'public.apply_whatsapp_booking_action(uuid)', 'execute'),
  'anon has no execute on apply_whatsapp_booking_action'
);
select ok(
  has_function_privilege(
    'authenticated', 'public.apply_whatsapp_booking_action(uuid)', 'execute'),
  'authenticated keeps execute so the staff inbox can apply'
);
select ok(
  has_function_privilege(
    'service_role', 'public.apply_whatsapp_booking_action(uuid)', 'execute'),
  'service_role can execute apply_whatsapp_booking_action'
);

-- A different customer, on a confirmed action.
select set_config('request.jwt.claim.sub', '27400000-0000-4000-8000-000000000003', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27400000-0000-4000-8000-000000000003","role":"authenticated"}',
  true
);
set local role authenticated;

select throws_ok(
  $$select public.apply_whatsapp_booking_action(
      '27400000-0000-4000-8000-000000000041')$$,
  'P0001', 'not authorised',
  'a non-owner customer cannot apply a confirmed WhatsApp booking action'
);

reset role;

select is(
  (select state from public.whatsapp_booking_actions
    where id = '27400000-0000-4000-8000-000000000041'),
  'confirmed',
  'a refused non-owner apply leaves the confirmed action confirmed'
);
select is(
  (select count(*) from public.bookings
    where dog_id = '27400000-0000-4000-8000-000000000021'
      and slot = '11:30'),
  0::bigint,
  'a refused non-owner apply writes no booking'
);

-- The customer who owns the dog, on a confirmed action.
select set_config('request.jwt.claim.sub', '27400000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27400000-0000-4000-8000-000000000002","role":"authenticated"}',
  true
);
set local role authenticated;

select throws_ok(
  $$select public.apply_whatsapp_booking_action(
      '27400000-0000-4000-8000-000000000042')$$,
  'P0001', 'not authorised',
  'the owning customer cannot apply a confirmed WhatsApp booking action'
);

reset role;

select is(
  (select state from public.whatsapp_booking_actions
    where id = '27400000-0000-4000-8000-000000000042'),
  'confirmed',
  'a refused owner apply leaves the confirmed action confirmed'
);
select is(
  (select count(*) from public.bookings
    where dog_id = '27400000-0000-4000-8000-000000000021'
      and slot = '12:00'),
  0::bigint,
  'a refused owner apply writes no booking'
);

-- service_role applies a confirmed action. auth.role() reads the JWT claim,
-- which the service-role key sets to service_role.
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'service_role', true);
select set_config('request.jwt.claims', '{"role":"service_role"}', true);
set local role service_role;

select lives_ok(
  $$select public.apply_whatsapp_booking_action(
      '27400000-0000-4000-8000-000000000043')$$,
  'service_role can apply a confirmed WhatsApp booking action'
);

reset role;

select is(
  (select state from public.whatsapp_booking_actions
    where id = '27400000-0000-4000-8000-000000000043'),
  'auto_applied',
  'a service_role apply marks the confirmed action auto_applied'
);
select is(
  (select b.source || '|' || b.size || '|' || b.slot || '|' || b.booking_date::text
        || '|' || b.status || '|' || b.dog_id::text
     from public.whatsapp_booking_actions a
     join public.bookings b on b.id = a.applied_booking_id
    where a.id = '27400000-0000-4000-8000-000000000043'
      and a.decided_by is null),
  'whatsapp_ai_auto|small|10:00|' || pg_temp.future_open_day(44)::text
    || '|Booked|27400000-0000-4000-8000-000000000021',
  'service_role apply writes the confirmed booking from the dog record'
);

-- Staff still apply a pending action.
select set_config('request.jwt.claim.sub', '27400000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27400000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select lives_ok(
  $$select public.apply_whatsapp_booking_action(
      '27400000-0000-4000-8000-000000000044')$$,
  'staff can still apply a pending WhatsApp booking action'
);

reset role;

select is(
  (select state from public.whatsapp_booking_actions
    where id = '27400000-0000-4000-8000-000000000044'),
  'applied',
  'staff apply marks the pending action applied'
);
select is(
  (select b.source || '|' || b.size || '|' || b.slot || '|' || b.booking_date::text
        || '|' || b.status || '|' || a.decided_by::text
     from public.whatsapp_booking_actions a
     join public.bookings b on b.id = a.applied_booking_id
    where a.id = '27400000-0000-4000-8000-000000000044'),
  'whatsapp_ai|small|09:00|' || pg_temp.future_open_day(30)::text
    || '|Booked|27400000-0000-4000-8000-000000000001',
  'staff apply writes the pending booking and records who decided'
);

select * from finish();
rollback;
