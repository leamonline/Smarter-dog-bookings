-- Staff reply holds (#1694): cases from the independent review of 1 January 2027.
-- Numbers in the headings are that review's. Synthetic data, rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(73);

create function pg_temp.i(n int) returns uuid language sql immutable as
  $$ select ('30300000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
create function pg_temp.act_as(p uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

set local session_replication_role = replica;
insert into auth.users (id) values (pg_temp.i(91)), (pg_temp.i(92)), (pg_temp.i(93));
insert into public.staff_profiles (user_id, role, display_name) values
  (pg_temp.i(91),'owner','Olly Owner'), (pg_temp.i(92),'staff','Sam Staff'), (pg_temp.i(93),'staff','Lee Staff');
-- 1 and 2 share a number (stored in two formats). 3 has an unlinked text thread. 4 is ordinary.
insert into public.humans (id, name, surname, phone) values
  (pg_temp.i(1),'Synthetic','A','07700 900631'), (pg_temp.i(2),'Synthetic','B','07700900631'),
  (pg_temp.i(3),'Synthetic','C','07700 900633'), (pg_temp.i(4),'Synthetic','D','07700 900634');
insert into public.whatsapp_conversations (id, phone_e164, channel, human_id) values
  (pg_temp.i(12),'+447700900631','sms',pg_temp.i(2)),
  (pg_temp.i(13),'+447700900633','sms',null),
  (pg_temp.i(14),'+447700900634','whatsapp',pg_temp.i(4)), (pg_temp.i(24),'+447700900634','sms',pg_temp.i(4)),
  (pg_temp.i(15),'+447700900635','whatsapp',null),
  (pg_temp.i(16),'+447700900636','whatsapp',pg_temp.i(2));
set local session_replication_role = origin;
update smarter_dog_private.staff_reply_hold_settings set enabled_at = now() - interval '1 day';

-- Short names for the sender's calls. Staff 92 unless another is named.
create function pg_temp.claim(p_req int, p_channel text, p_human int, p_thread int, p_token text default null,
                              p_staff int default 92, p_draft int default null) returns text language sql as $$
  select public.claim_staff_reply(p_channel, case when p_draft is null then 'typed' else 'draft' end, 'Words ' || p_req,
    pg_temp.i(p_req), p_token, pg_temp.i(p_human), pg_temp.i(p_thread), pg_temp.i(p_staff), pg_temp.i(p_draft)) ->> 'state' $$;
create function pg_temp.a(p_req int) returns uuid language sql stable as
  $$ select id from smarter_dog_private.staff_reply_attempts where request_id = pg_temp.i(p_req) $$;
create function pg_temp.send(p_req int, p_outcome text, p_provider text default null) returns void language sql as $$
  select public.take_staff_reply_permission(pg_temp.a(p_req));
  select public.settle_staff_reply(pg_temp.a(p_req), p_outcome, p_provider) $$;
create function pg_temp.tok(p_thread int) returns text language plpgsql as $$
declare t text;
begin
  perform pg_temp.act_as(pg_temp.i(93));
  t := public.get_staff_reply_token(null, pg_temp.i(p_thread));
  reset role;
  return t;
end $$;
create function pg_temp.confirm(p_req int) returns text language plpgsql as $$
declare v_id uuid := pg_temp.a(p_req); r text;
begin
  perform pg_temp.act_as(pg_temp.i(92));
  r := public.confirm_staff_reply_match(v_id) ->> 'state';
  reset role;
  return r;
end $$;

-- Each section starts with nothing held, so one failure cannot cause the next.
create function pg_temp.clear() returns void language sql as
  $$ update smarter_dog_private.staff_reply_attempts set closed_at = clock_timestamp(), closed_as = 'not_sent', body = null where closed_at is null $$;

-- ── 1. A screen opened while a colleague is sending

select is(pg_temp.claim(101,'whatsapp',null,14), 'claimed', 'a colleague presses Send');
select set_config('t.tok', pg_temp.tok(14), true);
select pg_temp.send(101, 'accepted', 'wamid.r101');
select is((select count(*) from public.whatsapp_messages where conversation_id = pg_temp.i(14) and content = 'Words 101'), 1::bigint,
  'the reply is in the chat from the moment the hold ends');
select is(pg_temp.claim(102,'whatsapp',null,14,current_setting('t.tok'),93), 'changed', 'a screen read mid-send must reload');
insert into public.whatsapp_messages (conversation_id, direction, role, meta_message_id, content, status)
  values (pg_temp.i(14),'outbound','assistant','wamid.r101','Words 101','sent') on conflict do nothing;
select is(pg_temp.claim(103,'whatsapp',null,14,current_setting('t.tok'),93), 'changed', 'and still must after the sender has written to the chat');
select is((select count(*) from public.whatsapp_messages where meta_message_id = 'wamid.r101'), 1::bigint, 'the sender cannot add a second copy');
select is(pg_temp.claim(104,'whatsapp',null,14,pg_temp.tok(14),93), 'claimed', 'a reloaded screen can reply');
select public.settle_staff_reply(pg_temp.a(104), 'not_attempted');
-- The nightly clean-up removes one old reply while another is sent.
select set_config('t.tok', pg_temp.tok(14), true);
update smarter_dog_private.staff_reply_attempts set closed_at = clock_timestamp() - interval '91 days' where request_id = pg_temp.i(101);
select smarter_dog_private.purge_staff_reply_history();
select is(pg_temp.claim(105,'whatsapp',null,14), 'claimed', 'a new reply');
select pg_temp.send(105, 'accepted', 'wamid.r105');
select is(pg_temp.claim(106,'whatsapp',null,14,current_setting('t.tok'),93), 'changed', 'the clean-up cannot make an old screen look current');

-- ── 2. First texts, unlinked threads and shared numbers
select pg_temp.clear();

select is(pg_temp.claim(201,'sms',1,null), 'thread_required', 'a text with no thread to show its hold in is not claimed');
select is(pg_temp.claim(202,'sms',3,13), 'claimed', 'the chosen customer and an unlinked thread on their number go together');
select is((select concat_ws('|', human_id, conversation_id) from smarter_dog_private.staff_reply_attempts where request_id = pg_temp.i(202)),
  concat_ws('|', pg_temp.i(3), pg_temp.i(13)), 'the hold names both');
select pg_temp.send(202, 'unknown');
select is(pg_temp.claim(203,'sms',null,13), 'held', 'replying from the unlinked thread meets the same hold');
select pg_temp.act_as(pg_temp.i(91));
select is(jsonb_array_length(public.list_staff_reply_holds(null, pg_temp.i(13))), 1, 'and its card shows there');
reset role;
select is(pg_temp.claim(204,'sms',1,13), 'not_found', 'a thread on another number is still refused');

select pg_temp.act_as(pg_temp.i(92));
select set_config('t.tok', public.get_staff_reply_token(pg_temp.i(1), pg_temp.i(12)), true);
reset role;
select is(pg_temp.claim(205,'sms',1,12,current_setting('t.tok')), 'claimed', 'a text to A through the thread that A and B share');
select is((select human_id from smarter_dog_private.staff_reply_attempts where request_id = pg_temp.i(205)), pg_temp.i(1), 'belongs to A');
select pg_temp.send(205, 'unknown');
select is(pg_temp.claim(206,'sms',2,12), 'held', 'the shared thread is held for both');
select is(pg_temp.claim(207,'app',1,null), 'held', 'A is held everywhere');
select is(pg_temp.claim(208,'whatsapp',null,16), 'claimed', 'B is not held on their own thread');
select pg_temp.send(208, 'unknown');
select public.record_staff_reply_receipt('whatsapp','wamid.r208','failed', pg_temp.a(208)::text);
select is(pg_temp.confirm(208), 'closed', 'B''s reply is settled');
select is((select status from public.whatsapp_messages where meta_message_id = 'wamid.r208'), 'failed', 'a confirmed reply that was not delivered shows as failed');

-- ── 4. What the chat shows
select pg_temp.clear();

select is(pg_temp.claim(401,'whatsapp',null,14), 'claimed', 'a reply whose answer is lost');
select pg_temp.send(401, 'unknown');
select public.record_staff_reply_receipt('whatsapp','wamid.r401','delivered', pg_temp.a(401)::text);
select public.record_staff_reply_receipt('whatsapp','wamid.r401','delivered', pg_temp.a(401)::text);
select is((select count(*) from public.whatsapp_messages where meta_message_id = 'wamid.r401'), 0::bigint, 'is on the hold card, not yet in the chat');
select set_config('t.tok', pg_temp.tok(14), true);
select is(pg_temp.confirm(401), 'closed', 'staff confirm the receipt');
select is((select string_agg(concat_ws('|', content, status, channel, raw->>'sent_by', raw->>'sent_kind'), ',') from public.whatsapp_messages where meta_message_id = 'wamid.r401'),
  'Words 401|delivered|whatsapp|staff|text', 'the reply is in the chat once, as delivered');
select is((select sent_at from public.whatsapp_messages where meta_message_id = 'wamid.r401'),
  (select permitted_at from smarter_dog_private.staff_reply_attempts where request_id = pg_temp.i(401)), 'at the time it went');
select is((select last_message_text from public.whatsapp_conversations where id = pg_temp.i(14)), 'Words 401', 'and the customer no longer looks unanswered');
select is((select body from smarter_dog_private.staff_reply_attempts where request_id = pg_temp.i(401)), null, 'the hold''s own copy of the words is still deleted');
select is(pg_temp.claim(402,'whatsapp',null,14,current_setting('t.tok'),93), 'changed', 'a screen from before the confirmation must reload');

select is(pg_temp.claim(403,'whatsapp',null,14), 'claimed', 'a WhatsApp failure that beats the answer');
select public.take_staff_reply_permission(pg_temp.a(403));
select public.record_staff_reply_receipt('whatsapp','wamid.r403','failed', pg_temp.a(403)::text);
select public.settle_staff_reply(pg_temp.a(403), 'accepted', 'wamid.r403');
select is((select status from public.whatsapp_messages where meta_message_id = 'wamid.r403'), 'failed', 'shows as failed');
select is(pg_temp.claim(404,'sms',null,24), 'claimed', 'a text failure that beats the answer');
select public.take_staff_reply_permission(pg_temp.a(404));
select public.record_staff_reply_receipt('sms','SMr404','undelivered');
select public.settle_staff_reply(pg_temp.a(404), 'accepted', 'SMr404');
select is((select status || '|' || channel from public.whatsapp_messages where meta_message_id = 'SMr404'), 'failed|sms', 'shows as failed too');

-- ── 5. Drafts
select pg_temp.clear();

insert into public.whatsapp_drafts (id, conversation_id, proposed_text, intent, confidence, state) values
  (pg_temp.i(51), pg_temp.i(14), 'D', 'other', 0.5, 'pending'), (pg_temp.i(52), pg_temp.i(14), 'D', 'other', 0.5, 'pending'),
  (pg_temp.i(53), pg_temp.i(14), 'D', 'other', 0.5, 'pending'), (pg_temp.i(54), pg_temp.i(14), 'D', 'other', 0.5, 'pending');
create function pg_temp.approve(p int) returns void language sql as
  $$ update public.whatsapp_drafts set state = 'approved', decided_by = pg_temp.i(92), decided_at = now() where id = pg_temp.i(p) $$;
create function pg_temp.draft(p int) returns text language sql stable as $$ select state from public.whatsapp_drafts where id = pg_temp.i(p) $$;

select is(pg_temp.claim(501,'whatsapp',null,14,null,92,51), 'claimed', 'a draft whose receipt and answer disagree');
select pg_temp.approve(51);
select public.take_staff_reply_permission(pg_temp.a(501));
select public.record_staff_reply_receipt('whatsapp','wamid.r501','delivered', pg_temp.a(501)::text);
select public.settle_staff_reply(pg_temp.a(501), 'refused');
select is(pg_temp.draft(51), 'approved', 'is not offered again');
select is(pg_temp.confirm(501), 'closed', 'staff confirm it');

select is(pg_temp.claim(503,'whatsapp',null,14,null,92,52), 'claimed', 'a sender that dies before permission');
select pg_temp.approve(52);
select pg_temp.act_as(pg_temp.i(93));
select is(public.stop_staff_reply(pg_temp.i(503),'whatsapp',pg_temp.i(4)) ->> 'state', 'stopped', 'staff stop it');
reset role;
select is((select concat_ws('|', state, decided_by, decided_at) from public.whatsapp_drafts where id = pg_temp.i(52)), 'pending', 'and the draft is back for review');

select is(pg_temp.claim(504,'whatsapp',null,14,null,92,53), 'claimed', 'a draft Meta refuses');
select pg_temp.approve(53);
select pg_temp.send(504, 'refused');
select is(pg_temp.draft(53), 'pending', 'is back for review');
select public.record_staff_reply_receipt('whatsapp','wamid.r504','delivered', pg_temp.a(504)::text);
select public.record_staff_reply_receipt('whatsapp','wamid.r504','delivered', pg_temp.a(504)::text);
select is(pg_temp.draft(53), 'approved', 'until a receipt shows it went after all');
select is((select count(*) from public.salon_todos where human_id = pg_temp.i(4) and text like 'Reply check:%'), 1::bigint, 'and staff are told once');

select is(pg_temp.claim(505,'whatsapp',null,14,null,92,54), 'claimed', 'a draft overtaken by the customer');
select pg_temp.approve(54);
insert into public.whatsapp_messages (conversation_id, direction, role, content, sent_at) values (pg_temp.i(14),'inbound','user','Never mind', now() + interval '1 second');
select public.settle_staff_reply(pg_temp.a(505), 'not_attempted');
select is(pg_temp.draft(54), 'superseded', 'does not come back');

-- ── 7. Asking the owner about a number with no customer
select pg_temp.clear();

select is(pg_temp.claim(701,'whatsapp',null,15), 'claimed', 'a reply to an unlinked number');
select pg_temp.send(701, 'unknown');
select set_config('t.a', pg_temp.a(701)::text, true);
select pg_temp.act_as(pg_temp.i(92));
select is(public.add_staff_reply_note(current_setting('t.a')::uuid, 'Please look', true) ->> 'state', 'noted', 'staff ask the owner');
select public.add_staff_reply_note(current_setting('t.a')::uuid, 'Please look again', true);
select is((select count(*) from public.salon_todos where text like 'Reply check: staff need the owner%' and human_id is null), 1::bigint, 'there is exactly one to-do');
select is((select jsonb_agg(h -> 'customer_name') from jsonb_array_elements(public.list_staff_reply_holds()) h), '["+447700900635"]'::jsonb, 'and it is in the list of every open hold, by number');
reset role;
update public.whatsapp_conversations set human_id = pg_temp.i(4) where id = pg_temp.i(15);
select pg_temp.act_as(pg_temp.i(92));
select public.add_staff_reply_note(current_setting('t.a')::uuid, 'And again', true);
reset role;
select is((select string_agg(human_id::text, ',') from public.salon_todos where text like 'Reply check: staff need the owner%'), pg_temp.i(4)::text, 'linking the number moves it to the customer');
update public.whatsapp_conversations set human_id = null where id = pg_temp.i(15);
update smarter_dog_private.staff_reply_attempts set human_id = null, permitted_at = clock_timestamp() - interval '11 minutes' where id = current_setting('t.a')::uuid;
select pg_temp.act_as(pg_temp.i(91));
select is(public.accept_staff_reply_risk(current_setting('t.a')::uuid, 'Cannot tell') ->> 'state', 'closed', 'the owner accepts the risk');
reset role;
select public.record_staff_reply_receipt('whatsapp','wamid.r701','delivered', current_setting('t.a'));
select is((select count(*) from public.salon_todos where text like 'Reply check: new evidence%' and human_id is null), 1::bigint, 'late evidence reaches staff with no customer linked');

select pg_temp.clear();
select is(pg_temp.claim(702,'whatsapp',null,16), 'claimed', 'a reply to a customer who is about to be merged');
select pg_temp.send(702, 'unknown');
select set_config('t.a', pg_temp.a(702)::text, true);
select pg_temp.act_as(pg_temp.i(91));
select is(public.list_staff_reply_holds() -> 0 ->> 'customer_name', 'Synthetic B', 'the list names a known customer');
select public.add_staff_reply_note(current_setting('t.a')::uuid, 'Please look', true);
select public.merge_humans(pg_temp.i(3), pg_temp.i(2));
reset role;
select is((select count(*) from public.salon_todos where text like 'Reply check: staff need the owner%' and human_id = pg_temp.i(3)), 1::bigint, 'the to-do follows the kept customer');
delete from public.humans where id = pg_temp.i(3);
select is((select count(*) from public.salon_todos where text like 'Reply check: staff need the owner%' and human_id is distinct from pg_temp.i(4)), 0::bigint, 'and goes when they are deleted');

-- ── Second review, 2 January 2027
select pg_temp.clear();
insert into public.whatsapp_drafts (id, conversation_id, proposed_text, intent, confidence, state) values
  (pg_temp.i(61), pg_temp.i(15), 'D', 'other', 0.5, 'pending'), (pg_temp.i(62), pg_temp.i(15), 'D', 'other', 0.5, 'pending'),
  (pg_temp.i(63), pg_temp.i(15), 'D', 'other', 0.5, 'pending'), (pg_temp.i(64), pg_temp.i(15), 'D', 'other', 0.5, 'approved');

-- H2. The first approval was refused, the second has begun, then the first turns out to have gone.
select pg_temp.claim(601,'whatsapp',null,15,null,92,61);
select pg_temp.approve(61);
select pg_temp.send(601, 'refused');
select is(pg_temp.claim(602,'whatsapp',null,15,null,93,61), 'claimed', 'a refused draft is approved again');
select public.record_staff_reply_receipt('whatsapp','wamid.r601','delivered', pg_temp.a(601)::text);
select public.settle_staff_reply(pg_temp.a(602), 'not_attempted');
select is(pg_temp.draft(61), 'approved', 'a late receipt for the first keeps it out of review');

select pg_temp.claim(603,'whatsapp',null,15,null,92,62);
select pg_temp.approve(62);
select pg_temp.send(603, 'refused');
select pg_temp.claim(604,'whatsapp',null,15,null,93,62);
select pg_temp.approve(62);
select public.record_staff_reply_receipt('whatsapp','wamid.r603','accepted', pg_temp.a(603)::text);
select is(public.take_staff_reply_permission(pg_temp.a(604)), false, 'the second approval may not send what has gone');
select is(pg_temp.draft(62), 'approved', 'and its draft stays used');

select pg_temp.claim(606,'whatsapp',null,15,null,93,64);
select lives_ok($$ select public.settle_staff_reply(pg_temp.a(606), 'draft_taken') $$, 'a sender whose draft was taken by someone else');
select is(pg_temp.draft(64), 'approved', 'leaves their approval alone');
select is((select closed_as from smarter_dog_private.staff_reply_attempts where id = pg_temp.a(606)), 'not_sent', 'and holds nothing');

-- M1. Refused, then a receipt says it was accepted but not delivered.
select pg_temp.clear();
select pg_temp.claim(607,'whatsapp',null,15,null,92,63);
select pg_temp.approve(63);
select pg_temp.send(607, 'refused');
create function pg_temp.todos() returns bigint language sql stable as $$ select count(*) from public.salon_todos where text like 'Reply check: new evidence%' $$;
create temp table before_todos as select pg_temp.todos() as n;
select public.record_staff_reply_receipt('whatsapp','wamid.r607','failed', pg_temp.a(607)::text);
select public.record_staff_reply_receipt('whatsapp','wamid.r607','failed', pg_temp.a(607)::text);
select is(pg_temp.todos() - (select n from before_todos), 1::bigint, 'staff are told once');
select is(pg_temp.draft(63), 'pending', 'the customer did not get it, so the draft can still be used');

-- M2. Delivered after failed, once the reply is in the chat.
select pg_temp.clear();
select pg_temp.claim(608,'whatsapp',4,14);
select pg_temp.send(608, 'accepted', 'wamid.r608');
update public.whatsapp_messages set status = 'failed', error_message = '[]' where meta_message_id = 'wamid.r608';
select public.record_staff_reply_receipt('whatsapp','wamid.r608','failed', pg_temp.a(608)::text);
select public.record_staff_reply_receipt('whatsapp','wamid.r608','delivered', pg_temp.a(608)::text);
select is((select concat_ws('|', status, error_message, delivered_at is not null) from public.whatsapp_messages where meta_message_id = 'wamid.r608'),
  'delivered|t', 'the chat agrees that it arrived');

-- H4. Two customers, each with a reply on its way, turn out to be one person.
select pg_temp.clear();
select is(pg_temp.claim(609,'whatsapp',4,14), 'claimed', 'one customer has a reply on its way');
select public.take_staff_reply_permission(pg_temp.a(609));
select is(pg_temp.claim(610,'whatsapp',null,15), 'claimed', 'so has a number with no customer');
set local session_replication_role = replica;
insert into public.humans (id, name, surname, phone) values (pg_temp.i(5),'Synthetic','E','07700 900639');
insert into public.whatsapp_conversations (id, phone_e164, channel, human_id) values (pg_temp.i(25),'+447700900639','sms',pg_temp.i(5));
set local session_replication_role = origin;
select is(pg_temp.claim(611,'sms',5,25), 'claimed', 'and another customer');
update public.whatsapp_conversations set human_id = pg_temp.i(4) where id = pg_temp.i(15);
select is(public.take_staff_reply_permission(pg_temp.a(610)), false, 'once the number is linked, its reply does not go');
select is((select closed_as || '|' || (select facts ->> 'why' from smarter_dog_private.staff_reply_events e where e.attempt_id = a.id and kind = 'stopped')
  from smarter_dog_private.staff_reply_attempts a where id = pg_temp.a(610)), 'not_sent|another_hold', 'and the history says why');
select pg_temp.act_as(pg_temp.i(91));
select public.merge_humans(pg_temp.i(4), pg_temp.i(5));
reset role;
select is(public.take_staff_reply_permission(pg_temp.a(611)), false, 'nor after a merge');
select is((select closed_at from smarter_dog_private.staff_reply_attempts where id = pg_temp.a(609)), null, 'the first hold is still there');

select * from finish();
rollback;
