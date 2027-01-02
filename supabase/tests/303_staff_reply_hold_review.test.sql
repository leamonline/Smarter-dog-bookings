-- Staff reply holds (#1694): cases from the independent review of 1 January 2027.
-- Numbers in the headings are that review's. Synthetic data, rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select plan(109);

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
  (pg_temp.i(51), pg_temp.i(14), 'Words 501', 'other', 0.5, 'pending'), (pg_temp.i(52), pg_temp.i(14), 'Words 503', 'other', 0.5, 'pending'),
  (pg_temp.i(53), pg_temp.i(14), 'Words 504', 'other', 0.5, 'pending'), (pg_temp.i(54), pg_temp.i(14), 'Words 505', 'other', 0.5, 'pending');
-- A reply that goes clears the thread's other waiting drafts, so each case puts its own back.
create function pg_temp.waiting(p int) returns void language sql as
  $$ update public.whatsapp_drafts set state = 'pending', decided_by = null, decided_at = null where id = pg_temp.i(p) $$;
create function pg_temp.draft(p int) returns text language sql stable as $$ select state from public.whatsapp_drafts where id = pg_temp.i(p) $$;

select is(pg_temp.claim(501,'whatsapp',null,14,null,92,51), 'claimed', 'a draft whose receipt and answer disagree');
select public.take_staff_reply_permission(pg_temp.a(501));
select public.record_staff_reply_receipt('whatsapp','wamid.r501','delivered', pg_temp.a(501)::text);
select public.settle_staff_reply(pg_temp.a(501), 'refused');
select is(pg_temp.draft(51), 'approved', 'is not offered again');
select is(pg_temp.confirm(501), 'closed', 'staff confirm it');

select pg_temp.waiting(52);
select is(pg_temp.claim(503,'whatsapp',null,14,null,92,52), 'claimed', 'a sender that dies before permission');
select pg_temp.act_as(pg_temp.i(93));
select is(public.stop_staff_reply(pg_temp.i(503),'whatsapp',pg_temp.i(4)) ->> 'state', 'stopped', 'staff stop it');
reset role;
select is((select concat_ws('|', state, decided_by, decided_at) from public.whatsapp_drafts where id = pg_temp.i(52)), 'pending', 'and the draft is back for review');

select pg_temp.waiting(53);
select is(pg_temp.claim(504,'whatsapp',null,14,null,92,53), 'claimed', 'a draft Meta refuses');
select pg_temp.send(504, 'refused');
select is(pg_temp.draft(53), 'pending', 'is back for review');
select public.record_staff_reply_receipt('whatsapp','wamid.r504','delivered', pg_temp.a(504)::text);
select public.record_staff_reply_receipt('whatsapp','wamid.r504','delivered', pg_temp.a(504)::text);
select is(pg_temp.draft(53), 'approved', 'until a receipt shows it went after all');
select is((select count(*) from public.salon_todos where human_id = pg_temp.i(4) and text like 'Reply check:%'), 1::bigint, 'and staff are told once');

select pg_temp.waiting(54);
select is(pg_temp.claim(505,'whatsapp',null,14,null,92,54), 'claimed', 'a draft overtaken by the customer');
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
  (pg_temp.i(61), pg_temp.i(15), 'Words 601', 'other', 0.5, 'pending'), (pg_temp.i(62), pg_temp.i(15), 'Words 603', 'other', 0.5, 'pending'),
  (pg_temp.i(63), pg_temp.i(15), 'Words 607', 'other', 0.5, 'pending'), (pg_temp.i(64), pg_temp.i(15), 'D', 'other', 0.5, 'approved');

-- H2. The first approval was refused, the second has begun, then the first turns out to have gone.
select pg_temp.claim(601,'whatsapp',null,15,null,92,61);
select pg_temp.send(601, 'refused');
select is(pg_temp.claim(602,'whatsapp',null,15,null,93,61), 'claimed', 'a refused draft is approved again');
select public.record_staff_reply_receipt('whatsapp','wamid.r601','delivered', pg_temp.a(601)::text);
select public.settle_staff_reply(pg_temp.a(602), 'not_attempted');
select is(pg_temp.draft(61), 'approved', 'a late receipt for the first keeps it out of review');

select pg_temp.claim(603,'whatsapp',null,15,null,92,62);
select pg_temp.send(603, 'refused');
select pg_temp.claim(604,'whatsapp',null,15,null,93,62);
select public.record_staff_reply_receipt('whatsapp','wamid.r603','accepted', pg_temp.a(603)::text);
select is(public.take_staff_reply_permission(pg_temp.a(604)), false, 'the second approval may not send what has gone');
select is(pg_temp.draft(62), 'approved', 'and its draft stays used');

select pg_temp.claim(606,'whatsapp',null,15,null,93,64);
select is(public.take_staff_reply_permission(pg_temp.a(606)), false, 'a sender whose draft was taken by someone else');
select is(pg_temp.draft(64), 'approved', 'leaves their approval alone');
select is((select closed_as from smarter_dog_private.staff_reply_attempts where id = pg_temp.a(606)), 'not_sent', 'and holds nothing');

-- M1. Refused, then a receipt says it was accepted but not delivered.
select pg_temp.clear();
select pg_temp.claim(607,'whatsapp',null,15,null,92,63);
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

-- ── Third review, 2 January 2027
select pg_temp.clear();
set local session_replication_role = replica;
insert into public.humans (id, name, surname, phone)
  select pg_temp.i(30 + n), 'Synthetic', 'T' || n, '07700 9006' || (40 + n) from generate_series(1, 9) n;
insert into public.whatsapp_conversations (id, phone_e164, channel, human_id)
  select pg_temp.i(40 + n), '+4477009006' || (40 + n), 'whatsapp', case when n <> 9 then pg_temp.i(30 + n) end from generate_series(1, 9) n;
insert into public.whatsapp_drafts (id, conversation_id, proposed_text, intent, confidence, state)
  select pg_temp.i(70 + n), pg_temp.i(41), 'Words ' || (800 + n), 'other', 0.5, 'pending' from generate_series(1, 6) n;
set local session_replication_role = origin;
create function pg_temp.may(p_req int) returns boolean language sql as $$ select public.take_staff_reply_permission(pg_temp.a(p_req)) $$;
create function pg_temp.merge(p_keep int, p_lose int) returns void language plpgsql as $$
begin
  perform pg_temp.act_as(pg_temp.i(91)); perform public.merge_humans(pg_temp.i(p_keep), pg_temp.i(p_lose)); reset role;
end $$;
create function pg_temp.stop(p_req int) returns text language plpgsql as $$
declare r text;
begin
  perform pg_temp.act_as(pg_temp.i(93)); r := public.stop_staff_reply(pg_temp.i(p_req), 'whatsapp') ->> 'state'; reset role; return r;
end $$;

-- 1. One step gives permission and uses the draft, so Stop is either before both or after both.
select pg_temp.claim(801,'whatsapp',null,41,null,92,71);
select is(pg_temp.draft(71), 'pending', 'a claim does not use the draft');
select is(pg_temp.stop(801), 'stopped', 'staff press Stop before permission');
select is(pg_temp.may(801), false, 'the sender is refused');
select is(pg_temp.draft(71), 'pending', 'and the draft is still waiting for review');
select pg_temp.claim(802,'whatsapp',null,41,null,92,72);
select is(pg_temp.may(802), true, 'permission');
select is((select concat_ws('|', state, decided_by, edited_text) from public.whatsapp_drafts where id = pg_temp.i(72)), 'approved|' || pg_temp.i(92), 'uses the draft in the same step');
select is(pg_temp.stop(802), 'too_late', 'Stop is now too late');
select is(pg_temp.draft(72), 'approved', 'and does not offer the draft again');
select public.settle_staff_reply(pg_temp.a(802), 'refused');
select is(pg_temp.draft(72), 'pending', 'a refusal does');
select pg_temp.claim(813,'whatsapp',null,41,null,92,73);
select pg_temp.may(813);
select is((select concat_ws('|', state, edited_text) from public.whatsapp_drafts where id = pg_temp.i(73)), 'sent_after_edit|Words 813', 'edited words are kept with the draft');
select public.settle_staff_reply(pg_temp.a(813), 'refused');
select is((select concat_ws('|', state, edited_text, decided_by) from public.whatsapp_drafts where id = pg_temp.i(73)), 'pending', 'and dropped when it goes back');
select pg_temp.claim(804,'whatsapp',null,41,null,92,74);
update public.whatsapp_drafts set state = 'rejected', decided_by = pg_temp.i(93), decided_at = now() where id = pg_temp.i(74);
select is(pg_temp.may(804), false, 'a draft a colleague rejects meanwhile does not go');
select is((select concat_ws('|', state, decided_by) from public.whatsapp_drafts where id = pg_temp.i(74)), 'rejected|' || pg_temp.i(93), 'and their decision stands');
select pg_temp.claim(805,'whatsapp',null,41,null,92,75);
insert into public.whatsapp_messages (conversation_id, direction, role, content, sent_at) values (pg_temp.i(41),'inbound','user','Wait', now() + interval '1 second');
select is(pg_temp.may(805), false, 'nor one the customer has overtaken');
select is(pg_temp.draft(75), 'superseded', 'which is not offered again');

-- 2. Two replies under way turn out to be for one person, and the first is over before the second asks.
select pg_temp.clear();
select pg_temp.claim(821,'whatsapp',null,42), pg_temp.claim(822,'whatsapp',null,43);
select pg_temp.merge(32, 33);
select pg_temp.send(821, 'accepted', 'wamid.r821');
select is(pg_temp.may(822), false, 'merged, the first sent: the second does not go');
select is(pg_temp.claim(823,'whatsapp',null,42), 'claimed', 'a new reply after that');
select is(pg_temp.may(823), true, 'goes');
select public.settle_staff_reply(pg_temp.a(823), 'refused');
select pg_temp.claim(824,'whatsapp',null,44), pg_temp.claim(825,'whatsapp',null,45);
select pg_temp.send(825, 'accepted', 'wamid.r825');
select pg_temp.merge(34, 35);
select is(pg_temp.may(824), false, 'sent first, then merged: the same');
select pg_temp.claim(826,'whatsapp',null,46), pg_temp.claim(827,'whatsapp',null,47);
select pg_temp.merge(36, 37);
select pg_temp.send(826, 'refused');
select is(pg_temp.may(827), true, 'the first was refused, so the second goes');
select public.settle_staff_reply(pg_temp.a(827), 'refused');
select pg_temp.claim(828,'whatsapp',null,48), pg_temp.claim(829,'whatsapp',null,49);
select pg_temp.send(828, 'accepted', 'wamid.r828');
update public.whatsapp_conversations set human_id = pg_temp.i(38) where id = pg_temp.i(49);
select is(pg_temp.may(829), false, 'a number linked after the first went: the same');
select pg_temp.claim(830,'whatsapp',null,41), pg_temp.claim(831,'whatsapp',null,42);
select pg_temp.send(830, 'accepted', 'wamid.r830');
select is(pg_temp.may(831), true, 'two customers who stay separate do not affect each other');

-- 3. The number the sender will call.
select pg_temp.clear();
create function pg_temp.to_number(p_req int, p_human int, p_thread int, p_phone text, p_channel text default 'whatsapp') returns text language sql as $$
  select public.claim_staff_reply(p_channel, 'typed', 'Words', pg_temp.i(p_req), null, pg_temp.i(p_human), pg_temp.i(p_thread), pg_temp.i(92), null, p_phone) ->> 'state' $$;
select is(pg_temp.to_number(841, 31, null, '+447700900642', 'sms'), 'number_mismatch', 'a first text to somebody else''s number is refused before it has a thread');
select is(pg_temp.to_number(842, 31, null, '07700900641', 'sms'), 'thread_required', 'their own number, in any format, goes on');
select is(pg_temp.to_number(844, null, 41, '+447700900642'), 'number_mismatch', 'a thread for another number is refused');
select is((select count(*) from smarter_dog_private.staff_reply_attempts where request_id = any (array[pg_temp.i(841), pg_temp.i(844)])), 0::bigint, 'and nothing is recorded, so nothing needs undoing');
select is(pg_temp.to_number(845, null, 41, '+447700900641', 'sms'), 'not_found', 'a text cannot be claimed in a WhatsApp thread');
select is(pg_temp.to_number(846, null, 41, '+447700900641'), 'claimed', 'the right number is fine');

-- 7. A text failure that comes before the text is known keeps its reason for the sender.
select pg_temp.clear();
select pg_temp.claim(871,'sms',4,24);
select pg_temp.may(871);
select is(public.record_staff_reply_receipt('sms','SMr871','undelivered', null, '21610'), 'kept', 'a failure for a text nobody knows yet');
select is(public.record_staff_reply_receipt('sms','SMother','failed', null, '30003'), 'kept', 'and one for another text');
select is(public.settle_staff_reply(pg_temp.a(871), 'accepted', 'SMr871') -> 'early', '{"status":"failed","error_code":"21610"}'::jsonb, 'the sender is handed its own, with the reason');
select is((select string_agg(provider_id, ',') from smarter_dog_private.staff_reply_early_receipts where provider_id in ('SMr871','SMother')), 'SMother', 'and never the other');
select pg_temp.claim(872,'sms',4,24);
select pg_temp.may(872);
select public.record_staff_reply_receipt('sms','SMr872','failed', null, '30003');
select public.record_staff_reply_receipt('sms','SMr872','delivered');
select is(public.settle_staff_reply(pg_temp.a(872), 'accepted', 'SMr872') -> 'early', null, 'a text that did arrive has no failure to act on');

-- 6. The answer says how the attempt ended, whatever the sender reports.
select pg_temp.clear();
select pg_temp.claim(881,'whatsapp',null,41);
select pg_temp.may(881);
select public.record_staff_reply_receipt('whatsapp','wamid.r881','accepted', pg_temp.a(881)::text);
select is((select concat_ws('|', r ->> 'open', r ->> 'closed_as') from public.settle_staff_reply(pg_temp.a(881), 'refused') r), 'true', 'a receipt says it went, so a refusal leaves it open');
select pg_temp.confirm(881);
select is((select concat_ws('|', r ->> 'state', r ->> 'closed_as') from public.settle_staff_reply(pg_temp.a(881), 'refused') r), 'ignored|sent', 'asked again after staff confirm it: sent');
select pg_temp.claim(882,'whatsapp',null,41);
select pg_temp.may(882);
select public.record_staff_reply_receipt('whatsapp','wamid.r882','delivered', pg_temp.a(882)::text);
select pg_temp.confirm(882);
select is((select concat_ws('|', r ->> 'state', r ->> 'closed_as') from public.settle_staff_reply(pg_temp.a(882), 'refused') r), 'recorded|sent', 'staff confirm it before the refusal arrives: still sent');

select * from finish();
rollback;
