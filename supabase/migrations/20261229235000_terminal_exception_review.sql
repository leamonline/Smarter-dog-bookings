-- #1645. A verified device payment is a receipt, even when checkout must wait.
-- Install after the #1638 receipt report. No external actions or refunds.
set local lock_timeout = '5s';

alter table public.square_terminal_checkouts
  drop constraint square_terminal_checkouts_outcome_check,
  add constraint square_terminal_checkouts_outcome_check
    check (outcome in ('settled', 'already_paid', 'booking_gone', 'amount_mismatch'));

-- One immutable receipt identity and one write-once decision. Restrict a
-- cascading delete that would otherwise remove evidence under investigation.
create table smarter_dog_private.terminal_exceptions (
  checkout_id uuid primary key references public.square_terminal_checkouts(id) on delete restrict,
  kind text not null check (kind in ('amount_mismatch','already_paid')),
  other_pence numeric,
  other_method text,
  reviewed_at timestamptz,
  reviewed_by uuid,
  outcome text,
  reason text,
  constraint terminal_exception_review check (
    (reviewed_at is null and reviewed_by is null and outcome is null and reason is null)
    or (reviewed_at is not null and reviewed_by is not null and reason is not null
      and length(btrim(reason)) between 1 and 500 and outcome is not null
      and outcome = case kind when 'already_paid' then 'reconciled' else 'accepted_actual' end)
  )
);
alter table smarter_dog_private.terminal_exceptions enable row level security;
revoke all on smarter_dog_private.terminal_exceptions from public, anon, authenticated, service_role;

-- Surface earlier verified exceptions without manufacturing a staff review,
-- changing the booking or re-dating a payment. Unknown evidence stays unknown.
insert into smarter_dog_private.terminal_exceptions(checkout_id, kind, other_pence, other_method)
select t.id, case when t.outcome = 'already_paid' then 'already_paid' else 'amount_mismatch' end,
       case when t.outcome = 'already_paid' then round(b.paid_amount * 100) end,
       case when t.outcome = 'already_paid' then b.payment_method end
from public.square_terminal_checkouts t join public.bookings b on b.id = t.booking_id
where t.status = 'COMPLETED' and nullif(t.square_payment_id,'') is not null
  and t.taken_pence > 0 and t.applied_at is not null
  and (t.outcome = 'already_paid' or (t.outcome = 'settled' and t.amount_pence <> t.taken_pence));

-- Only the two staff RPCs below expose this projection. Keep Square IDs,
-- device details and raw error text out of it.
create view smarter_dog_private.terminal_review_feed as
select t.id as checkout_id, t.booking_id, e.kind, e.reviewed_at, t.applied_at,
  jsonb_build_object(
    'checkoutId', t.id, 'bookingId', t.booking_id, 'bookingDate', b.booking_date,
    'slot', b.slot, 'kind', e.kind, 'requestedPence', t.amount_pence,
    'takenPence', t.taken_pence, 'receivedAt', t.applied_at,
    'otherPence', e.other_pence, 'otherMethod', e.other_method,
    'reviewedAt', e.reviewed_at, 'reviewedBy', e.reviewed_by,
    'reviewedByName', s.display_name, 'outcome', e.outcome, 'reason', e.reason
  ) as item
from smarter_dog_private.terminal_exceptions e
join public.square_terminal_checkouts t on t.id = e.checkout_id
join public.bookings b on b.id = t.booking_id
left join public.staff_profiles s on s.user_id = e.reviewed_by;
revoke all on smarter_dog_private.terminal_review_feed from public, anon, authenticated, service_role;

create function public.staff_terminal_exceptions(p_booking_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public.is_staff() is not true then
    raise exception 'staff_required' using errcode = '42501';
  end if;
  return (
    select coalesce(jsonb_agg(item order by (kind = 'already_paid') desc, applied_at, checkout_id), '[]'::jsonb)
    from smarter_dog_private.terminal_review_feed
    where (p_booking_id is null and reviewed_at is null) or booking_id = p_booking_id
  );
end;
$$;
revoke all on function public.staff_terminal_exceptions(uuid) from public, anon, authenticated, service_role;
grant execute on function public.staff_terminal_exceptions(uuid) to authenticated;

-- begin_square_terminal_checkout already owns the booking row lock before
-- insert. Guard even a stale Ready screen with an unpaid mismatch.
create function smarter_dog_private.stop_terminal_recharge()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select from public.square_terminal_checkouts t
             where t.booking_id = new.booking_id and t.status = 'COMPLETED'
               and t.square_payment_id is not null and t.taken_pence > 0) then
    raise exception 'Check the existing Terminal receipt before taking another payment.'
      using errcode = 'P0001', detail = 'terminal_review_required';
  end if;
  return new;
end;
$$;
revoke all on function smarter_dog_private.stop_terminal_recharge() from public, anon, authenticated, service_role;
create trigger trg_stop_terminal_recharge before insert on public.square_terminal_checkouts
  for each row execute function smarter_dog_private.stop_terminal_recharge();

-- The older hold only fires on entry into Paid in Full. A stale cash write
-- can instead arrive after a verified settlement with the same paid flag.
-- Check the final values, including writes by other triggers or Diary Undo.
create function smarter_dog_private.protect_terminal_receipt()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_money boolean := (old.payment, old.paid_amount, old.paid_at, old.payment_method,
                       old.deposit_amount, old.deposit_received_at, old.deposit_method)
    is distinct from (new.payment, new.paid_amount, new.paid_at, new.payment_method,
                      new.deposit_amount, new.deposit_received_at, new.deposit_method);
begin
  if not v_money and not (new.status = 'Completed' and old.status is distinct from new.status) then
    return new;
  end if;
  -- Initial exact settlement runs before applied_at is stamped. Review must
  -- be recorded under lock and match this actor, booking and exact amount.
  if old.payment is distinct from 'Paid in Full' and new.payment = 'Paid in Full'
    and new.payment_method = 'card' and exists (
      select from smarter_dog_private.terminal_exceptions e
      join public.square_terminal_checkouts t on t.id = e.checkout_id
      where t.id::text = current_setting('app.terminal_review_checkout', true)
        and t.booking_id = new.id and t.taken_pence = new.paid_amount * 100
        and e.reviewed_by = auth.uid() and e.outcome = 'accepted_actual'
    ) then
    return new;
  end if;
  if exists (
    select from public.square_terminal_checkouts t
    left join smarter_dog_private.terminal_exceptions e on e.checkout_id = t.id
    where t.booking_id = new.id and t.status = 'COMPLETED' and t.applied_at is not null
      and (v_money or (e.checkout_id is not null and e.reviewed_at is null))
  ) then
    raise exception 'Check the existing Terminal receipt before changing this payment.'
      using errcode = 'P0001', detail = 'terminal_review_required';
  end if;
  return new;
end;
$$;
revoke all on function smarter_dog_private.protect_terminal_receipt() from public, anon, authenticated, service_role;
create trigger trg_protect_terminal_receipt after update on public.bookings
  for each row execute function smarter_dog_private.protect_terminal_receipt();

-- A lost response can be retried verbatim. Another decision or another
-- reviewer cannot overwrite the original, including on another device.
create function public.resolve_terminal_exception(p_checkout_id uuid, p_outcome text, p_reason text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_booking public.bookings%rowtype;
  v_card public.square_terminal_checkouts%rowtype;
  v_case smarter_dog_private.terminal_exceptions%rowtype;
  v_note text := btrim(p_reason);
  v_actor uuid := auth.uid();
begin
  if v_actor is null or public.is_staff() is not true then
    raise exception 'staff_required' using errcode = '42501';
  end if;
  if v_note is null or v_note !~ '[^[:space:]]' or length(v_note) > 500 then
    raise exception 'review_reason_required' using errcode = '22023';
  end if;

  select b.* into v_booking from public.bookings b
  join public.square_terminal_checkouts t on t.booking_id = b.id
  where t.id = p_checkout_id for update of b;
  select * into v_card from public.square_terminal_checkouts
    where id = p_checkout_id and booking_id = v_booking.id for update;
  select * into v_case from smarter_dog_private.terminal_exceptions
    where checkout_id = v_card.id for update;
  if not found then
    raise exception 'terminal_case_not_found' using errcode = 'P0002';
  end if;
  if v_case.reviewed_at is not null then
    if (v_case.reviewed_by, v_case.outcome, v_case.reason) is distinct from
       (v_actor, p_outcome, v_note) then
      raise exception 'terminal_already_reviewed' using errcode = 'P0001';
    end if;
  else
    if p_outcome is distinct from
       (case v_case.kind when 'already_paid' then 'reconciled' else 'accepted_actual' end) then
      raise exception 'invalid_terminal_resolution' using errcode = '22023';
    end if;
    if v_card.status <> 'COMPLETED' or v_card.applied_at is null
       or nullif(v_card.square_payment_id,'') is null or coalesce(v_card.taken_pence,0) <= 0 then
      raise exception 'terminal_unverified' using errcode = 'P0001';
    end if;

    update smarter_dog_private.terminal_exceptions
       set reviewed_at = clock_timestamp(), reviewed_by = v_actor, outcome = p_outcome, reason = v_note
     where checkout_id = v_card.id;
    if p_outcome = 'accepted_actual' then
      if v_booking.payment = 'Paid in Full' then
        -- A historic discrepancy may have been settled before this migration.
        if v_booking.payment_method is distinct from 'card'
          or v_booking.paid_amount * 100 is distinct from v_card.taken_pence then
          raise exception 'terminal_receipt_conflict' using errcode = 'P0001';
        end if;
      else
        perform set_config('app.terminal_review_checkout', v_card.id::text, true);
        update public.bookings
        set payment = 'Paid in Full', payment_method = 'card',
            paid_amount = v_card.taken_pence / 100.0, paid_at = v_card.applied_at,
            status = case when status = 'Ready for collection' then 'Completed' else status end
        where id = v_booking.id;
        perform set_config('app.terminal_review_checkout', '', true);
      end if;
    end if;
  end if;
  return (select item from smarter_dog_private.terminal_review_feed where checkout_id = v_card.id);
end;
$$;
revoke all on function public.resolve_terminal_exception(uuid,text,text) from public, anon, authenticated, service_role;
grant execute on function public.resolve_terminal_exception(uuid,text,text) to authenticated;

-- A change of diary status cannot lift a pending hold. The Edge Function
-- verifies the timeout and matches its provider ID before the staff check.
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

  if v_row.status <> 'CANCELED' or nullif(v_row.square_checkout_id,'') is null
     or upper(trim(coalesce(v_row.error,''))) <> 'CANCELLED: TIMED_OUT'
     or p_staff_user_id is null or not exists (
       select from public.staff_profiles where user_id = p_staff_user_id
     ) then
    return 'unverified';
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

-- Keep the #1537 service-only recording API and lock order.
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
  v_payment text := nullif(btrim(p_square_payment_id), '');
  v_booking public.bookings%rowtype;
  v_prior_card integer;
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

  select * into v_booking from public.bookings where id = v_booking_id for update;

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

  -- A provider payment must never become a receipt on two different
  -- attempts. Serialize only first confirmations for this provider ID.
  if v_ignored is null and v_status = 'COMPLETED' and v_row.status <> 'COMPLETED' then
    perform pg_advisory_xact_lock(hashtextextended('terminal:' || v_payment, 0));
    if exists (select from public.square_terminal_checkouts
               where id <> p_checkout_id and square_payment_id = v_payment and status = 'COMPLETED') then
      v_ignored := 'duplicate_payment';
    end if;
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
      square_payment_id = case when v_status = 'COMPLETED' and status <> 'COMPLETED'
                               then v_payment else square_payment_id end,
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
      select taken_pence into v_prior_card
      from public.square_terminal_checkouts
      where booking_id = v_booking_id and status = 'COMPLETED' and applied_at is not null
        and id <> v_row.id and square_payment_id is not null and taken_pence > 0
      order by applied_at, id limit 1;

      if v_booking.id is null then
        v_outcome := 'booking_gone';
      elsif v_booking.payment = 'Paid in Full' or v_prior_card is not null then
        -- A second verified card can also follow a disputed first card.
        -- Preserve the original tender even if the amounts differ.
        v_outcome := 'already_paid';
        insert into smarter_dog_private.terminal_exceptions(checkout_id, kind, other_pence, other_method)
        values (v_row.id, v_outcome,
          case when v_booking.payment = 'Paid in Full' then round(v_booking.paid_amount * 100) else v_prior_card end,
          case when v_booking.payment = 'Paid in Full' then v_booking.payment_method else 'card' end);
      elsif v_row.taken_pence <> v_row.amount_pence then
        v_outcome := 'amount_mismatch';
        insert into smarter_dog_private.terminal_exceptions(checkout_id, kind)
          values (v_row.id, v_outcome);
      else
        -- The existing hold independently checks this exact verified row.
        perform set_config('app.square_terminal_settling_checkout', v_row.id::text, true);
        update public.bookings set
          payment = 'Paid in Full', payment_method = 'card',
          paid_amount = v_row.taken_pence / 100.0,
          status = case when status = 'Ready for collection' then 'Completed' else status end
        where id = v_booking_id;
        perform set_config('app.square_terminal_settling_checkout', '', true);
        v_outcome := 'settled';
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

revoke execute on function public.record_square_terminal_checkout(uuid,text,text,text,integer,text)
  from public, anon, authenticated;
grant execute on function public.record_square_terminal_checkout(uuid,text,text,text,integer,text) to service_role;

-- Keep the #1638 deposit logic. Report verified exceptions independently.
create or replace function public.staff_checkout_receipts(p_start date, p_end date)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_from timestamptz;
  v_until timestamptz;
begin
  if public.is_staff() is not true then
    raise exception 'staff_required' using errcode = '42501';
  end if;
  if p_start is null or p_end is null or not isfinite(p_start) or not isfinite(p_end)
     or p_end < p_start or p_end - p_start > 6 then
    raise exception 'invalid_receipt_range' using errcode = '22023';
  end if;
  v_from := p_start::timestamp at time zone 'Europe/London';
  v_until := (p_end + 1)::timestamp at time zone 'Europe/London';

  return (
    with candidates as (
      select b.id, b.booking_date, b.payment, b.deposit_amount, b.deposit_method,
             b.deposit_received_at, b.paid_at, b.paid_amount, b.payment_method,
             b.source, b.created_at
      from public.bookings b
      where b.payment in ('Deposit Paid', 'Paid in Full')
        and ((b.deposit_received_at >= v_from and b.deposit_received_at < v_until)
          or (b.paid_at >= v_from and b.paid_at < v_until)
          or b.booking_date between p_start and p_end)
    ), receipts as (
      select b.id, b.booking_date, 'deposit' as kind, b.deposit_received_at as stamp,
             b.deposit_amount as amount,
             case when card.n > 0 then 'card' else b.deposit_method end as method,
             case
               when b.deposit_received_at is null or b.deposit_amount is null or b.deposit_amount <= 0
                 then 'review'
               when card.n = 1 and card.matches and b.deposit_method is null then 'verified'
               when card.n > 0 or b.deposit_method is null then 'review'
               else 'recorded'
             end as evidence
      from candidates b
      left join lateral (
        select count(*) as n, bool_and(d.square_payment_id is not null
          and d.amount_pence = b.deposit_amount * 100
          and d.status in ('completed','forfeited')) as matches
        from public.deposit_payments d
        where d.original_booking_id = b.id and d.status not in ('failed','waived')
      ) card on true
      where (b.payment = 'Deposit Paid' or b.deposit_amount > 0)
        and not exists (
          select from public.deposit_payments d
          where d.original_booking_id = b.id and d.charge_confirmed_at is not null
        )
        -- A carried card retains its original receipt. Emergency replacements
        -- can also copy manual deposits and final payments verbatim.
        and not exists (
          select from public.deposit_payments d
          where d.original_booking_id <> b.id and b.id in (d.booking_id, d.carried_from_booking_id)
            and d.status not in ('failed','waived')
        )
        and (b.source is distinct from 'emergency_rebooking'
          or b.deposit_received_at > b.created_at)
      union all
      -- New confirmations follow the actual payment across reschedules.
      select b.id, b.booking_date, 'deposit', d.charge_confirmed_at,
             d.amount_pence / 100.0, 'card',
             case when d.status in ('completed','forfeited')
                    and d.square_payment_id is not null
                    and b.payment in ('Deposit Paid','Paid in Full')
                    and b.deposit_amount * 100 = d.amount_pence
                    and b.deposit_method is null then 'verified'
                  else 'review' end
      from public.deposit_payments d
      join public.bookings b on b.id = d.booking_id
      where d.charge_confirmed_at >= v_from and d.charge_confirmed_at < v_until
      union all
      select b.id, b.booking_date, 'balance', b.paid_at, b.paid_amount, b.payment_method,
             case
               when b.paid_at is null or b.paid_amount is null or b.paid_amount < 0 then 'review'
               when terminal.n = 1 and terminal.matches then 'verified'
               when terminal.n > 0 then 'review'
               -- Old split payments with no independent deposit tender may
               -- have stored gross instead of net. Never subtract a guess.
               when b.deposit_amount > 0 and b.deposit_method is null
                 and not exists (
                   select from public.deposit_payments d where d.booking_id = b.id
                     and d.status in ('completed','forfeited') and d.square_payment_id is not null
                     and d.amount_pence = b.deposit_amount * 100
                 ) then 'review'
               else 'recorded'
             end
      from candidates b
      left join lateral (
        select count(*) as n, bool_and(t.outcome = 'settled'
          and t.square_payment_id is not null and b.payment_method = 'card' and t.taken_pence = t.amount_pence
          and t.taken_pence = b.paid_amount * 100
          and (t.applied_at at time zone 'Europe/London')::date =
              (b.paid_at at time zone 'Europe/London')::date) as matches
        from public.square_terminal_checkouts t
        where t.booking_id = b.id and t.status = 'COMPLETED'
          and not exists (select from smarter_dog_private.terminal_exceptions e where e.checkout_id = t.id)
      ) terminal on true
      where b.payment = 'Paid in Full' and b.paid_amount is distinct from 0
        -- The accepted balance is the original receipt, even when staff
        -- reviewed it on a different London day. Never count it twice.
        and not exists (
          select from smarter_dog_private.terminal_exceptions e
          join public.square_terminal_checkouts t on t.id = e.checkout_id
          where t.booking_id = b.id and e.kind = 'amount_mismatch'
            and b.payment_method = 'card' and t.taken_pence = b.paid_amount * 100
        )
        and (b.source is distinct from 'emergency_rebooking' or b.paid_at > b.created_at)
    ),
    -- Conflicting captures for one leg require manual reconciliation.
    checked as (
      select id, kind,
             case when count(*) = 1 then min(stamp) end as stamp,
             case when count(*) = 1 then min(amount) end as amount,
             case when count(*) = 1 then min(method) end as method,
             case when count(*) = 1 then min(evidence) else 'review' end as evidence
      from receipts
      where (stamp >= v_from and stamp < v_until)
         or (stamp is null and booking_date between p_start and p_end)
      group by id, kind
    ), money as (
      select id, kind, stamp, amount, method, evidence, null::uuid as checkout_id from checked
      union all
      -- Never group two distinct receipts by booking alone. Each verified
      -- exception is a real gross receipt, regardless of review progress.
      select t.booking_id, 'terminal', t.applied_at, t.taken_pence / 100.0, 'card', 'verified', t.id
      from smarter_dog_private.terminal_exceptions e
      join public.square_terminal_checkouts t on t.id = e.checkout_id
      where t.applied_at >= v_from and t.applied_at < v_until
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'bookingId', id, 'day', (stamp at time zone 'Europe/London')::date,
      'kind', kind, 'amount', amount, 'method', method, 'evidence', evidence
    ) || case when checkout_id is null then '{}'::jsonb else jsonb_build_object('checkoutId', checkout_id) end
      order by stamp, id, kind, checkout_id), '[]'::jsonb)
    from money
  );
end;
$$;
revoke all on function public.staff_checkout_receipts(date,date) from public, anon, authenticated, service_role;
grant execute on function public.staff_checkout_receipts(date,date) to authenticated;
