-- A card payment Square confirms after the app recorded it as failed, or after
-- the deposit was paid another way, is recorded once. Any surplus is returned.
-- One transaction, rolled back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(40);

\ir fixtures/ensure_local_vault_secrets.psql

insert into auth.users (id) values
  ('30400000-0000-4000-8000-000000000001'),
  ('30400000-0000-4000-8000-00000000000a');
insert into public.staff_profiles (user_id, role, display_name) values
  ('30400000-0000-4000-8000-000000000001', 'owner', 'Deposit Tester');
insert into public.humans (id, name, surname, customer_user_id, deposit_required) values
  ('30400000-0000-4000-8000-000000000010', 'Ada', 'Owner', '30400000-0000-4000-8000-00000000000a', true);
insert into public.dogs (id, name, human_id, is_pregnant) values
  ('30400000-0000-4000-8000-000000000011', 'Noodle', '30400000-0000-4000-8000-000000000010', false);

set local session_replication_role = replica;
insert into public.bookings (id, booking_date, slot, dog_id, size, service, status, payment, deposit_required, cancellation_cause)
select ('30400000-0000-4000-8000-0000000001' || n)::uuid,
       date_trunc('week', current_date)::date + 14 + 7 * n::int, '09:00',
       '30400000-0000-4000-8000-000000000011', 'small', 'full-groom', s, p, true, c
from (values
  ('01', 'Booked', 'Due at Pick-up', null),
  ('02', 'Booked', 'Due at Pick-up', null),
  ('03', 'Booked', 'Due at Pick-up', null),
  ('04', 'Booked', 'Deposit Paid', null),
  ('05', 'Cancelled', 'Due at Pick-up', 'reschedule'),
  ('06', 'Cancelled', 'Due at Pick-up', 'customer'),
  ('07', 'No-show', 'Due at Pick-up', null),
  ('08', 'Booked', 'Deposit Paid', null),
  ('09', 'Booked', 'Due at Pick-up', null)
) as v(n, s, p, c);

-- Payment 3nn belongs to booking 1nn. 4nn is a second attempt at the same one.
insert into public.deposit_payments (id, booking_id, original_booking_id, human_id, amount_pence, currency, status, idempotency_key, square_payment_id)
select ('30400000-0000-4000-8000-000000000' || p)::uuid,
       ('30400000-0000-4000-8000-0000000001' || b)::uuid,
       ('30400000-0000-4000-8000-0000000001' || b)::uuid,
       '30400000-0000-4000-8000-000000000010', 1000, 'GBP', s, 'idem-304-' || p, sq
from (values
  ('301', '01', 'failed', null),
  ('302', '02', 'failed', null), ('402', '02', 'completed', 'sq-402'),
  ('303', '03', 'failed', null), ('403', '03', 'pending', null),
  ('304', '04', 'failed', null),
  ('305', '05', 'failed', null),
  ('306', '06', 'failed', null),
  ('307', '07', 'failed', null),
  ('308', '08', 'pending', null),
  ('309', '09', 'failed', null)
) as v(p, b, s, sq);
update public.bookings set payment = 'Deposit Paid', deposit_amount = 10
 where id = '30400000-0000-4000-8000-000000000102';
update public.bookings set deposit_amount = 10
 where id in ('30400000-0000-4000-8000-000000000104', '30400000-0000-4000-8000-000000000108');
set local session_replication_role = origin;

create function pg_temp.pay(n text) returns uuid language sql immutable as
  $$select ('30400000-0000-4000-8000-000000000' || n)::uuid$$;
create function pg_temp.settle(n text, s text default 'COMPLETED', pence int default 1000) returns jsonb language sql as
  $$select public.settle_square_deposit_charge(pg_temp.pay(n), 'sq-' || n, s, pence, 'GBP', '')$$;
create function pg_temp.st(n text) returns text language sql as
  $$select status from public.deposit_payments where id = pg_temp.pay(n)$$;
create function pg_temp.why(n text) returns text language sql as
  $$select disposition_reason from public.deposit_payments where id = pg_temp.pay(n)$$;
create function pg_temp.paid(n text) returns text language sql as
  $$select payment || '/' || coalesce(deposit_amount::numeric::int::text, '-') from public.bookings where id = pg_temp.pay(n)$$;
create function pg_temp.refund_calls(n text) returns bigint language sql as
  $$select count(*) from net.http_request_queue
     where url like '%/square-deposit-refund'
       and convert_from(body, 'utf8')::jsonb ->> 'deposit_payment_id' = pg_temp.pay(n)::text$$;

-- ── Which attempt is Square talking about? ─────────────────
select is(public.deposit_payment_for_square_event('sq-303', pg_temp.pay('303')::text) ->> 'deposit_payment_id',
  pg_temp.pay('303')::text, 'the reference names the exact attempt, not the newer one on the same booking');
select is(public.deposit_payment_for_square_event('sq-303', pg_temp.pay('303')::text) ->> 'status',
  'failed', 'an attempt recorded as failed can still be found');
select is(public.deposit_payment_for_square_event('sq-x', pg_temp.pay('103')::text) ->> 'deposit_payment_id',
  pg_temp.pay('403')::text, 'a payment sent with the booking as its reference still finds the open attempt');
select is(public.deposit_payment_for_square_event('sq-402', pg_temp.pay('302')::text) ->> 'deposit_payment_id',
  pg_temp.pay('402')::text, 'a known Square payment id always wins');
select is(public.deposit_payment_for_square_event('sq-x', 'not-ours'), null,
  'an unknown reference finds nothing');

-- ── A failed attempt that did take the money ───────────────
select is(pg_temp.settle('301') ->> 'status', 'completed', 'a late success on a failed attempt is recorded');
select is(pg_temp.paid('101'), 'Deposit Paid/10', 'and the booking shows its deposit');
select is((select square_payment_id from public.deposit_payments where id = pg_temp.pay('301')), 'sq-301',
  'with the Square payment id, so it can be refunded');
select is(public.prepare_square_deposit_charge(pg_temp.pay('101'), '30400000-0000-4000-8000-00000000000a') ->> 'reason',
  'deposit_already_paid', 'and no second charge can start');
select is(pg_temp.settle('301') ->> 'status', 'completed', 'the same news twice changes nothing');
select is(pg_temp.refund_calls('301'), 0::bigint, 'and nothing is refunded');

select is(pg_temp.settle('309', 'FAILED') ->> 'status', 'failed', 'a repeated failure stays failed');
select is(pg_temp.settle('309', 'PENDING') ->> 'status', 'failed', 'an unfinished payment does not reopen a failed attempt');
select is(pg_temp.settle('309', 'COMPLETED', 400) ->> 'reason', 'amount_mismatch', 'a late wrong amount is not a deposit');
select is(pg_temp.st('309') || pg_temp.refund_calls('309'), 'refund_due1', 'it is sent back');

-- ── Two payments for one deposit ───────────────────────────
select is(pg_temp.settle('302') ->> 'status', 'refund_due', 'a second £10 for a paid deposit is due back');
select is(pg_temp.why('302'), 'duplicate_deposit', 'and says why');
select is(pg_temp.refund_calls('302'), 1::bigint, 'the refund is asked for once');
select is(pg_temp.st('402'), 'completed', 'the first deposit is untouched');
select is((public.begin_square_deposit_refund(pg_temp.pay('302')) ->> 'square_payment_id'), 'sq-302',
  'the refund names the surplus payment');
select is(public.settle_square_deposit_refund(pg_temp.pay('302'), 'rf-302', 'COMPLETED', '', 1000) ->> 'status',
  'refunded', 'the surplus is refunded');
select is(pg_temp.paid('102'), 'Deposit Paid/10', 'and the booking keeps the deposit it does have');

select is(pg_temp.settle('303') ->> 'status', 'refund_due', 'an old attempt that lands during a new one is due back');
select is(public.prepare_square_deposit_charge(pg_temp.pay('103'), '30400000-0000-4000-8000-00000000000a') ->> 'deposit_payment_id',
  pg_temp.pay('403')::text, 'the open attempt is still the one a retry gets');
select is(pg_temp.settle('403') ->> 'status', 'completed', 'and it settles');
select is(pg_temp.paid('103'), 'Deposit Paid/10', 'leaving one deposit on the booking');

-- ── Paid by bank transfer as well ──────────────────────────
select is(pg_temp.settle('304') ->> 'status', 'refund_due', 'a late card payment after a bank transfer is due back');
select is(pg_temp.settle('308') ->> 'status', 'refund_due', 'so is one that was still pending');
select is(pg_temp.why('308'), 'deposit_paid_elsewhere', 'and says why');
select is(public.settle_square_deposit_refund(pg_temp.pay('308'), 'rf-308', 'COMPLETED', '', 1000) ->> 'status',
  'refunded', 'the card payment is refunded');
select is(pg_temp.paid('108'), 'Deposit Paid/10', 'and the bank transfer still counts');

-- ── The appointment changed in the meantime ────────────────
select is(pg_temp.settle('305') ->> 'status', 'refund_due', 'a late payment for a moved appointment is due back, not stranded');
select is(pg_temp.refund_calls('305'), 1::bigint, 'and asked for');
select is(pg_temp.settle('306') ->> 'status', 'refund_due', 'a late payment for a cancelled appointment is refunded');
select is(pg_temp.settle('307') ->> 'status', 'forfeited', 'a no-show still keeps the deposit');

-- ── An ordinary refund still clears the booking ────────────
set local request.jwt.claims = '{"sub":"30400000-0000-4000-8000-000000000001","role":"authenticated"}';
select is(public.staff_refund_booking_deposit(pg_temp.pay('101'), 'goodwill') ->> 'status', 'refund_due',
  'staff can refund a deposit that arrived late');
select is(public.settle_square_deposit_refund(pg_temp.pay('301'), 'rf-301', 'COMPLETED', '', 1000) ->> 'status',
  'refunded', 'Square returns it');
select is(pg_temp.paid('101'), 'Due at Pick-up/-', 'and the booking no longer counts it');

-- ── Cancelling a booking with a surplus refund open ────────
select lives_ok($$update public.bookings set status = 'Cancelled', cancellation_cause = 'salon'
                   where id = pg_temp.pay('103')$$,
  'a booking with a surplus refund open can still be cancelled');
select is(pg_temp.st('403'), 'refund_due', 'and its deposit is refunded too');

select * from finish();
rollback;
