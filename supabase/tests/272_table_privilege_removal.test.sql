-- AE-01 (#1346) F1: 20261207200000_revoke_unneeded_table_privileges.sql.
-- anon holds no table privilege; authenticated holds no TRUNCATE, TRIGGER or
-- REFERENCES; everything the app relies on is untouched.

begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

select is(
  (select count(*)
     from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p', 'v', 'm', 'f')
      and has_table_privilege(
            'anon', c.oid,
            'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')),
  0::bigint,
  'anon holds no privilege on any public table or view'
);

select is(
  (select count(*)
     from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p')
      and has_table_privilege('authenticated', c.oid, 'TRUNCATE, REFERENCES, TRIGGER')),
  0::bigint,
  'authenticated holds no TRUNCATE, REFERENCES or TRIGGER on any public table'
);

select ok(
  has_table_privilege('authenticated', 'public.bookings', 'SELECT')
  and has_table_privilege('authenticated', 'public.bookings', 'INSERT')
  and has_table_privilege('authenticated', 'public.bookings', 'UPDATE')
  and has_table_privilege('authenticated', 'public.bookings', 'DELETE'),
  'authenticated keeps SELECT, INSERT, UPDATE and DELETE on bookings (RLS still governs rows)'
);

select ok(
  has_table_privilege('authenticated', 'public.humans', 'SELECT')
  and has_table_privilege('authenticated', 'public.dogs', 'SELECT'),
  'authenticated keeps SELECT on humans and dogs'
);

select ok(
  has_table_privilege('service_role', 'public.bookings', 'TRUNCATE')
  or has_table_privilege('service_role', 'public.bookings', 'SELECT'),
  'service_role is untouched'
);

select ok(
  has_function_privilege('anon', 'public.get_public_open_days()', 'EXECUTE')
  and has_function_privilege('anon', 'public.get_public_salon_facts()', 'EXECUTE')
  and has_function_privilege('anon', 'public.booking_policy_runtime()', 'EXECUTE'),
  'the public read RPCs stay executable by anon'
);

-- A table created after the migration does not inherit the removed privileges.
create table public.ae01_probe (id int);
select is(
  (select has_table_privilege('anon', 'public.ae01_probe',
            'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')),
  false,
  'a new table gives anon nothing by default'
);
select is(
  (select has_table_privilege('authenticated', 'public.ae01_probe', 'TRUNCATE, REFERENCES, TRIGGER')),
  false,
  'a new table gives authenticated no TRUNCATE, REFERENCES or TRIGGER by default'
);

set local role anon;
select throws_ok(
  $$ select count(*) from public.bookings $$,
  '42501',
  null,
  'anon reading bookings is refused by privilege, not just by RLS'
);
select throws_ok(
  $$ select count(*) from public.dogs $$,
  '42501', null, 'anon cannot read customer dogs'
);
select throws_ok(
  $$ select public.current_customer_booking_rules() $$,
  '42501', null, 'anon cannot execute customer booking rules'
);
reset role;

select * from finish();
rollback;
