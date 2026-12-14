begin;

alter table smarter_dog_private.staff_reschedule_attempt_events add column failure_code text;
create index staff_reschedule_sms_attempts
  on smarter_dog_private.staff_reschedule_attempt_events (attempt_id)
  where channel = 'sms';

create or replace function public.staff_reschedule_delivery(p_operation_id uuid, p_action text, p_input jsonb)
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
  v_stale boolean;
begin
  if p_action = 'recover' then
    -- Expired reservations never crossed the provider boundary, so they can
    -- be claimed again. Expired sends remain held for reconciliation.
    update smarter_dog_private.staff_reschedule_intents set state = 'delivery_unknown'
    where state = 'sending' and attempted_at < now() - interval '2 minutes';

    return (select coalesce(jsonb_agg(operation_id order by created_at, operation_id), '[]'::jsonb)
      from (
        select o.id as operation_id, o.created_at
        from smarter_dog_private.staff_reschedule_operations o
        where exists (
          select 1 from smarter_dog_private.staff_reschedule_intents i
          where i.operation_id = o.id and (i.state = 'pending'
            or (i.state = 'reserved' and i.attempted_at < now() - interval '2 minutes'))
          and not smarter_dog_private.staff_reschedule_has_unresolved_predecessor(o, i.recipient_id)
        )
        order by o.created_at, o.id limit 10
      ) queued);
  end if;

  if p_action = 'whatsapp_undelivered' then
    select operation_id into p_operation_id
    from smarter_dog_private.staff_reschedule_intents
    where delivery_channel = 'whatsapp' and state = 'sent'
      and provider_message_id = p_input->>'providerId';
    if not found then return to_jsonb(false); end if;
  end if;

  select * into v_operation from smarter_dog_private.staff_reschedule_operations where id = p_operation_id;
  if not found then return null; end if;
  if v_operation.group_lines is not null then
    perform 1 from public.bookings b
    where b.id in (select (item->>'bookingId')::uuid from jsonb_array_elements(v_operation.group_lines) item)
    order by b.id for update;
  end if;
  select * into v_booking from public.bookings where id = v_operation.booking_id for update;
  select * into strict v_operation from smarter_dog_private.staff_reschedule_operations where id = p_operation_id;

  v_stale := v_booking.staff_revision is distinct from coalesce(v_operation.undone_revision, v_operation.moved_revision)
    or exists (
      select 1 from jsonb_array_elements(v_operation.group_lines) item
      left join public.bookings b on b.id = (item->>'bookingId')::uuid
      where b.staff_revision is distinct from (item->>'revision')::integer
    );

  if p_action = 'whatsapp_undelivered' then
    -- Only the signed Meta status consumer calls this for a definitive
    -- non-delivery. The persisted provider ID binds it to this intent.
    update smarter_dog_private.staff_reschedule_intents
    set state = case when v_stale or (kind = 'move' and v_operation.undone_revision is not null)
                     then 'cancelled' else 'pending' end,
        delivery_channel = 'sms', whatsapp_unsent_at = now(),
        failed_whatsapp_message_id = provider_message_id,
        provider_message_id = null, attempt_id = null, attempted_at = null
    where operation_id = p_operation_id and delivery_channel = 'whatsapp' and state = 'sent'
      and provider_message_id = p_input->>'providerId'
    returning * into v_intent;
    if not found then return to_jsonb(false); end if;

    if v_intent.kind = 'move' and v_operation.undone_revision is not null then
      update smarter_dog_private.staff_reschedule_intents set state = 'cancelled'
      where operation_id = p_operation_id and recipient_id = v_intent.recipient_id and kind = 'correction'
        and state in ('pending', 'reserved', 'awaiting_reconciliation');
    end if;
    return to_jsonb(true);
  end if;

  if p_action = 'claim' then
    if v_stale then
      update smarter_dog_private.staff_reschedule_intents set state = 'cancelled'
      where operation_id = p_operation_id and state in ('pending', 'reserved');
      return null;
    end if;

    select * into v_intent from smarter_dog_private.staff_reschedule_intents
    where operation_id = p_operation_id and (state = 'pending'
      or (state = 'reserved' and attempted_at < now() - interval '2 minutes'))
      and kind = case when v_operation.undone_revision is null then 'move' else 'correction' end
      and not smarter_dog_private.staff_reschedule_has_unresolved_predecessor(v_operation, recipient_id)
    order by recipient_id limit 1 for update;
    if not found then return null; end if;

    update smarter_dog_private.staff_reschedule_intents
    set state = 'reserved', attempted_at = now(), attempt_id = gen_random_uuid()
    where operation_id = p_operation_id and recipient_id = v_intent.recipient_id and kind = v_intent.kind
    returning * into v_intent;

    return jsonb_build_object(
      'attemptId', v_intent.attempt_id, 'kind', v_intent.kind, 'dogId', v_operation.dog_id,
      'lines', v_intent.appointment_lines,
      'recipientId', v_intent.recipient_id, 'preference', v_intent.confirmation_channel,
      'channel', coalesce(v_intent.delivery_channel, case when v_intent.confirmation_channel = 'sms' then 'sms' else 'whatsapp' end),
      'date', case when v_intent.kind = 'move' then v_operation.moved_date else v_operation.original_date end,
      'slot', case when v_intent.kind = 'move' then v_operation.moved_slot else v_operation.original_slot end
    );
  end if;

  if p_action = 'start' then
    if v_stale then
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
    and (state = 'sending' or (state = 'reserved' and v_result = 'unsent')
      or (state = 'delivery_unknown' and v_result = 'sent'))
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

  -- The intent trigger just recorded this transition. Keep only safe codes,
  -- never the provider response, phone number or message text.
  if v_result = 'unsent' and v_intent.delivery_channel = 'sms'
      and p_input->>'failureCode' in ('provider_not_configured', 'provider_rejected') then
    update smarter_dog_private.staff_reschedule_attempt_events
    set failure_code = p_input->>'failureCode'
    where attempt_id = v_intent.attempt_id and operation_id = v_intent.operation_id
      and recipient_id = v_intent.recipient_id and kind = v_intent.kind
      and state = 'unsent' and channel = 'sms';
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

revoke all on function public.staff_reschedule_delivery(uuid, text, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_reschedule_delivery(uuid, text, jsonb) to service_role;

-- A reservation alone can also mean the contact policy suppressed delivery.
-- Require both a sender start and a classified failure for the same attempt.
create function smarter_dog_private.staff_reschedule_sms_failure(
  intent smarter_dog_private.staff_reschedule_intents
) returns text
language sql stable
set search_path = ''
as $$
  select max(e.failure_code) filter (where e.state = 'unsent')
  from smarter_dog_private.staff_reschedule_attempt_events e
  where intent.state = 'unsent' and intent.delivery_channel = 'sms'
    and intent.provider_message_id is null
    and e.attempt_id = intent.attempt_id and e.operation_id = intent.operation_id
    and e.recipient_id = intent.recipient_id and e.kind = intent.kind and e.channel = 'sms'
    and exists (
      select 1 from public.humans h
      where h.id = intent.recipient_id and h.sms_opted_out is not true
    )
  having bool_or(e.state = 'sending');
$$;

revoke all on function smarter_dog_private.staff_reschedule_sms_failure(
  smarter_dog_private.staff_reschedule_intents
) from public, anon, authenticated, service_role;

create or replace function public.staff_reschedule_reconciliation(p_action text, p_input jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_operation smarter_dog_private.staff_reschedule_operations%rowtype;
  v_intent smarter_dog_private.staff_reschedule_intents%rowtype;
  v_operation_id uuid;
  v_attempt_id uuid;
  v_evidence text;
  v_reason text;
  v_current boolean;
  v_result text;
begin
  if v_actor is null or not public.is_staff() then
    raise exception 'staff_required' using errcode = '42501';
  end if;

  if p_action = 'list' then
    return (select coalesce(jsonb_agg(to_jsonb(review) order by review.state, review."attemptedAt", review."attemptId"), '[]'::jsonb)
      from (
        select i.operation_id as "operationId", i.attempt_id as "attemptId",
          i.kind, i.state, smarter_dog_private.staff_reschedule_sms_failure(i) as "failureCode",
          i.attempted_at as "attemptedAt",
          i.provider_message_id as "providerMessageId", i.delivery_channel as channel,
          concat_ws(' ', h.name, h.surname) as recipient,
          (select string_agg(d.name, ', ' order by d.name)
           from public.dogs d
           where d.id in (
             select (item->>'dogId')::uuid from jsonb_array_elements(i.appointment_lines) item
             union all select o.dog_id where i.appointment_lines is null
           )) as dogs
        from smarter_dog_private.staff_reschedule_intents i
        join smarter_dog_private.staff_reschedule_operations o on o.id = i.operation_id
        left join public.humans h on h.id = i.recipient_id
        where (i.state = 'delivery_unknown' or smarter_dog_private.staff_reschedule_sms_failure(i) is not null)
          and i.attempt_id is not null and i.attempted_at is not null
        order by i.state, i.attempted_at, i.attempt_id limit 50
      ) review);
  end if;

  if p_action is null or p_action not in ('delivered', 'confirmed_unsent') then
    raise exception 'invalid_staff_reschedule_review' using errcode = '22023';
  end if;
  v_operation_id := (p_input->>'operationId')::uuid;
  v_attempt_id := (p_input->>'attemptId')::uuid;
  v_evidence := btrim(p_input->>'evidence');
  v_reason := btrim(p_input->>'reason');
  if v_operation_id is null or v_attempt_id is null
     or coalesce(length(v_evidence), 0) not between 1 and 200
     or coalesce(length(v_reason), 0) not between 1 and 500 then
    raise exception 'staff_reschedule_review_requires_evidence_and_reason' using errcode = '22023';
  end if;

  select * into v_operation from smarter_dog_private.staff_reschedule_operations where id = v_operation_id;
  if not found then
    raise exception 'staff_reschedule_review_changed' using errcode = '40001';
  end if;

  -- Same order as the delivery worker and Undo. A provider receipt that arrived
  -- while a staff member reviewed the row wins over their stale review form.
  perform 1 from public.bookings b
  where b.id = v_operation.booking_id or b.id in (
    select (item->>'bookingId')::uuid from jsonb_array_elements(v_operation.group_lines) item
  )
  order by b.id for update;

  select * into strict v_operation from smarter_dog_private.staff_reschedule_operations where id = v_operation_id;
  select i.* into v_intent from smarter_dog_private.staff_reschedule_intents i
  where i.operation_id = v_operation_id and i.attempt_id = v_attempt_id
    and (i.state = 'delivery_unknown' or
      (p_action = 'confirmed_unsent' and smarter_dog_private.staff_reschedule_sms_failure(i) is not null))
  for update;
  if not found then
    raise exception 'staff_reschedule_review_changed' using errcode = '40001';
  end if;

  v_current := exists (
    select 1 from public.bookings b where b.id = v_operation.booking_id
      and b.staff_revision = coalesce(v_operation.undone_revision, v_operation.moved_revision)
  ) and not exists (
    select 1 from jsonb_array_elements(v_operation.group_lines) item
    left join public.bookings b on b.id = (item->>'bookingId')::uuid
    where b.staff_revision is distinct from (item->>'revision')::integer
  );
  v_result := case
    when p_action = 'delivered' then 'sent'
    when not v_current or (v_intent.kind = 'move' and v_operation.undone_revision is not null) then 'cancelled'
    else 'pending'
  end;

  insert into smarter_dog_private.staff_reschedule_reviews (
    attempt_id, operation_id, recipient_id, kind, actor_id, outcome, resulting_state, evidence_reference, reason
  ) values (
    v_attempt_id, v_operation_id, v_intent.recipient_id, v_intent.kind, v_actor, p_action, v_result, v_evidence, v_reason
  );

  update smarter_dog_private.staff_reschedule_intents
  set state = v_result,
      attempt_id = case when v_result = 'pending' then null else attempt_id end,
      attempted_at = case when v_result = 'pending' then null else attempted_at end,
      provider_message_id = case when v_result = 'pending' then null else provider_message_id end,
      delivery_channel = case when v_result = 'pending' and delivery_channel = 'whatsapp'
        and confirmation_channel in ('auto', 'whatsapp') then 'sms' else delivery_channel end,
      whatsapp_unsent_at = case when v_result = 'pending' and delivery_channel = 'whatsapp'
        and confirmation_channel in ('auto', 'whatsapp') then now() else whatsapp_unsent_at end
  where operation_id = v_operation_id and recipient_id = v_intent.recipient_id and kind = v_intent.kind;

  if v_intent.kind = 'move' then
    update smarter_dog_private.staff_reschedule_intents
    set state = case when p_action = 'delivered' and v_current then 'pending' else 'cancelled' end,
        delivery_channel = v_intent.delivery_channel
    where operation_id = v_operation_id and recipient_id = v_intent.recipient_id
      and kind = 'correction' and state = 'awaiting_reconciliation';
  end if;

  return jsonb_build_object('state', v_result);
end;
$$;

revoke all on function public.staff_reschedule_reconciliation(text, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.staff_reschedule_reconciliation(text, jsonb) to authenticated;

commit;
