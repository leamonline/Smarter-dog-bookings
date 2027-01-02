-- Read-only MCP enforcement (Smarter-dog-bookings #1644 / #1663).
--
-- Disables all OAuth/MCP write grants and two-step booking confirmation RPCs
-- at the database boundary so OAuth clients remain strictly read-only even if
-- a caller holds a legacy pre-existing 'write' grant row or invokes the RPCs
-- directly.
--
-- Changes (append-only, idempotent, preserving all existing signatures,
-- return types and grants so generated TypeScript types need no churn):
--   1. Replace public.mcp_guard_api_request() to remove
--      '/rpc/mcp_prepare_booking_action' and '/rpc/mcp_confirm_booking_action'
--      from the OAuth allowlist. Non-OAuth requests remain unaffected.
--   2. Replace public.mcp_record_customer_consent() to reject any
--      p_permission_level distinct from 'read' (including NULL, '' and 'write')
--      with 42501 / oauth_write_disabled while keeping direct-session-only,
--      non-staff, client_id, TTL, link and approval checks intact.
--   3. Replace public.mcp_prepare_booking_action() and
--      public.mcp_confirm_booking_action() to fail closed unconditionally with
--      42501 / oauth_write_disabled, even for legacy 'write' grants.
--   4. Downgrade any existing 'write' rows in
--      smarter_dog_private.mcp_customer_grants to 'read' (setting updated_at
--      only if that column exists) and expire any unconsumed rows in
--      smarter_dog_private.mcp_pending_confirmations.
--   5. Notify PostgREST to reload the schema cache.

-- 1. Remove booking write RPCs from the Data API OAuth allowlist.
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

  if v_path = '/customer_bookings'
     and coalesce(current_setting('request.method', true), '') in ('GET', 'HEAD') then
    return;
  end if;

  raise exception 'oauth_endpoint_denied'
    using errcode = '42501', detail = 'oauth_endpoint_denied';
end;
$$;

revoke all on function public.mcp_guard_api_request() from public;
grant execute on function public.mcp_guard_api_request()
  to anon, authenticated, service_role;

-- 2. Restrict consent recording strictly to 'read' grants.
create or replace function public.mcp_record_customer_consent(
  p_client_id text,
  p_permission_level text default 'read',
  p_ttl_seconds integer default 86400
)
returns table (
  grant_id uuid,
  permission_level text,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_client text := nullif(btrim(coalesce(p_client_id, '')), '');
  v_human_id uuid;
  v_approved_at timestamptz;
  v_expires_at timestamptz;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if smarter_dog_private.jwt_oauth_client_id() is not null then
    raise exception 'oauth_cannot_record_consent'
      using errcode = '42501', detail = 'oauth_cannot_record_consent';
  end if;

  if exists (select 1 from public.staff_profiles where user_id = v_uid) then
    raise exception 'staff_oauth_forbidden'
      using errcode = '42501', detail = 'staff_oauth_forbidden';
  end if;

  if v_client is null or length(v_client) > 256 then
    raise exception 'invalid_client_id' using errcode = '22023';
  end if;

  if p_permission_level is distinct from 'read' then
    raise exception 'oauth_write_disabled'
      using errcode = '42501', detail = 'oauth_write_disabled';
  end if;

  if p_ttl_seconds is null or p_ttl_seconds < 60 or p_ttl_seconds > 604800 then
    raise exception 'invalid_ttl_seconds' using errcode = '22023';
  end if;

  select h.id, h.approved_at
    into v_human_id, v_approved_at
    from public.humans h
   where h.customer_user_id = v_uid
   limit 1;

  if v_human_id is null then
    raise exception 'customer_not_linked'
      using errcode = 'P0001', detail = 'customer_not_linked';
  end if;

  if v_approved_at is null then
    raise exception 'customer_not_approved'
      using errcode = 'P0001', detail = 'customer_not_approved';
  end if;

  v_expires_at := now() + make_interval(secs => p_ttl_seconds);

  return query
  insert into smarter_dog_private.mcp_customer_grants as g (
    user_id,
    human_id,
    client_id,
    permission_level,
    granted_at,
    expires_at,
    revoked_at
  ) values (
    v_uid,
    v_human_id,
    v_client,
    'read',
    now(),
    v_expires_at,
    null
  )
  on conflict (user_id, client_id) do update
    set human_id = excluded.human_id,
        permission_level = 'read',
        granted_at = now(),
        expires_at = excluded.expires_at,
        revoked_at = null
  returning g.id, g.permission_level, g.expires_at;
end;
$$;

revoke all on function public.mcp_record_customer_consent(text, text, integer)
  from public, anon, authenticated;
grant execute on function public.mcp_record_customer_consent(text, text, integer)
  to authenticated;

-- 3. Fail closed unconditionally on booking prepare/confirm RPCs.
create or replace function public.mcp_prepare_booking_action(
  p_action text,
  p_idempotency_key text,
  p_payload_hash text,
  p_summary jsonb,
  p_request_payload jsonb
)
returns table (
  confirmation_id uuid,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  raise exception 'oauth_write_disabled'
    using errcode = '42501', detail = 'oauth_write_disabled';
end;
$$;

revoke all on function public.mcp_prepare_booking_action(text, text, text, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.mcp_prepare_booking_action(text, text, text, jsonb, jsonb)
  to authenticated;

create or replace function public.mcp_confirm_booking_action(
  p_confirmation_id uuid,
  p_expected_payload_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  raise exception 'oauth_write_disabled'
    using errcode = '42501', detail = 'oauth_write_disabled';
end;
$$;

revoke all on function public.mcp_confirm_booking_action(uuid, text)
  from public, anon, authenticated;
grant execute on function public.mcp_confirm_booking_action(uuid, text)
  to authenticated;

-- 4. Downgrade any legacy 'write' grants and expire unconsumed confirmations.
do $$
begin
  if exists (
    select 1
      from information_schema.columns
     where table_schema = 'smarter_dog_private'
       and table_name = 'mcp_customer_grants'
       and column_name = 'updated_at'
  ) then
    execute $q$
      update smarter_dog_private.mcp_customer_grants
         set permission_level = 'read',
             updated_at = now()
       where permission_level = 'write'
    $q$;
  else
    update smarter_dog_private.mcp_customer_grants
       set permission_level = 'read'
     where permission_level = 'write';
  end if;
end
$$;

update smarter_dog_private.mcp_pending_confirmations
   set expires_at = least(expires_at, now())
 where consumed_at is null
   and expires_at > now();

-- 5. Reload PostgREST schema cache.
notify pgrst, 'reload schema';
