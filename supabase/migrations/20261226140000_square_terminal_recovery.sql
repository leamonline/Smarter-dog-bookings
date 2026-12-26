-- Return the full booking history in one snapshot. The Edge handler selects
-- the actionable checkout and reports duplicate payments independently.
create or replace function public.find_square_terminal_containment_attempt(p_booking_id uuid)
returns setof public.square_terminal_checkouts
language sql stable security definer set search_path = ''
as $$
 select t.* from public.square_terminal_checkouts t
 where t.booking_id = p_booking_id
 order by t.created_at desc, t.id
$$;

-- Include duplicate charges alongside unresolved attempts for affected bookings.
create or replace function public.list_square_terminal_containment_attempts()
returns setof public.square_terminal_checkouts
language sql stable security definer set search_path = ''
as $$
 select t.* from public.square_terminal_checkouts t
 where t.status <> 'COMPLETED'
    or (t.outcome = 'already_paid' and exists (
      select 1 from public.square_terminal_checkouts h
      where h.booking_id = t.booking_id and h.status <> 'COMPLETED'
    ))
 order by t.booking_id, t.created_at desc, t.id
$$;
