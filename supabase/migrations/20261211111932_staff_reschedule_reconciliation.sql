begin;

create table smarter_dog_private.staff_reschedule_reviews (
  attempt_id uuid primary key,
  operation_id uuid not null,
  recipient_id uuid not null,
  kind text not null check (kind in ('move', 'correction')),
  actor_id uuid not null,
  outcome text not null check (outcome in ('delivered', 'confirmed_unsent')),
  resulting_state text not null check (resulting_state in ('sent', 'pending', 'cancelled')),
  evidence_reference text not null,
  reason text not null,
  reviewed_at timestamptz not null default now()
);

alter table smarter_dog_private.staff_reschedule_reviews enable row level security;
revoke all on smarter_dog_private.staff_reschedule_reviews from public, anon, authenticated, service_role;

create index staff_reschedule_delivery_review_queue
  on smarter_dog_private.staff_reschedule_intents (attempted_at, attempt_id)
  where state = 'delivery_unknown';

create function public.staff_reschedule_reconciliation(p_action text, p_input jsonb)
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
    return (select coalesce(jsonb_agg(to_jsonb(review) order by review."attemptedAt", review."attemptId"), '[]'::jsonb)
      from (
        select i.operation_id as "operationId", i.attempt_id as "attemptId",
          i.kind, i.attempted_at as "attemptedAt",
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
        where i.state = 'delivery_unknown' and i.attempt_id is not null and i.attempted_at is not null
        order by i.attempted_at, i.attempt_id limit 50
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
  select * into v_intent from smarter_dog_private.staff_reschedule_intents
  where operation_id = v_operation_id and attempt_id = v_attempt_id and state = 'delivery_unknown'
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
