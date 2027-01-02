-- ADR 019 (#1588): OAuth client tokens are denied by default.
begin;
create extension if not exists pgtap with schema extensions;
select plan(26);

set local session_replication_role = replica;
insert into auth.users (id) values
  ('15970000-0000-4000-8000-000000000001'),
  ('15970000-0000-4000-8000-000000000003');
insert into public.staff_profiles (user_id, role, display_name) values
  ('15970000-0000-4000-8000-000000000003', 'owner', 'Synthetic Owner');
insert into public.humans (id, name, surname, address, customer_user_id, source, approved_at) values
  ('15970000-0000-4000-8000-000000000011', 'Alice', 'Synthetic', '1 Test Lane',
   '15970000-0000-4000-8000-000000000001', 'existing', now());
set local session_replication_role = origin;

create temp table intake_before as
  select customer_intake_enabled from public.booking_policy_settings where singleton;
grant select on intake_before to authenticated;

-- ── Structure: nothing reachable is left uncovered ───────────────────
select is_empty(
  $$ select n.nspname || '.' || c.relname
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where c.relkind in ('r', 'p')
        and (n.nspname = 'public' or (n.nspname = 'storage' and c.relname = 'objects'))
        and exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polpermissive
                     and (0 = any (p.polroles) or 'authenticated'::regrole = any (p.polroles)))
        and not exists (select 1 from pg_policy p where p.polrelid = c.oid and not p.polpermissive
                         and p.polname in ('mcp_oauth_block_unrelated', 'mcp_oauth_require_grant_select')) $$,
  'every table a signed-in user can reach has an OAuth restrictive policy'
);
select is(
  (select count(*) from pg_db_role_setting s join pg_roles r on r.oid = s.setrole,
          unnest(s.setconfig) c
    where r.rolname = 'authenticator'
      and c = 'pgrst.db_pre_request=public.mcp_guard_api_request'),
  1::bigint, 'the Data API runs the OAuth guard before every request'
);

-- ── Owner: direct session keeps authority, OAuth token has none ──────
set local role authenticated;
set local request.jwt.claims = '{"sub":"15970000-0000-4000-8000-000000000003","role":"authenticated"}';
select ok(public.is_owner(), 'direct owner session is still an owner');
select is((select count(*) from public.staff_profiles where user_id = '15970000-0000-4000-8000-000000000003'),
  1::bigint, 'direct owner session still reads staff_profiles');
select lives_ok(
  $$ select public.set_customer_booking_intake_enabled((select customer_intake_enabled from intake_before), 'pgTAP') $$,
  'direct owner session can still change booking intake');

set local request.jwt.claims = '{"sub":"15970000-0000-4000-8000-000000000003","role":"authenticated","client_id":"chatgpt"}';
select ok(not public.is_owner(), 'owner OAuth token is not an owner');
select throws_ok(
  $$ select public.set_customer_booking_intake_enabled(not (select customer_intake_enabled from intake_before), 'pgTAP') $$,
  '42501', 'Owner only', 'owner OAuth token cannot switch booking intake');
select is((select count(*) from public.staff_profiles), 0::bigint, 'owner OAuth token reads no staff_profiles');
reset role;
select is(
  (select customer_intake_enabled from public.booking_policy_settings where singleton),
  (select customer_intake_enabled from intake_before), 'booking intake row is unchanged');

-- ── Request guard ────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims = '{"sub":"15970000-0000-4000-8000-000000000001","role":"authenticated"}';
set local request.method = 'POST';
set local request.path = '/rpc/list_customer_trusted_humans';
select lives_ok('select public.mcp_guard_api_request()', 'website session passes on any path');

set local request.jwt.claims = '{"sub":"15970000-0000-4000-8000-000000000001","role":"authenticated","client_id":"chatgpt"}';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: trusted contacts RPC denied');
set local request.path = '/rpc/request_customer_credit_refund';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: credit refund RPC denied');
set local request.path = '/rpc/graphql';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: GraphQL denied');
set local request.path = '/rpc/is_staff';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: is_staff denied');
set local request.path = '/rpc/mcp_record_customer_consent';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: consent recording denied');
set local request.path = '/rpc/mcp_get_customer_context/';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: near-miss path denied');
set local request.path = '';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: missing path denied');
set local request.path = '/bookings';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: POST to bookings denied');
set local request.method = 'GET';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: GET on the bookings table denied');
set local request.path = '/customer_bookings';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth: GET customer_bookings allowed');
set local request.path = '/notification_log';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: unlisted table denied');
set local request.method = 'POST';
set local request.path = '/rpc/mcp_confirm_booking_action';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: confirm RPC denied');
set local request.path = '/rpc/mcp_prepare_booking_action';
select throws_ok('select public.mcp_guard_api_request()', '42501', 'oauth_endpoint_denied', 'OAuth: prepare RPC denied');
set local request.path = '/rpc/get_slot_occupancy';
select lives_ok('select public.mcp_guard_api_request()', 'OAuth: capacity read allowed');

reset role;
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
set local request.path = '/rpc/get_public_open_days';
select lives_ok('select public.mcp_guard_api_request()', 'anonymous requests pass');
reset role;
set local role service_role;
set local request.jwt.claims = '{"role":"service_role"}';
set local request.path = '/device_tokens';
select lives_ok('select public.mcp_guard_api_request()', 'service-role requests pass');
reset role;

select * from finish();
rollback;
