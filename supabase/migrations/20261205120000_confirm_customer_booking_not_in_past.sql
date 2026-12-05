-- confirm_customer_booking never advances a visit that has already happened.
--
-- Forward-only correction to 20261201160000_ios_customer_confirm_payment_reschedule.sql
-- (pull request #1384). That file is recorded on staging, so it is not edited;
-- this later migration replaces the one function it got wrong.
--
-- Defect: confirm_customer_booking advanced any owned Booked row to
-- Reconfirmed with no date check, so a stale reminder action, or a visit that
-- was never closed, could reconfirm an appointment that had already happened.
-- The WhatsApp Confirm path (mark_reminder_confirmed,
-- 20260919130000_reconfirmed_from_customer_confirmation.sql) advances only
-- Booked rows dated London today or later. This applies the same guard.
--
-- Behaviour after this migration, checked in this order:
--   1. no caller, no id, or not the caller's booking  -> SDK02
--      booking_not_found_or_not_yours
--   2. already Reconfirmed                             -> returns 'Reconfirmed',
--      writes nothing, whatever the date. docs/ios-api-contract.md makes a
--      repeat confirm a success; the visit was confirmed while it was current,
--      and a replay changes no row.
--   3. any status other than Booked                    -> SDK01
--      booking_not_confirmable (DETAIL booking_status)
--   4. Booked, dated before London today               -> SDK01
--      booking_not_confirmable (DETAIL booking_in_past); nothing is written
--   5. Booked, dated London today or later             -> Reconfirmed, with
--      reminder_confirmed_at / reminder_confirmed_source = 'customer', the
--      same write the WhatsApp path makes. emit_booking_update_event records
--      the one 'reconfirmed' event.
-- The UPDATE repeats the status and date guards, so a row that changed after
-- the lock cannot be advanced.
--
-- Precondition check: this migration refuses to run unless the database's
-- decide_customer_override_reschedule_request already accepts Reconfirmed
-- source rows (pull request #1384 head 3008712e). An earlier head of
-- 20261201160000 filtered Booked only, which left a Reconfirmed override
-- request impossible to approve. If that older body is live, the environment
-- ran a different 20261201160000 from the committed file: stop and reconcile
-- that first (docs/runbooks/migration-ledger-reconciliation.md).
--
-- Idempotent: create or replace, then the usual revoke/grant restatement.
-- No table, row, grant on a table, or capacity rule changes.

begin;

do $$
declare
  v_def text;
begin
  if to_regprocedure('public.decide_customer_override_reschedule_request(uuid,text,text)') is null then
    raise exception 'precondition failed: decide_customer_override_reschedule_request(uuid,text,text) does not exist; apply 20261201160000_ios_customer_confirm_payment_reschedule.sql first';
  end if;

  select pg_get_functiondef('public.decide_customer_override_reschedule_request(uuid,text,text)'::regprocedure)
    into v_def;

  if position($q$b.status in ('Booked', 'Reconfirmed')$q$ in v_def) = 0 then
    raise exception 'precondition failed: decide_customer_override_reschedule_request does not accept Reconfirmed source rows; this database ran an earlier head of 20261201160000. Reconcile it before applying this migration.';
  end if;
end;
$$;

create or replace function public.confirm_customer_booking(p_booking_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_status text;
  v_booking_date date;
  v_london_today date := (now() at time zone 'Europe/London')::date;
begin
  if p_booking_id is null or (select auth.uid()) is null then
    raise exception 'booking_not_found_or_not_yours' using errcode = 'SDK02';
  end if;

  select b.status, b.booking_date
    into v_status, v_booking_date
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
    raise exception 'booking_not_confirmable'
      using errcode = 'SDK01', detail = 'booking_status';
  end if;

  if v_booking_date < v_london_today then
    raise exception 'booking_not_confirmable'
      using errcode = 'SDK01', detail = 'booking_in_past';
  end if;

  update public.bookings
     set reminder_confirmed_at = now(),
         reminder_confirmed_source = 'customer',
         status = 'Reconfirmed'
   where id = p_booking_id
     and status = 'Booked'
     and booking_date >= v_london_today;

  if not found then
    raise exception 'booking_not_confirmable'
      using errcode = 'SDK01', detail = 'booking_status';
  end if;

  return 'Reconfirmed';
end;
$$;

comment on function public.confirm_customer_booking(uuid) is
  'Customer confirms one owned Booked appointment dated London today or later: stamps reminder_confirmed_at and reminder_confirmed_source = customer and advances status to Reconfirmed, which emit_booking_update_event audits. Already Reconfirmed returns Reconfirmed with no write. A past Booked row or any other status is SDK01. A missing booking or one that is not theirs is SDK02.';

revoke all on function public.confirm_customer_booking(uuid) from public;
revoke all on function public.confirm_customer_booking(uuid) from anon;
revoke all on function public.confirm_customer_booking(uuid) from authenticated;
revoke all on function public.confirm_customer_booking(uuid) from service_role;
grant execute on function public.confirm_customer_booking(uuid) to authenticated;

commit;
