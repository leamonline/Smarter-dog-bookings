-- Migration: merge_humans_visit_child_preflight
-- Fail closed before account or booking mutations when a legacy visit has
-- restrictive foreign-key children that the merge cannot safely re-home.

set local lock_timeout = '5s';

-- Detect every restrictive foreign-key child of a legacy visit that the merge
-- would delete. Booking rows are excluded because this function re-homes them.
create or replace function smarter_dog_private.merge_has_blocking_visit_children(
  p_loser uuid
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_fk record;
  v_join_condition text;
  v_has_child boolean;
begin
  -- Try locks across the merge's resource set without waiting. Existing write
  -- paths use both booking->visit and visit->booking order, so waiting while
  -- holding any part of this set could deadlock.
  perform visit.id
    from public.booking_visits visit
   where visit.human_id = p_loser
     and visit.runtime_generation = 'legacy_compat'
   order by visit.id
   for update nowait;

  for v_fk in
    select
      fk.conrelid,
      child_namespace.nspname as child_schema,
      child_relation.relname as child_table,
      fk.conkey,
      fk.confkey
    from pg_catalog.pg_constraint fk
    join pg_catalog.pg_class child_relation
      on child_relation.oid = fk.conrelid
    join pg_catalog.pg_namespace child_namespace
      on child_namespace.oid = child_relation.relnamespace
    where fk.contype = 'f'
      and fk.confrelid = 'public.booking_visits'::regclass
      and fk.confdeltype in ('a', 'r')
      and fk.conrelid <> 'public.bookings'::regclass
    order by fk.conrelid, fk.oid
  loop
    select string_agg(
      pg_catalog.format('child.%I = visit.%I', child_attribute.attname, parent_attribute.attname),
      ' AND ' order by child_key.ordinality
    )
      into v_join_condition
      from pg_catalog.unnest(v_fk.conkey) with ordinality
        as child_key(attnum, ordinality)
      join pg_catalog.unnest(v_fk.confkey) with ordinality
        as parent_key(attnum, ordinality) using (ordinality)
      join pg_catalog.pg_attribute child_attribute
        on child_attribute.attrelid = v_fk.conrelid
       and child_attribute.attnum = child_key.attnum
       and not child_attribute.attisdropped
      join pg_catalog.pg_attribute parent_attribute
        on parent_attribute.attrelid = 'public.booking_visits'::regclass
       and parent_attribute.attnum = parent_key.attnum
       and not parent_attribute.attisdropped;

    if v_join_condition is null then
      raise exception 'merge_humans: unable to inspect visit-linked foreign key';
    end if;

    execute pg_catalog.format(
      'select exists (select 1 from %I.%I child join public.booking_visits visit on %s where visit.human_id = $1 and visit.runtime_generation = %L)',
      v_fk.child_schema,
      v_fk.child_table,
      v_join_condition,
      'legacy_compat'
    )
      into v_has_child
      using p_loser;

    if v_has_child then
      return true;
    end if;
  end loop;

  return false;
end;
$$;

revoke all on function smarter_dog_private.merge_has_blocking_visit_children(uuid)
  from public, anon, authenticated, service_role;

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
