-- A customer's breed edit never swaps one dog size for another
-- (migration 20270102030000_customer_breed_change_size_review).
--
-- The size staff have on record decides seats and price, so a breed edit may
-- keep it or send it back to staff, never replace it. Asserts saved rows.
-- Synthetic fixtures are rolled back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

-- Customers cannot read these tables, so checks read through these instead.
create function pg_temp.saved_size(p_dog text) returns text
  language sql stable security definer as
  $$ select coalesce(size, 'none') from public.dogs where name = p_dog $$;
create function pg_temp.open_todos(p_dog text) returns bigint
  language sql stable security definer as
  $$ select count(*) from public.salon_todos t join public.dogs d on d.id = t.dog_id
     where d.name = p_dog and not t.done $$;
create function pg_temp.open_text(p_dog text) returns text
  language sql stable security definer as
  $$ select t.text from public.salon_todos t join public.dogs d on d.id = t.dog_id
     where d.name = p_dog and not t.done $$;
-- The edit a customer makes: new breed, and their own idea of the size.
create function pg_temp.change_breed(p_dog text, p_breed text, p_says text) returns text
  language plpgsql as $$
declare v_id uuid; v_size text;
begin
  select id into v_id from pg_temp.dog_ids where name = p_dog;
  select u.size into v_size
  from public.update_customer_dog(v_id, p_dog, p_breed, p_says, null) u;
  return coalesce(v_size, 'none');
end $$;

insert into auth.users (id) values ('30600000-0000-4000-8000-000000000011');
insert into public.humans (
  id, name, surname, address, customer_user_id, source, approved_at,
  policies_accepted_at, policies_version
) values
  ('30600000-0000-4000-8000-000000000010', 'Breed', 'Owner', '1 Test Street',
   '30600000-0000-4000-8000-000000000011', 'existing', now(), now(), '2027-01-test');
insert into public.dogs (id, name, breed, size, human_id) values
  ('30600000-0000-4000-8000-000000000101', 'Shrink',  'Golden Retriever', 'large',  '30600000-0000-4000-8000-000000000010'),
  ('30600000-0000-4000-8000-000000000102', 'Grow',    'Chihuahua',        'small',  '30600000-0000-4000-8000-000000000010'),
  ('30600000-0000-4000-8000-000000000103', 'Steps',   'Golden Retriever', 'large',  '30600000-0000-4000-8000-000000000010'),
  ('30600000-0000-4000-8000-000000000104', 'Same',    'Golden Retriever', 'large',  '30600000-0000-4000-8000-000000000010'),
  ('30600000-0000-4000-8000-000000000105', 'Typo',    'Pug',              'small',  '30600000-0000-4000-8000-000000000010'),
  ('30600000-0000-4000-8000-000000000106', 'Unsized', 'Mystery Hound',    null,     '30600000-0000-4000-8000-000000000010'),
  ('30600000-0000-4000-8000-000000000107', 'Judged',  'Golden Retriever', 'medium', '30600000-0000-4000-8000-000000000010'),
  ('30600000-0000-4000-8000-000000000108', 'Blank',   'Golden Retriever', 'large',  '30600000-0000-4000-8000-000000000010');
create temporary table dog_ids as
  select id, name from public.dogs where human_id = '30600000-0000-4000-8000-000000000010';
grant select on dog_ids to authenticated;

select set_config('request.jwt.claims',
  '{"sub":"30600000-0000-4000-8000-000000000011","role":"authenticated"}', true);
set local role authenticated;

-- ── A breed that is normally smaller ────────────────────────
select is(pg_temp.change_breed('Shrink', 'Chihuahua', 'small'), 'none',
  'a large dog relabelled as a small breed waits for staff, and the customer is told so');
select is(pg_temp.saved_size('Shrink'), 'none',
  'the small size is not saved');
select is(pg_temp.open_todos('Shrink'), 1::bigint,
  'staff are asked to confirm the size');
select is(pg_temp.open_text('Shrink'),
  'Confirm size: Shrink (Chihuahua) — Breed Owner thinks small. They were large before the breed was changed. They can''t book online until it''s set.',
  'the request says what the dog was before');
select throws_ok(
  $$ select public.create_customer_booking_group(
       jsonb_build_array(jsonb_build_object(
         'dog_id', '30600000-0000-4000-8000-000000000101',
         'slot', '09:00', 'service', 'full-groom', 'size', 'small'
       )),
       (date_trunc('week', current_date) + interval '7 days')::date
     ) $$,
  '22023', 'dog_size_unconfirmed',
  'the relabelled dog cannot be booked as small meanwhile');

-- ── A breed that is normally larger ─────────────────────────
select is(pg_temp.change_breed('Grow', 'Golden Retriever', 'large'), 'none',
  'a small dog relabelled as a large breed also waits for staff');
select matches(pg_temp.open_text('Grow'), 'They were small before the breed was changed',
  'staff can see it was small');

-- ── Two breed changes in a row ──────────────────────────────
select is(pg_temp.change_breed('Steps', 'Golden thing', 'small'), 'none',
  'an unrecognised breed sends the size back to staff');
select is(pg_temp.change_breed('Steps', 'Chihuahua', 'small'), 'none',
  'then choosing a small breed still does not set a size');
select is(pg_temp.open_todos('Steps'), 1::bigint,
  'the request stays open instead of ticking itself off');
select matches(pg_temp.open_text('Steps'), 'They were large before the breed was changed',
  'and still says the dog was large');

-- ── Edits that do not question the size leave it alone ──────
select is(pg_temp.change_breed('Same', 'Labrador', 'large'), 'large',
  'a breed of the same size keeps the size');
select is(pg_temp.open_todos('Same'), 0::bigint,
  'and asks staff nothing');
select is(pg_temp.change_breed('Judged', 'golden retriever', 'large'), 'medium',
  'the same breed in other letters keeps a size staff judged differently');

-- ── A typing slip puts itself right ─────────────────────────
select is(pg_temp.change_breed('Typo', 'Pugg', 'small'), 'none',
  'a mistyped breed sends the size back to staff');
select is(pg_temp.change_breed('Typo', 'Pug', 'small'), 'small',
  'correcting it restores the size the dog had');
select is(pg_temp.open_todos('Typo'), 0::bigint,
  'and closes the request');

-- ── A dog never sized is unchanged by all this ──────────────
select is(pg_temp.change_breed('Unsized', 'Pug', 'small'), 'small',
  'a dog that never had a size still takes it from a recognised breed');

-- ── Removing the breed ──────────────────────────────────────
select is(pg_temp.change_breed('Blank', '', 'small'), 'none',
  'removing the breed sends the size back to staff');

-- ── Staff settle it ─────────────────────────────────────────
reset role;
select set_config('request.jwt.claims', '', true);
update public.humans set surname = 'Renamed' where id = '30600000-0000-4000-8000-000000000010';
select is(pg_temp.open_text('Shrink'),
  'Confirm size: Shrink (Chihuahua) — Breed Renamed thinks small. They were large before the breed was changed. They can''t book online until it''s set.',
  'an owner rename keeps the earlier size in the request');
update public.dogs set size = 'medium' where name = 'Shrink';
select is(pg_temp.open_todos('Shrink'), 0::bigint, 'staff setting the size closes the request');

select set_config('request.jwt.claims',
  '{"sub":"30600000-0000-4000-8000-000000000011","role":"authenticated"}', true);
set local role authenticated;
select is(pg_temp.change_breed('Shrink', 'Golden Retriever', 'large'), 'none',
  'a later breed change is judged against the size staff chose, not the older one');
select matches(pg_temp.open_text('Shrink'), 'They were medium before the breed was changed',
  'and the request names the size staff chose');

reset role;
select ok(
  not has_function_privilege('authenticated', 'public.dog_size_check_todo_text(text,text,text,text,text)', 'execute')
  and not has_function_privilege('anon', 'public.update_customer_dog(uuid,text,text,text,text)', 'execute')
  and has_function_privilege('authenticated', 'public.update_customer_dog(uuid,text,text,text,text)', 'execute'),
  'who may call the functions is unchanged');

select * from finish();
rollback;
