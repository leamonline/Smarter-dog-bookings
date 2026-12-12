begin;

-- Single-booking command for #604. The existing staff, portal and Flow callers
-- stay on their current routes until the dispatch and UI integration is ready.
create table smarter_dog_private.staff_reschedule_operations (
  id uuid primary key,
  booking_id uuid not null,
  dog_id uuid not null,
  actor_id uuid not null,
  expected_revision integer not null,
  original_date date not null,
  original_slot text not null,
  moved_date date not null,
  moved_slot text not null,
  moved_revision integer not null,
  capacity_override boolean not null,
  undone_revision integer,
  group_lines jsonb,
  created_at timestamptz not null default now()
);

create table smarter_dog_private.staff_reschedule_intents (
  operation_id uuid not null references smarter_dog_private.staff_reschedule_operations (id),
  recipient_id uuid not null,
  kind text not null check (kind in ('move', 'correction')),
  state text not null check (state in (
    'pending', 'reserved', 'sending', 'sent', 'unsent', 'delivery_unknown', 'cancelled', 'awaiting_reconciliation'
  )),
  confirmation_channel text not null,
  appointment_lines jsonb,
  delivery_channel text check (delivery_channel in ('whatsapp', 'sms')),
  primary key (operation_id, recipient_id, kind)
);

alter table smarter_dog_private.staff_reschedule_operations enable row level security;
alter table smarter_dog_private.staff_reschedule_intents enable row level security;
revoke all on smarter_dog_private.staff_reschedule_operations,
  smarter_dog_private.staff_reschedule_intents from public, anon, authenticated, service_role;

create function smarter_dog_private.move_staff_booking_with_notification(
  p_operation_id uuid,
  p_booking_id uuid,
  p_expected_revision integer,
  p_date date,
  p_slot text,
  p_capacity_override boolean default false
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_booking public.bookings%rowtype;
  v_operation smarter_dog_private.staff_reschedule_operations%rowtype;
  v_owner uuid;
  v_revision integer;
begin
  if not public.is_staff() then
    raise exception 'staff_required' using errcode = '42501';
  end if;
  if p_operation_id is null or p_booking_id is null or p_expected_revision is null
    or p_date is null or p_slot is null or p_capacity_override is null then
    raise exception 'invalid_staff_reschedule' using errcode = '22023';
  end if;

  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'booking_not_found' using errcode = 'P0002';
  end if;

  select * into v_operation from smarter_dog_private.staff_reschedule_operations where id = p_operation_id;
  if found then
    if row(v_operation.actor_id, v_operation.booking_id, v_operation.expected_revision,
           v_operation.moved_date, v_operation.moved_slot, v_operation.capacity_override)
       is distinct from row(v_actor, p_booking_id, p_expected_revision, p_date, p_slot, p_capacity_override)
    then
      raise exception 'staff_reschedule_key_reused' using errcode = '22023';
    end if;
    -- A delayed replay must never present an already undone move as current.
    if v_operation.undone_revision is not null or v_booking.staff_revision <> v_operation.moved_revision then
      raise exception 'staff_reschedule_stale' using errcode = '40001';
    end if;
    return v_operation.moved_revision;
  end if;

  if v_booking.staff_revision <> p_expected_revision then
    raise exception 'staff_reschedule_stale' using errcode = '40001';
  end if;
  if v_booking.status not in ('Booked', 'Reconfirmed') then
    raise exception 'booking_not_movable' using errcode = '22023';
  end if;
  if row(v_booking.booking_date, v_booking.slot) is not distinct from row(p_date, p_slot) then
    return v_booking.staff_revision;
  end if;

  update public.bookings
  set booking_date = p_date, slot = p_slot, staff_capacity_override = p_capacity_override
  where id = p_booking_id
  returning staff_revision into v_revision;

  insert into smarter_dog_private.staff_reschedule_operations (
    id, booking_id, dog_id, actor_id, expected_revision, original_date, original_slot,
    moved_date, moved_slot, moved_revision, capacity_override
  ) values (
    p_operation_id, p_booking_id, v_booking.dog_id, v_actor, p_expected_revision, v_booking.booking_date,
    v_booking.slot, p_date, p_slot, v_revision, p_capacity_override
  );

  select human_id into v_owner from public.dogs where id = v_booking.dog_id;
  insert into smarter_dog_private.staff_reschedule_intents (
    operation_id, recipient_id, kind, state, confirmation_channel
  )
  select distinct p_operation_id, recipient_id, 'move', 'pending', coalesce(v_booking.confirmation_channel, 'auto')
  from unnest(
    case when cardinality(array_remove(v_booking.notify_human_ids, null)) > 0 then array_remove(v_booking.notify_human_ids, null)
         else array[v_owner] end
  ) as recipients(recipient_id)
  where recipient_id is not null and v_booking.confirmation_channel is distinct from 'none';

  return v_revision;
end;
$$;

create function smarter_dog_private.undo_staff_booking_move_with_notification(p_operation_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings%rowtype;
  v_operation smarter_dog_private.staff_reschedule_operations%rowtype;
  v_revision integer;
begin
  if not public.is_staff() then
    raise exception 'staff_required' using errcode = '42501';
  end if;
  select * into v_operation
  from smarter_dog_private.staff_reschedule_operations
  where id = p_operation_id and actor_id = auth.uid();

  if not found then
    raise exception 'staff_reschedule_not_found' using errcode = 'P0002';
  end if;

  if v_operation.group_lines is not null then
    raise exception 'group_approval_does_not_support_undo' using errcode = '22023';
  end if;

  -- Lock in the same order as the move. A concurrent Undo re-reads the
  -- operation after acquiring the booking lock and cannot restore twice.
  select * into v_booking from public.bookings where id = v_operation.booking_id for update;
  if not found then
    raise exception 'booking_not_found' using errcode = 'P0002';
  end if;
  select * into strict v_operation
  from smarter_dog_private.staff_reschedule_operations where id = p_operation_id;
  if v_operation.undone_revision is not null then
    if v_booking.staff_revision <> v_operation.undone_revision then
      raise exception 'staff_reschedule_stale' using errcode = '40001';
    end if;
    return v_operation.undone_revision;
  end if;
  if v_booking.staff_revision <> v_operation.moved_revision then
    raise exception 'staff_reschedule_stale' using errcode = '40001';
  end if;

  update public.bookings
  set booking_date = v_operation.original_date, slot = v_operation.original_slot,
      staff_capacity_override = false
  where id = v_booking.id
  returning staff_revision into v_revision;

  update smarter_dog_private.staff_reschedule_operations
  set undone_revision = v_revision where id = p_operation_id;

  -- Dispatch must claim a pending intent under this same row lock before
  -- calling the provider. A claimed or ambiguous attempt requires resolution
  -- before a correction can become dispatchable.
  perform 1 from smarter_dog_private.staff_reschedule_intents
  where operation_id = p_operation_id and kind = 'move'
  order by recipient_id for update;

  update smarter_dog_private.staff_reschedule_intents set state = 'cancelled'
  where operation_id = p_operation_id and kind = 'move' and state in ('pending', 'reserved', 'unsent');

  insert into smarter_dog_private.staff_reschedule_intents (
    operation_id, recipient_id, kind, state, confirmation_channel, delivery_channel
  )
  select operation_id, recipient_id, 'correction',
    case when state = 'sent' then 'pending' else 'awaiting_reconciliation' end,
    confirmation_channel, delivery_channel
  from smarter_dog_private.staff_reschedule_intents
  where operation_id = p_operation_id and kind = 'move'
    and state in ('sent', 'sending', 'delivery_unknown');

  return v_revision;
end;
$$;

revoke all on function smarter_dog_private.move_staff_booking_with_notification(uuid, uuid, integer, date, text, boolean)
  from public, anon, authenticated, service_role;
revoke all on function smarter_dog_private.undo_staff_booking_move_with_notification(uuid)
  from public, anon, authenticated, service_role;
commit;
