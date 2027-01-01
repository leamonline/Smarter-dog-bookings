-- A historical staff check is not evidence of a refund. Preserve the original
-- payment and outcome, and record a separate attestation per duplicate charge.
-- Idempotent: a second run changes nothing and keeps recorded confirmations.
alter table public.square_terminal_checkouts
  add column if not exists refund_confirmed_at timestamptz,
  add column if not exists refund_confirmed_by uuid,
  drop constraint if exists square_terminal_refund_confirmation_valid;
alter table public.square_terminal_checkouts
  add constraint square_terminal_refund_confirmation_valid check (
    (refund_confirmed_at is null and refund_confirmed_by is null)
    or (refund_confirmed_at is not null and refund_confirmed_by is not null
        and status = 'COMPLETED' and outcome is not distinct from 'already_paid')
  );

create or replace function public.confirm_square_terminal_refund(p_checkout_id uuid, p_staff_user_id uuid)
returns boolean
language sql security definer set search_path = ''
as $$
  with confirmed as (
    update public.square_terminal_checkouts
       set refund_confirmed_at = coalesce(refund_confirmed_at, now()),
           refund_confirmed_by = coalesce(refund_confirmed_by, p_staff_user_id)
     where id = p_checkout_id and status = 'COMPLETED' and outcome = 'already_paid'
       and p_staff_user_id is not null
    returning id
  )
  select exists(select 1 from confirmed)
$$;
revoke execute on function public.confirm_square_terminal_refund(uuid,uuid) from public, anon, authenticated;
grant execute on function public.confirm_square_terminal_refund(uuid,uuid) to service_role;

create or replace function public.list_square_terminal_containment_attempts()
returns setof public.square_terminal_checkouts
language sql stable security definer set search_path = ''
as $$
  select t.* from public.square_terminal_checkouts t
  where t.status <> 'COMPLETED'
     or (t.outcome = 'already_paid' and t.refund_confirmed_at is null)
  order by t.booking_id, t.created_at desc, t.id
$$;

-- Guard the stored transition even when a stale webhook or another session
-- read the checkout before the cancellation. UPDATE RETURNING sees the guard.
create or replace function public.preserve_square_terminal_cancel_request()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.status := old.status;
  return new;
end;
$$;
revoke execute on function public.preserve_square_terminal_cancel_request() from public, anon, authenticated;
drop trigger if exists preserve_square_terminal_cancel_request on public.square_terminal_checkouts;
create trigger preserve_square_terminal_cancel_request
before update of status on public.square_terminal_checkouts
for each row when (old.status = 'CANCEL_REQUESTED' and new.status in ('PENDING', 'IN_PROGRESS'))
execute function public.preserve_square_terminal_cancel_request();
