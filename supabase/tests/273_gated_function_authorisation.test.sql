-- AE-01.N1 (#1367): refusal and allow tests for the 22 staff-gated, mixed
-- and owner-gated functions that had no refusal assertion.
--
-- Each function is called as anon, as a signed-in non-staff customer, and
-- as a different customer where the function takes an id. Staff calls then
-- prove the gate opens, plus one validation or edge case. Fixtures are
-- synthetic and the transaction rolls back. The booking-policy latch used
-- for commands that are inert while the policy is inactive is the same
-- rolled-back fixture the other visit-command tests use.

begin;
create extension if not exists pgtap with schema extensions;
select plan(119);

-- ── identities ──────────────────────────────────────────────────────
-- staff   273…001
-- cust A  273…002   owns human A, dog A, conversation A, the dismiss booking
-- cust B  273…003   owns human B
-- nobody  273…009   anon jwt, not staff and not a customer

insert into auth.users (id) values
  ('27300000-0000-4000-8000-000000000001'),
  ('27300000-0000-4000-8000-000000000002'),
  ('27300000-0000-4000-8000-000000000003');

insert into public.staff_profiles (user_id, role, display_name) values
  ('27300000-0000-4000-8000-000000000001', 'owner', 'Gate Staff');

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
  ('27300000-0000-4000-8000-000000000010', 'Ada', 'Gate273',
   '27300000-0000-4000-8000-000000000002'),
  ('27300000-0000-4000-8000-000000000011', 'Bea', 'Gate273',
   '27300000-0000-4000-8000-000000000003'),
  ('27300000-0000-4000-8000-000000000012', 'Pending', 'Gate273', null),
  ('27300000-0000-4000-8000-000000000013', 'Loser', 'Gate273', null),
  ('27300000-0000-4000-8000-000000000014', 'Trusted', 'Gate273', null),
  ('27300000-0000-4000-8000-000000000015', 'Approved', 'Gate273', null);

-- approved_at defaults to now(), so a pending signup has to clear it.
update public.humans
   set approved_at = null
 where id = '27300000-0000-4000-8000-000000000012';
update public.humans
   set approved_at = now()
 where id = '27300000-0000-4000-8000-000000000015';

insert into public.dogs (id, name, breed, size, human_id) values
  ('27300000-0000-4000-8000-000000000021', 'Ash', 'Poodle', 'small',
   '27300000-0000-4000-8000-000000000010'),
  ('27300000-0000-4000-8000-000000000022', 'Bark', 'Beagle', 'small',
   '27300000-0000-4000-8000-000000000013');

insert into public.bookings (id, booking_date, slot, dog_id, size, service, status)
values (
  '27300000-0000-4000-8000-000000000041',
  pg_temp.future_open_day(60), '11:00',
  '27300000-0000-4000-8000-000000000021', 'small', 'Full Groom', 'Booked'
);

insert into public.whatsapp_conversations (id, phone_e164, human_id, unread_count) values
  ('27300000-0000-4000-8000-000000000031', '+447000000273',
   '27300000-0000-4000-8000-000000000010', 3),
  ('27300000-0000-4000-8000-000000000032', '+447000000274',
   '27300000-0000-4000-8000-000000000011', 4);

insert into public.whatsapp_booking_actions (id, conversation_id, action, payload, state)
values
  (
    '27300000-0000-4000-8000-000000000051',
    '27300000-0000-4000-8000-000000000031',
    'create',
    jsonb_build_object(
      'dog_id', '27300000-0000-4000-8000-000000000021',
      'booking_date', pg_temp.future_open_day(30)::text,
      'slot', '09:00',
      'service', 'Full Groom'),
    'pending'
  ),
  (
    '27300000-0000-4000-8000-000000000052',
    '27300000-0000-4000-8000-000000000031',
    'cancel',
    '{}'::jsonb,
    'pending'
  ),
  (
    '27300000-0000-4000-8000-000000000053',
    '27300000-0000-4000-8000-000000000031',
    'create',
    jsonb_build_object(
      'dog_id', '27300000-0000-4000-8000-000000000021',
      'booking_date', pg_temp.future_open_day(44)::text,
      'slot', '10:00',
      'service', 'Full Groom'),
    'confirmed'
  );

set local session_replication_role = default;

-- Callers under SET ROLE cannot read staff tables. Stash return values here.
create temp table gate_out (
  k text primary key,
  v text
);
grant all on gate_out to anon, authenticated;

-- ── anon ────────────────────────────────────────────────────────────
select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000009', true);
select set_config('request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000009","role":"anon"}', true);
set local role anon;

select throws_ok(
  $$select public.merge_humans(
      '27300000-0000-4000-8000-000000000010',
      '27300000-0000-4000-8000-000000000013')$$,
  '42501', null, 'anon cannot execute merge_humans');
select throws_ok(
  $$select public.settle_booking_refund_due(
      '27300000-0000-4000-8000-000000000099', now(), 'ref',
      '27300000-0000-4000-8000-000000000061', 'because')$$,
  '42501', null, 'anon cannot execute settle_booking_refund_due');
select throws_ok(
  $$select public.resolve_visit_deposit_money(
      '27300000-0000-4000-8000-000000000099', 1, 'refund',
      '27300000-0000-4000-8000-000000000062', 'because')$$,
  '42501', null, 'anon cannot execute resolve_visit_deposit_money');
select throws_ok(
  $$select public.record_legacy_visit_opening_money(
      '27300000-0000-4000-8000-000000000099', 'hash', 'no_deposit',
      '{}'::jsonb, 'because', '27300000-0000-4000-8000-000000000063')$$,
  '42501', null, 'anon cannot execute record_legacy_visit_opening_money');
select throws_ok(
  $$select public.preview_legacy_visit_opening_money(
      '27300000-0000-4000-8000-000000000099', 'no_deposit', '{}'::jsonb)$$,
  '42501', null, 'anon cannot execute preview_legacy_visit_opening_money');
select throws_ok(
  $$select public.reject_customer_signup(
      '27300000-0000-4000-8000-000000000012', 'no')$$,
  '42501', null, 'anon cannot execute reject_customer_signup');
select throws_ok(
  $$select public.replace_trusted_contacts(
      '27300000-0000-4000-8000-000000000010', '[]'::jsonb)$$,
  '42501', null, 'anon cannot execute replace_trusted_contacts');
select throws_ok(
  $$select public.create_staff_booking_from_conversation(
      '27300000-0000-4000-8000-000000000031', '{}'::jsonb)$$,
  '42501', null, 'anon cannot execute create_staff_booking_from_conversation');
select throws_ok(
  $$select public.apply_whatsapp_booking_action(
      '27300000-0000-4000-8000-000000000051')$$,
  '42501', null, 'anon cannot execute apply_whatsapp_booking_action');
select throws_ok(
  $$select public.mark_whatsapp_conversation_read(
      '27300000-0000-4000-8000-000000000031')$$,
  '42501', null, 'anon cannot execute mark_whatsapp_conversation_read');
select throws_ok(
  $$select public.get_staff_customer_credit_balance(
      '27300000-0000-4000-8000-000000000010')$$,
  '42501', null, 'anon cannot execute get_staff_customer_credit_balance');
select throws_ok(
  $$select public.get_or_create_calendar_feed_token('staff')$$,
  'P0001', 'Not authorized',
  'anon is refused a staff calendar feed token');
select throws_ok(
  $$select public.revoke_calendar_feed_token('staff')$$,
  'P0001', 'Not authorized',
  'anon is refused a staff calendar feed revocation');
select throws_ok(
  $$select public.decide_booking_change_request(
      '27300000-0000-4000-8000-000000000099', 1, 'decline', 'because',
      '27300000-0000-4000-8000-000000000064')$$,
  '42501', null, 'anon cannot execute decide_booking_change_request');
select throws_ok(
  $$select public.record_customer_booking_contact(
      '27300000-0000-4000-8000-000000000099', 1, 'phone', now(),
      '27300000-0000-4000-8000-000000000065')$$,
  '42501', null, 'anon cannot execute record_customer_booking_contact');
select throws_ok(
  $$select public.cancel_staff_booking_visit(
      '27300000-0000-4000-8000-000000000099', 1,
      '27300000-0000-4000-8000-000000000066')$$,
  '42501', null, 'anon cannot execute cancel_staff_booking_visit');
select throws_ok(
  $$select public.reschedule_staff_booking_visit(
      '27300000-0000-4000-8000-000000000099', 1, current_date, '[]'::jsonb,
      '27300000-0000-4000-8000-000000000067', 'because')$$,
  '42501', null, 'anon cannot execute reschedule_staff_booking_visit');
select throws_ok(
  $$select public.update_staff_booking_visit(
      '27300000-0000-4000-8000-000000000099', 1, '{}'::jsonb,
      '27300000-0000-4000-8000-000000000068', 'because')$$,
  '42501', null, 'anon cannot execute update_staff_booking_visit');
select throws_ok(
  $$select public.create_staff_visit(
      '27300000-0000-4000-8000-000000000010', current_date, 'anon')$$,
  '42501', null, 'anon cannot execute create_staff_visit');
select throws_ok(
  $$select public.booking_refund_calendar_status()$$,
  '42501', null, 'anon cannot execute booking_refund_calendar_status');
select throws_ok(
  $$select public.get_booking_visit_policy_events(current_date, current_date)$$,
  '42501', null, 'anon cannot execute get_booking_visit_policy_events');
select throws_ok(
  $$select public.dismiss_delivery_failure(
      '27300000-0000-4000-8000-000000000041')$$,
  '42501', null, 'anon cannot execute dismiss_delivery_failure');

reset role;

-- ── signed-in customer A (non-staff), including their own ids ───────
select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000002","role":"authenticated"}', true);
set local role authenticated;

select throws_ok(
  $$select public.merge_humans(
      '27300000-0000-4000-8000-000000000010',
      '27300000-0000-4000-8000-000000000013')$$,
  'P0001', 'merge_humans: staff only',
  'a customer cannot merge humans');
select throws_ok(
  $$select public.settle_booking_refund_due(
      '27300000-0000-4000-8000-000000000099', now(), 'ref',
      '27300000-0000-4000-8000-000000000071', 'because')$$,
  '42501', 'Staff only',
  'a customer cannot settle a refund');
select throws_ok(
  $$select public.resolve_visit_deposit_money(
      '27300000-0000-4000-8000-000000000099', 1, 'refund',
      '27300000-0000-4000-8000-000000000072', 'because')$$,
  '42501', 'Staff only',
  'a customer cannot resolve deposit money');
select throws_ok(
  $$select public.record_legacy_visit_opening_money(
      '27300000-0000-4000-8000-000000000099', 'hash', 'no_deposit',
      '{}'::jsonb, 'because', '27300000-0000-4000-8000-000000000073')$$,
  '42501', 'Staff only',
  'a customer cannot record legacy opening money');
select throws_ok(
  $$select public.preview_legacy_visit_opening_money(
      '27300000-0000-4000-8000-000000000099', 'no_deposit', '{}'::jsonb)$$,
  '42501', 'Staff only',
  'a customer cannot preview legacy opening money');
select throws_ok(
  $$select public.reject_customer_signup(
      '27300000-0000-4000-8000-000000000012', 'no')$$,
  '42501', 'Staff only',
  'a customer cannot reject a signup');
select throws_ok(
  $$select public.replace_trusted_contacts(
      '27300000-0000-4000-8000-000000000010', '[]'::jsonb)$$,
  'P0001', 'replace_trusted_contacts: staff only',
  'a customer cannot replace their trusted contacts through the staff RPC');
select throws_ok(
  $$select public.create_staff_booking_from_conversation(
      '27300000-0000-4000-8000-000000000031',
      jsonb_build_object(
        'dog_id', '27300000-0000-4000-8000-000000000021',
        'booking_date', pg_temp.future_open_day(37)::text,
        'slot', '09:30', 'service', 'Full Groom'))$$,
  'P0001', 'permission denied',
  'a customer cannot book from a conversation');
select throws_ok(
  $$select public.apply_whatsapp_booking_action(
      '27300000-0000-4000-8000-000000000051')$$,
  'P0001', 'not authorised',
  'the owning customer cannot apply a pending WhatsApp booking action');
select throws_ok(
  $$select public.mark_whatsapp_conversation_read(
      '27300000-0000-4000-8000-000000000031')$$,
  'P0001', 'not authorised',
  'a customer cannot mark their conversation read');
select throws_ok(
  $$select public.get_staff_customer_credit_balance(
      '27300000-0000-4000-8000-000000000010')$$,
  '42501', 'Staff only',
  'a customer cannot read the staff credit balance, including their own');
select throws_ok(
  $$select public.get_or_create_calendar_feed_token('staff')$$,
  'P0001', 'Not authorized',
  'a customer cannot mint a staff calendar feed token');
select throws_ok(
  $$select public.revoke_calendar_feed_token('staff')$$,
  'P0001', 'Not authorized',
  'a customer cannot revoke a staff calendar feed token');
select throws_ok(
  $$select public.decide_booking_change_request(
      '27300000-0000-4000-8000-000000000099', 1, 'decline', 'because',
      '27300000-0000-4000-8000-000000000074')$$,
  '42501', 'Staff only',
  'a customer cannot decide a change request');
select throws_ok(
  $$select public.record_customer_booking_contact(
      '27300000-0000-4000-8000-000000000099', 1, 'phone', now(),
      '27300000-0000-4000-8000-000000000075')$$,
  '42501', 'Staff only',
  'a customer cannot record a booking contact');
select throws_ok(
  $$select public.cancel_staff_booking_visit(
      '27300000-0000-4000-8000-000000000099', 1,
      '27300000-0000-4000-8000-000000000076')$$,
  '42501', 'Staff only',
  'a customer cannot cancel through the staff visit command');
select throws_ok(
  $$select public.reschedule_staff_booking_visit(
      '27300000-0000-4000-8000-000000000099', 1, current_date, '[]'::jsonb,
      '27300000-0000-4000-8000-000000000077', 'because')$$,
  '42501', 'Staff only',
  'a customer cannot reschedule through the staff visit command');
select throws_ok(
  $$select public.update_staff_booking_visit(
      '27300000-0000-4000-8000-000000000099', 1, '{}'::jsonb,
      '27300000-0000-4000-8000-000000000078', 'because')$$,
  '42501', 'Staff only',
  'a customer cannot update through the staff visit command');
select throws_ok(
  $$select public.create_staff_visit(
      '27300000-0000-4000-8000-000000000010', current_date, 'customer')$$,
  '42501', 'Staff only',
  'a customer cannot create a staff visit for their own human');
select throws_ok(
  $$select public.booking_refund_calendar_status()$$,
  '42501', 'Staff only',
  'a customer cannot read the refund calendar status');
select throws_ok(
  $$select public.get_booking_visit_policy_events(current_date, current_date)$$,
  '42501', 'Staff only',
  'a customer cannot read visit policy events');
select throws_ok(
  $$select public.dismiss_delivery_failure(
      '27300000-0000-4000-8000-000000000041')$$,
  '42501', 'Not authorised',
  'a customer cannot dismiss a delivery failure on their own booking');

-- Customer feeds are owner-scoped. The token row is checked after RESET ROLE
-- because the customer role has no table privilege on calendar_feed_tokens.
select lives_ok(
  $$insert into gate_out (k, v)
    values ('a_token', public.get_or_create_calendar_feed_token('customer'))$$,
  'a customer can mint a calendar token for their own human');
select throws_ok(
  $$select public.get_or_create_calendar_feed_token('nope')$$,
  'P0001', 'Invalid feed_type: nope',
  'a customer calendar token rejects an unknown feed type');

reset role;

-- ── a different customer, passing A's ids ───────────────────────────
select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000003', true);
select set_config('request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000003","role":"authenticated"}', true);
set local role authenticated;

select throws_ok(
  $$select public.merge_humans(
      '27300000-0000-4000-8000-000000000011',
      '27300000-0000-4000-8000-000000000010')$$,
  'P0001', 'merge_humans: staff only',
  'another customer cannot merge someone else''s human');
select throws_ok(
  $$select public.reject_customer_signup(
      '27300000-0000-4000-8000-000000000012', 'no')$$,
  '42501', 'Staff only',
  'another customer cannot reject a signup');
select throws_ok(
  $$select public.replace_trusted_contacts(
      '27300000-0000-4000-8000-000000000010', '[]'::jsonb)$$,
  'P0001', 'replace_trusted_contacts: staff only',
  'another customer cannot replace someone else''s trusted contacts');
select throws_ok(
  $$select public.apply_whatsapp_booking_action(
      '27300000-0000-4000-8000-000000000051')$$,
  'P0001', 'not authorised',
  'another customer cannot apply a pending WhatsApp booking action');
-- The pending path above refuses a non-staff caller. A confirmed action
-- currently does not. Left as a TODO so the suite records the gap without
-- changing the function. See the pull request notes for Sparky.
select todo(
  1,
  'TODO: apply_whatsapp_booking_action does not refuse a non-owner on a confirmed action'
);
select throws_ok(
  $$select public.apply_whatsapp_booking_action(
      '27300000-0000-4000-8000-000000000053')$$,
  'P0001', 'not authorised',
  'another customer cannot apply a confirmed WhatsApp booking action');
select throws_ok(
  $$select public.mark_whatsapp_conversation_read(
      '27300000-0000-4000-8000-000000000031')$$,
  'P0001', 'not authorised',
  'another customer cannot mark someone else''s conversation read');
select throws_ok(
  $$select public.get_staff_customer_credit_balance(
      '27300000-0000-4000-8000-000000000010')$$,
  '42501', 'Staff only',
  'another customer cannot read someone else''s staff credit balance');
select throws_ok(
  $$select public.dismiss_delivery_failure(
      '27300000-0000-4000-8000-000000000041')$$,
  '42501', 'Not authorised',
  'another customer cannot dismiss someone else''s delivery failure');
select throws_ok(
  $$select public.create_staff_visit(
      '27300000-0000-4000-8000-000000000010', current_date, 'other')$$,
  '42501', 'Staff only',
  'another customer cannot create a staff visit for someone else');
select throws_ok(
  $$select public.create_staff_booking_from_conversation(
      '27300000-0000-4000-8000-000000000031', '{}'::jsonb)$$,
  'P0001', 'permission denied',
  'another customer cannot book from someone else''s conversation');

select lives_ok(
  $$insert into gate_out (k, v)
    values ('b_token', public.get_or_create_calendar_feed_token('customer'))$$,
  'another customer mints a calendar token for their own human only');
select lives_ok(
  $$select public.revoke_calendar_feed_token('customer')$$,
  'another customer may revoke their own customer feed');

reset role;

select is(
  (select human_id::text || ':' || is_active::text
     from public.calendar_feed_tokens
    where token = (select v from gate_out where k = 'a_token')),
  '27300000-0000-4000-8000-000000000010:true',
  'revoking as another customer leaves the first customer token active');
select is(
  (select human_id::text || ':' || is_active::text
     from public.calendar_feed_tokens
    where token = (select v from gate_out where k = 'b_token')),
  '27300000-0000-4000-8000-000000000011:false',
  'revoking deactivates only the caller''s customer token');
select todo(
  2,
  'TODO: a non-owner confirmed apply_whatsapp_booking_action writes a booking'
);
select is(
  (select count(*) from public.bookings
    where dog_id = '27300000-0000-4000-8000-000000000021'
      and slot = '10:00'),
  0::bigint,
  'the other customer''s confirmed-action call wrote no booking');
select is(
  (select state from public.whatsapp_booking_actions
    where id = '27300000-0000-4000-8000-000000000053'),
  'confirmed',
  'a refused confirmed action stays confirmed');

-- ── staff: the gate opens, then one edge case each ──────────────────
select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select throws_ok(
  $$select public.merge_humans(null, null)$$,
  'P0001', 'merge_humans: winner and loser are required',
  'merge_humans rejects a missing winner and loser');
select lives_ok(
  $$select public.merge_humans(
      '27300000-0000-4000-8000-000000000010',
      '27300000-0000-4000-8000-000000000013')$$,
  'staff can merge two humans');

-- An already-approved human is the edge case: the call succeeds and leaves
-- them unarchived. A pending signup is archived.
select lives_ok(
  $$select public.reject_customer_signup(
      '27300000-0000-4000-8000-000000000015', 'too late')$$,
  'staff may call reject on an already-approved human');
select lives_ok(
  $$select public.reject_customer_signup(
      '27300000-0000-4000-8000-000000000012', 'duplicate account')$$,
  'staff can reject a pending signup');

select throws_ok(
  $$select public.replace_trusted_contacts(
      '27300000-0000-4000-8000-000000000010', '{"trusted_id":"x"}'::jsonb)$$,
  'P0001', 'replace_trusted_contacts: p_contacts must be a json array',
  'replace_trusted_contacts rejects a non-array payload');
select lives_ok(
  $$select public.replace_trusted_contacts(
      '27300000-0000-4000-8000-000000000010',
      jsonb_build_array(jsonb_build_object(
        'trusted_id', '27300000-0000-4000-8000-000000000014',
        'relationship', 'neighbour')))$$,
  'staff can replace trusted contacts');

select throws_ok(
  $$select public.create_staff_booking_from_conversation(null, '{}'::jsonb)$$,
  'P0001', 'conversation id is required',
  'booking from a conversation requires a conversation id');
select lives_ok(
  $$select public.create_staff_booking_from_conversation(
      '27300000-0000-4000-8000-000000000031',
      jsonb_build_object(
        'dog_id', '27300000-0000-4000-8000-000000000021',
        'booking_date', pg_temp.future_open_day(37)::text,
        'slot', '09:30',
        'service', 'Full Groom'))$$,
  'staff can book from a matched conversation');

select throws_ok(
  $$select public.apply_whatsapp_booking_action(
      '27300000-0000-4000-8000-000000000052')$$,
  'P0001', 'unsupported booking action: cancel',
  'apply_whatsapp_booking_action rejects an unsupported action');
select lives_ok(
  $$select public.apply_whatsapp_booking_action(
      '27300000-0000-4000-8000-000000000051')$$,
  'staff can apply a pending WhatsApp booking action');

select lives_ok(
  $$select public.mark_whatsapp_conversation_read(
      '27300000-0000-4000-8000-000000000099')$$,
  'marking a missing conversation is a staff no-op');
select lives_ok(
  $$select public.mark_whatsapp_conversation_read(
      '27300000-0000-4000-8000-000000000031')$$,
  'staff can mark a conversation read');

select is(
  public.get_staff_customer_credit_balance(null) ->> 'availablePence',
  '0',
  'a null human id returns an empty credit balance');
select is(
  public.get_staff_customer_credit_balance(
    '27300000-0000-4000-8000-000000000011') ->> 'availablePence',
  '0',
  'staff can read a customer credit balance');

select throws_ok(
  $$select public.get_or_create_calendar_feed_token('nope')$$,
  'P0001', 'Invalid feed_type: nope',
  'a staff calendar token rejects an unknown feed type');
select lives_ok(
  $$select public.get_or_create_calendar_feed_token('staff')$$,
  'staff can mint their own staff calendar feed token');
select lives_ok(
  $$select public.revoke_calendar_feed_token('staff')$$,
  'staff can revoke their own staff calendar feed token');

select throws_ok(
  $$select public.dismiss_delivery_failure(null)$$,
  '23502', null,
  'dismiss_delivery_failure rejects a null booking id');
select lives_ok(
  $$select public.dismiss_delivery_failure(
      '27300000-0000-4000-8000-000000000041')$$,
  'staff can dismiss a delivery failure');
select lives_ok(
  $$select public.dismiss_delivery_failure(
      '27300000-0000-4000-8000-000000000041')$$,
  'dismissing the same booking again updates the one row');

select throws_ok(
  $$select public.create_staff_visit(null, current_date, 'missing-human')$$,
  '23502', null,
  'create_staff_visit rejects a null human id');
select lives_ok(
  $$select public.create_staff_visit(
      '27300000-0000-4000-8000-000000000010',
      pg_temp.future_open_day(50), 'gate-273')$$,
  'staff can create a legacy visit');
select lives_ok(
  $$select public.create_staff_visit(
      '27300000-0000-4000-8000-000000000010',
      pg_temp.future_open_day(50), 'gate-273')$$,
  'creating the same legacy visit again returns the existing row');

reset role;
insert into gate_out (k, v)
select 'visit', id::text
  from public.booking_visits
 where legacy_compat_key = 'gate-273';
select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select throws_ok(
  $$select public.preview_legacy_visit_opening_money(
      (select v::uuid from gate_out where k = 'visit'),
      'not-a-class', '{}'::jsonb)$$,
  '22023', 'unknown legacy money classification',
  'preview_legacy_visit_opening_money rejects an unknown classification');
select ok(
  public.preview_legacy_visit_opening_money(
    (select v::uuid from gate_out where k = 'visit'),
    'no_deposit', '{}'::jsonb) ? 'expectedHash',
  'staff can preview legacy opening money');
select throws_ok(
  $$select public.record_legacy_visit_opening_money(
      (select v::uuid from gate_out where k = 'visit'),
      'hash', 'no_deposit', '{}'::jsonb, '   ',
      '27300000-0000-4000-8000-000000000081')$$,
  '22023', 'a legacy money record requires a reason',
  'record_legacy_visit_opening_money requires a reason');
select lives_ok(
  $$select public.record_legacy_visit_opening_money(
      (select v::uuid from gate_out where k = 'visit'),
      (select public.preview_legacy_visit_opening_money(
         (select v::uuid from gate_out where k = 'visit'),
         'no_deposit', '{}'::jsonb) ->> 'expectedHash'),
      'no_deposit', '{}'::jsonb, 'no deposit was taken',
      '27300000-0000-4000-8000-000000000082')$$,
  'staff can record legacy opening money from a fresh preview hash');

select ok(
  public.booking_refund_calendar_status() ->> 'severity'
    in ('critical', 'urgent', 'warning', 'notice', 'ok'),
  'staff can read the refund calendar status');

select is(
  public.settle_booking_refund_due(
    '27300000-0000-4000-8000-000000000099', now(), 'ref',
    '27300000-0000-4000-8000-000000000083', 'because') ->> 'block_reason',
  'policy_not_active',
  'staff reach settle_booking_refund_due while the policy is inactive');
select is(
  public.resolve_visit_deposit_money(
    '27300000-0000-4000-8000-000000000099', 1, 'refund',
    '27300000-0000-4000-8000-000000000084', 'because') ->> 'block_reason',
  'policy_not_active',
  'staff reach resolve_visit_deposit_money while the policy is inactive');
select is(
  public.decide_booking_change_request(
    '27300000-0000-4000-8000-000000000099', 1, 'decline', 'because',
    '27300000-0000-4000-8000-000000000085') ->> 'block_reason',
  'policy_not_active',
  'staff reach decide_booking_change_request while the policy is inactive');
select is(
  public.record_customer_booking_contact(
    '27300000-0000-4000-8000-000000000099', 1, 'phone', now(),
    '27300000-0000-4000-8000-000000000086') ->> 'block_reason',
  'policy_not_active',
  'staff reach record_customer_booking_contact while the policy is inactive');
select is(
  public.cancel_staff_booking_visit(
    '27300000-0000-4000-8000-000000000099', 1,
    '27300000-0000-4000-8000-000000000087') ->> 'outcome',
  'policy_not_active',
  'staff reach cancel_staff_booking_visit while the policy is inactive');
select is(
  public.reschedule_staff_booking_visit(
    '27300000-0000-4000-8000-000000000099', 1, current_date, '[]'::jsonb,
    '27300000-0000-4000-8000-000000000088', 'because') ->> 'outcome',
  'policy_not_active',
  'staff reach reschedule_staff_booking_visit while the policy is inactive');
select is(
  public.update_staff_booking_visit(
    '27300000-0000-4000-8000-000000000099', 1, '{}'::jsonb,
    '27300000-0000-4000-8000-000000000089', 'because') ->> 'outcome',
  'policy_not_active',
  'staff reach update_staff_booking_visit while the policy is inactive');

reset role;

-- Row effects of the staff calls above. Checked as the table owner so RLS
-- does not hide the rows the functions wrote.
select is(
  (select count(*) from public.humans
    where id = '27300000-0000-4000-8000-000000000013'),
  0::bigint,
  'the merged loser human is gone');
select is(
  (select human_id from public.dogs
    where id = '27300000-0000-4000-8000-000000000022'),
  '27300000-0000-4000-8000-000000000010'::uuid,
  'the merged loser''s dog now belongs to the winner');
select ok(
  (select archived_at is null from public.humans
    where id = '27300000-0000-4000-8000-000000000015'),
  'rejecting an already-approved human does not archive them');
select ok(
  (select archived_at is not null
     and history_flag like '%duplicate account%'
     from public.humans
    where id = '27300000-0000-4000-8000-000000000012'),
  'staff rejection archives the pending signup and records the reason');
select is(
  (select relationship from public.human_trusted_contacts
    where human_id = '27300000-0000-4000-8000-000000000010'
      and trusted_id = '27300000-0000-4000-8000-000000000014'),
  'neighbour',
  'staff replace writes the trusted-contact row');
select is(
  (select source from public.bookings
    where dog_id = '27300000-0000-4000-8000-000000000021'
      and slot = '09:30'),
  'staff_manual',
  'a conversation booking is tagged staff_manual');
select is(
  (select state from public.whatsapp_booking_actions
    where id = '27300000-0000-4000-8000-000000000051'),
  'applied',
  'staff apply marks the pending action applied');
select is(
  (select unread_count from public.whatsapp_conversations
    where id = '27300000-0000-4000-8000-000000000031'),
  0,
  'staff mark-read clears the conversation');
select is(
  (select unread_count from public.whatsapp_conversations
    where id = '27300000-0000-4000-8000-000000000032'),
  4,
  'marking a missing conversation leaves other threads unread');
select is(
  (select count(*) from public.notification_dismissals
    where booking_id = '27300000-0000-4000-8000-000000000041'),
  1::bigint,
  'a repeated dismiss keeps a single row');
select is(
  (select count(*) from public.booking_visits
    where legacy_compat_key = 'gate-273'),
  1::bigint,
  'the repeated legacy-visit create does not insert a second row');
select is(
  (select state from public.booking_visit_deposits d
    join public.booking_visits v on v.id = d.visit_id
   where v.legacy_compat_key = 'gate-273'),
  'not_required',
  'recorded legacy opening money stores no deposit');
select ok(
  exists (
    select 1 from public.calendar_feed_tokens
    where staff_user_id = '27300000-0000-4000-8000-000000000001'
      and feed_type = 'staff' and not is_active
  ),
  'staff revoke deactivates their staff feed token');

insert into public.booking_events (visit_id, event_type, booking_date, committed_at)
select id, 'created', booking_date, statement_timestamp()
  from public.booking_visits
 where legacy_compat_key = 'gate-273';

select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select ok(
  jsonb_array_length(public.get_booking_visit_policy_events(
    pg_temp.future_open_day(50), pg_temp.future_open_day(50))) >= 1,
  'staff can read visit policy events for a date');
select is(
  public.get_booking_visit_policy_events(
    pg_temp.future_open_day(50) + 1, pg_temp.future_open_day(50))::text,
  '[]',
  'an inverted policy-event range returns no rows');

-- Validation that sits behind the inactive-policy return. The latch is
-- local to this rolled-back transaction.
reset role;
select set_config('smarter_dog.booking_policy_latch', 'previous_day_1500_v1', true);
update public.booking_policy_versions
   set effective_at = statement_timestamp() - interval '1 second'
 where code = 'previous_day_1500_v1';
select set_config('request.jwt.claim.sub', '27300000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims',
  '{"sub":"27300000-0000-4000-8000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select throws_ok(
  $$select public.settle_booking_refund_due(
      '27300000-0000-4000-8000-000000000099', now(), '  ',
      '27300000-0000-4000-8000-000000000091', 'because')$$,
  '22023', 'a refund payment needs its bank reference',
  'settle_booking_refund_due requires a bank reference');
select throws_ok(
  $$select public.resolve_visit_deposit_money(
      '27300000-0000-4000-8000-000000000099', 1, 'keep',
      '27300000-0000-4000-8000-000000000092', 'because')$$,
  '22023', 'a liability resolves to refund or credit',
  'resolve_visit_deposit_money rejects an unknown resolution');
select throws_ok(
  $$select public.decide_booking_change_request(
      '27300000-0000-4000-8000-000000000099', 1, 'maybe', 'because',
      '27300000-0000-4000-8000-000000000093')$$,
  '22023', 'the decision must be accept or decline',
  'decide_booking_change_request rejects an unknown decision');
select is(
  public.record_customer_booking_contact(
    '27300000-0000-4000-8000-000000000099', 1, 'phone', now(),
    '27300000-0000-4000-8000-000000000094') ->> 'block_reason',
  'not_found',
  'record_customer_booking_contact reports an unknown visit');
select is(
  public.cancel_staff_booking_visit(
    '27300000-0000-4000-8000-000000000099', 1,
    '27300000-0000-4000-8000-000000000095') ->> 'block_reason',
  'not_found',
  'cancel_staff_booking_visit reports an unknown visit');
select is(
  public.reschedule_staff_booking_visit(
    '27300000-0000-4000-8000-000000000099', 1, current_date, '[]'::jsonb,
    '27300000-0000-4000-8000-000000000096', 'because') ->> 'block_reason',
  'not_found',
  'reschedule_staff_booking_visit reports an unknown visit');
select is(
  public.update_staff_booking_visit(
    '27300000-0000-4000-8000-000000000099', 1, '{}'::jsonb,
    '27300000-0000-4000-8000-000000000097', 'because') ->> 'block_reason',
  'not_found',
  'update_staff_booking_visit reports an unknown visit');

reset role;
select * from finish();
rollback;
