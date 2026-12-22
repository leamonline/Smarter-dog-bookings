-- Square Terminal: hold other payments while a card is on the Terminal
-- (follows 20261221210000).
--
-- A second till, or the same page after a reload, could mark a booking paid in
-- cash while its card payment was still live on the counter Terminal, and
-- Square then took the card as well. The staging test of 21 December 2026
-- reproduced it. The booking row now refuses to become Paid in Full while an
-- attempt for it is open, whichever screen or function is writing.
--
-- Square's own settlement passes: record_square_terminal_checkout closes the
-- attempt before it writes the booking.
--
-- The hold lasts ten minutes from when the attempt was opened. Square drops an
-- unanswered checkout after five minutes, and square-terminal sends one again
-- only in the first five, so nothing older can be waiting for a card. That way
-- an outage at Square can never stop the salon taking cash.
--
-- Serialised with begin_square_terminal_checkout by the booking's row lock:
-- begin takes it FOR UPDATE, and this trigger runs once the UPDATE holds it.
--
-- Additive and idempotent. Touches no booking gate, capacity rule or policy.

create or replace function public.hold_payment_while_on_terminal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.square_terminal_checkouts
    where booking_id = new.id
      and status in ('PENDING', 'IN_PROGRESS', 'CANCEL_REQUESTED')
      and created_at > now() - interval '10 minutes'
  ) then
    raise exception 'A card payment for this booking is still on the Terminal. Cancel it first. If it will not cancel, try again ten minutes after it was sent.'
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
