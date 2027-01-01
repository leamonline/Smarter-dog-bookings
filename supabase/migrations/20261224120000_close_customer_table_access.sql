-- Close customers' direct access to humans, dogs and bookings, step 2 of 2
-- (contract).
--
-- Step 1 (20261224110000) gave customers customer_profile, customer_dogs and
-- customer_bookings, and every customer client moved to them. This removes the
-- three customer SELECT policies those clients no longer use, leaving one way
-- for customers to read. Staff policies are not touched.
--
-- DO NOT APPLY until every customer client reads the views: the website, the
-- iPhone build in use, the MCP server and square-deposit-charge. A client from
-- before step 1 gets empty results, not an error: no dogs and no bookings.
--
-- Other tables decided "is this yours?" by looking up humans, dogs or bookings
-- as the caller. That lookup would now find nothing, so those policies ask the
-- customer views instead. Each keeps its name, command, roles and staff
-- branch. They are altered before the old policies go, so
-- customers never lose sight of their own messages, waitlist or calendar link.
--
-- Idempotent. Rollback: recreate the three policies, which the rewritten ones
-- work alongside.
--   create policy customer_select_own_human on public.humans for select
--     to authenticated using (customer_user_id = (select auth.uid()));
--   create policy customer_select_own_dogs on public.dogs for select
--     to authenticated using (exists (select 1 from public.humans
--       where humans.id = dogs.human_id and humans.customer_user_id = (select auth.uid())));
--   create policy customer_select_own_bookings on public.bookings for select
--     to authenticated using (exists (select 1 from public.dogs
--       join public.humans on humans.id = dogs.human_id
--       where dogs.id = bookings.dog_id and humans.customer_user_id = (select auth.uid())));
-- and restore mcp_guard_api_request from 20261224110000.

-- ── Ownership through the customer views ─────────────────────────────
alter policy app_conversations_select on public.app_conversations
  using ((select public.is_staff())
         or human_id in (select p.id from public.customer_profile p));

alter policy app_messages_select on public.app_messages
  using ((select public.is_staff())
         or conversation_id in (
           select c.id from public.app_conversations c
            where c.human_id in (select p.id from public.customer_profile p)));

alter policy manage_own_feed_tokens on public.calendar_feed_tokens
  using ((staff_user_id = (select auth.uid()) and (select public.is_staff()) and feed_type = 'staff')
         or (human_id in (select p.id from public.customer_profile p) and feed_type = 'customer'))
  with check ((staff_user_id = (select auth.uid()) and (select public.is_staff()) and feed_type = 'staff')
         or (human_id in (select p.id from public.customer_profile p) and feed_type = 'customer'));

alter policy deposit_payments_select on public.deposit_payments
  using ((select public.is_staff())
         or booking_id in (select b.id from public.customer_bookings b));

alter policy customer_select_own_trusted_contacts on public.human_trusted_contacts
  using (human_id in (select p.id from public.customer_profile p));

alter policy customer_select_own_notifications on public.notification_log
  using (human_id in (select p.id from public.customer_profile p));

alter policy combined_select_waitlist_entries on public.waitlist_entries
  using ((select public.is_staff())
         or human_id in (select p.id from public.customer_profile p));

alter policy combined_insert_waitlist_entries on public.waitlist_entries
  with check ((select public.is_staff())
         or human_id in (select p.id from public.customer_profile p));

alter policy combined_delete_waitlist_entries on public.waitlist_entries
  using ((select public.is_staff())
         or human_id in (select p.id from public.customer_profile p));

alter policy waitlist_edit_preference on public.waitlist_entries
  using (offered_until is null
         and human_id in (select p.id from public.customer_profile p));

-- ── The tables themselves ────────────────────────────────────────────
drop policy if exists customer_select_own_bookings on public.bookings;
drop policy if exists customer_select_own_dogs on public.dogs;
drop policy if exists customer_select_own_human on public.humans;

-- ── Connected apps: the view only, no longer the tables ──────────────
-- Otherwise unchanged from 20261224110000.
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

notify pgrst, 'reload schema';
