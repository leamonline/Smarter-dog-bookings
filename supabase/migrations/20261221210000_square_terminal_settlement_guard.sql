-- Square Terminal: guard the settlement function (follows 20261218120000).
--
-- record_square_terminal_checkout is called only by the service role, after the
-- edge functions have verified the linked Square Payment. These guards make the
-- database refuse three things on its own, as a second line of defence:
--
--   1. A message for a different Square checkout than the one this attempt
--      already belongs to is ignored, so it cannot change the attempt.
--   2. COMPLETED without a Square Payment ID and a positive amount is not
--      treated as paid. It used to fall back to the amount asked for, which
--      could mark a booking paid at a figure nobody verified.
--   3. Once an attempt is COMPLETED, its Payment ID and amount are kept.
--      A later, conflicting COMPLETED used to overwrite the stored figures
--      after the booking had been settled from the first one.
--
-- Everything else is unchanged: a finished attempt never moves back, a late
-- COMPLETED still beats a local cancel, and the booking is settled once.
-- Idempotent: CREATE OR REPLACE, and the grants are re-stated.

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
  v_square_checkout text := nullif(p_square_checkout_id, '');
  v_payment text := nullif(p_square_payment_id, '');
  v_rows integer;
  v_outcome text;
  v_ignored text;
begin
  select * into v_row from public.square_terminal_checkouts where id = p_checkout_id for update;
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
    -- wins. An attempt closed here as cancelled before Square answered can
    -- still turn out to have been paid, and that money must reach the booking.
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
  end if;

  return jsonb_build_object(
    'found', true,
    'booking_id', v_row.booking_id,
    'status', v_row.status,
    'amount_pence', v_row.amount_pence,
    'taken_pence', v_row.taken_pence,
    'outcome', v_row.outcome,
    'square_checkout_id', v_row.square_checkout_id,
    'ignored', v_ignored
  );
end;
$$;

revoke execute on function public.record_square_terminal_checkout(uuid, text, text, text, integer, text)
  from public, anon, authenticated;
grant execute on function public.record_square_terminal_checkout(uuid, text, text, text, integer, text) to service_role;
