-- LOCAL PROTOTYPE ONLY, following exact applied 20261224100000.
-- Temporary conservative containment. Existing staff confirmation timestamps
-- remain as audit evidence, not authority to collect again. All non-completed
-- attempts hold this booking, including canceled/failed records, until a
-- separate verified provider-negative pathway is implemented. A completed
-- attempt also prevents a new tender after a diary Undo; only the verified
-- settlement bypass or explicit no-money collection remains allowed. New
-- starts are denied in the database as well as Edge. Old clients
-- cannot defeat the guard, but may show stale clearance; update recovery UI
-- before rollout. Keep new automatic Terminal starts disabled.
create or replace function public.hold_payment_while_on_terminal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hold_status text;
begin
  -- Allow Square's own verified COMPLETED settlement in
  -- record_square_terminal_checkout to reach the booking even when a
  -- replacement Terminal attempt is open after ten-minute expiry. Independently
  -- verify the row belongs to this booking and carries a verified payment.
  if nullif(current_setting('app.square_terminal_settling_checkout', true), '') is not null
     and exists (
       select 1
         from public.square_terminal_checkouts
        where id::text = current_setting('app.square_terminal_settling_checkout', true)
          and booking_id = new.id
          and status = 'COMPLETED'
          and applied_at is null
          and square_payment_id is not null
          and taken_pence > 0
     ) then
    return new;
  end if;

  select status into v_hold_status
    from public.square_terminal_checkouts
   where booking_id = new.id
   order by (status <> 'COMPLETED') desc, created_at asc, id
   limit 1;
  if found then
    if v_hold_status = 'COMPLETED' then
      raise exception 'A Terminal payment is already recorded. Reconcile it before taking another payment.'
        using errcode = 'P0001', detail = 'terminal_in_progress';
    end if;
    raise exception 'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.'
      using errcode = 'P0001', detail = 'terminal_in_progress';
  end if;
  return new;
end;
$$;

revoke execute on function public.hold_payment_while_on_terminal() from public, anon, authenticated;

-- The prior trigger only ran on a transition into Paid in Full. A stale
-- manual checkout racing a completed Square settlement can instead change
-- method or amount while payment is already Paid in Full. Guard those writes
-- too; unrelated edits and exact idempotent writes remain unaffected.
drop trigger if exists trg_hold_payment_while_on_terminal on public.bookings;
create trigger trg_hold_payment_while_on_terminal
  before update on public.bookings
  for each row
  when (new.payment = 'Paid in Full' and
    (old.payment is distinct from new.payment
      or old.payment_method is distinct from new.payment_method
      or old.paid_amount is distinct from new.paid_amount))
  execute function public.hold_payment_while_on_terminal();

create or replace function public.begin_square_terminal_checkout(
  p_booking_id uuid,
  p_amount_pence integer,
  p_device_id text,
  p_staff_user_id uuid
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking record;
  v_hold_status text;
begin
  if p_amount_pence is null or p_amount_pence < 1 or p_amount_pence > 99900 then
    raise exception 'That amount cannot be taken.' using errcode = 'P0001', detail = 'terminal_bad_amount';
  end if;

  select id, status, payment into v_booking
    from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'Booking not found.' using errcode = 'P0001', detail = 'terminal_booking_not_found';
  end if;
  if v_booking.status <> 'Ready for collection' then
    raise exception 'Only a dog that is ready to go home can be checked out.'
      using errcode = 'P0001', detail = 'terminal_not_ready';
  end if;
  if coalesce(v_booking.payment, '') = 'Paid in Full' then
    raise exception 'This booking is already paid.' using errcode = 'P0001', detail = 'terminal_already_paid';
  end if;

  select status into v_hold_status
    from public.square_terminal_checkouts
   where booking_id = p_booking_id
   order by (status <> 'COMPLETED') desc, created_at asc, id
   limit 1;
  if found then
    if v_hold_status = 'COMPLETED' then
      raise exception 'A Terminal payment is already recorded. Reconcile it before taking another payment.'
        using errcode = 'P0001', detail = 'terminal_in_progress';
    end if;
    raise exception 'A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.'
      using errcode = 'P0001', detail = 'terminal_in_progress';
  end if;
  -- A stale/in-flight old Edge instance still cannot admit a NEW checkout.
  -- Existing admitted attempts can complete via the unchanged record RPC.
  raise exception 'Automatic Terminal payments are disabled during reconciliation.'
    using errcode = 'P0001', detail = 'terminal_disabled';
end;
$$;

create or replace function public.confirm_square_terminal_checked(
  p_checkout_id uuid, p_staff_user_id uuid
) returns text
language plpgsql security definer set search_path = ''
as $$
declare v_booking_id uuid; v_row public.square_terminal_checkouts%rowtype;
begin
  select booking_id into v_booking_id from public.square_terminal_checkouts where id = p_checkout_id;
  if not found then return 'not_found'; end if;
  perform 1 from public.bookings where id = v_booking_id for update;
  select * into v_row from public.square_terminal_checkouts where id = p_checkout_id for update;
  if not found then return 'not_found'; end if;
  if v_row.status = 'COMPLETED' then return 'resolved'; end if;
  raise exception 'A staff check is not provider confirmation. The payment remains unresolved.'
    using errcode = 'P0001', detail = 'terminal_in_progress';
end;
$$;
revoke execute on function public.confirm_square_terminal_checked(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.confirm_square_terminal_checked(uuid, uuid) to service_role;
revoke execute on function public.begin_square_terminal_checkout(uuid, integer, text, uuid)
  from public, anon, authenticated;
grant execute on function public.begin_square_terminal_checkout(uuid, integer, text, uuid) to service_role;

-- Single-snapshot lookup: oldest uncertain payment wins over any later row.
create or replace function public.find_square_terminal_containment_attempt(p_booking_id uuid)
returns setof public.square_terminal_checkouts
language sql stable security definer set search_path = ''
as $$
 select t.* from public.square_terminal_checkouts t
 where t.booking_id = p_booking_id
 order by (t.status <> 'COMPLETED') desc,
   case when t.status <> 'COMPLETED' then t.created_at end asc,
   case when t.status = 'COMPLETED' then t.created_at end desc, t.id
 limit 1
$$;

-- One unresolved row per affected booking. Older clients use this as a list
-- hint; the per-booking find and database tender guard remain authoritative.
create or replace function public.list_square_terminal_containment_attempts()
returns setof public.square_terminal_checkouts
language sql stable security definer set search_path = ''
as $$
 select distinct on (t.booking_id) t.* from public.square_terminal_checkouts t
 where t.status <> 'COMPLETED'
 order by t.booking_id, t.created_at, t.id
$$;
revoke execute on function public.find_square_terminal_containment_attempt(uuid) from public, anon, authenticated;
revoke execute on function public.list_square_terminal_containment_attempts() from public, anon, authenticated;
grant execute on function public.find_square_terminal_containment_attempt(uuid) to service_role;
grant execute on function public.list_square_terminal_containment_attempts() to service_role;
