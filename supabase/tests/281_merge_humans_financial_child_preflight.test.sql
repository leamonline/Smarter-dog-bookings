-- A financial-ledger FK to a legacy visit must block merge before mutation.
-- The existing refusal for non-legacy visits remains unchanged.

begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id) values
  ('28100000-0000-4000-8000-000000000001'); -- staff

insert into public.staff_profiles (id, user_id, role, display_name) values
  (
    '28100000-0000-4000-8000-000000000011',
    '28100000-0000-4000-8000-000000000001',
    'owner',
    'Merge Financial Test Staff'
  );

insert into public.humans (id, name, surname, phone) values
  (
    '28100000-0000-4000-8000-000000000021',
    'Financial Winner', 'Test', '07700 900 821'
  ),
  (
    '28100000-0000-4000-8000-000000000022',
    'Financial Loser', 'Test', '07700 900 822'
  ),
  (
    '28100000-0000-4000-8000-000000000023',
    'V1 Winner', 'Test', '07700 900 823'
  ),
  (
    '28100000-0000-4000-8000-000000000024',
    'V1 Loser', 'Test', '07700 900 824'
  );

insert into public.dogs (id, name, breed, human_id, size) values
  (
    '28100000-0000-4000-8000-000000000031',
    'Synthetic Financial Dog', 'Poodle',
    '28100000-0000-4000-8000-000000000022', 'small'
  );

select set_config(
  'request.jwt.claims',
  '{"sub":"28100000-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);
set local role authenticated;

select count(*)
  from public.create_staff_booking_group(
    '[
      {"id":"28100000-0000-4000-8000-000000000041","dog_id":"28100000-0000-4000-8000-000000000031","slot":"09:00","size":"small","service":"Full Groom","status":"Booked","confirmed":true,"staff_capacity_override":false}
    ]'::jsonb,
    (date_trunc('week', current_date) + interval '14 days')::date
  );

set local role postgres;
create temporary table _financial_visit as
select visit_id
  from public.bookings
 where id = '28100000-0000-4000-8000-000000000041';

insert into public.booking_financial_ledger (
  id, human_id, visit_id, event_kind, amount_pence, reason, idempotency_key,
  recorded_by
) values (
  '28100000-0000-4000-8000-000000000051',
  '28100000-0000-4000-8000-000000000022',
  (select visit_id from _financial_visit),
  'deposit_received',
  1000,
  'Synthetic merge guard test',
  'merge-preflight-281-financial',
  '28100000-0000-4000-8000-000000000001'
);

insert into public.booking_lineages (id, human_id) values
  (
    '28100000-0000-4000-8000-000000000061',
    '28100000-0000-4000-8000-000000000024'
  );

insert into public.booking_visits (
  id, lineage_id, human_id, booking_date, runtime_generation,
  lifecycle_state, approval_state, confirmation_state
) values (
  '28100000-0000-4000-8000-000000000071',
  '28100000-0000-4000-8000-000000000061',
  '28100000-0000-4000-8000-000000000024',
  (date_trunc('week', current_date) + interval '21 days')::date,
  'visit_v1',
  'active',
  'not_required',
  'unconfirmed'
);

create temporary table _merge_attempt (
  scenario text primary key,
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
       '28100000-0000-4000-8000-000000000021',
       '28100000-0000-4000-8000-000000000022',
       '28100000-0000-4000-8000-000000000023',
       '28100000-0000-4000-8000-000000000024'
     )
  ), '[]'::jsonb) as humans,
  coalesce((
    select jsonb_agg(to_jsonb(d) order by d.id)
      from public.dogs d
     where d.id = '28100000-0000-4000-8000-000000000031'
  ), '[]'::jsonb) as dogs,
  coalesce((
    select jsonb_agg(to_jsonb(b) order by b.id)
      from public.bookings b
     where b.id = '28100000-0000-4000-8000-000000000041'
  ), '[]'::jsonb) as bookings,
  coalesce((
    select jsonb_agg(to_jsonb(v) order by v.id)
      from public.booking_visits v
     where v.human_id in (
       '28100000-0000-4000-8000-000000000022',
       '28100000-0000-4000-8000-000000000024'
     )
  ), '[]'::jsonb) as visits,
  coalesce((
    select jsonb_agg(to_jsonb(l) order by l.id)
      from public.booking_financial_ledger l
     where l.id = '28100000-0000-4000-8000-000000000051'
  ), '[]'::jsonb) as financial_records,
  coalesce((
    select jsonb_agg(to_jsonb(r) order by r.id)
      from public.booking_change_requests r
     where r.human_id in (
       '28100000-0000-4000-8000-000000000022',
       '28100000-0000-4000-8000-000000000024'
     )
  ), '[]'::jsonb) as requests,
  coalesce((
    select jsonb_agg(to_jsonb(t) order by t.id)
      from public.salon_todos t
     where t.human_id in (
       '28100000-0000-4000-8000-000000000022',
       '28100000-0000-4000-8000-000000000024'
     )
  ), '[]'::jsonb) as todos;
grant insert, select on _merge_attempt to authenticated;

select set_config(
  'request.jwt.claims',
  '{"sub":"28100000-0000-4000-8000-000000000001","role":"authenticated"}',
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
    '28100000-0000-4000-8000-000000000021',
    '28100000-0000-4000-8000-000000000022'
  );
  insert into pg_temp._merge_attempt (scenario, sqlstate, message)
  values ('financial', '00000', 'merge unexpectedly succeeded');
exception when others then
  get stacked diagnostics
    v_sqlstate = returned_sqlstate,
    v_message = message_text,
    v_detail = pg_exception_detail;
  insert into pg_temp._merge_attempt (scenario, sqlstate, message, detail)
  values ('financial', v_sqlstate, v_message, v_detail);
end;
$$;

do $$
declare
  v_sqlstate text;
  v_message text;
  v_detail text;
begin
  perform public.merge_humans(
    '28100000-0000-4000-8000-000000000023',
    '28100000-0000-4000-8000-000000000024'
  );
  insert into pg_temp._merge_attempt (scenario, sqlstate, message)
  values ('v1', '00000', 'merge unexpectedly succeeded');
exception when others then
  get stacked diagnostics
    v_sqlstate = returned_sqlstate,
    v_message = message_text,
    v_detail = pg_exception_detail;
  insert into pg_temp._merge_attempt (scenario, sqlstate, message, detail)
  values ('v1', v_sqlstate, v_message, v_detail);
end;
$$;

set local role postgres;

select is(
  (select sqlstate from _merge_attempt where scenario = 'financial'),
  'P0001',
  'a restrictive financial FK is detected before merge mutation'
);

select is(
  (select message from _merge_attempt where scenario = 'financial'),
  'merge_humans: loser has visit-linked records requiring manual review',
  'financial blockers return the same understandable refusal'
);

select is(
  (select detail from _merge_attempt where scenario = 'financial'),
  'merge_visit_linked_records',
  'financial blockers use the stable refusal detail'
);

select is(
  (select sqlstate from _merge_attempt where scenario = 'v1'),
  'P0001',
  'non-legacy visit merges remain refused'
);

select is(
  (select message from _merge_attempt where scenario = 'v1'),
  'merge_humans: loser 28100000-0000-4000-8000-000000000024 has v1 policy visits requiring manual review',
  'the existing non-legacy refusal message is unchanged'
);

select ok(
  (select humans = coalesce((
            select jsonb_agg(to_jsonb(h) order by h.id)
              from public.humans h
             where h.id in (
               '28100000-0000-4000-8000-000000000021',
               '28100000-0000-4000-8000-000000000022',
               '28100000-0000-4000-8000-000000000023',
               '28100000-0000-4000-8000-000000000024'
             )
          ), '[]'::jsonb)
          and dogs = coalesce((
            select jsonb_agg(to_jsonb(d) order by d.id)
              from public.dogs d
             where d.id = '28100000-0000-4000-8000-000000000031'
          ), '[]'::jsonb)
          and bookings = coalesce((
            select jsonb_agg(to_jsonb(b) order by b.id)
              from public.bookings b
             where b.id = '28100000-0000-4000-8000-000000000041'
          ), '[]'::jsonb)
          and visits = coalesce((
            select jsonb_agg(to_jsonb(v) order by v.id)
              from public.booking_visits v
             where v.human_id in (
               '28100000-0000-4000-8000-000000000022',
               '28100000-0000-4000-8000-000000000024'
             )
          ), '[]'::jsonb)
          and requests = '[]'::jsonb
          and todos = '[]'::jsonb
          and financial_records = coalesce((
            select jsonb_agg(to_jsonb(l) order by l.id)
              from public.booking_financial_ledger l
             where l.id = '28100000-0000-4000-8000-000000000051'
          ), '[]'::jsonb)
     from _before_merge),
  'both blocked merges leave customer, dog, booking, visit, request, todo and financial rows unchanged'
);

select ok(
  exists (
    select 1
      from public.booking_financial_ledger l
      join public.booking_visits v on v.id = l.visit_id
     where l.id = '28100000-0000-4000-8000-000000000051'
       and l.human_id = '28100000-0000-4000-8000-000000000022'
       and v.human_id = '28100000-0000-4000-8000-000000000022'
  ),
  'the financial record remains linked to the losing customer and visit'
);

select is(
  (select count(*)::int
     from public.booking_visits
    where id = '28100000-0000-4000-8000-000000000071'
      and runtime_generation = 'visit_v1'),
  1,
  'the original non-legacy visit remains present'
);

select * from finish();
rollback;
