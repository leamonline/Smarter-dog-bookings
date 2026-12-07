-- Migration: reconfirmed_status_cancel_reschedule
-- Accept 'Reconfirmed' alongside 'Booked' in customer cancellation, WhatsApp
-- cancellation, and WhatsApp atomic reschedule RPCs.
--
-- After day-before reminder confirmation moves a booking to 'Reconfirmed',
-- customers and WhatsApp manage-booking flows must still be able to cancel
-- or reschedule that booking. The same-day classifier in 20261124200000
-- already expects old.status in ('Booked', 'Reconfirmed'); these RPCs still
-- filtered strictly on 'Booked'.

set local lock_timeout = '5s';

create or replace function smarter_dog_private.cancel_booking_impl(
  p_booking_id uuid,
  p_reason text,
  p_enforce_notice boolean
)
returns table (
  target_booking_id uuid,
  booking_group_id uuid,
  cancelled_booking_ids uuid[],
  cancelled_count integer,
  cancelled_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_human_id uuid;
  v_group_id uuid;
  v_booking_date date;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
  v_scope_count integer;
  v_owned_count integer;
  v_booked_count integer;
  v_target_scope_matches boolean;
  v_booking_ids uuid[];
  v_earliest_start timestamp without time zone;
  v_settings jsonb := '{}'::jsonb;
  v_settings_count integer;
  v_hours_value jsonb;
  v_action_allowed boolean;
  v_min_cancellation_hours numeric := 24;
  v_cancelled_count integer;
  v_cancelled_at timestamptz := now();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if p_booking_id is null then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  if v_reason is null or char_length(v_reason) > 500 then
    raise exception 'cancellation_reason_must_be_1_to_500_characters'
      using errcode = '22023';
  end if;

  select h.id
    into v_human_id
    from public.humans h
   where h.customer_user_id = v_uid
   limit 1;

  if v_human_id is null then
    raise exception 'no_linked_human' using errcode = '28000';
  end if;

  -- BEGIN: durable cancellation receipt replay
  -- A committed receipt belongs to the authenticated customer, exact target
  -- and normalised reason. Return it before reconstructing current group
  -- membership so later regrouping or deletion cannot shrink the original ID
  -- set. A currently reactivated or differently cancelled target suppresses
  -- replay so a new lifecycle cannot be mistaken for the old cancellation.
  select
    r.booking_group_id,
    r.cancelled_booking_ids,
    r.cancelled_count,
    r.cancelled_at
  into
    booking_group_id,
    cancelled_booking_ids,
    cancelled_count,
    cancelled_at
  from smarter_dog_private.customer_cancellation_receipts r
  where r.customer_user_id = v_uid
    and r.target_booking_id = p_booking_id
    and r.cancel_reason = v_reason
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
          and current_target.status in ('Cancelled', 'No-show')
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
    target_booking_id := p_booking_id;
    return next;
    return;
  end if;
  -- END: durable cancellation receipt replay

  -- Resolve only an owned target. A missing target and another customer's
  -- target deliberately produce the same non-disclosing outcome.
  select b.group_id, b.booking_date
    into v_group_id, v_booking_date
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
   where b.id = p_booking_id
     and d.human_id = v_human_id;

  if not found then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  -- Serialise cancellation attempts for one stored visit. Recurring staff
  -- bookings reuse group_id across dates, so the visit key includes the
  -- target date as well as its group (or singleton target) identifier.
  perform pg_advisory_xact_lock(
    hashtextextended(
      'customer_booking_cancellation|'
        || coalesce(v_group_id, p_booking_id)::text
        || '|'
        || v_booking_date::text,
      0
    )
  );

  -- Lock every scoped row in deterministic order before checking status or
  -- ownership. Revalidation after the advisory lock closes the gap between
  -- resolving the target and taking row locks.
  perform b.id
    from public.bookings b
   where (v_group_id is not null
          and b.group_id = v_group_id
          and b.booking_date = v_booking_date)
      or (v_group_id is null and b.id = p_booking_id)
   order by b.id
   for update;

  -- Ownership lives on dogs, not bookings. Hold those rows as well so a staff
  -- merge cannot reassign a scoped dog after validation but before mutation.
  perform d.id
    from public.dogs d
    join public.bookings b on b.dog_id = d.id
   where (v_group_id is not null
          and b.group_id = v_group_id
          and b.booking_date = v_booking_date)
      or (v_group_id is null and b.id = p_booking_id)
   order by d.id
   for update of d;

  select
    count(*)::integer,
    count(*) filter (where d.human_id = v_human_id)::integer,
    count(*) filter (where b.status in ('Booked', 'Reconfirmed'))::integer,
    coalesce(
      bool_or(
        b.id = p_booking_id
        and b.group_id is not distinct from v_group_id
        and b.booking_date is not distinct from v_booking_date
      ),
      false
    ),
    coalesce(array_agg(b.id order by b.id), '{}'::uuid[]),
    min(b.booking_date + b.slot::time)
  into
    v_scope_count,
    v_owned_count,
    v_booked_count,
    v_target_scope_matches,
    v_booking_ids,
    v_earliest_start
  from public.bookings b
  left join public.dogs d on d.id = b.dog_id
  where (v_group_id is not null
         and b.group_id = v_group_id
         and b.booking_date = v_booking_date)
     or (v_group_id is null and b.id = p_booking_id);

  if v_scope_count < 1
     or not v_target_scope_matches
     or v_owned_count <> v_scope_count
     or v_earliest_start is null then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  if v_booked_count <> v_scope_count then
    -- A duplicate request can begin before the first transaction commits and
    -- therefore miss the early replay lookup. The shared visit lock above
    -- makes the committed receipt visible here before returning failure.
    select
      r.booking_group_id,
      r.cancelled_booking_ids,
      r.cancelled_count,
      r.cancelled_at
    into
      booking_group_id,
      cancelled_booking_ids,
      cancelled_count,
      cancelled_at
    from smarter_dog_private.customer_cancellation_receipts r
    where r.customer_user_id = v_uid
      and r.target_booking_id = p_booking_id
      and r.cancel_reason = v_reason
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
            and current_target.status in ('Cancelled', 'No-show')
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
      target_booking_id := p_booking_id;
      return next;
      return;
    end if;

    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  select count(*)::integer,
         coalesce(
           (array_agg(sc.settings order by sc.id))[1],
           '{}'::jsonb
         )
    into v_settings_count, v_settings
    from public.salon_config sc;

  if v_settings_count > 1 then
    raise exception 'online_cancellation_disabled'
      using errcode = 'SDC01',
            detail = 'salon_config_not_singleton',
            hint = 'contact_staff';
  end if;

  if v_settings_count = 0 or jsonb_typeof(v_settings) <> 'object' then
    v_settings := '{}'::jsonb;
  end if;

  select case
           when p_enforce_notice then s.allow_customer_rescheduling
           else s.allow_customer_cancellations
         end
    into v_action_allowed
    from public.booking_policy_settings s;

  if not found then
    raise exception 'online_cancellation_disabled'
      using errcode = 'SDC01',
            detail = 'booking_policy_settings_missing',
            hint = 'contact_staff';
  end if;

  if not v_action_allowed then
    if p_enforce_notice then
      raise exception 'online_rescheduling_disabled'
        using errcode = 'SDR05',
              detail = 'customerPortal.allowRescheduling=false',
              hint = 'contact_staff';
    end if;
    raise exception 'online_cancellation_disabled'
      using errcode = 'SDC01',
            detail = 'customerPortal.allowCancellations=false',
            hint = 'contact_staff';
  end if;

  v_hours_value := v_settings -> 'minCancellationHours';
  if jsonb_typeof(v_hours_value) = 'number'
     and (v_hours_value #>> '{}') ~ '^[0-9]+([.][0-9]+)?$' then
    begin
      v_min_cancellation_hours := (v_hours_value #>> '{}')::numeric;
      if v_min_cancellation_hours > 876000 then
        v_min_cancellation_hours := 24;
      end if;
    exception
      when numeric_value_out_of_range or invalid_text_representation then
        v_min_cancellation_hours := 24;
    end;
  end if;

  if p_enforce_notice and (now() at time zone 'Europe/London')
       > v_earliest_start - (v_min_cancellation_hours * interval '1 hour') then
    raise exception 'cancellation_deadline_passed'
      using errcode = 'SDC02', hint = 'contact_staff';
  end if;

  if not p_enforce_notice and (now() at time zone 'Europe/London') >= v_earliest_start then
    raise exception 'appointment_already_started' using errcode = 'SDC03';
  end if;

  update public.bookings b
     set status = 'Cancelled',
         cancellation_cause = case when p_enforce_notice then 'reschedule' else 'customer' end,
         cancel_reason = v_reason
   where b.id = any(v_booking_ids)
     and b.status in ('Booked', 'Reconfirmed');

  get diagnostics v_cancelled_count = row_count;

  if v_cancelled_count <> v_scope_count then
    raise exception 'booking_not_cancellable' using errcode = 'SDC03';
  end if;

  insert into smarter_dog_private.customer_cancellation_receipts (
    customer_user_id,
    target_booking_id,
    booking_group_id,
    cancel_reason,
    cancelled_booking_ids,
    cancelled_count,
    cancelled_at
  ) values (
    v_uid,
    p_booking_id,
    v_group_id,
    v_reason,
    v_booking_ids,
    v_cancelled_count,
    v_cancelled_at
  );

  target_booking_id := p_booking_id;
  booking_group_id := v_group_id;
  cancelled_booking_ids := v_booking_ids;
  cancelled_count := v_cancelled_count;
  cancelled_at := v_cancelled_at;
  return next;
end;
$$;

revoke all on function smarter_dog_private.cancel_booking_impl(uuid,text,boolean)
  from public, anon, authenticated, service_role;

create or replace function public.reschedule_whatsapp_booking_group(
  p_bookings             jsonb,
  p_booking_date         date,
  p_human_id             uuid,
  p_old_group_id         uuid    default null,
  p_old_booking_id       uuid    default null,
  p_expected_old_ids     uuid[]  default null,
  p_reason               text    default 'Rescheduled via WhatsApp',
  p_flow_token           text    default null,
  p_expected_old_date    date    default null,
  p_expected_old_slot    text    default null,
  p_expected_services    jsonb   default null,
  p_expected_old_snapshot jsonb  default null
)
returns table (
  new_booking_ids       uuid[],
  cancelled_booking_ids uuid[],
  replayed              boolean
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_token                 text := p_flow_token;
  v_reason                text := left(coalesce(p_reason, 'Rescheduled via WhatsApp'), 500);
  v_request_hash          text;
  v_canonical_bookings    jsonb;
  v_canonical_snapshot    jsonb;
  v_canonical_ids         uuid[];
  v_prior_hash            text;
  v_prior_new_ids         uuid[];
  v_prior_cancelled_ids   uuid[];
  v_session_human_id      uuid;
  v_session_type          text;
  v_session_status        text;
  v_session_expires_at    timestamptz;
  v_anchor_booking_id     uuid;
  v_anchor_group_id       uuid;
  v_source_group_id       uuid;
  v_source_date           date;
  v_scope_count           integer;
  v_owned_count           integer;
  v_booked_count          integer;
  v_anchor_count          integer;
  v_expected_count        integer;
  v_old_ids               uuid[];
  v_old_dog_ids           uuid[];
  v_replacement_dog_ids   uuid[];
  v_live_snapshot         jsonb;
  v_live_slot             text;
  v_live_services         jsonb;
  v_cancelled_ids         uuid[];
  v_created_ids           uuid[];
  v_lock_keys             text[];
  v_lock_key              text;
  v_updated_count         integer;
begin
  if p_human_id is null then
    raise exception 'human_id is required' using errcode = '22023';
  end if;
  if p_flow_token is null or btrim(p_flow_token) = '' then
    raise exception 'flow_token is required' using errcode = '22023';
  end if;
  if p_old_group_id is null and p_old_booking_id is null then
    raise exception 'the old visit must be identified by group id or booking id'
      using errcode = '22023';
  end if;
  if p_bookings is null or jsonb_typeof(p_bookings) <> 'array' then
    raise exception 'bookings payload must be a JSON array'
      using errcode = '22023';
  end if;
  if p_expected_old_ids is null then
    raise exception 'expected_old_ids is required'
      using errcode = '22023';
  end if;
  if cardinality(p_expected_old_ids) = 0 then
    raise exception 'expected_old_ids must not be empty'
      using errcode = '22023';
  end if;
  if p_expected_old_snapshot is null then
    raise exception 'expected_old_snapshot is required'
      using errcode = '22023';
  end if;
  if jsonb_typeof(p_expected_old_snapshot) <> 'array' then
    raise exception 'expected old snapshot must be a JSON array'
      using errcode = '22023';
  end if;
  if jsonb_array_length(p_expected_old_snapshot) = 0 then
    raise exception 'expected_old_snapshot must not be empty'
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

  select coalesce(jsonb_agg(e order by
           coalesce(e->>'dog_id', ''),
           coalesce(e->>'slot', ''),
           coalesce(e->>'service', ''),
           e::text), '[]'::jsonb)
    into v_canonical_bookings
    from jsonb_array_elements(p_bookings) e;

  select coalesce(array_agg(id order by id), '{}'::uuid[])
    into v_canonical_ids
    from unnest(coalesce(p_expected_old_ids, '{}'::uuid[])) id;

  select coalesce(jsonb_agg(e order by
           coalesce(e->>'booking_id', ''), e::text), '[]'::jsonb)
    into v_canonical_snapshot
    from jsonb_array_elements(coalesce(p_expected_old_snapshot, '[]'::jsonb)) e;

  v_request_hash := md5(jsonb_build_object(
    'version', 2,
    'bookings', v_canonical_bookings,
    'booking_date', p_booking_date,
    'human_id', p_human_id,
    'old_group_id', p_old_group_id,
    'old_booking_id', p_old_booking_id,
    'expected_old_ids', v_canonical_ids,
    'reason', v_reason,
    'expected_old_date', p_expected_old_date,
    'expected_old_slot', p_expected_old_slot,
    'expected_services', p_expected_services,
    'expected_old_snapshot', v_canonical_snapshot
  )::text);

  -- 1. Token advisory lock.
  perform pg_advisory_xact_lock(
    hashtextextended('wa_resched|' || v_token, 0)
  );

  -- 2. Flow session row lock and identity/type binding.
  select fs.human_id, fs.flow_type, fs.status, fs.expires_at
    into v_session_human_id, v_session_type, v_session_status, v_session_expires_at
    from public.whatsapp_flow_sessions fs
   where fs.flow_token = v_token
   for update;

  if not found
     or v_session_human_id is distinct from p_human_id
     or v_session_type is distinct from 'cancel_reschedule' then
    raise exception 'reschedule_flow_session_mismatch' using errcode = 'P0002';
  end if;

  select r.request_hash, r.new_booking_ids, r.cancelled_booking_ids
    into v_prior_hash, v_prior_new_ids, v_prior_cancelled_ids
    from public.whatsapp_reschedule_receipts r
   where r.flow_token = v_token;

  if found then
    if v_prior_hash <> v_request_hash then
      raise exception 'reschedule_idempotency_conflict' using errcode = 'P0002';
    end if;
    new_booking_ids := v_prior_new_ids;
    cancelled_booking_ids := v_prior_cancelled_ids;
    replayed := true;
    return next;
    return;
  end if;

  if v_session_status = 'completed' then
    raise exception 'reschedule_already_completed' using errcode = 'P0002',
      detail = 'this completed Flow receipt has been pruned';
  end if;
  if v_session_status <> 'active' or v_session_expires_at <= now() then
    raise exception 'reschedule_flow_session_mismatch' using errcode = 'P0002';
  end if;

  if p_old_booking_id is not null then
    select b.id, b.group_id, b.booking_date
      into v_anchor_booking_id, v_anchor_group_id, v_source_date
      from public.bookings b
     where b.id = p_old_booking_id;
  elsif cardinality(v_canonical_ids) > 0 then
    select b.id, b.group_id, b.booking_date
      into v_anchor_booking_id, v_anchor_group_id, v_source_date
      from unnest(v_canonical_ids) expected(id)
      join public.bookings b on b.id = expected.id
     where p_old_group_id is null or b.group_id = p_old_group_id
     order by b.id
     limit 1;
  elsif jsonb_array_length(v_canonical_snapshot) > 0 then
    select b.id, b.group_id, b.booking_date
      into v_anchor_booking_id, v_anchor_group_id, v_source_date
      from jsonb_array_elements(v_canonical_snapshot) snap
      join public.bookings b on b.id = nullif(snap->>'booking_id', '')::uuid
     where p_old_group_id is null or b.group_id = p_old_group_id
     order by b.id
     limit 1;
  elsif p_expected_old_date is not null then
    select b.id, b.group_id, b.booking_date
      into v_anchor_booking_id, v_anchor_group_id, v_source_date
      from public.bookings b
     where b.group_id = p_old_group_id
       and b.booking_date = p_expected_old_date
     order by b.id
     limit 1;
  else
    select b.id, b.group_id, b.booking_date
      into v_anchor_booking_id, v_anchor_group_id, v_source_date
      from public.bookings b
     where b.group_id = p_old_group_id
     order by b.booking_date, b.id
     limit 1;
  end if;

  if v_anchor_booking_id is null then
    raise exception 'reschedule_old_visit_unavailable' using errcode = 'P0002';
  end if;
  v_source_group_id := coalesce(p_old_group_id, v_anchor_group_id);

  -- 3. Exact group-or-booking + source-date membership advisory lock.
  perform pg_advisory_xact_lock(
    hashtextextended(
      'customer_booking_cancellation|'
        || coalesce(v_source_group_id, v_anchor_booking_id)::text
        || '|'
        || v_source_date::text,
      0
    )
  );

  -- 4. Deterministic booking locks over the entire scope.
  perform b.id
    from public.bookings b
   where (v_source_group_id is not null
          and b.group_id = v_source_group_id
          and b.booking_date = v_source_date)
      or (v_source_group_id is null and b.id = v_anchor_booking_id)
   order by b.id
   for update;

  -- 5. Deterministic dog locks.
  perform d.id
    from public.dogs d
   where d.id in (
     select b.dog_id
       from public.bookings b
      where (v_source_group_id is not null
             and b.group_id = v_source_group_id
             and b.booking_date = v_source_date)
         or (v_source_group_id is null and b.id = v_anchor_booking_id)
   )
   order by d.id
   for update;

  select
    count(*)::integer,
    count(*) filter (where d.human_id = p_human_id)::integer,
    count(*) filter (where b.status in ('Booked', 'Reconfirmed'))::integer,
    count(*) filter (
      where b.id = v_anchor_booking_id
        and b.group_id is not distinct from v_anchor_group_id
        and b.booking_date = v_source_date
    )::integer,
    coalesce(array_agg(b.id order by b.id), '{}'::uuid[]),
    coalesce(array_agg(b.dog_id order by b.dog_id), '{}'::uuid[]),
    coalesce(jsonb_agg(
      jsonb_build_object(
        'booking_id', b.id,
        'dog_id', b.dog_id,
        'booking_date', b.booking_date,
        'slot', b.slot,
        'service', b.service
      ) order by b.id
    ), '[]'::jsonb),
    min(b.slot),
    coalesce(jsonb_object_agg(b.dog_id::text, b.service), '{}'::jsonb)
    into
      v_scope_count,
      v_owned_count,
      v_booked_count,
      v_anchor_count,
      v_old_ids,
      v_old_dog_ids,
      v_live_snapshot,
      v_live_slot,
      v_live_services
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
   where (v_source_group_id is not null
          and b.group_id = v_source_group_id
          and b.booking_date = v_source_date)
      or (v_source_group_id is null and b.id = v_anchor_booking_id);

  if v_scope_count = 0
     or v_owned_count <> v_scope_count
     or v_booked_count <> v_scope_count
     or v_anchor_count <> 1
     or (p_old_group_id is not null
         and v_anchor_group_id is distinct from p_old_group_id) then
    raise exception 'reschedule_old_visit_unavailable' using errcode = 'P0002';
  end if;

  if p_expected_old_ids is not null
     and v_old_ids is distinct from v_canonical_ids then
    raise exception 'reschedule_old_visit_changed' using errcode = 'P0002';
  end if;
  if p_expected_old_date is not null
     and v_source_date is distinct from p_expected_old_date then
    raise exception 'reschedule_old_visit_changed' using errcode = 'P0002';
  end if;
  if p_expected_old_slot is not null
     and v_live_slot is distinct from p_expected_old_slot then
    raise exception 'reschedule_old_visit_changed' using errcode = 'P0002';
  end if;
  if p_expected_services is not null
     and v_live_services is distinct from p_expected_services then
    raise exception 'reschedule_old_visit_changed' using errcode = 'P0002';
  end if;
  if p_expected_old_snapshot is not null
     and v_live_snapshot is distinct from v_canonical_snapshot then
    raise exception 'reschedule_old_visit_changed' using errcode = 'P0002';
  end if;

  select coalesce(array_agg((e->>'dog_id')::uuid order by (e->>'dog_id')::uuid),
                  '{}'::uuid[])
    into v_replacement_dog_ids
    from jsonb_array_elements(p_bookings) e;

  if cardinality(v_old_dog_ids) <> v_expected_count
     or cardinality(v_replacement_dog_ids) <> v_expected_count
     or cardinality(array(select distinct unnest(v_replacement_dog_ids)))
          <> v_expected_count
     or v_old_dog_ids is distinct from v_replacement_dog_ids then
    raise exception 'reschedule_replacement_dog_mismatch'
      using errcode = 'P0002';
  end if;

  -- 6. Old and destination capacity locks in one sorted order.
  select array_agg(distinct key order by key)
    into v_lock_keys
    from (
      select b.booking_date::text || '|' || b.slot as key
        from public.bookings b
       where b.id = any(v_old_ids)
      union
      select p_booking_date::text || '|' || (e->>'slot')
        from jsonb_array_elements(p_bookings) e
       where nullif(e->>'slot', '') is not null
    ) locks;

  if v_lock_keys is not null then
    foreach v_lock_key in array v_lock_keys loop
      perform pg_advisory_xact_lock(hashtextextended(v_lock_key, 0));
    end loop;
  end if;

  set constraints notify_booking_cancelled_trigger deferred;

  with cancelled as (
    update public.bookings b
       set status = 'Cancelled',
           cancel_reason = v_reason
     where b.id = any(v_old_ids)
       and b.status in ('Booked', 'Reconfirmed')
    returning b.id
  )
  select coalesce(array_agg(id order by id), '{}'::uuid[])
    into v_cancelled_ids
    from cancelled;

  if v_cancelled_ids is distinct from v_old_ids then
    raise exception 'reschedule_old_visit_unavailable' using errcode = 'P0002';
  end if;

  select coalesce(array_agg(created.id order by created.id), '{}'::uuid[])
    into v_created_ids
    from public.create_whatsapp_booking_group(
      p_bookings,
      p_booking_date,
      p_human_id
    ) created;

  if cardinality(v_created_ids) <> v_expected_count
     or cardinality(array(select distinct unnest(v_created_ids)))
          <> v_expected_count then
    raise exception 'reschedule_replacement_booking_count_mismatch'
      using errcode = 'P0002';
  end if;

  set constraints notify_booking_cancelled_trigger immediate;

  insert into public.whatsapp_reschedule_receipts (
    flow_token,
    request_hash,
    new_booking_ids,
    cancelled_booking_ids
  ) values (
    v_token,
    v_request_hash,
    v_created_ids,
    v_cancelled_ids
  );

  update public.whatsapp_flow_sessions fs
     set status = 'completed',
         booking_id = v_created_ids[1],
         updated_at = now()
   where fs.flow_token = v_token
     and fs.human_id = p_human_id
     and fs.flow_type = 'cancel_reschedule'
     and fs.status = 'active';
  get diagnostics v_updated_count = row_count;

  if v_updated_count <> 1 then
    raise exception 'reschedule_flow_session_mismatch' using errcode = 'P0002';
  end if;

  new_booking_ids := v_created_ids;
  cancelled_booking_ids := v_cancelled_ids;
  replayed := false;
  return next;
end;
$$;

comment on function public.reschedule_whatsapp_booking_group(
  jsonb, date, uuid, uuid, uuid, uuid[], text, text, date, text, jsonb, jsonb
) is
  'Service-role WhatsApp reschedule command. Binds a nonblank token to an active cancel_reschedule session, freezes exact group/date membership and dog ownership, verifies the reviewed snapshot and exact replacement dog set, then atomically cancels, creates, receipts and completes the Flow.';

revoke all on function public.reschedule_whatsapp_booking_group(
  jsonb, date, uuid, uuid, uuid, uuid[], text, text, date, text, jsonb, jsonb
) from public, anon, authenticated;
grant execute on function public.reschedule_whatsapp_booking_group(
  jsonb, date, uuid, uuid, uuid, uuid[], text, text, date, text, jsonb, jsonb
) to service_role;

-- WhatsApp cancel RPCs: accept both Booked and Reconfirmed.
create or replace function public.cancel_whatsapp_booking_group(
  p_group_id uuid,
  p_human_id uuid,
  p_reason   text default 'Customer cancelled via WhatsApp'
)
returns table (cancelled_count int, booking_ids uuid[], group_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_human_id is null then
    raise exception 'human_id is required' using errcode = '22023';
  end if;
  if p_group_id is null then
    raise exception 'group_id is required' using errcode = '22023';
  end if;

  if (select count(distinct b.booking_date) from public.bookings b join public.dogs d on d.id=b.dog_id where b.group_id=p_group_id and d.human_id=p_human_id and b.status in ('Booked', 'Reconfirmed')) > 1 then
    raise exception 'ambiguous_recurring_group' using errcode='22023';
  end if;

  with cancelled as (
    update public.bookings b
       set status = 'Cancelled',
           cancellation_cause = 'customer',
           cancel_reason = left(coalesce(p_reason, 'Customer cancelled via WhatsApp'), 500)
      from public.dogs d
     where b.dog_id = d.id
       and d.human_id = p_human_id
       and b.group_id = p_group_id
       and b.status in ('Booked', 'Reconfirmed')
       and (select min(x.booking_date+x.slot::time) from public.bookings x where x.booking_date=b.booking_date and ((b.group_id is not null and x.group_id=b.group_id) or (b.group_id is null and x.id=b.id))) > (now() at time zone 'Europe/London')
    returning b.id
  )
  select count(*)::int, coalesce(array_agg(id), '{}'::uuid[]), p_group_id
    into cancelled_count, booking_ids, group_id
    from cancelled;

  return next;
end;
$$;

comment on function public.cancel_whatsapp_booking_group(uuid, uuid, text) is
  'Service-role WhatsApp cancel: cancels every Booked or Reconfirmed row in p_group_id owned by p_human_id (ownership via dogs.human_id), sets cancel_reason, lets notify_on_booking_cancelled fire. Returns (cancelled_count, booking_ids, group_id) — a 0 count means nothing was cancellable and the caller must NOT treat it as success.';

create or replace function public.cancel_whatsapp_booking_by_id(
  p_booking_id uuid,
  p_human_id   uuid,
  p_reason     text default 'Customer cancelled via WhatsApp'
)
returns table (cancelled_count int, booking_ids uuid[], group_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_group_id uuid;
  v_booking_date date;
begin
  if p_human_id is null then
    raise exception 'human_id is required' using errcode = '22023';
  end if;
  if p_booking_id is null then
    raise exception 'booking_id is required' using errcode = '22023';
  end if;

  select b.group_id, b.booking_date into v_group_id, v_booking_date from public.bookings b where b.id = p_booking_id;

  with cancelled as (
    update public.bookings b
       set status = 'Cancelled',
           cancellation_cause = 'customer',
           cancel_reason = left(coalesce(p_reason, 'Customer cancelled via WhatsApp'), 500)
      from public.dogs d
     where b.dog_id = d.id
       and d.human_id = p_human_id
       and b.status in ('Booked', 'Reconfirmed')
       and (select min(x.booking_date+x.slot::time) from public.bookings x where x.booking_date=b.booking_date and ((b.group_id is not null and x.group_id=b.group_id) or (b.group_id is null and x.id=b.id))) > (now() at time zone 'Europe/London')
       and b.booking_date = v_booking_date
       and (
         (v_group_id is not null and b.group_id = v_group_id)
         or (v_group_id is null and b.id = p_booking_id)
       )
    returning b.id
  )
  select count(*)::int, coalesce(array_agg(id), '{}'::uuid[]), v_group_id
    into cancelled_count, booking_ids, group_id
    from cancelled;

  return next;
end;
$$;

comment on function public.cancel_whatsapp_booking_by_id(uuid, uuid, text) is
  'Service-role WhatsApp cancel by booking id: resolves the booking''s group (whole-visit) and cancels every Booked or Reconfirmed row in it owned by p_human_id. Returns (cancelled_count, booking_ids, group_id). Used by apply-customer-confirm (confirm-buttons cancel) and the reschedule cancel-old step.';

revoke all on function public.cancel_whatsapp_booking_group(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.cancel_whatsapp_booking_by_id(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.cancel_whatsapp_booking_group(uuid, uuid, text) to service_role;
grant execute on function public.cancel_whatsapp_booking_by_id(uuid, uuid, text) to service_role;

create or replace function public.cancel_whatsapp_booking_group_for_reschedule(
  p_group_id uuid,
  p_human_id uuid,
  p_reason   text default 'Customer cancelled via WhatsApp'
)
returns table (cancelled_count int, booking_ids uuid[], group_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_human_id is null then
    raise exception 'human_id is required' using errcode = '22023';
  end if;
  if p_group_id is null then
    raise exception 'group_id is required' using errcode = '22023';
  end if;

  if (select count(distinct b.booking_date) from public.bookings b join public.dogs d on d.id=b.dog_id where b.group_id=p_group_id and d.human_id=p_human_id and b.status in ('Booked', 'Reconfirmed')) > 1 then
    raise exception 'ambiguous_recurring_group' using errcode='22023';
  end if;

  with cancelled as (
    update public.bookings b
       set status = 'Cancelled',
           cancellation_cause = 'reschedule',
           cancel_reason = left(coalesce(p_reason, 'Customer cancelled via WhatsApp'), 500)
      from public.dogs d
     where b.dog_id = d.id
       and d.human_id = p_human_id
       and b.group_id = p_group_id
       and b.status in ('Booked', 'Reconfirmed')
    returning b.id
  )
  select count(*)::int, coalesce(array_agg(id), '{}'::uuid[]), p_group_id
    into cancelled_count, booking_ids, group_id
    from cancelled;

  return next;
end;
$$;

comment on function public.cancel_whatsapp_booking_group_for_reschedule(uuid, uuid, text) is
  'Service-role WhatsApp cancel for reschedule: cancels every Booked or Reconfirmed row in p_group_id owned by p_human_id (ownership via dogs.human_id), sets cancel_reason, lets notify_on_booking_cancelled fire. Returns (cancelled_count, booking_ids, group_id) — a 0 count means nothing was cancellable and the caller must NOT treat it as success.';

create or replace function public.cancel_whatsapp_booking_by_id_for_reschedule(
  p_booking_id uuid,
  p_human_id   uuid,
  p_reason     text default 'Customer cancelled via WhatsApp'
)
returns table (cancelled_count int, booking_ids uuid[], group_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_group_id uuid;
  v_booking_date date;
begin
  if p_human_id is null then
    raise exception 'human_id is required' using errcode = '22023';
  end if;
  if p_booking_id is null then
    raise exception 'booking_id is required' using errcode = '22023';
  end if;

  select b.group_id, b.booking_date into v_group_id, v_booking_date from public.bookings b where b.id = p_booking_id;

  with cancelled as (
    update public.bookings b
       set status = 'Cancelled',
           cancellation_cause = 'reschedule',
           cancel_reason = left(coalesce(p_reason, 'Customer cancelled via WhatsApp'), 500)
      from public.dogs d
     where b.dog_id = d.id
       and d.human_id = p_human_id
       and b.status in ('Booked', 'Reconfirmed')
       and b.booking_date = v_booking_date
       and (
         (v_group_id is not null and b.group_id = v_group_id)
         or (v_group_id is null and b.id = p_booking_id)
       )
    returning b.id
  )
  select count(*)::int, coalesce(array_agg(id), '{}'::uuid[]), v_group_id
    into cancelled_count, booking_ids, group_id
    from cancelled;

  return next;
end;
$$;

comment on function public.cancel_whatsapp_booking_by_id_for_reschedule(uuid, uuid, text) is
  'Service-role WhatsApp cancel by booking id for reschedule: resolves the booking''s group (whole-visit) and cancels every Booked or Reconfirmed row in it owned by p_human_id. Returns (cancelled_count, booking_ids, group_id). Used by apply-customer-confirm (confirm-buttons cancel) and the reschedule cancel-old step.';

revoke all on function public.cancel_whatsapp_booking_group_for_reschedule(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.cancel_whatsapp_booking_by_id_for_reschedule(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.cancel_whatsapp_booking_group_for_reschedule(uuid, uuid, text) to service_role;
grant execute on function public.cancel_whatsapp_booking_by_id_for_reschedule(uuid, uuid, text) to service_role;
