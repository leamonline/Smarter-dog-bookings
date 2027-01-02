-- ============================================================
-- A bank-transfer deposit moves with a rescheduled booking
--
-- A reschedule cancels the old booking and inserts a new one. Square deposits
-- were carried across (20261212153400); a transfer staff had marked received
-- was not, so the new booking asked for the money again. Same rule as the
-- Square carry: same dog, and only for a replacement inserted in the same
-- transaction as the reschedule cancellation, so no later booking can claim it.
--
-- Covers every path that sets cancellation_cause = 'reschedule' (online,
-- staff-approved and WhatsApp). Idempotent throughout.
-- ============================================================

set local lock_timeout = '5s';

create table if not exists smarter_dog_private.bank_deposit_carries (
  booking_id uuid primary key references public.bookings(id) on delete cascade,
  txid       bigint not null
);
alter table smarter_dog_private.bank_deposit_carries enable row level security;
revoke all on table smarter_dog_private.bank_deposit_carries from public, anon, authenticated;

create or replace function public.hold_bank_deposit_for_reschedule()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.status = 'Cancelled'
     and old.status is distinct from 'Cancelled'
     and new.cancellation_cause = 'reschedule'
     and new.deposit_required
     and (new.deposit_received_at is not null
          or new.payment in ('Deposit Paid', 'Paid in Full'))
     -- Square money has its own carry and must not be counted twice.
     and not exists (
       select 1 from public.deposit_payments p where p.booking_id = new.id)
  then
    insert into smarter_dog_private.bank_deposit_carries (booking_id, txid)
    values (new.id, txid_current())
    on conflict (booking_id) do update set txid = excluded.txid;
  end if;
  return new;
end;
$$;
revoke all on function public.hold_bank_deposit_for_reschedule()
  from public, anon, authenticated, service_role;

drop trigger if exists trg_hold_bank_deposit_for_reschedule on public.bookings;
create trigger trg_hold_bank_deposit_for_reschedule
  after update of status on public.bookings
  for each row
  execute function public.hold_bank_deposit_for_reschedule();

create or replace function public.carry_bank_deposit_on_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_old public.bookings%rowtype;
begin
  if new.status not in ('Booked', 'Reconfirmed')
     or public.booking_policy_runtime() = 'active' then
    return new;
  end if;

  select b.* into v_old
    from smarter_dog_private.bank_deposit_carries c
    join public.bookings b on b.id = c.booking_id
   where c.txid = txid_current()
     and b.dog_id = new.dog_id
     and b.id <> new.id
   limit 1;

  if not found then
    return new;
  end if;

  delete from smarter_dog_private.bank_deposit_carries where booking_id = v_old.id;

  -- Payment and the original received time together, so the confirmation
  -- trigger fires once and the record still says when the money arrived.
  update public.bookings
     set deposit_required = true,
         deposit_amount = v_old.deposit_amount,
         deposit_reference = v_old.deposit_reference,
         payment = 'Deposit Paid',
         deposit_received_at = coalesce(v_old.deposit_received_at, now())
   where id = new.id
     and coalesce(payment, '') not in ('Deposit Paid', 'Paid in Full');

  return new;
end;
$$;
revoke all on function public.carry_bank_deposit_on_insert()
  from public, anon, authenticated, service_role;

-- Named to run after trg_attach_carried_square_deposit.
drop trigger if exists trg_carry_bank_deposit_on_insert on public.bookings;
create trigger trg_carry_bank_deposit_on_insert
  after insert on public.bookings
  for each row
  execute function public.carry_bank_deposit_on_insert();
