begin;

alter table smarter_dog_private.staff_reschedule_intents
  add column attempt_id uuid,
  add column attempted_at timestamptz,
  add column provider_message_id text,
  add column whatsapp_unsent_at timestamptz;

-- Staff may only operate on their own reschedule. No contact details leave
-- this RPC, and the private command still enforces staff access and revision.
create function public.staff_reschedule_notification(p_operation_id uuid, p_action text, p_input jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_revision integer;
  v_state jsonb;
begin
  if not public.is_staff() then
    raise exception 'staff_required' using errcode = '42501';
  end if;

  case p_action
    when 'move' then
      v_revision := smarter_dog_private.move_staff_booking_with_notification(
        p_operation_id, (p_input->>'bookingId')::uuid, (p_input->>'revision')::integer,
        (p_input->>'date')::date, p_input->>'slot', coalesce((p_input->>'capacityOverride')::boolean, false)
      );
    when 'undo' then
      v_revision := smarter_dog_private.undo_staff_booking_move_with_notification(p_operation_id);
    when 'status' then
      if not exists (select 1 from smarter_dog_private.staff_reschedule_operations
        where id = p_operation_id and actor_id = auth.uid()) then
        raise exception 'staff_reschedule_not_found' using errcode = 'P0002';
      end if;
    else
      raise exception 'invalid_staff_reschedule_action' using errcode = '22023';
  end case;

  select coalesce(jsonb_agg(jsonb_build_object(
    'kind', i.kind,
    'state', case when i.state = 'sending' and i.attempted_at < now() - interval '2 minutes'
                  then 'delivery_unknown' when i.state = 'reserved' then 'pending' else i.state end
  ) order by i.kind, i.recipient_id), '[]'::jsonb)
  into v_state
  from smarter_dog_private.staff_reschedule_intents i
  join smarter_dog_private.staff_reschedule_operations o on o.id = i.operation_id
  where o.id = p_operation_id and o.actor_id = auth.uid();

  return jsonb_build_object('revision', v_revision, 'intents', v_state);
end;
$$;

-- Only the existing authenticated Edge sender invokes this service RPC.
-- Claim and settlement lock the booking before the intent, as Undo does.
create function public.staff_reschedule_delivery(p_operation_id uuid, p_action text, p_input jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_operation smarter_dog_private.staff_reschedule_operations%rowtype;
  v_intent smarter_dog_private.staff_reschedule_intents%rowtype;
  v_booking public.bookings%rowtype;
  v_result text;
begin
  select * into v_operation from smarter_dog_private.staff_reschedule_operations where id = p_operation_id;
  if not found then return null; end if;
  select * into v_booking from public.bookings where id = v_operation.booking_id for update;
  select * into strict v_operation from smarter_dog_private.staff_reschedule_operations where id = p_operation_id;

  if p_action = 'claim' then
    if v_booking.staff_revision is distinct from coalesce(v_operation.undone_revision, v_operation.moved_revision) then
      update smarter_dog_private.staff_reschedule_intents set state = 'cancelled'
      where operation_id = p_operation_id and state in ('pending', 'reserved');
      return null;
    end if;

    select * into v_intent from smarter_dog_private.staff_reschedule_intents
    where operation_id = p_operation_id and (state = 'pending'
      or (state = 'reserved' and attempted_at < now() - interval '2 minutes'))
      and kind = case when v_operation.undone_revision is null then 'move' else 'correction' end
    order by recipient_id limit 1 for update;
    if not found then return null; end if;

    update smarter_dog_private.staff_reschedule_intents
    set state = 'reserved', attempted_at = now(), attempt_id = gen_random_uuid()
    where operation_id = p_operation_id and recipient_id = v_intent.recipient_id and kind = v_intent.kind
    returning * into v_intent;

    return jsonb_build_object(
      'attemptId', v_intent.attempt_id, 'kind', v_intent.kind, 'dogId', v_operation.dog_id,
      'recipientId', v_intent.recipient_id, 'preference', v_intent.confirmation_channel,
      'channel', coalesce(v_intent.delivery_channel, case when v_intent.confirmation_channel = 'sms' then 'sms' else 'whatsapp' end),
      'date', case when v_intent.kind = 'move' then v_operation.moved_date else v_operation.original_date end,
      'slot', case when v_intent.kind = 'move' then v_operation.moved_slot else v_operation.original_slot end
    );
  end if;

  if p_action = 'start' then
    if v_booking.staff_revision is distinct from coalesce(v_operation.undone_revision, v_operation.moved_revision) then
      update smarter_dog_private.staff_reschedule_intents set state = 'cancelled'
      where operation_id = p_operation_id and state = 'reserved';
      return to_jsonb(false);
    end if;
    update smarter_dog_private.staff_reschedule_intents
    set state = 'sending', attempted_at = now(), delivery_channel = coalesce(p_input->>'channel', delivery_channel)
    where operation_id = p_operation_id and attempt_id = (p_input->>'attemptId')::uuid
      and state = 'reserved'
      and (p_input->>'channel' is null or p_input->>'channel' =
        coalesce(delivery_channel, case when confirmation_channel = 'sms' then 'sms' else 'whatsapp' end));
    return to_jsonb(found);
  end if;

  -- Move to SMS once, after an authoritative WhatsApp refusal or before an
  -- unavailable WhatsApp route is attempted. An old attempt cannot start
  -- again after the channel switch, and Undo can cancel the new reservation.
  if p_action = 'fallback_sms' then
    update smarter_dog_private.staff_reschedule_intents
    set state = case when kind = 'move' and v_operation.undone_revision is not null
                     then 'cancelled' else 'pending' end,
        delivery_channel = 'sms', whatsapp_unsent_at = now(), attempt_id = null, attempted_at = null
    where operation_id = p_operation_id and attempt_id = (p_input->>'attemptId')::uuid
      and state in ('reserved', 'sending')
      and coalesce(delivery_channel, 'whatsapp') = 'whatsapp'
      and confirmation_channel in ('auto', 'whatsapp')
    returning * into v_intent;
    if not found then return to_jsonb(false); end if;
    if v_intent.state = 'cancelled' then
      update smarter_dog_private.staff_reschedule_intents set state = 'cancelled'
      where operation_id = p_operation_id and recipient_id = v_intent.recipient_id
        and kind = 'correction' and state = 'awaiting_reconciliation';
    end if;
    return to_jsonb(true);
  end if;

  if p_action <> 'settle' then
    raise exception 'invalid_staff_reschedule_delivery_action' using errcode = '22023';
  end if;

  v_result := p_input->>'state';
  if v_result is null or v_result not in ('sent', 'unsent', 'delivery_unknown')
      or (v_result = 'sent' and nullif(p_input->>'providerId', '') is null) then
    raise exception 'invalid_staff_reschedule_delivery_outcome' using errcode = '22023';
  end if;

  update smarter_dog_private.staff_reschedule_intents
  set state = v_result, provider_message_id = p_input->>'providerId'
  where operation_id = p_operation_id and attempt_id = (p_input->>'attemptId')::uuid
    and (state = 'sending' or (state = 'reserved' and v_result = 'unsent'))
  returning * into v_intent;
  if not found then
    -- The provider handler records acceptance before Inbox bookkeeping.
    -- The caller may replay that receipt or lose the response afterwards.
    return to_jsonb(exists (
      select 1 from smarter_dog_private.staff_reschedule_intents
      where operation_id = p_operation_id and attempt_id = (p_input->>'attemptId')::uuid
        and state = 'sent' and (v_result = 'delivery_unknown'
          or (v_result = 'sent' and provider_message_id = p_input->>'providerId'))
    ));
  end if;

  if v_intent.kind = 'move' and v_result in ('sent', 'unsent') then
    update smarter_dog_private.staff_reschedule_intents
    set state = case when v_result = 'sent' then 'pending' else 'cancelled' end,
        delivery_channel = v_intent.delivery_channel
    where operation_id = p_operation_id and recipient_id = v_intent.recipient_id
      and kind = 'correction' and state = 'awaiting_reconciliation';
  end if;
  return to_jsonb(true);
end;
$$;

revoke all on function public.staff_reschedule_notification(uuid, text, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_reschedule_notification(uuid, text, jsonb) to authenticated;
revoke all on function public.staff_reschedule_delivery(uuid, text, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_reschedule_delivery(uuid, text, jsonb) to service_role;

commit;
