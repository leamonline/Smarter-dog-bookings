-- ============================================================
-- Overdue deposits are flagged for staff, never cancelled by a timer
--
-- Until now the hourly `deposit-auto-release` job cancelled any unpaid
-- deposit booking once its pay-by time had passed, whether or not anyone had
-- looked at the bank. Owner decision, 27 December 2026: flag it for staff to
-- check instead. Also adds the two pieces that keep the customer informed:
-- a `deposit_request` log type, and a trigger that asks for the ordinary
-- confirmation once a deposit is marked received.
--
-- The function and cron job keep their names so no schedule has to change.
-- Idempotent throughout.
-- ============================================================

set local lock_timeout = '5s';

-- ── 1. Allow the new log type ────────────────────────────────
do $$
declare r record;
begin
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'notification_log'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%trigger_type%'
  loop
    execute format('alter table public.notification_log drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.notification_log
  add constraint notification_log_trigger_type_check
  check (trigger_type in (
    'confirmed', 'reminder', 'cancelled', 'waitlist_joined', 'ready', 'welcome',
    'reminder_sms_fallback', 'confirmed_sms_fallback', 'cancelled_sms_fallback',
    'staff_message', 'staff_new_booking', 'staff_cancellation', 'staff_reschedule',
    'staff_new_client', 'staff_waitlist',
    'day_closure', 'deposit_request'
  ));

-- ── 2. One to-do per overdue booking ─────────────────────────
-- Remembers what has been raised, so ticking a to-do off does not bring it
-- back an hour later.
create table if not exists smarter_dog_private.deposit_overdue_flags (
  booking_id uuid primary key references public.bookings(id) on delete cascade,
  todo_id    uuid references public.salon_todos(id) on delete set null,
  flagged_at timestamptz not null default now()
);
alter table smarter_dog_private.deposit_overdue_flags enable row level security;
revoke all on table smarter_dog_private.deposit_overdue_flags from public, anon, authenticated;

create or replace function public.run_legacy_deposit_auto_release()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count int := 0;
  v_row record;
  v_todo_id uuid;
begin
  -- Tick off to-dos whose booking has since been paid or cancelled.
  update public.salon_todos t
     set done = true, updated_at = now()
    from smarter_dog_private.deposit_overdue_flags f
    join public.bookings b on b.id = f.booking_id
   where t.id = f.todo_id
     and not t.done
     and (b.status = 'Cancelled'
          or b.deposit_received_at is not null
          or b.payment in ('Deposit Paid', 'Paid in Full'));

  if public.booking_policy_runtime() = 'active' then
    return 0;
  end if;

  for v_row in
    select b.id, b.booking_date, b.slot, b.deposit_reference,
           d.human_id, d.name as dog_name,
           nullif(btrim(concat_ws(' ', btrim(h.name), btrim(h.surname))), '') as owner_name
      from public.bookings b
      join public.dogs d on d.id = b.dog_id
      join public.humans h on h.id = d.human_id
     where b.deposit_required
       and b.deposit_received_at is null
       and coalesce(b.payment, 'Due at Pick-up') not in ('Deposit Paid', 'Paid in Full')
       and b.status = 'Booked'
       and b.deposit_due_by is not null
       and now() > b.deposit_due_by
       and b.booking_date >= (now() at time zone 'Europe/London')::date
       and exists (
         select 1 from public.booking_visits v
          where v.id = b.visit_id and v.runtime_generation = 'legacy_compat')
       and not exists (
         select 1 from smarter_dog_private.deposit_overdue_flags f
          where f.booking_id = b.id)
     order by b.booking_date, b.slot
  loop
    insert into public.salon_todos (text, done, kind, human_id, sort_order)
    values (
      'Deposit overdue: check the bank for ' || coalesce(v_row.deposit_reference, 'no reference')
        || ' — ' || coalesce(v_row.dog_name, 'a dog')
        || ' (' || coalesce(v_row.owner_name, 'owner') || '), '
        || to_char(v_row.booking_date, 'FMDy FMDD Mon') || ' at ' || v_row.slot
        || '. The booking is still held.',
      false, 'general', v_row.human_id,
      coalesce((select max(t.sort_order) from public.salon_todos t), -1) + 1
    )
    returning id into v_todo_id;

    insert into smarter_dog_private.deposit_overdue_flags (booking_id, todo_id)
    values (v_row.id, v_todo_id);
    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;
revoke all on function public.run_legacy_deposit_auto_release() from public, anon, authenticated;

comment on function public.run_legacy_deposit_auto_release() is
  'Hourly deposit check. Despite the name it releases nothing: it raises one staff to-do per overdue unpaid legacy deposit booking and ticks it off once paid or cancelled.';

-- ── 3. Deposit marked received -> ordinary confirmation ──────
-- notify-booking-confirmed holds the confirmation while a deposit is
-- outstanding; this asks it again once the money is in.
create or replace function public.notify_on_deposit_received()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    perform net.http_post(
      url     := get_supabase_url() || '/functions/v1/notify-booking-confirmed',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || coalesce(get_webhook_secret(), '')
      ),
      body    := jsonb_build_object(
        'type',   'UPDATE',
        'table',  'bookings',
        'record', row_to_json(NEW)
      )
    );
  exception when others then
    raise warning 'notify_on_deposit_received: outbound notification failed (%) — the booking write is unaffected', sqlerrm;
  end;
  return new;
end;
$$;
revoke execute on function public.notify_on_deposit_received() from public, anon, authenticated;

drop trigger if exists notify_on_deposit_received on public.bookings;
create trigger notify_on_deposit_received
  after update on public.bookings
  for each row
  when (
    old.deposit_received_at is null
    and new.deposit_received_at is not null
    and new.deposit_required
    and new.status = 'Booked'
    and new.booking_date >= (now() at time zone 'Europe/London')::date
  )
  execute function public.notify_on_deposit_received();
