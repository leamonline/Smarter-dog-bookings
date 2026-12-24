-- Square Terminal: payment hold on open and timed-out attempts, released by
-- Square or by staff who have checked the Terminal (follows 20261221210000).
--
-- 1. A second till, or the same page after a reload, could mark a booking paid
--    in cash while its card payment was still live on the counter Terminal, and
--    Square then took the card as well. The staging test of 21 December 2026
--    reproduced it. The booking row refuses to become Paid in Full while an
--    attempt for it is held, whichever screen or function is writing.
-- 2. Square documents that a timed-out checkout (`CANCELED` with
--    `cancel_reason = TIMED_OUT`) can still transition to `COMPLETED` if the
--    reader was completing payment as the timeout hit, so `TIMED_OUT` keeps the
--    hold. `BUYER_CANCELED` and `SELLER_CANCELED` release it.
-- 3. Silence is not proof that the card was not charged, so time alone never
--    releases the hold for a dog that is ready to go home. From ten minutes
--    after `created_at` (never `updated_at`, which polling advances), staff can
--    confirm they checked the Terminal: `confirm_square_terminal_checked`
--    stamps `staff_checked_at` and the hold lets go. It needs nothing from
--    Square, so an outage there cannot strand the till. The next
--    `begin_square_terminal_checkout` closes a confirmed open row as `FAILED`
--    with an `expired:` prefix so the one-open partial unique index clears.
--    Today only offers that step for a dog in Ready for collection, so in any
--    other status the hold still ends by itself after ten minutes.
-- 4. `record_square_terminal_checkout` acquires locks in the canonical order
--    `bookings FOR UPDATE` then `square_terminal_checkouts FOR UPDATE`
--    (matching `begin_square_terminal_checkout` and the trigger) so expiry
--    and late completion cannot deadlock. It keeps all three settlement guards
--    from `20261221210000`, preserves `COMPLETED`-always-wins (settling if
--    unpaid or recording `already_paid` if paid after minute ten), protects
--    `cancelled: TIMED_OUT`, `cancelled: ...`, and `expired:` error markers
--    from being overwritten by non-`COMPLETED` polls, and adds `error` and
--    `created_at` to its JSON result.
--
-- Additive and idempotent. Touches no booking gate, capacity rule or policy.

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

drop trigger if exists trg_hold_payment_while_on_terminal on public.bookings;
create trigger trg_hold_payment_while_on_terminal
  before update on public.bookings
  for each row
  when (new.payment = 'Paid in Full' and old.payment is distinct from new.payment)
  execute function public.hold_payment_while_on_terminal();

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
-- Record: canonical lock order (bookings -> square_terminal_checkouts),
-- preserves all three guards from 20261221210000 and COMPLETED-always-wins,
-- protects TIMED_OUT / cancelled / expired error markers from non-COMPLETED
-- overwrites, and returns error and created_at additively.
-- ------------------------------------------------------------
create or replace function public.record_square_terminal_checkout(
  p_checkout_id uuid,
  p_square_checkout_id text,
  p_status text,
  p_square_payment_id text,
  p_taken_pence integer,
  p_error text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking_id uuid;
  v_row public.square_terminal_checkouts%rowtype;
  v_status text := upper(coalesce(p_status, ''));
  v_square_checkout text := nullif(p_square_checkout_id, '');
  v_payment text := nullif(p_square_payment_id, '');
  v_rows integer;
  v_outcome text;
  v_ignored text;
begin
  -- Read immutable NOT NULL booking_id first so locks are always acquired
  -- in bookings -> square_terminal_checkouts order (no deadlock with begin).
  select booking_id into v_booking_id
    from public.square_terminal_checkouts
   where id = p_checkout_id;
  if not found then
    return jsonb_build_object('found', false);
  end if;

  perform 1 from public.bookings where id = v_booking_id for update;

  select * into v_row
    from public.square_terminal_checkouts
   where id = p_checkout_id
     for update;
  if not found then
    return jsonb_build_object('found', false);
  end if;

  if v_status not in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED', 'CANCELED', 'COMPLETED', 'FAILED') then
    v_status := v_row.status;
  end if;

  if v_square_checkout is not null and v_row.square_checkout_id is not null
     and v_square_checkout <> v_row.square_checkout_id then
    v_ignored := 'checkout_mismatch';
  elsif v_row.status = 'COMPLETED' and v_status = 'COMPLETED'
     and ((v_payment is not null and v_payment is distinct from v_row.square_payment_id)
       or (p_taken_pence is not null and p_taken_pence is distinct from v_row.taken_pence)) then
    v_ignored := 'conflicting_completion';
  elsif v_status = 'COMPLETED' and v_row.status <> 'COMPLETED'
     and (v_payment is null or p_taken_pence is null or p_taken_pence <= 0) then
    v_ignored := 'unverified_completion';
  end if;

  if v_ignored is null then
    -- Finished is final, with one exception: Square saying COMPLETED always
    -- wins. An attempt closed here as cancelled or expired can still turn out
    -- to have been paid, and that money must reach the booking.
    if v_row.status in ('CANCELED', 'COMPLETED', 'FAILED')
       and not (v_status = 'COMPLETED' and v_row.status <> 'COMPLETED') then
      v_status := v_row.status;
    end if;

    update public.square_terminal_checkouts set
      square_checkout_id = coalesce(square_checkout_id, v_square_checkout),
      status = v_status,
      square_payment_id = coalesce(square_payment_id, v_payment),
      taken_pence = case
        when v_status = 'COMPLETED' and status <> 'COMPLETED' then p_taken_pence
        else taken_pence
      end,
      error = case
        when upper(trim(coalesce(error, ''))) = 'CANCELLED: TIMED_OUT' and v_status <> 'COMPLETED' then error
        when lower(trim(coalesce(error, ''))) like 'cancelled: %'
          and lower(trim(coalesce(p_error, ''))) not like 'cancelled: %'
          and v_status <> 'COMPLETED' then error
        when lower(trim(coalesce(error, ''))) like 'expired:%' and v_status <> 'COMPLETED' then error
        else coalesce(left(nullif(p_error, ''), 500), error)
      end,
      updated_at = now()
    where id = p_checkout_id
    returning * into v_row;

    if v_row.status = 'COMPLETED' and v_row.applied_at is null then
      -- Mark this exact verified checkout so hold_payment_while_on_terminal
      -- lets Square's settlement land even if a newer attempt is open.
      perform set_config('app.square_terminal_settling_checkout', v_row.id::text, true);
      begin
        update public.bookings set
          payment = 'Paid in Full',
          payment_method = 'card',
          paid_amount = round(v_row.taken_pence / 100.0, 2),
          status = case when status = 'Ready for collection' then 'Completed' else status end
        where id = v_row.booking_id and coalesce(payment, '') <> 'Paid in Full';
        get diagnostics v_rows = row_count;
      exception when others then
        perform set_config('app.square_terminal_settling_checkout', '', true);
        raise;
      end;
      perform set_config('app.square_terminal_settling_checkout', '', true);

      if v_rows = 1 then
        v_outcome := 'settled';
      elsif exists (select 1 from public.bookings where id = v_row.booking_id) then
        -- Paid another way after the hold ended: Square still took the money,
        -- so staff must see this and refund one of them.
        v_outcome := 'already_paid';
      else
        v_outcome := 'booking_gone';
      end if;

      update public.square_terminal_checkouts
        set applied_at = now(), outcome = v_outcome
        where id = v_row.id
        returning * into v_row;
    end if;
  end if;

  return jsonb_build_object(
    'found', true,
    'booking_id', v_row.booking_id,
    'status', v_row.status,
    'amount_pence', v_row.amount_pence,
    'taken_pence', v_row.taken_pence,
    'outcome', v_row.outcome,
    'square_checkout_id', v_row.square_checkout_id,
    'ignored', v_ignored,
    'error', v_row.error,
    'created_at', v_row.created_at
  );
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
revoke execute on function public.record_square_terminal_checkout(uuid, text, text, text, integer, text)
  from public, anon, authenticated;
grant execute on function public.begin_square_terminal_checkout(uuid, integer, text, uuid) to service_role;
grant execute on function public.record_square_terminal_checkout(uuid, text, text, text, integer, text) to service_role;
