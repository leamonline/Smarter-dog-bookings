-- Existing owner/staff SELECT, INSERT and DELETE policies stay in force.
alter table public.waitlist_entries
  add column preference text not null default 'Any time'
    check (preference in ('Any time','Morning','Afternoon')),
  add column requested_services jsonb not null default '{}'::jsonb
    check (jsonb_typeof(requested_services) = 'object');

alter table public.waitlist_entries
 add column joined_capacity text,
 add column offered_slots jsonb,
 add column offered_until timestamptz,
 add column offer_delivery text check (offer_delivery in ('pending','accepted','rejected','unknown','not_configured'));

-- An insert alone must never reserve a public opening or start a send.
-- The diary or a competing hold must have changed since the join.
create or replace function smarter_dog_private.waitlist_capacity(day_date date)
returns text language sql stable security definer set search_path='' as $$
 select md5(jsonb_build_array(
   (select jsonb_agg(jsonb_build_array(id,slot,size) order by id)
    from public.bookings where booking_date=day_date and public.booking_occupies_seat(status)),
   (select overrides from public.day_settings where setting_date=day_date),
   (select daily_dog_cap from public.salon_config limit 1),
   (select max(offered_until) from public.waitlist_entries where target_date=day_date and offered_until>now())
 )::text);
$$;
revoke all on function smarter_dog_private.waitlist_capacity(date) from public,anon,authenticated;

-- Preserve legacy duplicates. Serialize new joins on an owner/date pair.
create or replace function smarter_dog_private.check_waitlist_join()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() and (select auth.uid()) is not null and not exists(
    select from public.humans where id=new.human_id and customer_user_id=(select auth.uid())
  ) then raise insufficient_privilege; end if;
  if new.requested_services <> '{}'::jsonb and (
    new.target_date <= (now() at time zone 'Europe/London')::date or
    new.target_date > (now() at time zone 'Europe/London')::date +
      coalesce((select booking_horizon_days from public.booking_policy_settings where singleton),180)
    or not coalesce((select is_open from public.day_settings where setting_date=new.target_date),
                    extract(isodow from new.target_date) between 1 and 3)
    or exists(select from public.emergency_closure_reservations where reserved_date=new.target_date and status='active')
  ) then raise check_violation using message = 'Date unavailable'; end if;
  perform pg_advisory_xact_lock(hashtext(new.human_id::text), new.target_date - date '2000-01-01');
  if exists (select from public.waitlist_entries w
             where w.human_id = new.human_id and w.target_date = new.target_date) then
    raise unique_violation using message = 'Already waiting for this date';
  end if;
  if (select count(*) from jsonb_object_keys(new.requested_services)) > 4 or exists (
    select from jsonb_each_text(new.requested_services) s
    where s.value is null or s.value not in ('full-groom','bath-and-brush','bath-and-deshed','puppy-groom')
       or not exists (select from public.dogs d where d.id = s.key::uuid and d.human_id = new.human_id)
  ) then
    raise check_violation using message = 'Invalid waitlist request';
  end if;
  new.offered_slots := null; new.offered_until := null; new.offer_delivery := null;
  new.joined_capacity := smarter_dog_private.waitlist_capacity(new.target_date);
  new.created_at := clock_timestamp();
  return new;
end $$;
revoke all on function smarter_dog_private.check_waitlist_join() from public, anon, authenticated;
create trigger check_waitlist_join before insert on public.waitlist_entries
for each row execute function smarter_dog_private.check_waitlist_join();

revoke update on public.waitlist_entries from authenticated, anon, public;
grant select, insert, delete on public.waitlist_entries to authenticated;
grant select, update on public.waitlist_entries to service_role;
grant update(preference) on public.waitlist_entries to authenticated;
create policy waitlist_edit_preference on public.waitlist_entries for update to authenticated
using (offered_until is null and exists (select from public.humans h where h.id = waitlist_entries.human_id and h.customer_user_id = (select auth.uid())));

-- A single outstanding offer per day. Customers cannot set a hold by
-- inserting offer fields, and have UPDATE privilege only on preference.
create index waitlist_by_day on public.waitlist_entries(target_date,created_at);

create or replace function public.offer_waitlist_entry(p_id uuid, p_slots jsonb, p_snapshot jsonb, p_preference text)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare
  w public.waitlist_entries;
  expiry timestamptz;
begin
  select * into w from public.waitlist_entries where id=p_id for update;
  if not found or w.offered_until is not null or w.preference <> p_preference
     or w.target_date <= (now() at time zone 'Europe/London')::date then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended('waitlist|' || w.target_date::text,0));
  if w.joined_capacity = smarter_dog_private.waitlist_capacity(w.target_date)
     or exists(select from public.waitlist_entries where target_date=w.target_date and offered_until > now())
     or exists(select from public.emergency_closure_reservations where reserved_date=w.target_date and status='active')
     or not coalesce((select is_open from public.day_settings where setting_date=w.target_date),
                     extract(isodow from w.target_date) between 1 and 3)
     or coalesce((select jsonb_agg(b.id::text order by b.id) from public.bookings b
                  where b.booking_date=w.target_date and public.booking_occupies_seat(b.status)),'[]'::jsonb) <> p_snapshot
     or (select count(*) from jsonb_object_keys(w.requested_services)) <> jsonb_array_length(p_slots)
     or exists(select from jsonb_array_elements(p_slots) s where not (w.requested_services ? (s->>'dogId')))
     then return null; end if;
  select clock_timestamp()+make_interval(mins => coalesce(
    nullif(current_setting('app.waitlist_hold_minutes', true),'')::int,30)) into expiry;
  update public.waitlist_entries set offered_slots=p_slots,offered_until=expiry,offer_delivery='pending' where id=p_id;
  return expiry;
end $$;
revoke all on function public.offer_waitlist_entry(uuid,jsonb,jsonb,text) from public,anon,authenticated;
grant execute on function public.offer_waitlist_entry(uuid,jsonb,jsonb,text) to service_role;

-- Serialize with offer creation. An offer can be taken only by the dogs
-- and services it was calculated for, via the normal booking commands.
create or replace function smarter_dog_private.protect_waitlist_offer()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
 w public.waitlist_entries;
 remaining integer;
 occupied integer;
begin
 if not public.booking_occupies_seat(new.status) then return new; end if;
 if tg_op='UPDATE' and public.booking_occupies_seat(old.status)
    and (new.booking_date,new.slot,new.dog_id,new.size,new.service) is not distinct from
        (old.booking_date,old.slot,old.dog_id,old.size,old.service) then return new; end if;
 perform pg_advisory_xact_lock_shared(hashtextextended('waitlist|' || new.booking_date::text,0));
 select * into w from public.waitlist_entries where target_date=new.booking_date and offered_until>now() limit 1;
 if not found then return new; end if;
 if w.requested_services->>new.dog_id::text = new.service and exists(
    select from jsonb_array_elements(w.offered_slots) s where s->>'dogId'=new.dog_id::text and s->>'slot'=new.slot
 ) then return new; end if;
 select count(*) into remaining from jsonb_array_elements(w.offered_slots) s
 where not exists(select from public.bookings b where b.booking_date=w.target_date
  and b.dog_id::text=s->>'dogId' and b.slot=s->>'slot' and public.booking_occupies_seat(b.status));
 select count(*) into occupied from public.bookings b where b.booking_date=w.target_date
   and b.id<>new.id and public.booking_occupies_seat(b.status);
 if occupied+remaining+1 > coalesce((select daily_dog_cap from public.salon_config limit 1),14)
    or exists(select from jsonb_array_elements(w.offered_slots) s where s->>'slot'=new.slot)
 then raise exception 'That time is temporarily reserved' using errcode='P0001',detail='slot_full'; end if;
 return new;
end $$;
revoke all on function smarter_dog_private.protect_waitlist_offer() from public,anon,authenticated;
-- Run after trg_validate_booking_capacity so its slot and daily locks come first.
-- Booking writers share the waitlist lock. Only issuing a hold requires exclusivity.
create trigger z_waitlist_offer before insert or update on public.bookings
 for each row execute function smarter_dog_private.protect_waitlist_offer();

create or replace function smarter_dog_private.finish_waitlist_offer()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 if public.booking_occupies_seat(new.status) then
   delete from public.waitlist_entries w where w.target_date=new.booking_date
     and w.requested_services ? new.dog_id::text
     and not exists (
       select from jsonb_each_text(w.requested_services) s where not exists (
         select from public.bookings b where b.booking_date=w.target_date and b.dog_id::text=s.key
           and b.service=s.value and public.booking_occupies_seat(b.status)
       )
     );
 end if;
 return new;
end $$;
revoke all on function smarter_dog_private.finish_waitlist_offer() from public,anon,authenticated;
create trigger finish_waitlist_offer after insert or update of booking_date,status on public.bookings
 for each row execute function smarter_dog_private.finish_waitlist_offer();

-- Exclude held times from other customers’ calendars.
create or replace function public.get_blocked_seats(p_start date, p_end date)
returns table(setting_date date, slot text, seat_index int)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if p_start is null or p_end is null then
    raise exception 'get_blocked_seats: start and end are required';
  end if;
  if p_end < p_start then
    raise exception 'get_blocked_seats: end must be on or after start';
  end if;
  if public.booking_policy_runtime() = 'active' then
    perform smarter_dog_private.assert_customer_range('get_blocked_seats', p_start, p_end);
  else
    if p_end - p_start > 92 then
      raise exception 'get_blocked_seats: range too wide (max 92 days)';
    end if;
  end if;

  -- The seat.value = 'blocked' and numeric-key guards skip legacy malformed
  -- overrides rows that exist in prod (a handful were written date-keyed with
  -- numeric values). Without the seat.key ~ '^[0-9]+$' guard the cast could
  -- choke on a time-like key; with it those rows are simply ignored.
  return query
  select d.setting_date, kv.key as slot, (seat.key)::int as seat_index
  from   day_settings d,
         lateral jsonb_each(d.overrides)   as kv(key, value),
         lateral jsonb_each_text(kv.value) as seat(key, value)
  where  d.setting_date between p_start and p_end
    and  seat.value = 'blocked'
    and  seat.key ~ '^[0-9]+$'
  union
  select w.target_date, s->>'slot', i
    from public.waitlist_entries w
    cross join lateral jsonb_array_elements(w.offered_slots) s
    cross join generate_series(0,1) i
   where w.target_date between p_start and p_end
     and w.offered_until>now()
     and not exists(select from public.humans h where h.id=w.human_id and h.customer_user_id=(select auth.uid()));
end;
$$;
revoke all on function public.get_blocked_seats(date, date) from public;
revoke all on function public.get_blocked_seats(date, date) from anon;
revoke all on function public.get_blocked_seats(date, date) from authenticated;
grant execute on function public.get_blocked_seats(date, date) to authenticated;

select cron.schedule('waitlist-offers','*/2 * * * *',$cron$
  select net.http_post(
    url := public.get_supabase_url() || '/functions/v1/waitlist-offers',
    headers := jsonb_build_object('Content-Type','application/json',
      'Authorization','Bearer ' || coalesce(public.get_webhook_secret(),'')),
    body := '{}'::jsonb
  ) where exists(select from public.waitlist_entries where target_date>(now() at time zone 'Europe/London')::date
    and requested_services <> '{}'::jsonb and offered_until is null);
$cron$);
