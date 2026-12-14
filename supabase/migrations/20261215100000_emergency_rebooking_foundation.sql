-- ============================================================
-- Emergency Closure & Priority Rebooking — Milestone 1 Foundation
--
-- Adds the server-owned schema, RLS boundaries, lifecycle audit trail,
-- preview RPC, atomic closure-activation RPC, and automatic-release engine
-- for Emergency Rebooking.
--
-- Key invariants:
--   * Public tables expose SELECT only to staff via public.is_staff(). All
--     mutations run through SECURITY DEFINER RPCs with explicit locking.
--   * Private tables (invitations with SHA-256 token hashes, transaction-local
--     claims, receipts, notification intents/attempts, rate limits) live in
--     smarter_dog_private and are inaccessible from PostgREST.
--   * Visits are grouped strictly by bookings.visit_id (never merged merely
--     because one customer owns multiple bookings on the same date).
--   * Activating an emergency closure reuses close_day_with_rearrangement_tasks()
--     and leaves notification intents in 'awaiting_approval' until staff
--     separately confirm sending.
--   * Zero-affected-visit closures release reservations immediately while
--     preserving the closed status of closure_date and full audit history.
--   * Auto-release never opens a date, so any date closed independently for
--     another reason remains closed. It only re-closes a normally closed day
--     this closure opened, and keeps that day staff-only instead while
--     replacement bookings remain on it (retained_staff_only).
-- ============================================================

begin;

set local lock_timeout = '5s';

-- ── 1. Core public operational tables (staff-SELECT via RLS) ─────────

create table if not exists public.emergency_closures (
  id uuid primary key default gen_random_uuid(),
  closure_date date not null,
  reason_code text not null check (reason_code in ('staff_sickness', 'emergency_closure', 'other')),
  internal_note text check (internal_note is null or char_length(internal_note) <= 1000),
  status text not null default 'active' check (status in ('active', 'resolved', 'cancelled')),
  diary_fingerprint text not null,
  idempotency_key text not null unique,
  expected_visit_count integer not null default 0 check (expected_visit_count >= 0),
  flagged_review_count integer not null default 0 check (flagged_review_count >= 0),
  flagged_review_snapshot jsonb not null default '[]'::jsonb,
  capacity_summary jsonb not null default '{}'::jsonb,
  allow_partial_manual_resolution boolean not null default false,
  activated_by uuid not null references auth.users(id),
  activated_at timestamptz not null default now(),
  notifications_confirmed_by uuid references auth.users(id),
  notifications_confirmed_at timestamptz,
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id),
  resolution_trigger text check (
    resolution_trigger is null
    or resolution_trigger in (
      'all_visits_resolved_customer',
      'all_visits_resolved_staff',
      'zero_affected_visits',
      'staff_cancelled'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.emergency_closures is
  'Full-day emergency closures with reserved priority replacement dates and lifecycle audit state. Mutations occur only via SECURITY DEFINER RPCs.';

create unique index if not exists emergency_closures_one_active_per_date
  on public.emergency_closures (closure_date)
  where status = 'active';

create index if not exists emergency_closures_status_date_idx
  on public.emergency_closures (status, closure_date desc);

drop trigger if exists emergency_closures_updated on public.emergency_closures;
create trigger emergency_closures_updated
  before update on public.emergency_closures
  for each row execute function public.update_modified_column();

create table if not exists public.emergency_closure_reservations (
  id uuid primary key default gen_random_uuid(),
  closure_id uuid not null references public.emergency_closures(id) on delete restrict,
  reserved_date date not null,
  position smallint not null check (position between 1 and 3),
  status text not null default 'active' check (status in ('active', 'retained_staff_only', 'released')),
  was_normally_closed boolean not null default false,
  staffing_authorised boolean not null default false,
  staffing_authorised_by uuid references auth.users(id),
  staffing_authorised_at timestamptz,
  staffing_note text check (staffing_note is null or char_length(staffing_note) <= 500),
  prior_day_is_open boolean,
  opened_by_closure boolean not null default false,
  released_at timestamptz,
  release_reason text check (
    release_reason is null
    or release_reason in ('all_visits_resolved', 'zero_affected_visits', 'closure_cancelled', 'superseded')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (closure_id, reserved_date),
  unique (closure_id, position),
  constraint emergency_closure_reservations_staffing_auth_check check (
    not was_normally_closed
    or (
      staffing_authorised
      and staffing_authorised_by is not null
      and staffing_authorised_at is not null
    )
  )
);

comment on table public.emergency_closure_reservations is
  'Up to 3 replacement dates privately reserved for one emergency closure. Ordinary customers are blocked from booking active reserved dates at the database trigger and availability layers.';

-- One holding reservation per date. A retained_staff_only row still holds its
-- date: it is a normally closed day the salon opened for replacements, kept
-- private after the closure ended because replacement bookings remain on it.
create unique index if not exists emergency_closure_reservations_one_active_date
  on public.emergency_closure_reservations (reserved_date)
  where status in ('active', 'retained_staff_only');

create index if not exists emergency_closure_reservations_closure_pos_idx
  on public.emergency_closure_reservations (closure_id, position);

drop trigger if exists emergency_closure_reservations_updated on public.emergency_closure_reservations;
create trigger emergency_closure_reservations_updated
  before update on public.emergency_closure_reservations
  for each row execute function public.update_modified_column();

create table if not exists public.emergency_closure_visits (
  id uuid primary key default gen_random_uuid(),
  closure_id uuid not null references public.emergency_closures(id) on delete restrict,
  original_visit_id uuid not null references public.booking_visits(id) on delete restrict,
  human_id uuid not null references public.humans(id) on delete restrict,
  original_booking_ids uuid[] not null check (cardinality(original_booking_ids) between 1 and 4),
  dog_ids uuid[] not null check (cardinality(dog_ids) between 1 and 4),
  original_lines jsonb not null,
  displacement_state text not null default 'displaced' check (
    displacement_state in (
      'displaced',
      'rebooked_by_customer',
      'rebooked_by_staff',
      'declined_dates',
      'manual_resolved'
    )
  ),
  resolution_status text not null default 'unresolved' check (
    resolution_status in ('unresolved', 'none_suitable', 'needs_manual_assistance', 'resolved')
  ),
  resolution_outcome text check (
    resolution_outcome is null
    or resolution_outcome in (
      'customer_rebooked',
      'staff_rebooked',
      'cancelled_by_agreement',
      'refunded_or_credited',
      'other_staff_resolution'
    )
  ),
  resolution_note text check (resolution_note is null or char_length(resolution_note) <= 1000),
  replacement_visit_id uuid references public.booking_visits(id) on delete restrict,
  replacement_booking_ids uuid[],
  replacement_date date,
  replacement_slots text[],
  followup_todo_id uuid references public.salon_todos(id) on delete set null,
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id),
  customer_responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (closure_id, original_visit_id),
  constraint emergency_closure_visits_resolved_consistency check (
    (resolution_status = 'resolved') = (resolved_at is not null and resolution_outcome is not null)
  )
);

comment on table public.emergency_closure_visits is
  'Affected visits (grouped strictly by original_visit_id) displaced by an emergency closure, tracking displacement, replacement lineage, and resolution status separately from message delivery.';

create index if not exists emergency_closure_visits_closure_resolution_idx
  on public.emergency_closure_visits (closure_id, resolution_status);

create index if not exists emergency_closure_visits_original_visit_idx
  on public.emergency_closure_visits (original_visit_id);

create index if not exists emergency_closure_visits_human_idx
  on public.emergency_closure_visits (human_id);

drop trigger if exists emergency_closure_visits_updated on public.emergency_closure_visits;
create trigger emergency_closure_visits_updated
  before update on public.emergency_closure_visits
  for each row execute function public.update_modified_column();

create table if not exists public.emergency_closure_events (
  id bigint generated always as identity primary key,
  closure_id uuid not null references public.emergency_closures(id) on delete restrict,
  affected_visit_id uuid references public.emergency_closure_visits(id) on delete restrict,
  event_type text not null check (
    event_type in (
      'closure_activated',
      'reservations_created',
      'zero_visits_auto_released',
      'notifications_approved',
      'notification_queued',
      'notification_sent',
      'notification_delivered',
      'notification_failed',
      'notification_fallback_sms',
      'notification_delivery_unknown',
      'notification_reconciled',
      'notification_retried',
      'invitation_issued',
      'invitation_revoked',
      'invitation_viewed',
      'customer_rebooked',
      'customer_declined_dates',
      'staff_manual_rebooked',
      'staff_resolved_visit',
      'staff_marked_manual_assistance',
      'auto_release_completed',
      'closure_cancelled'
    )
  ),
  actor_type text not null check (
    actor_type in ('staff', 'customer_invitation', 'system', 'provider_webhook')
  ),
  actor_id uuid,
  payload jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

comment on table public.emergency_closure_events is
  'Append-only audit trail for emergency closures, reservations, invitations, notifications, resolutions, and automatic releases. Never stores raw tokens or phone numbers.';

create index if not exists emergency_closure_events_closure_time_idx
  on public.emergency_closure_events (closure_id, occurred_at desc, id desc);

-- RLS & explicit privileges on public tables (staff SELECT only)
alter table public.emergency_closures enable row level security;
alter table public.emergency_closure_reservations enable row level security;
alter table public.emergency_closure_visits enable row level security;
alter table public.emergency_closure_events enable row level security;

revoke all on public.emergency_closures from public, anon, authenticated;
revoke all on public.emergency_closure_reservations from public, anon, authenticated;
revoke all on public.emergency_closure_visits from public, anon, authenticated;
revoke all on public.emergency_closure_events from public, anon, authenticated;

grant select on public.emergency_closures to authenticated, service_role;
grant select on public.emergency_closure_reservations to authenticated, service_role;
grant select on public.emergency_closure_visits to authenticated, service_role;
grant select on public.emergency_closure_events to authenticated, service_role;

drop policy if exists staff_select_emergency_closures on public.emergency_closures;
create policy staff_select_emergency_closures
  on public.emergency_closures for select to authenticated
  using (public.is_staff());

drop policy if exists staff_select_emergency_closure_reservations on public.emergency_closure_reservations;
create policy staff_select_emergency_closure_reservations
  on public.emergency_closure_reservations for select to authenticated
  using (public.is_staff());

drop policy if exists staff_select_emergency_closure_visits on public.emergency_closure_visits;
create policy staff_select_emergency_closure_visits
  on public.emergency_closure_visits for select to authenticated
  using (public.is_staff());

drop policy if exists staff_select_emergency_closure_events on public.emergency_closure_events;
create policy staff_select_emergency_closure_events
  on public.emergency_closure_events for select to authenticated
  using (public.is_staff());

-- ── 2. Private operational tables (unreachable via PostgREST) ───────

create table if not exists smarter_dog_private.emergency_rebooking_invitations (
  id uuid primary key default gen_random_uuid(),
  closure_id uuid not null references public.emergency_closures(id) on delete restrict,
  affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete restrict,
  human_id uuid not null references public.humans(id) on delete restrict,
  token_hash text not null unique,
  status text not null default 'active' check (status in ('active', 'consumed', 'revoked', 'expired')),
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revoked_reason text,
  consumed_at timestamptz,
  last_viewed_at timestamptz,
  view_count integer not null default 0 check (view_count >= 0)
);

create unique index if not exists emergency_rebooking_one_active_invite_per_visit
  on smarter_dog_private.emergency_rebooking_invitations (affected_visit_id)
  where status = 'active';

create table if not exists smarter_dog_private.emergency_rebooking_claims (
  id bigint generated always as identity primary key,
  txid bigint not null default txid_current(),
  closure_id uuid not null references public.emergency_closures(id) on delete cascade,
  affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete cascade,
  invitation_id uuid not null references smarter_dog_private.emergency_rebooking_invitations(id) on delete cascade,
  dog_id uuid not null references public.dogs(id) on delete cascade,
  target_date date not null,
  created_at timestamptz not null default now()
);

create index if not exists emergency_rebooking_claims_lookup_idx
  on smarter_dog_private.emergency_rebooking_claims (txid, closure_id, target_date, dog_id);

create table if not exists smarter_dog_private.emergency_rebooking_receipts (
  id uuid primary key default gen_random_uuid(),
  closure_id uuid not null references public.emergency_closures(id) on delete restrict,
  affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete restrict,
  idempotency_key text not null,
  request_fingerprint text not null,
  target_date date not null,
  replacement_booking_ids uuid[] not null,
  replacement_visit_id uuid,
  receipt jsonb not null,
  created_at timestamptz not null default now(),
  unique (affected_visit_id, idempotency_key)
);

create table if not exists smarter_dog_private.emergency_rebooking_notifications (
  id uuid primary key default gen_random_uuid(),
  closure_id uuid not null references public.emergency_closures(id) on delete restrict,
  affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete restrict,
  recipient_id uuid not null references public.humans(id) on delete restrict,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  state text not null default 'awaiting_approval' check (
    state in (
      'awaiting_approval',
      'pending',
      'reserved',
      'sending',
      'sent',
      'delivered',
      'failed',
      'delivery_unknown',
      'suppressed',
      'cancelled'
    )
  ),
  preferred_channel text not null default 'auto' check (
    preferred_channel in ('auto', 'whatsapp', 'sms', 'none')
  ),
  active_channel text check (active_channel is null or active_channel in ('whatsapp', 'sms')),
  attempt_id uuid,
  attempted_at timestamptz,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  provider_message_id text,
  failed_whatsapp_message_id text,
  whatsapp_failed_at timestamptz,
  delivered_at timestamptz,
  failure_code text,
  reconciled_by uuid references auth.users(id),
  reconciled_at timestamptz,
  reconciliation_note text,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (affected_visit_id, recipient_id)
);

create index if not exists emergency_rebooking_notifications_provider_idx
  on smarter_dog_private.emergency_rebooking_notifications (provider_message_id)
  where provider_message_id is not null;

create index if not exists emergency_rebooking_notifications_closure_state_idx
  on smarter_dog_private.emergency_rebooking_notifications (closure_id, state);

drop trigger if exists emergency_rebooking_notifications_updated on smarter_dog_private.emergency_rebooking_notifications;
create trigger emergency_rebooking_notifications_updated
  before update on smarter_dog_private.emergency_rebooking_notifications
  for each row execute function public.update_modified_column();

create table if not exists smarter_dog_private.emergency_rebooking_notification_attempts (
  id bigint generated always as identity primary key,
  notification_id uuid not null references smarter_dog_private.emergency_rebooking_notifications(id) on delete restrict,
  attempt_id uuid not null,
  channel text not null check (channel in ('whatsapp', 'sms')),
  state text not null,
  provider_message_id text,
  failure_code text,
  invitation_id uuid references smarter_dog_private.emergency_rebooking_invitations(id),
  happened_at timestamptz not null default now()
);

create index if not exists emergency_rebooking_notification_attempts_notif_idx
  on smarter_dog_private.emergency_rebooking_notification_attempts (notification_id, happened_at desc);

create table if not exists smarter_dog_private.emergency_rebooking_rate_limits (
  id bigint generated always as identity primary key,
  bucket text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists emergency_rebooking_rate_limits_bucket_idx
  on smarter_dog_private.emergency_rebooking_rate_limits (bucket, attempted_at desc);

alter table smarter_dog_private.emergency_rebooking_invitations enable row level security;
alter table smarter_dog_private.emergency_rebooking_claims enable row level security;
alter table smarter_dog_private.emergency_rebooking_receipts enable row level security;
alter table smarter_dog_private.emergency_rebooking_notifications enable row level security;
alter table smarter_dog_private.emergency_rebooking_notification_attempts enable row level security;
alter table smarter_dog_private.emergency_rebooking_rate_limits enable row level security;

revoke all on
  smarter_dog_private.emergency_rebooking_invitations,
  smarter_dog_private.emergency_rebooking_claims,
  smarter_dog_private.emergency_rebooking_receipts,
  smarter_dog_private.emergency_rebooking_notifications,
  smarter_dog_private.emergency_rebooking_notification_attempts,
  smarter_dog_private.emergency_rebooking_rate_limits
  from public, anon, authenticated, service_role;

-- ── 3. Pending Meta template seed (must be approved before live sends) ─

insert into public.whatsapp_templates (name, language, category, status, components, version)
values (
  'emergency_rebooking_invite_v1',
  'en_GB',
  'UTILITY',
  'pending',
  '[
    {
      "type": "BODY",
      "text": "Hi {{1}},\n\nUnfortunately, due to an unexpected closure, we need to rearrange {{2}}''s grooming appointment on {{3}}.\n\nWe''re sorry for the inconvenience.\n\nWe''ve reserved alternative appointments especially for affected customers.\n\nPlease use your secure link to choose a suitable replacement.\n\nSmarter Dog Grooming Salon"
    },
    {
      "type": "BUTTONS",
      "buttons": [
        {
          "type": "URL",
          "text": "Choose new appointment",
          "url": "https://smarterdog.co.uk/book/rebook/{{1}}",
          "example": ["sample-token"]
        }
      ]
    }
  ]'::jsonb,
  1
)
on conflict (name, language, version) do nothing;

-- ── 4. Private diary fingerprint & automatic-release helpers ────────

create or replace function smarter_dog_private.emergency_closure_diary_fingerprint(
  p_closure_date date,
  p_replacement_dates date[] default '{}'::date[]
)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_dates date[];
  v_closure_bookings jsonb;
  v_day_settings jsonb;
  v_replacement_bookings jsonb;
  v_holidays jsonb;
  v_reservations jsonb;
begin
  select coalesce(
    array_agg(distinct d order by d),
    array[p_closure_date]
  )
  into v_dates
  from unnest(array[p_closure_date] || coalesce(p_replacement_dates, '{}'::date[])) as d
  where d is not null;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', b.id,
        'visit_id', b.visit_id,
        'dog_id', b.dog_id,
        'slot', b.slot,
        'size', b.size,
        'status', b.status,
        'staff_revision', b.staff_revision,
        'visit_membership_state', b.visit_membership_state,
        'payment', b.payment,
        'deposit_required', b.deposit_required
      )
      order by b.id
    ),
    '[]'::jsonb
  )
  into v_closure_bookings
  from public.bookings b
  where b.booking_date = p_closure_date;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'date', ds.setting_date,
        'is_open', ds.is_open,
        'overrides', ds.overrides,
        'extra_slots', ds.extra_slots
      )
      order by ds.setting_date
    ),
    '[]'::jsonb
  )
  into v_day_settings
  from public.day_settings ds
  where ds.setting_date = any (v_dates);

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'date', b.booking_date,
        'slot', b.slot,
        'size', b.size,
        'status', b.status,
        'staff_revision', b.staff_revision
      )
      order by b.booking_date, b.id
    ),
    '[]'::jsonb
  )
  into v_replacement_bookings
  from public.bookings b
  where b.booking_date = any (coalesce(p_replacement_dates, '{}'::date[]))
    and public.booking_occupies_seat(b.status);

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', h.id,
        'closed_from', h.closed_from,
        'reopens_on', h.reopens_on,
        'revision', h.revision
      )
      order by h.id
    ),
    '[]'::jsonb
  )
  into v_holidays
  from public.salon_holidays h
  where h.enabled
    and exists (
      select 1
      from unnest(v_dates) d
      where d >= h.closed_from and d < h.reopens_on
    );

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', r.id,
        'reserved_date', r.reserved_date,
        'closure_id', r.closure_id
      )
      order by r.reserved_date, r.id
    ),
    '[]'::jsonb
  )
  into v_reservations
  from public.emergency_closure_reservations r
  where r.status = 'active'
    and r.reserved_date = any (v_dates);

  return md5(
    jsonb_build_object(
      'closure_date', p_closure_date,
      'closure_bookings', v_closure_bookings,
      'day_settings', v_day_settings,
      'replacement_bookings', v_replacement_bookings,
      'holidays', v_holidays,
      'reservations', v_reservations
    )::text
  );
end;
$$;

revoke all on function smarter_dog_private.emergency_closure_diary_fingerprint(date, date[])
  from public, anon, authenticated, service_role;

create or replace function smarter_dog_private.emergency_rebooking_maybe_auto_release(
  p_closure_id uuid,
  p_trigger text,
  p_actor_id uuid default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_closure public.emergency_closures%rowtype;
  v_has_unresolved boolean;
  v_released_dates date[] := '{}'::date[];
  v_retained_dates date[] := '{}'::date[];
  v_reclosed_dates date[] := '{}'::date[];
  v_res public.emergency_closure_reservations%rowtype;
  v_release_reason text;
  v_event_type text;
begin
  if p_closure_id is null then
    return false;
  end if;

  if p_trigger not in (
    'all_visits_resolved_customer',
    'all_visits_resolved_staff',
    'zero_affected_visits',
    'staff_cancelled'
  ) then
    raise exception 'invalid_auto_release_trigger' using errcode = '22023';
  end if;

  select *
    into v_closure
    from public.emergency_closures c
   where c.id = p_closure_id
   for update;

  if not found or v_closure.status <> 'active' then
    return false;
  end if;

  if p_trigger <> 'staff_cancelled' then
    select exists (
      select 1
        from public.emergency_closure_visits v
       where v.closure_id = p_closure_id
         and v.resolution_status <> 'resolved'
    )
    into v_has_unresolved;

    if v_has_unresolved then
      return false;
    end if;
  end if;

  v_release_reason := case
    when p_trigger = 'zero_affected_visits' then 'zero_affected_visits'
    when p_trigger = 'staff_cancelled' then 'closure_cancelled'
    else 'all_visits_resolved'
  end;

  v_event_type := case
    when p_trigger = 'zero_affected_visits' then 'zero_visits_auto_released'
    when p_trigger = 'staff_cancelled' then 'closure_cancelled'
    else 'auto_release_completed'
  end;

  -- Release never OPENS a date, so a date closed independently (holiday,
  -- manual closure) stays closed. It only undoes what activation did: a
  -- normally closed day that this closure opened (opened_by_closure) goes
  -- back to its prior setting, unless replacement bookings are on it. Then
  -- it stays open for those bookings and staff, but private: the
  -- retained_staff_only row keeps ordinary customers off it in the
  -- reservation trigger, the change-request guard and the availability RPCs.
  for v_res in
    select r.*
      from public.emergency_closure_reservations r
     where r.closure_id = p_closure_id
       and r.status = 'active'
     order by r.position
     for update
  loop
    if v_res.opened_by_closure and exists (
      select 1
        from public.bookings b
       where b.booking_date = v_res.reserved_date
         and public.booking_occupies_seat(b.status)
    ) then
      update public.emergency_closure_reservations
         set status = 'retained_staff_only',
             release_reason = v_release_reason
       where id = v_res.id;
      v_retained_dates := array_append(v_retained_dates, v_res.reserved_date);
    else
      if v_res.opened_by_closure then
        -- Only if the day is still open as activation left it: a later staff
        -- decision about the day wins.
        update public.day_settings ds
           set is_open = v_res.prior_day_is_open
         where ds.setting_date = v_res.reserved_date
           and ds.is_open is true;
        if found then
          v_reclosed_dates := array_append(v_reclosed_dates, v_res.reserved_date);
        end if;
      end if;

      update public.emergency_closure_reservations
         set status = 'released',
             released_at = now(),
             release_reason = v_release_reason
       where id = v_res.id;
      v_released_dates := array_append(v_released_dates, v_res.reserved_date);
    end if;
  end loop;

  update public.emergency_closures
     set status = case when p_trigger = 'staff_cancelled' then 'cancelled' else 'resolved' end,
         resolved_at = now(),
         resolved_by = p_actor_id,
         resolution_trigger = p_trigger
   where id = p_closure_id;

  update smarter_dog_private.emergency_rebooking_invitations
     set status = 'revoked',
         revoked_at = now(),
         revoked_reason = case when p_trigger = 'staff_cancelled' then 'closure_cancelled' else 'closure_resolved' end
   where closure_id = p_closure_id
     and status = 'active';

  update smarter_dog_private.emergency_rebooking_notifications
     set state = 'cancelled'
   where closure_id = p_closure_id
     and state in ('awaiting_approval', 'pending', 'reserved');

  insert into public.emergency_closure_events (
    closure_id, event_type, actor_type, actor_id, payload
  ) values (
    p_closure_id,
    v_event_type,
    case when p_actor_id is not null then 'staff' else 'system' end,
    p_actor_id,
    jsonb_build_object(
      'trigger', p_trigger,
      'releasedDates', v_released_dates,
      'reclosedDates', v_reclosed_dates,
      'retainedStaffOnlyDates', v_retained_dates
    )
  );

  return true;
end;
$$;

revoke all on function smarter_dog_private.emergency_rebooking_maybe_auto_release(uuid, text, uuid)
  from public, anon, authenticated, service_role;

-- ── 5. Staff preview, activation, and dashboard read RPCs ───────────

create or replace function public.preview_emergency_closure(
  p_closure_date date,
  p_replacement_dates date[] default '{}'::date[]
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_today_ldn date := ((now() at time zone 'Europe/London'))::date;
  v_daily_cap integer;
  v_fingerprint text;
  v_existing_active_id uuid;
  v_affected_visits jsonb := '[]'::jsonb;
  v_excluded_bookings jsonb := '[]'::jsonb;
  v_flagged_visits jsonb := '[]'::jsonb;
  v_assessments jsonb := '[]'::jsonb;
  v_total_affected_dogs integer := 0;
  v_total_remaining_cap integer := 0;
  v_has_large_affected boolean := false;
  v_any_large_can_fit boolean := false;
  v_rep_dates date[];
  v_d date;
  v_ds public.day_settings%rowtype;
  v_is_holiday boolean;
  v_reserved_by uuid;
  v_was_closed boolean;
  v_existing_count integer;
  v_remaining integer;
  v_blocked_seats integer;
  v_large_fit boolean;
  v_is_valid boolean;
  v_reasons text[];
begin
  if not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  if p_closure_date is null then
    raise exception 'closure_date_is_required' using errcode = '22023';
  end if;

  select coalesce((select sc.daily_dog_cap from public.salon_config sc limit 1), 14)
    into v_daily_cap;

  select coalesce(array_agg(distinct d order by d), '{}'::date[])
    into v_rep_dates
    from unnest(coalesce(p_replacement_dates, '{}'::date[])) as d
   where d is not null;

  v_fingerprint := smarter_dog_private.emergency_closure_diary_fingerprint(p_closure_date, v_rep_dates);

  select c.id
    into v_existing_active_id
    from public.emergency_closures c
   where c.closure_date = p_closure_date
     and c.status = 'active'
   limit 1;

  -- Excluded rows (Completed, Cancelled, No-show)
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'bookingId', b.id,
        'visitId', b.visit_id,
        'dogId', b.dog_id,
        'dogName', d.name,
        'humanId', h.id,
        'humanName', nullif(trim(concat_ws(' ', h.name, h.surname)), ''),
        'slot', b.slot,
        'size', b.size,
        'service', b.service,
        'status', coalesce(b.status, 'Booked')
      )
      order by b.slot, d.name, b.id
    ),
    '[]'::jsonb
  )
  into v_excluded_bookings
  from public.bookings b
  join public.dogs d on d.id = b.dog_id
  join public.humans h on h.id = d.human_id
  where b.booking_date = p_closure_date
    and coalesce(b.status, 'Booked') in ('Completed', 'Cancelled', 'No-show');

  -- Displaceable visits: grouped strictly by visit_id, allow-listing only
  -- visits where every included row on the date is Booked/Reconfirmed and
  -- every dog has a confirmed size.
  with active_rows as (
    select
      b.*,
      d.name as dog_name,
      d.breed as dog_breed,
      d.size as authoritative_size,
      d.is_pregnant as dog_is_pregnant,
      d.human_id as owner_id,
      nullif(trim(concat_ws(' ', h.name, h.surname)), '') as owner_name,
      h.phone as owner_phone,
      h.email as owner_email,
      h.whatsapp as owner_whatsapp,
      h.whatsapp_opted_out as owner_whatsapp_opted_out,
      h.sms_opted_out as owner_sms_opted_out,
      exists (
        select 1
          from public.deposit_payments dp
         where dp.booking_id = b.id
           and dp.status = 'pending'
      ) as has_pending_deposit
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
    join public.humans h on h.id = d.human_id
    where b.booking_date = p_closure_date
      and coalesce(b.status, 'Booked') not in ('Completed', 'Cancelled', 'No-show')
  ),
  visit_rollup as (
    select
      ar.visit_id,
      ar.owner_id,
      ar.owner_name,
      min(ar.slot) as first_slot,
      count(*) filter (where ar.visit_membership_state <> 'included') as non_included_count,
      count(*) filter (where coalesce(ar.status, 'Booked') not in ('Booked', 'Reconfirmed')) as started_or_other_count,
      count(*) filter (where coalesce(ar.status, 'Booked') in ('Booked', 'Reconfirmed')) as displaceable_count,
      count(*) filter (where ar.authoritative_size is null or ar.authoritative_size not in ('small', 'medium', 'large')) as unconfirmed_size_count,
      bool_or(ar.dog_is_pregnant) as has_pregnant_dog,
      bool_or(ar.has_pending_deposit) as has_pending_deposit,
      bool_or(ar.authoritative_size = 'large') as has_large_dog,
      bool_or(coalesce(ar.confirmation_channel, 'auto') = 'none') as has_channel_none,
      jsonb_agg(
        jsonb_build_object(
          'bookingId', ar.id,
          'dogId', ar.dog_id,
          'dogName', ar.dog_name,
          'breed', ar.dog_breed,
          'slot', ar.slot,
          'size', coalesce(ar.authoritative_size, ar.size),
          'service', ar.service,
          'addons', coalesce(ar.addons, '{}'::text[]),
          'status', coalesce(ar.status, 'Booked'),
          'payment', ar.payment,
          'depositRequired', ar.deposit_required,
          'depositAmount', ar.deposit_amount,
          'paidAmount', ar.paid_amount,
          'confirmationChannel', coalesce(ar.confirmation_channel, 'auto'),
          'notifyHumanIds', coalesce(ar.notify_human_ids, '{}'::uuid[]),
          'isPregnant', ar.dog_is_pregnant,
          'hasPendingDeposit', ar.has_pending_deposit
        )
        order by ar.slot, ar.dog_name, ar.id
      ) as lines,
      count(*)::integer as dog_count,
      bool_or(
        ar.owner_phone is not null or ar.owner_email is not null
      ) as has_contact_info
    from active_rows ar
    group by ar.visit_id, ar.owner_id, ar.owner_name
  )
  select
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'visitId', vr.visit_id,
          'humanId', vr.owner_id,
          'humanName', vr.owner_name,
          'dogCount', vr.dog_count,
          'firstSlot', vr.first_slot,
          'hasLargeDog', vr.has_large_dog,
          'lines', vr.lines,
          'warnings', array_remove(array[
            case when vr.has_pregnant_dog then 'pregnant_dog' end,
            case when vr.has_pending_deposit then 'pending_square_deposit' end,
            case when vr.has_channel_none then 'notifications_suppressed_by_booking' end,
            case when not vr.has_contact_info then 'missing_contact_details' end
          ], null)
        )
        order by vr.first_slot, vr.owner_name, vr.visit_id
      ) filter (
        where vr.visit_id is not null
          and vr.non_included_count = 0
          and vr.started_or_other_count = 0
          and vr.unconfirmed_size_count = 0
          and vr.displaceable_count between 1 and 4
      ),
      '[]'::jsonb
    ),
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'visitId', vr.visit_id,
          'humanId', vr.owner_id,
          'humanName', vr.owner_name,
          'dogCount', vr.dog_count,
          'firstSlot', vr.first_slot,
          'lines', vr.lines,
          'flagReason', case
            when vr.visit_id is null then 'missing_visit_identity'
            when vr.non_included_count > 0 then 'non_included_membership'
            when vr.started_or_other_count > 0 and vr.displaceable_count > 0 then 'mixed_started_and_booked'
            when vr.started_or_other_count > 0 then 'already_started'
            when vr.unconfirmed_size_count > 0 then 'dog_size_unconfirmed'
            when vr.displaceable_count not between 1 and 4 then 'visit_exceeds_group_limit'
            when vr.has_pregnant_dog then 'pregnant_dog_requires_staff_arrangement'
            when vr.has_pending_deposit then 'pending_square_deposit'
            else 'unusual_state'
          end
        )
        order by vr.first_slot, vr.owner_name, vr.visit_id
      ) filter (
        where vr.visit_id is null
          or vr.non_included_count > 0
          or vr.started_or_other_count > 0
          or vr.unconfirmed_size_count > 0
          or vr.displaceable_count not between 1 and 4
          or vr.has_pregnant_dog
          or vr.has_pending_deposit
      ),
      '[]'::jsonb
    ),
    coalesce(
      sum(vr.dog_count) filter (
        where vr.visit_id is not null
          and vr.non_included_count = 0
          and vr.started_or_other_count = 0
          and vr.unconfirmed_size_count = 0
          and vr.displaceable_count between 1 and 4
      ),
      0
    )::integer,
    coalesce(
      bool_or(vr.has_large_dog) filter (
        where vr.visit_id is not null
          and vr.non_included_count = 0
          and vr.started_or_other_count = 0
          and vr.unconfirmed_size_count = 0
          and vr.displaceable_count between 1 and 4
      ),
      false
    )
  into v_affected_visits, v_flagged_visits, v_total_affected_dogs, v_has_large_affected
  from visit_rollup vr;

  foreach v_d in array v_rep_dates loop
    select * into v_ds from public.day_settings ds where ds.setting_date = v_d;

    select exists (
      select 1
        from public.salon_holidays h
       where h.enabled
         and v_d >= h.closed_from
         and v_d < h.reopens_on
    )
    into v_is_holiday;

    select r.closure_id
      into v_reserved_by
      from public.emergency_closure_reservations r
     where r.reserved_date = v_d
       and r.status = 'active'
     limit 1;

    v_was_closed := not smarter_dog_private.holiday_day_is_open(v_d, v_ds.is_open)
      or exists (
        select 1
          from public.emergency_closure_reservations rr
         where rr.reserved_date = v_d
           and rr.status = 'retained_staff_only'
      );

    select count(*)::integer
      into v_existing_count
      from public.bookings b
     where b.booking_date = v_d
       and public.booking_occupies_seat(b.status);

    select count(*)::integer
      into v_blocked_seats
      from public.day_settings ds,
           lateral jsonb_each(coalesce(ds.overrides, '{}'::jsonb)) as slot_kv(slot_key, seats_json),
           lateral jsonb_each_text(case when jsonb_typeof(slot_kv.seats_json) = 'object' then slot_kv.seats_json else '{}'::jsonb end) as seat(k, v)
     where ds.setting_date = v_d
       and seat.k ~ '^[0-9]+$'
       and seat.v = 'blocked';

    v_reasons := '{}'::text[];
    if v_d <= v_today_ldn then
      v_reasons := array_append(v_reasons, 'date_must_be_future');
    end if;
    if v_d = p_closure_date then
      v_reasons := array_append(v_reasons, 'same_as_closure_date');
    end if;
    if v_is_holiday then
      v_reasons := array_append(v_reasons, 'salon_holiday_conflict');
    end if;
    if v_reserved_by is not null then
      v_reasons := array_append(v_reasons, 'already_reserved_by_closure');
    end if;
    if v_was_closed then
      v_reasons := array_append(v_reasons, 'normally_closed_requires_staffing_auth');
    end if;

    v_is_valid := (v_d > v_today_ldn)
      and (v_d <> p_closure_date)
      and not v_is_holiday
      and v_reserved_by is null;

    v_remaining := case
      when v_is_valid then greatest(v_daily_cap - v_existing_count, 0)
      else 0
    end;

    v_large_fit := case
      when not v_is_valid then false
      when v_was_closed then (v_remaining > 0)
      else public.large_dog_can_fit_on_day(v_d)
    end;

    if v_is_valid then
      v_total_remaining_cap := v_total_remaining_cap + v_remaining;
      if v_large_fit then
        v_any_large_can_fit := true;
      end if;
    end if;

    v_assessments := v_assessments || jsonb_build_array(
      jsonb_build_object(
        'date', v_d,
        'validBaseDate', v_is_valid,
        'wasNormallyClosed', v_was_closed,
        'isHolidayConflict', v_is_holiday,
        'alreadyReservedClosureId', v_reserved_by,
        'existingBookingsCount', v_existing_count,
        'dailyDogCap', v_daily_cap,
        'remainingDailyCapacity', v_remaining,
        'blockedSeatsCount', coalesce(v_blocked_seats, 0),
        'largeDogCanFit', v_large_fit,
        'reasons', to_jsonb(v_reasons)
      )
    );
  end loop;

  return jsonb_build_object(
    'closureDate', p_closure_date,
    'diaryFingerprint', v_fingerprint,
    'existingActiveClosureId', v_existing_active_id,
    'dailyDogCap', v_daily_cap,
    'affectedVisits', v_affected_visits,
    'excludedBookings', v_excluded_bookings,
    'flaggedVisits', v_flagged_visits,
    'totalAffectedVisits', jsonb_array_length(v_affected_visits),
    'totalAffectedDogs', v_total_affected_dogs,
    'flaggedReviewCount', jsonb_array_length(v_flagged_visits),
    'replacementDateAssessments', v_assessments,
    'totalRemainingCapacity', v_total_remaining_cap,
    'capacitySufficient', (
      v_total_affected_dogs = 0
      or (
        v_total_remaining_cap >= v_total_affected_dogs
        and (not v_has_large_affected or v_any_large_can_fit)
      )
    )
  );
end;
$$;

revoke all on function public.preview_emergency_closure(date, date[]) from public, anon, authenticated, service_role;
grant execute on function public.preview_emergency_closure(date, date[]) to authenticated;

create or replace function public.activate_emergency_closure(p_input jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_today_ldn date := ((now() at time zone 'Europe/London'))::date;
  v_idempotency_key text;
  v_closure_date date;
  v_reason_code text;
  v_internal_note text;
  v_expected_fingerprint text;
  v_allow_partial boolean;
  v_rep_items jsonb;
  v_rep_dates date[];
  v_lock_dates date[];
  v_d date;
  v_existing public.emergency_closures%rowtype;
  v_existing_rep_dates date[];
  v_live_fingerprint text;
  v_preview jsonb;
  v_daily_cap integer;
  v_total_remaining integer := 0;
  v_total_affected_dogs integer := 0;
  v_has_large_affected boolean := false;
  v_any_large_fit boolean := false;
  v_closure_id uuid;
  v_item jsonb;
  v_pos smallint := 0;
  v_staffing_auth boolean;
  v_staffing_note text;
  v_ds public.day_settings%rowtype;
  v_was_closed boolean;
  v_inherited boolean;
  v_inherited_prior boolean;
  v_existing_count integer;
  v_visit jsonb;
  v_affected_visit_id uuid;
  v_affected_visit_count integer := 0;
  v_flagged_count integer := 0;
  v_auto_released boolean := false;
  v_booking_ids uuid[];
  v_dog_ids uuid[];
  v_recipient_ids uuid[];
  v_recipient_id uuid;
  v_pref_channel text;
  v_reservations_out jsonb;
begin
  if v_actor is null or not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  if p_input is null or jsonb_typeof(p_input) <> 'object' then
    raise exception 'invalid_emergency_closure_payload' using errcode = '22023';
  end if;

  v_idempotency_key := nullif(btrim(coalesce(p_input->>'idempotencyKey', '')), '');
  if v_idempotency_key is null or char_length(v_idempotency_key) > 128 then
    raise exception 'emergency_closure_idempotency_key_required' using errcode = '22023';
  end if;

  begin
    v_closure_date := (p_input->>'closureDate')::date;
  exception when others then
    raise exception 'closure_date_is_required' using errcode = '22023';
  end;

  if v_closure_date is null or v_closure_date < v_today_ldn then
    raise exception 'emergency_closure_date_must_not_be_past' using errcode = '22023';
  end if;

  v_reason_code := nullif(btrim(coalesce(p_input->>'reasonCode', '')), '');
  if v_reason_code is null or v_reason_code not in ('staff_sickness', 'emergency_closure', 'other') then
    raise exception 'invalid_emergency_closure_reason' using errcode = '22023';
  end if;

  v_internal_note := nullif(btrim(coalesce(p_input->>'internalNote', '')), '');
  if v_internal_note is not null and char_length(v_internal_note) > 1000 then
    raise exception 'emergency_closure_note_too_long' using errcode = '22023';
  end if;

  v_expected_fingerprint := nullif(btrim(coalesce(p_input->>'expectedDiaryFingerprint', '')), '');
  v_allow_partial := coalesce((p_input->>'allowPartialManualResolution')::boolean, false);

  v_rep_items := p_input->'replacementDates';
  if v_rep_items is null or jsonb_typeof(v_rep_items) <> 'array'
     or jsonb_array_length(v_rep_items) < 1
     or jsonb_array_length(v_rep_items) > 3 then
    raise exception 'emergency_closure_requires_1_to_3_replacement_dates' using errcode = '22023';
  end if;

  begin
    select array_agg((case
        when jsonb_typeof(e) = 'string' then (e#>>'{}')::date
        else (e->>'date')::date
      end) order by (case
        when jsonb_typeof(e) = 'string' then (e#>>'{}')::date
        else (e->>'date')::date
      end))
      into v_rep_dates
      from jsonb_array_elements(v_rep_items) e;
  exception when others then
    raise exception 'invalid_replacement_date' using errcode = '22023';
  end;

  if v_rep_dates is null
     or cardinality(v_rep_dates) <> (select count(distinct d) from unnest(v_rep_dates) d) then
    raise exception 'replacement_dates_must_be_distinct' using errcode = '22023';
  end if;

  foreach v_d in array v_rep_dates loop
    if v_d is null or v_d <= v_today_ldn or v_d = v_closure_date then
      raise exception 'replacement_date_must_be_future_and_distinct_from_closure' using errcode = '22023';
    end if;
  end loop;

  -- Sorted date locks matching close_day_with_rearrangement_tasks and save_salon_holiday.
  select array_agg(distinct d order by d)
    into v_lock_dates
    from unnest(array[v_closure_date] || v_rep_dates) d;

  foreach v_d in array v_lock_dates loop
    perform pg_advisory_xact_lock(hashtextextended('smarter_dog|close_day|' || v_d::text, 0));
  end loop;

  -- Idempotency replay check under lock
  select *
    into v_existing
    from public.emergency_closures c
   where c.idempotency_key = v_idempotency_key
   for update;

  if found then
    select coalesce(array_agg(r.reserved_date order by r.reserved_date), '{}'::date[])
      into v_existing_rep_dates
      from public.emergency_closure_reservations r
     where r.closure_id = v_existing.id;

    if v_existing.closure_date is distinct from v_closure_date
       or v_existing.reason_code is distinct from v_reason_code
       or v_existing_rep_dates is distinct from v_rep_dates then
      raise exception 'emergency_closure_idempotency_conflict' using errcode = '22023';
    end if;

    select coalesce(jsonb_agg(to_jsonb(r) order by r.position), '[]'::jsonb)
      into v_reservations_out
      from public.emergency_closure_reservations r
     where r.closure_id = v_existing.id;

    return jsonb_build_object(
      'closureId', v_existing.id,
      'status', v_existing.status,
      'closureDate', v_existing.closure_date,
      'affectedVisitCount', v_existing.expected_visit_count,
      'flaggedReviewCount', v_existing.flagged_review_count,
      'autoReleased', (v_existing.status = 'resolved'),
      'replayed', true,
      'reservations', v_reservations_out
    );
  end if;

  if exists (
    select 1
      from public.emergency_closures c
     where c.closure_date = v_closure_date
       and c.status = 'active'
  ) then
    raise exception 'emergency_closure_already_active' using errcode = '40001';
  end if;

  v_live_fingerprint := smarter_dog_private.emergency_closure_diary_fingerprint(v_closure_date, v_rep_dates);
  if v_expected_fingerprint is not null and v_expected_fingerprint is distinct from v_live_fingerprint then
    raise exception 'emergency_closure_diary_stale' using errcode = '40001';
  end if;

  v_preview := public.preview_emergency_closure(v_closure_date, v_rep_dates);
  v_daily_cap := (v_preview->>'dailyDogCap')::integer;
  v_total_affected_dogs := (v_preview->>'totalAffectedDogs')::integer;
  v_flagged_count := (v_preview->>'flaggedReviewCount')::integer;

  -- Close the affected salon date atomically with linked rearrangement tasks.
  perform public.close_day_with_rearrangement_tasks(v_closure_date);

  insert into public.emergency_closures (
    closure_date,
    reason_code,
    internal_note,
    status,
    diary_fingerprint,
    idempotency_key,
    expected_visit_count,
    flagged_review_count,
    flagged_review_snapshot,
    capacity_summary,
    allow_partial_manual_resolution,
    activated_by
  ) values (
    v_closure_date,
    v_reason_code,
    v_internal_note,
    'active',
    v_live_fingerprint,
    v_idempotency_key,
    jsonb_array_length(v_preview->'affectedVisits'),
    v_flagged_count,
    v_preview->'flaggedVisits',
    jsonb_build_object(
      'dailyDogCap', v_daily_cap,
      'totalAffectedDogs', v_total_affected_dogs,
      'assessments', v_preview->'replacementDateAssessments'
    ),
    v_allow_partial,
    v_actor
  )
  returning id into v_closure_id;

  -- Validate and create up to 3 private replacement-date reservations
  for v_item in select * from jsonb_array_elements(v_rep_items) loop
    v_pos := v_pos + 1;
    if jsonb_typeof(v_item) = 'string' then
      v_d := (v_item#>>'{}')::date;
      v_staffing_auth := false;
      v_staffing_note := null;
    else
      v_d := (v_item->>'date')::date;
      v_staffing_auth := coalesce((v_item->>'staffingAuthorised')::boolean, false);
      v_staffing_note := nullif(btrim(coalesce(v_item->>'staffingNote', '')), '');
    end if;

    if exists (
      select 1
        from public.salon_holidays h
       where h.enabled
         and v_d >= h.closed_from
         and v_d < h.reopens_on
    ) then
      raise exception 'emergency_closure_replacement_holiday_conflict' using errcode = '22023';
    end if;

    if exists (
      select 1
        from public.emergency_closure_reservations r
       where r.reserved_date = v_d
         and r.status = 'active'
    ) then
      raise exception 'emergency_closure_replacement_already_reserved' using errcode = '40001';
    end if;

    select * into v_ds from public.day_settings ds where ds.setting_date = v_d;
    v_was_closed := not smarter_dog_private.holiday_day_is_open(v_d, v_ds.is_open)
      or exists (
        select 1
          from public.emergency_closure_reservations rr
         where rr.reserved_date = v_d
           and rr.status = 'retained_staff_only'
      );

    if v_was_closed and not v_staffing_auth then
      raise exception 'replacement_date_closed_requires_staffing_auth' using errcode = '22023';
    end if;

    -- A retained_staff_only day from an earlier closure passes to this one:
    -- it keeps the original "was closed" record, so this closure's release
    -- can still put the day back to closed.
    v_inherited_prior := null;
    v_inherited := false;
    update public.emergency_closure_reservations rr
       set status = 'released',
           released_at = now(),
           release_reason = 'superseded'
     where rr.reserved_date = v_d
       and rr.status = 'retained_staff_only'
    returning true, rr.prior_day_is_open
      into v_inherited, v_inherited_prior;
    v_inherited := coalesce(v_inherited, false);

    if v_was_closed and v_staffing_auth and jsonb_array_length(v_preview->'affectedVisits') > 0 then
      insert into public.day_settings (setting_date, is_open)
      values (v_d, true)
      on conflict (setting_date)
      do update set is_open = true;
    end if;

    select count(*)::integer
      into v_existing_count
      from public.bookings b
     where b.booking_date = v_d
       and public.booking_occupies_seat(b.status);

    v_total_remaining := v_total_remaining + greatest(v_daily_cap - v_existing_count, 0);
    if public.large_dog_can_fit_on_day(v_d) then
      v_any_large_fit := true;
    end if;

    insert into public.emergency_closure_reservations (
      closure_id,
      reserved_date,
      position,
      status,
      was_normally_closed,
      staffing_authorised,
      staffing_authorised_by,
      staffing_authorised_at,
      staffing_note,
      prior_day_is_open,
      opened_by_closure
    ) values (
      v_closure_id,
      v_d,
      v_pos,
      'active',
      v_was_closed,
      case when v_was_closed then true else v_staffing_auth end,
      case when v_was_closed or v_staffing_auth then v_actor else null end,
      case when v_was_closed or v_staffing_auth then now() else null end,
      v_staffing_note,
      case when v_inherited then v_inherited_prior else v_ds.is_open end,
      v_inherited
        or (v_was_closed and v_staffing_auth and jsonb_array_length(v_preview->'affectedVisits') > 0)
    );
  end loop;

  select exists (
    select 1
      from jsonb_array_elements(v_preview->'affectedVisits') av
     where coalesce((av->>'hasLargeDog')::boolean, false)
  )
  into v_has_large_affected;

  if v_total_affected_dogs > 0
     and (
       v_total_remaining < v_total_affected_dogs
       or (v_has_large_affected and not v_any_large_fit)
     )
     and not v_allow_partial then
    raise exception 'emergency_closure_insufficient_capacity' using errcode = '22023';
  end if;

  -- Snapshot each affected visit strictly by visit_id and queue awaiting-approval intents
  for v_visit in select * from jsonb_array_elements(v_preview->'affectedVisits') loop
    v_affected_visit_count := v_affected_visit_count + 1;

    select
      array_agg(b.id order by b.slot, b.id),
      array_agg(b.dog_id order by b.slot, b.id)
    into v_booking_ids, v_dog_ids
    from public.bookings b
    where b.id in (
      select (line->>'bookingId')::uuid
      from jsonb_array_elements(v_visit->'lines') line
    );

    insert into public.emergency_closure_visits (
      closure_id,
      original_visit_id,
      human_id,
      original_booking_ids,
      dog_ids,
      original_lines,
      displacement_state,
      resolution_status
    ) values (
      v_closure_id,
      (v_visit->>'visitId')::uuid,
      (v_visit->>'humanId')::uuid,
      v_booking_ids,
      v_dog_ids,
      v_visit->'lines',
      'displaced',
      case
        when exists (
          select 1
          from jsonb_array_elements_text(coalesce(v_visit->'warnings', '[]'::jsonb)) w
          where w in ('pregnant_dog', 'pending_square_deposit', 'missing_contact_details')
        ) then 'needs_manual_assistance'
        else 'unresolved'
      end
    )
    returning id into v_affected_visit_id;

    -- Resolve distinct recipients preserving booking notify_human_ids semantics
    select coalesce(array_agg(distinct rec_id), array[(v_visit->>'humanId')::uuid])
      into v_recipient_ids
      from (
        select coalesce(
          nullif(array_remove(b.notify_human_ids, null), '{}'::uuid[]),
          array[(v_visit->>'humanId')::uuid]
        ) as arr
        from public.bookings b
        where b.id = any (v_booking_ids)
      ) sub,
      unnest(sub.arr) as rec_id
      where rec_id is not null;

    select coalesce(
      nullif(min(coalesce(b.confirmation_channel, 'auto')) filter (where coalesce(b.confirmation_channel, 'auto') <> 'auto'), ''),
      'auto'
    )
    into v_pref_channel
    from public.bookings b
    where b.id = any (v_booking_ids);

    if v_pref_channel not in ('auto', 'whatsapp', 'sms', 'none') then
      v_pref_channel := 'auto';
    end if;

    foreach v_recipient_id in array v_recipient_ids loop
      insert into smarter_dog_private.emergency_rebooking_notifications (
        closure_id,
        affected_visit_id,
        recipient_id,
        state,
        preferred_channel,
        idempotency_key
      ) values (
        v_closure_id,
        v_affected_visit_id,
        v_recipient_id,
        case when v_pref_channel = 'none' then 'suppressed' else 'awaiting_approval' end,
        v_pref_channel,
        v_closure_id::text || '|' || v_affected_visit_id::text || '|' || v_recipient_id::text
      )
      on conflict (affected_visit_id, recipient_id) do nothing;
    end loop;
  end loop;

  insert into public.emergency_closure_events (
    closure_id, event_type, actor_type, actor_id, payload
  ) values
  (
    v_closure_id,
    'closure_activated',
    'staff',
    v_actor,
    jsonb_build_object(
      'closureDate', v_closure_date,
      'reasonCode', v_reason_code,
      'affectedVisitCount', v_affected_visit_count,
      'flaggedReviewCount', v_flagged_count
    )
  ),
  (
    v_closure_id,
    'reservations_created',
    'staff',
    v_actor,
    jsonb_build_object('replacementDates', v_rep_dates)
  );

  if v_affected_visit_count = 0 then
    v_auto_released := smarter_dog_private.emergency_rebooking_maybe_auto_release(
      v_closure_id,
      'zero_affected_visits',
      v_actor
    );
  end if;

  select coalesce(jsonb_agg(to_jsonb(r) order by r.position), '[]'::jsonb)
    into v_reservations_out
    from public.emergency_closure_reservations r
   where r.closure_id = v_closure_id;

  return jsonb_build_object(
    'closureId', v_closure_id,
    'status', case when v_auto_released then 'resolved' else 'active' end,
    'closureDate', v_closure_date,
    'affectedVisitCount', v_affected_visit_count,
    'flaggedReviewCount', v_flagged_count,
    'autoReleased', v_auto_released,
    'replayed', false,
    'reservations', v_reservations_out
  );
end;
$$;

revoke all on function public.activate_emergency_closure(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.activate_emergency_closure(jsonb) to authenticated;

create or replace function public.list_emergency_closures(p_limit integer default 25)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_limit integer := greatest(1, least(coalesce(p_limit, 25), 100));
begin
  if not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  return (
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', c.id,
          'closureDate', c.closure_date,
          'reasonCode', c.reason_code,
          'internalNote', c.internal_note,
          'status', c.status,
          'expectedVisitCount', c.expected_visit_count,
          'flaggedReviewCount', c.flagged_review_count,
          'activatedAt', c.activated_at,
          'resolvedAt', c.resolved_at,
          'resolutionTrigger', c.resolution_trigger,
          'reservations', (
            select coalesce(jsonb_agg(jsonb_build_object(
              'id', r.id,
              'reservedDate', r.reserved_date,
              'position', r.position,
              'status', r.status,
              'wasNormallyClosed', r.was_normally_closed,
              'staffingAuthorised', r.staffing_authorised,
              'releasedAt', r.released_at,
              'releaseReason', r.release_reason
            ) order by r.position), '[]'::jsonb)
            from public.emergency_closure_reservations r
            where r.closure_id = c.id
          ),
          'unresolvedCount', (
            select count(*)::integer
            from public.emergency_closure_visits v
            where v.closure_id = c.id and v.resolution_status <> 'resolved'
          )
        )
        order by
          case when c.status = 'active' then 0 else 1 end,
          c.closure_date desc,
          c.activated_at desc
      ),
      '[]'::jsonb
    )
    from (
      select *
      from public.emergency_closures
      order by
        case when status = 'active' then 0 else 1 end,
        closure_date desc,
        activated_at desc
      limit v_limit
    ) c
  );
end;
$$;

revoke all on function public.list_emergency_closures(integer) from public, anon, authenticated, service_role;
grant execute on function public.list_emergency_closures(integer) to authenticated;

create or replace function public.get_emergency_closure_dashboard(
  p_closure_id uuid default null,
  p_closure_date date default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_closure public.emergency_closures%rowtype;
  v_reservations jsonb;
  v_visits jsonb;
  v_events jsonb;
  v_counts jsonb;
begin
  if not coalesce(public.is_staff(), false) then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  if p_closure_id is not null then
    select * into v_closure from public.emergency_closures where id = p_closure_id;
  elsif p_closure_date is not null then
    select *
      into v_closure
      from public.emergency_closures
     where closure_date = p_closure_date
     order by case when status = 'active' then 0 else 1 end, activated_at desc
     limit 1;
  else
    select *
      into v_closure
      from public.emergency_closures
     order by case when status = 'active' then 0 else 1 end, activated_at desc
     limit 1;
  end if;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', r.id,
        'reservedDate', r.reserved_date,
        'position', r.position,
        'status', r.status,
        'wasNormallyClosed', r.was_normally_closed,
        'staffingAuthorised', r.staffing_authorised,
        'staffingNote', r.staffing_note,
        'releasedAt', r.released_at,
        'releaseReason', r.release_reason
      )
      order by r.position
    ),
    '[]'::jsonb
  )
  into v_reservations
  from public.emergency_closure_reservations r
  where r.closure_id = v_closure.id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', v.id,
        'originalVisitId', v.original_visit_id,
        'humanId', v.human_id,
        'humanName', nullif(trim(concat_ws(' ', h.name, h.surname)), ''),
        'originalBookingIds', v.original_booking_ids,
        'dogIds', v.dog_ids,
        'originalLines', v.original_lines,
        'displacementState', v.displacement_state,
        'resolutionStatus', v.resolution_status,
        'resolutionOutcome', v.resolution_outcome,
        'resolutionNote', v.resolution_note,
        'replacementVisitId', v.replacement_visit_id,
        'replacementBookingIds', v.replacement_booking_ids,
        'replacementDate', v.replacement_date,
        'replacementSlots', v.replacement_slots,
        'followupTodoId', v.followup_todo_id,
        'resolvedAt', v.resolved_at,
        'customerRespondedAt', v.customer_responded_at,
        'invitation', (
          select jsonb_build_object(
            'id', inv.id,
            'status', inv.status,
            'issuedAt', inv.issued_at,
            'expiresAt', inv.expires_at,
            'lastViewedAt', inv.last_viewed_at,
            'viewCount', inv.view_count
          )
          from smarter_dog_private.emergency_rebooking_invitations inv
          where inv.affected_visit_id = v.id
          order by inv.issued_at desc
          limit 1
        ),
        'notifications', (
          select coalesce(jsonb_agg(jsonb_build_object(
            'id', n.id,
            'recipientId', n.recipient_id,
            'recipientName', nullif(trim(concat_ws(' ', rh.name, rh.surname)), ''),
            'state', case
              when n.state = 'sending' and n.attempted_at < now() - interval '2 minutes' then 'delivery_unknown'
              else n.state
            end,
            'preferredChannel', n.preferred_channel,
            'activeChannel', n.active_channel,
            'attemptCount', n.attempt_count,
            'attemptedAt', n.attempted_at,
            'deliveredAt', n.delivered_at,
            'providerMessageId', n.provider_message_id,
            'failureCode', n.failure_code,
            'approvedAt', n.approved_at,
            'reconciledAt', n.reconciled_at,
            'reconciliationNote', n.reconciliation_note
          ) order by n.created_at, n.id), '[]'::jsonb)
          from smarter_dog_private.emergency_rebooking_notifications n
          left join public.humans rh on rh.id = n.recipient_id
          where n.affected_visit_id = v.id
        )
      )
      order by v.created_at, v.id
    ),
    '[]'::jsonb
  )
  into v_visits
  from public.emergency_closure_visits v
  left join public.humans h on h.id = v.human_id
  where v.closure_id = v_closure.id;

  select jsonb_build_object(
    'totalVisits', count(*)::integer,
    'awaitingNotification', count(*) filter (
      where exists (
        select 1 from smarter_dog_private.emergency_rebooking_notifications n
        where n.affected_visit_id = v.id and n.state = 'awaiting_approval'
      ) and v.resolution_status <> 'resolved'
    )::integer,
    'notificationPending', count(*) filter (
      where exists (
        select 1 from smarter_dog_private.emergency_rebooking_notifications n
        where n.affected_visit_id = v.id and n.state in ('pending', 'reserved', 'sending')
      ) and v.resolution_status <> 'resolved'
    )::integer,
    'messageSentOrDelivered', count(*) filter (
      where exists (
        select 1 from smarter_dog_private.emergency_rebooking_notifications n
        where n.affected_visit_id = v.id and n.state in ('sent', 'delivered')
      ) and v.resolution_status = 'unresolved'
    )::integer,
    'deliveryFailed', count(*) filter (
      where exists (
        select 1 from smarter_dog_private.emergency_rebooking_notifications n
        where n.affected_visit_id = v.id and n.state in ('failed', 'delivery_unknown')
      ) and v.resolution_status <> 'resolved'
    )::integer,
    'awaitingCustomerResponse', count(*) filter (
      where v.resolution_status = 'unresolved'
        and exists (
          select 1 from smarter_dog_private.emergency_rebooking_notifications n
          where n.affected_visit_id = v.id and n.state in ('sent', 'delivered')
        )
    )::integer,
    'rebooked', count(*) filter (
      where v.displacement_state in ('rebooked_by_customer', 'rebooked_by_staff')
    )::integer,
    'noneSuitable', count(*) filter (
      where v.resolution_status = 'none_suitable'
    )::integer,
    'needsManualAssistance', count(*) filter (
      where v.resolution_status = 'needs_manual_assistance'
    )::integer,
    'resolved', count(*) filter (
      where v.resolution_status = 'resolved'
    )::integer
  )
  into v_counts
  from public.emergency_closure_visits v
  where v.closure_id = v_closure.id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', e.id,
        'affectedVisitId', e.affected_visit_id,
        'eventType', e.event_type,
        'actorType', e.actor_type,
        'payload', e.payload,
        'occurredAt', e.occurred_at
      )
      order by e.occurred_at desc, e.id desc
    ),
    '[]'::jsonb
  )
  into v_events
  from (
    select *
    from public.emergency_closure_events
    where closure_id = v_closure.id
    order by occurred_at desc, id desc
    limit 100
  ) e;

  return jsonb_build_object(
    'closure', jsonb_build_object(
      'id', v_closure.id,
      'closureDate', v_closure.closure_date,
      'reasonCode', v_closure.reason_code,
      'internalNote', v_closure.internal_note,
      'status', v_closure.status,
      'expectedVisitCount', v_closure.expected_visit_count,
      'flaggedReviewCount', v_closure.flagged_review_count,
      'flaggedReviewSnapshot', v_closure.flagged_review_snapshot,
      'capacitySummary', v_closure.capacity_summary,
      'allowPartialManualResolution', v_closure.allow_partial_manual_resolution,
      'activatedAt', v_closure.activated_at,
      'notificationsConfirmedAt', v_closure.notifications_confirmed_at,
      'resolvedAt', v_closure.resolved_at,
      'resolutionTrigger', v_closure.resolution_trigger
    ),
    'reservations', v_reservations,
    'visits', v_visits,
    'summary', v_counts,
    'events', v_events
  );
end;
$$;

revoke all on function public.get_emergency_closure_dashboard(uuid, date) from public, anon, authenticated, service_role;
grant execute on function public.get_emergency_closure_dashboard(uuid, date) to authenticated;

commit;
