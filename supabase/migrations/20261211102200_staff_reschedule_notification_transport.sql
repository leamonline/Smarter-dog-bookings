begin;

alter table smarter_dog_private.staff_reschedule_intents
  add column attempt_id uuid,
  add column attempted_at timestamptz,
  add column provider_message_id text,
  add column whatsapp_unsent_at timestamptz,
  add column failed_whatsapp_message_id text;

create table smarter_dog_private.staff_reschedule_attempt_events (
  id bigint generated always as identity primary key,
  operation_id uuid not null,
  recipient_id uuid not null,
  kind text not null,
  attempt_id uuid not null,
  channel text not null,
  state text not null,
  provider_message_id text,
  happened_at timestamptz not null default now()
);
alter table smarter_dog_private.staff_reschedule_attempt_events enable row level security;
revoke all on smarter_dog_private.staff_reschedule_attempt_events from public, anon, authenticated, service_role;

create function smarter_dog_private.record_staff_reschedule_attempt_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.attempt_id, old.attempt_id) is not null then
    insert into smarter_dog_private.staff_reschedule_attempt_events (
      operation_id, recipient_id, kind, attempt_id, channel, state, provider_message_id
    ) values (
      new.operation_id, new.recipient_id, new.kind, coalesce(new.attempt_id, old.attempt_id),
      case when new.attempt_id is null then coalesce(old.delivery_channel, 'whatsapp')
           else coalesce(new.delivery_channel, case when new.confirmation_channel = 'sms' then 'sms' else 'whatsapp' end) end,
      case when new.attempt_id is null and new.delivery_channel = 'sms' and new.state = 'pending'
           and old.delivery_channel is distinct from new.delivery_channel
           then 'sms_fallback_queued' else new.state end,
      case when new.attempt_id is null then coalesce(old.provider_message_id, new.failed_whatsapp_message_id)
           else new.provider_message_id end
    );
  end if;
  return new;
end;
$$;
revoke all on function smarter_dog_private.record_staff_reschedule_attempt_event()
  from public, anon, authenticated, service_role;
create trigger record_staff_reschedule_attempt_event
  after update on smarter_dog_private.staff_reschedule_intents
  for each row when (old.state is distinct from new.state or old.attempt_id is distinct from new.attempt_id)
  execute function smarter_dog_private.record_staff_reschedule_attempt_event();

-- Queue one intent per recipient for exactly the booking rows the staff
-- operation moved. The approval's existing command remains the write authority.
create function smarter_dog_private.queue_staff_reschedule(
  p_operation_id uuid, p_before public.bookings[], p_after public.bookings[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before public.bookings%rowtype;
  v_after public.bookings%rowtype;
  v_lines jsonb;
begin
  select jsonb_agg(jsonb_build_object(
    'bookingId', saved.id, 'dogId', saved.dog_id, 'date', saved.booking_date,
    'slot', saved.slot, 'revision', saved.staff_revision
  ) order by saved.id) into v_lines
  from unnest(p_after) saved
  join unnest(p_before) previous using (id)
  where row(saved.booking_date, saved.slot) is distinct from row(previous.booking_date, previous.slot);
  if v_lines is null then return; end if;

  select * into strict v_after from unnest(p_after) b where b.id = (v_lines->0->>'bookingId')::uuid;
  select * into strict v_before from unnest(p_before) b where b.id = v_after.id;
  insert into smarter_dog_private.staff_reschedule_operations (
    id, booking_id, dog_id, actor_id, expected_revision, original_date, original_slot,
    moved_date, moved_slot, moved_revision, capacity_override, group_lines
  ) values (
    p_operation_id, v_after.id, v_after.dog_id, auth.uid(), v_before.staff_revision,
    v_before.booking_date, v_before.slot, v_after.booking_date, v_after.slot, v_after.staff_revision,
    coalesce(v_after.staff_capacity_override, false),
    v_lines
  );

  with addressed as (
    select distinct saved.id as booking_id, recipients.recipient_id, line.item,
      coalesce(saved.confirmation_channel, 'auto') as preference
    from jsonb_array_elements(v_lines) line(item)
    join unnest(p_after) saved on saved.id = (line.item->>'bookingId')::uuid
    join public.dogs dog on dog.id = saved.dog_id
    cross join lateral unnest(case
      when cardinality(array_remove(saved.notify_human_ids, null)) > 0
        then array_remove(saved.notify_human_ids, null)
      else array[dog.human_id] end) recipients(recipient_id)
    where recipients.recipient_id is not null and saved.confirmation_channel is distinct from 'none'
  )
  insert into smarter_dog_private.staff_reschedule_intents (
    operation_id, recipient_id, kind, state, confirmation_channel, appointment_lines
  )
  select p_operation_id, recipient_id, 'move',
    case when count(distinct preference) filter (where preference <> 'auto') > 1 then 'unsent'
      else 'pending' end,
    coalesce(min(preference) filter (where preference <> 'auto'), 'auto'),
    case when count(*) > 1 then jsonb_agg(item order by booking_id)
         -- A recipient of one dog in a group gets only that dog.
         when jsonb_array_length(v_lines) > 1 then jsonb_agg(item order by booking_id) end
  from addressed group by recipient_id;
end;
$$;
revoke all on function smarter_dog_private.queue_staff_reschedule(uuid, public.bookings[], public.bookings[])
  from public, anon, authenticated, service_role;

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
  v_response jsonb := '{}'::jsonb;
  v_before public.bookings%rowtype;
  v_after public.bookings%rowtype;
  v_patch jsonb;
  v_columns text;
  v_booking_id uuid;
  v_requested_visit uuid;
  v_before_group public.bookings[];
  v_after_group public.bookings[];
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
    when 'edit' then
      v_booking_id := (p_input->>'bookingId')::uuid;
      v_patch := p_input->'patch';
      if jsonb_typeof(v_patch) is distinct from 'object' or
        (v_patch - array['booking_date','slot','service','addons','pickup_by_id','payment','deposit_amount',
          'payment_method','paid_amount','price_override','status','cancel_reason','cancellation_cause',
          'confirmed','staff_capacity_override']) <> '{}'::jsonb then
        raise exception 'invalid_staff_booking_edit' using errcode = '22023';
      end if;
      select * into strict v_before from public.bookings where id = v_booking_id for update;
      if v_before.staff_revision is distinct from (p_input->>'revision')::integer then
        raise exception 'staff_reschedule_stale' using errcode = '40001';
      end if;
      -- Preserve UPDATE OF triggers and explicit nulls exactly as on the
      -- original PostgREST patch. All identifiers come from the allowlist.
      select string_agg(format('%I = (jsonb_populate_record(null::public.bookings, $2)).%I', field, field), ', ')
        into v_columns from jsonb_object_keys(v_patch) field;
      if v_columns is null then
        v_after := v_before;
      else
        execute 'update public.bookings set ' || v_columns || ' where id = $1 returning *'
          into strict v_after using v_booking_id, v_patch;
      end if;
      if v_before.status in ('Booked', 'Reconfirmed') and v_after.status in ('Booked', 'Reconfirmed') then
        perform smarter_dog_private.queue_staff_reschedule(p_operation_id, array[v_before], array[v_after]);
      end if;
      v_revision := v_after.staff_revision;
      v_response := jsonb_build_object('booking', to_jsonb(v_after));
    when 'approve' then
      -- Match the approval command's lock order, then snapshot only the rows
      -- it considers eligible. Replays and refusals do not create notifications.
      select source_visit_id into v_requested_visit from public.booking_change_requests where id = p_operation_id;
      perform 1 from public.booking_visits where id = v_requested_visit for update;
      perform 1 from public.booking_change_requests where id = p_operation_id for update;
      select array_agg(source.booking order by source.id) into v_before_group from (
        select b as booking, b.id from public.bookings b
        where b.visit_id = v_requested_visit and b.visit_membership_state = 'included'
          and b.status in ('Booked', 'Reconfirmed')
        order by b.id for update
      ) source;
      v_response := public.decide_customer_override_reschedule_request(p_operation_id, 'approve', p_input->>'reason');
      if v_response->>'replayed' = 'false' then
        select array_agg(b order by b.id) into v_after_group from public.bookings b
        where b.id in (select previous.id from unnest(v_before_group) previous);
        perform smarter_dog_private.queue_staff_reschedule(p_operation_id, v_before_group, v_after_group);
      end if;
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

  return v_response || jsonb_build_object('revision', v_revision, 'intents', v_state);
end;
$$;

-- A newer outcome must wait while the same recipient may already be
-- receiving a message for an earlier state of any of these booking rows.
create function smarter_dog_private.staff_reschedule_has_unresolved_predecessor(
  p_operation smarter_dog_private.staff_reschedule_operations, p_recipient_id uuid
)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from smarter_dog_private.staff_reschedule_intents i
    join smarter_dog_private.staff_reschedule_operations prior on prior.id = i.operation_id
    cross join lateral jsonb_to_recordset(coalesce(prior.group_lines, jsonb_build_array(jsonb_build_object(
      'bookingId', prior.booking_id, 'revision', prior.moved_revision
    )))) previous("bookingId" uuid, revision integer)
    join jsonb_to_recordset(coalesce(p_operation.group_lines, jsonb_build_array(jsonb_build_object(
      'bookingId', p_operation.booking_id, 'revision', p_operation.moved_revision
    )))) current_line("bookingId" uuid, revision integer)
      on current_line."bookingId" = previous."bookingId" and current_line.revision > previous.revision
    where prior.id <> p_operation.id and i.recipient_id = p_recipient_id
      and i.state in ('sending', 'delivery_unknown')
  );
$$;
revoke all on function smarter_dog_private.staff_reschedule_has_unresolved_predecessor(
  smarter_dog_private.staff_reschedule_operations, uuid
) from public, anon, authenticated, service_role;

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

-- The same authenticated notification endpoint handles a bounded outbox
-- sweep. It makes no provider calls while the reschedule route is disabled.
select cron.schedule(
  'staff-reschedule-notification-recovery',
  '*/2 * * * *',
  $cron$
    select net.http_post(
      url := public.get_supabase_url() || '/functions/v1/notify-booking-confirmed',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || coalesce(public.get_webhook_secret(), '')
      ),
      body := '{"staff_reschedule_recovery":true}'::jsonb
    )
    where exists (
      select 1 from smarter_dog_private.staff_reschedule_intents
      where state = 'pending'
         or (state in ('reserved', 'sending') and attempted_at < now() - interval '2 minutes')
    );
  $cron$
);

commit;
