-- Customer-safe views.
--
-- Dedicated read models for anything acting as a customer: the portal, the
-- iPhone customer screens, the connector and square-deposit-charge. Each view
-- carries a fixed list of columns. This migration only adds them, so the
-- website and iPhone builds already in use keep working.
--
-- Shape: each view runs with the caller's rights and reads one SECURITY
-- DEFINER function in smarter_dog_private. That schema is not exposed by the
-- Data API, so the functions cannot be called directly. An owner-rights view
-- would do the same job but is an ERROR in the Supabase security advisor.
-- Ownership comes from auth.uid(), never from the caller's input, and a
-- connected app (a token with client_id) still needs an active grant, as the
-- mcp_oauth_require_grant_select policies require on the tables.
--
-- To add a column: add it to the function and the view, ask whether staff
-- write it, and update pgTAP 302, which pins the lists.
--
-- Additive and idempotent. Rollback: drop the three views, then the three
-- functions, and restore mcp_guard_api_request from 20261223160000.

create or replace function smarter_dog_private.customer_profile_rows()
returns table (
  id uuid, name text, surname text, address text,
  policies_accepted_at timestamptz, approved_at timestamptz,
  signup_submitted_at timestamptz, claims_human_id uuid,
  preferred_slots text[], blocked_slots text[], deposit_required boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select h.id, h.name, h.surname, h.address,
         h.policies_accepted_at, h.approved_at,
         h.signup_submitted_at, h.claims_human_id,
         h.preferred_slots, h.blocked_slots, h.deposit_required
    from public.humans h
   where h.customer_user_id = (select auth.uid())
     and (smarter_dog_private.jwt_oauth_client_id() is null
          or (select smarter_dog_private.has_active_mcp_grant('read')));
$$;

create or replace function smarter_dog_private.customer_dog_rows()
returns table (
  id uuid, human_id uuid, name text, breed text, size text,
  reported_size text, is_pregnant boolean, dob text, sex text,
  last_groomed_date date, photo_path text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d.id, d.human_id, d.name, d.breed, d.size,
         d.reported_size, d.is_pregnant, d.dob, d.sex,
         d.last_groomed_date, d.photo_path
    from public.dogs d
    join public.humans h on h.id = d.human_id
   where h.customer_user_id = (select auth.uid())
     and (smarter_dog_private.jwt_oauth_client_id() is null
          or (select smarter_dog_private.has_active_mcp_grant('read')));
$$;

create or replace function smarter_dog_private.customer_booking_rows()
returns table (
  id uuid, human_id uuid, dog_id uuid, dog_name text, dog_breed text,
  dog_size text, booking_date date, slot text, size text, service text,
  addons text[], status text, payment text, paid_amount numeric,
  deposit_required boolean, deposit_received_at timestamptz,
  deposit_amount numeric, deposit_reference text, deposit_due_by timestamptz,
  staff_capacity_override boolean, group_id uuid, visit_id uuid,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select b.id, d.human_id, b.dog_id, d.name, d.breed,
         d.size, b.booking_date, b.slot, b.size, b.service,
         b.addons, b.status, b.payment, b.paid_amount,
         b.deposit_required, b.deposit_received_at,
         b.deposit_amount, b.deposit_reference, b.deposit_due_by,
         b.staff_capacity_override, b.group_id, b.visit_id,
         b.created_at
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
   where h.customer_user_id = (select auth.uid())
     and (smarter_dog_private.jwt_oauth_client_id() is null
          or (select smarter_dog_private.has_active_mcp_grant('read')));
$$;

-- The views run as the caller, so the caller needs EXECUTE. Without USAGE on
-- the schema that grant is usable only through the views.
revoke execute on function smarter_dog_private.customer_profile_rows() from public, anon, authenticated;
revoke execute on function smarter_dog_private.customer_dog_rows() from public, anon, authenticated;
revoke execute on function smarter_dog_private.customer_booking_rows() from public, anon, authenticated;
grant execute on function smarter_dog_private.customer_profile_rows() to authenticated;
grant execute on function smarter_dog_private.customer_dog_rows() to authenticated;
grant execute on function smarter_dog_private.customer_booking_rows() to authenticated;

create or replace view public.customer_profile with (security_invoker = true) as
  select id, name, surname, address, policies_accepted_at, approved_at,
         signup_submitted_at, claims_human_id, preferred_slots, blocked_slots,
         deposit_required
    from smarter_dog_private.customer_profile_rows();

create or replace view public.customer_dogs with (security_invoker = true) as
  select id, human_id, name, breed, size, reported_size, is_pregnant, dob,
         sex, last_groomed_date, photo_path
    from smarter_dog_private.customer_dog_rows();

create or replace view public.customer_bookings with (security_invoker = true) as
  select id, human_id, dog_id, dog_name, dog_breed, dog_size, booking_date,
         slot, size, service, addons, status, payment, paid_amount,
         deposit_required, deposit_received_at, deposit_amount,
         deposit_reference, deposit_due_by, staff_capacity_override, group_id,
         visit_id, created_at
    from smarter_dog_private.customer_booking_rows();

revoke all on public.customer_profile, public.customer_dogs, public.customer_bookings
  from public, anon, authenticated;
grant select on public.customer_profile, public.customer_dogs, public.customer_bookings
  to authenticated;

comment on view public.customer_profile is
  'The signed-in customer''s own record, customer-safe columns only. Never add a column staff write for staff.';
comment on view public.customer_dogs is
  'The signed-in customer''s own dogs, customer-safe columns only. Never add a column staff write for staff.';
comment on view public.customer_bookings is
  'The signed-in customer''s own bookings, customer-safe columns only. Never add a column staff write for staff.';

-- Connected apps: allow the one view the MCP server needs. Otherwise the
-- function is unchanged from 20261223160000.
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

  if v_path in ('/humans', '/dogs', '/bookings', '/customer_bookings')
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

notify pgrst, 'reload schema';
