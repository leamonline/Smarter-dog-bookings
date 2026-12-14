-- ============================================================
-- Harden telemetry RPCs (#1365, #1366; parent #1346 / AE-01.F2a + F2b).
--
-- Fixes two AE-01 findings on public.log_booking_denial and
-- public.log_funnel_event:
--   1. F2a (#1365): Non-staff authenticated callers could pass any
--      p_human_id and attribute analytics rows to another customer.
--      Bind human_id to smarter_dog_private.owned_human_id() unless
--      the caller is staff (public.is_staff()) or service_role.
--   2. F2b (#1366): Bound/whitelist caller-supplied text and numeric
--      fields in both RPCs and back them with NOT VALID table CHECK
--      constraints so pre-existing rows never block deployment while
--      all future writes are bounded.
--
-- Preserves exact parameter names, types, defaults and return types
-- (CREATE OR REPLACE FUNCTION, no DROP FUNCTION) so existing web,
-- iOS and Edge callers remain compatible in any deploy order.
-- Preserves fire-and-forget semantics: invalid, mismatched or oversize
-- values are normalised, clamped or dropped rather than raising.
-- ============================================================

-- ── 1. Table-level length backstop constraints (NOT VALID) ──────────────

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_denials'::regclass
      and conname = 'booking_denials_reason_code_len_check'
  ) then
    alter table public.booking_denials
      add constraint booking_denials_reason_code_len_check
      check (char_length(reason_code) <= 64) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_denials'::regclass
      and conname = 'booking_denials_source_len_check'
  ) then
    alter table public.booking_denials
      add constraint booking_denials_source_len_check
      check (char_length(source) <= 32) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_denials'::regclass
      and conname = 'booking_denials_slot_len_check'
  ) then
    alter table public.booking_denials
      add constraint booking_denials_slot_len_check
      check (slot is null or char_length(slot) <= 16) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_denials'::regclass
      and conname = 'booking_denials_size_len_check'
  ) then
    alter table public.booking_denials
      add constraint booking_denials_size_len_check
      check (size is null or char_length(size) <= 16) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_denials'::regclass
      and conname = 'booking_denials_service_len_check'
  ) then
    alter table public.booking_denials
      add constraint booking_denials_service_len_check
      check (service is null or char_length(service) <= 64) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_denials'::regclass
      and conname = 'booking_denials_reason_detail_len_check'
  ) then
    alter table public.booking_denials
      add constraint booking_denials_reason_detail_len_check
      check (reason_detail is null or char_length(reason_detail) <= 300) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_funnel_events'::regclass
      and conname = 'booking_funnel_events_step_len_check'
  ) then
    alter table public.booking_funnel_events
      add constraint booking_funnel_events_step_len_check
      check (char_length(step) <= 64) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.booking_funnel_events'::regclass
      and conname = 'booking_funnel_events_failure_detail_len_check'
  ) then
    alter table public.booking_funnel_events
      add constraint booking_funnel_events_failure_detail_len_check
      check (failure_detail is null or char_length(failure_detail) <= 300) not valid;
  end if;
end $$;

-- ── 2. log_booking_denial: caller-bound human_id + bounded inputs ───────

create or replace function public.log_booking_denial(
  p_reason_code       text,
  p_source            text default 'unknown',
  p_requested_date    date default null,
  p_slot              text default null,
  p_size              text default null,
  p_service           text default null,
  p_dog_count         int default null,
  p_reason_detail     text default null,
  p_alternative_shown boolean default false,
  p_alternative_taken boolean default false,
  p_human_id          uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_human_id uuid;
begin
  if auth.role() = 'service_role' or public.is_staff() then
    v_human_id := p_human_id;
  else
    v_human_id := smarter_dog_private.owned_human_id();
  end if;

  insert into public.booking_denials (
    requested_date, slot, size, service, dog_count,
    reason_code, reason_detail, source,
    alternative_shown, alternative_taken, human_id
  ) values (
    p_requested_date,
    left(nullif(btrim(p_slot), ''), 16),
    case
      when lower(btrim(coalesce(p_size, ''))) in ('small', 'medium', 'large')
        then lower(btrim(p_size))
      else null
    end,
    left(nullif(btrim(p_service), ''), 64),
    case
      when p_dog_count between 0 and 20 then p_dog_count
      else null
    end,
    case
      when p_reason_code in (
        'capacity_2_2_1',
        'daily_cap',
        'slot_full',
        'seat_blocked',
        'large_dog_ineligible',
        'calendar_closed',
        'past_date',
        'past_cutoff',
        'pregnant',
        'customer_slot_blocked',
        'double_booked',
        'awaiting_approval',
        'profile_incomplete',
        'dog_size_unconfirmed',
        'dog_not_owned',
        'unavailable',
        'unknown'
      ) then p_reason_code
      else 'unknown'
    end,
    left(nullif(btrim(p_reason_detail), ''), 300),
    case
      when p_source in (
        'portal',
        'whatsapp_flow',
        'ios',
        'staff',
        'system',
        'unknown'
      ) then p_source
      else 'unknown'
    end,
    coalesce(p_alternative_shown, false),
    coalesce(p_alternative_taken, false),
    v_human_id
  )
  returning id into v_id;

  return v_id;
end;
$$;

comment on function public.log_booking_denial(text, text, date, text, text, text, int, text, boolean, boolean, uuid) is
  'Best-effort capture of a prevented booking into booking_denials. SECURITY DEFINER so authenticated portal users + the service-role WhatsApp Flow can write without a client INSERT policy. Binds human_id to smarter_dog_private.owned_human_id() for non-staff callers and whitelists/bounds caller-supplied values so fire-and-forget telemetry never raises or bloats.';

revoke execute on function public.log_booking_denial(text, text, date, text, text, text, int, text, boolean, boolean, uuid) from public, anon, authenticated;
grant execute on function public.log_booking_denial(text, text, date, text, text, text, int, text, boolean, boolean, uuid) to authenticated, service_role;

-- ── 3. log_funnel_event: caller-bound human_id + bounded inputs ─────────

create or replace function public.log_funnel_event(
  p_session_id     uuid,
  p_step           text,
  p_human_id       uuid default null,
  p_dog_count      int default null,
  p_step_index     int default null,
  p_occurred_at    timestamptz default null,
  p_blocked_reason text default null,
  p_failure_code   text default null,
  p_failure_detail text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_human_id uuid;
begin
  if auth.role() = 'service_role' or public.is_staff() then
    v_human_id := p_human_id;
  else
    v_human_id := smarter_dog_private.owned_human_id();
  end if;

  insert into public.booking_funnel_events
    (session_id, step, human_id, dog_count, step_index, occurred_at,
     blocked_reason, failure_code, failure_detail)
  values (
    p_session_id,
    case
      when p_step in (
        'started',
        'select_dogs',
        'select_service',
        'select_date',
        'select_slot',
        'confirm',
        'booked',
        'confirm_failed',
        'unknown'
      ) then p_step
      else 'unknown'
    end,
    v_human_id,
    case
      when p_dog_count between 0 and 20 then p_dog_count
      else null
    end,
    case when p_step_index < 0 then null else p_step_index end,
    p_occurred_at,
    case
      when p_blocked_reason in (
        'no_dogs_on_file', 'no_eligible_dogs', 'no_open_days_in_first_page'
      ) then p_blocked_reason
      else null
    end,
    case
      when p_failure_code in (
        'gate_rejected', 'reschedule_rule', 'slot_taken_recheck',
        'network_failed', 'server_error', 'unknown'
      ) then p_failure_code
      else null
    end,
    left(p_failure_detail, 300)
  );
end;
$$;

comment on function public.log_funnel_event(uuid, text, uuid, int, int, timestamptz, text, text, text) is
  'Best-effort insert of one booking-wizard step into booking_funnel_events. SECURITY DEFINER so authenticated portal users can write without a client INSERT policy. Binds human_id to smarter_dog_private.owned_human_id() for non-staff callers and whitelists/bounds caller-supplied values so fire-and-forget telemetry never raises or bloats.';

revoke execute on function public.log_funnel_event(uuid, text, uuid, int, int, timestamptz, text, text, text) from public, anon, authenticated;
grant execute on function public.log_funnel_event(uuid, text, uuid, int, int, timestamptz, text, text, text) to authenticated;
