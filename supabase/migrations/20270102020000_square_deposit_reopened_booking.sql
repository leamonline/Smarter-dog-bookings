-- Settle a late deposit against the booking as it stands now.
--
-- Follows 20270102010000. A booking can close while a charge is unresolved,
-- which notes whether to keep or refund the money if it arrives. If that charge
-- is then recorded as failed and staff reopen the booking, the note was stale:
--   * undoing a no-show now clears it on failed charges as well as pending ones
--   * a surplus payment is refunded, whatever the note says, and refunding it
--     leaves the booking's own deposit in place
--
-- Apply after 20270102010000. Nothing here calls Square or turns card deposits
-- on, and no row is changed. Idempotent.
--
-- Rollback: restore settle_square_deposit_charge from 20270102010000 and
-- apply_square_deposit_on_booking_status from 20261212153400.

set local lock_timeout = '5s';

create or replace function public.settle_square_deposit_charge(
  p_payment_id uuid,
  p_square_payment_id text,
  p_square_status text,
  p_amount_pence integer,
  p_currency text,
  p_error text
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_row public.deposit_payments%rowtype;
  v_booking public.bookings%rowtype;
  v_booking_id uuid;
  v_surplus text;
begin
  select booking_id into v_booking_id from public.deposit_payments where id = p_payment_id;
  if v_booking_id is not null then
    -- Same order as a booking status change (booking row, then the deposit
    -- its trigger touches), so settlement cannot deadlock with a cancel.
    perform 1 from public.bookings where id = v_booking_id for update;
  end if;
  select * into v_row from public.deposit_payments where id = p_payment_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  -- A waiver that landed while Square was still deciding must not drop the
  -- money. If Square captured it, send it back.
  if v_row.status = 'waived' and p_square_status = 'COMPLETED' then
    update public.deposit_payments
       set status = 'refund_due',
           square_payment_id = nullif(p_square_payment_id, ''),
           refund_idempotency_key = coalesce(refund_idempotency_key, gen_random_uuid()::text),
           disposition = 'refund_due',
           disposition_reason = 'waived_after_capture',
           disposition_at = now(),
           last_error = case
             when p_amount_pence is distinct from 1000 or upper(coalesce(p_currency, '')) <> 'GBP'
               then 'amount_mismatch'
             else null
           end,
           updated_at = now()
     where id = v_row.id
     returning * into v_row;
    return jsonb_build_object('ok', true, 'status', v_row.status, 'square_payment_id', v_row.square_payment_id);
  end if;

  -- 'failed' is our reading of an earlier reply, and Square can still capture
  -- that payment. Only COMPLETED reopens it; anything else changes nothing.
  if v_row.status <> 'pending'
     and not (v_row.status = 'failed' and p_square_status = 'COMPLETED') then
    return jsonb_build_object(
      'ok', true,
      'deposit_payment_id', v_row.id,
      'status', v_row.status,
      'square_payment_id', v_row.square_payment_id,
      'unchanged', true
    );
  end if;

  if p_square_status = 'COMPLETED' then
    if p_amount_pence is distinct from 1000 or upper(coalesce(p_currency, '')) <> 'GBP' then
      -- Square took something other than the £10 we asked for. Hold the
      -- payment id and send it straight back; do not mark the booking paid.
      update public.deposit_payments
         set status = 'refund_due',
             square_payment_id = nullif(p_square_payment_id, ''),
             refund_idempotency_key = coalesce(refund_idempotency_key, gen_random_uuid()::text),
             disposition = 'refund_due',
             disposition_reason = 'amount_mismatch',
             disposition_at = now(),
             last_error = 'amount_mismatch',
             updated_at = now()
       where id = v_row.id
       returning * into v_row;
      return jsonb_build_object('ok', false, 'reason', 'amount_mismatch', 'status', v_row.status);
    end if;

    select * into v_booking from public.bookings where id = v_row.booking_id;
    -- This £10 was in flight while the money arrived another way, or belongs to
    -- an appointment that has moved without it. Send the surplus back rather
    -- than leave the customer paying twice. This comes before any deferred
    -- outcome: that was set while the booking was closed, and it may have been
    -- reopened and paid again since.
    v_surplus := case
      when v_row.status = 'failed' and exists (
        select 1 from public.deposit_payments other
         where other.booking_id = v_row.booking_id
           and other.id <> v_row.id
           and other.status in ('pending', 'completed', 'forfeited', 'waived')
      ) then 'duplicate_deposit'
      when v_row.status = 'failed'
       and v_booking.status = 'Cancelled'
       and v_booking.cancellation_cause = 'reschedule' then 'rescheduled_without_payment'
      when v_booking.status in ('Cancelled', 'No-show') then null
      when v_booking.payment = 'Paid in Full' then 'paid_in_full_elsewhere'
      when v_booking.payment = 'Deposit Paid' then 'deposit_paid_elsewhere'
    end;
    if v_surplus is not null then
      update public.deposit_payments
         set status = 'refund_due',
             square_payment_id = p_square_payment_id,
             refund_idempotency_key = coalesce(refund_idempotency_key, gen_random_uuid()::text),
             disposition = 'refund_due',
             disposition_reason = v_surplus,
             disposition_at = now(),
             last_error = null,
             updated_at = now()
       where id = v_row.id
       returning * into v_row;
      return jsonb_build_object('ok', true, 'status', v_row.status, 'square_payment_id', v_row.square_payment_id);
    end if;

    if v_row.deferred_outcome = 'forfeited' then
      update public.deposit_payments
         set status = 'forfeited',
             disposition = 'forfeited',
             square_payment_id = p_square_payment_id,
             last_error = null,
             updated_at = now()
       where id = v_row.id
       returning * into v_row;
      return jsonb_build_object('ok', true, 'status', v_row.status, 'square_payment_id', v_row.square_payment_id);
    end if;

    if v_row.deferred_outcome = 'refund_due' then
      update public.deposit_payments
         set status = 'refund_due',
             disposition = 'refund_due',
             square_payment_id = p_square_payment_id,
             refund_idempotency_key = coalesce(refund_idempotency_key, gen_random_uuid()::text),
             last_error = null,
             updated_at = now()
       where id = v_row.id
       returning * into v_row;
      return jsonb_build_object('ok', true, 'status', v_row.status, 'square_payment_id', v_row.square_payment_id);
    end if;

    update public.deposit_payments
       set status = 'completed',
           square_payment_id = p_square_payment_id,
           last_error = null,
           updated_at = now()
     where id = v_row.id
     returning * into v_row;
    if v_booking.status in ('Cancelled', 'No-show') then
      perform smarter_dog_private.apply_square_deposit_outcome(
        v_booking.id,
        v_booking.status,
        v_booking.cancellation_cause,
        v_booking.booking_date,
        v_booking.slot,
        now()
      );
    else
      update public.bookings
         set deposit_amount = 10,
             payment = 'Deposit Paid'
       where id = v_booking.id
         and coalesce(payment, '') is distinct from 'Paid in Full';
    end if;

    select * into v_row from public.deposit_payments where id = p_payment_id;
    return jsonb_build_object(
      'ok', true,
      'deposit_payment_id', v_row.id,
      'status', v_row.status,
      'square_payment_id', v_row.square_payment_id
    );
  end if;

  if p_square_status in ('FAILED', 'CANCELED') then
    update public.deposit_payments
       set status = 'failed',
           square_payment_id = nullif(p_square_payment_id, ''),
           last_error = left(coalesce(p_error, p_square_status), 500),
           updated_at = now()
     where id = v_row.id
     returning * into v_row;
    return jsonb_build_object('ok', false, 'reason', 'declined', 'status', v_row.status);
  end if;

  update public.deposit_payments
     set last_error = left(coalesce(p_error, p_square_status, 'pending'), 500),
         square_payment_id = coalesce(nullif(p_square_payment_id, ''), square_payment_id),
         updated_at = now()
   where id = v_row.id
   returning * into v_row;

  return jsonb_build_object('ok', true, 'status', v_row.status, 'deposit_payment_id', v_row.id);
end;
$$;

create or replace function public.apply_square_deposit_on_booking_status()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.status is not distinct from new.status then
    return new;
  end if;
  if old.status = 'No-show' and new.status not in ('Cancelled', 'No-show') then
    -- Staff undid a no-show: the forfeit was a mistake. Hold the £10 again.
    update public.deposit_payments
       set status = 'completed',
           disposition = null,
           disposition_reason = null,
           disposition_at = null,
           updated_at = now()
     where booking_id = new.id
       and status = 'forfeited'
       and disposition_reason = 'no_show';
    -- A charge recorded as failed can still be confirmed by Square later.
    update public.deposit_payments
       set deferred_outcome = null,
           deferred_at = null,
           disposition_reason = null,
           updated_at = now()
     where booking_id = new.id
       and status in ('pending', 'failed')
       and deferred_outcome = 'forfeited'
       and disposition_reason = 'no_show';
    return new;
  end if;
  perform smarter_dog_private.apply_square_deposit_outcome(
    new.id,
    new.status,
    new.cancellation_cause,
    new.booking_date,
    new.slot,
    now()
  );
  return new;
end;
$$;
