-- Square Terminal: staff check the Terminal before another payment
-- (follows 20261222020000).
--
-- 20261222020000 released the hold on other payments ten minutes after a card
-- was sent. A reloaded or second screen then offered the normal pay buttons
-- with no warning, although silence is not proof that the card was not charged.
-- The owner chose on 24 December 2026 that staff must say they have checked.
--
-- 1. From ten minutes after `created_at`, `confirm_square_terminal_checked`
--    stamps `staff_checked_at` and the hold lets go. It needs nothing from
--    Square, so an outage there cannot strand the till.
-- 2. Until then the hold stays, whatever the attempt's age, for a dog that is
--    Ready for collection. Today only offers the check in that status, so in
--    any other the hold still ends by itself after ten minutes.
-- 3. `begin_square_terminal_checkout` closes a confirmed open row as `FAILED`
--    with an `expired:` prefix so the one-open partial unique index clears,
--    and refuses while any other unresolved attempt exists.
--
-- `record_square_terminal_checkout` is unchanged: a late COMPLETED still wins.
-- Same signatures and grants. Additive and idempotent. Touches no booking
-- gate, capacity rule or policy.

alter table public.square_terminal_checkouts
  add column if not exists staff_checked_at timestamptz,
  add column if not exists staff_checked_by uuid;

create or replace function public.hold_payment_while_on_terminal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hold_status text;
  v_aged boolean;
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

  select status, created_at <= now() - interval '10 minutes'
    into v_hold_status, v_aged
    from public.square_terminal_checkouts
   where booking_id = new.id
     and staff_checked_at is null
     and (created_at > now() - interval '10 minutes' or old.status = 'Ready for collection')
     and (
       status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED')
       or (status = 'CANCELED' and upper(trim(coalesce(error, ''))) = 'CANCELLED: TIMED_OUT')
     )
   order by
     case when status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED') then 0 else 1 end,
     created_at desc
   limit 1;

  if found then
    if v_aged then
      raise exception 'We still do not know whether the Terminal took this card payment. Check the Terminal, then confirm it on Today.'
        using errcode = 'P0001', detail = 'terminal_in_progress';
    end if;
    if v_hold_status = 'CANCELED' then
      raise exception 'A card payment for this booking timed out on the Terminal and may still go through. Check the Terminal, then confirm it on Today ten minutes after it was sent.'
        using errcode = 'P0001', detail = 'terminal_in_progress';
    end if;
    raise exception 'A card payment for this booking is still on the Terminal. Cancel it first. If it will not cancel, check the Terminal and confirm it on Today ten minutes after it was sent.'
      using errcode = 'P0001', detail = 'terminal_in_progress';
  end if;
  return new;
end;
$$;

revoke execute on function public.hold_payment_while_on_terminal() from public, anon, authenticated;

-- ------------------------------------------------------------
-- Begin: lock the booking, check it can be paid, close any open attempt
-- staff have confirmed so the unique index clears, refuse any other open
-- or TIMED_OUT attempt whatever its age, then open one attempt.
-- ------------------------------------------------------------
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
  v_aged boolean;
  v_id uuid;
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

  -- Close open attempts staff have confirmed before checking the hold and inserting,
  -- releasing square_terminal_checkouts_one_open under the booking lock.
  -- Always lead with 'expired:' so clients never show "Nothing was taken."
  update public.square_terminal_checkouts
     set status = 'FAILED',
         error = case
           when nullif(trim(coalesce(error, '')), '') is null then 'expired: hold exceeded 10 minutes'
           else left('expired: hold exceeded 10 minutes (' || trim(error) || ')', 500)
         end,
         updated_at = now()
   where booking_id = p_booking_id
     and status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED')
     and staff_checked_at is not null;

  select status, created_at <= now() - interval '10 minutes'
    into v_hold_status, v_aged
    from public.square_terminal_checkouts
   where booking_id = p_booking_id
     and staff_checked_at is null
     and (
       status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED')
       or (status = 'CANCELED' and upper(trim(coalesce(error, ''))) = 'CANCELLED: TIMED_OUT')
     )
   order by
     case when status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED') then 0 else 1 end,
     created_at desc
   limit 1;

  if found then
    if v_aged then
      raise exception 'We still do not know whether the Terminal took this card payment. Check the Terminal, then confirm it on Today.'
        using errcode = 'P0001', detail = 'terminal_in_progress';
    end if;
    if v_hold_status = 'CANCELED' then
      raise exception 'A card payment for this booking timed out on the Terminal and may still go through. Check the Terminal, then confirm it on Today ten minutes after it was sent.'
        using errcode = 'P0001', detail = 'terminal_in_progress';
    end if;
    raise exception 'This booking is already waiting on the Terminal.'
      using errcode = 'P0001', detail = 'terminal_in_progress';
  end if;

  insert into public.square_terminal_checkouts (booking_id, device_id, amount_pence, created_by)
  values (p_booking_id, p_device_id, p_amount_pence, p_staff_user_id)
  returning id into v_id;
  return v_id;
end;
$$;

-- ------------------------------------------------------------
-- Confirm: staff looked at the Terminal and the card was not charged.
-- Same lock order as begin and record. Returns checked | too_soon |
-- resolved (Square already answered) | not_found. Safe to repeat.
-- ------------------------------------------------------------
create or replace function public.confirm_square_terminal_checked(
  p_checkout_id uuid,
  p_staff_user_id uuid
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking_id uuid;
  v_row public.square_terminal_checkouts%rowtype;
begin
  select booking_id into v_booking_id
    from public.square_terminal_checkouts where id = p_checkout_id;
  if not found then
    return 'not_found';
  end if;
  perform 1 from public.bookings where id = v_booking_id for update;
  select * into v_row
    from public.square_terminal_checkouts where id = p_checkout_id for update;
  if not found then
    return 'not_found';
  end if;

  if v_row.status = 'COMPLETED' then
    return 'resolved';
  end if;
  if v_row.staff_checked_at is not null then
    return 'checked';
  end if;
  if v_row.status not in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED')
     and not (v_row.status = 'CANCELED' and upper(trim(coalesce(v_row.error, ''))) = 'CANCELLED: TIMED_OUT') then
    return 'resolved';
  end if;
  if v_row.created_at > now() - interval '10 minutes' then
    return 'too_soon';
  end if;

  update public.square_terminal_checkouts
     set staff_checked_at = now(), staff_checked_by = p_staff_user_id, updated_at = now()
   where id = p_checkout_id;
  return 'checked';
end;
$$;

revoke execute on function public.confirm_square_terminal_checked(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.confirm_square_terminal_checked(uuid, uuid) to service_role;
revoke execute on function public.begin_square_terminal_checkout(uuid, integer, text, uuid)
  from public, anon, authenticated;
grant execute on function public.begin_square_terminal_checkout(uuid, integer, text, uuid) to service_role;
