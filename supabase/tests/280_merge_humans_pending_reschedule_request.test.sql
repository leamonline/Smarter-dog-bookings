-- Characterize merge_humans while the losing human has a pending,
-- visit-bound customer override-reschedule request.
--
-- A pending request is a restrictive child of the source visit. merge_humans
-- must refuse before changing either customer or any booking/visit data.

begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

insert into auth.users (id) values
  ('28000000-0000-4000-8000-000000000001'), -- staff
  ('28000000-0000-4000-8000-000000000002'); -- customer

insert into public.staff_profiles (id, user_id, role, display_name) values
  (
    '28000000-0000-4000-8000-000000000011',
    '28000000-0000-4000-8000-000000000001',
    'staff',
    'Merge Request Test Staff'
  );

insert into public.humans (
  id, name, surname, phone, customer_user_id, approved_at,
  policies_accepted_at, policies_version
) values
  (
    '28000000-0000-4000-8000-000000000021',
    'Merge Winner', 'Test', '07700 900 821', null, now(), now(), 'test'
  ),
  (
    '28000000-0000-4000-8000-000000000022',
    'Merge Loser', 'Test', '07700 900 822',
    '28000000-0000-4000-8000-000000000002',
    now(), now(), 'test'
  );

insert into public.dogs (id, name, breed, human_id, size) values
  (
    '28000000-0000-4000-8000-000000000031',
    'Synthetic Dog One', 'Labradoodle',
    '28000000-0000-4000-8000-000000000022', 'large'
  ),
  (
    '28000000-0000-4000-8000-000000000032',
    'Synthetic Dog Two', 'Labradoodle',
    '28000000-0000-4000-8000-000000000022', 'large'
  );

select set_config(
  'request.jwt.claims',
  '{"sub":"28000000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select count(*)
  from public.create_staff_booking_group(
    '[
      {"id":"28000000-0000-4000-8000-000000000041","dog_id":"28000000-0000-4000-8000-000000000031","slot":"09:00","size":"large","service":"Full Groom","status":"Booked","confirmed":true,"staff_capacity_override":true},
      {"id":"28000000-0000-4000-8000-000000000042","dog_id":"28000000-0000-4000-8000-000000000032","slot":"09:00","size":"large","service":"Full Groom","status":"Booked","confirmed":true,"staff_capacity_override":true}
    ]'::jsonb,
    (date_trunc('week', current_date) + interval '14 days')::date
  );

select set_config(
  'request.jwt.claims',
  '{"sub":"28000000-0000-4000-8000-000000000002","role":"authenticated"}',
  true
);
create temporary table _pending_request as
select public.request_customer_override_reschedule(
  '28000000-0000-4000-8000-000000000041',
  '[
    {"dog_id":"28000000-0000-4000-8000-000000000031","slot":"11:00","service":"Full Groom","addons":[]},
    {"dog_id":"28000000-0000-4000-8000-000000000032","slot":"11:00","service":"Full Groom","addons":[]}
  ]'::jsonb,
  (date_trunc('week', current_date) + interval '21 days')::date,
  'Synthetic merge characterization'
) as receipt;

set local role postgres;
create temporary table _merge_attempt (
  sqlstate text not null,
  message text not null,
  detail text
);
create temporary table _before_merge as
select
  coalesce((
    select jsonb_agg(to_jsonb(h) order by h.id)
      from public.humans h
     where h.id in (
       '28000000-0000-4000-8000-000000000021',
       '28000000-0000-4000-8000-000000000022'
     )
  ), '[]'::jsonb) as humans,
  coalesce((
    select jsonb_agg(to_jsonb(d) order by d.id)
      from public.dogs d
     where d.id in (
       '28000000-0000-4000-8000-000000000031',
       '28000000-0000-4000-8000-000000000032'
     )
  ), '[]'::jsonb) as dogs,
  coalesce((
    select jsonb_agg(to_jsonb(b) order by b.id)
      from public.bookings b
     where b.id in (
       '28000000-0000-4000-8000-000000000041',
       '28000000-0000-4000-8000-000000000042'
     )
  ), '[]'::jsonb) as bookings,
  coalesce((
    select jsonb_agg(to_jsonb(v) order by v.id)
      from public.booking_visits v
     where v.human_id in (
       '28000000-0000-4000-8000-000000000021',
       '28000000-0000-4000-8000-000000000022'
     )
  ), '[]'::jsonb) as visits,
  coalesce((
    select jsonb_agg(to_jsonb(r) order by r.id)
      from public.booking_change_requests r
     where r.id = (
       select (receipt->>'request_id')::uuid from _pending_request
     )
  ), '[]'::jsonb) as requests,
  coalesce((
    select jsonb_agg(to_jsonb(t) order by t.id)
      from public.salon_todos t
     where t.booking_change_request_id = (
       select (receipt->>'request_id')::uuid from _pending_request
     )
  ), '[]'::jsonb) as todos,
  coalesce((
    select jsonb_agg(to_jsonb(l) order by l.id)
      from public.booking_financial_ledger l
     where l.visit_id = (
       select r.source_visit_id
         from public.booking_change_requests r
        where r.id = (
          select (receipt->>'request_id')::uuid from _pending_request
        )
     )
  ), '[]'::jsonb) as financial_records;
grant insert, select on _merge_attempt to authenticated;

select set_config(
  'request.jwt.claims',
  '{"sub":"28000000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

do $$
declare
  v_sqlstate text;
  v_message text;
  v_detail text;
begin
  perform public.merge_humans(
    '28000000-0000-4000-8000-000000000021',
    '28000000-0000-4000-8000-000000000022'
  );
  insert into pg_temp._merge_attempt (sqlstate, message)
  values ('00000', 'merge unexpectedly succeeded');
exception when others then
  get stacked diagnostics
    v_sqlstate = returned_sqlstate,
    v_message = message_text,
    v_detail = pg_exception_detail;
  insert into pg_temp._merge_attempt (sqlstate, message, detail)
  values (v_sqlstate, v_message, v_detail);
end;
$$;

set local role postgres;

select is(
  (select receipt->>'status' from _pending_request),
  'pending_staff',
  'fixture creates a pending customer request before the merge attempt'
);

select is(
  (select sqlstate from _merge_attempt),
  'P0001',
  'merge returns a controlled refusal for the pending request'
);

select is(
  (select message from _merge_attempt),
  'merge_humans: loser has visit-linked records requiring manual review',
  'merge returns an understandable stable refusal instead of an FK error'
);

select is(
  (select detail from _merge_attempt),
  'merge_visit_linked_records',
  'merge exposes a stable machine-readable refusal code'
);

select diag(
  'Observed merge exception: SQLSTATE '
  || (select sqlstate from _merge_attempt)
  || ': '
  || (select message from _merge_attempt)
  || ' ('
  || coalesce((select detail from _merge_attempt), 'no detail')
  || ')'
);

select is(
  (select count(*)::int
     from public.humans
    where id in (
      '28000000-0000-4000-8000-000000000021',
      '28000000-0000-4000-8000-000000000022'
    )),
  2,
  'both winner and loser remain after the failed merge'
);

select is(
  (select human_id
     from public.dogs
    where id = '28000000-0000-4000-8000-000000000031'),
  '28000000-0000-4000-8000-000000000022'::uuid,
  'the losing human still owns the first dog'
);

select is(
  (select array_agg(human_id order by id)
     from public.dogs
    where id in (
      '28000000-0000-4000-8000-000000000031',
      '28000000-0000-4000-8000-000000000032'
    )),
  array[
    '28000000-0000-4000-8000-000000000022'::uuid,
    '28000000-0000-4000-8000-000000000022'::uuid
  ],
  'both dogs remain owned by the losing human'
);

select ok(
  (select count(*) = 2
          and bool_and(booking_date =
            (date_trunc('week', current_date) + interval '14 days')::date)
          and bool_and(slot = '09:00')
          and bool_and(status = 'Booked')
          and bool_and(visit_id = (
            select source_visit_id
              from public.booking_change_requests
             where id = (
               select (receipt->>'request_id')::uuid
                 from _pending_request
             )
          ))
     from public.bookings
    where id in (
      '28000000-0000-4000-8000-000000000041',
      '28000000-0000-4000-8000-000000000042'
    )),
  'both original booking rows remain unchanged on the source visit'
);

select ok(
  exists (
    select 1
      from public.booking_change_requests r
      join public.booking_visits v
        on v.id = r.source_visit_id
       and v.human_id = r.human_id
     where r.id = (
       select (receipt->>'request_id')::uuid from _pending_request
     )
       and r.status = 'pending_staff'
       and r.human_id = '28000000-0000-4000-8000-000000000022'
       and v.runtime_generation = 'legacy_compat'
  ),
  'the source visit and pending request identity remain attached to the loser'
);

select is(
  (select count(*)::int
     from public.booking_visits
    where human_id = '28000000-0000-4000-8000-000000000021'),
  0,
  'the failed merge leaves no newly created winner visit behind'
);

select ok(
  (select count(*) = 1
          and bool_and(not done)
          and bool_and(booking_change_request_id = (
            select (receipt->>'request_id')::uuid from _pending_request
          ))
     from public.salon_todos
    where booking_change_request_id = (
      select (receipt->>'request_id')::uuid from _pending_request
    )),
  'the linked staff todo remains open and linked after rollback'
);

select is(
  (select count(*)::int
     from public.booking_lineages
    where human_id = '28000000-0000-4000-8000-000000000022'),
  1,
  'the losing human lineage remains after rollback'
);

select ok(
  (select humans = coalesce((
            select jsonb_agg(to_jsonb(h) order by h.id)
              from public.humans h
             where h.id in (
               '28000000-0000-4000-8000-000000000021',
               '28000000-0000-4000-8000-000000000022'
             )
          ), '[]'::jsonb)
          and dogs = coalesce((
            select jsonb_agg(to_jsonb(d) order by d.id)
              from public.dogs d
             where d.id in (
               '28000000-0000-4000-8000-000000000031',
               '28000000-0000-4000-8000-000000000032'
             )
          ), '[]'::jsonb)
          and bookings = coalesce((
            select jsonb_agg(to_jsonb(b) order by b.id)
              from public.bookings b
             where b.id in (
               '28000000-0000-4000-8000-000000000041',
               '28000000-0000-4000-8000-000000000042'
             )
          ), '[]'::jsonb)
          and visits = coalesce((
            select jsonb_agg(to_jsonb(v) order by v.id)
              from public.booking_visits v
             where v.human_id in (
               '28000000-0000-4000-8000-000000000021',
               '28000000-0000-4000-8000-000000000022'
             )
          ), '[]'::jsonb)
          and requests = coalesce((
            select jsonb_agg(to_jsonb(r) order by r.id)
              from public.booking_change_requests r
             where r.id = (
               select (receipt->>'request_id')::uuid from _pending_request
             )
          ), '[]'::jsonb)
          and todos = coalesce((
            select jsonb_agg(to_jsonb(t) order by t.id)
              from public.salon_todos t
             where t.booking_change_request_id = (
               select (receipt->>'request_id')::uuid from _pending_request
             )
          ), '[]'::jsonb)
          and financial_records = coalesce((
            select jsonb_agg(to_jsonb(l) order by l.id)
              from public.booking_financial_ledger l
             where l.visit_id = (
               select r.source_visit_id
                 from public.booking_change_requests r
                where r.id = (
                  select (receipt->>'request_id')::uuid from _pending_request
                )
             )
          ), '[]'::jsonb)
     from _before_merge),
  'all customer, booking, visit, request, todo and financial rows are unchanged'
);

select * from finish();
rollback;
