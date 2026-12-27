-- Fix PL/pgSQL 55000 ("record \"v_grant\" is not assigned yet") when
-- public.mcp_get_customer_context() is called with a direct website/consent
-- JWT that has no OAuth client_id claim (#1588).
--
-- PostgreSQL resolves record field references inside CASE branches even when
-- the branch is not taken, so using `v_grant record` broke /oauth/consent's
-- post-sign-in account check. Use typed scalar variables initialised to NULL.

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
  v_grant_id uuid := null;
  v_permission_level text := null;
  v_grant_expires_at timestamptz := null;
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
      into v_grant_id, v_permission_level, v_grant_expires_at
      from smarter_dog_private.mcp_customer_grants g
     where g.user_id = v_uid
       and g.client_id = v_jwt_client
       and g.revoked_at is null
       and g.expires_at > now()
     limit 1;

    if v_grant_id is null then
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
    'permission_level', v_permission_level,
    'grant_expires_at', v_grant_expires_at,
    'dogs', v_dogs
  );
end;
$$;

revoke all on function public.mcp_get_customer_context()
  from public, anon, authenticated;
grant execute on function public.mcp_get_customer_context()
  to authenticated;
