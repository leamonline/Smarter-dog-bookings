-- Staff reply holds: the database stage of #1694.
-- Plan: docs/plans/active/2026-12-30-staff-reply-holds.md
--
-- A typed staff reply or AI draft records an attempt before it is sent. While
-- its outcome is unclear it blocks further typed replies and drafts to that
-- customer, on every channel and device. Reminders, notices and templates never
-- come here.
--
-- OFF by default. Nothing is held until an operator sets
-- smarter_dog_private.staff_reply_hold_settings.enabled_at, and no sender calls
-- these commands yet. While it is off, send_app_message behaves as before.
--
-- The tables are in smarter_dog_private, so the Data API cannot reach them.
-- Every read and write goes through a command below. Lock order everywhere:
-- provider message, customer, phone number, conversation, attempt, draft.

set local lock_timeout = '5s';

-- ── Switch ───────────────────────────────────────────────────
create table if not exists smarter_dog_private.staff_reply_hold_settings (
  singleton boolean primary key default true check (singleton),
  -- null means off. Older clients are let through for seven days from here.
  enabled_at timestamptz
);
insert into smarter_dog_private.staff_reply_hold_settings (singleton) values (true)
on conflict (singleton) do nothing;

-- ── Attempts ─────────────────────────────────────────────────
create table if not exists smarter_dog_private.staff_reply_attempts (
  -- id is our reference, carried by the provider. request_id is the client's.
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  channel text not null check (channel in ('whatsapp', 'sms', 'app')),
  kind text not null check (kind in ('typed', 'draft')),
  draft_id uuid,
  human_id uuid references public.humans(id) on delete set null,
  conversation_id uuid references public.whatsapp_conversations(id) on delete set null,
  -- null when a draft was sent automatically.
  staff_user_id uuid references auth.users(id) on delete set null,
  staff_name text,
  body text check (char_length(body) between 1 and 4096),
  -- Three separate facts. Acceptance is never shown as delivery.
  sender_state text not null default 'claimed'
    check (sender_state in ('claimed', 'permitted', 'stopped', 'finished')),
  provider_state text not null default 'not_called'
    check (provider_state in ('not_called', 'unknown', 'refused', 'accepted', 'stored')),
  delivery_state text not null default 'unknown'
    check (delivery_state in ('unknown', 'delivered', 'failed')),
  provider_id text,
  created_at timestamptz not null default clock_timestamp(),
  permitted_at timestamptz,
  finished_at timestamptz,
  -- The hold is open while closed_at is null.
  closed_at timestamptz,
  closed_as text check (closed_as in ('not_sent', 'sent', 'risk_accepted', 'customer_deleted')),
  check ((closed_at is null) = (closed_as is null)),
  check (closed_at is null or body is null)
);
create index if not exists staff_reply_attempts_human_idx
  on smarter_dog_private.staff_reply_attempts (human_id);
create index if not exists staff_reply_attempts_conversation_idx
  on smarter_dog_private.staff_reply_attempts (conversation_id);
create index if not exists staff_reply_attempts_staff_idx
  on smarter_dog_private.staff_reply_attempts (staff_user_id);
create index if not exists staff_reply_attempts_provider_idx
  on smarter_dog_private.staff_reply_attempts (provider_id) where provider_id is not null;
create index if not exists staff_reply_attempts_closed_idx
  on smarter_dog_private.staff_reply_attempts (closed_at);

-- Add-only: no command updates or deletes a row, except that customer deletion
-- removes free text and the 90-day clean-up removes the whole attempt.
create table if not exists smarter_dog_private.staff_reply_events (
  id bigint generated always as identity primary key,
  attempt_id uuid not null
    references smarter_dog_private.staff_reply_attempts(id) on delete cascade,
  at timestamptz not null default clock_timestamp(),
  kind text not null check (kind in (
    'claimed', 'permitted', 'stopped', 'provider_answer', 'receipt', 'conflict',
    'match_confirmed', 'note', 'owner_review', 'risk_accepted', 'late_evidence',
    'customer_deleted')),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_name text,
  note text check (char_length(note) between 1 and 500),
  facts jsonb not null default '{}'::jsonb
);
create index if not exists staff_reply_events_attempt_idx
  on smarter_dog_private.staff_reply_events (attempt_id, id);
create index if not exists staff_reply_events_actor_idx
  on smarter_dog_private.staff_reply_events (actor_user_id);

-- Receipts that matched nothing when they arrived. Kept only while some reply on
-- that channel is waiting for an answer, so ordinary traffic is not copied here.
create table if not exists smarter_dog_private.staff_reply_early_receipts (
  channel text not null check (channel in ('whatsapp', 'sms')),
  provider_id text not null,
  status text not null check (status in ('accepted', 'delivered', 'failed')),
  error_code text check (char_length(error_code) between 1 and 20),
  received_at timestamptz not null default clock_timestamp(),
  primary key (channel, provider_id, status)
);

do $$
declare t text;
begin
  foreach t in array array['staff_reply_hold_settings', 'staff_reply_attempts',
                           'staff_reply_events', 'staff_reply_early_receipts'] loop
    execute format('alter table smarter_dog_private.%I enable row level security', t);
    execute format('revoke all on table smarter_dog_private.%I from public, anon, authenticated, service_role', t);
  end loop;
end $$;

-- ── Helpers ──────────────────────────────────────────────────
create or replace function smarter_dog_private.staff_reply_staff_name(p_user uuid)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(btrim(display_name), ''), 'Staff')
    from public.staff_profiles where user_id = p_user limit 1;
$$;

create or replace function smarter_dog_private.staff_reply_log(
  p_attempt uuid, p_kind text, p_facts jsonb default '{}'::jsonb,
  p_actor uuid default null, p_note text default null
) returns void language sql security definer set search_path = '' as $$
  insert into smarter_dog_private.staff_reply_events (attempt_id, kind, facts, actor_user_id, actor_name, note)
  values (p_attempt, p_kind, p_facts, p_actor,
          smarter_dog_private.staff_reply_staff_name(p_actor), p_note);
$$;

-- Every thread that reaches the same person: their linked threads, this one, and
-- an unlinked thread on the same number (WhatsApp and SMS are separate threads).
create or replace function smarter_dog_private.staff_reply_threads(p_human uuid, p_conversation uuid)
returns uuid[] language sql stable security definer set search_path = '' as $$
  with base as (
    select c.id, c.human_id, public.whatsapp_phone_key(c.phone_e164) as key
      from public.whatsapp_conversations c
     where c.id = p_conversation or c.human_id = p_human
  ), keys as (
    select key from base where key is not null
    union
    select public.whatsapp_phone_key(h.phone) from public.humans h
     where h.id = p_human and public.whatsapp_phone_key(h.phone) is not null
  )
  select coalesce(array_agg(distinct x.id), '{}'::uuid[]) from (
    select id from base
    union all
    select c.id from public.whatsapp_conversations c
     where (c.human_id is null or p_human is null)
       and public.whatsapp_phone_key(c.phone_e164) in (select key from keys)
  ) x;
$$;

-- Which attempts concern a reply to this customer in this thread. Two customers
-- who share a number are separate: one's attempt reaches the other only in the
-- thread it went through. Somebody with no customer record could be either.
create or replace function smarter_dog_private.staff_reply_concerns(
  a smarter_dog_private.staff_reply_attempts, p_human uuid, p_conversation uuid, p_threads uuid[]
) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(a.human_id = p_human or a.conversation_id = p_conversation
    or ((a.human_id is null or p_human is null) and a.conversation_id = any (p_threads)), false);
$$;

-- What staff have seen, as an opaque value. Counting stored rows, not comparing
-- times, means a message that is stored late still changes it. A staff reply
-- counts from the moment its hold ends, which is when it appears in the chat, so
-- a screen read while it was being sent is out of date. Event IDs only go up, so
-- the 90-day clean-up cannot bring an old value back.
create or replace function smarter_dog_private.staff_reply_activity(p_human uuid, p_threads uuid[])
returns text language sql stable security definer set search_path = '' as $$
  select md5(concat_ws('|',
    (select count(*) from public.whatsapp_messages m
      where m.conversation_id = any (p_threads) and m.direction = 'inbound'),
    (select count(*) from public.app_messages m
       join public.app_conversations c on c.id = m.conversation_id
      where c.human_id = p_human and m.sender = 'customer'),
    (select max(e.id) from smarter_dog_private.staff_reply_attempts a
       join smarter_dog_private.staff_reply_events e on e.attempt_id = a.id
      where (a.human_id = p_human or a.conversation_id = any (p_threads))
        and a.staff_user_id is not null
        and a.closed_as in ('sent', 'risk_accepted')
        and e.kind in ('provider_answer', 'match_confirmed', 'risk_accepted'))));
$$;

create or replace function smarter_dog_private.staff_reply_result(a smarter_dog_private.staff_reply_attempts)
returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object(
    'attempt_id', a.id, 'channel', a.channel, 'open', a.closed_at is null,
    'closed_as', a.closed_as, 'sender', a.sender_state, 'provider', a.provider_state,
    'delivery', a.delivery_state);
$$;

-- The customer, then their phone numbers, then the thread. Holding these, one
-- command at a time acts for a person, or for a number with no customer. "for
-- update" on the thread also waits for the foreign-key lock an arriving message
-- takes before it touches drafts. False when the customer has been deleted.
create or replace function smarter_dog_private.staff_reply_lock_person(p_human uuid, p_conversation uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_human is not null then
    perform 1 from public.humans where id = p_human for no key update;
    if not found then return false; end if;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('staff_reply|' || k.key, 0))
     from (select distinct x.key from (
             select public.whatsapp_phone_key(phone_e164) as key from public.whatsapp_conversations
              where id = p_conversation or human_id = p_human
             union select public.whatsapp_phone_key(phone) from public.humans where id = p_human) x
            where x.key is not null order by 1) k;
  perform 1 from public.whatsapp_conversations where id = p_conversation for update;
  return true;
end;
$$;

-- The same, then the attempt, so this cannot deadlock with a merge, a link, a
-- deletion or an arriving message. A link or merge can move an attempt while this
-- waits. It then lets go and starts again, and it looks before waiting for the
-- attempt, because a deletion may have that and be waiting for the thread.
create or replace function smarter_dog_private.staff_reply_lock(p_attempt uuid)
returns smarter_dog_private.staff_reply_attempts
language plpgsql security definer set search_path = '' as $$
declare
  a smarter_dog_private.staff_reply_attempts%rowtype;
  v_human uuid;
  v_conversation uuid;
begin
  loop
    begin
      select human_id, conversation_id into v_human, v_conversation
        from smarter_dog_private.staff_reply_attempts where id = p_attempt;
      perform smarter_dog_private.staff_reply_lock_person(v_human, v_conversation);
      select * into a from smarter_dog_private.staff_reply_attempts where id = p_attempt;
      if a.human_id is distinct from v_human or a.conversation_id is distinct from v_conversation then
        raise exception 'staff_reply_moved' using errcode = 'SR001';
      end if;
      select * into a from smarter_dog_private.staff_reply_attempts where id = p_attempt for update;
      return a;
    exception when sqlstate 'SR001' then null; -- this also lets go of the locks
    end;
  end loop;
end;
$$;

-- A sender's result and a receipt for the same message take turns, or each could
-- miss what the other has not committed yet. Always taken before any other lock.
create or replace function smarter_dog_private.staff_reply_lock_message(p_channel text, p_provider_id text)
returns void language sql security definer set search_path = '' as $$
  select pg_advisory_xact_lock(hashtextextended('staff_reply_message|' || p_channel || '|' || p_provider_id, 0));
$$;

-- Whether an attempt went, or may have. A refused one can turn out to have gone
-- when its receipt arrives.
create or replace function smarter_dog_private.staff_reply_may_have_gone(o smarter_dog_private.staff_reply_attempts)
returns boolean language sql stable security definer set search_path = '' as $$
  select o.permitted_at is not null and (o.closed_as is distinct from 'not_sent'
    or exists (select 1 from smarter_dog_private.staff_reply_events e
                where e.attempt_id = o.id and e.kind = 'conflict'
                  and e.facts ->> 'receipt_says' in ('accepted', 'delivered')));
$$;

create or replace function smarter_dog_private.staff_reply_draft_went(p_draft uuid, p_except uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from smarter_dog_private.staff_reply_attempts o
    where o.draft_id = p_draft and o.id <> p_except and smarter_dog_private.staff_reply_may_have_gone(o));
$$;

-- A reply that went belongs in the chat. Written here, in the transaction that
-- ends the hold, so there is no moment when it is in neither place. The sender may
-- have written the row already, when it could not report its result.
create or replace function smarter_dog_private.staff_reply_into_chat(a smarter_dog_private.staff_reply_attempts)
returns void language plpgsql security definer set search_path = '' as $$
declare v_status text := case a.delivery_state when 'unknown' then 'sent' else a.delivery_state end;
begin
  -- In-app replies are their own chat row. No thread means it has been deleted.
  if a.channel = 'app' or a.conversation_id is null then return; end if;
  insert into public.whatsapp_messages as m
    (conversation_id, direction, role, meta_message_id, content, raw, status, error_message, sent_at, channel)
  values (a.conversation_id, 'outbound', 'assistant', a.provider_id, a.body,
          -- The marks whatsapp-send and sms-send leave for their readers.
          case a.channel when 'sms' then jsonb_build_object('sid', a.provider_id)
            else jsonb_build_object('messages', jsonb_build_array(jsonb_build_object('id', a.provider_id)), 'sent_kind', 'text')
              || case when a.staff_user_id is null then '{}'::jsonb else '{"sent_by":"staff"}'::jsonb end
          end,
          v_status,
          case when v_status = 'failed' then case a.channel when 'sms' then 'Text not delivered: no reason was given.' else '[]' end end,
          a.permitted_at, a.channel)
  on conflict (direction, meta_message_id) where meta_message_id is not null do update
    set status = excluded.status, error_message = excluded.error_message
    where (m.status = 'sent' and excluded.status <> 'sent')
       or (m.status = 'failed' and excluded.status = 'delivered');

  -- As supersedeDraftsAfterStaffReply does in whatsapp-send: older suggestions no
  -- longer need an answer. STOP acknowledgements and booking proposals are kept.
  if a.channel = 'whatsapp' and a.staff_user_id is not null then
    update public.whatsapp_drafts d
       set state = 'superseded', rejected_reason = 'staff_replied', decided_at = now()
     where d.conversation_id = a.conversation_id and d.state = 'pending' and d.created_at < a.permitted_at
       and (d.tool_calls ->> 'opt_out_acknowledgement') is distinct from 'true'
       and not exists (select 1 from public.whatsapp_booking_actions b
                        where b.draft_id = d.id and b.state = 'pending');
  end if;
end;
$$;

-- A draft is used by the step that gives permission, so only an attempt that had
-- permission can have used it. If that certainly did not go, the draft is offered
-- again, unless the conversation has moved on.
create or replace function smarter_dog_private.staff_reply_return_draft(p_draft uuid)
returns void language sql security definer set search_path = '' as $$
  update public.whatsapp_drafts d
     set state = case when x.why is null then 'pending' else 'superseded' end,
         rejected_reason = x.why, edited_text = null, decided_by = null,
         decided_at = case when x.why is null then null else now() end
    from (select w.id, case
              when c.closed_at is not null then 'conversation_closed'
              when exists (select 1 from public.whatsapp_messages m
                            where m.conversation_id = c.id and m.direction = 'inbound' and m.sent_at > w.created_at)
              then 'newer_inbound' end as why
            from public.whatsapp_drafts w join public.whatsapp_conversations c on c.id = w.conversation_id
           where w.id = p_draft) x
   where d.id = x.id and d.state in ('approved', 'sent_after_edit', 'auto_sent');
$$;

-- Ending a hold always removes its copy of the message words.
create or replace function smarter_dog_private.staff_reply_close(p_attempt uuid, p_as text)
returns void language plpgsql security definer set search_path = '' as $$
declare a smarter_dog_private.staff_reply_attempts%rowtype;
begin
  select * into a from smarter_dog_private.staff_reply_attempts where id = p_attempt and closed_at is null;
  if not found then return; end if;
  if p_as = 'sent' then
    perform smarter_dog_private.staff_reply_into_chat(a);
  elsif p_as = 'not_sent' and a.draft_id is not null and a.permitted_at is not null
        and not smarter_dog_private.staff_reply_draft_went(a.draft_id, a.id) then
    perform smarter_dog_private.staff_reply_return_draft(a.draft_id);
  end if;
  update smarter_dog_private.staff_reply_attempts
     set closed_at = clock_timestamp(), closed_as = p_as, body = null
   where id = p_attempt;
end;
$$;

-- The to-do names nobody, so deleting the customer leaves nothing behind in it.
-- Its ID goes in the history, so it can follow the customer when a number is linked.
create or replace function smarter_dog_private.staff_reply_todo(p_human uuid, p_text text)
returns uuid language sql security definer set search_path = '' as $$
  insert into public.salon_todos (text, done, sort_order, human_id, kind)
  values (p_text, false, coalesce((select max(sort_order) from public.salon_todos), -1) + 1, p_human, 'general')
  returning id;
$$;

-- Evidence after the hold has ended is added to the history. It never rewrites an
-- outcome the owner accepted as unknown, and staff are told once per new fact.
create or replace function smarter_dog_private.staff_reply_late_evidence(
  a smarter_dog_private.staff_reply_attempts, p_says text
) returns void language plpgsql security definer set search_path = '' as $$
declare v_todo uuid;
begin
  if exists (select 1 from smarter_dog_private.staff_reply_events e
              where e.attempt_id = a.id and e.kind = 'late_evidence' and e.facts ->> 'says' = p_says) then
    return;
  end if;
  if a.closed_as in ('risk_accepted', 'not_sent') then
    v_todo := smarter_dog_private.staff_reply_todo(a.human_id,
      'Reply check: new evidence says an earlier reply, closed as '
      || case a.closed_as when 'not_sent' then 'not sent' else 'unknown' end || ', was ' || p_says
      || '. Check the conversation in case they had two messages.');
  end if;
  perform smarter_dog_private.staff_reply_log(a.id, 'late_evidence',
    jsonb_strip_nulls(jsonb_build_object('says', p_says, 'todo', v_todo)));
end;
$$;

-- ── Claim ────────────────────────────────────────────────────
-- Senders only. Returns {state}: disabled, claimed, held, changed,
-- upgrade_required, handled (this request was already used), request_mismatch,
-- not_found, number_mismatch (p_phone, the number the sender will call, is not the
-- thread's, or for a first text the customer's), or thread_required (a WhatsApp or
-- text reply names its thread, so staff can find the hold). Only "claimed" and
-- "disabled" may go on to send.
create or replace function public.claim_staff_reply(
  p_channel text, p_kind text, p_body text, p_request_id uuid default null,
  p_token text default null, p_human_id uuid default null,
  p_conversation_id uuid default null, p_staff_user_id uuid default null,
  p_draft_id uuid default null, p_phone text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_enabled_at timestamptz;
  v_human uuid := p_human_id;
  v_thread public.whatsapp_conversations%rowtype;
  v_linked uuid;
  v_seen_link uuid;
  v_threads uuid[];
  v_attempt smarter_dog_private.staff_reply_attempts%rowtype;
begin
  -- Shared lock: switching off waits for claims that are part-way through.
  select enabled_at into v_enabled_at
    from smarter_dog_private.staff_reply_hold_settings where singleton for share;
  if v_enabled_at is null or v_enabled_at > now() then
    return jsonb_build_object('state', 'disabled');
  end if;
  if p_human_id is null and p_conversation_id is null then
    raise exception 'customer_required' using errcode = '22023';
  end if;
  if p_staff_user_id is not null
     and not exists (select 1 from public.staff_profiles where user_id = p_staff_user_id) then
    raise exception 'not_staff' using errcode = '42501';
  end if;
  if p_kind = 'typed' and p_staff_user_id is null then
    raise exception 'staff_required' using errcode = '22023';
  end if;

  if p_conversation_id is not null then
    select human_id into v_linked from public.whatsapp_conversations where id = p_conversation_id;
    if not found then return jsonb_build_object('state', 'not_found'); end if;
    -- A thread belongs to a number. Customers can share one, and the thread may be
    -- linked to the other of them, or to nobody yet.
    if p_human_id is not null and v_linked is distinct from p_human_id and not exists (
      select 1 from public.humans h join public.whatsapp_conversations c on c.id = p_conversation_id
       where h.id = p_human_id and public.whatsapp_phone_key(h.phone) = public.whatsapp_phone_key(c.phone_e164)) then
      return jsonb_build_object('state', 'not_found');
    end if;
    v_human := coalesce(p_human_id, v_linked);
    v_seen_link := v_linked;
  end if;

  if not smarter_dog_private.staff_reply_lock_person(v_human, p_conversation_id) then
    return jsonb_build_object('state', 'not_found');
  end if;
  if p_conversation_id is not null then
    select * into v_thread from public.whatsapp_conversations where id = p_conversation_id;
    if not found or v_thread.human_id is distinct from v_seen_link then
      -- Linked, unlinked or merged while we waited. Staff reload and try again.
      return jsonb_build_object('state', 'changed');
    end if;
    if p_channel <> 'app' and v_thread.channel <> p_channel then
      return jsonb_build_object('state', 'not_found');
    end if;
  end if;
  if p_phone is not null and (v_human is not null or p_conversation_id is not null)
     and public.whatsapp_phone_key(p_phone) is distinct from public.whatsapp_phone_key(
           case when p_conversation_id is null then (select phone from public.humans where id = v_human)
                else v_thread.phone_e164 end) then
    return jsonb_build_object('state', 'number_mismatch');
  end if;
  v_threads := smarter_dog_private.staff_reply_threads(v_human, p_conversation_id);

  if p_request_id is not null then
    select * into v_attempt from smarter_dog_private.staff_reply_attempts where request_id = p_request_id;
    if found then
      if v_attempt.channel <> p_channel
         or not smarter_dog_private.staff_reply_concerns(v_attempt, v_human, null, v_threads)
         or (v_attempt.body is not null and v_attempt.body <> p_body) then
        return jsonb_build_object('state', 'request_mismatch');
      end if;
      return jsonb_build_object('state', 'handled') || smarter_dog_private.staff_reply_result(v_attempt);
    end if;
  end if;

  select * into v_attempt from smarter_dog_private.staff_reply_attempts a
   where a.closed_at is null
     and smarter_dog_private.staff_reply_concerns(a, v_human, p_conversation_id, v_threads)
   order by a.created_at limit 1;
  if found then
    return jsonb_build_object('state', 'held') || smarter_dog_private.staff_reply_result(v_attempt);
  end if;

  -- An automatic draft has no screen, so it has nothing to be out of date with.
  if p_staff_user_id is not null then
    if (p_request_id is null or p_token is null) and now() >= v_enabled_at + interval '7 days' then
      return jsonb_build_object('state', 'upgrade_required');
    end if;
    if p_token is not null
       and p_token <> smarter_dog_private.staff_reply_activity(v_human, v_threads) then
      return jsonb_build_object('state', 'changed');
    end if;
  end if;
  if p_channel <> 'app' and p_conversation_id is null then
    return jsonb_build_object('state', 'thread_required');
  end if;

  insert into smarter_dog_private.staff_reply_attempts
    (request_id, channel, kind, draft_id, human_id, conversation_id, staff_user_id, staff_name, body)
  values (coalesce(p_request_id, gen_random_uuid()), p_channel, p_kind, p_draft_id, v_human,
          p_conversation_id, p_staff_user_id,
          smarter_dog_private.staff_reply_staff_name(p_staff_user_id), p_body)
  on conflict (request_id) do nothing
  returning * into v_attempt;
  if not found then
    -- The same ID was used for someone else at the same moment.
    return jsonb_build_object('state', 'request_mismatch');
  end if;
  perform smarter_dog_private.staff_reply_log(v_attempt.id, 'claimed', '{}'::jsonb, p_staff_user_id);
  return jsonb_build_object('state', 'claimed', 'attempt_id', v_attempt.id);
end;
$$;

-- ── Permission ───────────────────────────────────────────────
-- Taken once, immediately before the provider call. Staff can press Stop until
-- then; the row lock lets only one of them win. The same step uses an AI draft, so
-- a draft is used exactly when its reply may go. A sender that has been paused for
-- a minute is refused, and nothing has gone, so the attempt closes. So is one
-- whose draft is no longer waiting, and one that, after a link or merge, turns out
-- to be a second reply to the same person: the other may still be going, or may
-- have gone since this one was claimed.
create or replace function public.take_staff_reply_permission(p_attempt_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  a smarter_dog_private.staff_reply_attempts%rowtype;
  v_threads uuid[];
  v_why text;
begin
  a := smarter_dog_private.staff_reply_lock(p_attempt_id);
  if a.id is null or a.closed_at is not null or a.sender_state <> 'claimed' then
    return false;
  end if;
  v_threads := smarter_dog_private.staff_reply_threads(a.human_id, a.conversation_id);
  v_why := case
    when a.created_at < clock_timestamp() - interval '1 minute' then 'sender_too_late'
    -- Two that are both still waiting do not stop each other: the first to ask goes.
    when exists (select 1 from smarter_dog_private.staff_reply_attempts o
                  where o.id <> a.id and (o.closed_at is null or o.closed_at > a.created_at)
                    and smarter_dog_private.staff_reply_concerns(o, a.human_id, a.conversation_id, v_threads)
                    and smarter_dog_private.staff_reply_may_have_gone(o))
      then 'another_hold'
    when a.draft_id is not null and smarter_dog_private.staff_reply_draft_went(a.draft_id, a.id) then 'draft_went'
  end;
  if v_why is null and a.draft_id is not null then
    update public.whatsapp_drafts d
       set state = case when d.proposed_text = a.body then 'approved' else 'sent_after_edit' end,
           edited_text = case when d.proposed_text = a.body then null else a.body end,
           decided_by = a.staff_user_id, decided_at = now()
     where d.id = a.draft_id and d.state = 'pending';
    if not found then v_why := 'draft_taken'; end if;
  end if;
  if v_why is not null then
    update smarter_dog_private.staff_reply_attempts
       set sender_state = 'stopped', finished_at = clock_timestamp() where id = a.id;
    perform smarter_dog_private.staff_reply_log(a.id, 'stopped', jsonb_build_object('why', v_why));
    perform smarter_dog_private.staff_reply_close(a.id, 'not_sent');
    return false;
  end if;
  update smarter_dog_private.staff_reply_attempts
     set sender_state = 'permitted', provider_state = 'unknown', permitted_at = clock_timestamp()
   where id = a.id;
  perform smarter_dog_private.staff_reply_log(a.id, 'permitted');
  return true;
end;
$$;

-- ── Result ───────────────────────────────────────────────────
-- The sender's own report. 'not_attempted' is only for a sender that gave up
-- before taking permission. 'unknown' leaves the hold open. The answer says how the
-- attempt ended, which is not always as reported: a receipt may say otherwise. It
-- also hands over a failure that came too early for the webhook to act on ("early"),
-- because that can be a customer asking for no more texts.
create or replace function public.settle_staff_reply(
  p_attempt_id uuid, p_outcome text, p_provider_id text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  a smarter_dog_private.staff_reply_attempts%rowtype;
  v_early text;
  v_code text;
begin
  if p_outcome not in ('accepted', 'refused', 'unknown', 'not_attempted') then
    raise exception 'bad_outcome' using errcode = '22023';
  end if;
  if p_outcome = 'accepted' and nullif(btrim(p_provider_id), '') is null then
    raise exception 'provider_id_required' using errcode = '22023';
  end if;
  if p_outcome = 'accepted' then
    perform smarter_dog_private.staff_reply_lock_message(
      (select channel from smarter_dog_private.staff_reply_attempts where id = p_attempt_id), p_provider_id);
  end if;
  a := smarter_dog_private.staff_reply_lock(p_attempt_id);
  if a.id is null then return jsonb_build_object('state', 'not_found'); end if;

  if p_outcome = 'not_attempted' then
    if a.sender_state <> 'claimed' or a.closed_at is not null then
      return jsonb_build_object('state', 'ignored') || smarter_dog_private.staff_reply_result(a);
    end if;
    update smarter_dog_private.staff_reply_attempts
       set sender_state = 'stopped', finished_at = clock_timestamp() where id = a.id;
    perform smarter_dog_private.staff_reply_log(a.id, 'stopped', '{"why":"sender_gave_up"}');
    perform smarter_dog_private.staff_reply_close(a.id, 'not_sent');
  else
    -- One report per attempt; a repeat changes nothing.
    if a.sender_state <> 'permitted' then
      return jsonb_build_object('state', 'ignored') || smarter_dog_private.staff_reply_result(a);
    end if;
    update smarter_dog_private.staff_reply_attempts
       set sender_state = 'finished', finished_at = clock_timestamp() where id = a.id;
    perform smarter_dog_private.staff_reply_log(a.id, 'provider_answer', jsonb_build_object('says', p_outcome));

    if a.closed_at is not null then
      if p_outcome <> 'unknown' then
        perform smarter_dog_private.staff_reply_late_evidence(a,
          case p_outcome when 'accepted' then 'accepted by the provider' else 'refused by the provider' end);
      end if;
    elsif (p_outcome = 'refused' and a.provider_state = 'accepted')
       or (p_outcome = 'accepted' and a.provider_id is not null and a.provider_id <> p_provider_id) then
      -- A signed receipt and the sender disagree. People look; nothing closes.
      perform smarter_dog_private.staff_reply_log(a.id, 'conflict', jsonb_build_object('sender_says', p_outcome));
    elsif p_outcome = 'refused' then
      update smarter_dog_private.staff_reply_attempts set provider_state = 'refused' where id = a.id;
      perform smarter_dog_private.staff_reply_close(a.id, 'not_sent');
    elsif p_outcome = 'accepted' then
      select case when bool_or(status = 'delivered') then 'delivered'
                  when bool_or(status = 'failed') then 'failed' end, max(error_code)
        into v_early, v_code from smarter_dog_private.staff_reply_early_receipts
       where channel = a.channel and provider_id = p_provider_id;
      update smarter_dog_private.staff_reply_attempts
         set provider_state = 'accepted', provider_id = p_provider_id,
             delivery_state = case when delivery_state = 'unknown' then coalesce(v_early, 'unknown') else delivery_state end
       where id = a.id;
      delete from smarter_dog_private.staff_reply_early_receipts
       where channel = a.channel and provider_id = p_provider_id;
      perform smarter_dog_private.staff_reply_close(a.id, 'sent');
    end if;
  end if;
  select * into a from smarter_dog_private.staff_reply_attempts where id = p_attempt_id;
  return jsonb_build_object('state', 'recorded') || smarter_dog_private.staff_reply_result(a)
    || case when v_early = 'failed' then jsonb_build_object('early', jsonb_build_object('status', v_early, 'error_code', v_code))
            else '{}'::jsonb end;
end;
$$;

-- ── Receipts ─────────────────────────────────────────────────
-- Webhooks only, after the signature check. Matches our reference or a provider
-- ID we already hold, and nothing else. A match records the facts; a person
-- still confirms it (confirm_staff_reply_match).
create or replace function public.record_staff_reply_receipt(
  p_channel text, p_provider_id text, p_status text, p_reference text default null,
  p_error_code text default null
) returns text language plpgsql security definer set search_path = '' as $$
declare
  v_status text := case when p_status in ('delivered', 'read') then 'delivered'
                        when p_status in ('failed', 'undelivered') then 'failed'
                        when p_status in ('accepted', 'queued', 'sending', 'sent') then 'accepted' end;
  v_id uuid;
  a smarter_dog_private.staff_reply_attempts%rowtype;
begin
  if v_status is null or nullif(btrim(p_provider_id), '') is null
     or p_channel not in ('whatsapp', 'sms') then
    return 'ignored';
  end if;
  perform smarter_dog_private.staff_reply_lock_message(p_channel, p_provider_id);
  -- Text comparison: a reference that is not one of ours must not raise.
  select id into v_id from smarter_dog_private.staff_reply_attempts
   where channel = p_channel and id::text = p_reference;
  if v_id is null and p_reference is null then
    select id into v_id from smarter_dog_private.staff_reply_attempts
     where channel = p_channel and provider_id = p_provider_id limit 1;
  end if;

  if v_id is null then
    if p_reference is null and exists (
      select 1 from smarter_dog_private.staff_reply_attempts
       where channel = p_channel and closed_at is null and provider_state = 'unknown') then
      insert into smarter_dog_private.staff_reply_early_receipts (channel, provider_id, status, error_code)
      values (p_channel, p_provider_id, v_status, left(nullif(btrim(p_error_code), ''), 20)) on conflict do nothing;
      return 'kept';
    end if;
    return 'ignored';
  end if;

  a := smarter_dog_private.staff_reply_lock(v_id);
  if a.id is null then return 'ignored'; end if;
  if a.permitted_at is null or a.provider_state = 'refused'
     or (a.provider_id is not null and a.provider_id <> p_provider_id) then
    if not exists (select 1 from smarter_dog_private.staff_reply_events e
                    where e.attempt_id = a.id and e.kind = 'conflict' and e.facts ->> 'receipt_says' = v_status) then
      perform smarter_dog_private.staff_reply_log(a.id, 'conflict', jsonb_build_object('receipt_says', v_status));
    end if;
    -- The sender was told no, yet it was taken. The hold has ended, so tell people.
    -- One that then failed never reached the customer, so its draft stays usable.
    if a.closed_as = 'not_sent' and a.permitted_at is not null then
      if v_status <> 'failed' then
        update public.whatsapp_drafts set state = 'approved', decided_at = now()
         where id = a.draft_id and state = 'pending';
      end if;
      perform smarter_dog_private.staff_reply_late_evidence(a,
        case v_status when 'failed' then 'accepted by the provider, then not delivered' else 'accepted by the provider' end);
    end if;
    return 'conflict';
  end if;
  if a.closed_as in ('risk_accepted', 'customer_deleted') then
    perform smarter_dog_private.staff_reply_late_evidence(a,
      case v_status when 'accepted' then 'accepted by the provider'
                    when 'delivered' then 'delivered' else 'not delivered' end);
    return 'late';
  end if;
  -- Providers repeat receipts and send them out of order. Delivered wins.
  update smarter_dog_private.staff_reply_attempts
     set provider_state = 'accepted',
         -- Never put an ID back on a deleted customer's record.
         provider_id = case when closed_at is null then p_provider_id else provider_id end,
         delivery_state = case when v_status = 'delivered' or delivery_state = 'delivered' then 'delivered'
                               when v_status = 'failed' then 'failed' else delivery_state end
   where id = a.id;
  -- The webhooks never move a chat row on from failed. Delivered is proof.
  if v_status = 'delivered' and a.closed_as = 'sent' then
    update public.whatsapp_messages
       set status = 'delivered', error_message = null, delivered_at = coalesce(delivered_at, now())
     where direction = 'outbound' and meta_message_id = a.provider_id and status = 'failed';
  end if;
  if not exists (select 1 from smarter_dog_private.staff_reply_events e
                  where e.attempt_id = a.id and e.kind = 'receipt' and e.facts ->> 'says' = v_status) then
    perform smarter_dog_private.staff_reply_log(a.id, 'receipt', jsonb_build_object('says', v_status));
  end if;
  return 'matched';
end;
$$;

-- ── Staff commands ───────────────────────────────────────────
create or replace function smarter_dog_private.staff_reply_require_staff()
returns uuid language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.is_staff() then
    raise exception 'not_staff' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

create or replace function public.get_staff_reply_token(
  p_human_id uuid default null, p_conversation_id uuid default null
) returns text language plpgsql stable security definer set search_path = '' as $$
declare v_human uuid := p_human_id;
begin
  perform smarter_dog_private.staff_reply_require_staff();
  if p_human_id is null and p_conversation_id is null then
    raise exception 'customer_required' using errcode = '22023';
  end if;
  if p_conversation_id is not null then
    select coalesce(p_human_id, human_id) into v_human from public.whatsapp_conversations where id = p_conversation_id;
  end if;
  return smarter_dog_private.staff_reply_activity(v_human,
    smarter_dog_private.staff_reply_threads(v_human, p_conversation_id));
end;
$$;

-- Stop a send that has not had permission. An ID that was never used is used up
-- here, so a request still on its way is refused when it arrives.
create or replace function public.stop_staff_reply(
  p_request_id uuid, p_channel text, p_human_id uuid default null, p_conversation_id uuid default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := smarter_dog_private.staff_reply_require_staff();
  v_id uuid;
  v_new boolean := false;
  a smarter_dog_private.staff_reply_attempts%rowtype;
begin
  if p_request_id is null then raise exception 'request_required' using errcode = '22023'; end if;
  -- While holds are off a request on its way would still be sent, so never say
  -- it was stopped.
  if not exists (select 1 from smarter_dog_private.staff_reply_hold_settings where enabled_at <= now()) then
    return jsonb_build_object('state', 'disabled');
  end if;
  loop
    select id into v_id from smarter_dog_private.staff_reply_attempts where request_id = p_request_id;
    exit when found;
    begin
      -- As a claim does, before the ID. A claim on its way may have the thread and
      -- be about to use this ID.
      perform smarter_dog_private.staff_reply_lock_person(p_human_id, p_conversation_id);
      insert into smarter_dog_private.staff_reply_attempts
        (request_id, channel, kind, human_id, conversation_id, staff_user_id, staff_name,
         sender_state, finished_at, closed_at, closed_as)
      values (p_request_id, p_channel, 'typed', p_human_id, p_conversation_id, v_uid,
              smarter_dog_private.staff_reply_staff_name(v_uid),
              'stopped', clock_timestamp(), clock_timestamp(), 'not_sent')
      on conflict (request_id) do nothing returning id into v_id;
      if not found then raise exception 'staff_reply_claimed' using errcode = 'SR001'; end if;
      v_new := true;
      exit;
    exception when sqlstate 'SR001' then null; -- claimed meanwhile: let go and stop that
    end;
  end loop;
  if not v_new then
    a := smarter_dog_private.staff_reply_lock(v_id);
    if a.sender_state <> 'claimed' or a.closed_at is not null then
      return jsonb_build_object('state', case when a.closed_as = 'not_sent' then 'stopped' else 'too_late' end)
        || smarter_dog_private.staff_reply_result(a);
    end if;
    update smarter_dog_private.staff_reply_attempts
       set sender_state = 'stopped', finished_at = clock_timestamp() where id = a.id;
    perform smarter_dog_private.staff_reply_close(a.id, 'not_sent');
  end if;
  perform smarter_dog_private.staff_reply_log(v_id, 'stopped', '{"why":"staff"}', v_uid);
  select * into a from smarter_dog_private.staff_reply_attempts where id = v_id;
  return jsonb_build_object('state', 'stopped') || smarter_dog_private.staff_reply_result(a);
end;
$$;

-- Closes a hold on a match the server already made. There is no way to supply an
-- ID or a reason as proof.
create or replace function public.confirm_staff_reply_match(p_attempt_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := smarter_dog_private.staff_reply_require_staff();
  a smarter_dog_private.staff_reply_attempts%rowtype;
begin
  a := smarter_dog_private.staff_reply_lock(p_attempt_id);
  if a.id is null then return jsonb_build_object('state', 'not_found'); end if;
  if a.closed_at is not null then
    return jsonb_build_object('state', 'already_closed') || smarter_dog_private.staff_reply_result(a);
  end if;
  if a.provider_state <> 'accepted' then
    return jsonb_build_object('state', 'no_match') || smarter_dog_private.staff_reply_result(a);
  end if;
  perform smarter_dog_private.staff_reply_log(a.id, 'match_confirmed', '{}'::jsonb, v_uid);
  perform smarter_dog_private.staff_reply_close(a.id, 'sent');
  select * into a from smarter_dog_private.staff_reply_attempts where id = a.id;
  return jsonb_build_object('state', 'closed') || smarter_dog_private.staff_reply_result(a);
end;
$$;

create or replace function public.add_staff_reply_note(
  p_attempt_id uuid, p_note text, p_ask_owner boolean default false
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := smarter_dog_private.staff_reply_require_staff();
  v_todo uuid;
  a smarter_dog_private.staff_reply_attempts%rowtype;
begin
  if char_length(btrim(coalesce(p_note, ''))) not between 1 and 500 then
    raise exception 'note_length' using errcode = '22023';
  end if;
  a := smarter_dog_private.staff_reply_lock(p_attempt_id);
  if a.id is null then return jsonb_build_object('state', 'not_found'); end if;
  if a.closed_at is not null then return jsonb_build_object('state', 'already_closed'); end if;
  -- One to-do per attempt, for as long as that to-do exists.
  if p_ask_owner and not exists (select 1 from smarter_dog_private.staff_reply_events e
                                   join public.salon_todos t on t.id::text = e.facts ->> 'todo'
                                  where e.attempt_id = a.id and e.kind = 'owner_review') then
    v_todo := smarter_dog_private.staff_reply_todo(a.human_id,
      'Reply check: staff need the owner to look at a reply that may or may not have been sent.');
  end if;
  perform smarter_dog_private.staff_reply_log(a.id,
    case when p_ask_owner then 'owner_review' else 'note' end,
    jsonb_strip_nulls(jsonb_build_object('todo', v_todo)), v_uid, btrim(p_note));
  return jsonb_build_object('state', 'noted');
end;
$$;

-- The only way to end a hold whose outcome nobody can establish. The owner is
-- read from the sign-in. The outcome stays unknown for good.
create or replace function public.accept_staff_reply_risk(p_attempt_id uuid, p_reason text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a smarter_dog_private.staff_reply_attempts%rowtype;
begin
  if auth.uid() is null or not smarter_dog_private.is_owner() then
    raise exception 'owner_only' using errcode = '42501';
  end if;
  if char_length(btrim(coalesce(p_reason, ''))) not between 1 and 500 then
    raise exception 'reason_length' using errcode = '22023';
  end if;
  a := smarter_dog_private.staff_reply_lock(p_attempt_id);
  if a.id is null then return jsonb_build_object('state', 'not_found'); end if;
  if a.closed_at is not null then
    return jsonb_build_object('state', 'already_closed') || smarter_dog_private.staff_reply_result(a);
  end if;
  if a.sender_state = 'claimed' then
    return jsonb_build_object('state', 'can_stop');
  end if;
  if a.provider_state = 'accepted' then
    return jsonb_build_object('state', 'match_available');
  end if;
  if a.permitted_at > clock_timestamp() - interval '10 minutes' then
    return jsonb_build_object('state', 'too_soon', 'from', a.permitted_at + interval '10 minutes');
  end if;
  perform smarter_dog_private.staff_reply_log(a.id, 'risk_accepted', jsonb_build_object(
    'checked_receipts', 'none matched', 'sender', a.sender_state,
    'minutes_waited', floor(extract(epoch from clock_timestamp() - a.permitted_at) / 60)),
    auth.uid(), btrim(p_reason));
  perform smarter_dog_private.staff_reply_close(a.id, 'risk_accepted');
  select * into a from smarter_dog_private.staff_reply_attempts where id = a.id;
  return jsonb_build_object('state', 'closed') || smarter_dog_private.staff_reply_result(a);
end;
$$;

-- Open holds with their history. No argument lists every customer's.
create or replace function public.list_staff_reply_holds(
  p_human_id uuid default null, p_conversation_id uuid default null
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_human uuid := p_human_id;
  v_threads uuid[];
begin
  perform smarter_dog_private.staff_reply_require_staff();
  if p_conversation_id is not null then
    select human_id into v_human from public.whatsapp_conversations where id = p_conversation_id;
  end if;
  v_threads := smarter_dog_private.staff_reply_threads(v_human, p_conversation_id);
  return coalesce((
    select jsonb_agg(smarter_dog_private.staff_reply_result(a) || jsonb_build_object(
        'request_id', a.request_id, 'kind', a.kind, 'human_id', a.human_id,
        'conversation_id', a.conversation_id, 'body', a.body, 'staff_name', a.staff_name,
        'customer_name', coalesce(
          (select nullif(btrim(concat_ws(' ', h.name, h.surname)), '') from public.humans h where h.id = a.human_id),
          (select c.phone_e164 from public.whatsapp_conversations c where c.id = a.conversation_id)),
        'created_at', a.created_at, 'permitted_at', a.permitted_at, 'finished_at', a.finished_at,
        'can_stop', a.sender_state = 'claimed', 'can_confirm', a.provider_state = 'accepted',
        'owner_exit_from', case when a.provider_state = 'unknown' then a.permitted_at + interval '10 minutes' end,
        'history', (select jsonb_agg(jsonb_build_object('at', e.at, 'kind', e.kind,
                      'by', e.actor_name, 'note', e.note, 'facts', e.facts) order by e.id)
                      from smarter_dog_private.staff_reply_events e where e.attempt_id = a.id))
      order by a.created_at)
      from smarter_dog_private.staff_reply_attempts a
     where a.closed_at is null
       and ((p_human_id is null and p_conversation_id is null)
            or smarter_dog_private.staff_reply_concerns(a, v_human, p_conversation_id, v_threads))
  ), '[]'::jsonb);
end;
$$;

-- ── In-app sends ─────────────────────────────────────────────
-- The two inserts from send_app_message (20261122170000), unchanged, so that
-- both commands below store a message the same way.
create or replace function smarter_dog_private.store_app_message(
  v_human_id uuid, v_sender text, v_uid uuid, v_body text
) returns public.app_messages
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_now timestamptz := now();
  v_conversation_id uuid;
  v_message public.app_messages%rowtype;
begin
  insert into public.app_conversations as c (
    human_id,
    last_message_at,
    last_message_text,
    last_message_sender,
    staff_unread_count,
    customer_unread_count
  )
  values (
    v_human_id,
    v_now,
    v_body,
    v_sender,
    case when v_sender = 'customer' then 1 else 0 end,
    case when v_sender = 'staff' then 1 else 0 end
  )
  on conflict on constraint app_conversations_human_id_key do update
  set
    last_message_at = excluded.last_message_at,
    last_message_text = excluded.last_message_text,
    last_message_sender = excluded.last_message_sender,
    staff_unread_count = c.staff_unread_count
      + case when excluded.last_message_sender = 'customer' then 1 else 0 end,
    customer_unread_count = c.customer_unread_count
      + case when excluded.last_message_sender = 'staff' then 1 else 0 end
  returning c.id into v_conversation_id;

  insert into public.app_messages (
    conversation_id,
    sender,
    staff_user_id,
    body,
    created_at,
    staff_read_at,
    customer_read_at
  )
  values (
    v_conversation_id,
    v_sender,
    case when v_sender = 'staff' then v_uid end,
    v_body,
    v_now,
    case when v_sender = 'staff' then v_now end,
    case when v_sender = 'customer' then v_now end
  )
  returning * into v_message;

  return v_message;
end;
$$;

create or replace function smarter_dog_private.staff_reply_stored(p_attempt uuid, p_message uuid)
returns void language sql security definer set search_path = '' as $$
  update smarter_dog_private.staff_reply_attempts
     set sender_state = 'finished', provider_state = 'stored', provider_id = p_message::text,
         permitted_at = clock_timestamp(), finished_at = clock_timestamp()
   where id = p_attempt;
  select smarter_dog_private.staff_reply_log(p_attempt, 'provider_answer', '{"says":"stored"}');
  select smarter_dog_private.staff_reply_close(p_attempt, 'sent');
$$;

-- Older staff clients send no request ID or token. They obey holds from
-- switch-on and are refused after seven days. Customers are never held.
create or replace function public.send_app_message(
  p_body text,
  p_human_id uuid default null
)
returns table (
  out_id uuid,
  out_conversation_id uuid,
  out_human_id uuid,
  out_sender text,
  out_body text,
  out_created_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_uid uuid := (select auth.uid());
  v_staff boolean := public.is_staff();
  v_human_id uuid;
  v_body text := btrim(coalesce(p_body, ''));
  v_sender text;
  v_claim jsonb;
  v_message public.app_messages%rowtype;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if v_body = '' then
    raise exception 'empty_message' using errcode = '22023';
  end if;
  if char_length(v_body) > 2000 then
    raise exception 'message_too_long' using errcode = '22023';
  end if;

  if v_staff then
    if p_human_id is null then
      raise exception 'human_required' using errcode = '22023';
    end if;
    select h.id into v_human_id
    from public.humans h
    where h.id = p_human_id;
    if v_human_id is null then
      raise exception 'human_not_found' using errcode = '42704';
    end if;
    v_sender := 'staff';
  else
    select h.id into v_human_id
    from public.humans h
    where h.customer_user_id = v_uid
      and h.archived_at is null
    limit 1;
    if v_human_id is null then
      if exists (
        select 1 from public.humans h
        where h.customer_user_id = v_uid and h.archived_at is not null
      ) then
        raise exception 'account_archived' using errcode = '22023';
      end if;
      raise exception 'no_linked_human' using errcode = '28000';
    end if;
    v_sender := 'customer';
  end if;

  if v_staff then
    v_claim := public.claim_staff_reply('app', 'typed', v_body, null, null, v_human_id, null, v_uid, null);
    if v_claim ->> 'state' not in ('claimed', 'disabled') then
      raise exception 'staff_reply_%', v_claim ->> 'state'
        using errcode = 'P0001', detail = 'staff_reply_' || (v_claim ->> 'state');
    end if;
  end if;

  v_message := smarter_dog_private.store_app_message(v_human_id, v_sender, v_uid, v_body);
  if v_claim ->> 'state' = 'claimed' then
    perform smarter_dog_private.staff_reply_stored((v_claim ->> 'attempt_id')::uuid, v_message.id);
  end if;

  return query
  select
    v_message.id,
    v_message.conversation_id,
    v_human_id,
    v_message.sender,
    v_message.body,
    v_message.created_at;
end;
$$;

-- The message and its request ID are stored together, so a repeat never stores
-- a second copy, and an ID used up by stop_staff_reply is refused.
create or replace function public.send_staff_app_reply(
  p_request_id uuid, p_token text, p_human_id uuid, p_body text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := smarter_dog_private.staff_reply_require_staff();
  v_body text := btrim(coalesce(p_body, ''));
  v_claim jsonb;
  v_message public.app_messages%rowtype;
begin
  if p_request_id is null or p_token is null or p_human_id is null then
    raise exception 'request_token_and_human_required' using errcode = '22023';
  end if;
  if char_length(v_body) not between 1 and 2000 then
    raise exception 'message_length' using errcode = '22023';
  end if;
  v_claim := public.claim_staff_reply('app', 'typed', v_body, p_request_id, p_token, p_human_id, null, v_uid, null);
  if v_claim ->> 'state' not in ('claimed', 'disabled') then return v_claim; end if;
  if not exists (select 1 from public.humans where id = p_human_id) then
    return jsonb_build_object('state', 'not_found');
  end if;
  v_message := smarter_dog_private.store_app_message(p_human_id, 'staff', v_uid, v_body);
  if v_claim ->> 'state' = 'claimed' then
    perform smarter_dog_private.staff_reply_stored((v_claim ->> 'attempt_id')::uuid, v_message.id);
  end if;
  return jsonb_build_object('state', 'stored', 'message_id', v_message.id,
    'conversation_id', v_message.conversation_id, 'created_at', v_message.created_at);
end;
$$;

-- ── The chat row ─────────────────────────────────────────────
-- A provider's message and its chat row have one ID. Somebody writing that row
-- takes the thread first, as the commands above do. Without this, the insert holds
-- the ID while its foreign key waits for the thread, and staff confirming the same
-- message hold the thread while waiting for the ID. The insert updates the thread
-- a moment later anyway, so this only takes the same lock sooner.
create or replace function smarter_dog_private.whatsapp_message_thread_first()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.whatsapp_conversations where id = new.conversation_id for no key update;
  return new;
end;
$$;
drop trigger if exists whatsapp_message_thread_first on public.whatsapp_messages;
create trigger whatsapp_message_thread_first before insert on public.whatsapp_messages
  for each row when (new.direction = 'outbound' and new.meta_message_id is not null)
  execute function smarter_dog_private.whatsapp_message_thread_first();

-- ── Linking, merging and deleting ────────────────────────────
-- A hold on an unlinked number becomes the customer's once the number is linked.
create or replace function smarter_dog_private.staff_reply_follow_link()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.salon_todos t set human_id = new.human_id
    from smarter_dog_private.staff_reply_attempts a
    join smarter_dog_private.staff_reply_events e on e.attempt_id = a.id
   where a.conversation_id = new.id and a.human_id is null
     and t.human_id is null and t.id::text = e.facts ->> 'todo';
  update smarter_dog_private.staff_reply_attempts
     set human_id = new.human_id
   where conversation_id = new.id and human_id is null and closed_as is distinct from 'customer_deleted';
  return null;
end;
$$;
drop trigger if exists staff_reply_follow_link on public.whatsapp_conversations;
create trigger staff_reply_follow_link
  after update of human_id on public.whatsapp_conversations
  for each row when (new.human_id is not null and old.human_id is distinct from new.human_id)
  execute function smarter_dog_private.staff_reply_follow_link();

-- Deleting a customer ends their holds with the outcome left unknown, and
-- removes every detail at once. What is left names nobody. An unlinked thread
-- is that person's only record, so deleting it does the same.
create or replace function smarter_dog_private.staff_reply_forget_customer()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_ids uuid[];
begin
  if tg_table_name = 'humans' then
    select array_agg(id) into v_ids from smarter_dog_private.staff_reply_attempts where human_id = old.id;
  else
    select array_agg(id) into v_ids from smarter_dog_private.staff_reply_attempts
     where conversation_id = old.id and human_id is null;
  end if;
  if v_ids is null then return old; end if;

  delete from public.salon_todos t using smarter_dog_private.staff_reply_events e
   where e.attempt_id = any (v_ids) and t.id::text = e.facts ->> 'todo';

  insert into smarter_dog_private.staff_reply_events (attempt_id, kind)
  select id, 'customer_deleted' from smarter_dog_private.staff_reply_attempts
   where id = any (v_ids) and closed_at is null;
  update smarter_dog_private.staff_reply_attempts
     set human_id = null, conversation_id = null, draft_id = null, provider_id = null, body = null,
         closed_as = coalesce(closed_as, 'customer_deleted'),
         closed_at = coalesce(closed_at, clock_timestamp())
   where id = any (v_ids);
  update smarter_dog_private.staff_reply_events set note = null
   where attempt_id = any (v_ids) and note is not null;
  return old;
end;
$$;
drop trigger if exists staff_reply_forget_customer on public.humans;
create trigger staff_reply_forget_customer before delete on public.humans
  for each row execute function smarter_dog_private.staff_reply_forget_customer();
drop trigger if exists staff_reply_forget_thread on public.whatsapp_conversations;
create trigger staff_reply_forget_thread before delete on public.whatsapp_conversations
  for each row execute function smarter_dog_private.staff_reply_forget_customer();

-- merge_humans as in 20261210020000, plus the two marked statements that move
-- holds and their to-dos to the kept customer before the other record is deleted.
create or replace function public.merge_humans(p_winner uuid, p_loser uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  l public.humans%rowtype;
  v_booking record;
  v_key text;
  v_new_visit_id uuid;
  v_loser_conv_id uuid;
  v_winner_conv_id uuid;
  v_last_msg record;
begin
  if not public.is_staff() then
    raise exception 'merge_humans: staff only';
  end if;
  if p_winner is null or p_loser is null then
    raise exception 'merge_humans: winner and loser are required';
  end if;
  if p_winner = p_loser then
    raise exception 'merge_humans: winner and loser must differ';
  end if;

  begin
  begin
    -- Lock both people first, in UUID order. Customer dog creation/editing and
    -- signup approval take the same owner-row lock before touching dogs.
    perform h.id
    from public.humans h
    where h.id = any(array[p_winner, p_loser])
    order by h.id
    for update nowait;

    select * into l
    from public.humans
    where id = p_loser;
    if not found then
      raise exception 'merge_humans: loser % not found', p_loser;
    end if;
    if not exists (select 1 from public.humans where id = p_winner) then
      raise exception 'merge_humans: winner % not found', p_winner;
    end if;

    -- Fail closed if the loser owns any v1 policy visits (which carry
    -- immutable lineage/ledger edges and require manual review).
    if exists (
      select 1
      from public.booking_visits v
      where v.human_id = p_loser
        and v.runtime_generation <> 'legacy_compat'
    ) then
      raise exception 'merge_humans: loser % has v1 policy visits requiring manual review', p_loser
        using errcode = 'P0001';
    end if;

    if smarter_dog_private.merge_has_blocking_visit_children(p_loser) then
      raise exception 'merge_humans: loser has visit-linked records requiring manual review'
        using errcode = 'P0001', detail = 'merge_visit_linked_records';
    end if;

    -- Lock every booking that either belongs to a loser-owned dog or directly
    -- names the loser as collector, then lock loser-owned dogs in UUID order.
    perform b.id
    from public.bookings b
    left join public.dogs d on d.id = b.dog_id
    where b.pickup_by_id = p_loser
       or d.human_id = p_loser
    order by b.id
    for update of b nowait;

    perform d.id
    from public.dogs d
    where d.human_id = p_loser
    order by d.id
    for update of d nowait;

    -- Lock every existing winner legacy visit NOWAIT before rehoming. This
    -- closes the winner-side visit lock gap in the mutation phase.
    perform v.id
    from public.booking_visits v
    where v.human_id = p_winner
      and v.runtime_generation = 'legacy_compat'
    order by v.id
    for update of v nowait;

    -- Pre-acquire every candidate transaction advisory key NOWAIT. If the
    -- find-or-create helper later reaches the same key, this transaction owns
    -- the reentrant lock and cannot wait behind a competing merge.
    for v_booking in
      select b.id, b.dog_id, b.booking_date, b.group_id
      from public.bookings b
      join public.booking_visits v on v.id = b.visit_id
      where v.human_id = p_loser
        and v.runtime_generation = 'legacy_compat'
      order by b.id
    loop
      v_key := case
        when v_booking.group_id is not null then 'group:' || v_booking.group_id::text
        else 'row:' || v_booking.id::text
      end;
      if v_booking.group_id is not null and exists (
        select 1
        from public.booking_visits vw
        join public.bookings bw on bw.visit_id = vw.id
        where vw.human_id = p_winner
          and vw.booking_date = v_booking.booking_date
          and vw.legacy_compat_key = v_key
          and vw.runtime_generation = 'legacy_compat'
          and bw.dog_id = v_booking.dog_id
          and bw.id <> v_booking.id
      ) then
        v_key := 'row:' || v_booking.id::text;
      end if;
      if not pg_try_advisory_xact_lock(
        hashtextextended(
          'sd_legacy_visit|' || p_winner::text || '|' ||
          v_booking.booking_date::text || '|' || v_key,
          0
        )
      ) then
        raise exception 'merge_humans: source records are currently being changed; retry the merge'
          using errcode = 'P0001', detail = 'merge_lock_conflict';
      end if;
    end loop;
  exception
    when lock_not_available or deadlock_detected then
      raise exception 'merge_humans: source records are currently being changed; retry the merge'
        using errcode = 'P0001', detail = 'merge_lock_conflict';
  end;

  -- Reassign references from loser -> winner before deleting the loser. The
  -- booking and dog mutations follow the same order as the locks above.
  update public.bookings
  set pickup_by_id = p_winner
  where pickup_by_id = p_loser;

  update public.dogs
  set human_id = p_winner
  where human_id = p_loser;

  -- Re-home bookings attached to legacy_compat visits owned by p_loser onto
  -- winner-owned legacy visits, then clean up now-empty loser visits/lineages
  -- so deleting p_loser never trips ON DELETE NO ACTION foreign keys.
  for v_booking in
    select b.id, b.dog_id, b.booking_date, b.group_id
    from public.bookings b
    join public.booking_visits v on v.id = b.visit_id
    where v.human_id = p_loser
      and v.runtime_generation = 'legacy_compat'
    order by b.id
  loop
    v_key := case
      when v_booking.group_id is not null then 'group:' || v_booking.group_id::text
      else 'row:' || v_booking.id::text
    end;
    if v_booking.group_id is not null and exists (
      select 1
      from public.booking_visits vw
      join public.bookings bw on bw.visit_id = vw.id
      where vw.human_id = p_winner
        and vw.booking_date = v_booking.booking_date
        and vw.legacy_compat_key = v_key
        and vw.runtime_generation = 'legacy_compat'
        and bw.dog_id = v_booking.dog_id
        and bw.id <> v_booking.id
    ) then
      v_key := 'row:' || v_booking.id::text;
    end if;

    v_new_visit_id := public.find_or_create_legacy_visit(
      p_winner,
      v_booking.booking_date,
      v_key
    );

    update public.bookings
    set visit_id = v_new_visit_id
    where id = v_booking.id;
  end loop;

  delete from public.booking_visits v
  where v.human_id = p_loser
    and v.runtime_generation = 'legacy_compat'
    and not exists (
      select 1 from public.bookings b where b.visit_id = v.id
    );

  delete from public.booking_lineages bl
  where bl.human_id = p_loser
    and not exists (
      select 1 from public.booking_visits bv where bv.lineage_id = bl.id
    );

  -- Preserve customer_booking_rule_overrides without violating the
  -- single-active-override unique index on p_winner.
  if exists (
    select 1
    from public.customer_booking_rule_overrides o
    where o.human_id = p_winner
      and o.effective_to is null
  ) then
    update public.customer_booking_rule_overrides
    set effective_to = greatest(effective_from + interval '1 millisecond', now())
    where human_id = p_loser
      and effective_to is null;
  end if;

  update public.customer_booking_rule_overrides
  set human_id = p_winner
  where human_id = p_loser;

  update public.waitlist_entries
  set human_id = p_winner
  where human_id = p_loser;

  update public.whatsapp_conversations
  set human_id = p_winner
  where human_id = p_loser;

  -- Preserve in-app chat history instead of losing it via ON DELETE CASCADE.
  select id into v_loser_conv_id
  from public.app_conversations
  where human_id = p_loser
  for update;

  if v_loser_conv_id is not null then
    select id into v_winner_conv_id
    from public.app_conversations
    where human_id = p_winner
    for update;

    if v_winner_conv_id is null then
      update public.app_conversations
      set human_id = p_winner
      where id = v_loser_conv_id;
    else
      update public.app_messages
      set conversation_id = v_winner_conv_id
      where conversation_id = v_loser_conv_id;

      delete from public.app_conversations
      where id = v_loser_conv_id;

      select m.created_at, m.body, m.sender
      into v_last_msg
      from public.app_messages m
      where m.conversation_id = v_winner_conv_id
      order by m.created_at desc, m.id desc
      limit 1;

      update public.app_conversations c
      set last_message_at = v_last_msg.created_at,
          last_message_text = v_last_msg.body,
          last_message_sender = v_last_msg.sender,
          staff_unread_count = (
            select count(*)::integer
            from public.app_messages m
            where m.conversation_id = v_winner_conv_id
              and m.sender = 'customer'
              and m.staff_read_at is null
          ),
          customer_unread_count = (
            select count(*)::integer
            from public.app_messages m
            where m.conversation_id = v_winner_conv_id
              and m.sender = 'staff'
              and m.customer_read_at is null
          )
      where c.id = v_winner_conv_id;
    end if;
  end if;

  update public.notification_log
  set human_id = p_winner
  where human_id = p_loser;

  update public.human_trusted_contacts t
  set human_id = p_winner
  where t.human_id = p_loser
    and t.trusted_id <> p_winner
    and not exists (
      select 1
      from public.human_trusted_contacts e
      where e.human_id = p_winner
        and e.trusted_id = t.trusted_id
    );

  update public.human_trusted_contacts t
  set trusted_id = p_winner
  where t.trusted_id = p_loser
    and t.human_id <> p_winner
    and not exists (
      select 1
      from public.human_trusted_contacts e
      where e.human_id = t.human_id
        and e.trusted_id = p_winner
    );

  -- Keep customer cancellation history and customer-added contacts on the surviving file.
  update smarter_dog_private.late_cancellation_history
  set human_id = p_winner
  where human_id = p_loser;

  update public.customer_trusted_contacts
  set owner_human_id = p_winner
  where owner_human_id = p_loser;

  -- Staff reply holds (#1694), and their to-dos, follow the kept customer.
  update public.salon_todos t
  set human_id = p_winner
  from smarter_dog_private.staff_reply_attempts a
  join smarter_dog_private.staff_reply_events e on e.attempt_id = a.id
  where a.human_id = p_loser and t.human_id = p_loser and t.id::text = e.facts ->> 'todo';
  update smarter_dog_private.staff_reply_attempts
  set human_id = p_winner
  where human_id = p_loser;

  delete from public.humans where id = p_loser;

  update public.humans w
  set phone = coalesce(nullif(w.phone, ''), l.phone),
      email = coalesce(nullif(w.email, ''), l.email),
      address = case
        when coalesce(w.address, '') = '' then l.address else w.address
      end,
      fb = case when coalesce(w.fb, '') = '' then l.fb else w.fb end,
      insta = case when coalesce(w.insta, '') = '' then l.insta else w.insta end,
      tiktok = case when coalesce(w.tiktok, '') = '' then l.tiktok else w.tiktok end,
      history_flag = case
        when coalesce(w.history_flag, '') = '' then l.history_flag
        else w.history_flag
      end,
      notes = case
        when coalesce(l.notes, '') = '' then w.notes
        when coalesce(w.notes, '') = '' then l.notes
        else w.notes || E'\n\n' || l.notes
      end,
      deposit_required = w.deposit_required or l.deposit_required,
      deposit_required_reason = case
        when w.deposit_required then w.deposit_required_reason
        when l.deposit_required then l.deposit_required_reason
        else coalesce(w.deposit_required_reason, l.deposit_required_reason)
      end,
      deposit_required_set_at = case
        when w.deposit_required then w.deposit_required_set_at
        when l.deposit_required then l.deposit_required_set_at
        else coalesce(w.deposit_required_set_at, l.deposit_required_set_at)
      end,
      sms = w.sms or l.sms,
      whatsapp = w.whatsapp or l.whatsapp,
      sms_opted_out = w.sms_opted_out or l.sms_opted_out,
      sms_opted_out_at = case
        when w.sms_opted_out and (
          w.sms_opted_out_at is not null
          or nullif(trim(w.sms_opted_out_reason), '') is not null
        ) then w.sms_opted_out_at
        when l.sms_opted_out then l.sms_opted_out_at
        when w.sms_opted_out then w.sms_opted_out_at
        when w.sms_opted_out_at is not null
          or nullif(trim(w.sms_opted_out_reason), '') is not null
          then w.sms_opted_out_at
        else l.sms_opted_out_at
      end,
      sms_opted_out_reason = case
        when w.sms_opted_out and (
          w.sms_opted_out_at is not null
          or nullif(trim(w.sms_opted_out_reason), '') is not null
        ) then w.sms_opted_out_reason
        when l.sms_opted_out then l.sms_opted_out_reason
        when w.sms_opted_out then w.sms_opted_out_reason
        when w.sms_opted_out_at is not null
          or nullif(trim(w.sms_opted_out_reason), '') is not null
          then w.sms_opted_out_reason
        else l.sms_opted_out_reason
      end,
      whatsapp_opted_out = w.whatsapp_opted_out or l.whatsapp_opted_out,
      whatsapp_opted_out_at = case
        when (w.whatsapp_opted_out is true and w.whatsapp_opted_out_reason = 'asked_on_whatsapp')
          or (l.whatsapp_opted_out is true and l.whatsapp_opted_out_reason = 'asked_on_whatsapp')
          then coalesce(
            least(
              case when w.whatsapp_opted_out is true and w.whatsapp_opted_out_reason = 'asked_on_whatsapp' then w.whatsapp_opted_out_at end,
              case when l.whatsapp_opted_out is true and l.whatsapp_opted_out_reason = 'asked_on_whatsapp' then l.whatsapp_opted_out_at end),
            w.whatsapp_opted_out_at, l.whatsapp_opted_out_at, now())
        when w.whatsapp_opted_out and (
          w.whatsapp_opted_out_at is not null
          or nullif(trim(w.whatsapp_opted_out_reason), '') is not null
        ) then w.whatsapp_opted_out_at
        when l.whatsapp_opted_out then l.whatsapp_opted_out_at
        when w.whatsapp_opted_out then w.whatsapp_opted_out_at
        when w.whatsapp_opted_out_at is not null
          or nullif(trim(w.whatsapp_opted_out_reason), '') is not null
          then w.whatsapp_opted_out_at
        else l.whatsapp_opted_out_at
      end,
      whatsapp_opted_out_reason = case
        when (w.whatsapp_opted_out is true and w.whatsapp_opted_out_reason = 'asked_on_whatsapp')
          or (l.whatsapp_opted_out is true and l.whatsapp_opted_out_reason = 'asked_on_whatsapp')
          then 'asked_on_whatsapp'
        when w.whatsapp_opted_out and (
          w.whatsapp_opted_out_at is not null
          or nullif(trim(w.whatsapp_opted_out_reason), '') is not null
        ) then w.whatsapp_opted_out_reason
        when l.whatsapp_opted_out then l.whatsapp_opted_out_reason
        when w.whatsapp_opted_out then w.whatsapp_opted_out_reason
        when w.whatsapp_opted_out_at is not null
          or nullif(trim(w.whatsapp_opted_out_reason), '') is not null
          then w.whatsapp_opted_out_reason
        else l.whatsapp_opted_out_reason
      end,
      email_opted_out = w.email_opted_out or l.email_opted_out,
      email_opted_out_at = case
        when w.email_opted_out and (
          w.email_opted_out_at is not null
          or nullif(trim(w.email_opted_out_reason), '') is not null
        ) then w.email_opted_out_at
        when l.email_opted_out then l.email_opted_out_at
        when w.email_opted_out then w.email_opted_out_at
        when w.email_opted_out_at is not null
          or nullif(trim(w.email_opted_out_reason), '') is not null
          then w.email_opted_out_at
        else l.email_opted_out_at
      end,
      email_opted_out_reason = case
        when w.email_opted_out and (
          w.email_opted_out_at is not null
          or nullif(trim(w.email_opted_out_reason), '') is not null
        ) then w.email_opted_out_reason
        when l.email_opted_out then l.email_opted_out_reason
        when w.email_opted_out then w.email_opted_out_reason
        when w.email_opted_out_at is not null
          or nullif(trim(w.email_opted_out_reason), '') is not null
          then w.email_opted_out_reason
        else l.email_opted_out_reason
      end
  where w.id = p_winner;
  exception
    when lock_not_available or deadlock_detected then
      raise exception 'merge_humans: source records are currently being changed; retry the merge'
        using errcode = 'P0001', detail = 'merge_lock_conflict';
  end;
end;
$$;

comment on function public.merge_humans(uuid, uuid) is
  'Staff-only. Reassigns customer references and legacy visits using deterministic locks, backfills blank contact fields, and refuses before mutation when a legacy visit has restrictive dependent records; non-legacy visits still require manual review.';

revoke all on function public.merge_humans(uuid, uuid) from public;
revoke all on function public.merge_humans(uuid, uuid) from anon;
revoke all on function public.merge_humans(uuid, uuid) from authenticated;
grant execute on function public.merge_humans(uuid, uuid) to authenticated;

-- ── 90-day clean-up ──────────────────────────────────────────
-- Open holds are never touched. History goes with its attempt.
create or replace function smarter_dog_private.purge_staff_reply_history()
returns integer language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  delete from smarter_dog_private.staff_reply_attempts
   where closed_at < clock_timestamp() - interval '90 days';
  get diagnostics v_count = row_count;
  delete from smarter_dog_private.staff_reply_early_receipts
   where received_at < clock_timestamp() - interval '90 days';
  return v_count;
end;
$$;
select cron.schedule('purge-staff-reply-history', '41 3 * * *',
  'select smarter_dog_private.purge_staff_reply_history()');

-- ── Grants ───────────────────────────────────────────────────
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_catalog.pg_proc p
            join pg_catalog.pg_namespace n on n.oid = p.pronamespace
           where (n.nspname = 'smarter_dog_private'
                  and (p.proname like 'staff\_reply\_%' or p.proname in ('store_app_message', 'purge_staff_reply_history', 'whatsapp_message_thread_first')))
              or (n.nspname = 'public' and p.proname in (
                  'claim_staff_reply', 'take_staff_reply_permission', 'settle_staff_reply',
                  'record_staff_reply_receipt', 'get_staff_reply_token', 'stop_staff_reply',
                  'confirm_staff_reply_match', 'add_staff_reply_note', 'accept_staff_reply_risk',
                  'list_staff_reply_holds', 'send_staff_app_reply', 'send_app_message'))
  loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f);
  end loop;
end $$;
-- Senders and webhooks.
grant execute on function
  public.claim_staff_reply(text, text, text, uuid, text, uuid, uuid, uuid, uuid, text),
  public.take_staff_reply_permission(uuid),
  public.settle_staff_reply(uuid, text, text),
  public.record_staff_reply_receipt(text, text, text, text, text)
  to service_role;
-- Signed-in people. Each command checks for staff, and the exit for the owner.
grant execute on function
  public.get_staff_reply_token(uuid, uuid),
  public.stop_staff_reply(uuid, text, uuid, uuid),
  public.confirm_staff_reply_match(uuid),
  public.add_staff_reply_note(uuid, text, boolean),
  public.accept_staff_reply_risk(uuid, text),
  public.list_staff_reply_holds(uuid, uuid),
  public.send_staff_app_reply(uuid, text, uuid, text),
  public.send_app_message(text, uuid)
  to authenticated;

comment on table smarter_dog_private.staff_reply_attempts is
  'One typed staff reply or AI draft. Open (closed_at null) means further replies to that customer are blocked (#1694).';
comment on function public.accept_staff_reply_risk(uuid, text) is
  'Owner only. Ends a hold whose outcome cannot be established. It stays recorded as unknown (#1694).';
