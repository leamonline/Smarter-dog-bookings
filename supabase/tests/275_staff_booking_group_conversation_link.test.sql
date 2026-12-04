-- create_staff_booking_group records the WhatsApp chat a booking came from.
--
-- Book from Inbox (20261204090000): each row may carry
-- whatsapp_conversation_id. A chat with the dog's owner is saved on every
-- row; a row without one stays NULL, as before. A chat with someone else,
-- or one that does not exist, is refused and the whole group writes nothing.
-- Fixtures are synthetic and the transaction rolls back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

-- staff  275…001
insert into auth.users (id) values
  ('27500000-0000-4000-8000-000000000001');

insert into public.staff_profiles (user_id, role, display_name) values
  ('27500000-0000-4000-8000-000000000001', 'staff', 'Link Staff');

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

insert into public.humans (id, name, surname) values
  ('27500000-0000-4000-8000-000000000010', 'Ada', 'Link275'),
  ('27500000-0000-4000-8000-000000000011', 'Bea', 'Link275');

insert into public.dogs (id, name, breed, size, human_id) values
  ('27500000-0000-4000-8000-000000000021', 'Luna', 'Poodle', 'small',
   '27500000-0000-4000-8000-000000000010'),
  ('27500000-0000-4000-8000-000000000022', 'Biscuit', 'Poodle', 'small',
   '27500000-0000-4000-8000-000000000010');

insert into public.whatsapp_conversations (id, phone_e164, human_id) values
  ('27500000-0000-4000-8000-000000000031', '+447000275001',
   '27500000-0000-4000-8000-000000000010'),
  ('27500000-0000-4000-8000-000000000032', '+447000275002',
   '27500000-0000-4000-8000-000000000011');

set local session_replication_role = default;

select set_config('request.jwt.claim.sub', '27500000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"27500000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

-- A chat with someone other than the dog's owner is refused.
select throws_ok(
  format($$select * from public.create_staff_booking_group(
      jsonb_build_array(
        jsonb_build_object('id', '27500000-0000-4000-8000-000000000041',
          'dog_id', '27500000-0000-4000-8000-000000000021', 'slot', '09:00',
          'service', 'full-groom', 'confirmation_channel', 'whatsapp',
          'whatsapp_conversation_id', '27500000-0000-4000-8000-000000000032'),
        jsonb_build_object('id', '27500000-0000-4000-8000-000000000042',
          'dog_id', '27500000-0000-4000-8000-000000000022', 'slot', '09:00',
          'service', 'bath-and-brush', 'confirmation_channel', 'whatsapp',
          'whatsapp_conversation_id', '27500000-0000-4000-8000-000000000032')),
      %L::date)$$, pg_temp.future_open_day(40)),
  '22023', 'Row 1: that conversation is not with this dog''s owner',
  'a chat with another customer is refused'
);

-- A chat that does not exist is refused.
select throws_ok(
  format($$select * from public.create_staff_booking_group(
      jsonb_build_array(
        jsonb_build_object('id', '27500000-0000-4000-8000-000000000043',
          'dog_id', '27500000-0000-4000-8000-000000000021', 'slot', '09:00',
          'service', 'full-groom',
          'whatsapp_conversation_id', '27500000-0000-4000-8000-0000000000ff')),
      %L::date)$$, pg_temp.future_open_day(40)),
  '42704', 'Row 1: no WhatsApp conversation with that id',
  'an unknown chat is refused'
);

reset role;

select is(
  (select count(*)::int from public.bookings
    where dog_id in ('27500000-0000-4000-8000-000000000021',
                     '27500000-0000-4000-8000-000000000022')),
  0,
  'a refused group writes no booking'
);

set local role authenticated;

-- Both dogs, booked from their owner's chat.
select lives_ok(
  format($$select * from public.create_staff_booking_group(
      jsonb_build_array(
        jsonb_build_object('id', '27500000-0000-4000-8000-000000000051',
          'dog_id', '27500000-0000-4000-8000-000000000021', 'slot', '09:00',
          'service', 'full-groom', 'confirmation_channel', 'whatsapp',
          'whatsapp_conversation_id', '27500000-0000-4000-8000-000000000031'),
        jsonb_build_object('id', '27500000-0000-4000-8000-000000000052',
          'dog_id', '27500000-0000-4000-8000-000000000022', 'slot', '09:00',
          'service', 'bath-and-brush', 'confirmation_channel', 'whatsapp',
          'whatsapp_conversation_id', '27500000-0000-4000-8000-000000000031')),
      %L::date)$$, pg_temp.future_open_day(40)),
  'staff book two dogs from their owner''s chat'
);

-- A row without the key, as every other staff booking sends.
select lives_ok(
  format($$select * from public.create_staff_booking_group(
      jsonb_build_array(
        jsonb_build_object('id', '27500000-0000-4000-8000-000000000053',
          'dog_id', '27500000-0000-4000-8000-000000000021', 'slot', '10:00',
          'service', 'full-groom')),
      %L::date)$$, pg_temp.future_open_day(47)),
  'a staff booking without a chat still saves'
);

reset role;

select results_eq(
  $$select id::text, whatsapp_conversation_id::text, service, confirmation_channel
      from public.bookings
     where id in ('27500000-0000-4000-8000-000000000051',
                  '27500000-0000-4000-8000-000000000052')
     order by id$$,
  $$values
      ('27500000-0000-4000-8000-000000000051', '27500000-0000-4000-8000-000000000031', 'full-groom', 'whatsapp'),
      ('27500000-0000-4000-8000-000000000052', '27500000-0000-4000-8000-000000000031', 'bath-and-brush', 'whatsapp')$$,
  'each row records the chat, its own service and WhatsApp'
);

select is(
  (select whatsapp_conversation_id from public.bookings
    where id = '27500000-0000-4000-8000-000000000053'),
  null,
  'a booking made without a chat has no chat link'
);

select * from finish();
rollback;
