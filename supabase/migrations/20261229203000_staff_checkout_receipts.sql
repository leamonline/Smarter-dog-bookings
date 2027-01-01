-- #1638. A deposit and the final handover can have different tenders and dates.
-- The six ADR 011 snapshots remain unchanged. A missing method is unknown.
set local lock_timeout = '5s';

alter table public.bookings add column deposit_method text
  check (deposit_method in ('cash', 'card', 'bank_transfer'));
comment on column public.bookings.deposit_method is
  'Staff-recorded tender of a separate deposit, independent of the balance payment_method. No historical backfill.';

-- The existing trigger only timestamps *required* deposits, including direct
-- full payments. Also date an explicit part-payment on an ordinary booking.
-- Never turn a price edit, restoration or reschedule into a fresh receipt.
create function smarter_dog_private.stamp_checkout_deposit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if nullif(current_setting('app.payment_restore', true), '') is not null then
    if (new.deposit_amount, new.deposit_received_at) is distinct from
       (old.deposit_amount, old.deposit_received_at) then
      new.deposit_method := null;
    end if;
    return new;
  end if;

  if coalesce(new.payment, '') not in ('Deposit Paid', 'Paid in Full') then
    new.deposit_method := null;
    if not new.deposit_required and old.payment in ('Deposit Paid', 'Paid in Full') then
      new.deposit_received_at := null;
    end if;
  elsif new.payment = 'Deposit Paid' and new.deposit_amount > 0
    and coalesce(old.payment, '') not in ('Deposit Paid', 'Paid in Full')
    and not new.deposit_required and public.booking_policy_runtime() <> 'active'
    and (new.visit_id is null or exists (
      select from public.booking_visits v where v.id = new.visit_id and v.runtime_generation = 'legacy_compat'
    )) then
    new.deposit_received_at := coalesce(new.deposit_received_at, now());
  end if;
  return new;
end;
$$;
revoke all on function smarter_dog_private.stamp_checkout_deposit() from public, anon, authenticated, service_role;

create trigger trg_stamp_checkout_deposit
before update of payment, deposit_amount, deposit_method on public.bookings
for each row execute function smarter_dog_private.stamp_checkout_deposit();

-- A payment may move before its reply arrives, or after it has settled.
-- Retain the first confirmation in the existing locked transition.
alter table public.deposit_payments add column charge_confirmed_at timestamptz;
create function smarter_dog_private.stamp_card_confirmation()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status = 'pending' and new.status in ('completed','forfeited')
    and nullif(new.square_payment_id, '') is not null and old.charge_confirmed_at is null then
    new.charge_confirmed_at := now();
  else
    new.charge_confirmed_at := old.charge_confirmed_at;
  end if;
  return new;
end;
$$;
revoke all on function smarter_dog_private.stamp_card_confirmation() from public, anon, authenticated, service_role;
create trigger trg_stamp_card_confirmation before update on public.deposit_payments
for each row execute function smarter_dog_private.stamp_card_confirmation();

-- Report the booking's current recorded receipts. Booking date is only a
-- discovery window for undated review items. It never dates a receipt.
create function public.staff_checkout_receipts(p_start date, p_end date)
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
      ) terminal on true
      where b.payment = 'Paid in Full' and b.paid_amount is distinct from 0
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
    )
    select coalesce(jsonb_agg(jsonb_build_object(
      'bookingId', id, 'day', (stamp at time zone 'Europe/London')::date,
      'kind', kind, 'amount', amount, 'method', method, 'evidence', evidence
    ) order by stamp, id, kind), '[]'::jsonb)
    from checked
  );
end;
$$;
revoke all on function public.staff_checkout_receipts(date,date) from public, anon, authenticated, service_role;
grant execute on function public.staff_checkout_receipts(date,date) to authenticated;

-- Preserve the existing combined move + edit transaction, stale revision
-- guard and notification queuing. Only the patch allowlist gains deposit_method.
create or replace function public.staff_reschedule_notification(p_operation_id uuid, p_action text, p_input jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_revision integer;
  v_state jsonb;
  v_response jsonb := '{}'::jsonb;
  v_before public.bookings%rowtype;
  v_after public.bookings%rowtype;
  v_patch jsonb;
  v_columns text;
  v_booking_id uuid;
  v_requested_visit uuid;
  v_before_group public.bookings[];
  v_after_group public.bookings[];
begin
  if not public.is_staff() then
    raise exception 'staff_required' using errcode = '42501';
  end if;

  case p_action
    when 'move' then
      v_revision := smarter_dog_private.move_staff_booking_with_notification(
        p_operation_id, (p_input->>'bookingId')::uuid, (p_input->>'revision')::integer,
        (p_input->>'date')::date, p_input->>'slot', coalesce((p_input->>'capacityOverride')::boolean, false)
      );
    when 'edit' then
      v_booking_id := (p_input->>'bookingId')::uuid;
      v_patch := p_input->'patch';
      if jsonb_typeof(v_patch) is distinct from 'object' or
        (v_patch - array['booking_date','slot','service','addons','pickup_by_id','payment','deposit_amount','deposit_method',
          'payment_method','paid_amount','price_override','status','cancel_reason','cancellation_cause',
          'confirmed','staff_capacity_override']) <> '{}'::jsonb then
        raise exception 'invalid_staff_booking_edit' using errcode = '22023';
      end if;
      select * into strict v_before from public.bookings where id = v_booking_id for update;
      if v_before.staff_revision is distinct from (p_input->>'revision')::integer then
        raise exception 'staff_reschedule_stale' using errcode = '40001';
      end if;
      -- Preserve UPDATE OF triggers and explicit nulls exactly as on the
      -- original PostgREST patch. All identifiers come from the allowlist.
      select string_agg(format('%I = (jsonb_populate_record(null::public.bookings, $2)).%I', field, field), ', ')
        into v_columns from jsonb_object_keys(v_patch) field;
      if v_columns is null then
        v_after := v_before;
      else
        execute 'update public.bookings set ' || v_columns || ' where id = $1 returning *'
          into strict v_after using v_booking_id, v_patch;
      end if;
      if v_before.status in ('Booked', 'Reconfirmed') and v_after.status in ('Booked', 'Reconfirmed') then
        perform smarter_dog_private.queue_staff_reschedule(p_operation_id, array[v_before], array[v_after]);
      end if;
      v_revision := v_after.staff_revision;
      v_response := jsonb_build_object('booking', to_jsonb(v_after));
    when 'approve' then
      -- Match the approval command's lock order, then snapshot only the rows
      -- it considers eligible. Replays and refusals do not create notifications.
      select source_visit_id into v_requested_visit from public.booking_change_requests where id = p_operation_id;
      perform 1 from public.booking_visits where id = v_requested_visit for update;
      perform 1 from public.booking_change_requests where id = p_operation_id for update;
      select array_agg(source.booking order by source.id) into v_before_group from (
        select b as booking, b.id from public.bookings b
        where b.visit_id = v_requested_visit and b.visit_membership_state = 'included'
          and b.status in ('Booked', 'Reconfirmed')
        order by b.id for update
      ) source;
      v_response := public.decide_customer_override_reschedule_request(p_operation_id, 'approve', p_input->>'reason');
      if v_response->>'replayed' = 'false' then
        select array_agg(b order by b.id) into v_after_group from public.bookings b
        where b.id in (select previous.id from unnest(v_before_group) previous);
        perform smarter_dog_private.queue_staff_reschedule(p_operation_id, v_before_group, v_after_group);
      end if;
    when 'undo' then
      v_revision := smarter_dog_private.undo_staff_booking_move_with_notification(p_operation_id);
    when 'status' then
      if not exists (select 1 from smarter_dog_private.staff_reschedule_operations
        where id = p_operation_id and actor_id = auth.uid()) then
        raise exception 'staff_reschedule_not_found' using errcode = 'P0002';
      end if;
    else
      raise exception 'invalid_staff_reschedule_action' using errcode = '22023';
  end case;

  select coalesce(jsonb_agg(jsonb_build_object(
    'kind', i.kind,
    'state', case when i.state = 'sending' and i.attempted_at < now() - interval '2 minutes'
                  then 'delivery_unknown' when i.state = 'reserved' then 'pending' else i.state end
  ) order by i.kind, i.recipient_id), '[]'::jsonb)
  into v_state
  from smarter_dog_private.staff_reschedule_intents i
  join smarter_dog_private.staff_reschedule_operations o on o.id = i.operation_id
  where o.id = p_operation_id and o.actor_id = auth.uid();

  return v_response || jsonb_build_object('revision', v_revision, 'intents', v_state);
end;
$$;
