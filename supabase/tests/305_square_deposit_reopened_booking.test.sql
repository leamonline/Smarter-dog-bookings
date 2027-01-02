-- A charge is unresolved when its booking closes, is then recorded as failed,
-- and the booking is reopened. If Square later confirms that charge, the
-- outcome set while the booking was closed must not decide where the money goes.
-- One transaction, rolled back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

\ir fixtures/ensure_local_vault_secrets.psql

insert into public.humans (id, name, surname, deposit_required) values
  ('30500000-0000-4000-8000-000000000010', 'Ada', 'Owner', true);
insert into public.dogs (id, name, human_id) values
  ('30500000-0000-4000-8000-000000000011', 'Noodle', '30500000-0000-4000-8000-000000000010');

set local session_replication_role = replica;
insert into public.bookings (id, booking_date, slot, dog_id, size, service, status, payment, deposit_required)
select ('30500000-0000-4000-8000-0000000001' || n)::uuid, d, '09:00',
       '30500000-0000-4000-8000-000000000011', 'small', 'full-groom', 'Booked', 'Due at Pick-up', true
from (values
  ('01', date_trunc('week', current_date)::date + 14),
  ('02', date_trunc('week', current_date)::date + 21),
  ('03', current_date),
  ('04', date_trunc('week', current_date)::date + 28),
  ('05', date_trunc('week', current_date)::date + 35)
) as v(n, d);
insert into public.deposit_payments (id, booking_id, original_booking_id, human_id, amount_pence, currency, status, idempotency_key)
select ('30500000-0000-4000-8000-0000000003' || n)::uuid,
       ('30500000-0000-4000-8000-0000000001' || n)::uuid,
       ('30500000-0000-4000-8000-0000000001' || n)::uuid,
       '30500000-0000-4000-8000-000000000010', 1000, 'GBP', 'pending', 'idem-305-' || n
from unnest(array['01', '02', '03', '04', '05']) as n;
set local session_replication_role = origin;

create function pg_temp.id(n text) returns uuid language sql immutable as
  $$select ('30500000-0000-4000-8000-000000000' || n)::uuid$$;
create function pg_temp.settle(n text, s text default 'COMPLETED') returns jsonb language sql as
  $$select public.settle_square_deposit_charge(pg_temp.id(n), 'sq-' || n, s, 1000, 'GBP', '')$$;
create function pg_temp.paid(n text) returns text language sql as
  $$select payment || '/' || coalesce(deposit_amount::numeric::int::text, '-') from public.bookings where id = pg_temp.id(n)$$;
-- The booking closes mid-charge, Square's answer reads as failed, staff reopen
-- it, and (unless told otherwise) a second charge pays the deposit.
create procedure pg_temp.close_fail_reopen(n text, closed text, cause text, pay_again boolean) language plpgsql as $$
begin
  update public.bookings set status = closed, cancellation_cause = cause where id = pg_temp.id('1' || n);
  perform pg_temp.settle('3' || n, 'FAILED');
  update public.bookings set status = 'Booked', cancellation_cause = null where id = pg_temp.id('1' || n);
  if pay_again then
    insert into public.deposit_payments (id, booking_id, original_booking_id, human_id, amount_pence, currency, status, idempotency_key)
    values (pg_temp.id('4' || n), pg_temp.id('1' || n), pg_temp.id('1' || n), pg_temp.id('010'), 1000, 'GBP', 'pending', 'idem-305-4' || n);
    perform pg_temp.settle('4' || n);
  end if;
end $$;

-- ── A no-show that staff undo, then a second payment ───────
call pg_temp.close_fail_reopen('01', 'No-show', null, true);
select is(pg_temp.paid('101'), 'Deposit Paid/10', 'the second payment is the deposit');
select is(pg_temp.settle('301') ->> 'status', 'refund_due', 'the first payment is sent back, not kept as a no-show fee');
select is((select disposition_reason from public.deposit_payments where id = pg_temp.id('301')), 'duplicate_deposit', 'and says why');
select is((select status from public.deposit_payments where id = pg_temp.id('401')), 'completed', 'the deposit itself is untouched');

-- ── A no-show that staff undo, with no second payment ──────
call pg_temp.close_fail_reopen('02', 'No-show', null, false);
select is((select deferred_outcome from public.deposit_payments where id = pg_temp.id('302')), null, 'undoing the no-show clears what it decided');
select is(pg_temp.settle('302') ->> 'status', 'completed', 'so the late payment is the deposit');
select is(pg_temp.paid('102'), 'Deposit Paid/10', 'and the booking shows it');

-- ── A same-day cancellation (a no-show) that staff reopen, then a second payment ──
call pg_temp.close_fail_reopen('03', 'Cancelled', 'customer', true);
select is((select deferred_outcome from public.deposit_payments where id = pg_temp.id('303')), null, 'reopening it clears what it decided');
select is(pg_temp.settle('303') ->> 'status', 'refund_due', 'a second £10 is still sent back');
select is(pg_temp.paid('103'), 'Deposit Paid/10', 'and the booking keeps its deposit');

-- ── A salon cancellation that staff reopen, then a second payment ─
call pg_temp.close_fail_reopen('04', 'Cancelled', 'salon', true);
select is((select deferred_outcome from public.deposit_payments where id = pg_temp.id('304')), 'refund_due', 'a salon cancellation had decided to refund');
select is(pg_temp.settle('304') ->> 'status', 'refund_due', 'the first payment is sent back');
select is((select disposition_reason from public.deposit_payments where id = pg_temp.id('304')), 'duplicate_deposit', 'as a surplus payment');
select is((public.begin_square_deposit_refund(pg_temp.id('304')) ->> 'square_payment_id'), 'sq-304', 'the refund names the first payment');
select is(public.settle_square_deposit_refund(pg_temp.id('304'), 'rf-304', 'COMPLETED', '', 1000) ->> 'status', 'refunded', 'Square returns it');
select is(pg_temp.paid('104'), 'Deposit Paid/10', 'and the booking keeps the deposit it does have');

-- ── A no-show that stands ──────────────────────────────────
update public.bookings set status = 'No-show' where id = pg_temp.id('105');
select is(pg_temp.settle('305', 'FAILED') ->> 'status', 'failed', 'the charge reads as failed');
select is(pg_temp.settle('305') ->> 'status', 'forfeited', 'a late payment for a real no-show is kept');
select is((select count(*) from public.deposit_payments where booking_id = pg_temp.id('105') and status = 'refund_due'), 0::bigint, 'and not refunded');

select * from finish();
rollback;
