-- Restrict apply_whatsapp_booking_action to staff and the service role.
--
-- The previous body checked is_staff() only when state = 'pending'.
-- Staff apply pending actions from the inbox and from
-- create_staff_booking_from_conversation. The apply-customer-confirm
-- edge function applies a confirmed action with the service-role key
-- after a customer taps Yes on WhatsApp. This reissue keeps the
-- signature, return type, and body, and refuses every other caller
-- before any write.
--
-- EXECUTE stays with authenticated (the staff inbox) and service_role.
-- public and anon stay revoked. Apply manually; merging does not apply it.

CREATE OR REPLACE FUNCTION public.apply_whatsapp_booking_action(p_action_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_action whatsapp_booking_actions%rowtype;
  v_booking_id uuid;
  v_dog_human_id uuid;
  v_dog_size text;
  v_conversation_human_id uuid;
  v_trigger_message_id uuid;
begin
  select *
    into v_action
    from whatsapp_booking_actions
   where id = p_action_id
   for update;

  if not found then
    raise exception 'booking action not found';
  end if;

  if v_action.state not in ('pending', 'confirmed') then
    raise exception 'booking action is %, not pending or confirmed', v_action.state;
  end if;

  if auth.role() is distinct from 'service_role' and not is_staff() then
    raise exception 'not authorised'
      using hint = 'Only staff or the service role can apply WhatsApp booking actions';
  end if;

  if v_action.action <> 'create' then
    raise exception 'unsupported booking action: %', v_action.action;
  end if;

  if nullif(v_action.payload->>'dog_id', '') is null
     or nullif(v_action.payload->>'booking_date', '') is null
     or nullif(v_action.payload->>'slot', '') is null
     or nullif(v_action.payload->>'service', '') is null then
    raise exception 'booking action payload is missing dog_id, booking_date, slot, or service';
  end if;

  -- Dog's owner AND authoritative size, straight from the dogs table.
  select human_id, size
    into v_dog_human_id, v_dog_size
    from dogs
   where id = (v_action.payload->>'dog_id')::uuid;

  if not found then
    raise exception 'dog not found for booking action';
  end if;

  select human_id
    into v_conversation_human_id
    from whatsapp_conversations
   where id = v_action.conversation_id;

  -- Fail closed: the conversation must have a linked customer who owns the dog.
  if v_conversation_human_id is null then
    raise exception 'conversation has no linked customer';
  end if;
  if v_conversation_human_id <> v_dog_human_id then
    raise exception 'dog does not belong to the conversation customer';
  end if;

  select d.trigger_message_id
    into v_trigger_message_id
    from whatsapp_drafts d
   where d.id = v_action.draft_id;

  insert into bookings (
    booking_date,
    slot,
    dog_id,
    size,
    service,
    status,
    addons,
    pickup_by_id,
    payment,
    confirmed,
    source,
    notes,
    whatsapp_conversation_id,
    whatsapp_message_id
  )
  values (
    (v_action.payload->>'booking_date')::date,
    v_action.payload->>'slot',
    (v_action.payload->>'dog_id')::uuid,
    coalesce(v_dog_size, 'small'),
    v_action.payload->>'service',
    coalesce(nullif(v_action.payload->>'status', ''), 'Booked'),
    coalesce(
      array(select jsonb_array_elements_text(coalesce(v_action.payload->'addons', '[]'::jsonb))),
      '{}'::text[]
    ),
    nullif(v_action.payload->>'pickup_by_id', '')::uuid,
    coalesce(nullif(v_action.payload->>'payment', ''), 'Due at Pick-up'),
    coalesce((v_action.payload->>'confirmed')::boolean, true),
    case when v_action.state = 'confirmed' then 'whatsapp_ai_auto' else 'whatsapp_ai' end,
    nullif(v_action.payload->>'notes', ''),
    v_action.conversation_id,
    v_trigger_message_id
  )
  returning id into v_booking_id;

  update whatsapp_booking_actions
     set state = case when v_action.state = 'confirmed' then 'auto_applied' else 'applied' end,
         applied_booking_id = v_booking_id,
         applied_at = now(),
         decided_by = case when v_action.state = 'pending' then auth.uid() else null end,
         decided_at = now(),
         error_message = null
   where id = p_action_id;

  return v_booking_id;
end;
$function$;

comment on function public.apply_whatsapp_booking_action(uuid) is
  'Applies a WhatsApp booking action. Only staff and the service role may call it. Pending actions are the staff-approval path (bookings.source = whatsapp_ai). Confirmed actions are the customer-confirmed path, applied with the service role (bookings.source = whatsapp_ai_auto). Populates bookings.whatsapp_conversation_id and whatsapp_message_id.';

revoke all on function public.apply_whatsapp_booking_action(uuid) from public;
revoke all on function public.apply_whatsapp_booking_action(uuid) from anon;
grant execute on function public.apply_whatsapp_booking_action(uuid) to authenticated;
grant execute on function public.apply_whatsapp_booking_action(uuid) to service_role;
