-- Existing cancellations have no proven event identity. Leave them unbound.
alter table public.bookings add column cancellation_event_id uuid;
alter table public.notification_log add column cancellation_event_id uuid;

create function smarter_dog_private.stamp_cancellation_event()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from 'Cancelled' and
     (new.status is distinct from 'No-show' or new.cancellation_cause is distinct from 'customer') then
    new.cancellation_event_id := null;
  elsif tg_op = 'INSERT' or (old.status is distinct from new.status
      and (new.status = 'Cancelled' or old.status is distinct from 'Cancelled')) then
    new.cancellation_event_id := gen_random_uuid();
  else
    new.cancellation_event_id := old.cancellation_event_id;
  end if;
  return new;
end;
$$;
revoke all on function smarter_dog_private.stamp_cancellation_event() from public, anon, authenticated;
create trigger stamp_cancellation_event before insert or update on public.bookings
for each row execute function smarter_dog_private.stamp_cancellation_event();

-- The booking lock orders claims against Restore. A pre-upgrade worker must
-- never acquire the current event by posting an unversioned claim.
create function smarter_dog_private.check_cancellation_claim()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.trigger_type in ('cancelled', 'cancelled_sms_fallback') then
    if new.human_id is null or new.status <> 'pending' then
      raise exception 'invalid cancellation claim' using errcode = '23514';
    end if;
    perform 1 from public.bookings
      where id = new.booking_id and (status = 'Cancelled'
        or (status = 'No-show' and cancellation_cause = 'customer'))
        and cancellation_event_id = new.cancellation_event_id
      for share;
    if not found then
      raise exception 'stale or missing cancellation event' using errcode = '23514';
    end if;
  elsif new.cancellation_event_id is not null then
    raise exception 'unexpected cancellation event' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function smarter_dog_private.check_cancellation_claim() from public, anon, authenticated;
create trigger check_cancellation_claim before insert or update of channel on public.notification_log
for each row when (new.status = 'pending')
execute function smarter_dog_private.check_cancellation_claim();

-- Keep the previous rule for all unversioned notices. A reservation must
-- survive finalisation as unknown and the existing interrupted-send reaper.
drop index public.idx_notification_log_idempotent;
create unique index idx_notification_log_idempotent
  on public.notification_log (booking_id, trigger_type, human_id)
  where cancellation_event_id is null and status in ('pending','sent');
create unique index cancellation_recipient_claim
  on public.notification_log (booking_id, cancellation_event_id, human_id)
  where cancellation_event_id is not null and (
    status in ('pending','sent') or error_message like 'outcome unknown:%'
    or error_message like 'reaped:%' or error_message like 'Delivery unconfirmed:%'
  );
