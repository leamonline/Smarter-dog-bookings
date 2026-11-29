-- merge_humans must succeed when the loser has booking history (legacy visits
-- and lineages), preserve app_conversations/app_messages, and OR-merge
-- deposit_required metadata onto the winner (20261129120500).

begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

set local session_replication_role = replica;
insert into auth.users (id) values
  ('27100000-0000-4000-8000-000000000091');
insert into public.staff_profiles (id, user_id, role, display_name) values
  ('27100000-0000-4000-8000-000000000090', '27100000-0000-4000-8000-000000000091', 'staff', 'Merge Visit Staff');

insert into public.humans (id, name, surname, phone, deposit_required, deposit_required_reason, deposit_required_set_at) values
  -- Case 1: loser has booking + legacy visit + app conversation + deposit flag; winner has neither convo nor deposit.
  ('27100000-0000-4000-8000-000000000001', 'Winner', 'One', '07700 900 801', false, null, null),
  ('27100000-0000-4000-8000-000000000002', 'Loser', 'One', '07700 900 802', true, 'Deposit required after a no-show: Pepper on 22 Nov 2026', timestamptz '2026-11-22 10:00:00+00'),
  -- Case 2: BOTH winner and loser have app_conversations with unread messages.
  ('27100000-0000-4000-8000-000000000003', 'Winner', 'Two', '07700 900 803', false, null, null),
  ('27100000-0000-4000-8000-000000000004', 'Loser', 'Two', '07700 900 804', false, null, null);

insert into public.dogs (id, name, breed, human_id, size) values
  ('27100000-0000-4000-8000-000000000012', 'Pepper', 'Cockapoo', '27100000-0000-4000-8000-000000000002', 'medium');
set local session_replication_role = default;

-- Insert a real booking through triggers so aa_ensure_legacy_booking_visit creates
-- the legacy_compat booking_visits + booking_lineages rows for Loser One.
select set_config('request.jwt.claim.sub', '27100000-0000-4000-8000-000000000091', true);
select set_config('request.jwt.claims', '{"sub":"27100000-0000-4000-8000-000000000091","role":"authenticated"}', true);
set local role authenticated;

insert into public.bookings (id, dog_id, booking_date, slot, status, service, size) values
  ('27100000-0000-4000-8000-000000000101', '27100000-0000-4000-8000-000000000012',
   (now() at time zone 'Europe/London')::date + 14, '09:30', 'Booked', 'full-groom', 'medium');

set local role postgres;

insert into public.app_conversations (id, human_id, last_message_at, last_message_text, last_message_sender, staff_unread_count) values
  ('27100000-0000-4000-8000-000000000202', '27100000-0000-4000-8000-000000000002', timestamptz '2026-11-23 09:00:00+00', 'Can we book?', 'customer', 1),
  ('27100000-0000-4000-8000-000000000203', '27100000-0000-4000-8000-000000000003', timestamptz '2026-11-23 08:00:00+00', 'Winner msg', 'staff', 0),
  ('27100000-0000-4000-8000-000000000204', '27100000-0000-4000-8000-000000000004', timestamptz '2026-11-23 10:00:00+00', 'Loser newer msg', 'customer', 1);

insert into public.app_messages (id, conversation_id, sender, body, created_at, staff_read_at, customer_read_at) values
  ('27100000-0000-4000-8000-000000000301', '27100000-0000-4000-8000-000000000202', 'customer', 'Can we book?', timestamptz '2026-11-23 09:00:00+00', null, timestamptz '2026-11-23 09:00:00+00'),
  ('27100000-0000-4000-8000-000000000302', '27100000-0000-4000-8000-000000000203', 'staff', 'Winner msg', timestamptz '2026-11-23 08:00:00+00', timestamptz '2026-11-23 08:00:00+00', null),
  ('27100000-0000-4000-8000-000000000303', '27100000-0000-4000-8000-000000000204', 'customer', 'Loser newer msg', timestamptz '2026-11-23 10:00:00+00', null, timestamptz '2026-11-23 10:00:00+00');

set local role authenticated;

-- Case 1 merge
select lives_ok(
  $$select public.merge_humans('27100000-0000-4000-8000-000000000001', '27100000-0000-4000-8000-000000000002')$$,
  'merge_humans succeeds when the loser owns a booked dog with a legacy visit'
);

-- Case 2 merge
select lives_ok(
  $$select public.merge_humans('27100000-0000-4000-8000-000000000003', '27100000-0000-4000-8000-000000000004')$$,
  'merge_humans succeeds when both winner and loser have app_conversations'
);

set local role postgres;

select is(
  (select v.human_id from public.bookings b join public.booking_visits v on v.id = b.visit_id
    where b.id = '27100000-0000-4000-8000-000000000101'),
  '27100000-0000-4000-8000-000000000001'::uuid,
  'moved booking now points to a winner-owned legacy_compat visit'
);

select is(
  (select count(*)::int from public.booking_visits where human_id = '27100000-0000-4000-8000-000000000002'),
  0,
  'no orphan visits remain for the deleted loser'
);

select is(
  (select count(*)::int from public.booking_lineages where human_id = '27100000-0000-4000-8000-000000000002'),
  0,
  'no orphan lineages remain for the deleted loser'
);

select is(
  (select human_id from public.app_conversations where id = '27100000-0000-4000-8000-000000000202'),
  '27100000-0000-4000-8000-000000000001'::uuid,
  'loser app_conversation moves intact to winner when winner had none'
);

select is(
  (select array[deposit_required::text, deposit_required_reason, (deposit_required_set_at = timestamptz '2026-11-22 10:00:00+00')::text]
     from public.humans where id = '27100000-0000-4000-8000-000000000001'),
  array['true', 'Deposit required after a no-show: Pepper on 22 Nov 2026', 'true'],
  'loser deposit_required flag and reason are preserved on winner'
);

select is(
  (select count(*)::int from public.app_messages where conversation_id = '27100000-0000-4000-8000-000000000203'),
  2,
  'both messages survive in winner app_conversation when both humans had conversations'
);

select is(
  (select last_message_text from public.app_conversations where id = '27100000-0000-4000-8000-000000000203'),
  'Loser newer msg',
  'merged conversation refreshes last_message_text to the newest message'
);

select is(
  (select staff_unread_count from public.app_conversations where id = '27100000-0000-4000-8000-000000000203'),
  1,
  'merged conversation refreshes staff_unread_count'
);

select is(
  (select customer_unread_count from public.app_conversations where id = '27100000-0000-4000-8000-000000000203'),
  1,
  'merged conversation refreshes customer_unread_count'
);

select * from finish();
rollback;
