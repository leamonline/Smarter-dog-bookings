-- ============================================================
-- Square Terminal check-out (staff "Card £42" sends the figure to the
-- counter Terminal, and the booking settles when Square confirms).
--
-- One row per attempt. Only the service role writes, through the
-- square-terminal and square-deposit-webhook Edge Functions; staff read.
-- The booking itself is settled here, in ONE update, exactly as the manual
-- check-out writes it: payment 'Paid in Full', method 'card', paid_amount
-- what Square took, and Ready for collection -> Completed. A booking that is
-- already Paid in Full is never written again (no double settlement).
--
-- Additive: a new table and two service-role functions. Touches no booking
-- gate, capacity rule or existing policy.
-- ============================================================

create table if not exists public.square_terminal_checkouts (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  square_checkout_id text unique,
  device_id text not null check (char_length(device_id) between 1 and 200),
  amount_pence integer not null check (amount_pence between 1 and 99900),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED', 'CANCELED', 'COMPLETED', 'FAILED')),
  square_payment_id text,
  taken_pence integer check (taken_pence is null or taken_pence >= 0),
  error text check (error is null or char_length(error) <= 500),
  outcome text check (outcome is null or outcome in ('settled', 'already_paid', 'booking_gone')),
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  applied_at timestamptz
);

create index if not exists square_terminal_checkouts_booking
  on public.square_terminal_checkouts (booking_id);

-- At most one live attempt per booking: a second Card press while the first
-- is still on the Terminal must not send the customer a second charge.
create unique index if not exists square_terminal_checkouts_one_open
  on public.square_terminal_checkouts (booking_id)
  where status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED');

alter table public.square_terminal_checkouts enable row level security;
revoke all on public.square_terminal_checkouts from public, anon, authenticated;
grant select on public.square_terminal_checkouts to authenticated;

drop policy if exists staff_read_terminal_checkouts on public.square_terminal_checkouts;
create policy staff_read_terminal_checkouts on public.square_terminal_checkouts
  for select to authenticated using ((select public.is_staff()));

-- ------------------------------------------------------------
-- Begin: lock the booking, check it can be paid, open one attempt.
-- Raises P0001 with a stable DETAIL code the Edge Function maps.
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
  if exists (
    select 1 from public.square_terminal_checkouts
    where booking_id = p_booking_id and status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED')
  ) then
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
-- Record what Square says about one attempt, and settle the booking the
-- first time it reads COMPLETED. Safe to call any number of times, from
-- the status poll and the webhook in any order. A finished attempt never
-- moves back to an open status.
-- A COMPLETED attempt can settle a booking that was cancelled meanwhile
-- only if it is still unpaid; otherwise the outcome says why it did not.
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
  v_row public.square_terminal_checkouts%rowtype;
  v_status text := upper(coalesce(p_status, ''));
  v_rows integer;
  v_outcome text;
begin
  select * into v_row from public.square_terminal_checkouts where id = p_checkout_id for update;
  if not found then
    return jsonb_build_object('found', false);
  end if;

  if v_status not in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED', 'CANCELED', 'COMPLETED', 'FAILED') then
    v_status := v_row.status;
  end if;
  -- Finished is final, with one exception: Square saying COMPLETED always
  -- wins. An attempt closed here as cancelled before Square answered can
  -- still turn out to have been paid, and that money must reach the booking.
  if v_row.status in ('CANCELED', 'COMPLETED', 'FAILED')
     and not (v_status = 'COMPLETED' and v_row.status <> 'COMPLETED') then
    v_status := v_row.status;
  end if;

  update public.square_terminal_checkouts set
    square_checkout_id = coalesce(square_checkout_id, nullif(p_square_checkout_id, '')),
    status = v_status,
    square_payment_id = coalesce(nullif(p_square_payment_id, ''), square_payment_id),
    taken_pence = case when v_status = 'COMPLETED' then coalesce(p_taken_pence, taken_pence, amount_pence) else taken_pence end,
    error = coalesce(left(nullif(p_error, ''), 500), error),
    updated_at = now()
  where id = p_checkout_id
  returning * into v_row;

  if v_row.status = 'COMPLETED' and v_row.applied_at is null then
    update public.bookings set
      payment = 'Paid in Full',
      payment_method = 'card',
      paid_amount = round(v_row.taken_pence / 100.0, 2),
      status = case when status = 'Ready for collection' then 'Completed' else status end
    where id = v_row.booking_id and coalesce(payment, '') <> 'Paid in Full';
    get diagnostics v_rows = row_count;

    if v_rows = 1 then
      v_outcome := 'settled';
    elsif exists (select 1 from public.bookings where id = v_row.booking_id) then
      -- Paid another way while the Terminal was busy: Square still took the
      -- money, so staff must see this and refund one of them.
      v_outcome := 'already_paid';
    else
      v_outcome := 'booking_gone';
    end if;

    update public.square_terminal_checkouts
      set applied_at = now(), outcome = v_outcome
      where id = v_row.id
      returning * into v_row;
  end if;

  return jsonb_build_object(
    'found', true,
    'booking_id', v_row.booking_id,
    'status', v_row.status,
    'amount_pence', v_row.amount_pence,
    'taken_pence', v_row.taken_pence,
    'outcome', v_row.outcome,
    'square_checkout_id', v_row.square_checkout_id
  );
end;
$$;

revoke execute on function public.begin_square_terminal_checkout(uuid, integer, text, uuid)
  from public, anon, authenticated;
revoke execute on function public.record_square_terminal_checkout(uuid, text, text, text, integer, text)
  from public, anon, authenticated;
grant execute on function public.begin_square_terminal_checkout(uuid, integer, text, uuid) to service_role;
grant execute on function public.record_square_terminal_checkout(uuid, text, text, text, integer, text) to service_role;
grant select on public.square_terminal_checkouts to service_role;
