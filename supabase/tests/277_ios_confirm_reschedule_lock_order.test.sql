-- 20261205120000: the customer confirm cannot close a deadlock with either
-- lock order on a visit. Ordinary booking writes (customer cancellation, the
-- customer reschedule, staff edits) take bookings, then the visit through the
-- visit sync trigger; visit commands (override request and approval, visit
-- cancel and withdraw) take the visit, then its bookings; the WhatsApp Confirm
-- updates a visit's bookings in no fixed order. A confirm must never wait for
-- one of those rows while holding another. merge_humans uses NOWAIT for its
-- resource-lock phase because it must protect both the visit and bookings.
--
-- Deterministic, not a race: a holder backend takes one lock (the visit, as a
-- visit command does first, or a booking, as an ordinary write does first);
-- the customer command is dispatched on a second backend and must block on
-- it; a third backend then proves with NOWAIT which of the other locks the
-- blocked command holds. All three must agree. Holding the second booking
-- stands in for a WhatsApp Confirm that reached the higher id first.
--
-- Fixtures are synthetic and committed, because a dblink backend cannot see
-- the controller's transaction, and are removed again before the test ends.

\if :{?hosted_dblink_password}
set pgtap.hosted_dblink_password = :'hosted_dblink_password';
\else
set pgtap.hosted_dblink_password = 'postgres';
\endif

begin;
create extension if not exists pgtap with schema extensions;
create extension if not exists dblink with schema extensions;
select plan(24);

create temp table _dblink_config (connstr text not null);
insert into _dblink_config
values (
  format(
    'hostaddr=%L port=%L dbname=%L user=%L password=%L',
    host(inet_server_addr())::text,
    current_setting('port'),
    current_database(),
    session_user,
    current_setting('pgtap.hosted_dblink_password')
  )
);

select extensions.dblink_connect('setup', (select connstr from _dblink_config));

-- Removes every committed fixture. Run before (an interrupted earlier run is
-- harmless) and after the test. Visit-linked rows are found by column name so
-- no table that references a fixture visit is missed.
create temp table _cleanup (sql text not null);
insert into _cleanup values ($cleanup$
  begin;
  set local role postgres;
  set local session_replication_role = replica;
  do $do$
  declare
    v_visits uuid[];
    r record;
  begin
    select coalesce(array_agg(distinct visit_id) filter (where visit_id is not null), '{}')
      into v_visits
      from public.bookings
     where id in ('27700000-0000-4000-8000-000000000101',
                  '27700000-0000-4000-8000-000000000102');
    for r in
      select c.table_schema, c.table_name, c.column_name
        from information_schema.columns c
        join information_schema.tables t
          on t.table_schema = c.table_schema and t.table_name = c.table_name
       where c.table_schema in ('public', 'smarter_dog_private')
         and t.table_type = 'BASE TABLE'
         and c.column_name in ('visit_id', 'source_visit_id')
         and c.table_name <> 'bookings'
    loop
      execute format('delete from %I.%I where %I = any($1)',
                     r.table_schema, r.table_name, r.column_name)
        using v_visits;
    end loop;
    delete from public.notification_log
     where booking_id in ('27700000-0000-4000-8000-000000000101',
                          '27700000-0000-4000-8000-000000000102');
    delete from public.booking_events
     where booking_id in ('27700000-0000-4000-8000-000000000101',
                          '27700000-0000-4000-8000-000000000102');
    delete from public.booking_capacity_audit
     where booking_id in ('27700000-0000-4000-8000-000000000101',
                          '27700000-0000-4000-8000-000000000102');
    delete from public.bookings
     where id in ('27700000-0000-4000-8000-000000000101',
                  '27700000-0000-4000-8000-000000000102');
    delete from public.booking_visits where id = any(v_visits);
    -- Rows owned by the fixture customer that no visit or booking column
    -- reaches, such as the lineage find_or_create_legacy_visit creates.
    for r in
      select c.table_schema, c.table_name
        from information_schema.columns c
        join information_schema.tables t
          on t.table_schema = c.table_schema and t.table_name = c.table_name
       where c.table_schema in ('public', 'smarter_dog_private')
         and t.table_type = 'BASE TABLE'
         and c.column_name = 'human_id'
    loop
      execute format('delete from %I.%I where human_id = $1',
                     r.table_schema, r.table_name)
        using '27700000-0000-4000-8000-000000000010'::uuid;
    end loop;
    delete from public.booking_visits
     where id = '27700000-0000-4000-8000-000000000022';
    delete from public.booking_lineages
     where id = '27700000-0000-4000-8000-000000000021';
  end;
  $do$;
  delete from public.dogs
   where id in ('27700000-0000-4000-8000-000000000011',
                '27700000-0000-4000-8000-000000000012');
  delete from public.humans
   where id in ('27700000-0000-4000-8000-000000000010',
                '27700000-0000-4000-8000-000000000020');
  delete from public.staff_profiles where user_id = '27700000-0000-4000-8000-000000000003';
  delete from auth.users
   where id in ('27700000-0000-4000-8000-000000000001',
                '27700000-0000-4000-8000-000000000003');
  commit;
$cleanup$);

select extensions.dblink_exec('setup', (select sql from _cleanup));

select extensions.dblink_exec('setup', $setup$
  begin;
  set local role postgres;
  set local session_replication_role = replica;

  insert into auth.users (id) values
    ('27700000-0000-4000-8000-000000000001'), -- customer
    ('27700000-0000-4000-8000-000000000003'); -- staff

  insert into public.staff_profiles (user_id, role, display_name) values
    ('27700000-0000-4000-8000-000000000003', 'owner', 'pgTAP Lock Order');

  insert into public.humans (
    id, name, surname, address, customer_user_id, approved_at,
    policies_accepted_at, policies_version
  ) values (
    '27700000-0000-4000-8000-000000000010',
    'Lock', 'Order', '1 Lock Lane',
    '27700000-0000-4000-8000-000000000001', now(), now(), '2026-12-test'
  ), (
    '27700000-0000-4000-8000-000000000020',
    'Merge', 'Winner', '2 Lock Lane',
    null, now(), now(), '2026-12-test'
  );

  insert into public.dogs (id, name, breed, human_id, size) values
    ('27700000-0000-4000-8000-000000000011', 'Latch', 'Cockapoo',
     '27700000-0000-4000-8000-000000000010', 'small'),
    ('27700000-0000-4000-8000-000000000012', 'Bolt', 'Cockapoo',
     '27700000-0000-4000-8000-000000000010', 'small');

  set local session_replication_role = default;

  -- A two-dog visit, booked the way staff book one.
  select set_config('request.jwt.claim.sub', '27700000-0000-4000-8000-000000000003', true);
  select set_config(
    'request.jwt.claims',
    '{"sub":"27700000-0000-4000-8000-000000000003","role":"authenticated"}',
    true
  );
  set local role authenticated;

  select public.create_staff_booking_group(
    jsonb_build_array(
      jsonb_build_object('id', '27700000-0000-4000-8000-000000000101',
        'dog_id', '27700000-0000-4000-8000-000000000011', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true),
      jsonb_build_object('id', '27700000-0000-4000-8000-000000000102',
        'dog_id', '27700000-0000-4000-8000-000000000012', 'slot', '10:00',
        'size', 'small', 'service', 'Full Groom', 'status', 'Booked', 'confirmed', true)
    ),
    (
      select d
        from generate_series(
               (now() at time zone 'Europe/London')::date + 35,
               (now() at time zone 'Europe/London')::date + 41,
               interval '1 day'
             ) g(d0)
        cross join lateral (select g.d0::date as d) x
       where extract(isodow from x.d) <= 3
       order by x.d
       limit 1
    )
  );

  -- A matching winner-side legacy visit stands in for the visit that
  -- merge_humans will find or create after moving loser bookings.
  set local role postgres;
  insert into public.booking_lineages (id, human_id)
  values (
    '27700000-0000-4000-8000-000000000021',
    '27700000-0000-4000-8000-000000000020'
  );
  insert into public.booking_visits (
    id, lineage_id, human_id, booking_date, runtime_generation,
    lifecycle_state, approval_state, confirmation_state, legacy_compat_key
  )
  select
    '27700000-0000-4000-8000-000000000022',
    '27700000-0000-4000-8000-000000000021',
    '27700000-0000-4000-8000-000000000020',
    v.booking_date,
    'legacy_compat',
    'active',
    'not_required',
    'unconfirmed',
    v.legacy_compat_key
  from public.booking_visits v
  join public.bookings b on b.visit_id = v.id
  where b.id = '27700000-0000-4000-8000-000000000101';
  commit;
$setup$);

create temp table _visit (id uuid not null);
insert into _visit
select visit_id from public.bookings where id = '27700000-0000-4000-8000-000000000101';

select is(
  (select count(*) from public.bookings
    where visit_id = (select id from _visit) and visit_membership_state = 'included'),
  2::bigint,
  'fixture: one committed visit with two included bookings'
);

-- Three more backends: the lock holder, the customer, and the NOWAIT prober.
select extensions.dblink_connect('holder', (select connstr from _dblink_config));
select extensions.dblink_connect('customer', (select connstr from _dblink_config));
select extensions.dblink_connect('prober', (select connstr from _dblink_config));

-- The customer's commands, wrapped so a refusal comes back as its SQLSTATE
-- rather than raising in the controller. SECURITY INVOKER: they run as the
-- authenticated customer set below.
select extensions.dblink_exec('customer', $fn$
  create or replace function pg_temp.try_reschedule()
  returns text language plpgsql as $f$
  declare
    v_date date := (now() at time zone 'Europe/London')::date + 70;
  begin
    while extract(isodow from v_date) > 3 loop v_date := v_date + 1; end loop;
    -- A valid two-dog move, so the command reaches the cancellation that
    -- locks the visit rather than failing on its payload first.
    perform public.reschedule_customer_booking(
      '27700000-0000-4000-8000-000000000101',
      jsonb_build_array(
        jsonb_build_object('dog_id', '27700000-0000-4000-8000-000000000011',
          'slot', '11:00', 'size', 'small', 'service', 'Full Groom'),
        jsonb_build_object('dog_id', '27700000-0000-4000-8000-000000000012',
          'slot', '11:00', 'size', 'small', 'service', 'Full Groom')),
      v_date, 'lock order test');
    return '00000';
  exception when others then
    return sqlstate;
  end;
  $f$;
$fn$);
select extensions.dblink_exec('customer', $fn$
  create or replace function pg_temp.try_cancel()
  returns text language plpgsql as $f$
  begin
    perform public.cancel_customer_booking(
      '27700000-0000-4000-8000-000000000101', 'lock order test');
    return '00000';
  exception when others then
    return sqlstate;
  end;
  $f$;
$fn$);
select extensions.dblink_exec('customer', $fn$
  create or replace function pg_temp.try_confirm()
  returns text language plpgsql as $f$
  begin
    return public.confirm_customer_booking('27700000-0000-4000-8000-000000000101');
  exception when others then
    return sqlstate;
  end;
  $f$;
$fn$);
select extensions.dblink_exec('customer', $fn$
  create or replace function pg_temp.try_merge()
  returns text language plpgsql as $f$
  declare
    v_detail text;
  begin
    perform public.merge_humans(
      '27700000-0000-4000-8000-000000000020',
      '27700000-0000-4000-8000-000000000010');
    return '00000';
  exception when others then
    get stacked diagnostics v_detail = pg_exception_detail;
    return sqlstate || '|' || coalesce(v_detail, '');
  end;
  $f$;
$fn$);
select extensions.dblink_exec('prober', $fn$
  create or replace function pg_temp.rest_free()
  returns text language plpgsql as $f$
  begin
    perform 1 from public.bookings
     where id = '27700000-0000-4000-8000-000000000101'
     for update nowait;
    perform 1 from public.booking_visits b
      join public.bookings k on k.visit_id = b.id
     where k.id = '27700000-0000-4000-8000-000000000101'
     for update of b nowait;
    return 'free';
  exception when lock_not_available then
    return 'locked';
  end;
  $f$;
$fn$);
select extensions.dblink_exec('prober', $fn$
  create or replace function pg_temp.visit_free()
  returns text language plpgsql as $f$
  begin
    perform 1 from public.booking_visits b
      join public.bookings k on k.visit_id = b.id
     where k.id = '27700000-0000-4000-8000-000000000101'
     for update of b nowait;
    return 'free';
  exception when lock_not_available then
    return 'locked';
  end;
  $f$;
$fn$);
select extensions.dblink_exec('prober', $fn$
  create or replace function pg_temp.bookings_free()
  returns text language plpgsql as $f$
  begin
    perform 1 from public.bookings
     where id in ('27700000-0000-4000-8000-000000000101',
                  '27700000-0000-4000-8000-000000000102')
     for update nowait;
    return 'free';
  exception when lock_not_available then
    return 'locked';
  end;
  $f$;
$fn$);
select extensions.dblink_exec('prober', $fn$
  create or replace function pg_temp.humans_free()
  returns text language plpgsql as $f$
  begin
    perform 1 from public.humans
     where id in ('27700000-0000-4000-8000-000000000010',
                  '27700000-0000-4000-8000-000000000020')
     order by id
     for update nowait;
    return 'free';
  exception when lock_not_available then
    return 'locked';
  end;
  $f$;
$fn$);

create temp table _pids (holder int, customer int);
insert into _pids
select h.pid, c.pid
  from extensions.dblink('holder', 'select pg_backend_pid()') h(pid int)
 cross join extensions.dblink('customer', 'select pg_backend_pid()') c(pid int);

-- Runs one customer command while the holder has the visit row (p_hold
-- 'visit') or the second booking (p_hold 'booking') locked, and returns
-- (blocked_on_holder, prober_result, command_result). The prober asks about
-- the visit's bookings (p_probe 'bookings'), the visit row ('visit'), or the
-- first booking and the visit together ('rest').
create or replace function pg_temp.probe(
  p_call text, p_hold text default 'visit', p_probe text default 'bookings')
returns table (blocked boolean, bookings text, outcome text)
language plpgsql as $$
declare
  v_deadline timestamptz;
  v_blocked boolean := false;
  v_bookings text;
  v_outcome text;
begin
  perform extensions.dblink_exec('holder', 'begin');
  if p_hold = 'visit' then
    perform h.x from extensions.dblink('holder', format(
      'select 1 from public.booking_visits where id = %L for update',
      (select id from _visit))) h(x int);
  elsif p_hold = 'winner_visit' then
    perform h.x from extensions.dblink('holder', format(
      'select 1 from public.booking_visits where id = %L for update',
      '27700000-0000-4000-8000-000000000022')) h(x int);
  else
    perform h.x from extensions.dblink('holder',
      $h$select 1 from public.bookings
          where id = '27700000-0000-4000-8000-000000000102' for update$h$) h(x int);
  end if;

  perform extensions.dblink_exec('customer', 'begin');
  if p_call = 'try_merge' then
    perform extensions.dblink_exec('customer',
      $c$set local request.jwt.claim.sub = '27700000-0000-4000-8000-000000000003'$c$);
    perform extensions.dblink_exec('customer',
      $c$set local request.jwt.claims = '{"sub":"27700000-0000-4000-8000-000000000003","role":"authenticated"}'$c$);
  else
    perform extensions.dblink_exec('customer',
      $c$set local request.jwt.claim.sub = '27700000-0000-4000-8000-000000000001'$c$);
    perform extensions.dblink_exec('customer',
      $c$set local request.jwt.claims = '{"sub":"27700000-0000-4000-8000-000000000001","role":"authenticated"}'$c$);
  end if;
  perform extensions.dblink_exec('customer', 'set local role authenticated');
  perform extensions.dblink_send_query('customer', format('select pg_temp.%s()', p_call));

  v_deadline := clock_timestamp() + interval '5 seconds';
  loop
    select exists (
      select 1 from pg_stat_activity a
       where a.pid = (select customer from _pids)
         and a.wait_event_type = 'Lock'
         and (select holder from _pids) = any (pg_blocking_pids(a.pid))
    ) into v_blocked;
    exit when v_blocked or clock_timestamp() >= v_deadline;
    perform pg_sleep(0.01);
  end loop;

  select r.res into v_bookings
    from extensions.dblink('prober', format('select pg_temp.%s_free()',
      case p_probe when 'visit' then 'visit' when 'rest' then 'rest'
                   when 'humans' then 'humans'
                   else 'bookings' end)) r(res text);

  perform extensions.dblink_exec('holder', 'rollback');

  v_deadline := clock_timestamp() + interval '5 seconds';
  loop
    exit when extensions.dblink_is_busy('customer') = 0;
    if clock_timestamp() >= v_deadline then
      perform extensions.dblink_cancel_query('customer');
      raise exception '% did not finish after the visit lock was released', p_call;
    end if;
    perform pg_sleep(0.01);
  end loop;
  select r.res into v_outcome
    from extensions.dblink_get_result('customer') r(res text);
  perform r.res from extensions.dblink_get_result('customer') r(res text);
  perform extensions.dblink_exec('customer', 'rollback');

  return query select v_blocked, v_bookings, v_outcome;
end;
$$;

create temp table _confirm as select * from pg_temp.probe('try_confirm');
create temp table _confirm_b as
  select * from pg_temp.probe('try_confirm', 'booking', 'rest');
create temp table _cancel as select * from pg_temp.probe('try_cancel');
create temp table _reschedule as select * from pg_temp.probe('try_reschedule');
select diag('cancel outcome: ' || coalesce((select outcome from _cancel), 'null')
            || ', reschedule outcome: ' || coalesce((select outcome from _reschedule), 'null'));

select ok((select blocked from _confirm),
  'the confirm waits while a visit command holds the visit');
select is((select bookings from _confirm), 'free',
  'while waiting for the visit the confirm holds none of its bookings, so a visit command can take them');
select is((select outcome from _confirm), 'Reconfirmed',
  'once the visit is released the confirm completes');

select ok((select blocked from _confirm_b),
  'the confirm waits while another write holds the second booking');
select is((select bookings from _confirm_b), 'free',
  'while waiting for that booking the confirm holds neither the first booking nor the visit');
select is((select outcome from _confirm_b), 'Reconfirmed',
  'once the booking is released the confirm completes');

select ok((select blocked from _cancel), 'customer cancellation blocks on the visit lock');
select is((select bookings from _cancel), 'locked',
  'the blocked cancellation holds the bookings while it waits for the visit (bookings, then visit)');
select is((select outcome from _cancel), '00000',
  'once the visit is released the cancellation completes');

select ok((select blocked from _reschedule), 'the customer reschedule blocks on the visit lock');
select is((select bookings from _reschedule), 'locked',
  'the blocked reschedule holds the bookings while it waits for the visit (bookings, then visit)');
select isnt((select outcome from _reschedule), '40P01',
  'the reschedule is not ended by a deadlock');

create temp table _merge_before as
select
  (select jsonb_agg(to_jsonb(h) order by h.id)
     from public.humans h
    where h.id in ('27700000-0000-4000-8000-000000000010',
                   '27700000-0000-4000-8000-000000000020')) as humans,
  (select jsonb_agg(to_jsonb(d) order by d.id)
     from public.dogs d
    where d.human_id = '27700000-0000-4000-8000-000000000010') as dogs,
  (select jsonb_agg(to_jsonb(b) order by b.id)
     from public.bookings b
    where b.id in ('27700000-0000-4000-8000-000000000101',
                   '27700000-0000-4000-8000-000000000102')) as bookings,
  (select jsonb_agg(to_jsonb(v) order by v.id)
     from public.booking_visits v
    where v.human_id = '27700000-0000-4000-8000-000000000010') as visits;

create temp table _merge_visit_locked as
  select * from pg_temp.probe('try_merge', 'visit', 'humans');
create temp table _merge_booking_locked as
  select * from pg_temp.probe('try_merge', 'booking', 'visit');
select diag('merge lock outcomes: visit='
            || coalesce((select outcome from _merge_visit_locked), 'null')
            || ', booking='
            || coalesce((select outcome from _merge_booking_locked), 'null'));

select ok(not (select blocked from _merge_visit_locked),
  'merge does not wait while a visit is locked');
select is((select outcome from _merge_visit_locked), 'P0001|merge_lock_conflict',
  'visit contention returns the stable retryable merge refusal');
select is((select bookings from _merge_visit_locked), 'free',
  'visit contention releases partial human locks');

select ok(not (select blocked from _merge_booking_locked),
  'merge does not wait while a booking is locked');
select is((select outcome from _merge_booking_locked), 'P0001|merge_lock_conflict',
  'booking contention returns the stable retryable merge refusal');
select is((select bookings from _merge_booking_locked), 'free',
  'booking contention releases the earlier visit lock');

create temp table _merge_winner_visit_locked as
  select * from pg_temp.probe('try_merge', 'winner_visit', 'humans');
select ok(not (select blocked from _merge_winner_visit_locked),
  'merge does not wait while a winner-side legacy visit is locked');
select is((select outcome from _merge_winner_visit_locked), 'P0001|merge_lock_conflict',
  'winner-side visit contention returns the stable retryable merge refusal');

select is(
  (select jsonb_build_object(
      'humans', (select jsonb_agg(to_jsonb(h) order by h.id)
                   from public.humans h
                  where h.id in ('27700000-0000-4000-8000-000000000010',
                                 '27700000-0000-4000-8000-000000000020')),
      'dogs', (select jsonb_agg(to_jsonb(d) order by d.id)
                 from public.dogs d
                where d.human_id = '27700000-0000-4000-8000-000000000010'),
      'bookings', (select jsonb_agg(to_jsonb(b) order by b.id)
                     from public.bookings b
                    where b.id in ('27700000-0000-4000-8000-000000000101',
                                   '27700000-0000-4000-8000-000000000102')),
      'visits', (select jsonb_agg(to_jsonb(v) order by v.id)
                   from public.booking_visits v
                  where v.human_id = '27700000-0000-4000-8000-000000000010'))),
  (select jsonb_build_object(
      'humans', humans, 'dogs', dogs, 'bookings', bookings, 'visits', visits)
     from _merge_before),
  'lock-contention refusals preserve both humans, dogs, bookings, and visits'
);

select extensions.dblink_disconnect('holder');
select extensions.dblink_disconnect('customer');
select extensions.dblink_disconnect('prober');

select extensions.dblink_exec('setup', (select sql from _cleanup));

select is(
  (select count(*) from public.bookings
    where id in ('27700000-0000-4000-8000-000000000101',
                 '27700000-0000-4000-8000-000000000102')),
  0::bigint,
  'committed fixtures are removed'
);

create or replace function pg_temp.fixture_human_rows()
returns bigint language plpgsql as $$
declare
  r record;
  v_n bigint;
  v_total bigint := 0;
begin
  for r in
    select c.table_schema, c.table_name
      from information_schema.columns c
      join information_schema.tables t
        on t.table_schema = c.table_schema and t.table_name = c.table_name
     where c.table_schema in ('public', 'smarter_dog_private')
       and t.table_type = 'BASE TABLE'
       and c.column_name = 'human_id'
  loop
    execute format('select count(*) from %I.%I where human_id = $1',
                   r.table_schema, r.table_name)
      into v_n using '27700000-0000-4000-8000-000000000010'::uuid;
    v_total := v_total + v_n;
  end loop;
  return v_total + (select count(*) from public.humans
                     where id = '27700000-0000-4000-8000-000000000010');
end;
$$;

select is(
  pg_temp.fixture_human_rows(),
  0::bigint,
  'no row is left for the fixture customer, the booking lineage included'
);

select extensions.dblink_disconnect('setup');

select * from finish();
rollback;
