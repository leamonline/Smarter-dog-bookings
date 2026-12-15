-- Emergency Rebooking, Milestone 5: invitation links per recipient, and the
-- recovery job for invitation sending.
--
-- A displaced visit can notify more than one person (bookings.notify_human_ids),
-- and each is sent their own private link. Until now an invitation belonged to
-- the visit, so issuing the partner's link revoked the owner's. From here:
--   * emergency_rebooking_invitations.recipient_id records who the link went to
--     (existing rows: the visit's owner, which is who they were issued for);
--   * one active link per (visit, recipient), not per visit;
--   * emergency_rebooking_issue_invitation takes p_recipient_id (default: the
--     visit's owner), refuses anyone not notified about the visit, and revokes
--     only that person's earlier link.
--
-- Recovery: emergency-rebooking-notification-recovery posts to
-- notify-booking-confirmed only while an invitation is pending or stuck. The
-- endpoint sends nothing unless EMERGENCY_REBOOKING_ENABLED=1 and the
-- notification route is configured.
--
-- Idempotent: safe to re-run.

begin;

alter table smarter_dog_private.emergency_rebooking_invitations
  add column if not exists recipient_id uuid references public.humans(id) on delete restrict;

update smarter_dog_private.emergency_rebooking_invitations
   set recipient_id = human_id
 where recipient_id is null;

alter table smarter_dog_private.emergency_rebooking_invitations
  alter column recipient_id set not null;

comment on column smarter_dog_private.emergency_rebooking_invitations.recipient_id is
  'Who the link was sent to. Each notified person holds their own link, so issuing one never revokes another''s.';

drop index if exists smarter_dog_private.emergency_rebooking_one_active_invite_per_visit;
create unique index if not exists emergency_rebooking_one_active_invite_per_recipient
  on smarter_dog_private.emergency_rebooking_invitations (affected_visit_id, recipient_id)
  where status = 'active';

-- The signature gains p_recipient_id, so the old overload goes; a lingering
-- 5-argument version would still revoke every recipient's link.
drop function if exists public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid);

create or replace function public.emergency_rebooking_issue_invitation(
  p_affected_visit_id uuid,
  p_token_hash text,
  p_ttl_hours integer default 168,
  p_actor_type text default 'system',
  p_actor_id uuid default null,
  p_recipient_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_visit public.emergency_closure_visits%rowtype;
  v_closure public.emergency_closures%rowtype;
  v_ttl integer := greatest(1, least(coalesce(p_ttl_hours, 168), 720));
  v_inv_id uuid;
  v_recipient_id uuid;
begin
  if p_affected_visit_id is null or p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid_invitation_parameters' using errcode = '22023';
  end if;
  if p_actor_type not in ('staff', 'system') then
    raise exception 'invalid_invitation_actor' using errcode = '22023';
  end if;

  select *
    into v_visit
    from public.emergency_closure_visits v
   where v.id = p_affected_visit_id
   for update;

  if not found then
    raise exception 'affected_visit_not_found' using errcode = 'P0002';
  end if;

  select *
    into v_closure
    from public.emergency_closures c
   where c.id = v_visit.closure_id
   for update;

  if v_closure.status <> 'active' or v_visit.resolution_status = 'resolved' then
    raise exception 'invitation_target_not_active' using errcode = '22023';
  end if;

  -- A link goes only to the visit's owner or to someone this closure was
  -- told to notify about it.
  v_recipient_id := coalesce(p_recipient_id, v_visit.human_id);
  if v_recipient_id <> v_visit.human_id and not exists (
    select 1
      from smarter_dog_private.emergency_rebooking_notifications n
     where n.affected_visit_id = v_visit.id
       and n.recipient_id = v_recipient_id
  ) then
    raise exception 'invitation_recipient_not_notified' using errcode = '22023';
  end if;

  -- A new link replaces only the same person's earlier link for this visit.
  update smarter_dog_private.emergency_rebooking_invitations
     set status = 'revoked',
         revoked_at = now(),
         revoked_reason = 'superseded'
   where affected_visit_id = p_affected_visit_id
     and recipient_id = v_recipient_id
     and status = 'active';

  insert into smarter_dog_private.emergency_rebooking_invitations (
    closure_id,
    affected_visit_id,
    human_id,
    recipient_id,
    token_hash,
    status,
    expires_at
  ) values (
    v_visit.closure_id,
    v_visit.id,
    v_visit.human_id,
    v_recipient_id,
    p_token_hash,
    'active',
    now() + make_interval(hours => v_ttl)
  )
  returning id into v_inv_id;

  insert into public.emergency_closure_events (
    closure_id, affected_visit_id, event_type, actor_type, actor_id, payload
  ) values (
    v_visit.closure_id,
    v_visit.id,
    'invitation_issued',
    p_actor_type,
    p_actor_id,
    jsonb_build_object('invitationId', v_inv_id, 'expiresAt', now() + make_interval(hours => v_ttl))
  );

  return v_inv_id;
end;
$$;

revoke all on function public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid, uuid)
  to service_role;

-- Recovery sweep: approved invitations nobody sent yet (the staff request
-- failed, or a WhatsApp bounce moved one to SMS), stale reservations, and
-- attempts stuck in `sending`, which the `recover` action marks
-- delivery_unknown for staff to reconcile.
select cron.schedule(
  'emergency-rebooking-notification-recovery',
  '*/2 * * * *',
  $cron$
    select net.http_post(
      url := public.get_supabase_url() || '/functions/v1/notify-booking-confirmed',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || coalesce(public.get_webhook_secret(), '')
      ),
      body := '{"emergency_rebooking_recovery":true}'::jsonb
    )
    where exists (
      select 1 from smarter_dog_private.emergency_rebooking_notifications
      where state = 'pending'
         or (state in ('reserved', 'sending') and attempted_at < now() - interval '2 minutes')
    );
  $cron$
);

commit;
