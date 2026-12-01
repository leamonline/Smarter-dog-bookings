-- iPhone app v1 customer booking commands.
--
-- 1. create_customer_booking_group ignores any client-supplied payment and
--    always stores 'Due at Pick-up'. Copied from
--    20261019120000_customer_booking_refusal_codes.sql; only that assignment
--    changes. A customer cannot mark a booking 'Deposit Paid' or 'Paid in Full'.
-- 2. reschedule_customer_booking and reschedule_customer_booking_direct_unchecked
--    treat Reconfirmed like Booked, matching
--    20261129120000_reconfirmed_status_cancel_reschedule.sql. The wrapper's
--    staff-override gate (SDR01) therefore runs for Reconfirmed visits. The
--    direct command still cancels through cancel_booking_impl(..., true),
--    which enforces the notice window (SDC02) and writes cancellation_cause
--    'reschedule'. request_customer_override_reschedule accepts the same two
--    statuses, copied from 20260728133020, so a Reconfirmed override visit
--    can ask staff to move it. No booking row is updated by that request.
--    decide_customer_override_reschedule_request uses the same status filter
--    when it locks the source rows, so staff can approve that request.
-- 3. confirm_customer_booking lets the signed-in customer confirm one of
--    their own Booked rows. The WhatsApp Confirm button calls
--    mark_reminder_confirmed(human_id), which stamps every eligible booking
--    for that customer after a WhatsApp reminder in the last 36 hours.
--    This RPC is booking-scoped, so it does not call that function. It writes
--    the same columns that function writes for a Booked row
--    (reminder_confirmed_at = now(), reminder_confirmed_source = 'customer',
--    status = 'Reconfirmed'). emit_booking_update_event() then records the
--    'reconfirmed' booking_event, which is the audit the WhatsApp path uses.
--
-- Idempotent: create or replace, then the same revoke/grant style. No drops.

begin;

create or replace function public.create_customer_booking_group(
  p_bookings jsonb,
  p_booking_date date
)
returns table (id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_human_id uuid;
  v_name text;
  v_surname text;
  v_address text;
  v_policies_at timestamptz;
  v_approved_at timestamptz;
  v_count int;
  v_group_id uuid;
  v_elem jsonb;
  v_idx int;
  v_dog_id uuid;
  v_slot text;
  v_service text;
  v_dog_size text;
  v_size text;
  v_addons text[];
  v_payment text;
  v_new_id uuid;
  v_slot_list text[];
  v_lock_slot text;
begin
  if v_uid is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;

  select h.id, h.name, h.surname, h.address,
         h.policies_accepted_at, h.approved_at
  into v_human_id, v_name, v_surname, v_address,
       v_policies_at, v_approved_at
  from public.humans h
  where h.customer_user_id = v_uid
  limit 1;

  if v_human_id is null then
    raise exception 'No customer record is linked to this account'
      using errcode = '28000';
  end if;

  if v_approved_at is null then
    raise exception 'Your account is awaiting approval. We''ll be in touch as soon as you''re set up.'
      using errcode = 'P0001', detail = 'awaiting_approval';
  end if;

  if coalesce(trim(v_name), '') = ''
     or coalesce(trim(v_surname), '') = ''
     or coalesce(trim(v_address), '') = ''
     or v_policies_at is null then
    raise exception 'Please complete your profile (name, address and policy agreement) before booking'
      using errcode = 'P0001', detail = 'profile_incomplete';
  end if;

  if p_bookings is null or jsonb_typeof(p_bookings) <> 'array' then
    raise exception 'bookings payload must be a JSON array' using errcode = '22023';
  end if;

  v_count := jsonb_array_length(p_bookings);
  if v_count < 1 or v_count > 4 then
    raise exception 'A booking group must have between 1 and 4 dogs (got %)', v_count
      using errcode = '22023';
  end if;

  if p_booking_date is null then
    raise exception 'booking_date is required' using errcode = '22023';
  end if;

  begin
    if (
      select count(*) <> count(distinct nullif(e->>'dog_id', '')::uuid)
      from jsonb_array_elements(p_bookings) e
    ) then
      raise exception 'The same dog is listed more than once' using errcode = '22023';
    end if;
  exception
    when invalid_text_representation then
      raise exception 'dog_id must be a valid UUID' using errcode = '22023';
  end;

  v_group_id := case when v_count > 1 then gen_random_uuid() else null end;

  select array_agg(distinct (e->>'slot') order by (e->>'slot'))
  into v_slot_list
  from jsonb_array_elements(p_bookings) e
  where nullif(e->>'slot', '') is not null;

  if v_slot_list is not null then
    foreach v_lock_slot in array v_slot_list loop
      perform pg_advisory_xact_lock(
        hashtextextended(p_booking_date::text || '|' || v_lock_slot, 0)
      );
    end loop;
  end if;

  -- Hold every existing requested dog row through insertion. Staff
  -- reassignment and size edits must not move or change a dog after this RPC
  -- has accepted its ownership and authoritative capacity size.
  perform d.id
  from public.dogs d
  join (
    select distinct nullif(e->>'dog_id', '')::uuid as dog_id
    from jsonb_array_elements(p_bookings) e
  ) requested on requested.dog_id = d.id
  order by d.id
  for update of d;

  v_idx := 0;
  for v_elem in select * from jsonb_array_elements(p_bookings) loop
    v_idx := v_idx + 1;

    v_dog_id := nullif(v_elem->>'dog_id', '')::uuid;
    v_slot := nullif(v_elem->>'slot', '');
    v_service := nullif(trim(coalesce(v_elem->>'service', '')), '');

    if v_dog_id is null then
      raise exception 'Row %: dog_id is required', v_idx using errcode = '22023';
    end if;
    if v_slot is null then
      raise exception 'Row %: slot is required', v_idx using errcode = '22023';
    end if;
    if v_service is null then
      raise exception 'Row %: service is required', v_idx using errcode = '22023';
    end if;

    select d.size into v_dog_size
    from public.dogs d
    where d.id = v_dog_id
      and d.human_id = v_human_id;

    if not found then
      raise exception 'Row %: that dog is not on your account', v_idx
        using errcode = '42704', detail = 'dog_not_owned';
    end if;

    if v_dog_size is null then
      raise exception 'dog_size_unconfirmed'
        using errcode = '22023', detail = 'dog_size_unconfirmed';
    end if;

    v_size := nullif(trim(lower(v_dog_size)), '');
    if v_size not in ('small', 'medium', 'large') then
      raise exception 'Row %: invalid size "%"', v_idx, v_size
        using errcode = '22023';
    end if;

    v_addons := coalesce(
      array(
        select jsonb_array_elements_text(
          case
            when jsonb_typeof(v_elem->'addons') = 'array' then v_elem->'addons'
            else '[]'::jsonb
          end
        )
      ),
      '{}'::text[]
    );
    -- Ignore any client-supplied payment. 'Deposit Paid' or 'Paid in Full'
    -- would look like a settled deposit; this customer path always owes it.
    v_payment := 'Due at Pick-up';

    insert into public.bookings (
      booking_date, slot, dog_id, size, service,
      status, confirmed, addons, payment, group_id
    ) values (
      p_booking_date, v_slot, v_dog_id, v_size, v_service,
      'Booked', false, v_addons, v_payment, v_group_id
    )
    returning bookings.id into v_new_id;

    id := v_new_id;
    return next;
  end loop;

  return;
end;
$$;

revoke all on function public.create_customer_booking_group(jsonb, date) from public;
revoke all on function public.create_customer_booking_group(jsonb, date) from anon;
revoke all on function public.create_customer_booking_group(jsonb, date) from authenticated;
grant execute on function public.create_customer_booking_group(jsonb, date) to authenticated;

create or replace function public.reschedule_customer_booking(
  p_booking_id uuid,
  p_bookings jsonb,
  p_booking_date date,
  p_reason text
)
returns table (id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_visit_id uuid;
  v_group_id uuid;
  v_booking_date date;
  v_booking_status text;
  v_has_staff_override boolean;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if p_booking_id is null then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(
      'customer_booking_reschedule|' || v_uid::text || '|' || p_booking_id::text,
      0
    )
  );

  select b.visit_id, b.group_id, b.booking_date, b.status
    into v_visit_id, v_group_id, v_booking_date, v_booking_status
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
   where b.id = p_booking_id
     and h.customer_user_id = v_uid;

  if not found then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  -- The unchanged direct implementation owns replay semantics. A completed
  -- source may therefore reach it so an exact retry can return its original
  -- receipt; only active visits need the new override gate.
  if v_booking_status in ('Booked', 'Reconfirmed') then
    perform b.id
      from public.bookings b
     where (
         v_visit_id is not null
         and b.visit_id = v_visit_id
         and b.visit_membership_state = 'included'
       )
        or (
         v_visit_id is null
         and v_group_id is not null
         and b.group_id = v_group_id
         and b.booking_date = v_booking_date
       )
        or (v_visit_id is null and v_group_id is null and b.id = p_booking_id)
     order by b.id
     for update;

    select coalesce(bool_or(b.staff_capacity_override), false)
      into v_has_staff_override
      from public.bookings b
     where (
         v_visit_id is not null
         and b.visit_id = v_visit_id
         and b.visit_membership_state = 'included'
       )
        or (
         v_visit_id is null
         and v_group_id is not null
         and b.group_id = v_group_id
         and b.booking_date = v_booking_date
       )
        or (v_visit_id is null and v_group_id is null and b.id = p_booking_id);

    if v_has_staff_override then
      raise exception 'staff_override_requires_approval'
        using errcode = 'SDR01';
    end if;
  end if;

  return query
    select direct.id
      from public.reschedule_customer_booking_direct_unchecked(
        p_booking_id,
        p_bookings,
        p_booking_date,
        p_reason
      ) direct;
end;
$$;

comment on function public.reschedule_customer_booking(uuid, jsonb, date, text) is
  'Customer reschedule wrapper. Staff-capacity-override visits fail closed with SDR01 for Booked and Reconfirmed rows; ordinary visits retain the existing atomic reschedule behaviour, including the notice window.';

revoke all on function public.reschedule_customer_booking(uuid, jsonb, date, text)
  from public, anon, service_role;
grant execute on function public.reschedule_customer_booking(uuid, jsonb, date, text)
  to authenticated;

create or replace function public.reschedule_customer_booking_direct_unchecked(
  p_booking_id uuid,
  p_bookings jsonb,
  p_booking_date date,
  p_reason text
)
returns table (id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
  v_request_fingerprint text;
  v_expected_count integer;
  v_original_group_id uuid;
  v_original_booking_date date;
  v_expected_booking_ids uuid[];
  v_cancelled_count integer;
  v_cancelled_group_id uuid;
  v_cancelled_booking_ids uuid[];
  v_cancelled_at timestamptz;
  v_cancelled_scope_matches boolean;
  v_original_dog_ids uuid[];
  v_replacement_dog_ids uuid[];
  v_created_ids uuid[] := '{}'::uuid[];
  v_created_id uuid;
  v_replayed_ids uuid[];
  v_slot_list text[];
  v_lock_slot text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if p_booking_id is null then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  if v_reason is null or char_length(v_reason) > 500 then
    raise exception 'reschedule_reason_must_be_1_to_500_characters'
      using errcode = '22023';
  end if;

  if p_bookings is null or jsonb_typeof(p_bookings) <> 'array' then
    raise exception 'bookings payload must be a JSON array'
      using errcode = '22023';
  end if;

  v_expected_count := jsonb_array_length(p_bookings);
  if v_expected_count < 1 or v_expected_count > 4 then
    raise exception 'A booking group must have between 1 and 4 dogs (got %)',
      v_expected_count using errcode = '22023';
  end if;

  if p_booking_date is null then
    raise exception 'booking_date is required' using errcode = '22023';
  end if;

  -- jsonb text has deterministic key ordering, so the same semantic request
  -- produces the same compact lookup key. The exact inputs are also compared
  -- below, meaning even a theoretical MD5 collision cannot replay a different
  -- command.
  v_request_fingerprint := md5(
    jsonb_build_object(
      'target_booking_id', p_booking_id,
      'replacement_booking_date', p_booking_date,
      'reschedule_reason', v_reason,
      'bookings', p_bookings
    )::text
  );

  -- Serialise all reschedule attempts for this customer + target before the
  -- receipt lookup. A concurrent retry waits for the first transaction, then
  -- sees and replays its committed result.
  perform pg_advisory_xact_lock(
    hashtextextended(
      'customer_booking_reschedule|'
        || v_uid::text
        || '|'
        || p_booking_id::text,
      0
    )
  );

  select r.replacement_booking_ids
    into v_replayed_ids
    from smarter_dog_private.customer_reschedule_receipts r
   where r.customer_user_id = v_uid
     and r.target_booking_id = p_booking_id
     and r.request_fingerprint = v_request_fingerprint
     and r.request_bookings = p_bookings
     and r.replacement_booking_date = p_booking_date
     and r.reschedule_reason = v_reason
     and (
       not exists (
         select 1
           from public.bookings current_target
          where current_target.id = p_booking_id
       )
       or exists (
         select 1
           from public.bookings current_target
          where current_target.id = p_booking_id
            and current_target.status = 'Cancelled'
            and current_target.cancel_reason = v_reason
            and r.cancelled_at = (
              select max(cancellation_event.occurred_at)
                from public.booking_events cancellation_event
               where cancellation_event.booking_id = p_booking_id
                 and cancellation_event.event_type = 'cancelled'
            )
            and (
              select count(*)
                from public.booking_events same_event
               where same_event.booking_id = p_booking_id
                 and same_event.event_type = 'cancelled'
                 and same_event.occurred_at = r.cancelled_at
            ) = 1
       )
     )
   order by r.cancelled_at desc, r.id desc
   limit 1;

  if found then
    foreach v_created_id in array v_replayed_ids loop
      id := v_created_id;
      return next;
    end loop;
    return;
  end if;

  -- Resolve only an owned, still-active target. A different request cannot
  -- reuse the cancellation receipt from an earlier successful reschedule.
  select b.group_id, b.booking_date
    into v_original_group_id, v_original_booking_date
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
   where b.id = p_booking_id
     and b.status in ('Booked', 'Reconfirmed')
     and h.customer_user_id = v_uid;

  if not found then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  -- Match create_customer_booking_group's destination-lock order before the
  -- cancellation takes visit + dog locks. Re-locking these slots in the nested
  -- create call is a no-op in this transaction.
  select array_agg(distinct (e->>'slot') order by (e->>'slot'))
    into v_slot_list
    from jsonb_array_elements(p_bookings) e
   where nullif(e->>'slot', '') is not null;

  if v_slot_list is not null then
    foreach v_lock_slot in array v_slot_list loop
      perform pg_advisory_xact_lock(
        hashtextextended(p_booking_date::text || '|' || v_lock_slot, 0)
      );
    end loop;
  end if;

  -- Coordinate with ordinary customer cancellation too. Recheck after taking
  -- its visit lock so a cancellation racing this command cannot be mistaken
  -- for our own and followed by a replacement insert.
  perform pg_advisory_xact_lock(
    hashtextextended(
      'customer_booking_cancellation|'
        || coalesce(v_original_group_id, p_booking_id)::text
        || '|'
        || v_original_booking_date::text,
      0
    )
  );

  -- Freeze every row in the resolved source visit before calling the shared
  -- cancellation command. The membership advisory lock prevents a new row
  -- joining this group/date while these deterministic row locks prevent a
  -- concurrent staff move or regroup from changing the source underneath us.
  perform b.id
    from public.bookings b
   where (v_original_group_id is not null
          and b.group_id = v_original_group_id
          and b.booking_date = v_original_booking_date)
      or (v_original_group_id is null and b.id = p_booking_id)
   order by b.id
   for update;

  perform 1
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
   where b.id = p_booking_id
     and b.status in ('Booked', 'Reconfirmed')
     and b.group_id is not distinct from v_original_group_id
     and b.booking_date = v_original_booking_date
     and h.customer_user_id = v_uid;

  if not found then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  select coalesce(array_agg(b.id order by b.id), '{}'::uuid[])
    into v_expected_booking_ids
    from public.bookings b
   where (v_original_group_id is not null
          and b.group_id = v_original_group_id
          and b.booking_date = v_original_booking_date)
      or (v_original_group_id is null and b.id = p_booking_id);

  select
    cancellation.booking_group_id,
    cancellation.cancelled_count,
    cancellation.cancelled_booking_ids,
    cancellation.cancelled_at
    into
      v_cancelled_group_id,
      v_cancelled_count,
      v_cancelled_booking_ids,
      v_cancelled_at
    from smarter_dog_private.cancel_booking_impl(p_booking_id, v_reason, true) cancellation;

  if v_cancelled_count is null or v_cancelled_count < 1 then
    raise exception 'original_booking_cancellation_failed'
      using errcode = 'SDC03';
  end if;

  -- Bind the nested command's result to the exact source snapshot. This is a
  -- second line of defence against a stale or replayed cancellation result;
  -- raising here rolls the nested cancellation back with the whole command.
  select coalesce(
           count(*) = cardinality(v_cancelled_booking_ids)
           and bool_and(b.booking_date = v_original_booking_date)
           and bool_and(b.group_id is not distinct from v_original_group_id),
           false
         )
    into v_cancelled_scope_matches
    from public.bookings b
   where b.id = any(v_cancelled_booking_ids);

  if v_cancelled_booking_ids is distinct from v_expected_booking_ids
     or v_cancelled_group_id is distinct from v_original_group_id
     or not v_cancelled_scope_matches then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  -- Rescheduling changes only date, time and service. It must not silently
  -- drop a dog from a grouped groom, add a different dog, or turn a null-group
  -- singleton into a multi-dog replacement. Any error here rolls the nested
  -- cancellation and its receipt back.
  select array_agg(b.dog_id order by b.dog_id)
    into v_original_dog_ids
    from public.bookings b
   where b.id = any(v_cancelled_booking_ids);

  select array_agg((e->>'dog_id')::uuid order by (e->>'dog_id')::uuid)
    into v_replacement_dog_ids
    from jsonb_array_elements(p_bookings) e;

  if v_cancelled_count <> v_expected_count
     or v_original_dog_ids is distinct from v_replacement_dog_ids then
    raise exception 'replacement_visit_mismatch'
      using errcode = 'SDC04';
  end if;

  for v_created_id in
    select replacement.id
      from public.create_customer_booking_group(
        p_bookings,
        p_booking_date
      ) replacement
  loop
    v_created_ids := array_append(v_created_ids, v_created_id);
  end loop;

  if cardinality(v_created_ids) <> v_expected_count then
    raise exception 'replacement_booking_count_mismatch'
      using errcode = 'P0001';
  end if;

  insert into smarter_dog_private.customer_reschedule_receipts (
    customer_user_id,
    target_booking_id,
    request_fingerprint,
    request_bookings,
    replacement_booking_date,
    reschedule_reason,
    replacement_booking_ids,
    cancelled_at
  ) values (
    v_uid,
    p_booking_id,
    v_request_fingerprint,
    p_bookings,
    p_booking_date,
    v_reason,
    v_created_ids,
    v_cancelled_at
  );

  foreach v_created_id in array v_created_ids loop
    id := v_created_id;
    return next;
  end loop;

  return;
end;
$$;

revoke all on function public.reschedule_customer_booking_direct_unchecked(uuid,jsonb,date,text) from public,anon,authenticated,service_role;


create or replace function public.confirm_customer_booking(p_booking_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_status text;
begin
  if p_booking_id is null or (select auth.uid()) is null then
    raise exception 'booking_not_found_or_not_yours' using errcode = 'SDK02';
  end if;

  select b.status
    into v_status
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
   where b.id = p_booking_id
     and h.customer_user_id = (select auth.uid())
   for update of b;

  if not found then
    raise exception 'booking_not_found_or_not_yours' using errcode = 'SDK02';
  end if;

  if v_status = 'Reconfirmed' then
    return 'Reconfirmed';
  end if;

  if v_status is distinct from 'Booked' then
    raise exception 'booking_not_confirmable' using errcode = 'SDK01';
  end if;

  -- Same column write as mark_reminder_confirmed for a Booked row. The
  -- existing emit_booking_update_event trigger records the reconfirmed event.
  update public.bookings
     set reminder_confirmed_at = now(),
         reminder_confirmed_source = 'customer',
         status = 'Reconfirmed'
   where id = p_booking_id
     and status = 'Booked';

  return 'Reconfirmed';
end;
$$;

comment on function public.confirm_customer_booking(uuid) is
  'Customer confirms one owned Booked appointment: stamps reminder_confirmed_at and reminder_confirmed_source = customer and advances status to Reconfirmed, which emit_booking_update_event audits. Already Reconfirmed is unchanged. Any other status is SDK01. A missing booking or one that is not theirs is SDK02.';

revoke all on function public.confirm_customer_booking(uuid) from public;
revoke all on function public.confirm_customer_booking(uuid) from anon;
revoke all on function public.confirm_customer_booking(uuid) from authenticated;
revoke all on function public.confirm_customer_booking(uuid) from service_role;
grant execute on function public.confirm_customer_booking(uuid) to authenticated;


-- A Reconfirmed staff-override visit can ask staff to move it. Same body as
-- 20260728133020_customer_override_reschedule_approval.sql, except every
-- booking-status filter that required 'Booked' now allows Booked or
-- Reconfirmed. The request still does not update a booking row.

create or replace function public.request_customer_override_reschedule(
  p_booking_id uuid,
  p_bookings jsonb,
  p_booking_date date,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
  v_target public.bookings%rowtype;
  v_visit public.booking_visits%rowtype;
  v_human_name text;
  v_source_dog_names text;
  v_source_slots text;
  v_requested_slots text;
  v_source_dog_ids uuid[];
  v_requested_dog_ids uuid[];
  v_destination_hash text;
  v_existing public.booking_change_requests%rowtype;
  v_request_id uuid;
  v_sort_order integer;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if p_booking_id is null then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  if v_reason is null or char_length(v_reason) > 500 then
    raise exception 'reschedule_reason_must_be_1_to_500_characters'
      using errcode = '22023';
  end if;

  if p_booking_date is null or p_booking_date < current_date then
    raise exception 'requested_booking_date_must_not_be_in_the_past'
      using errcode = '22023';
  end if;

  if p_bookings is null
     or jsonb_typeof(p_bookings) <> 'array'
     or jsonb_array_length(p_bookings) < 1
     or jsonb_array_length(p_bookings) > 4 then
    raise exception 'A booking group must have between 1 and 4 dogs'
      using errcode = '22023';
  end if;

  if exists (
    select 1
      from jsonb_array_elements(p_bookings) e
     where coalesce(e->>'dog_id', '') !~
             '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89aAbB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
        or coalesce(e->>'slot', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
        or nullif(trim(coalesce(e->>'service', '')), '') is null
        or (
          e ? 'addons'
          and jsonb_typeof(e->'addons') <> 'array'
        )
  ) then
    raise exception 'invalid_reschedule_request_payload'
      using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(
      'customer_override_reschedule_request|'
        || v_uid::text
        || '|'
        || p_booking_id::text,
      0
    )
  );

  select b.*
    into v_target
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
   where b.id = p_booking_id
     and b.status in ('Booked', 'Reconfirmed')
     and b.visit_membership_state = 'included'
     and h.customer_user_id = v_uid;

  if not found or v_target.visit_id is null then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  select *
    into v_visit
    from public.booking_visits
   where id = v_target.visit_id
     and lifecycle_state = 'active'
   for update;

  if not found then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  perform b.id
    from public.bookings b
   where b.visit_id = v_visit.id
     and b.visit_membership_state = 'included'
   order by b.id
   for update;

  -- Recheck the target after taking locks in aggregate-first order. A staff
  -- move that won the race may have attached it to a different visit.
  perform 1
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
   where b.id = p_booking_id
     and b.visit_id = v_visit.id
     and b.status in ('Booked', 'Reconfirmed')
     and b.visit_membership_state = 'included'
     and h.customer_user_id = v_uid;

  if not found then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  if not exists (
    select 1
      from public.bookings b
     where b.visit_id = v_visit.id
       and b.visit_membership_state = 'included'
       and b.status in ('Booked', 'Reconfirmed')
       and b.staff_capacity_override
  ) then
    raise exception 'booking_does_not_require_staff_override_approval'
      using errcode = 'SDR04';
  end if;

  if exists (
    select 1
      from public.bookings b
      join public.dogs d on d.id = b.dog_id
      join public.humans h on h.id = d.human_id
     where b.visit_id = v_visit.id
       and b.visit_membership_state = 'included'
       and (
         b.status not in ('Booked', 'Reconfirmed')
         or h.customer_user_id is distinct from v_uid
       )
  ) then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  select array_agg(b.dog_id order by b.dog_id)
    into v_source_dog_ids
    from public.bookings b
   where b.visit_id = v_visit.id
     and b.visit_membership_state = 'included'
     and b.status in ('Booked', 'Reconfirmed');

  select array_agg((e->>'dog_id')::uuid order by (e->>'dog_id')::uuid)
    into v_requested_dog_ids
    from jsonb_array_elements(p_bookings) e;

  if v_source_dog_ids is distinct from v_requested_dog_ids then
    raise exception 'replacement_visit_mismatch'
      using errcode = 'SDC04';
  end if;

  v_destination_hash :=
    smarter_dog_private.destination_hash(p_booking_date, p_bookings);

  select *
    into v_existing
    from public.booking_change_requests
   where source_visit_id = v_visit.id
     and status in ('pending_staff', 'waiting_customer')
   order by received_at desc, id
   limit 1
   for update;

  if found then
    if v_existing.reason_code = 'staff_capacity_override'
       and v_existing.target_booking_id = p_booking_id
       and v_existing.requested_booking_date = p_booking_date
       and v_existing.requested_slot_assignments = p_bookings
       and v_existing.requested_destination_hash = v_destination_hash
       and v_existing.customer_message = v_reason then
      return jsonb_build_object(
        'request_id', v_existing.id,
        'status', v_existing.status,
        'replayed', true
      );
    end if;

    raise exception 'reschedule_request_already_pending'
      using errcode = 'SDR02';
  end if;

  insert into public.booking_change_requests (
    source_visit_id,
    human_id,
    target_booking_id,
    kind,
    channel,
    reason_code,
    status,
    requested_at,
    customer_message,
    requested_booking_date,
    requested_slot_assignments,
    requested_destination_hash,
    source_revision
  ) values (
    v_visit.id,
    v_visit.human_id,
    p_booking_id,
    'reschedule',
    'website',
    'staff_capacity_override',
    'pending_staff',
    statement_timestamp(),
    v_reason,
    p_booking_date,
    p_bookings,
    v_destination_hash,
    v_visit.row_revision
  )
  returning id into v_request_id;

  select trim(concat_ws(' ', h.name, h.surname))
    into v_human_name
    from public.humans h
   where h.id = v_visit.human_id;

  select
    string_agg(d.name, ', ' order by d.name),
    string_agg(distinct b.slot, ', ' order by b.slot)
    into v_source_dog_names, v_source_slots
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
   where b.visit_id = v_visit.id
     and b.visit_membership_state = 'included'
     and b.status in ('Booked', 'Reconfirmed');

  select string_agg(distinct e->>'slot', ', ' order by e->>'slot')
    into v_requested_slots
    from jsonb_array_elements(p_bookings) e;

  select coalesce(max(t.sort_order), -1) + 1
    into v_sort_order
    from public.salon_todos t;

  insert into public.salon_todos (
    text,
    done,
    sort_order,
    human_id,
    kind,
    booking_change_request_id
  ) values (
    'Review ' || coalesce(nullif(v_human_name, ''), 'customer')
      || '''s reschedule request: '
      || coalesce(v_source_dog_names, 'booking')
      || ' from ' || to_char(v_visit.booking_date, 'Dy DD Mon')
      || ' at ' || coalesce(v_source_slots, 'unknown time')
      || ' to ' || to_char(p_booking_date, 'Dy DD Mon')
      || ' at ' || coalesce(v_requested_slots, 'unknown time'),
    false,
    v_sort_order,
    v_visit.human_id,
    'reschedule_request',
    v_request_id
  );

  return jsonb_build_object(
    'request_id', v_request_id,
    'status', 'pending_staff',
    'replayed', false
  );
end;
$$;

comment on function public.request_customer_override_reschedule(
  uuid, jsonb, date, text
) is
  'Customer-owned request command for staff-capacity-override visits in Booked or Reconfirmed. Records the immutable preferred destination and creates one staff to-do without changing any booking row.';

revoke all on function public.request_customer_override_reschedule(
  uuid, jsonb, date, text
) from public, anon, service_role;
grant execute on function public.request_customer_override_reschedule(
  uuid, jsonb, date, text
) to authenticated;


-- Staff approval must see the same Booked or Reconfirmed source rows the
-- request command accepts. Only that status filter changes. Denial still
-- leaves the diary untouched.

create or replace function public.decide_customer_override_reschedule_request(
  p_request_id uuid,
  p_decision text,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
  v_source_visit_id uuid;
  v_visit public.booking_visits%rowtype;
  v_request public.booking_change_requests%rowtype;
  v_booking_ids uuid[];
  v_source_dog_ids uuid[];
  v_requested_dog_ids uuid[];
  v_element jsonb;
  v_booking_id uuid;
  v_updated_count integer := 0;
  v_new_visit_id uuid;
begin
  perform smarter_dog_private.require_staff();

  if p_request_id is null or p_decision not in ('approve', 'deny') then
    raise exception 'decision_must_be_approve_or_deny'
      using errcode = '22023';
  end if;

  if v_reason is null or char_length(v_reason) > 500 then
    raise exception 'decision_reason_must_be_1_to_500_characters'
      using errcode = '22023';
  end if;

  select source_visit_id
    into v_source_visit_id
    from public.booking_change_requests
   where id = p_request_id;

  if not found then
    raise exception 'unknown_reschedule_request' using errcode = 'SDR03';
  end if;

  select *
    into v_visit
    from public.booking_visits
   where id = v_source_visit_id
   for update;

  select *
    into v_request
    from public.booking_change_requests
   where id = p_request_id
   for update;

  if v_request.status in ('accepted', 'declined') then
    if (p_decision = 'approve' and v_request.status = 'accepted')
       or (p_decision = 'deny' and v_request.status = 'declined') then
      return jsonb_build_object(
        'request_id', v_request.id,
        'decision', p_decision,
        'status', v_request.status,
        'replayed', true
      );
    end if;
    raise exception 'reschedule_request_already_decided'
      using errcode = 'SDR03';
  end if;

  if v_request.status <> 'pending_staff'
     or v_request.kind <> 'reschedule'
     or v_request.reason_code <> 'staff_capacity_override'
     or v_request.target_booking_id is null then
    raise exception 'unknown_reschedule_request' using errcode = 'SDR03';
  end if;

  -- Denial never touches the diary, so staff may safely close a request even
  -- when the source changed after the customer sent it.
  if p_decision = 'deny' then
    update public.booking_change_requests
       set status = 'declined',
           decided_at = statement_timestamp(),
           decided_by = auth.uid(),
           decision_reason = v_reason,
           revision = revision + 1
     where id = p_request_id;

    update public.salon_todos
       set done = true,
           updated_at = statement_timestamp()
     where booking_change_request_id = p_request_id;

    return jsonb_build_object(
      'request_id', p_request_id,
      'decision', p_decision,
      'status', 'declined',
      'replayed', false
    );
  end if;

  select
    array_agg(source.id order by source.id),
    array_agg(source.dog_id order by source.dog_id)
    into v_booking_ids, v_source_dog_ids
    from (
      select b.id, b.dog_id
        from public.bookings b
       where b.visit_id = v_request.source_visit_id
         and b.visit_membership_state = 'included'
         and b.status in ('Booked', 'Reconfirmed')
       order by b.id
       for update
    ) source;

  select array_agg((e->>'dog_id')::uuid order by (e->>'dog_id')::uuid)
    into v_requested_dog_ids
    from jsonb_array_elements(v_request.requested_slot_assignments) e;

  if v_visit.id is null
     or v_visit.lifecycle_state <> 'active'
     or v_visit.row_revision <> v_request.source_revision
     or v_booking_ids is null
     or not (v_request.target_booking_id = any(v_booking_ids))
     or v_source_dog_ids is distinct from v_requested_dog_ids
     or not exists (
       select 1
         from public.bookings b
        where b.id = any(v_booking_ids)
          and b.staff_capacity_override
     ) then
    raise exception 'reschedule_request_source_changed'
      using errcode = 'SDR03';
  end if;

  for v_element in
    select value from jsonb_array_elements(v_request.requested_slot_assignments)
  loop
    select b.id
      into v_booking_id
      from public.bookings b
     where b.id = any(v_booking_ids)
       and b.dog_id = (v_element->>'dog_id')::uuid;

    if not found then
      raise exception 'reschedule_request_source_changed'
        using errcode = 'SDR03';
    end if;

    update public.bookings
       set booking_date = v_request.requested_booking_date,
           slot = v_element->>'slot',
           service = trim(v_element->>'service'),
           staff_capacity_override = true
     where id = v_booking_id;

    v_updated_count := v_updated_count + 1;
  end loop;

  if v_updated_count <> cardinality(v_booking_ids) then
    raise exception 'reschedule_request_source_changed'
      using errcode = 'SDR03';
  end if;

  select b.visit_id
    into v_new_visit_id
    from public.bookings b
   where b.id = v_request.target_booking_id;

  update public.booking_change_requests
     set status = 'accepted',
         proposed_visit_id = v_new_visit_id,
         decided_at = statement_timestamp(),
         decided_by = auth.uid(),
         decision_reason = v_reason,
         revision = revision + 1
   where id = p_request_id;

  update public.salon_todos
     set done = true,
         updated_at = statement_timestamp()
   where booking_change_request_id = p_request_id;

  return jsonb_build_object(
    'request_id', p_request_id,
    'decision', p_decision,
    'status', 'accepted',
    'replayed', false
  );
end;
$$;

comment on function public.decide_customer_override_reschedule_request(
  uuid, text, text
) is
  'Staff-only atomic decision for an override reschedule request. Denial leaves the diary untouched; approval moves every original booking row in place and reapplies staff_capacity_override.';

revoke all on function public.decide_customer_override_reschedule_request(
  uuid, text, text
) from public, anon, service_role;
grant execute on function public.decide_customer_override_reschedule_request(
  uuid, text, text
) to authenticated;

commit;
