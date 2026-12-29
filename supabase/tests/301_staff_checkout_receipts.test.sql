-- #1638. Synthetic receipts cross both a week boundary and midnight in London.
begin;
create extension if not exists pgtap with schema extensions;
select plan(26);
\ir fixtures/ensure_local_vault_secrets.psql

-- The server's calendar day is deliberately different from the salon's.
set local timezone = 'UTC';
set local session_replication_role = replica;
insert into public.staff_profiles(user_id, role, display_name)
values ('30000000-0000-4000-8000-000000000001', 'staff', 'Receipt tester');
insert into public.humans(id, name, surname, customer_user_id)
values ('30000000-0000-4000-8000-000000000002', 'Synthetic', 'Receipts',
        '30000000-0000-4000-8000-000000000003');
insert into public.dogs(id, human_id, name, size)
values ('30000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000002',
        'Synthetic', 'small');

-- Rows 10–13 exercise staff writes below. Rows 14–15 represent incomplete
-- historic data. Rows 16–18 reproduce a carried card deposit and a Terminal sale.
insert into public.bookings(
  id, booking_date, slot, dog_id, size, service, price_override, status,
  payment, deposit_required, deposit_amount, deposit_received_at,
  paid_amount, payment_method, paid_at
)
select ('30000000-0000-4000-8000-0000000000' || n)::uuid, date '2030-07-08', slot,
       '30000000-0000-4000-8000-000000000004', 'small', 'full-groom', 60, status,
       payment, required, deposit, received::timestamptz, balance, method, paid::timestamptz
from (values
  (10, '09:00', 'Booked',    'Due at Pick-up', false, null, null,                    null, null,   null),
  (11, '09:30', 'Booked',    'Due at Pick-up', true,  null, null,                    null, null,   null),
  (12, '10:00', 'Booked',    'Due at Pick-up', false, null, null,                    null, null,   null),
  (13, '10:30', 'Booked',    'Due at Pick-up', false, null, null,                    null, null,   null),
  (14, '11:00', 'Completed', 'Paid in Full',   false, null, null,                    null, 'cash', '2030-07-08 11:00+00'),
  (15, '11:30', 'Completed', 'Paid in Full',   false, null, null,                    38,   'cash', null),
  (16, '12:00', 'Cancelled', 'Deposit Paid',   true,  10,   '2030-07-01 11:00+00',   null, null,   null),
  (17, '12:30', 'Booked',    'Deposit Paid',   true,  10,   '2030-07-08 11:00+00',   null, null,   null),
  (19, '13:30', 'Cancelled', 'Due at Pick-up',true,  null, null,                    null, null,   null),
  (20, '14:00', 'Booked',    'Due at Pick-up',true,  null, null,                    null, null,   null),
  (18, '13:00', 'Completed', 'Paid in Full',   false, null, null,                    60,   'card', '2030-07-08 13:00+00')
) as fixtures(n, slot, status, payment, required, deposit, received, balance, method, paid);
-- Ordinary inserts get a legacy visit from aa_ensure_legacy_booking_visit.
-- Recreate that link here since the historical fixture seed bypasses triggers.
update public.bookings
set visit_id = public.find_or_create_legacy_visit(
  '30000000-0000-4000-8000-000000000002', booking_date, 'row:' || id::text)
where id = '30000000-0000-4000-8000-000000000010';
update public.bookings set cancellation_cause = 'reschedule'
where id = '30000000-0000-4000-8000-000000000016';
insert into public.deposit_payments(
  booking_id, original_booking_id, carried_from_booking_id, amount_pence, currency,
  status, disposition, square_payment_id, idempotency_key
) values (
  '30000000-0000-4000-8000-000000000017', '30000000-0000-4000-8000-000000000016',
  '30000000-0000-4000-8000-000000000016', 1000, 'GBP',
  'completed', 'carried', 'synthetic-carried-payment', 'synthetic-receipt-carry'
);
insert into public.square_terminal_checkouts(
  booking_id, device_id, amount_pence, taken_pence, status, outcome,
  square_checkout_id, square_payment_id, applied_at
) values (
  '30000000-0000-4000-8000-000000000018', 'synthetic', 6000, 6000, 'COMPLETED', 'settled',
  'synthetic-checkout', 'synthetic-terminal-payment', '2030-07-08 13:00+00'
);
set local session_replication_role = origin;

select ok(not has_function_privilege('anon', 'public.staff_checkout_receipts(date,date)', 'EXECUTE'),
  'anonymous callers cannot execute the staff report');
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000003","role":"authenticated"}';
set local role authenticated;
select throws_ok($$select public.staff_checkout_receipts('2030-07-08', '2030-07-08')$$,
  '42501', null, 'even the customer who owns these bookings cannot read staff receipts');
reset role;
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000001","role":"authenticated"}';
set local role authenticated;
select throws_ok($$select public.staff_checkout_receipts(null, '2030-07-08')$$,
  '22023', null, 'the start date is required');
select throws_ok($$select public.staff_checkout_receipts('2030-07-08', null)$$,
  '22023', null, 'the end date is required');
select throws_ok($$select public.staff_checkout_receipts('2030-07-09', '2030-07-08')$$,
  '22023', null, 'reversed dates are invalid');
select throws_ok($$select public.staff_checkout_receipts('2030-07-01', '2030-07-08')$$,
  '22023', null, 'eight inclusive dates exceed one week');

-- Real staff role and payment triggers. An optional deposit also needs a timestamp.
update public.bookings
set payment = 'Deposit Paid', deposit_amount = 15, deposit_method = 'bank_transfer'
where id = '30000000-0000-4000-8000-000000000010';
select ok((select deposit_received_at is not null from public.bookings
  where id = '30000000-0000-4000-8000-000000000010'),
  'staff recording a voluntary deposit stamps receipt time');
update public.bookings set deposit_received_at = '2030-06-30 23:00+00'
where id = '30000000-0000-4000-8000-000000000010';
update public.bookings
set payment = 'Paid in Full', paid_amount = 45, payment_method = 'cash', paid_at = '2030-07-07 23:00+00'
where id = '30000000-0000-4000-8000-000000000010';
update public.bookings set notes = 'Synthetic note after checkout'
where id = '30000000-0000-4000-8000-000000000010';
select ok((select deposit_amount = 15 and deposit_method = 'bank_transfer'
                  and deposit_received_at = '2030-06-30 23:00+00'::timestamptz
                  and paid_amount = 45 and payment_method = 'cash'
                  and paid_at = '2030-07-07 23:00+00'::timestamptz
           from public.bookings where id = '30000000-0000-4000-8000-000000000010'),
  'checkout and a later note retain the two amounts, dates and tenders on the booking');

update public.bookings
set payment = 'Paid in Full', paid_amount = 60, payment_method = 'cash', paid_at = '2030-07-08 09:00+00'
where id = '30000000-0000-4000-8000-000000000011';
update public.bookings
set payment = 'Paid in Full', deposit_amount = 0, paid_amount = 60,
    payment_method = 'cash', paid_at = '2030-07-08 10:00+00'
where id = '30000000-0000-4000-8000-000000000012';
update public.bookings
set payment = 'Deposit Paid', deposit_amount = 60, deposit_method = 'bank_transfer',
    deposit_received_at = '2030-07-08 10:30+00'
where id = '30000000-0000-4000-8000-000000000013';
update public.bookings
set payment = 'Paid in Full', paid_amount = 0, paid_at = '2030-07-08 11:30+00'
where id = '30000000-0000-4000-8000-000000000013';

-- Inspect the whole result for each fixture, so an extra service price, a
-- duplicate booking projection or a leaked provider identifier fails the test.
create temp table receipt_weeks as
select start_day, receipt
from (values (date '2030-06-24'), (date '2030-07-01'), (date '2030-07-08')) as weeks(start_day)
cross join lateral jsonb_array_elements(public.staff_checkout_receipts(start_day, start_day + 6)) as entries(receipt)
where receipt->>'bookingId' like '30000000-0000-4000-8000-%';

select is((select count(*) from receipt_weeks where start_day = '2030-06-24'), 0::bigint,
  'midnight in London belongs to Monday even when it is still Sunday UTC');
select is((select jsonb_agg(receipt) from receipt_weeks where start_day = '2030-07-01'
  and receipt->>'bookingId' = '30000000-0000-4000-8000-000000000010'),
  '[{"bookingId":"30000000-0000-4000-8000-000000000010","kind":"deposit","day":"2030-07-01",
     "amount":15,"method":"bank_transfer","evidence":"recorded"}]'::jsonb,
  'only the £15 bank transfer appears the week before the appointment');
select is((select jsonb_agg(receipt) from receipt_weeks where start_day = '2030-07-08'
  and receipt->>'bookingId' = '30000000-0000-4000-8000-000000000010'),
  '[{"bookingId":"30000000-0000-4000-8000-000000000010","kind":"balance","day":"2030-07-08",
     "amount":45,"method":"cash","evidence":"recorded"}]'::jsonb,
  'only the £45 cash balance appears at collection, once after editing the note');
select is((select jsonb_agg(receipt->'amount') from receipt_weeks
  where receipt->>'bookingId' = '30000000-0000-4000-8000-000000000011'), '[60]'::jsonb,
  'settling a required booking directly does not manufacture a deposit from a timestamp');
select is((select jsonb_agg(receipt->'amount') from receipt_weeks
  where receipt->>'bookingId' = '30000000-0000-4000-8000-000000000012'), '[60]'::jsonb,
  'an explicit zero deposit leaves one full balance');
select is((select jsonb_agg(receipt) from receipt_weeks
  where receipt->>'bookingId' = '30000000-0000-4000-8000-000000000013'),
  '[{"bookingId":"30000000-0000-4000-8000-000000000013","kind":"deposit","day":"2030-07-08",
     "amount":60,"method":"bank_transfer","evidence":"recorded"}]'::jsonb,
  'a deposit covering the full groom leaves no second receipt');
select is((select jsonb_agg(receipt) from receipt_weeks
  where receipt->>'bookingId' = '30000000-0000-4000-8000-000000000014'),
  '[{"bookingId":"30000000-0000-4000-8000-000000000014","kind":"balance","day":"2030-07-08",
     "amount":null,"method":"cash","evidence":"review"}]'::jsonb,
  'missing money is flagged for review and never replaced by the service price');
select is((select jsonb_agg(receipt) from receipt_weeks
  where receipt->>'bookingId' = '30000000-0000-4000-8000-000000000015'),
  '[{"bookingId":"30000000-0000-4000-8000-000000000015","kind":"balance","day":null,
     "amount":38,"method":"cash","evidence":"review"}]'::jsonb,
  'a missing timestamp is reviewed without inventing a receipt on the appointment date');
select is((select jsonb_agg(receipt - 'bookingId') from receipt_weeks
  where receipt->>'bookingId' in ('30000000-0000-4000-8000-000000000016', '30000000-0000-4000-8000-000000000017')),
  '[{"kind":"deposit","day":"2030-07-01","amount":10,"method":"card","evidence":"verified"}]'::jsonb,
  'a carried Square payment appears only on the original receipt date');
select is((select jsonb_agg(receipt) from receipt_weeks
  where receipt->>'bookingId' = '30000000-0000-4000-8000-000000000018'),
  '[{"bookingId":"30000000-0000-4000-8000-000000000018","kind":"balance","day":"2030-07-08",
     "amount":60,"method":"card","evidence":"verified"}]'::jsonb,
  'a matching Terminal settlement verifies the card receipt without counting the booking twice');

-- A settlement difference requires review even if the booking has a paid marker.
reset role;
update public.square_terminal_checkouts set taken_pence = 5900
where booking_id = '30000000-0000-4000-8000-000000000018';
set local role authenticated;
select is((select jsonb_agg(receipt->'evidence')
  from jsonb_array_elements(public.staff_checkout_receipts('2030-07-08', '2030-07-08')) as entries(receipt)
  where receipt->>'bookingId' = '30000000-0000-4000-8000-000000000018'),
  '["review"]'::jsonb, 'a Terminal amount mismatch cannot pass as a verified or recorded balance');

-- Restore the state before the manual deposit via the existing ADR 011 path.
-- The six-field snapshot cannot attest to a tender on an earlier deposit.
select lives_ok($$select public.restore_booking_payment(booking_id, min(id), max(id),
  'Reverse synthetic receipt') from public.booking_payment_history
  where booking_id = '30000000-0000-4000-8000-000000000010' group by booking_id$$,
  'the existing payment correction command can undo the deposit');
select ok((select payment = 'Due at Pick-up' and deposit_method is null
                  and deposit_received_at is null and deposit_amount is null
                  and paid_amount is null and paid_at is null
           from public.bookings where id = '30000000-0000-4000-8000-000000000010'),
  'an undone deposit leaves no stale tender or receipt amount on the booking');

reset role;
-- A lost reply followed by a reschedule. The provider callback uses the same
-- payment id after it has moved to the replacement.
insert into public.deposit_payments(id, booking_id, original_booking_id,
  carried_from_booking_id, status, amount_pence, idempotency_key, disposition)
values ('30000000-0000-4000-8000-000000000021', '30000000-0000-4000-8000-000000000020',
  '30000000-0000-4000-8000-000000000019', '30000000-0000-4000-8000-000000000019',
  'pending', 1000, 'synthetic-first-result', 'carried');
select is((select charge_confirmed_at from public.deposit_payments
  where id = '30000000-0000-4000-8000-000000000021'), null::timestamptz,
  'no receipt for an unresolved card attempt');
select is(public.settle_square_deposit_charge('30000000-0000-4000-8000-000000000021',
  'synthetic-card', 'COMPLETED', 1000, 'GBP', null)->>'status', 'completed',
  'the delayed successful charge settles against the replacement');
select is(public.settle_square_deposit_charge('30000000-0000-4000-8000-000000000021',
  'synthetic-card', 'COMPLETED', 1000, 'GBP', null)->>'unchanged', 'true',
  'the duplicate callback is a no-op');
update public.deposit_payments set charge_confirmed_at = now() + interval '10 days'
where id = '30000000-0000-4000-8000-000000000021';
select is((select charge_confirmed_at from public.deposit_payments
  where id = '30000000-0000-4000-8000-000000000021'), now(), 'the first confirmation date is retained');
set local role authenticated;
select is((select jsonb_agg(receipt->'amount')
  from jsonb_array_elements(public.staff_checkout_receipts((now() at time zone 'Europe/London')::date,
    (now() at time zone 'Europe/London')::date)) as entries(receipt)
  where receipt->>'bookingId' in ('30000000-0000-4000-8000-000000000020','30000000-0000-4000-8000-000000000019')
    and receipt->>'evidence' = 'verified'),
  '[10]'::jsonb, 'exactly one £10 credit after repeated callbacks on a moved appointment');
reset role;
select * from finish();
rollback;
