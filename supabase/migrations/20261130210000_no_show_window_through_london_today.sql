-- Close the no-show window at London today (ADR 015).
--
-- 20261124200000 counted every No-show on or after the later of go-live and
-- 12 months ago, with no upper bound, so a future-dated no-show counted.
-- ADR 015's "preceding 12 months" is dates on or before London today.
-- The staff history list uses that same window, so the customer card's
-- "in the last 12 months" heading matches the rows it shows.
--
-- Two no-shows saved at once could each count one and both skip the deposit.
-- The trigger locks the customer's humans row before it counts.

set local lock_timeout = '5s';

create or replace function smarter_dog_private.no_show_count(p_human_id uuid)
returns integer
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select count(distinct b.booking_date)::integer
    from public.bookings b
    join public.dogs d on d.id = b.dog_id
   where d.human_id = p_human_id
     and b.status = 'No-show'
     and b.booking_date >= greatest(
           ((select m.effective_at from smarter_dog_private.policy_milestones m
              where m.key = 'same_day_no_show_v1') at time zone 'Europe/London')::date,
           ((now() at time zone 'Europe/London') - interval '12 months')::date
         )
     and b.booking_date <= (now() at time zone 'Europe/London')::date;
$$;

revoke all on function smarter_dog_private.no_show_count(uuid) from public, anon, authenticated, service_role;

create or replace function public.flag_deposit_after_no_show()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_human_id uuid;
  v_dog_name text;
  v_reason text;
begin
  if tg_op is distinct from 'UPDATE' then
    return new;
  end if;
  if new.status is not distinct from old.status or new.status is distinct from 'No-show' then
    return new;
  end if;

  select d.human_id, d.name
    into v_human_id, v_dog_name
    from public.dogs d
   where d.id = new.dog_id;

  if v_human_id is null then
    return new;
  end if;

  -- Serialise two no-shows saved together. Without this lock both transactions
  -- can count one appointment and neither turns the deposit on.
  perform 1
    from public.humans
   where id = v_human_id
     for update;

  -- Two no-show appointments in the window (go-live through London today,
  -- and not older than 12 months).
  if smarter_dog_private.no_show_count(v_human_id) < 2 then
    return new;
  end if;

  -- UK date, independent of the database locale. Day has no leading zero.
  v_reason :=
    'Deposit required after 2 no-shows in 12 months'
    || case
         when nullif(btrim(coalesce(v_dog_name, '')), '') is not null
           then ': ' || btrim(v_dog_name)
         else ''
       end
    || ' on '
    || to_char(new.booking_date, 'FMDD')
    || ' '
    || (array['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])[extract(month from new.booking_date)::integer]
    || ' '
    || to_char(new.booking_date, 'YYYY');

  -- The WHERE keeps a deposit staff already required, and the note that
  -- explained it. Only the transition that turns the tag on records a reason.
  update public.humans
     set deposit_required = true,
         deposit_required_reason = v_reason,
         deposit_required_set_at = statement_timestamp(),
         updated_at = statement_timestamp()
   where id = v_human_id
     and deposit_required = false;

  return new;
end;
$$;

comment on function public.flag_deposit_after_no_show() is
  'AFTER UPDATE of bookings.status to No-show: lock the customer row, then at the owner''s second no-show appointment in the window (on or after the same_day_no_show_v1 start, within 12 months, and on or before London today) turn on humans.deposit_required and record the appointment that did it. Never clears the tag.';

revoke all on function public.flag_deposit_after_no_show() from public;
revoke all on function public.flag_deposit_after_no_show() from anon;
revoke all on function public.flag_deposit_after_no_show() from authenticated;

create or replace function public.staff_customer_no_show_history(p_human_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $$
declare
  v_since date;
  v_items jsonb;
begin
  if not coalesce(public.is_staff(), false) then
    raise exception 'staff_only' using errcode = '42501';
  end if;

  select ((m.effective_at at time zone 'Europe/London')::date)
    into v_since
    from smarter_dog_private.policy_milestones m
   where m.key = 'same_day_no_show_v1';

  -- Same window as smarter_dog_private.no_show_count. The customer card's
  -- "in the last 12 months" heading is this list.
  select coalesce(jsonb_agg(item order by item->>'bookingDate' desc), '[]'::jsonb)
    into v_items
    from (
      select jsonb_build_object(
               'bookingDate', b.booking_date,
               'slot', min(b.slot),
               'dogNames', jsonb_agg(distinct d.name),
               'customerCancelled', bool_or(b.cancellation_cause = 'customer'),
               'reason', max(b.cancel_reason)
             ) as item
        from public.bookings b
        join public.dogs d on d.id = b.dog_id
       where d.human_id = p_human_id
         and b.status = 'No-show'
         and b.booking_date >= greatest(
               v_since,
               ((now() at time zone 'Europe/London') - interval '12 months')::date
             )
         and b.booking_date <= (now() at time zone 'Europe/London')::date
       group by b.booking_date
       order by b.booking_date desc
       limit 50
    ) items;

  return jsonb_build_object(
    'count', smarter_dog_private.no_show_count(p_human_id),
    'threshold', 2,
    'windowMonths', 12,
    'since', v_since,
    'items', v_items
  );
end;
$$;

revoke all on function public.staff_customer_no_show_history(uuid) from public, anon, authenticated, service_role;
grant execute on function public.staff_customer_no_show_history(uuid) to authenticated;
