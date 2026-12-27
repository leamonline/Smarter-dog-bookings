-- ADR 019 (#1588): OAuth 2.1 client_id isolation and two-step MCP booking
-- confirmation ledger.
--
-- Supabase OAuth 2.1 access tokens carry role = 'authenticated',
-- aud = 'authenticated' and a client_id claim. OIDC scopes do not restrict
-- PostgreSQL table or RPC access. This migration confines any JWT bearing a
-- non-empty client_id claim strictly to:
--   * public.is_staff() -> false (staff accounts can never act as staff over OAuth)
--   * RESTRICTIVE RLS policies denying unrelated customer-reachable tables and
--     gating humans/dogs/bookings reads on an active non-revoked MCP grant
--   * BEFORE INSERT/UPDATE/DELETE write-guard triggers blocking direct writes
--     outside public.mcp_confirm_booking_action()
--   * public.mcp_* RPCs for consent recording (direct website session only),
--     revocation, customer context, pending confirmation preparation, and
--     atomic two-step confirmation delegating to existing authoritative RPCs.
--
-- Ordinary website and iPhone sessions (client_id absent) are unaffected.

create schema if not exists smarter_dog_private;

-- 1. Hard staff lock for OAuth tokens. Preserve existing grants on is_staff().
create or replace function public.is_staff()
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select
    coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') = ''
    and exists (
      select 1
      from public.staff_profiles
      where user_id = (select auth.uid())
    );
$$;

-- 2. Private MCP grant and pending-confirmation tables.
create table if not exists smarter_dog_private.mcp_customer_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  human_id uuid not null references public.humans(id) on delete cascade,
  client_id text not null,
  permission_level text not null check (permission_level in ('read', 'write')),
  granted_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz null,
  constraint mcp_customer_grants_user_client_key unique (user_id, client_id)
);

alter table smarter_dog_private.mcp_customer_grants enable row level security;
revoke all on table smarter_dog_private.mcp_customer_grants
  from public, anon, authenticated, service_role;

create table if not exists smarter_dog_private.mcp_pending_confirmations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  human_id uuid not null references public.humans(id) on delete cascade,
  client_id text not null,
  grant_id uuid not null references smarter_dog_private.mcp_customer_grants(id) on delete cascade,
  action text not null check (action in ('create', 'reschedule', 'cancel')),
  idempotency_key text not null,
  payload_hash text not null,
  summary jsonb not null,
  request_payload jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  consumed_at timestamptz null,
  result_receipt jsonb null,
  constraint mcp_pending_confirmations_user_client_idem_key unique (user_id, client_id, idempotency_key)
);

alter table smarter_dog_private.mcp_pending_confirmations enable row level security;
revoke all on table smarter_dog_private.mcp_pending_confirmations
  from public, anon, authenticated, service_role;

-- 3. Private helpers (not directly callable by clients).
create or replace function smarter_dog_private.jwt_oauth_client_id()
returns text
language sql
stable
set search_path = ''
as $$
  select nullif(btrim(coalesce(auth.jwt() ->> 'client_id', '')), '');
$$;

revoke all on function smarter_dog_private.jwt_oauth_client_id()
  from public, anon, authenticated, service_role;

create or replace function smarter_dog_private.has_active_mcp_grant(
  p_min_level text default 'read'
)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
      from smarter_dog_private.mcp_customer_grants g
      join public.humans h on h.id = g.human_id
     where g.user_id = (select auth.uid())
       and g.client_id = smarter_dog_private.jwt_oauth_client_id()
       and g.revoked_at is null
       and g.expires_at > now()
       and h.customer_user_id = (select auth.uid())
       and h.approved_at is not null
       and (p_min_level = 'read' or g.permission_level = 'write')
       and not exists (
         select 1
           from public.staff_profiles sp
          where sp.user_id = (select auth.uid())
       )
  );
$$;

revoke all on function smarter_dog_private.has_active_mcp_grant(text)
  from public, anon, authenticated, service_role;

-- Minimal RLS-callable wrapper returning boolean only for the calling JWT.
create or replace function public.mcp_oauth_grant_active(
  p_min_level text default 'read'
)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select
    (select auth.uid()) is not null
    and smarter_dog_private.jwt_oauth_client_id() is not null
    and p_min_level in ('read', 'write')
    and smarter_dog_private.has_active_mcp_grant(p_min_level);
$$;

revoke all on function public.mcp_oauth_grant_active(text) from public, anon, authenticated;
grant execute on function public.mcp_oauth_grant_active(text) to authenticated;

-- 4. RESTRICTIVE RLS policies isolating OAuth tokens from unrelated tables and
-- requiring an active grant for humans, dogs and bookings reads.
do $$
declare
  v_table text;
  v_blocked_tables text[] := array[
    'salon_config',
    'human_trusted_contacts',
    'customer_trusted_contacts',
    'app_conversations',
    'app_messages',
    'waitlist_entries',
    'calendar_feed_tokens',
    'device_tokens',
    'groom_photos',
    'booking_visits',
    'booking_change_requests',
    'booking_policy_incidents',
    'deposit_payments'
  ];
  v_granted_read_tables text[] := array[
    'humans',
    'dogs',
    'bookings'
  ];
begin
  foreach v_table in array v_blocked_tables loop
    execute format(
      'drop policy if exists mcp_oauth_block_unrelated on public.%I',
      v_table
    );
    execute format(
      'create policy mcp_oauth_block_unrelated on public.%I as restrictive for all to authenticated using (coalesce(nullif(auth.jwt() ->> ''client_id'', ''''), '''') = '''') with check (coalesce(nullif(auth.jwt() ->> ''client_id'', ''''), '''') = '''')',
      v_table
    );
  end loop;

  foreach v_table in array v_granted_read_tables loop
    execute format(
      'drop policy if exists mcp_oauth_require_grant_select on public.%I',
      v_table
    );
    execute format(
      'create policy mcp_oauth_require_grant_select on public.%I as restrictive for select to authenticated using (coalesce(nullif(auth.jwt() ->> ''client_id'', ''''), '''') = '''' or public.mcp_oauth_grant_active(''read''))',
      v_table
    );
  end loop;
end
$$;

-- 5. Direct-write guard trigger blocking OAuth writes outside confirmed MCP execution.
create or replace function smarter_dog_private.guard_oauth_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(nullif(auth.jwt() ->> 'client_id', ''), '') <> ''
     and current_setting('app.mcp_confirmed_action', true) is distinct from 'true' then
    raise exception 'oauth_direct_write_denied'
      using errcode = '42501', detail = 'oauth_direct_write_denied';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function smarter_dog_private.guard_oauth_write()
  from public, anon, authenticated, service_role;

do $$
declare
  v_table text;
  v_guarded_tables text[] := array[
    'bookings',
    'dogs',
    'humans',
    'customer_trusted_contacts',
    'calendar_feed_tokens',
    'app_messages',
    'app_conversations',
    'waitlist_entries',
    'device_tokens'
  ];
begin
  foreach v_table in array v_guarded_tables loop
    execute format(
      'drop trigger if exists aa_guard_oauth_write on public.%I',
      v_table
    );
    execute format(
      'create trigger aa_guard_oauth_write before insert or update or delete on public.%I for each row execute function smarter_dog_private.guard_oauth_write()',
      v_table
    );
  end loop;
end
$$;

-- 6. Guarded customer MCP RPCs.

-- Only direct website sessions (no OAuth client_id) may grant or widen consent.
create or replace function public.mcp_record_customer_consent(
  p_client_id text,
  p_permission_level text,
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

  if p_permission_level not in ('read', 'write') then
    raise exception 'invalid_permission_level' using errcode = '22023';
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
    p_permission_level,
    now(),
    v_expires_at,
    null
  )
  on conflict (user_id, client_id) do update
    set human_id = excluded.human_id,
        permission_level = excluded.permission_level,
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

create or replace function public.mcp_revoke_customer_grant(
  p_client_id text default null
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_jwt_client text := smarter_dog_private.jwt_oauth_client_id();
  v_target_client text;
  v_revoked_ids uuid[];
  v_count integer := 0;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if v_jwt_client is not null then
    if p_client_id is not null and btrim(p_client_id) <> '' and btrim(p_client_id) <> v_jwt_client then
      raise exception 'oauth_client_mismatch'
        using errcode = '42501', detail = 'oauth_client_mismatch';
    end if;
    v_target_client := v_jwt_client;
  else
    v_target_client := nullif(btrim(coalesce(p_client_id, '')), '');
  end if;

  with updated as (
    update smarter_dog_private.mcp_customer_grants g
       set revoked_at = now()
     where g.user_id = v_uid
       and g.revoked_at is null
       and (v_target_client is null or g.client_id = v_target_client)
    returning g.id
  )
  select coalesce(array_agg(id), '{}'::uuid[]), count(*)::integer
    into v_revoked_ids, v_count
    from updated;

  if coalesce(array_length(v_revoked_ids, 1), 0) > 0 then
    update smarter_dog_private.mcp_pending_confirmations c
       set expires_at = least(c.expires_at, now())
     where c.grant_id = any(v_revoked_ids)
       and c.consumed_at is null;
  end if;

  return v_count;
end;
$$;

revoke all on function public.mcp_revoke_customer_grant(text)
  from public, anon, authenticated;
grant execute on function public.mcp_revoke_customer_grant(text)
  to authenticated;

create or replace function public.mcp_get_customer_context()
returns jsonb
language plpgsql
security definer
stable
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_jwt_client text := smarter_dog_private.jwt_oauth_client_id();
  v_human record;
  v_grant record;
  v_cap integer := 14;
  v_pricing jsonb := null;
  v_dogs jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if exists (select 1 from public.staff_profiles where user_id = v_uid) then
    raise exception 'staff_oauth_forbidden'
      using errcode = '42501', detail = 'staff_oauth_forbidden';
  end if;

  if v_jwt_client is not null then
    select g.id, g.permission_level, g.expires_at
      into v_grant
      from smarter_dog_private.mcp_customer_grants g
     where g.user_id = v_uid
       and g.client_id = v_jwt_client
       and g.revoked_at is null
       and g.expires_at > now()
     limit 1;

    if v_grant.id is null then
      raise exception 'mcp_grant_inactive'
        using errcode = '42501', detail = 'mcp_grant_inactive';
    end if;
  end if;

  select h.id, h.name, h.surname, h.address, h.policies_accepted_at,
         h.approved_at, h.deposit_required, h.preferred_slots, h.blocked_slots
    into v_human
    from public.humans h
   where h.customer_user_id = v_uid
   limit 1;

  if v_human.id is null then
    raise exception 'customer_not_linked'
      using errcode = 'P0001', detail = 'customer_not_linked';
  end if;

  if v_human.approved_at is null then
    raise exception 'customer_not_approved'
      using errcode = 'P0001', detail = 'customer_not_approved';
  end if;

  -- Extract ONLY daily_dog_cap and pricing; never expose settings/depositBank.
  select coalesce(sc.daily_dog_cap, 14), sc.pricing
    into v_cap, v_pricing
    from public.salon_config sc
   limit 1;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', d.id,
        'name', d.name,
        'breed', d.breed,
        'size', d.size,
        'dob', d.dob,
        'is_pregnant', coalesce(d.is_pregnant, false),
        'custom_price', d.custom_price
      )
      order by d.name, d.id
    ),
    '[]'::jsonb
  )
    into v_dogs
    from public.dogs d
   where d.human_id = v_human.id
     and d.archived_at is null;

  return jsonb_build_object(
    'profile_id', 'cust_' || substr(
      encode(sha256(('smarter-dog-mcp-profile-v1|' || v_human.id::text)::bytea), 'hex'),
      1,
      24
    ),
    'first_name', v_human.name,
    'approved', (v_human.approved_at is not null),
    'profile_complete', (
      coalesce(btrim(v_human.name), '') <> ''
      and coalesce(btrim(v_human.surname), '') <> ''
      and coalesce(btrim(v_human.address), '') <> ''
      and v_human.policies_accepted_at is not null
    ),
    'deposit_required', coalesce(v_human.deposit_required, false),
    'preferred_slots', coalesce(v_human.preferred_slots, '{}'::text[]),
    'blocked_slots', coalesce(v_human.blocked_slots, '{}'::text[]),
    'daily_dog_cap', coalesce(v_cap, 14),
    'pricing', v_pricing,
    'permission_level', case when v_jwt_client is not null then v_grant.permission_level else null end,
    'grant_expires_at', case when v_jwt_client is not null then v_grant.expires_at else null end,
    'dogs', v_dogs
  );
end;
$$;

revoke all on function public.mcp_get_customer_context()
  from public, anon, authenticated;
grant execute on function public.mcp_get_customer_context()
  to authenticated;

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
declare
  v_uid uuid := (select auth.uid());
  v_client text := smarter_dog_private.jwt_oauth_client_id();
  v_grant record;
  v_existing record;
  v_key text := nullif(btrim(coalesce(p_idempotency_key, '')), '');
  v_hash text := lower(btrim(coalesce(p_payload_hash, '')));
begin
  if v_uid is null or v_client is null then
    raise exception 'oauth_write_grant_required'
      using errcode = '42501', detail = 'oauth_write_grant_required';
  end if;

  if not smarter_dog_private.has_active_mcp_grant('write') then
    raise exception 'oauth_write_grant_required'
      using errcode = '42501', detail = 'oauth_write_grant_required';
  end if;

  if p_action not in ('create', 'reschedule', 'cancel') then
    raise exception 'invalid_mcp_action' using errcode = '22023';
  end if;

  if v_key is null or length(v_key) > 128 then
    raise exception 'invalid_idempotency_key' using errcode = '22023';
  end if;

  if v_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid_payload_hash' using errcode = '22023';
  end if;

  if p_summary is null or jsonb_typeof(p_summary) <> 'object' then
    raise exception 'invalid_summary' using errcode = '22023';
  end if;

  if p_request_payload is null or jsonb_typeof(p_request_payload) <> 'object' then
    raise exception 'invalid_request_payload' using errcode = '22023';
  end if;

  select g.id, g.human_id
    into v_grant
    from smarter_dog_private.mcp_customer_grants g
   where g.user_id = v_uid
     and g.client_id = v_client
     and g.revoked_at is null
     and g.expires_at > now()
     and g.permission_level = 'write'
   limit 1;

  if v_grant.id is null then
    raise exception 'oauth_write_grant_required'
      using errcode = '42501', detail = 'oauth_write_grant_required';
  end if;

  -- Serialise idempotency key checks per caller and client.
  perform pg_advisory_xact_lock(
    hashtextextended('mcp_prepare|' || v_uid::text || '|' || v_client || '|' || v_key, 0)
  );

  select c.id, c.action, c.payload_hash, c.expires_at, c.consumed_at
    into v_existing
    from smarter_dog_private.mcp_pending_confirmations c
   where c.user_id = v_uid
     and c.client_id = v_client
     and c.idempotency_key = v_key
   limit 1;

  if v_existing.id is not null then
    if v_existing.action <> p_action or v_existing.payload_hash <> v_hash then
      raise exception 'idempotency_key_conflict'
        using errcode = '23505', detail = 'idempotency_key_conflict';
    end if;
    return query select v_existing.id, v_existing.expires_at;
    return;
  end if;

  return query
  insert into smarter_dog_private.mcp_pending_confirmations as c (
    user_id,
    human_id,
    client_id,
    grant_id,
    action,
    idempotency_key,
    payload_hash,
    summary,
    request_payload,
    expires_at
  ) values (
    v_uid,
    v_grant.human_id,
    v_client,
    v_grant.id,
    p_action,
    v_key,
    v_hash,
    p_summary,
    p_request_payload,
    now() + interval '2 minutes'
  )
  returning c.id, c.expires_at;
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
declare
  v_uid uuid := (select auth.uid());
  v_client text := smarter_dog_private.jwt_oauth_client_id();
  v_row smarter_dog_private.mcp_pending_confirmations%rowtype;
  v_expected_hash text := lower(btrim(coalesce(p_expected_payload_hash, '')));
  v_ids uuid[];
  v_cancel record;
  v_receipt jsonb;
begin
  if v_uid is null or v_client is null then
    raise exception 'oauth_write_grant_required'
      using errcode = '42501', detail = 'oauth_write_grant_required';
  end if;

  if not smarter_dog_private.has_active_mcp_grant('write') then
    raise exception 'oauth_write_grant_required'
      using errcode = '42501', detail = 'oauth_write_grant_required';
  end if;

  select c.*
    into v_row
    from smarter_dog_private.mcp_pending_confirmations c
   where c.id = p_confirmation_id
     and c.user_id = v_uid
     and c.client_id = v_client
   for update;

  if not found then
    raise exception 'confirmation_not_found'
      using errcode = 'P0001', detail = 'confirmation_not_found';
  end if;

  if v_row.payload_hash <> v_expected_hash then
    raise exception 'confirmation_payload_mismatch'
      using errcode = 'P0001', detail = 'confirmation_payload_mismatch';
  end if;

  if v_row.consumed_at is not null then
    return coalesce(v_row.result_receipt, '{}'::jsonb)
      || jsonb_build_object('replayed', true);
  end if;

  if v_row.expires_at <= now() then
    raise exception 'confirmation_expired'
      using errcode = 'P0001', detail = 'confirmation_expired';
  end if;

  perform set_config('app.mcp_confirmed_action', 'true', true);

  if v_row.action = 'create' then
    select coalesce(array_agg(r.id), '{}'::uuid[])
      into v_ids
      from public.create_customer_booking_group(
        v_row.request_payload -> 'p_bookings',
        (v_row.request_payload ->> 'p_booking_date')::date
      ) r;

    v_receipt := jsonb_build_object(
      'action', 'create',
      'confirmation_id', v_row.id,
      'booking_ids', to_jsonb(v_ids),
      'booking_date', v_row.request_payload ->> 'p_booking_date',
      'replayed', false
    );
  elsif v_row.action = 'reschedule' then
    select coalesce(array_agg(r.id), '{}'::uuid[])
      into v_ids
      from public.reschedule_customer_booking(
        (v_row.request_payload ->> 'p_booking_id')::uuid,
        v_row.request_payload -> 'p_bookings',
        (v_row.request_payload ->> 'p_booking_date')::date,
        v_row.request_payload ->> 'p_reason'
      ) r;

    v_receipt := jsonb_build_object(
      'action', 'reschedule',
      'confirmation_id', v_row.id,
      'booking_ids', to_jsonb(v_ids),
      'booking_date', v_row.request_payload ->> 'p_booking_date',
      'replayed', false
    );
  elsif v_row.action = 'cancel' then
    select r.target_booking_id, r.booking_group_id, r.cancelled_booking_ids,
           r.cancelled_count, r.cancelled_at
      into v_cancel
      from public.cancel_customer_booking(
        (v_row.request_payload ->> 'p_booking_id')::uuid,
        v_row.request_payload ->> 'p_reason'
      ) r
     limit 1;

    v_receipt := jsonb_build_object(
      'action', 'cancel',
      'confirmation_id', v_row.id,
      'target_booking_id', v_cancel.target_booking_id,
      'booking_group_id', v_cancel.booking_group_id,
      'cancelled_booking_ids', to_jsonb(v_cancel.cancelled_booking_ids),
      'cancelled_count', v_cancel.cancelled_count,
      'cancelled_at', v_cancel.cancelled_at,
      'replayed', false
    );
  else
    perform set_config('app.mcp_confirmed_action', 'false', true);
    raise exception 'invalid_mcp_action' using errcode = '22023';
  end if;

  perform set_config('app.mcp_confirmed_action', 'false', true);

  update smarter_dog_private.mcp_pending_confirmations
     set consumed_at = now(),
         result_receipt = v_receipt
   where id = v_row.id;

  return v_receipt;
end;
$$;

revoke all on function public.mcp_confirm_booking_action(uuid, text)
  from public, anon, authenticated;
grant execute on function public.mcp_confirm_booking_action(uuid, text)
  to authenticated;
