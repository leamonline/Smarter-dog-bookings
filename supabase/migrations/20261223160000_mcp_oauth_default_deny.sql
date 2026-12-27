-- ADR 019 (#1588): make OAuth client isolation deny by default.
--
-- 20261222180000 confined OAuth tokens (client_id present) by listing what to
-- block. Anything not listed stayed reachable, including:
--   * owner checks that read staff_profiles directly (is_owner, get_my_role)
--   * SECURITY DEFINER RPCs granted to authenticated, which bypass RLS
--   * tables, and storage.objects, with no mcp_ restrictive policy
-- This migration closes all three. Ordinary website, iPhone, staff, anon and
-- service-role requests carry no client_id and are unaffected.
--
-- Append-only: 20261222180000 is already recorded on staging. Idempotent.
--
-- Rollback for the request guard, if it ever misbehaves:
--   alter role authenticator reset pgrst.db_pre_request;
--   notify pgrst, 'reload config';

-- 1. Owner and role helpers: an OAuth token never carries staff authority.
create or replace function public.is_owner()
returns boolean
language sql
security definer
set search_path = public
as $$
  select
    coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = ''
    and exists (
      select 1
        from staff_profiles
       where user_id = auth.uid()
         and role = 'owner'
    );
$$;

create or replace function public.get_my_role()
returns text
language sql
security definer
set search_path = public
as $$
  select role
    from staff_profiles
   where user_id = auth.uid()
     and coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = ''
   limit 1;
$$;

create or replace function smarter_dog_private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = ''
    and exists (
      select 1 from public.staff_profiles
       where user_id = (select auth.uid()) and role = 'owner'
    );
$$;

-- 2. Every RLS table a signed-in user can reach is closed to OAuth tokens,
-- except the three that already require an active grant. Read from the
-- catalogue so no table is missed; pgTAP 297 fails if a later one is.
do $$
declare
  v_table record;
begin
  for v_table in
    select n.nspname, c.relname
      from pg_catalog.pg_class c
      join pg_catalog.pg_namespace n on n.oid = c.relnamespace
     where c.relkind in ('r', 'p')
       and c.relrowsecurity
       and (n.nspname = 'public' or (n.nspname = 'storage' and c.relname = 'objects'))
       and exists (
         select 1 from pg_catalog.pg_policy p
          where p.polrelid = c.oid
            and p.polpermissive
            and (0 = any (p.polroles) or 'authenticated'::regrole = any (p.polroles))
       )
       and not exists (
         select 1 from pg_catalog.pg_policy p
          where p.polrelid = c.oid
            and not p.polpermissive
            and p.polname in ('mcp_oauth_block_unrelated', 'mcp_oauth_require_grant_select')
       )
     order by 1, 2
  loop
    execute format(
      'create policy mcp_oauth_block_unrelated on %I.%I as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> ''client_id'', ''''), '''') = '''') with check (coalesce(nullif(auth.jwt() ->> ''client_id'', ''''), '''') = '''')',
      v_table.nspname, v_table.relname
    );
  end loop;
end
$$;

-- 3. Data API allowlist. RLS cannot confine SECURITY DEFINER RPCs, so refuse
-- every OAuth request whose path is not one the MCP server needs. This also
-- closes the GraphQL endpoint (/rpc/graphql) and is_staff(), which Edge
-- Functions call under the caller's own token.
create or replace function public.mcp_guard_api_request()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_path text;
begin
  if coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = '' then
    return;
  end if;

  v_path := coalesce(current_setting('request.path', true), '');

  if v_path in (
    '/rpc/mcp_get_customer_context',
    '/rpc/mcp_prepare_booking_action',
    '/rpc/mcp_confirm_booking_action',
    '/rpc/mcp_revoke_customer_grant',
    '/rpc/mcp_oauth_grant_active',
    '/rpc/get_open_days',
    '/rpc/get_slot_occupancy',
    '/rpc/get_blocked_seats',
    '/rpc/get_immediate_slots',
    '/rpc/get_public_open_days',
    '/rpc/get_public_salon_facts'
  ) then
    return;
  end if;

  if v_path in ('/humans', '/dogs', '/bookings')
     and coalesce(current_setting('request.method', true), '') in ('GET', 'HEAD') then
    return;
  end if;

  raise exception 'oauth_endpoint_denied'
    using errcode = '42501', detail = 'oauth_endpoint_denied';
end;
$$;

-- PostgREST runs this as the request's own role, so each API role needs it.
revoke all on function public.mcp_guard_api_request() from public;
grant execute on function public.mcp_guard_api_request()
  to anon, authenticated, service_role;

-- Only one pre-request function can be registered. Stop rather than silently
-- replace one that was set outside this repository.
do $$
declare
  v_existing text;
begin
  select split_part(setting, '=', 2)
    into v_existing
    from pg_catalog.pg_db_role_setting s
    join pg_catalog.pg_roles r on r.oid = s.setrole
    cross join lateral unnest(s.setconfig) as setting
   where r.rolname = 'authenticator'
     and setting like 'pgrst.db_pre_request=%'
   limit 1;

  if coalesce(v_existing, '') not in ('', 'public.mcp_guard_api_request') then
    raise exception 'authenticator already has a pre-request function: %', v_existing;
  end if;

  alter role authenticator set pgrst.db_pre_request = 'public.mcp_guard_api_request';
end
$$;

notify pgrst, 'reload config';
notify pgrst, 'reload schema';
