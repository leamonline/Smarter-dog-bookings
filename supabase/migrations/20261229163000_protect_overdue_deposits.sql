-- #1652. Replace the old job even while outbound reminders are disabled.
-- Claims and receipt evidence are never supplied by browser clients.
create table smarter_dog_private.deposit_reminder_control (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into smarter_dog_private.deposit_reminder_control default values;

create table smarter_dog_private.deposit_reminders (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  obligation jsonb not null,
  state text not null default 'waiting' check (state in
    ('waiting','bank_initial','queued','sending','submitted','grace','card_wait','bank_final','review','closed','released')),
  reason text,
  bank_required boolean not null,
  initial_checked_by uuid,
  initial_checked_at timestamptz,
  final_checked_by uuid,
  final_checked_at timestamptz,
  queued_at timestamptz,
  attempted_at timestamptz,
  provider_sid text unique,
  submitted_at timestamptz,
  delivered_at timestamptz,
  released_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  check (delivered_at is null or provider_sid is not null),
  check (released_at is null or (delivered_at is not null and released_at >= delivered_at + interval '6 hours'))
);
alter table smarter_dog_private.deposit_reminders enable row level security;
alter table smarter_dog_private.deposit_reminder_control enable row level security;
revoke all on smarter_dog_private.deposit_reminders, smarter_dog_private.deposit_reminder_control
  from public, anon, authenticated, service_role;

-- The case, not the shared task, is authoritative. Only the workflow may
-- change or dismiss these three kinds. Existing staff SELECT still applies.
create policy deposit_tasks_insert on public.salon_todos as restrictive for insert to authenticated
  with check (kind not in ('deposit_review','deposit_bank_initial','deposit_bank_final'));
create policy deposit_tasks_update on public.salon_todos as restrictive for update to authenticated
  using (kind not in ('deposit_review','deposit_bank_initial','deposit_bank_final'))
  with check (kind not in ('deposit_review','deposit_bank_initial','deposit_bank_final'));
create policy deposit_tasks_delete on public.salon_todos as restrictive for delete to authenticated
  using (kind not in ('deposit_review','deposit_bank_initial','deposit_bank_final'));

create function smarter_dog_private.deposit_task()
returns trigger language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  k text;
  msg text;
begin
  if tg_op = 'DELETE' then
    delete from public.salon_todos where id = old.id;
    return old;
  end if;
  if new.state in ('closed','released','grace') then
    delete from public.salon_todos where id = new.id;
    return new;
  end if;
  k := case when new.state in ('bank_initial','bank_final') then 'deposit_' || new.state else 'deposit_review' end;
  msg := format('Deposit %s · %s %s · %s. %s',
    coalesce(new.obligation->>'reference','check reference'),
    to_char((new.obligation->>'date')::date,'DD Mon YYYY'), new.obligation->>'slot', left(new.booking_id::text,8),
    case new.state
      when 'bank_initial' then 'Check the transfer before sending one reminder.'
      when 'bank_final' then 'Six hours elapsed. Check the transfer again before automatic release.'
      else 'Keep the booking. Refer to an authorised manager now. ' ||
        coalesce(new.reason,'Confirm delivery and payment before taking any action.') end);
  insert into public.salon_todos(id, kind, text, sort_order)
    values(new.id,k,msg,-10)
    on conflict(id) do update set kind = excluded.kind, text = excluded.text, done = false,
      updated_at = clock_timestamp()
    where (salon_todos.kind, salon_todos.text, salon_todos.done) is distinct from (excluded.kind, excluded.text, false);
  return new;
end;
$$;
revoke all on function smarter_dog_private.deposit_task() from public, anon, authenticated;
create trigger project_deposit_review after insert or update or delete on smarter_dog_private.deposit_reminders
  for each row execute function smarter_dog_private.deposit_task();

-- Clock is supplied only by the locked transition. A visit already starting
-- cannot safely be released even if a sweep ran late.
create function smarter_dog_private.deposit_window(
  starts timestamptz, delivered timestamptz, checked timestamptz
) returns text language sql immutable set search_path = pg_catalog as $$
  select case
    when starts is null or checked is null or starts <= checked
      or starts <= coalesce(delivered,checked) + interval '6 hours' then 'refer'
    when delivered is null then 'unconfirmed'
    when checked < delivered + interval '6 hours' then 'wait'
    else 'recheck'
  end;
$$;
revoke all on function smarter_dog_private.deposit_window(timestamptz,timestamptz,timestamptz)
  from public, anon, authenticated, service_role;

-- A single, locked transition for cron, staff reconciliation, sender and
-- verified callbacks. A booking is the legacy per-dog payment obligation.
create function smarter_dog_private.advance_deposit(
  p_booking uuid, p_event text, p_data jsonb default '{}'
) returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  b public.bookings%rowtype;
  c smarter_dog_private.deposit_reminders%rowtype;
  owner_id uuid;
  phone text;
  stopped boolean;
  stamp jsonb;
  start_at timestamptz;
  checked_at timestamptz;
  bank boolean;
  enabled boolean;
  hold text;
  next_state text;
  window_state text;
  result jsonb := '{}'::jsonb;
begin
  -- Same order as Square prepare/settle. A fresh statement AFTER this lock
  -- sees attempts committed while waiting. Never decide from the cron scan.
  select * into b from public.bookings where id=p_booking for update;
  if not found then return result; end if;
  select * into c from smarter_dog_private.deposit_reminders where booking_id=b.id for update;
  if not coalesce(public.booking_policy_runtime_at(clock_timestamp()) in ('inactive','scheduled'),false) then
    return result;
  end if;
  if c.state in ('closed','released') then
    if b.status in ('Booked','Reconfirmed') and b.deposit_required and b.deposit_received_at is null
       and b.payment='Due at Pick-up' and b.deposit_due_by <= clock_timestamp()
       and not exists(select from public.deposit_payments p where p.booking_id=b.id and p.status='waived') then
      update smarter_dog_private.deposit_reminders set state='review',
        reason='Reopened booking. Verify earlier payment and contact.' where id=c.id;
    end if;
    return result;
  end if;
  if p_event <> 'tick' and (c.id is null or c.id::text is distinct from p_data->>'case') then
    return result;
  end if;
  if b.status is null or b.status not in ('Booked','Reconfirmed') or b.deposit_required is not true
     or b.deposit_received_at is not null or b.payment in ('Deposit Paid','Paid in Full')
     or exists(select from public.deposit_payments p where p.booking_id=b.id and p.status='waived') then
    update smarter_dog_private.deposit_reminders set state='closed' where id=c.id;
    return result;
  end if;
  if c.id is null and (b.deposit_due_by is null or b.deposit_due_by > clock_timestamp()) then
    return result;
  end if;
  if c.state='review' then return result; end if;
  -- Never process a visit-v1 obligation, even before its activation date.
  if exists(select from public.booking_visits v where v.id=b.visit_id and v.runtime_generation='visit_v1') then
    return result;
  end if;

  select h.id,h.phone,h.sms_opted_out into owner_id,phone,stopped
    from public.dogs d join public.humans h on h.id=d.human_id
    where d.id=b.dog_id and d.archived_at is null and h.archived_at is null for share of d,h;
  begin
    phone := public.normalise_trusted_contact_phone(phone);
  exception when sqlstate '22023' then phone := null;
  end;
  start_at := public.visit_start_at(b.visit_id);
  stamp := jsonb_build_object('visit',b.visit_id,'dog',b.dog_id,'owner',owner_id,
    'date',b.booking_date,'slot',b.slot,'due',extract(epoch from b.deposit_due_by),
    'reference',b.deposit_reference,'amount',b.deposit_amount,
    'destination',md5(phone),'start',extract(epoch from start_at),'group',b.group_id,
    'members',(select jsonb_agg(jsonb_build_array(m.id,m.dog_id,m.slot) order by m.id)
      from public.bookings m where m.visit_id=b.visit_id and m.visit_membership_state='included'));
  select ctl.enabled into enabled from smarter_dog_private.deposit_reminder_control ctl for share;
  -- No bank feed exists. A missing settings row or an available transfer
  -- route requires a fresh staff reconciliation at both decision points.
  select coalesce(bool_or(settings is null or nullif(settings->'depositBank','null'::jsonb) is not null),true)
    into bank from public.salon_config;
  if c.id is null then
    insert into smarter_dog_private.deposit_reminders(booking_id,obligation,bank_required)
      values(b.id,stamp,bank) returning * into c;
  end if;
  bank := bank or c.bank_required;
  checked_at := clock_timestamp();
  next_state := c.state;
  window_state := smarter_dog_private.deposit_window(start_at,c.delivered_at,checked_at);

  if p_event in ('bank_initial','bank_final') and c.state<>p_event then return result; end if;
  if c.obligation is distinct from stamp or b.visit_membership_state is distinct from 'included'
     or not exists(select from public.booking_visits v where v.id=b.visit_id
       and v.human_id=owner_id and v.booking_date=b.booking_date and v.runtime_generation='legacy_compat'
       and v.lifecycle_state='active') then
    hold := 'Booking or recipient changed. Reconcile the original visit.';
  elsif enabled is not true then
    hold := 'Automatic reminders are off. Check the original payment.';
  elsif window_state='refer' then
    hold := 'The visit is too soon for the full grace period.';
  elsif b.deposit_due_by is null or b.deposit_due_by > checked_at or
      b.payment is distinct from 'Due at Pick-up'
      or coalesce(b.deposit_reference,'') !~ '^SDG-[A-Z2-9]{4}$' then
    hold := 'Check the deposit terms or payment record.';
  elsif exists(select from public.deposit_payments p where p.booking_id=b.id and p.status <> 'failed') then
    -- Unknown provider responses remain pending. Leave the original claim
    -- intact and re-evaluate only after a definitive failure or settlement.
    if c.state in ('waiting','card_wait') and c.reason='Check the original card attempt. Do not charge again.' then
      return result;
    end if;
    update smarter_dog_private.deposit_reminders
       set reason='Check the original card attempt. Do not charge again.',
           state=case when c.state in ('queued','sending','submitted') then 'review'
                      when c.delivered_at is not null then 'card_wait' else 'waiting' end
     where id=c.id;
    return result;
  elsif c.state in ('queued','sending') and bank and c.initial_checked_at is null then
    hold := 'Transfer instructions changed. Check the reference.';
  elsif stopped is distinct from false or phone is null or phone !~ '^\+447[0-9]{9}$' or
        exists(select from public.whatsapp_conversations w where w.channel='sms'
          and w.phone_e164=phone and w.human_id is distinct from owner_id) then
    hold := 'No verified permitted SMS recipient.';
  end if;

  if hold is not null then
    next_state := 'review';
  elsif c.state='card_wait' then
    -- Only reached once the attempt has definitively failed. Preserve the
    -- original clock. The next sweep rechecks payment before acting.
    next_state := 'grace';
  elsif c.state in ('waiting','bank_initial') then
    if bank and not (p_event='bank_initial' and c.state='bank_initial') then
      next_state := 'bank_initial';
    else
      if bank then
        c.initial_checked_at := checked_at;
        c.initial_checked_by := auth.uid();
      end if;
      begin
        if nullif(public.get_webhook_secret(),'') is null or nullif(public.get_supabase_url(),'') is null then
          raise exception 'reminder route unavailable';
        end if;
        perform net.http_post(
          url := public.get_supabase_url() || '/functions/v1/deposit-reminder',
          headers := jsonb_build_object('Content-Type','application/json',
            'Authorization','Bearer ' || public.get_webhook_secret()),
          body := jsonb_build_object('case_id',c.id),timeout_milliseconds := 30000);
        c.queued_at := checked_at;
        next_state := 'queued';
      exception when others then
        next_state := 'review';
        hold := 'Reminder route unavailable. Check with a manager.';
      end;
    end if;
  elsif c.state='queued' and p_event in ('preview','claim') and checked_at < c.queued_at + interval '2 minutes' then
    if p_event='preview' then
      return jsonb_build_object('phone',phone,'owner',owner_id,'date',b.booking_date,
        'slot',b.slot,'reference',b.deposit_reference);
    end if;
    if phone is distinct from p_data->>'phone' then return result; end if;
    c.attempted_at := checked_at;
    next_state := 'sending';
    result := jsonb_build_object('claimed',true);
  elsif c.state='sending' and checked_at < c.queued_at + interval '2 minutes' and p_event='accepted' and nullif(p_data->>'sid','') is not null then
    c.provider_sid := p_data->>'sid';
    c.submitted_at := checked_at;
    next_state := 'submitted';
  elsif c.state='submitted' and checked_at >= c.submitted_at + interval '15 minutes' then
    -- An unconfirmed send has had a visible staff task since queueing.
    -- After the receipt wait, a late event can never unlock automation.
    next_state := 'review';
    hold := 'Delivery unconfirmed. Reconcile manually. Do not resend.';
  elsif c.state='submitted' and p_event='delivered' and c.provider_sid=p_data->>'sid'
         and phone=p_data->>'phone' then
    c.delivered_at := checked_at;
    next_state := 'grace';
  elsif (c.state in ('queued','sending','submitted') and p_event='failed')
        or (c.state in ('queued','sending') and checked_at >= c.queued_at + interval '2 minutes') then
    next_state := 'review';
    hold := 'Delivery failed or is uncertain. Check the original attempt before contacting anyone.';
  elsif c.state in ('grace','bank_final') and window_state='recheck' then
    if bank and not (p_event='bank_final' and c.state='bank_final') then
      next_state := 'bank_final';
    elsif p_event in ('tick','bank_final') then
      if bank then
        c.final_checked_at := checked_at;
        c.final_checked_by := auth.uid();
      end if;
      update public.bookings set status='Cancelled',cancellation_cause='system',
        cancel_reason='Deposit not received'
        where id=b.id and status in ('Booked','Reconfirmed') and deposit_required
          and deposit_received_at is null and payment='Due at Pick-up'
          and not exists(select from public.deposit_payments p where p.booking_id=b.id and p.status <> 'failed')
          and public.booking_policy_runtime_at(clock_timestamp()) in ('inactive','scheduled')
          and start_at > clock_timestamp();
      if found then
        next_state := 'released';
        c.released_at := checked_at;
        result := jsonb_build_object('released',true);
      end if;
    end if;
  end if;
  if next_state=c.state and hold is not distinct from c.reason and bank=c.bank_required then
    return result || jsonb_build_object('state',next_state);
  end if;
  update smarter_dog_private.deposit_reminders set state=next_state,reason=hold,bank_required=bank,
    initial_checked_by=c.initial_checked_by,initial_checked_at=c.initial_checked_at,
    final_checked_by=c.final_checked_by,final_checked_at=c.final_checked_at,
    queued_at=c.queued_at,attempted_at=c.attempted_at,submitted_at=c.submitted_at,
    provider_sid=c.provider_sid,delivered_at=c.delivered_at,released_at=c.released_at
    where id=c.id;
  return result || jsonb_build_object('state',next_state);
end;
$$;
revoke all on function smarter_dog_private.advance_deposit(uuid,text,jsonb)
  from public, anon, authenticated, service_role;

-- Public wrappers have disjoint grants. A staff check attests to a transfer
-- lookup only. It cannot submit a receipt, amount, deadline or destination.
create function public.check_overdue_deposit_transfer(p_case_id uuid,p_phase text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  booking uuid;
begin
  if auth.uid() is null or not coalesce(public.is_staff(),false) then
    raise exception 'Staff only' using errcode='42501';
  end if;
  if p_phase is null or p_phase not in ('bank_initial','bank_final') then
    raise exception 'Invalid transfer check' using errcode='22023';
  end if;
  select booking_id into booking from smarter_dog_private.deposit_reminders
    where id=p_case_id and state=p_phase;
  if not found then return '{}'::jsonb; end if;
  return smarter_dog_private.advance_deposit(booking,p_phase,jsonb_build_object('case',p_case_id));
end;
$$;
revoke all on function public.check_overdue_deposit_transfer(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.check_overdue_deposit_transfer(uuid,text) to authenticated;

create function public.deposit_reminder_event(p_event text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  item smarter_dog_private.deposit_reminders%rowtype;
begin
  if p_event in ('delivered','undelivered') then
    select * into item from smarter_dog_private.deposit_reminders
      where provider_sid=p_data->>'sid' and state='submitted';
    if not found then return '{}'::jsonb; end if;
    if p_event='undelivered' then p_event := 'failed'; end if;
  elsif p_event in ('preview','claim','accepted','failed') then
    select * into item from smarter_dog_private.deposit_reminders where id=(p_data->>'case')::uuid;
    if not found then return '{}'::jsonb; end if;
  else
    raise exception 'Invalid deposit event' using errcode='22023';
  end if;
  return smarter_dog_private.advance_deposit(item.booking_id,p_event,
    p_data || jsonb_build_object('case',item.id));
end;
$$;
revoke all on function public.deposit_reminder_event(text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.deposit_reminder_event(text,jsonb) to service_role;

create or replace function public.run_legacy_deposit_auto_release()
returns integer language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  item record;
  released integer := 0;
begin
  if not coalesce(public.booking_policy_runtime() in ('inactive','scheduled'),false) then return 0; end if;
  for item in
    select b.id from public.bookings b
    left join smarter_dog_private.deposit_reminders c on c.booking_id=b.id
    where ((c.id is null or c.state in ('closed','released')) and b.deposit_required and b.deposit_received_at is null
           and b.status in ('Booked','Reconfirmed') and b.deposit_due_by <= statement_timestamp()
           and coalesce(b.payment,'Due at Pick-up') not in ('Deposit Paid','Paid in Full'))
       or c.state not in ('closed','released')
    order by b.id for update of b skip locked
  loop
    if (smarter_dog_private.advance_deposit(item.id,'tick')->>'released')::boolean then
      released := released+1;
    end if;
  end loop;
  return released;
end;
$$;
revoke all on function public.run_legacy_deposit_auto_release() from public,anon,authenticated,service_role;

-- Never leave an old inline UPDATE or #1626's flag-only job scheduled.
select cron.unschedule(jobid) from cron.job where jobname='deposit-auto-release';
select cron.schedule('deposit-auto-release','* * * * *',
  $$ select public.run_legacy_deposit_auto_release() $$);
