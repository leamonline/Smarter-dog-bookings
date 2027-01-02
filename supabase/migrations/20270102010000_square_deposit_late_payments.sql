-- Record each app deposit once, whatever order Square's answers arrive in.
--
-- An attempt can be recorded as failed and then confirmed by Square, or be
-- confirmed after the deposit was paid another way. From here:
--   * Square's confirmation is matched to the exact attempt, whose id is now
--     the payment's reference. A booking id still works as a reference.
--   * COMPLETED on a failed attempt is recorded. It becomes the deposit when
--     the booking has none, otherwise it is refunded.
--   * Returning a surplus payment leaves the booking's own deposit in place.
--
-- Apply before the Edge Functions that send the new reference. The functions
-- already deployed work with this too. Nothing here calls Square or turns card
-- deposits on, and no row is changed. Idempotent.
--
-- Rollback: restore the four functions, the index and the trigger from
-- 20261212153400. The index can only be restored once no booking has a surplus
-- refund open beside a live deposit.

set local lock_timeout = '5s';

-- ── One live deposit per booking ─────────────────────────────
-- Money on its way back is not a live deposit. Counting it stopped a surplus
-- payment being recorded next to the deposit it duplicated.
drop index if exists public.deposit_payments_one_live_per_booking;
create unique index deposit_payments_one_live_per_booking
  on public.deposit_payments (booking_id)
  where status in ('pending', 'completed');

-- ── Starting a charge ────────────────────────────────────────
create or replace function public.prepare_square_deposit_charge(
  p_booking_id uuid,
  p_customer_user_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_booking public.bookings%rowtype;
  v_human uuid;
  v_owner uuid;
  v_row public.deposit_payments%rowtype;
  v_id uuid := gen_random_uuid();
  v_key text := gen_random_uuid()::text;
begin
  if p_booking_id is null or p_customer_user_id is null then
    return jsonb_build_object('ok', false, 'reason', 'booking_not_found');
  end if;

  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'booking_not_found');
  end if;

  select d.human_id, h.customer_user_id
    into v_human, v_owner
    from public.dogs d
    join public.humans h on h.id = d.human_id
   where d.id = v_booking.dog_id;

  if v_owner is distinct from p_customer_user_id then
    return jsonb_build_object('ok', false, 'reason', 'booking_not_found');
  end if;

  if not coalesce(v_booking.deposit_required, false) then
    return jsonb_build_object('ok', false, 'reason', 'deposit_not_required');
  end if;

  if v_booking.status not in ('Booked', 'Reconfirmed') then
    return jsonb_build_object('ok', false, 'reason', 'booking_not_payable');
  end if;

  if coalesce(v_booking.payment, '') in ('Deposit Paid', 'Paid in Full') then
    return jsonb_build_object('ok', false, 'reason', 'deposit_already_paid');
  end if;

  if exists (
    select 1 from public.deposit_payments
    where booking_id = p_booking_id and status = 'waived'
  ) then
    return jsonb_build_object('ok', false, 'reason', 'deposit_waived');
  end if;

  select * into v_row
    from public.deposit_payments
   where booking_id = p_booking_id
     and status in ('pending', 'completed', 'refund_due', 'refund_pending')
   -- A surplus payment on its way back can sit beside the live attempt.
   order by case status when 'completed' then 0 when 'pending' then 1 else 2 end
   limit 1
   for update;

  if found then
    return jsonb_build_object(
      'ok', true,
      'deposit_payment_id', v_row.id,
      'idempotency_key', v_row.idempotency_key,
      'amount_pence', v_row.amount_pence,
      'currency', v_row.currency,
      'status', v_row.status,
      'square_payment_id', v_row.square_payment_id,
      'already_exists', true
    );
  end if;

  insert into public.deposit_payments (
    id, booking_id, original_booking_id, human_id,
    amount_pence, currency, status, idempotency_key
  ) values (
    v_id, p_booking_id, p_booking_id, v_human,
    1000, 'GBP', 'pending', v_key
  );

  return jsonb_build_object(
    'ok', true,
    'deposit_payment_id', v_id,
    'idempotency_key', v_key,
    'amount_pence', 1000,
    'currency', 'GBP',
    'status', 'pending',
    'square_payment_id', null,
    'already_exists', false
  );
end;
$$;

-- ── Recording Square's answer ────────────────────────────────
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

    select * into v_booking from public.bookings where id = v_row.booking_id;
    -- This £10 was in flight while the money arrived another way, or belongs to
    -- an appointment that has moved without it. Send the surplus back rather
    -- than leave the customer paying twice.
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

comment on function public.settle_square_deposit_charge(uuid, text, text, integer, text, text) is
  'Service role. Records Square''s answer. A completed £10 payment marks the booking Deposit Paid, including on an attempt recorded as failed. It is refunded if the booking already has its deposit or moved without it. If the booking is cancelled or a no-show, the refund/forfeit rule runs immediately.';

-- ── Recording a refund ───────────────────────────────────────
create or replace function public.settle_square_deposit_refund(
  p_payment_id uuid,
  p_square_refund_id text,
  p_square_status text,
  p_error text,
  p_amount_pence integer default null
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_row public.deposit_payments%rowtype;
  v_booking_id uuid;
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

  if v_row.status = 'refunded' then
    return jsonb_build_object('ok', true, 'status', 'refunded', 'square_refund_id', v_row.square_refund_id);
  end if;

  if p_square_status = 'COMPLETED'
     and p_amount_pence is not null
     and p_amount_pence < v_row.amount_pence then
    -- Square completed a refund for less than the £10. Do not call the
    -- deposit refunded or drop the booking's credit; leave it for staff.
    update public.deposit_payments
       set status = 'refund_due',
           refund_idempotency_key = gen_random_uuid()::text,
           square_refund_id = coalesce(nullif(p_square_refund_id, ''), square_refund_id),
           last_error = 'partial_refund:' || p_amount_pence::text,
           updated_at = now()
     where id = v_row.id
     returning * into v_row;
    return jsonb_build_object('ok', false, 'reason', 'partial_refund', 'status', v_row.status);
  end if;

  if p_square_status = 'COMPLETED' then
    update public.deposit_payments
       set status = 'refunded',
           disposition = 'refunded',
           square_refund_id = coalesce(nullif(p_square_refund_id, ''), square_refund_id),
           last_error = null,
           updated_at = now()
     where id = v_row.id
     returning * into v_row;

    -- The £10 has gone back. An appointment that still says Deposit Paid would
    -- subtract it from the amount due at collection. A surplus payment was never
    -- the deposit the booking shows, so returning it leaves the booking alone.
    update public.bookings
       set payment = 'Due at Pick-up',
           deposit_amount = null
     where id = v_row.booking_id
       and payment = 'Deposit Paid'
       and coalesce(v_row.disposition_reason, '') not in (
         'duplicate_deposit', 'deposit_paid_elsewhere', 'paid_in_full_elsewhere',
         'rescheduled_without_payment', 'amount_mismatch', 'waived_after_capture');

    return jsonb_build_object('ok', true, 'status', v_row.status, 'square_refund_id', v_row.square_refund_id);
  end if;

  if p_square_status in ('FAILED', 'REJECTED') then
    update public.deposit_payments
       set status = 'refund_due',
           refund_idempotency_key = gen_random_uuid()::text,
           last_error = left(coalesce(p_error, p_square_status), 500),
           updated_at = now()
     where id = v_row.id
     returning * into v_row;
    return jsonb_build_object('ok', false, 'reason', 'refund_rejected', 'status', v_row.status);
  end if;

  if nullif(btrim(coalesce(p_square_status, '')), '') is null then
    update public.deposit_payments
       set status = 'refund_due',
           last_error = left(coalesce(p_error, 'square_unreachable'), 500),
           updated_at = now()
     where id = v_row.id
       and status = 'refund_pending'
     returning * into v_row;
    return jsonb_build_object('ok', false, 'reason', 'square_unreachable', 'status', coalesce(v_row.status, 'refund_due'));
  end if;

  update public.deposit_payments
     set status = 'refund_pending',
         square_refund_id = coalesce(nullif(p_square_refund_id, ''), square_refund_id),
         last_error = left(p_error, 500),
         updated_at = now()
   where id = v_row.id
   returning * into v_row;

  return jsonb_build_object('ok', true, 'status', v_row.status, 'square_refund_id', v_row.square_refund_id);
end;
$$;

-- ── Matching Square's confirmation to an attempt ─────────────
-- Square's payment id first, then the attempt id sent as the reference, then
-- the booking id that payments carried before this migration.
create or replace function public.deposit_payment_for_square_event(
  p_square_payment_id text,
  p_reference_id text
) returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'deposit_payment_id', p.id,
    'booking_id', p.booking_id,
    'status', p.status,
    'square_payment_id', p.square_payment_id,
    'square_refund_id', p.square_refund_id,
    'amount_pence', p.amount_pence,
    'currency', p.currency
  )
  from public.deposit_payments p
  where (
      nullif(p_square_payment_id, '') is not null
      and p.square_payment_id = p_square_payment_id
    )
    or p.id = case
      when p_reference_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then p_reference_id::uuid
    end
    or (
      p.status in ('pending', 'waived')
      and p.square_payment_id is null
      and p.original_booking_id = case
        when p_reference_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then p_reference_id::uuid
      end
    )
  order by (p.square_payment_id is not distinct from nullif(p_square_payment_id, '')) desc,
           (p.id::text = p_reference_id) desc nulls last
  limit 1;
$$;

-- ── Asking for the refund ────────────────────────────────────
drop trigger if exists trg_dispatch_square_deposit_refund on public.deposit_payments;
create trigger trg_dispatch_square_deposit_refund
  after update of status on public.deposit_payments
  for each row
  when (
    new.status = 'refund_due'
    and old.status in ('completed', 'forfeited', 'pending', 'failed')
  )
  execute function public.dispatch_square_deposit_refund();
