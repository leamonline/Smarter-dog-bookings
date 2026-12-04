-- 20261204090000_staff_booking_group_conversation_link.sql
--
-- Book from Inbox, part 2: a staff booking made from a WhatsApp chat records
-- that chat, so the chat can show a staff-only note ("Booked Luna, Mon 8 Dec
-- 09:00, by Sam") and the booking links back to it.
--
-- bookings.whatsapp_conversation_id already exists (20260513140000) and staff
-- may already set it on a direct single-row INSERT under RLS. The multi-dog
-- path, create_staff_booking_group, ignored the key. This replaces that
-- function with the latest definition (20260726144000_booking_visit_foundation)
-- plus one optional per-row field:
--
--   whatsapp_conversation_id  uuid, optional. When present it must name an
--   existing conversation whose human_id is the dog's owner (fail closed,
--   matching apply_whatsapp_booking_action). Rows without it insert exactly
--   as before.
--
-- Unchanged: the signature (jsonb, date), SECURITY INVOKER, the staff check,
-- validation, advisory locks, visit dual-write, the three BEFORE INSERT gates,
-- and the grants. Idempotent: create or replace, then the same revoke/grant.
-- A client that sends the key to the old function is harmless (ignored).
--
-- Rollback: re-run the function block from
-- 20260726144000_booking_visit_foundation.sql. Linked rows keep their
-- conversation id, which is nullable and only read for display.

create or replace function public.create_staff_booking_group(
  p_bookings     jsonb,
  p_booking_date date
)
returns setof public.bookings
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_count     int;
  v_elem      jsonb;
  v_idx       int;
  v_id        uuid;
  v_dog_id    uuid;
  v_slot      text;
  v_service   text;
  v_in_size   text;
  v_dog_size  text;
  v_dog_owner uuid;
  v_size      text;
  v_status    text;
  v_confirmed boolean;
  v_addons    text[];
  v_payment   text;
  v_pickup    uuid;
  v_override  boolean;
  v_notify    uuid[];
  v_channel   text;
  v_conversation uuid;
  v_conversation_human uuid;
  v_slot_list text[];
  v_lock_slot text;
  v_command_key text;
  v_visit_ids jsonb := '{}'::jsonb;
  v_visit_id  uuid;
  v_seen_dogs uuid[] := '{}'::uuid[];
begin
  -- Clean staff-only error up front. RLS (the staff INSERT policy) is the
  -- actual enforcement — this function runs as the caller.
  if not public.is_staff() then
    raise exception 'Staff only' using errcode = '42501';
  end if;

  if p_bookings is null or jsonb_typeof(p_bookings) <> 'array' then
    raise exception 'bookings payload must be a JSON array' using errcode = '22023';
  end if;

  v_count := jsonb_array_length(p_bookings);
  if v_count < 1 or v_count > 10 then
    raise exception 'A booking group must have between 1 and 10 rows (got %)', v_count
      using errcode = '22023';
  end if;

  if p_booking_date is null then
    raise exception 'booking_date is required' using errcode = '22023';
  end if;

  -- No (dog, slot) pair twice in one group — it would only trip the unique
  -- constraint mid-transaction anyway; fail fast with a clear message.
  if (select count(*) <> count(distinct ((e->>'dog_id') || '|' || (e->>'slot')))
        from jsonb_array_elements(p_bookings) e) then
    raise exception 'The same dog is listed twice for one slot' using errcode = '22023';
  end if;

  -- Pre-acquire the per-slot advisory locks (the same key expression the
  -- capacity trigger uses) in deterministic sorted order, so two concurrent
  -- groups touching the same slots can't deadlock. The trigger re-locking
  -- inside this transaction is a harmless no-op. (Same pattern as
  -- create_customer_booking_group / create_whatsapp_booking_group.)
  select array_agg(distinct (e->>'slot') order by (e->>'slot'))
    into v_slot_list
    from jsonb_array_elements(p_bookings) e
   where nullif(e->>'slot', '') is not null;

  if v_slot_list is not null then
    foreach v_lock_slot in array v_slot_list loop
      perform pg_advisory_xact_lock(
        hashtextextended(p_booking_date::text || '|' || v_lock_slot, 0));
    end loop;
  end if;

  -- One visit per owner for this command. The staff flow deliberately has no
  -- group_id, so the visit carries a command-scoped compatibility key.
  v_command_key := 'staffcmd:' || gen_random_uuid()::text;

  v_idx := 0;
  for v_elem in select * from jsonb_array_elements(p_bookings) loop
    v_idx := v_idx + 1;

    v_id      := coalesce(nullif(v_elem->>'id', '')::uuid, gen_random_uuid());
    v_dog_id  := nullif(v_elem->>'dog_id', '')::uuid;
    v_slot    := nullif(v_elem->>'slot', '');
    v_service := nullif(trim(coalesce(v_elem->>'service', '')), '');
    v_in_size := nullif(trim(lower(coalesce(v_elem->>'size', ''))), '');

    if v_dog_id  is null then raise exception 'Row %: dog_id is required',  v_idx using errcode = '22023'; end if;
    if v_slot    is null then raise exception 'Row %: slot is required',    v_idx using errcode = '22023'; end if;
    if v_service is null then raise exception 'Row %: service is required', v_idx using errcode = '22023'; end if;

    -- The dog must exist (clean message instead of an FK error). Staff can
    -- book any dog — no ownership scoping, unlike the customer RPC.
    select d.size, d.human_id into v_dog_size, v_dog_owner
      from public.dogs d
     where d.id = v_dog_id;

    if not found then
      raise exception 'Row %: no dog with that id', v_idx using errcode = '42704';
    end if;

    -- Staff-authoritative size: the caller's value wins (the booking-row
    -- size override is a documented staff capability); the stored dog size
    -- is only the fallback. The mirror image of the customer RPC.
    v_size := coalesce(v_in_size, nullif(trim(lower(coalesce(v_dog_size, ''))), ''));
    if v_size is null then
      raise exception 'Row %: this dog has no size set', v_idx using errcode = '22023';
    end if;
    if v_size not in ('small', 'medium', 'large') then
      raise exception 'Row %: invalid size "%"', v_idx, v_size using errcode = '22023';
    end if;

    v_status    := coalesce(nullif(trim(coalesce(v_elem->>'status', '')), ''), 'Booked');
    v_confirmed := coalesce((v_elem->>'confirmed')::boolean, false);
    v_payment   := coalesce(nullif(v_elem->>'payment', ''), 'Due at Pick-up');
    v_pickup    := nullif(v_elem->>'pickup_by_id', '')::uuid;
    v_override  := coalesce((v_elem->>'staff_capacity_override')::boolean, false);
    v_channel   := coalesce(nullif(v_elem->>'confirmation_channel', ''), 'auto');
    v_conversation := nullif(v_elem->>'whatsapp_conversation_id', '')::uuid;

    -- Book from Inbox: the chat the booking was made from. Fail closed, like
    -- apply_whatsapp_booking_action: the chat must exist and belong to the
    -- dog's owner, so a staff note can never land in someone else's thread.
    if v_conversation is not null then
      select c.human_id into v_conversation_human
        from public.whatsapp_conversations c
       where c.id = v_conversation;
      if not found then
        raise exception 'Row %: no WhatsApp conversation with that id', v_idx
          using errcode = '42704';
      end if;
      if v_conversation_human is distinct from v_dog_owner then
        raise exception 'Row %: that conversation is not with this dog''s owner', v_idx
          using errcode = '22023';
      end if;
    end if;

    v_addons := coalesce(
      array(select jsonb_array_elements_text(
        case when jsonb_typeof(v_elem->'addons') = 'array' then v_elem->'addons' else '[]'::jsonb end)),
      '{}'::text[]);

    v_notify := case
      when jsonb_typeof(v_elem->'notify_human_ids') = 'array'
        and jsonb_array_length(v_elem->'notify_human_ids') > 0
      then array(select (jsonb_array_elements_text(v_elem->'notify_human_ids'))::uuid)
      else null
    end;

    -- One legacy_compat visit per dog owner for this command (the modal books
    -- one customer, so ordinarily exactly one visit is created). A repeat of
    -- the same dog in a second slot gets its own singleton visit — one dog
    -- appears at most once per visit.
    if v_seen_dogs @> array[v_dog_id] then
      v_visit_id := public.create_staff_visit(
        v_dog_owner, p_booking_date, v_command_key || ':dup:' || v_idx::text);
    elsif v_visit_ids ? v_dog_owner::text then
      v_visit_id := (v_visit_ids ->> v_dog_owner::text)::uuid;
    else
      v_visit_id := public.create_staff_visit(v_dog_owner, p_booking_date, v_command_key);
      v_visit_ids := v_visit_ids || jsonb_build_object(v_dog_owner::text, v_visit_id::text);
    end if;
    v_seen_dogs := v_seen_dogs || v_dog_id;

    -- The three BEFORE-INSERT gates (calendar, capacity, pregnancy) fire
    -- here per row; any P0001 aborts the whole group — that's the point.
    return query
    insert into public.bookings (
      id, booking_date, slot, dog_id, size, service,
      status, confirmed, addons, payment, pickup_by_id,
      staff_capacity_override, notify_human_ids, confirmation_channel,
      visit_id, whatsapp_conversation_id
    ) values (
      v_id, p_booking_date, v_slot, v_dog_id, v_size, v_service,
      v_status, v_confirmed, v_addons, v_payment, v_pickup,
      v_override, v_notify, v_channel,
      v_visit_id, v_conversation
    )
    returning *;
  end loop;

  return;
end;
$$;

comment on function public.create_staff_booking_group(jsonb, date) is
  'Atomic staff write path for a same-date multi-dog booking group (AUDIT-3). SECURITY INVOKER on purpose: staff already insert directly under RLS, so this adds atomicity, not privilege — the staff INSERT policy and the three BEFORE-INSERT gates apply exactly as on the direct inserts it replaces. All rows insert in one transaction; any rejection rolls the whole group back. Accepts client-generated row ids so the staff UI''s optimistic rows and realtime echoes match. No group_id (matches the existing staff flow); since the visit foundation it dual-writes exactly one legacy_compat booking_visits row per command and owner. Since 20261204090000 a row may carry whatsapp_conversation_id (Book from Inbox); it must name a conversation with the dog''s owner.';

revoke all on function public.create_staff_booking_group(jsonb, date) from public;
revoke all on function public.create_staff_booking_group(jsonb, date) from anon;
revoke all on function public.create_staff_booking_group(jsonb, date) from authenticated;
grant execute on function public.create_staff_booking_group(jsonb, date) to authenticated;

comment on column public.bookings.whatsapp_conversation_id is
  'The WhatsApp conversation this booking came from: set by the WhatsApp AI receptionist, and since 20261204090000 by staff using Book from Inbox. NULL for other staff bookings and customer-portal bookings. Read for display (staff thread note, "Created from WhatsApp" link) and by the conversation closure suggestions.';
