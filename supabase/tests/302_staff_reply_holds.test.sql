-- Staff reply holds (#1694). Synthetic data, one transaction, rolled back.
-- Simultaneous claims are covered by scripts/verify-staff-reply-holds-concurrency.sh.
begin;
create extension if not exists pgtap with schema extensions;
select plan(126);

set local session_replication_role = replica;
insert into auth.users (id) values ('30200000-0000-4000-8000-000000000091'), ('30200000-0000-4000-8000-000000000092'), ('30200000-0000-4000-8000-000000000093'), ('30200000-0000-4000-8000-000000000094');
insert into public.staff_profiles (user_id, role, display_name) values
  ('30200000-0000-4000-8000-000000000091','owner','Olly Owner'), ('30200000-0000-4000-8000-000000000092','staff','Sam Staff'), ('30200000-0000-4000-8000-000000000094','staff','Second Staff');
insert into public.humans (id, name, surname, phone, customer_user_id) values
  ('30200000-0000-4000-8000-000000000001','Synthetic','One','07700 900611',null), ('30200000-0000-4000-8000-000000000002','Synthetic','Two','07700 900612',null),
  ('30200000-0000-4000-8000-000000000003','Synthetic','Three','07700 900613','30200000-0000-4000-8000-000000000093'), ('30200000-0000-4000-8000-000000000004','Synthetic','Four','07700 900614',null),
  ('30200000-0000-4000-8000-000000000005','Synthetic','Five','07700 900615',null);
insert into public.whatsapp_conversations (id, phone_e164, channel, human_id) values
  ('30200000-0000-4000-8000-000000000011','+447700900611','whatsapp','30200000-0000-4000-8000-000000000001'), ('30200000-0000-4000-8000-000000000012','+447700900611','sms','30200000-0000-4000-8000-000000000001'),
  ('30200000-0000-4000-8000-000000000022','+447700900612','whatsapp','30200000-0000-4000-8000-000000000002'), ('30200000-0000-4000-8000-000000000032','+447700900612','sms','30200000-0000-4000-8000-000000000002'),
  ('30200000-0000-4000-8000-000000000023','+447700900613','whatsapp','30200000-0000-4000-8000-000000000003'),
  ('30200000-0000-4000-8000-000000000013','+447700900614','whatsapp',null), ('30200000-0000-4000-8000-000000000014','+447700900614','sms',null);
set local session_replication_role = origin;

create function pg_temp.act_as(p uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

-- ── Who can reach what

select is_empty($$ select c.relname, r.rolname, p.priv
  from pg_class c join pg_namespace s on s.oid=c.relnamespace,
       (values ('anon'),('authenticated'),('service_role')) r(rolname),
       (values ('select'),('insert'),('update'),('delete')) p(priv)
 where s.nspname='smarter_dog_private' and c.relkind='r' and c.relname like 'staff\_reply\_%'
   and has_table_privilege(r.rolname, c.oid, p.priv) $$, 'no client or server role can touch the tables directly');

select is((select count(*) from pg_class c join pg_namespace s on s.oid=c.relnamespace
 where s.nspname='smarter_dog_private' and c.relkind='r' and c.relname like 'staff\_reply\_%' and c.relrowsecurity), 4::bigint, 'row security is on for all four tables');

select set_eq($$ select p.proname::text from pg_proc p join pg_namespace s on s.oid=p.pronamespace
 where (s.nspname='public' and p.proname ~ '(staff_reply|staff_app_reply)' or s.nspname='smarter_dog_private' and p.proname ~ '(staff_reply|store_app_message)')
   and has_function_privilege('authenticated', p.oid, 'execute') $$,
 array['get_staff_reply_token','stop_staff_reply','confirm_staff_reply_match','add_staff_reply_note','accept_staff_reply_risk','list_staff_reply_holds','send_staff_app_reply'],
 'signed-in people get the seven staff commands and nothing else');

select set_eq($$ select p.proname::text from pg_proc p join pg_namespace s on s.oid=p.pronamespace
 where (s.nspname='public' and p.proname ~ '(staff_reply|staff_app_reply)' or s.nspname='smarter_dog_private' and p.proname ~ '(staff_reply|store_app_message)')
   and has_function_privilege('service_role', p.oid, 'execute') $$,
 array['claim_staff_reply','take_staff_reply_permission','settle_staff_reply','record_staff_reply_receipt'],
 'senders get four commands and cannot reach the owner exit');

select is_empty($$ select p.proname from pg_proc p join pg_namespace s on s.oid=p.pronamespace
 where p.proname ~ '(staff_reply|staff_app_reply|store_app_message)' and s.nspname in ('public','smarter_dog_private')
   and has_function_privilege('anon', p.oid, 'execute') $$, 'signed-out callers get nothing');


-- ── Off by default

select is((select enabled_at from smarter_dog_private.staff_reply_hold_settings), null, 'the migration leaves holds off');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000100',null,'30200000-0000-4000-8000-000000000001',null,'30200000-0000-4000-8000-000000000092',null))->>'state', 'disabled', 'off: a sender carries on as before');

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select lives_ok($$select * from public.send_app_message('While off', '30200000-0000-4000-8000-000000000001')$$, 'off: the existing in-app send still works');

select is((public.stop_staff_reply('30200000-0000-4000-8000-000000000100','whatsapp','30200000-0000-4000-8000-000000000001'))->>'state', 'disabled', 'off: Stop does not claim to have stopped anything');

reset role;

select is((select count(*) from smarter_dog_private.staff_reply_attempts), 0::bigint, 'off: nothing is recorded');

update smarter_dog_private.staff_reply_hold_settings set enabled_at = now() - interval '1 day';


-- ── One hold, every channel

select is((public.claim_staff_reply('whatsapp','typed','Yes, 9am is fine','30200000-0000-4000-8000-000000000101',null,null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'the first reply claims');

select is((select human_id::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), '30200000-0000-4000-8000-000000000001', 'the hold belongs to the linked customer');

select is((select staff_name::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), 'Sam Staff', 'the sender is named from the staff profile');

select is((public.claim_staff_reply('sms','typed','Hello',gen_random_uuid(),null,null,'30200000-0000-4000-8000-000000000012','30200000-0000-4000-8000-000000000092',null))->>'state', 'held', 'their SMS thread is held');

select is((public.claim_staff_reply('app','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000001',null,'30200000-0000-4000-8000-000000000092',null))->>'state', 'held', 'in-app is held');

select is((public.claim_staff_reply('whatsapp','draft','Hello',gen_random_uuid(),null,null,'30200000-0000-4000-8000-000000000011',null,null))->>'state', 'held', 'an automatic draft is held too');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000102',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'another customer is not held');

select is((public.claim_staff_reply('whatsapp','typed','Yes, 9am is fine','30200000-0000-4000-8000-000000000101',null,null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000092',null))->>'state', 'handled', 'a repeat of the same request is not sent again');

select is((public.claim_staff_reply('whatsapp','typed','Different words','30200000-0000-4000-8000-000000000101',null,null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000092',null))->>'state', 'request_mismatch', 'a used ID cannot carry other words');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000101',null,'30200000-0000-4000-8000-000000000003','30200000-0000-4000-8000-000000000023','30200000-0000-4000-8000-000000000092',null))->>'state', 'request_mismatch', 'a used ID cannot be sent to someone else');

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000001','30200000-0000-4000-8000-000000000013','30200000-0000-4000-8000-000000000092',null))->>'state', 'not_found', 'a thread that is not theirs is refused');

select throws_ok($$select public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000001',null,'30200000-0000-4000-8000-000000000093',null)$$, '42501', 'not_staff', 'a non-staff account cannot be named as sender');

select throws_ok($$select public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000003','30200000-0000-4000-8000-000000000023',null,null)$$, '22023', 'staff_required', 'a typed reply must name its sender');


-- ── Permission and result

create temp table p as select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101')) as first;

select ok((select first from p), 'permission is given');

select ok(not public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101')), 'and only once');

select is((select provider_state::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), 'unknown', 'from permission until an answer the outcome is unknown');

select throws_ok($$select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), 'accepted')$$, '22023', 'provider_id_required', 'accepted needs the provider ID');

select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), 'unknown');

select is((select closed_at::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), null, 'an unknown answer leaves it held');

select is((public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), 'refused'))->>'state', 'ignored', 'a second report cannot release it');

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000092',null))->>'state', 'held', 'still held');

select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000102')); select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000102'), 'accepted', 'wamid.102');

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000102'), 'sent', 'a clear acceptance closes the hold');

select is((select delivery_state::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000102'), 'unknown', 'accepted is not shown as delivered');

select is((select body::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000102'), null, 'the words go when the hold ends');

select is(public.record_staff_reply_receipt('whatsapp','wamid.102','delivered'), 'matched', 'a later receipt is matched');

select public.record_staff_reply_receipt('whatsapp','wamid.102','failed');

select is((select delivery_state::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000102'), 'delivered', 'a receipt out of order does not undo delivery');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000103',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'and the customer can be written to again');

select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000103')); select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000103'), 'refused');

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000103'), 'not_sent', 'a clear refusal closes as not sent');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000104',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a sender claims, then stalls');

update smarter_dog_private.staff_reply_attempts set created_at = clock_timestamp() - interval '2 minutes' where request_id='30200000-0000-4000-8000-000000000104';

select ok(not public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000104')), 'a sender paused for over a minute is refused');

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000104'), 'not_sent', 'and nothing was sent');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000105',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a sender claims, then gives up');

select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000105'), 'not_attempted');

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000105'), 'not_sent', 'giving up before permission closes it');

select is((public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), 'not_attempted'))->>'state', 'ignored', 'after permission a sender cannot say it never tried');


-- ── Receipts and confirming a match

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select is((public.confirm_staff_reply_match('30200000-0000-4000-8000-000000000999'))->>'state', 'not_found', 'an unknown attempt');

reset role;

select set_config('t.a101', (select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101')::text, true);

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select is((public.confirm_staff_reply_match(current_setting('t.a101')::uuid))->>'state', 'no_match', 'staff cannot confirm without a match');

reset role;

select is(public.record_staff_reply_receipt('sms','SM-other','delivered', current_setting('t.a101')), 'ignored', 'a receipt from another channel does not match');

select is(public.record_staff_reply_receipt('whatsapp','wamid.x','delivered', 'not-ours'), 'ignored', 'a reference that is not ours is ignored without an error');

select is(public.record_staff_reply_receipt('whatsapp','wamid.101','sent', current_setting('t.a101')), 'matched', 'our own reference matches');

select is((select closed_at::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), null, 'a match alone does not release the hold');

select is(public.record_staff_reply_receipt('whatsapp','wamid.999','sent', current_setting('t.a101')), 'conflict', 'a second provider ID is a conflict');

select pg_temp.act_as('30200000-0000-4000-8000-000000000091');

select is((public.accept_staff_reply_risk(current_setting('t.a101')::uuid, 'Tired of waiting'))->>'state', 'match_available', 'the owner exit is refused when there is a match');

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select is((public.confirm_staff_reply_match(current_setting('t.a101')::uuid))->>'state', 'closed', 'any staff member can confirm a match');

reset role;

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101'), 'sent', 'closed as sent');

select is((select actor_name from smarter_dog_private.staff_reply_events where attempt_id=(select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000101') and kind='match_confirmed'), 'Sam Staff', 'with their name');

select is((public.claim_staff_reply('sms','typed','Hello','30200000-0000-4000-8000-000000000106',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000032','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a text is claimed');

select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000106'));

select is(public.record_staff_reply_receipt('sms','SM106','delivered'), 'kept', 'a receipt that beats the answer is kept');

select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000106'), 'accepted', 'SM106');

select is((select delivery_state::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000106'), 'delivered', 'and used once the answer arrives');

select is((select count(*) from smarter_dog_private.staff_reply_early_receipts), 0::bigint, 'then removed');

select is(public.record_staff_reply_receipt('sms','SM-reminder','delivered'), 'ignored', 'ordinary receipts are not copied when nothing is waiting');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000107',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a reply whose receipt and answer disagree');

select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000107')); select public.record_staff_reply_receipt('whatsapp','wamid.107','sent', (select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000107')::text); select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000107'), 'refused');

select is((select closed_at::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000107'), null, 'a disagreement keeps the hold');

select smarter_dog_private.staff_reply_close((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000107'), 'sent');


-- ── Stop

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select is((public.stop_staff_reply('30200000-0000-4000-8000-000000000108','app','30200000-0000-4000-8000-000000000002'))->>'state', 'stopped', 'a request still on its way can be stopped');

select is((public.send_staff_app_reply('30200000-0000-4000-8000-000000000108', public.get_staff_reply_token('30200000-0000-4000-8000-000000000002'), '30200000-0000-4000-8000-000000000002', 'Hello'))->>'state', 'handled', 'and is refused when it arrives');

reset role;

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000109',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a claimed reply');

select pg_temp.act_as('30200000-0000-4000-8000-000000000094');

select is((public.stop_staff_reply('30200000-0000-4000-8000-000000000109','whatsapp','30200000-0000-4000-8000-000000000002'))->>'state', 'stopped', 'another staff member can stop it before permission');

reset role;

select ok(not public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000109')), 'the sender is then refused');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000110',null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a reply that gets permission first');

select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110'));

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select is((public.stop_staff_reply('30200000-0000-4000-8000-000000000110','whatsapp','30200000-0000-4000-8000-000000000002'))->>'state', 'too_late', 'cannot be stopped');

reset role;

select is((select closed_at::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110'), null, 'and stays held');


-- ── Owner exit

select set_config('t.a110', (select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110')::text, true);

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select throws_ok($$select public.accept_staff_reply_risk(current_setting('t.a110')::uuid, 'x')$$, '42501', 'owner_only', 'staff cannot accept the risk');

select pg_temp.act_as('30200000-0000-4000-8000-000000000093');

select throws_ok($$select public.accept_staff_reply_risk(current_setting('t.a110')::uuid, 'x')$$, '42501', 'owner_only', 'nor can a customer');

select throws_ok('select public.list_staff_reply_holds()', '42501', 'not_staff', 'a customer cannot list holds');

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select set_config('t.promote','allowed',true);

do $$ begin update public.staff_profiles set role='owner' where user_id='30200000-0000-4000-8000-000000000092'; exception when others then null; end $$;

select ok(not public.is_owner(), 'staff cannot make themselves the owner');

reset role;

select is((select role from public.staff_profiles where user_id='30200000-0000-4000-8000-000000000092'), 'staff', 'their stored role is unchanged');

select set_config('role','authenticated',true), set_config('request.jwt.claims', '{"sub":"30200000-0000-4000-8000-000000000091","role":"authenticated","client_id":"chatgpt"}', true);

select throws_ok($$select public.accept_staff_reply_risk(current_setting('t.a110')::uuid, 'x')$$, '42501', 'owner_only', 'an assistant signed in as the owner cannot either');

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select is((public.add_staff_reply_note(current_setting('t.a110')::uuid, 'Rang them, no answer', true))->>'state', 'noted', 'staff can ask the owner to look');

select public.add_staff_reply_note(current_setting('t.a110')::uuid, 'Rang again', true);

select is(jsonb_array_length(public.list_staff_reply_holds()), 1, 'staff can list what is held');

select is(public.list_staff_reply_holds()->0->>'body', 'Hello', 'with the unsent words while it is open');

select pg_temp.act_as('30200000-0000-4000-8000-000000000091');

select is((public.accept_staff_reply_risk(current_setting('t.a110')::uuid, 'x'))->>'state', 'too_soon', 'the owner waits ten minutes');

select throws_ok($$select public.accept_staff_reply_risk(current_setting('t.a110')::uuid, '  ')$$, '22023', 'reason_length', 'and gives a reason');

reset role;

select is((select count(*) from public.salon_todos where human_id='30200000-0000-4000-8000-000000000002' and text like 'Reply check:%'), 1::bigint, 'asking twice makes one to-do');

update smarter_dog_private.staff_reply_attempts set permitted_at = clock_timestamp() - interval '11 minutes' where id = current_setting('t.a110')::uuid;

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000002','30200000-0000-4000-8000-000000000022','30200000-0000-4000-8000-000000000092',null))->>'state', 'held', 'time alone never releases a hold');

select pg_temp.act_as('30200000-0000-4000-8000-000000000091');

select is((public.accept_staff_reply_risk(current_setting('t.a110')::uuid, 'Customer confirmed by phone'))->>'state', 'closed', 'after ten minutes the owner can accept the risk');

reset role;

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110'), 'risk_accepted', 'recorded as accepted risk');

select is((select provider_state::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110'), 'unknown', 'the outcome stays unknown');

select is((select concat_ws('|', actor_name, actor_user_id, note, facts->>'sender') from smarter_dog_private.staff_reply_events where attempt_id=(select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110') and kind='risk_accepted'), 'Olly Owner|30200000-0000-4000-8000-000000000091|Customer confirmed by phone|permitted', 'with the owner, reason and the sender state');

select is(public.record_staff_reply_receipt('whatsapp','wamid.110','delivered', (select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110')::text), 'late', 'later evidence is added');

select public.record_staff_reply_receipt('whatsapp','wamid.110','delivered', (select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110')::text);

select is((select provider_state::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000110'), 'unknown', 'without rewriting the outcome');

select is((select count(*) from public.salon_todos where human_id='30200000-0000-4000-8000-000000000002' and text like 'Reply check: new evidence%'), 1::bigint, 'and staff are told once');


-- ── Seen the latest messages

select set_config('t.tok', smarter_dog_private.staff_reply_activity(null, smarter_dog_private.staff_reply_threads(null,'30200000-0000-4000-8000-000000000011')), true);

insert into public.whatsapp_messages (conversation_id, direction, role, content, status, sent_at) values ('30200000-0000-4000-8000-000000000012','inbound','user','Actually, can we cancel?','delivered', now() - interval '1 hour');

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),current_setting('t.tok'),null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000092',null))->>'state', 'changed', 'a customer message on another channel, stored late, stops the reply');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000111',smarter_dog_private.staff_reply_activity(null, smarter_dog_private.staff_reply_threads(null,'30200000-0000-4000-8000-000000000011')),null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a fresh screen can reply');

select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000111'), 'not_attempted'); select set_config('t.tok', smarter_dog_private.staff_reply_activity(null, smarter_dog_private.staff_reply_threads(null,'30200000-0000-4000-8000-000000000011')), true);

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000112',current_setting('t.tok'),null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'one device replies');

select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000112')); select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000112'), 'accepted', 'wamid.112');

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),current_setting('t.tok'),null,'30200000-0000-4000-8000-000000000011','30200000-0000-4000-8000-000000000094',null))->>'state', 'changed', 'a second device that has not seen it is told to reload');


-- ── In-app

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

create temp table app_one as select public.send_staff_app_reply('30200000-0000-4000-8000-000000000120', public.get_staff_reply_token('30200000-0000-4000-8000-000000000003'), '30200000-0000-4000-8000-000000000003', 'See you at ten') as r;

select is((select r->>'state' from app_one), 'stored', 'an in-app reply is stored');

select is((public.send_staff_app_reply('30200000-0000-4000-8000-000000000120', 'old', '30200000-0000-4000-8000-000000000003', 'See you at ten'))->>'state', 'handled', 'a repeat returns the earlier result');

reset role;

select is((select count(*) from public.app_messages m join public.app_conversations c on c.id=m.conversation_id where c.human_id='30200000-0000-4000-8000-000000000003' and m.body='See you at ten' and m.sender='staff'), 1::bigint, 'and only one message exists');

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000120'), 'sent', 'stored means closed');

select is((select provider_id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000120'), (select id::text from public.app_messages where body='See you at ten'), 'the record points at the stored row');

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000121',null,'30200000-0000-4000-8000-000000000003','30200000-0000-4000-8000-000000000023','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a held customer');

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select throws_ok($$select * from public.send_app_message('Old app', '30200000-0000-4000-8000-000000000003')$$, 'P0001', 'staff_reply_held', 'the older command obeys the hold');

select pg_temp.act_as('30200000-0000-4000-8000-000000000093');

select lives_ok($$select * from public.send_app_message('From the customer')$$, 'the customer is never held');

select throws_ok($$select public.send_staff_app_reply(gen_random_uuid(), 'x', '30200000-0000-4000-8000-000000000003', 'Hi')$$, '42501', 'not_staff', 'a customer cannot use the staff command');

reset role;

select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000121'), 'not_attempted');

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select lives_ok($$select * from public.send_app_message('Old app', '30200000-0000-4000-8000-000000000003')$$, 'the older command works when nothing is held');

reset role;

update smarter_dog_private.staff_reply_hold_settings set enabled_at = now() - interval '8 days';

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select throws_ok($$select * from public.send_app_message('Old app', '30200000-0000-4000-8000-000000000003')$$, 'P0001', 'staff_reply_upgrade_required', 'after seven days it is refused');

reset role;

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000003','30200000-0000-4000-8000-000000000023','30200000-0000-4000-8000-000000000092',null))->>'state', 'upgrade_required', 'so is an older website version');

select is((public.claim_staff_reply('whatsapp','draft','Hello','30200000-0000-4000-8000-000000000122',null,'30200000-0000-4000-8000-000000000003','30200000-0000-4000-8000-000000000023',null,null))->>'state', 'claimed', 'an automatic draft is not caught by the cut-off');

select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000122'), 'not_attempted');

update smarter_dog_private.staff_reply_hold_settings set enabled_at = now() - interval '1 day';


-- ── Unlinked numbers, merging and deleting

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000130',null,null,'30200000-0000-4000-8000-000000000013','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'a number with no customer can be replied to');

select is((select human_id::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'), null, 'and is held by its thread');

select is((public.claim_staff_reply('sms','typed','Hello',gen_random_uuid(),null,null,'30200000-0000-4000-8000-000000000014','30200000-0000-4000-8000-000000000092',null))->>'state', 'held', 'its SMS thread is held as well');

select public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'));

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000004',null,'30200000-0000-4000-8000-000000000092',null))->>'state', 'held', 'so is a customer with that number');

update public.whatsapp_conversations set human_id='30200000-0000-4000-8000-000000000004' where id='30200000-0000-4000-8000-000000000013';

select is((select human_id::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'), '30200000-0000-4000-8000-000000000004', 'linking the number moves the hold to the customer');

select pg_temp.act_as('30200000-0000-4000-8000-000000000092');

select public.add_staff_reply_note((public.list_staff_reply_holds('30200000-0000-4000-8000-000000000004')->0->>'attempt_id')::uuid, 'Private note');

select public.merge_humans('30200000-0000-4000-8000-000000000005','30200000-0000-4000-8000-000000000004');

reset role;

select is((select human_id::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'), '30200000-0000-4000-8000-000000000005', 'merging keeps the hold on the kept customer');

select is((select closed_at::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'), null, 'and keeps it open');

select is((public.claim_staff_reply('whatsapp','typed','Hello',gen_random_uuid(),null,'30200000-0000-4000-8000-000000000005',null,'30200000-0000-4000-8000-000000000092',null))->>'state', 'held', 'the kept customer is held');

select set_config('t.a130', (select id from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130')::text, true);

delete from public.humans where id='30200000-0000-4000-8000-000000000005';

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'), 'customer_deleted', 'deleting the customer ends the hold');

select is((select provider_state::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'), 'unknown', 'with the outcome unknown');

select is((select concat_ws('|', human_id, conversation_id, draft_id, provider_id, body) from smarter_dog_private.staff_reply_attempts where id=current_setting('t.a130')::uuid), '', 'and every customer detail goes at once');

select is((select count(*) from smarter_dog_private.staff_reply_events where attempt_id=current_setting('t.a130')::uuid and note is not null), 0::bigint, 'notes included');

select is(public.record_staff_reply_receipt('whatsapp','wamid.130','delivered', current_setting('t.a130')), 'late', 'a later receipt is noted');

select is((select provider_id::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000130'), null, 'without storing the provider ID again');

select is((select count(*) from smarter_dog_private.staff_reply_attempts where human_id='30200000-0000-4000-8000-000000000001' or human_id='30200000-0000-4000-8000-000000000002') > 0, true, 'other customers keep their records');


-- ── Clean-up

select is((public.claim_staff_reply('whatsapp','typed','Hello','30200000-0000-4000-8000-000000000140',null,'30200000-0000-4000-8000-000000000003','30200000-0000-4000-8000-000000000023','30200000-0000-4000-8000-000000000092',null))->>'state', 'claimed', 'an open hold');

update smarter_dog_private.staff_reply_attempts set created_at = created_at - interval '200 days' where request_id='30200000-0000-4000-8000-000000000140';
update smarter_dog_private.staff_reply_attempts set closed_at = clock_timestamp() - interval '91 days' where request_id='30200000-0000-4000-8000-000000000101';
update smarter_dog_private.staff_reply_attempts set closed_at = clock_timestamp() - interval '89 days' where request_id='30200000-0000-4000-8000-000000000102';

select is(smarter_dog_private.purge_staff_reply_history(), 1, 'only history past 90 days is removed');

select is((select closed_at::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000140'), null, 'an open hold never expires');

select is((select closed_as::text from smarter_dog_private.staff_reply_attempts where request_id='30200000-0000-4000-8000-000000000102'), 'sent', '89 days is kept');

select is((select count(*) from cron.job where jobname='purge-staff-reply-history'), 1::bigint, 'the clean-up is scheduled once');

select * from finish();
rollback;
