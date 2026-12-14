-- ============================================================
-- Emergency Closure & Priority Rebooking — Milestone 2
-- Private Reservation Enforcement, Availability Filtering & Commands
--
-- Enforces server-side private replacement-date reservations on:
--   1. public.bookings (BEFORE INSERT OR UPDATE trigger)
--   2. public.booking_change_requests (BEFORE INSERT OR UPDATE trigger)
--   3. Ordinary customer availability RPCs:
--        - public.get_open_days(date, date)
--        - public.get_immediate_slots()
--        - public.get_small_medium_availability(date, date)
--        - public.get_large_dog_day_availability(date, date)
--
-- Also defines:
--   * Customer invitation/rebooking/decline RPCs (service_role only, invoked
--     by the rate-limited Edge Function using SHA-256 token hashes):
--       - public.emergency_rebooking_rate_limit(text, integer, integer)
--       - public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid, uuid)
--       - public.emergency_rebooking_resolve_invitation(text, boolean)
--       - public.emergency_rebooking_submit_choice(text, text, jsonb)
--   * Staff operational RPCs (authenticated + public.is_staff()):
--       - public.staff_emergency_rebook_visit(...)
--       - public.staff_resolve_emergency_visit(...)
--       - public.staff_mark_emergency_visit_manual_assistance(...)
--       - public.staff_approve_emergency_notifications(...)
--       - public.staff_retry_or_reconcile_emergency_notification(...)
--   * Notification delivery worker RPC (service_role only):
--       - public.emergency_rebooking_delivery(uuid, text, jsonb)
-- ============================================================

begin;

set local lock_timeout = '5s';

-- ── 1. Server-side reservation enforcement triggers ──────────────────

create or replace function smarter_dog_private.enforce_emergency_reservation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reserved_closure_id uuid;
begin
  -- Staff keep full operational latitude (explicitly authorised manual work).
  if coalesce(public.is_staff(), false) then
    return new;
  end if;

  -- Terminal rows (Cancelled / No-show) free seats and never require reservation access.
  if not public.booking_occupies_seat(new.status) then
    return new;
  end if;

  -- Existing active bookings already on the replacement date remain editable
  -- (e.g. customer confirmation, reminder updates) as long as they stay on that
  -- date and were already occupying a seat.
  if tg_op = 'UPDATE'
     and old.booking_date is not distinct from new.booking_date
     and public.booking_occupies_seat(old.status) then
    return new;
  end if;

  select r.closure_id
    into v_reserved_closure_id
    from public.emergency_closure_reservations r
   where r.reserved_date = new.booking_date
     and r.status = 'active'
   limit 1;

  if v_reserved_closure_id is not null then
    if not exists (
      select 1
        from smarter_dog_private.emergency_rebooking_claims c
       where c.txid = txid_current()
         and c.closure_id = v_reserved_closure_id
         and c.dog_id = new.dog_id
         and c.target_date = new.booking_date
    ) then
      raise exception 'That date is currently closed for online booking'
        using errcode = 'P0001',
              detail = 'calendar_closed',
              hint = 'emergency_reserved';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function smarter_dog_private.enforce_emergency_reservation()
  from public, anon, authenticated, service_role;

drop trigger if exists trg_enforce_emergency_reservation on public.bookings;
drop trigger if exists a_enforce_emergency_reservation on public.bookings;
create trigger a_enforce_emergency_reservation
  before insert or update of booking_date, status on public.bookings
  for each row execute function smarter_dog_private.enforce_emergency_reservation();

create or replace function smarter_dog_private.guard_change_request_emergency_reserved()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(public.is_staff(), false) then
    return new;
  end if;

  if new.requested_booking_date is not null
     and exists (
       select 1
         from public.emergency_closure_reservations r
        where r.reserved_date = new.requested_booking_date
          and r.status = 'active'
     ) then
    raise exception 'That date is currently closed for online booking'
      using errcode = 'P0001',
            detail = 'calendar_closed',
            hint = 'emergency_reserved';
  end if;

  return new;
end;
$$;

revoke all on function smarter_dog_private.guard_change_request_emergency_reserved()
  from public, anon, authenticated, service_role;

drop trigger if exists trg_guard_change_request_emergency_reserved on public.booking_change_requests;
create trigger trg_guard_change_request_emergency_reserved
  before insert or update of requested_booking_date on public.booking_change_requests
  for each row execute function smarter_dog_private.guard_change_request_emergency_reserved();

-- ── 2. Hide actively reserved dates from ordinary customer availability ─

create or replace function public.get_open_days(p_start date, p_end date)
returns table(setting_date date, is_open boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_start is null or p_end is null then
    raise exception 'get_open_days: start and end are required';
  end if;
  if p_end < p_start then
    raise exception 'get_open_days: end must be on or after start';
  end if;
  if public.booking_policy_runtime() = 'active' then
    perform smarter_dog_private.assert_customer_range('get_open_days', p_start, p_end);
  else
    -- 28-day wizard window + headroom for grouped multi-dog flows.
    -- Anything bigger smells like scraping the closure calendar.
    if p_end - p_start > 92 then
      raise exception 'get_open_days: range too wide (max 92 days)';
    end if;
  end if;

  return query
  with reserved as (
    select r.reserved_date
      from public.emergency_closure_reservations r
     where r.status = 'active'
       and r.reserved_date between p_start and p_end
  ),
  ds_rows as (
    select d.setting_date, d.is_open
      from day_settings d
     where d.setting_date between p_start and p_end
  )
  select coalesce(ds.setting_date, r.reserved_date) as setting_date,
         case when r.reserved_date is not null then false else ds.is_open end as is_open
    from ds_rows ds
    full outer join reserved r on r.reserved_date = ds.setting_date
   order by 1;
end;
$$;

revoke all on function public.get_open_days(date, date) from public;
revoke all on function public.get_open_days(date, date) from anon;
revoke all on function public.get_open_days(date, date) from authenticated;
grant execute on function public.get_open_days(date, date) to authenticated;

create or replace function public.get_immediate_slots()
returns table (setting_date date, slot text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_today date      := ((now() at time zone 'Europe/London'))::date;
  v_now   timestamp := (now() at time zone 'Europe/London');
begin
  -- Iterates the per-date grid (canonical + today's sanitised extra_slots),
  -- so a flagged extra slot reaches the portal and Flow. Malformed
  -- extra_slots values never appear (active_slots_for filters them), and
  -- flags on slots outside the grid are ignored.
  return query
  select ds.setting_date, a.slot
    from day_settings ds
    cross join unnest(active_slots_for(v_today)) as a(slot)
   where ds.setting_date = v_today
     and a.slot = any (coalesce(ds.immediate_slots, '{}'::text[]))
     and coalesce(ds.is_open, extract(isodow from v_today) in (1, 2, 3))
     -- Emergency Rebooking: a date reserved for displaced customers is never
     -- offered here until the closure releases it.
     and not exists (
       select 1
         from public.emergency_closure_reservations r
        where r.reserved_date = v_today
          and r.status = 'active'
     )
     and not (coalesce(ds.overrides -> a.slot ->> '0', '') = 'blocked'
          and coalesce(ds.overrides -> a.slot ->> '1', '') = 'blocked')
     and v_now <= (ds.setting_date + a.slot::time - interval '30 minutes')
   order by a.slot;
end;
$$;

revoke all on function public.get_immediate_slots() from public, anon, authenticated, service_role;
grant execute on function public.get_immediate_slots() to authenticated, service_role;

create or replace function public.get_small_medium_availability(
  p_from date,
  p_to   date
)
returns table (booking_date date, slot text)
language sql
stable
security definer
set search_path = public
as $$
  with days as (
    select d::date as d
      from generate_series(p_from, p_to, interval '1 day') as g(d)
  ),
  day_info as (
    select d.d as day_date,
           ds.is_open,
           coalesce(ds.overrides, '{}'::jsonb) as overrides,
           coalesce(ds.immediate_slots, '{}'::text[]) as immediate_slots
      from days d
      left join day_settings ds on ds.setting_date = d.d
  ),
  open_days as (
    select day_date, overrides, immediate_slots
      from day_info
     where coalesce(
             is_open,
             extract(isodow from day_date) in (1, 2, 3)  -- Mon=1, Tue=2, Wed=3
           ) = true
       -- Emergency Rebooking: a date reserved for displaced customers is never
       -- offered here until the closure releases it.
       and not exists (
         select 1
           from public.emergency_closure_reservations r
          where r.reserved_date = day_date
            and r.status = 'active'
       )
  ),
  daily_cap as (
    -- Same read as the trigger: first salon_config row, 14 when unset.
    select coalesce((select sc.daily_dog_cap from salon_config sc limit 1), 14) as cap
  ),
  slot_grid as (
    -- The whole per-date grid, for every day: the 2-2-1 ceiling of a slot
    -- depends on its neighbours, extra slots included (as in the trigger).
    select od.day_date, od.overrides, od.immediate_slots,
           s.slot, s.idx::integer as idx
      from open_days od
      cross join lateral unnest(active_slots_for(od.day_date))
             with ordinality as s(slot, idx)
  ),
  usage as (
    select sg.day_date, sg.overrides, sg.immediate_slots, sg.slot, sg.idx,
           public.get_seats_used(sg.day_date, sg.slot) as seats_used
      from slot_grid sg
  ),
  day_state as (
    select u.day_date,
           array_agg(u.seats_used order by u.idx) as used_arr,
           public.has_large_dog(u.day_date, '12:00', null) as early_close,
           (select count(*)
              from bookings b
             where b.booking_date = u.day_date
               and public.booking_occupies_seat(b.status)) as dogs_booked
      from usage u
     group by u.day_date
  ),
  slot_state as (
    select u.day_date,
           u.slot,
           u.immediate_slots,
           u.seats_used,
           ds.dogs_booked,
           -- Ceiling for this slot, built in the trigger's order: 2-2-1, then
           -- early close, then staff-blocked seats (malformed legacy rows are
           -- skipped by the key/value shape guards, as in get_blocked_seats).
           greatest(
             case
               when u.slot = '13:00' and ds.early_close then 0
               else get_max_seats_for_slot(u.idx, ds.used_arr)
             end
             - (
               select count(*)
                 from jsonb_each_text(coalesce(u.overrides -> u.slot, '{}'::jsonb)) as seat(k, v)
                where seat.k ~ '^[0-9]+$'
                  and seat.v = 'blocked'
             )::integer,
             0
           ) as slot_cap,
           -- A small/medium dog cannot share a slot a large dog fills.
           (
             public.is_large_dog_slot(u.slot)
             and not public.large_dog_can_share(u.slot)
             and public.has_large_dog(u.day_date, u.slot, null)
           ) as large_fills_slot
      from usage u
      join day_state ds on ds.day_date = u.day_date
  )
  select ss.day_date, ss.slot
    from slot_state ss
    cross join daily_cap dc
   where ss.seats_used + get_seats_needed('small', ss.slot) <= ss.slot_cap
     and not ss.large_fills_slot
     and ss.dogs_booked < dc.cap
     -- Offered grid: today uses the per-date grid so flagged extra slots can
     -- surface (the same-day predicate below still requires the flag); future
     -- days offer the canonical grid only, by design.
     and (
       ss.day_date = ((now() at time zone 'Europe/London'))::date
       or ss.slot = any (active_slots())
     )
     -- Same-day rule (mirrors validate_booking_calendar): today only on a
     -- staff-flagged slot with 30+ minutes to go; past days never. Slots come
     -- from active_slots()/active_slots_for(), both strict HH:MM, so the
     -- ::time cast cannot throw.
     and (
       ss.day_date > ((now() at time zone 'Europe/London'))::date
       or (
         ss.day_date = ((now() at time zone 'Europe/London'))::date
         and ss.slot = any (ss.immediate_slots)
         and (now() at time zone 'Europe/London') <= (ss.day_date + ss.slot::time - interval '30 minutes')
       )
     )
   order by ss.day_date, ss.slot;
$$;

revoke all on function public.get_small_medium_availability(date, date) from public, anon, authenticated;
grant execute on function public.get_small_medium_availability(date, date) to service_role;

create or replace function public.get_large_dog_day_availability(
  p_from date,
  p_to   date
)
returns table (booking_date date, has_capacity boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_day   date;
  v_today date      := ((now() at time zone 'Europe/London'))::date;
  v_now   timestamp := (now() at time zone 'Europe/London');
begin
  for v_day in
    with days as (
      select g::date as d
        from generate_series(p_from, p_to, interval '1 day') as g
    )
    select d.d
      from days d
      left join day_settings ds on ds.setting_date = d.d
     where coalesce(
             ds.is_open,
             extract(isodow from d.d) in (1, 2, 3)  -- Mon=1, Tue=2, Wed=3
           ) = true
       -- Emergency Rebooking: a date reserved for displaced customers is never
       -- offered here until the closure releases it.
       and not exists (
         select 1
           from public.emergency_closure_reservations r
          where r.reserved_date = d.d
            and r.status = 'active'
       )
       -- Same-day rule (mirrors validate_booking_calendar): today counts
       -- only when at least one staff-flagged slot is still 30+ minutes
       -- away. Iterate the canonical grid and membership-test the flag
       -- array, so a junk immediate_slots value can never break a cast.
       and (
         d.d > v_today
         or (
           d.d = v_today
           and exists (
             select 1
               from unnest(active_slots()) as a(slot)
              where a.slot = any (coalesce(ds.immediate_slots, '{}'::text[]))
                and v_now <= (d.d + a.slot::time - interval '30 minutes')
           )
         )
       )
  loop
    booking_date := v_day;
    has_capacity := large_dog_can_fit_on_day(v_day);
    return next;
  end loop;
  return;
end;
$$;

revoke all on function public.get_large_dog_day_availability(date, date) from public, anon, authenticated;
grant execute on function public.get_large_dog_day_availability(date, date) to service_role;

-- ── 3. Customer invitation & portal RPCs (service_role only) ─────────

create or replace function public.emergency_rebooking_rate_limit(
  p_bucket text,
  p_window_seconds integer,
  p_max_attempts integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_bucket text := nullif(btrim(coalesce(p_bucket, '')), '');
  v_window integer := greatest(1, least(coalesce(p_window_seconds, 60), 3600));
  v_max integer := greatest(1, least(coalesce(p_max_attempts, 20), 1000));
  v_cutoff timestamptz := now() - make_interval(secs => v_window);
  v_count integer;
begin
  if v_bucket is null or char_length(v_bucket) > 200 then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('emergency_rebook_rl|' || v_bucket, 0));

  delete from smarter_dog_private.emergency_rebooking_rate_limits
   where bucket = v_bucket
     and attempted_at < v_cutoff;

  select count(*)::integer
    into v_count
    from smarter_dog_private.emergency_rebooking_rate_limits
   where bucket = v_bucket
     and attempted_at >= v_cutoff;

  if v_count >= v_max then
    return false;
  end if;

  insert into smarter_dog_private.emergency_rebooking_rate_limits (bucket)
  values (v_bucket);

  return true;
end;
$$;

revoke all on function public.emergency_rebooking_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.emergency_rebooking_rate_limit(text, integer, integer)
  to service_role;

create or replace function public.emergency_rebooking_issue_invitation(
  p_affected_visit_id uuid,
  p_token_hash text,
  p_ttl_hours integer default 168,
  p_actor_type text default 'system',
  p_actor_id uuid default null,
  p_recipient_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_visit public.emergency_closure_visits%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_ttl integer := greatest(1, least(coalesce(p_ttl_hours, 168), 720));
  v_inv_id uuid;
  v_recipient_id uuid;
begin
  if p_affected_visit_id is null or p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid_invitation_parameters' using errcode = '22023';
  end if;
  if p_actor_type not in ('staff', 'system') then
    raise exception 'invalid_invitation_actor' using errcode = '22023';
  end if;

  select *
    into v_visit
    from public.emergency_closure_visits v
   where v.id = p_affected_visit_id
   for update;

  if not found then
    raise exception 'affected_visit_not_found' using errcode = 'P0002';
  end if;

  select *
    into v_closure
    from public.emergency_closures c
   where c.id = v_visit.closure_id
   for update;

  if v_closure.status <> 'active' or v_visit.resolution_status = 'resolved' then
    raise exception 'invitation_target_not_active' using errcode = '22023';
  end if;

  -- A link goes only to the visit's owner or to someone this closure was
  -- told to notify about it.
  v_recipient_id := coalesce(p_recipient_id, v_visit.human_id);
  if v_recipient_id <> v_visit.human_id and not exists (
    select 1
      from smarter_dog_private.emergency_rebooking_notifications n
     where n.affected_visit_id = v_visit.id
       and n.recipient_id = v_recipient_id
  ) then
    raise exception 'invitation_recipient_not_notified' using errcode = '22023';
  end if;

  -- A new link replaces only the same person's earlier link for this visit.
  update smarter_dog_private.emergency_rebooking_invitations
     set status = 'revoked',
         revoked_at = now(),
         revoked_reason = 'superseded'
   where affected_visit_id = p_affected_visit_id
     and recipient_id = v_recipient_id
     and status = 'active';

  insert into smarter_dog_private.emergency_rebooking_invitations (
    closure_id,
    affected_visit_id,
    human_id,
    recipient_id,
    token_hash,
    status,
    expires_at
  ) values (
    v_visit.closure_id,
    v_visit.id,
    v_visit.human_id,
    v_recipient_id,
    p_token_hash,
    'active',
    now() + make_interval(hours => v_ttl)
  )
  returning id into v_inv_id;

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, actor_id, payload
  ) values (
    v_visit.closure_id,
    v_visit.id,
    'invitation_issued',
    p_actor_type,
    p_actor_id,
    jsonb_build_object('invitationId', v_inv_id, 'expiresAt', now() + make_interval(hours => v_ttl))
  );

  return v_inv_id;
end;
$$;

revoke all on function public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid, uuid)
  to service_role;

create or replace function public.emergency_rebooking_resolve_invitation(
  p_token_hash text,
  p_record_view boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today_ldn date := ((now() at time zone 'Europe/London'))::date;
  v_inv smarter_dog_private.emergency_rebooking_invitations%rowtype;
  v_visit public.emergency_closure_visits%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_human public.humans%rowtype;
  v_daily_cap integer;
  v_dates jsonb := '[]'::jsonb;
  v_lines jsonb;
  v_res record;
  v_ds public.day_settings%rowtype;
  v_is_holiday boolean;
  v_occ jsonb;
  v_overrides jsonb;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return jsonb_build_object('status', 'unavailable');
  end if;

  select *
    into v_inv
    from smarter_dog_private.emergency_rebooking_invitations inv
   where inv.token_hash = p_token_hash
   for update;

  if not found then
    return jsonb_build_object('status', 'unavailable');
  end if;

  select * into v_visit from public.emergency_closure_visits v where v.id = v_inv.affected_visit_id;
  select * into v_closure from public.emergency_closures c where c.id = v_inv.closure_id;
  select * into v_human from public.humans h where h.id = v_inv.human_id;

  if not found then
    return jsonb_build_object('status', 'unavailable');
  end if;

  -- Rebooked visit confirmation (safe to show only for the consumed/resolved visit)
  if v_visit.resolution_status = 'resolved'
     and v_visit.displacement_state in ('rebooked_by_customer', 'rebooked_by_staff')
     and v_inv.status in ('consumed', 'active', 'revoked')
     and v_inv.revoked_reason is distinct from 'manual_revoke' then
    return jsonb_build_object(
      'status', 'rebooked',
      'closureDate', v_closure.closure_date,
      'reasonCode', v_closure.reason_code,
      'customerFirstName', coalesce(nullif(btrim(v_human.name), ''), 'there'),
      'originalLines', v_visit.original_lines,
      'replacementDate', v_visit.replacement_date,
      'replacementSlots', coalesce(v_visit.replacement_slots, '{}'::text[]),
      'displacementState', v_visit.displacement_state
    );
  end if;

  if v_inv.status <> 'active' or v_inv.expires_at <= now() or v_closure.status <> 'active' then
    return jsonb_build_object('status', 'unavailable');
  end if;

  if v_visit.resolution_status = 'resolved' then
    return jsonb_build_object('status', 'unavailable');
  end if;

  if v_visit.resolution_status = 'none_suitable' then
    return jsonb_build_object(
      'status', 'declined',
      'closureDate', v_closure.closure_date,
      'reasonCode', v_closure.reason_code,
      'customerFirstName', coalesce(nullif(btrim(v_human.name), ''), 'there'),
      'originalLines', v_visit.original_lines
    );
  end if;

  if coalesce(p_record_view, true) then
    update smarter_dog_private.emergency_rebooking_invitations
       set last_viewed_at = now(),
           view_count = view_count + 1
     where id = v_inv.id;

    insert into public.emergency_closure_events (
      closure_id, affected_visit_id, event_type, actor_type, payload
    ) values (
      v_closure.id,
      v_visit.id,
      'invitation_viewed',
      'customer_invitation',
      jsonb_build_object('invitationId', v_inv.id)
    );
  end if;

  select coalesce((select sc.daily_dog_cap from public.salon_config sc limit 1), 14)
    into v_daily_cap;

  -- Enrich original lines with live dog eligibility flags (size, pregnant)
  select coalesce(
    jsonb_agg(
      (
        line || jsonb_build_object(
          'dogName', d.name,
          'breed', d.breed,
          'authoritativeSize', d.size,
          'isPregnant', d.is_pregnant,
          'currentStatus', coalesce(b.status, 'Booked')
        )
      )
      order by line->>'slot', line->>'bookingId'
    ),
    '[]'::jsonb
  )
  into v_lines
  from jsonb_array_elements(v_visit.original_lines) line
  join public.dogs d on d.id = (line->>'dogId')::uuid
  left join public.bookings b on b.id = (line->>'bookingId')::uuid;

  for v_res in
    select r.*
      from public.emergency_closure_reservations r
     where r.closure_id = v_closure.id
       and r.status = 'active'
     order by r.position
  loop
    if v_res.reserved_date <= v_today_ldn then
      continue;
    end if;

    select * into v_ds from public.day_settings ds where ds.setting_date = v_res.reserved_date;
    if not smarter_dog_private.holiday_day_is_open(v_res.reserved_date, v_ds.is_open) then
      continue;
    end if;

    select exists (
      select 1
        from public.salon_holidays h
       where h.enabled
         and v_res.reserved_date >= h.closed_from
         and v_res.reserved_date < h.reopens_on
    )
    into v_is_holiday;

    if v_is_holiday then
      continue;
    end if;

    select coalesce(
      jsonb_agg(jsonb_build_object('slot', b.slot, 'size', b.size) order by b.slot),
      '[]'::jsonb
    )
    into v_occ
    from public.bookings b
    where b.booking_date = v_res.reserved_date
      and public.booking_occupies_seat(b.status);

    select coalesce(
      jsonb_object_agg(
        slot_kv.slot_key,
        (
          select coalesce(jsonb_object_agg(seat.k, 'blocked'), '{}'::jsonb)
          from jsonb_each_text(slot_kv.seats_json) seat(k, v)
          where seat.k ~ '^[0-9]+$' and seat.v = 'blocked'
        )
      ),
      '{}'::jsonb
    )
    into v_overrides
    from jsonb_each(coalesce(v_ds.overrides, '{}'::jsonb)) slot_kv(slot_key, seats_json)
    where jsonb_typeof(slot_kv.seats_json) = 'object';

    v_dates := v_dates || jsonb_build_array(
      jsonb_build_object(
        'date', v_res.reserved_date,
        'activeSlots', to_jsonb(public.active_slots()),
        'occupancy', v_occ,
        'overrides', v_overrides
      )
    );
  end loop;

  return jsonb_build_object(
    'status', 'active',
    'closureId', v_closure.id,
    'affectedVisitId', v_visit.id,
    'closureDate', v_closure.closure_date,
    'reasonCode', v_closure.reason_code,
    'expiresAt', v_inv.expires_at,
    'customerFirstName', coalesce(nullif(btrim(v_human.name), ''), 'there'),
    'blockedSlots', coalesce(v_human.blocked_slots, '{}'::text[]),
    'dailyDogCap', v_daily_cap,
    'lines', v_lines,
    'reservedDates', v_dates
  );
end;
$$;

revoke all on function public.emergency_rebooking_resolve_invitation(text, boolean)
  from public, anon, authenticated;
grant execute on function public.emergency_rebooking_resolve_invitation(text, boolean)
  to service_role;

-- One to-do per displaced visit. Closure activation already gave each visit
-- an open "Rearrange ..." closure task; a follow-up (customer declined every
-- date, or staff flagged manual assistance) rewrites that task's text rather
-- than adding a second to-do for the same dog. Only when no open closure task
-- exists is a separate emergency_rebooking_followup to-do created. Text is
-- the one closure-task field the guard lets change; identity and done stay
-- with the guarded commands.
create or replace function smarter_dog_private.emergency_rebooking_followup_todo(
  p_visit public.emergency_closure_visits,
  p_closure_date date,
  p_text text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_todo_id uuid;
begin
  if p_visit.followup_todo_id is not null then
    return p_visit.followup_todo_id;
  end if;

  update public.salon_todos t
     set text = p_text,
         updated_at = statement_timestamp()
   where t.kind = 'closure_rearrangement'
     and t.booking_visit_id = p_visit.original_visit_id
     and t.closure_date = p_closure_date
     and not t.done
  returning t.id into v_todo_id;

  if v_todo_id is not null then
    return v_todo_id;
  end if;

  insert into public.salon_todos (
    text, done, sort_order, human_id, kind
  ) values (
    p_text,
    false,
    coalesce((select max(t.sort_order) from public.salon_todos t), -1) + 1,
    p_visit.human_id,
    'emergency_rebooking_followup'
  )
  returning id into v_todo_id;

  return v_todo_id;
end;
$$;

revoke all on function smarter_dog_private.emergency_rebooking_followup_todo(public.emergency_closure_visits, date, text)
  from public, anon, authenticated, service_role;

create or replace function public.emergency_rebooking_submit_choice(
  p_token_hash text,
  p_action text,
  p_input jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today_ldn date := ((now() at time zone 'Europe/London'))::date;
  v_inv smarter_dog_private.emergency_rebooking_invitations%rowtype;
  v_visit public.emergency_closure_visits%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_existing_receipt smarter_dog_private.emergency_rebooking_receipts%rowtype;
  v_idempotency_key text;
  v_target_date date;
  v_allocations jsonb;
  v_fingerprint text;
  v_slot_list text[];
  v_lock_slot text;
  v_res_id uuid;
  v_ds public.day_settings%rowtype;
  v_orig_ids uuid[];
  v_alloc_booking_ids uuid[];
  v_alloc_dog_ids uuid[];
  v_expected_dog_ids uuid[];
  v_elem jsonb;
  v_orig public.bookings%rowtype;
  v_dog public.dogs%rowtype;
  v_dog_size text;
  v_group_id uuid;
  v_new_id uuid;
  v_new_ids uuid[] := '{}'::uuid[];
  v_new_slots text[] := '{}'::text[];
  v_replacement_visit_id uuid;
  v_auto_released boolean := false;
  v_receipt jsonb;
  v_note text;
  v_todo_id uuid;
  v_dog_names text;
  v_human_name text;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invitation_unavailable' using errcode = 'P0002';
  end if;

  if p_action is null or p_action not in ('rebook', 'decline_dates') then
    raise exception 'invalid_emergency_rebooking_action' using errcode = '22023';
  end if;

  -- Lookup invitation first to obtain closure & visit IDs so we lock in the
  -- global lock hierarchy (closure -> reservation -> visit -> destination -> bookings -> dogs).
  select *
    into v_inv
    from smarter_dog_private.emergency_rebooking_invitations inv
   where inv.token_hash = p_token_hash;

  if not found then
    raise exception 'invitation_unavailable' using errcode = 'P0002';
  end if;

  if p_action = 'decline_dates' then
    select * into v_closure from public.emergency_closures where id = v_inv.closure_id for update;
    select * into v_visit from public.emergency_closure_visits where id = v_inv.affected_visit_id for update;
    select * into v_inv from smarter_dog_private.emergency_rebooking_invitations where id = v_inv.id for update;

    if v_inv.status <> 'active' or v_inv.expires_at <= now() or v_closure.status <> 'active'
       or v_visit.resolution_status = 'resolved' then
      raise exception 'invitation_unavailable' using errcode = 'P0002';
    end if;

    v_note := nullif(left(btrim(coalesce(p_input->>'note', '')), 500), '');

    if v_visit.resolution_status = 'none_suitable' then
      return jsonb_build_object(
        'status', 'declined',
        'replayed', true,
        'followupTodoId', v_visit.followup_todo_id,
        'closureAutoReleased', false
      );
    end if;

    select string_agg(d.name, ', ' order by d.name)
      into v_dog_names
      from public.dogs d
     where d.id = any (v_visit.dog_ids);

    select nullif(btrim(concat_ws(' ', h.name, h.surname)), '')
      into v_human_name
      from public.humans h
     where h.id = v_visit.human_id;

    v_todo_id := smarter_dog_private.emergency_rebooking_followup_todo(
      v_visit,
      v_closure.closure_date,
      'Emergency closure (' || to_char(v_closure.closure_date, 'Dy DD Mon') || '): '
        || coalesce(v_dog_names, 'Dog')
        || coalesce(' (' || v_human_name || ')', '')
        || ' — none of the offered dates work'
        || coalesce(': ' || v_note, '')
    );

    update public.emergency_closure_visits
       set displacement_state = 'declined_dates',
           resolution_status = 'none_suitable',
           resolution_note = coalesce(v_note, resolution_note),
           followup_todo_id = v_todo_id,
           customer_responded_at = now()
     where id = v_visit.id;

    insert into public.emergency_closure_events (
      closure_id, affected_visit_id, event_type, actor_type, payload
    ) values (
      v_closure.id,
      v_visit.id,
      'customer_declined_dates',
      'customer_invitation',
      jsonb_build_object('followupTodoId', v_todo_id, 'hasNote', v_note is not null)
    );

    return jsonb_build_object(
      'status', 'declined',
      'replayed', false,
      'followupTodoId', v_todo_id,
      'closureAutoReleased', false
    );
  end if;

  -- p_action = 'rebook'
  v_idempotency_key := nullif(btrim(coalesce(p_input->>'idempotencyKey', '')), '');
  if v_idempotency_key is null or char_length(v_idempotency_key) > 128 then
    raise exception 'rebooking_idempotency_key_required' using errcode = '22023';
  end if;

  begin
    v_target_date := (p_input->>'targetDate')::date;
  exception when others then
    raise exception 'invalid_target_date' using errcode = '22023';
  end;

  v_allocations := p_input->'allocations';
  if v_target_date is null or v_allocations is null or jsonb_typeof(v_allocations) <> 'array'
     or jsonb_array_length(v_allocations) < 1 or jsonb_array_length(v_allocations) > 4 then
    raise exception 'invalid_rebooking_allocations' using errcode = '22023';
  end if;

  if exists (
    select 1
      from jsonb_array_elements(v_allocations) e
     where coalesce(e->>'bookingId', '') !~ '^[0-9a-fA-F-]{36}$'
        or coalesce(e->>'dogId', '') !~ '^[0-9a-fA-F-]{36}$'
        or coalesce(e->>'slot', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  ) then
    raise exception 'invalid_rebooking_allocations' using errcode = '22023';
  end if;

  v_fingerprint := md5(jsonb_build_object('targetDate', v_target_date, 'allocations', v_allocations)::text);

  -- Global lock order: closure -> reservation -> visit -> destination slot locks -> original bookings -> dogs -> invitation
  select * into v_closure from public.emergency_closures where id = v_inv.closure_id for update;

  select r.id
    into v_res_id
    from public.emergency_closure_reservations r
   where r.closure_id = v_closure.id
     and r.reserved_date = v_target_date
     and r.status = 'active'
   for update;

  select * into v_visit from public.emergency_closure_visits where id = v_inv.affected_visit_id for update;

  -- Idempotent replay check before mutating anything
  select *
    into v_existing_receipt
    from smarter_dog_private.emergency_rebooking_receipts r
   where r.affected_visit_id = v_visit.id
     and r.idempotency_key = v_idempotency_key;

  if found then
    if v_existing_receipt.request_fingerprint is distinct from v_fingerprint then
      raise exception 'rebooking_idempotency_conflict' using errcode = '22023';
    end if;
    return v_existing_receipt.receipt || jsonb_build_object('replayed', true);
  end if;

  if v_closure.status <> 'active' then
    raise exception 'invitation_unavailable' using errcode = 'P0002';
  end if;

  if v_res_id is null then
    raise exception 'replacement_date_not_authorised_for_closure'
      using errcode = 'P0001', detail = 'calendar_closed', hint = 'emergency_reserved';
  end if;

  if v_target_date <= v_today_ldn then
    raise exception 'Cannot book a date in the past'
      using errcode = 'P0001', detail = 'past_date';
  end if;

  select * into v_ds from public.day_settings ds where ds.setting_date = v_target_date;
  if not smarter_dog_private.holiday_day_is_open(v_target_date, v_ds.is_open)
     or exists (
       select 1 from public.salon_holidays h
       where h.enabled and v_target_date >= h.closed_from and v_target_date < h.reopens_on
     ) then
    raise exception 'The salon is closed on that date'
      using errcode = 'P0001', detail = 'calendar_closed';
  end if;

  if v_visit.resolution_status = 'resolved' then
    raise exception 'affected_visit_already_resolved' using errcode = '40001';
  end if;

  select array_agg(distinct (e->>'slot') order by (e->>'slot'))
    into v_slot_list
    from jsonb_array_elements(v_allocations) e;

  foreach v_lock_slot in array v_slot_list loop
    perform pg_advisory_xact_lock(hashtextextended(v_target_date::text || '|' || v_lock_slot, 0));
  end loop;
  perform pg_advisory_xact_lock(hashtextextended('booking_day_cap|' || v_target_date::text, 0));

  -- Lock original bookings and dogs in deterministic ID order
  perform b.id
    from public.bookings b
   where b.id = any (v_visit.original_booking_ids)
   order by b.id
   for update;

  perform d.id
    from public.dogs d
   where d.id = any (v_visit.dog_ids)
   order by d.id
   for update;

  select * into v_inv from smarter_dog_private.emergency_rebooking_invitations where id = v_inv.id for update;
  if v_inv.status <> 'active' or v_inv.expires_at <= now() then
    raise exception 'invitation_unavailable' using errcode = 'P0002';
  end if;

  -- Exact booking + dog parity with the displaced visit (no missing/extra/foreign dogs)
  select array_agg(id order by id) into v_orig_ids from unnest(v_visit.original_booking_ids) id;
  select array_agg(id order by id) into v_expected_dog_ids from unnest(v_visit.dog_ids) id;
  select
    array_agg((e->>'bookingId')::uuid order by (e->>'bookingId')::uuid),
    array_agg((e->>'dogId')::uuid order by (e->>'dogId')::uuid)
  into v_alloc_booking_ids, v_alloc_dog_ids
  from jsonb_array_elements(v_allocations) e;

  if v_alloc_booking_ids is distinct from v_orig_ids
     or v_alloc_dog_ids is distinct from v_expected_dog_ids
     or cardinality(v_alloc_dog_ids) <> (select count(distinct d) from unnest(v_alloc_dog_ids) d) then
    raise exception 'replacement_visit_mismatch' using errcode = 'SDC04';
  end if;

  -- Confirm every original booking is still active on the closed date
  if exists (
    select 1
      from public.bookings b
     where b.id = any (v_orig_ids)
       and (
         b.booking_date <> v_closure.closure_date
         or coalesce(b.status, 'Booked') not in ('Booked', 'Reconfirmed')
       )
  ) then
    raise exception 'emergency_visit_already_changed' using errcode = '40001';
  end if;

  -- Transaction-local authorisation claim checked by trg_enforce_emergency_reservation
  insert into smarter_dog_private.emergency_rebooking_claims (
    txid, closure_id, affected_visit_id, invitation_id, dog_id, target_date
  )
  select txid_current(), v_closure.id, v_visit.id, v_inv.id, d_id, v_target_date
    from unnest(v_expected_dog_ids) d_id;

  -- Cancel original bookings with cancellation_cause='reschedule' so Square deposits
  -- become carry_pending (carried in-transaction) and standalone cancel messages skip.
  update public.bookings
     set status = 'Cancelled',
         cancellation_cause = 'reschedule',
         cancel_reason = 'Emergency closure rebooking'
   where id = any (v_orig_ids);

  v_group_id := case when cardinality(v_orig_ids) > 1 then gen_random_uuid() else null end;

  for v_elem in select * from jsonb_array_elements(v_allocations) loop
    select * into strict v_orig from public.bookings where id = (v_elem->>'bookingId')::uuid;
    select * into strict v_dog from public.dogs where id = (v_elem->>'dogId')::uuid;

    if v_orig.dog_id <> v_dog.id or v_dog.human_id <> v_visit.human_id then
      raise exception 'replacement_visit_mismatch' using errcode = 'SDC04';
    end if;

    v_dog_size := nullif(btrim(lower(coalesce(v_dog.size, ''))), '');
    if v_dog_size not in ('small', 'medium', 'large') then
      raise exception 'dog_size_unconfirmed' using errcode = '22023', detail = 'dog_size_unconfirmed';
    end if;

    if exists (
      select 1
        from public.bookings b
       where b.dog_id = v_dog.id
         and b.booking_date = v_target_date
         and public.booking_occupies_seat(b.status)
    ) then
      raise exception 'Dog already has an appointment on that date'
        using errcode = 'P0001', detail = 'same_dog_already_booked';
    end if;

    insert into public.bookings (
      booking_date,
      slot,
      dog_id,
      size,
      service,
      status,
      confirmed,
      addons,
      notes,
      pickup_by_id,
      confirmation_channel,
      notify_human_ids,
      price_override,
      payment,
      deposit_required,
      deposit_amount,
      deposit_received_at,
      deposit_reference,
      paid_amount,
      paid_at,
      payment_method,
      group_id,
      source
    ) values (
      v_target_date,
      v_elem->>'slot',
      v_dog.id,
      v_dog_size,
      v_orig.service,
      'Booked',
      false,
      coalesce(v_orig.addons, '{}'::text[]),
      v_orig.notes,
      v_orig.pickup_by_id,
      coalesce(v_orig.confirmation_channel, 'auto'),
      v_orig.notify_human_ids,
      v_orig.price_override,
      coalesce(v_orig.payment, 'Due at Pick-up'),
      coalesce(v_orig.deposit_required, false),
      v_orig.deposit_amount,
      v_orig.deposit_received_at,
      v_orig.deposit_reference,
      v_orig.paid_amount,
      v_orig.paid_at,
      v_orig.payment_method,
      v_group_id,
      'emergency_rebooking'
    )
    returning id into v_new_id;

    -- Preserve already-settled deposit receipt reference/timestamp when stamp_booking_deposit
    -- regenerated deposit_reference for the new date on insert.
    if v_orig.deposit_received_at is not null then
      update public.bookings
         set deposit_received_at = v_orig.deposit_received_at,
             deposit_reference = coalesce(v_orig.deposit_reference, deposit_reference),
             deposit_amount = coalesce(v_orig.deposit_amount, deposit_amount)
       where id = v_new_id;
    end if;

    v_new_ids := array_append(v_new_ids, v_new_id);
    v_new_slots := array_append(v_new_slots, v_elem->>'slot');
  end loop;

  delete from smarter_dog_private.emergency_rebooking_claims where txid = txid_current();

  select b.visit_id
    into v_replacement_visit_id
    from public.bookings b
   where b.id = v_new_ids[1];

  update smarter_dog_private.emergency_rebooking_invitations
     set status = 'consumed',
         consumed_at = now()
   where id = v_inv.id;

  update public.emergency_closure_visits
     set displacement_state = 'rebooked_by_customer',
         resolution_status = 'resolved',
         resolution_outcome = 'customer_rebooked',
         replacement_visit_id = v_replacement_visit_id,
         replacement_booking_ids = v_new_ids,
         replacement_date = v_target_date,
         replacement_slots = v_new_slots,
         resolved_at = now(),
         customer_responded_at = now()
   where id = v_visit.id;

  -- Complete the closure_rearrangement task (and any follow-up task) cleanly
  perform set_config('smarter_dog.closure_task_mutation', 'on', true);
  update public.salon_todos
     set done = true,
         updated_at = statement_timestamp()
   where kind = 'closure_rearrangement'
     and booking_visit_id = v_visit.original_visit_id
     and closure_date = v_closure.closure_date
     and not done;
  perform set_config('smarter_dog.closure_task_mutation', '', true);

  if v_visit.followup_todo_id is not null then
    update public.salon_todos
       set done = true,
           updated_at = statement_timestamp()
     where id = v_visit.followup_todo_id
       and not done;
  end if;

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, payload
  ) values (
    v_closure.id,
    v_visit.id,
    'customer_rebooked',
    'customer_invitation',
    jsonb_build_object(
      'targetDate', v_target_date,
      'slots', v_new_slots,
      'replacementBookingIds', v_new_ids,
      'replacementVisitId', v_replacement_visit_id
    )
  );

  v_auto_released := smarter_dog_private.emergency_rebooking_maybe_auto_release(
    v_closure.id,
    'all_visits_resolved_customer',
    null
  );

  v_receipt := jsonb_build_object(
    'status', 'rebooked',
    'affectedVisitId', v_visit.id,
    'replacementDate', v_target_date,
    'replacementSlots', to_jsonb(v_new_slots),
    'replacementBookingIds', to_jsonb(v_new_ids),
    'replacementVisitId', v_replacement_visit_id,
    'closureAutoReleased', v_auto_released
  );

  insert into smarter_dog_private.emergency_rebooking_receipts (
    closure_id,
    affected_visit_id,
    idempotency_key,
    request_fingerprint,
    target_date,
    replacement_booking_ids,
    replacement_visit_id,
    receipt
  ) values (
    v_closure.id,
    v_visit.id,
    v_idempotency_key,
    v_fingerprint,
    v_target_date,
    v_new_ids,
    v_replacement_visit_id,
    v_receipt
  );

  return v_receipt || jsonb_build_object('replayed', false);
end;
$$;

revoke all on function public.emergency_rebooking_submit_choice(text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.emergency_rebooking_submit_choice(text, text, jsonb)
  to service_role;

-- ── 4. Staff manual rebooking, resolution & notification commands ────

create or replace function public.staff_emergency_rebook_visit(
  p_affected_visit_id uuid,
  p_target_date date,
  p_allocations jsonb,
  p_capacity_override boolean default false,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_visit public.emergency_closure_visits%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_orig_ids uuid[];
  v_alloc_booking_ids uuid[];
  v_alloc_dog_ids uuid[];
  v_expected_dog_ids uuid[];
  v_slot_list text[];
  v_lock_slot text;
  v_elem jsonb;
  v_orig public.bookings%rowtype;
  v_dog public.dogs%rowtype;
  v_dog_size text;
  v_group_id uuid;
  v_new_id uuid;
  v_new_ids uuid[] := '{}'::uuid[];
  v_new_slots text[] := '{}'::text[];
  v_replacement_visit_id uuid;
  v_auto_released boolean := false;
  v_note text := nullif(left(btrim(coalesce(p_note, '')), 1000), '');
begin
  if v_actor is null or not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  if p_affected_visit_id is null or p_target_date is null or p_allocations is null
     or jsonb_typeof(p_allocations) <> 'array'
     or jsonb_array_length(p_allocations) not between 1 and 4 then
    raise exception 'invalid_staff_emergency_rebook_payload' using errcode = '22023';
  end if;

  if exists (
    select 1
      from jsonb_array_elements(p_allocations) e
     where coalesce(e->>'bookingId', '') !~ '^[0-9a-fA-F-]{36}$'
        or coalesce(e->>'dogId', '') !~ '^[0-9a-fA-F-]{36}$'
        or coalesce(e->>'slot', '') = ''
  ) then
    raise exception 'invalid_staff_emergency_rebook_payload' using errcode = '22023';
  end if;

  select * into v_visit from public.emergency_closure_visits where id = p_affected_visit_id;
  if not found then
    raise exception 'affected_visit_not_found' using errcode = 'P0002';
  end if;

  select * into v_closure from public.emergency_closures where id = v_visit.closure_id for update;
  select * into strict v_visit from public.emergency_closure_visits where id = p_affected_visit_id for update;

  if v_closure.status <> 'active' or v_visit.resolution_status = 'resolved' then
    raise exception 'affected_visit_already_resolved' using errcode = '40001';
  end if;

  if p_target_date = v_closure.closure_date then
    raise exception 'cannot_rebook_onto_closed_date' using errcode = '22023';
  end if;

  select array_agg(distinct (e->>'slot') order by (e->>'slot'))
    into v_slot_list
    from jsonb_array_elements(p_allocations) e;

  foreach v_lock_slot in array v_slot_list loop
    perform pg_advisory_xact_lock(hashtextextended(p_target_date::text || '|' || v_lock_slot, 0));
  end loop;

  perform b.id
    from public.bookings b
   where b.id = any (v_visit.original_booking_ids)
   order by b.id
   for update;

  perform d.id
    from public.dogs d
   where d.id = any (v_visit.dog_ids)
   order by d.id
   for update;

  select array_agg(id order by id) into v_orig_ids from unnest(v_visit.original_booking_ids) id;
  select array_agg(id order by id) into v_expected_dog_ids from unnest(v_visit.dog_ids) id;
  select
    array_agg((e->>'bookingId')::uuid order by (e->>'bookingId')::uuid),
    array_agg((e->>'dogId')::uuid order by (e->>'dogId')::uuid)
  into v_alloc_booking_ids, v_alloc_dog_ids
  from jsonb_array_elements(p_allocations) e;

  if v_alloc_booking_ids is distinct from v_orig_ids
     or v_alloc_dog_ids is distinct from v_expected_dog_ids then
    raise exception 'replacement_visit_mismatch' using errcode = 'SDC04';
  end if;

  if exists (
    select 1
      from public.bookings b
     where b.id = any (v_orig_ids)
       and (
         b.booking_date <> v_closure.closure_date
         or coalesce(b.status, 'Booked') not in ('Booked', 'Reconfirmed')
       )
  ) then
    raise exception 'emergency_visit_already_changed' using errcode = '40001';
  end if;

  update public.bookings
     set status = 'Cancelled',
         cancellation_cause = 'reschedule',
         cancel_reason = 'Emergency closure rebooking'
   where id = any (v_orig_ids);

  v_group_id := case when cardinality(v_orig_ids) > 1 then gen_random_uuid() else null end;

  for v_elem in select * from jsonb_array_elements(p_allocations) loop
    select * into strict v_orig from public.bookings where id = (v_elem->>'bookingId')::uuid;
    select * into strict v_dog from public.dogs where id = (v_elem->>'dogId')::uuid;

    v_dog_size := coalesce(nullif(btrim(lower(coalesce(v_dog.size, ''))), ''), v_orig.size);

    insert into public.bookings (
      booking_date,
      slot,
      dog_id,
      size,
      service,
      status,
      confirmed,
      addons,
      notes,
      pickup_by_id,
      confirmation_channel,
      notify_human_ids,
      price_override,
      payment,
      deposit_required,
      deposit_amount,
      deposit_received_at,
      deposit_reference,
      paid_amount,
      paid_at,
      payment_method,
      staff_capacity_override,
      group_id,
      source
    ) values (
      p_target_date,
      v_elem->>'slot',
      v_dog.id,
      v_dog_size,
      v_orig.service,
      'Booked',
      false,
      coalesce(v_orig.addons, '{}'::text[]),
      v_orig.notes,
      v_orig.pickup_by_id,
      coalesce(v_orig.confirmation_channel, 'auto'),
      v_orig.notify_human_ids,
      v_orig.price_override,
      coalesce(v_orig.payment, 'Due at Pick-up'),
      coalesce(v_orig.deposit_required, false),
      v_orig.deposit_amount,
      v_orig.deposit_received_at,
      v_orig.deposit_reference,
      v_orig.paid_amount,
      v_orig.paid_at,
      v_orig.payment_method,
      coalesce(p_capacity_override, false),
      v_group_id,
      'emergency_rebooking_staff'
    )
    returning id into v_new_id;

    if v_orig.deposit_received_at is not null then
      update public.bookings
         set deposit_received_at = v_orig.deposit_received_at,
             deposit_reference = coalesce(v_orig.deposit_reference, deposit_reference),
             deposit_amount = coalesce(v_orig.deposit_amount, deposit_amount)
       where id = v_new_id;
    end if;

    v_new_ids := array_append(v_new_ids, v_new_id);
    v_new_slots := array_append(v_new_slots, v_elem->>'slot');
  end loop;

  select b.visit_id into v_replacement_visit_id from public.bookings b where b.id = v_new_ids[1];

  update smarter_dog_private.emergency_rebooking_invitations
     set status = 'revoked',
         revoked_at = now(),
         revoked_reason = 'staff_rebooked'
   where affected_visit_id = v_visit.id
     and status = 'active';

  update smarter_dog_private.emergency_rebooking_notifications
     set state = 'cancelled'
   where affected_visit_id = v_visit.id
     and state in ('awaiting_approval', 'pending', 'reserved');

  update public.emergency_closure_visits
     set displacement_state = 'rebooked_by_staff',
         resolution_status = 'resolved',
         resolution_outcome = 'staff_rebooked',
         resolution_note = v_note,
         replacement_visit_id = v_replacement_visit_id,
         replacement_booking_ids = v_new_ids,
         replacement_date = p_target_date,
         replacement_slots = v_new_slots,
         resolved_at = now(),
         resolved_by = v_actor
   where id = v_visit.id;

  perform set_config('smarter_dog.closure_task_mutation', 'on', true);
  update public.salon_todos
     set done = true,
         updated_at = statement_timestamp()
   where kind = 'closure_rearrangement'
     and booking_visit_id = v_visit.original_visit_id
     and closure_date = v_closure.closure_date
     and not done;
  perform set_config('smarter_dog.closure_task_mutation', '', true);

  if v_visit.followup_todo_id is not null then
    update public.salon_todos
       set done = true,
           updated_at = statement_timestamp()
     where id = v_visit.followup_todo_id
       and not done;
  end if;

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, actor_id, payload
  ) values (
    v_closure.id,
    v_visit.id,
    'staff_manual_rebooked',
    'staff',
    v_actor,
    jsonb_build_object(
      'targetDate', p_target_date,
      'slots', v_new_slots,
      'replacementBookingIds', v_new_ids,
      'replacementVisitId', v_replacement_visit_id
    )
  );

  v_auto_released := smarter_dog_private.emergency_rebooking_maybe_auto_release(
    v_closure.id,
    'all_visits_resolved_staff',
    v_actor
  );

  return jsonb_build_object(
    'affectedVisitId', v_visit.id,
    'resolutionStatus', 'resolved',
    'replacementDate', p_target_date,
    'replacementBookingIds', to_jsonb(v_new_ids),
    'replacementVisitId', v_replacement_visit_id,
    'closureAutoReleased', v_auto_released
  );
end;
$$;

revoke all on function public.staff_emergency_rebook_visit(uuid, date, jsonb, boolean, text)
  from public, anon, authenticated, service_role;
grant execute on function public.staff_emergency_rebook_visit(uuid, date, jsonb, boolean, text)
  to authenticated;

create or replace function public.staff_resolve_emergency_visit(
  p_affected_visit_id uuid,
  p_outcome text,
  p_note text,
  p_cancel_original_as_salon boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_visit public.emergency_closure_visits%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_auto_released boolean := false;
begin
  if v_actor is null or not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  if p_affected_visit_id is null or p_outcome is null
     or p_outcome not in ('staff_rebooked', 'cancelled_by_agreement', 'refunded_or_credited', 'other_staff_resolution') then
    raise exception 'invalid_emergency_resolution_outcome' using errcode = '22023';
  end if;

  if v_note is null or char_length(v_note) > 1000 then
    raise exception 'emergency_resolution_note_required' using errcode = '22023';
  end if;

  select * into v_visit from public.emergency_closure_visits where id = p_affected_visit_id;
  if not found then
    raise exception 'affected_visit_not_found' using errcode = 'P0002';
  end if;

  select * into v_closure from public.emergency_closures where id = v_visit.closure_id for update;
  select * into strict v_visit from public.emergency_closure_visits where id = p_affected_visit_id for update;

  if v_visit.resolution_status = 'resolved' then
    return jsonb_build_object(
      'affectedVisitId', v_visit.id,
      'resolutionStatus', 'resolved',
      'replayed', true,
      'closureAutoReleased', (v_closure.status = 'resolved')
    );
  end if;

  perform b.id
    from public.bookings b
   where b.id = any (v_visit.original_booking_ids)
   order by b.id
   for update;

  if coalesce(p_cancel_original_as_salon, false) then
    update public.bookings
       set status = 'Cancelled',
           cancellation_cause = 'salon',
           cancel_reason = 'Emergency closure — ' || left(v_note, 200)
     where id = any (v_visit.original_booking_ids)
       and booking_date = v_closure.closure_date
       and coalesce(status, 'Booked') in ('Booked', 'Reconfirmed');
  elsif exists (
    select 1
      from public.bookings b
     where b.id = any (v_visit.original_booking_ids)
       and b.booking_date = v_closure.closure_date
       and coalesce(b.status, 'Booked') not in ('Cancelled', 'Completed', 'No-show')
  ) then
    raise exception 'emergency_visit_still_booked_on_closed_date' using errcode = '22023';
  end if;

  update smarter_dog_private.emergency_rebooking_invitations
     set status = 'revoked',
         revoked_at = now(),
         revoked_reason = 'staff_resolved'
   where affected_visit_id = v_visit.id
     and status = 'active';

  update smarter_dog_private.emergency_rebooking_notifications
     set state = 'cancelled'
   where affected_visit_id = v_visit.id
     and state in ('awaiting_approval', 'pending', 'reserved');

  update public.emergency_closure_visits
     set displacement_state = case
           when p_outcome = 'staff_rebooked' then 'rebooked_by_staff'
           else 'manual_resolved'
         end,
         resolution_status = 'resolved',
         resolution_outcome = p_outcome,
         resolution_note = v_note,
         resolved_at = now(),
         resolved_by = v_actor
   where id = v_visit.id;

  perform set_config('smarter_dog.closure_task_mutation', 'on', true);
  update public.salon_todos
     set done = true,
         updated_at = statement_timestamp()
   where kind = 'closure_rearrangement'
     and booking_visit_id = v_visit.original_visit_id
     and closure_date = v_closure.closure_date
     and not done;
  perform set_config('smarter_dog.closure_task_mutation', '', true);

  if v_visit.followup_todo_id is not null then
    update public.salon_todos
       set done = true,
           updated_at = statement_timestamp()
     where id = v_visit.followup_todo_id
       and not done;
  end if;

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, actor_id, payload
  ) values (
    v_closure.id,
    v_visit.id,
    'staff_resolved_visit',
    'staff',
    v_actor,
    jsonb_build_object('outcome', p_outcome)
  );

  v_auto_released := smarter_dog_private.emergency_rebooking_maybe_auto_release(
    v_closure.id,
    'all_visits_resolved_staff',
    v_actor
  );

  return jsonb_build_object(
    'affectedVisitId', v_visit.id,
    'resolutionStatus', 'resolved',
    'replayed', false,
    'closureAutoReleased', v_auto_released
  );
end;
$$;

revoke all on function public.staff_resolve_emergency_visit(uuid, text, text, boolean)
  from public, anon, authenticated, service_role;
grant execute on function public.staff_resolve_emergency_visit(uuid, text, text, boolean)
  to authenticated;

create or replace function public.staff_mark_emergency_visit_manual_assistance(
  p_affected_visit_id uuid,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_visit public.emergency_closure_visits%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_note text := nullif(left(btrim(coalesce(p_note, '')), 1000), '');
  v_todo_id uuid;
  v_dog_names text;
  v_human_name text;
begin
  if v_actor is null or not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  select * into v_visit from public.emergency_closure_visits where id = p_affected_visit_id;
  if not found then
    raise exception 'affected_visit_not_found' using errcode = 'P0002';
  end if;

  select * into v_closure from public.emergency_closures where id = v_visit.closure_id for update;
  select * into strict v_visit from public.emergency_closure_visits where id = p_affected_visit_id for update;

  if v_visit.resolution_status = 'resolved' then
    raise exception 'affected_visit_already_resolved' using errcode = '40001';
  end if;

  select string_agg(d.name, ', ' order by d.name) into v_dog_names
    from public.dogs d where d.id = any (v_visit.dog_ids);
  select nullif(btrim(concat_ws(' ', h.name, h.surname)), '') into v_human_name
    from public.humans h where h.id = v_visit.human_id;

  v_todo_id := smarter_dog_private.emergency_rebooking_followup_todo(
    v_visit,
    v_closure.closure_date,
    'Emergency closure (' || to_char(v_closure.closure_date, 'Dy DD Mon') || '): '
      || coalesce(v_dog_names, 'Dog')
      || coalesce(' (' || v_human_name || ')', '')
      || ' — needs manual assistance'
      || coalesce(': ' || left(v_note, 200), '')
  );

  update public.emergency_closure_visits
     set resolution_status = 'needs_manual_assistance',
         resolution_note = coalesce(v_note, resolution_note),
         followup_todo_id = v_todo_id
   where id = v_visit.id;

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, actor_id, payload
  ) values (
    v_closure.id,
    v_visit.id,
    'staff_marked_manual_assistance',
    'staff',
    v_actor,
    jsonb_build_object('followupTodoId', v_todo_id)
  );

  return jsonb_build_object(
    'affectedVisitId', v_visit.id,
    'resolutionStatus', 'needs_manual_assistance',
    'followupTodoId', v_todo_id
  );
end;
$$;

revoke all on function public.staff_mark_emergency_visit_manual_assistance(uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.staff_mark_emergency_visit_manual_assistance(uuid, text)
  to authenticated;

create or replace function public.staff_approve_emergency_notifications(
  p_closure_id uuid,
  p_visit_ids uuid[] default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_closure public.emergency_closures%rowtype;
  v_approved_count integer := 0;
begin
  if v_actor is null or not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  select * into v_closure from public.emergency_closures where id = p_closure_id for update;
  if not found then
    raise exception 'emergency_closure_not_found' using errcode = 'P0002';
  end if;

  if v_closure.status <> 'active' then
    raise exception 'emergency_closure_not_active' using errcode = '40001';
  end if;

  with updated as (
    update smarter_dog_private.emergency_rebooking_notifications n
       set state = 'pending',
           approved_by = v_actor,
           approved_at = now()
      from public.emergency_closure_visits v
     where n.affected_visit_id = v.id
       and n.closure_id = p_closure_id
       and n.state = 'awaiting_approval'
       and v.resolution_status <> 'resolved'
       and (p_visit_ids is null or v.id = any (p_visit_ids))
    returning n.id, n.affected_visit_id
  )
  select count(*)::integer into v_approved_count from updated;

  if v_approved_count > 0 then
    update public.emergency_closures
       set notifications_confirmed_by = coalesce(notifications_confirmed_by, v_actor),
           notifications_confirmed_at = coalesce(notifications_confirmed_at, now())
     where id = p_closure_id;

    insert into public.emergency_closure_events (
      closure_id, event_type, actor_type, actor_id, payload
    ) values (
      p_closure_id,
      'notifications_approved',
      'staff',
      v_actor,
      jsonb_build_object('approvedCount', v_approved_count)
    );
  end if;

  return jsonb_build_object(
    'closureId', p_closure_id,
    'approvedCount', v_approved_count
  );
end;
$$;

revoke all on function public.staff_approve_emergency_notifications(uuid, uuid[])
  from public, anon, authenticated, service_role;
grant execute on function public.staff_approve_emergency_notifications(uuid, uuid[])
  to authenticated;

create or replace function public.staff_retry_or_reconcile_emergency_notification(
  p_notification_id uuid,
  p_action text,
  p_input jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_notif smarter_dog_private.emergency_rebooking_notifications%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_visit public.emergency_closure_visits%rowtype;
  v_evidence text;
  v_reason text;
  v_next_state text;
  v_next_channel text;
begin
  if v_actor is null or not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  if p_notification_id is null or p_action is null
     or p_action not in ('retry', 'reconcile_delivered', 'reconcile_confirmed_unsent', 'suppress') then
    raise exception 'invalid_notification_review_action' using errcode = '22023';
  end if;

  select * into v_notif from smarter_dog_private.emergency_rebooking_notifications where id = p_notification_id;
  if not found then
    raise exception 'notification_not_found' using errcode = 'P0002';
  end if;

  select * into v_closure from public.emergency_closures where id = v_notif.closure_id for update;
  select * into v_visit from public.emergency_closure_visits where id = v_notif.affected_visit_id for update;
  select * into strict v_notif from smarter_dog_private.emergency_rebooking_notifications where id = p_notification_id for update;

  if p_action = 'retry' then
    if v_notif.state <> 'failed' then
      raise exception 'only_failed_notifications_can_be_retried' using errcode = '40001';
    end if;
    if v_closure.status <> 'active' or v_visit.resolution_status = 'resolved' then
      raise exception 'notification_target_resolved' using errcode = '40001';
    end if;

    update smarter_dog_private.emergency_rebooking_notifications
       set state = 'pending',
           attempt_id = null,
           attempted_at = null,
           provider_message_id = null,
           failure_code = null
     where id = p_notification_id;

    insert into public.emergency_closure_events (
      closure_id, affected_visit_id, event_type, actor_type, actor_id, payload
    ) values (
      v_closure.id, v_visit.id, 'notification_retried', 'staff', v_actor,
      jsonb_build_object('notificationId', v_notif.id)
    );

    return jsonb_build_object('notificationId', v_notif.id, 'state', 'pending');
  end if;

  if p_action = 'suppress' then
    if v_notif.state not in ('awaiting_approval', 'failed') then
      raise exception 'notification_cannot_be_suppressed' using errcode = '40001';
    end if;

    update smarter_dog_private.emergency_rebooking_notifications
       set state = 'suppressed'
     where id = p_notification_id;

    return jsonb_build_object('notificationId', v_notif.id, 'state', 'suppressed');
  end if;

  -- Reconciliation for delivery_unknown (or timed-out sending)
  if v_notif.state <> 'delivery_unknown'
     and not (v_notif.state = 'sending' and v_notif.attempted_at < now() - interval '2 minutes') then
    raise exception 'notification_not_awaiting_reconciliation' using errcode = '40001';
  end if;

  v_evidence := nullif(btrim(coalesce(p_input->>'evidence', '')), '');
  v_reason := nullif(btrim(coalesce(p_input->>'reason', '')), '');
  if v_evidence is null or char_length(v_evidence) > 200
     or v_reason is null or char_length(v_reason) > 500 then
    raise exception 'reconciliation_requires_evidence_and_reason' using errcode = '22023';
  end if;

  if p_action = 'reconcile_delivered' then
    v_next_state := 'sent';
    v_next_channel := v_notif.active_channel;
  else
    v_next_state := case
      when v_closure.status <> 'active' or v_visit.resolution_status = 'resolved' then 'cancelled'
      else 'pending'
    end;
    v_next_channel := case
      when v_next_state = 'pending'
           and v_notif.active_channel = 'whatsapp'
           and v_notif.preferred_channel in ('auto', 'whatsapp')
           and exists (
             select 1
               from public.humans h
              where h.id = v_notif.recipient_id
                and h.sms_opted_out is not true
                and nullif(btrim(coalesce(h.phone, '')), '') is not null
           ) then 'sms'
      else v_notif.active_channel
    end;
  end if;

  update smarter_dog_private.emergency_rebooking_notifications
     set state = v_next_state,
         active_channel = v_next_channel,
         attempt_id = case when v_next_state = 'pending' then null else attempt_id end,
         attempted_at = case when v_next_state = 'pending' then null else attempted_at end,
         provider_message_id = case when v_next_state = 'pending' then null else provider_message_id end,
         failed_whatsapp_message_id = case
           when v_next_state = 'pending' and v_notif.active_channel = 'whatsapp'
           then coalesce(provider_message_id, failed_whatsapp_message_id)
           else failed_whatsapp_message_id
         end,
         whatsapp_failed_at = case
           when v_next_state = 'pending' and v_notif.active_channel = 'whatsapp'
           then coalesce(whatsapp_failed_at, now())
           else whatsapp_failed_at
         end,
         reconciled_by = v_actor,
         reconciled_at = now(),
         reconciliation_note = left(v_evidence || ' — ' || v_reason, 500)
   where id = p_notification_id;

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, actor_id, payload
  ) values (
    v_closure.id,
    v_visit.id,
    'notification_reconciled',
    'staff',
    v_actor,
    jsonb_build_object(
      'notificationId', v_notif.id,
      'outcome', p_action,
      'resultingState', v_next_state,
      'evidence', v_evidence
    )
  );

  return jsonb_build_object('notificationId', v_notif.id, 'state', v_next_state, 'channel', v_next_channel);
end;
$$;

revoke all on function public.staff_retry_or_reconcile_emergency_notification(uuid, text, jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.staff_retry_or_reconcile_emergency_notification(uuid, text, jsonb)
  to authenticated;

-- ── 5. Service-role delivery worker RPC ─────────────────────────────

create or replace function public.emergency_rebooking_delivery(
  p_closure_id uuid,
  p_action text,
  p_input jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_notif smarter_dog_private.emergency_rebooking_notifications%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_visit public.emergency_closure_visits%rowtype;
  v_attempt_id uuid;
  v_channel text;
  v_result text;
  v_provider_id text;
  v_failure_code text;
  v_inv_id uuid;
  v_dog_names text;
  v_slots text;
  v_rep_dates date[];
begin
  if p_action = 'recover' then
    update smarter_dog_private.emergency_rebooking_notifications
       set state = 'delivery_unknown'
     where state = 'sending'
       and attempted_at < now() - interval '2 minutes';

    return (
      select coalesce(jsonb_agg(closure_id order by activated_at, closure_id), '[]'::jsonb)
      from (
        select distinct c.id as closure_id, c.activated_at
          from public.emergency_closures c
          join smarter_dog_private.emergency_rebooking_notifications n on n.closure_id = c.id
          join public.emergency_closure_visits v on v.id = n.affected_visit_id
         where c.status = 'active'
           and v.resolution_status <> 'resolved'
           and (
             n.state = 'pending'
             or (n.state = 'reserved' and n.attempted_at < now() - interval '2 minutes')
           )
         order by c.activated_at, c.id
         limit 20
      ) q
    );
  end if;

  if p_action in ('whatsapp_undelivered', 'whatsapp_delivered') then
    v_provider_id := nullif(btrim(coalesce(p_input->>'providerId', '')), '');
    if v_provider_id is null then
      return to_jsonb(false);
    end if;

    select *
      into v_notif
      from smarter_dog_private.emergency_rebooking_notifications n
     where n.active_channel = 'whatsapp'
       and n.state = 'sent'
       and n.provider_message_id = v_provider_id
     for update;

    if not found then
      return to_jsonb(false);
    end if;

    select * into v_closure from public.emergency_closures where id = v_notif.closure_id;
    select * into v_visit from public.emergency_closure_visits where id = v_notif.affected_visit_id;

    if p_action = 'whatsapp_delivered' then
      update smarter_dog_private.emergency_rebooking_notifications
         set state = 'delivered',
             delivered_at = now()
       where id = v_notif.id;

      insert into smarter_dog_private.emergency_rebooking_notification_attempts (
        notification_id, attempt_id, channel, state, provider_message_id
      ) values (
        v_notif.id, coalesce(v_notif.attempt_id, gen_random_uuid()), 'whatsapp', 'delivered', v_provider_id
      );

      insert into public.emergency_closure_events (
        closure_id, affected_visit_id, event_type, actor_type, payload
      ) values (
        v_closure.id, v_visit.id, 'notification_delivered', 'provider_webhook',
        jsonb_build_object('notificationId', v_notif.id, 'channel', 'whatsapp')
      );

      return to_jsonb(true);
    end if;

    -- whatsapp_undelivered: move to SMS fallback once if eligible and still unresolved
    if v_closure.status = 'active'
       and v_visit.resolution_status <> 'resolved'
       and v_notif.preferred_channel in ('auto', 'whatsapp')
       and exists (
         select 1
           from public.humans h
          where h.id = v_notif.recipient_id
            and h.sms_opted_out is not true
            and nullif(btrim(coalesce(h.phone, '')), '') is not null
       ) then
      update smarter_dog_private.emergency_rebooking_notifications
         set state = 'pending',
             active_channel = 'sms',
             whatsapp_failed_at = now(),
             failed_whatsapp_message_id = provider_message_id,
             provider_message_id = null,
             attempt_id = null,
             attempted_at = null
       where id = v_notif.id;

      insert into public.emergency_closure_events (
        closure_id, affected_visit_id, event_type, actor_type, payload
      ) values (
        v_closure.id, v_visit.id, 'notification_fallback_sms', 'provider_webhook',
        jsonb_build_object('notificationId', v_notif.id)
      );
    else
      v_failure_code := case
        when v_closure.status = 'active'
             and v_visit.resolution_status <> 'resolved'
             and v_notif.preferred_channel in ('auto', 'whatsapp')
             and not exists (
               select 1
                 from public.humans h
                where h.id = v_notif.recipient_id
                  and h.sms_opted_out is not true
                  and nullif(btrim(coalesce(h.phone, '')), '') is not null
             ) then 'whatsapp_undelivered_no_sms_fallback'
        else 'whatsapp_undelivered'
      end;

      update smarter_dog_private.emergency_rebooking_notifications
         set state = 'failed',
             failure_code = v_failure_code
       where id = v_notif.id;

      insert into public.emergency_closure_events (
        closure_id, affected_visit_id, event_type, actor_type, payload
      ) values (
        v_closure.id, v_visit.id, 'notification_failed', 'provider_webhook',
        jsonb_build_object('notificationId', v_notif.id, 'channel', 'whatsapp', 'failureCode', v_failure_code)
      );
    end if;

    return to_jsonb(true);
  end if;

  if p_action = 'claim' then
    if p_closure_id is null then
      return null;
    end if;

    select * into v_closure from public.emergency_closures where id = p_closure_id for update;
    if not found or v_closure.status <> 'active' then
      return null;
    end if;

    select n.*
      into v_notif
      from smarter_dog_private.emergency_rebooking_notifications n
      join public.emergency_closure_visits v on v.id = n.affected_visit_id
     where n.closure_id = p_closure_id
       and v.resolution_status <> 'resolved'
       and (
         n.state = 'pending'
         or (n.state = 'reserved' and n.attempted_at < now() - interval '2 minutes')
       )
     order by n.created_at, n.id
     limit 1
     for update of n;

    if not found then
      return null;
    end if;

    v_attempt_id := gen_random_uuid();
    v_channel := coalesce(
      v_notif.active_channel,
      case when v_notif.preferred_channel = 'sms' then 'sms' else 'whatsapp' end
    );

    update smarter_dog_private.emergency_rebooking_notifications
       set state = 'reserved',
           active_channel = v_channel,
           attempt_id = v_attempt_id,
           attempted_at = now(),
           attempt_count = attempt_count + 1
     where id = v_notif.id
     returning * into v_notif;

    select * into strict v_visit from public.emergency_closure_visits where id = v_notif.affected_visit_id;

    select string_agg(d.name, ' and ' order by d.name)
      into v_dog_names
      from public.dogs d
     where d.id = any (v_visit.dog_ids);

    select string_agg(line->>'slot', ', ' order by line->>'slot')
      into v_slots
      from jsonb_array_elements(v_visit.original_lines) line;

    select coalesce(array_agg(r.reserved_date order by r.position), '{}'::date[])
      into v_rep_dates
      from public.emergency_closure_reservations r
     where r.closure_id = v_closure.id
       and r.status = 'active';

    return jsonb_build_object(
      'notificationId', v_notif.id,
      'attemptId', v_attempt_id,
      'closureId', v_closure.id,
      'affectedVisitId', v_visit.id,
      'recipientId', v_notif.recipient_id,
      'preferredChannel', v_notif.preferred_channel,
      'channel', v_channel,
      'closureDate', v_closure.closure_date,
      'reasonCode', v_closure.reason_code,
      'dogNames', v_dog_names,
      'originalSlots', v_slots,
      'replacementDates', v_rep_dates
    );
  end if;

  v_attempt_id := nullif(btrim(coalesce(p_input->>'attemptId', '')), '')::uuid;
  if v_attempt_id is null then
    raise exception 'attempt_id_required' using errcode = '22023';
  end if;

  select *
    into v_notif
    from smarter_dog_private.emergency_rebooking_notifications n
   where n.attempt_id = v_attempt_id
     and (p_closure_id is null or n.closure_id = p_closure_id)
   for update;

  if not found then
    return to_jsonb(false);
  end if;

  v_inv_id := nullif(btrim(coalesce(p_input->>'invitationId', '')), '')::uuid;

  if p_action = 'start' then
    if v_notif.state <> 'reserved' then
      return to_jsonb(false);
    end if;

    v_channel := coalesce(nullif(btrim(coalesce(p_input->>'channel', '')), ''), v_notif.active_channel);
    update smarter_dog_private.emergency_rebooking_notifications
       set state = 'sending',
           attempted_at = now(),
           active_channel = v_channel
     where id = v_notif.id;

    insert into smarter_dog_private.emergency_rebooking_notification_attempts (
      notification_id, attempt_id, channel, state, invitation_id
    ) values (
      v_notif.id, v_attempt_id, v_channel, 'sending', v_inv_id
    );

    return to_jsonb(true);
  end if;

  if p_action = 'fallback_sms' then
    if v_notif.state not in ('reserved', 'sending')
       or coalesce(v_notif.active_channel, 'whatsapp') <> 'whatsapp'
       or v_notif.preferred_channel not in ('auto', 'whatsapp')
       or not exists (
         select 1
           from public.humans h
          where h.id = v_notif.recipient_id
            and h.sms_opted_out is not true
            and nullif(btrim(coalesce(h.phone, '')), '') is not null
       ) then
      return to_jsonb(false);
    end if;

    update smarter_dog_private.emergency_rebooking_notifications
       set state = 'pending',
           active_channel = 'sms',
           whatsapp_failed_at = now(),
           attempt_id = null,
           attempted_at = null
     where id = v_notif.id;

    insert into smarter_dog_private.emergency_rebooking_notification_attempts (
      notification_id, attempt_id, channel, state, failure_code, invitation_id
    ) values (
      v_notif.id, v_attempt_id, 'whatsapp', 'fallback_sms',
      nullif(btrim(coalesce(p_input->>'failureCode', '')), ''), v_inv_id
    );

    insert into public.emergency_closure_events (
      closure_id, affected_visit_id, event_type, actor_type, payload
    ) values (
      v_notif.closure_id, v_notif.affected_visit_id, 'notification_fallback_sms', 'system',
      jsonb_build_object('notificationId', v_notif.id)
    );

    return to_jsonb(true);
  end if;

  if p_action <> 'settle' then
    raise exception 'invalid_emergency_rebooking_delivery_action' using errcode = '22023';
  end if;

  v_result := nullif(btrim(coalesce(p_input->>'state', '')), '');
  v_provider_id := nullif(btrim(coalesce(p_input->>'providerId', '')), '');
  v_failure_code := nullif(btrim(coalesce(p_input->>'failureCode', '')), '');

  if v_result not in ('sent', 'failed', 'delivery_unknown')
     or (v_result = 'sent' and v_provider_id is null) then
    raise exception 'invalid_emergency_rebooking_delivery_outcome' using errcode = '22023';
  end if;

  if not (
    v_notif.state = 'sending'
    or (v_notif.state = 'reserved' and v_result = 'failed')
    or (v_notif.state = 'delivery_unknown' and v_result = 'sent')
  ) then
    return to_jsonb(
      v_notif.state = 'sent'
      and (v_result = 'delivery_unknown' or (v_result = 'sent' and v_notif.provider_message_id = v_provider_id))
    );
  end if;

  update smarter_dog_private.emergency_rebooking_notifications
     set state = v_result,
         provider_message_id = coalesce(v_provider_id, provider_message_id),
         failure_code = case when v_result = 'failed' then v_failure_code else null end
   where id = v_notif.id;

  insert into smarter_dog_private.emergency_rebooking_notification_attempts (
    notification_id, attempt_id, channel, state, provider_message_id, failure_code, invitation_id
  ) values (
    v_notif.id, v_attempt_id, coalesce(v_notif.active_channel, 'whatsapp'),
    v_result, v_provider_id, v_failure_code, v_inv_id
  );

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, payload
  ) values (
    v_notif.closure_id,
    v_notif.affected_visit_id,
    case
      when v_result = 'sent' then 'notification_sent'
      when v_result = 'delivery_unknown' then 'notification_delivery_unknown'
      else 'notification_failed'
    end,
    'system',
    jsonb_build_object(
      'notificationId', v_notif.id,
      'channel', coalesce(v_notif.active_channel, 'whatsapp'),
      'failureCode', v_failure_code
    )
  );

  return to_jsonb(true);
end;
$$;

revoke all on function public.emergency_rebooking_delivery(uuid, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.emergency_rebooking_delivery(uuid, text, jsonb)
  to service_role;

-- Recovery sweep for invitations: approved ones nobody sent yet (the staff
-- request failed, or a WhatsApp bounce moved one to SMS), stale reservations,
-- and attempts stuck in `sending`, which the `recover` action marks
-- delivery_unknown for staff to reconcile. It posts only while such work
-- exists, and the endpoint sends nothing unless EMERGENCY_REBOOKING_ENABLED=1
-- and the notification route is configured.
select cron.schedule(
  'emergency-rebooking-notification-recovery',
  '*/2 * * * *',
  $cron$
    select net.http_post(
      url := public.get_supabase_url() || '/functions/v1/notify-booking-confirmed',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || coalesce(public.get_webhook_secret(), '')
      ),
      body := '{"emergency_rebooking_recovery":true}'::jsonb
    )
    where exists (
      select 1 from smarter_dog_private.emergency_rebooking_notifications
      where state = 'pending'
         or (state in ('reserved', 'sending') and attempted_at < now() - interval '2 minutes')
    );
  $cron$
);

commit;
