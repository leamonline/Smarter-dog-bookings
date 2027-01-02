-- ============================================================
-- A customer's breed change goes to staff when it questions a known size
--
-- Size decides seats and price, and staff are the authority on it
-- (docs/dog-size-confirmation.md). A customer's breed change either leaves a
-- known size alone (the new breed is the same size) or clears it, which puts
-- the dog in the existing "Confirm size" queue. It never replaces one size
-- with another.
--
-- The size that was cleared is kept in dogs.size_before_breed_change, so:
--   * staff see it in the to-do and on the dog card;
--   * a second breed change is still judged against it;
--   * putting the original breed back restores it.
-- It is only meaningful while dogs.size is null.
--
-- A dog that has never had a size is unchanged: a recognised breed gives one.
-- Existing dogs and bookings are not touched.
-- ============================================================

alter table public.dogs add column size_before_breed_change text
  constraint dogs_size_before_breed_change_check
  check (size_before_breed_change is null or size_before_breed_change in ('small', 'medium', 'large'));

comment on column public.dogs.size_before_breed_change is
  'The size on record when a customer''s breed change sent it back to staff. Only meaningful while size is null. Never used for capacity or price.';

-- ── 1. The customer's edit ──────────────────────────────────
create or replace function public.update_customer_dog(
  p_dog_id uuid,
  p_name text,
  p_breed text default null,
  p_size text default null,
  p_dob text default null
)
returns table (
  id uuid,
  name text,
  breed text,
  size text,
  reported_size text,
  dob text,
  human_id uuid
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_my_id uuid;
  v_dog public.dogs%rowtype;
  v_name text := nullif(trim(coalesce(p_name, '')), '');
  v_breed text := nullif(trim(coalesce(p_breed, '')), '');
  v_size text := nullif(trim(lower(coalesce(p_size, ''))), '');
  v_dob text := nullif(trim(coalesce(p_dob, '')), '');
  v_breed_size text;
  v_known_size text;
  v_new_size text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select h.id into v_my_id
  from public.humans h
  where h.customer_user_id = v_uid
  limit 1
  for update;

  if v_my_id is null then
    raise exception 'no_linked_human' using errcode = '28000';
  end if;

  select * into v_dog
  from public.dogs d
  where d.id = p_dog_id and d.human_id = v_my_id
  limit 1
  for update;

  if v_dog.id is null then
    raise exception 'dog_not_found' using errcode = '42704';
  end if;

  if v_name is null then
    raise exception 'name_required' using errcode = '22023';
  end if;

  if v_size is not null and v_size not in ('small', 'medium', 'large') then
    raise exception 'invalid_size' using errcode = '22023';
  end if;

  -- The size staff are working from: the one on record, or the one an earlier
  -- breed change sent back to them.
  v_known_size := coalesce(v_dog.size, v_dog.size_before_breed_change);
  v_breed_size := public.derive_canonical_dog_size(v_breed);
  v_new_size := case
    when lower(btrim(coalesce(v_dog.breed, ''))) = lower(btrim(coalesce(v_breed, '')))
      then v_dog.size
    when v_known_size is null or v_breed_size = v_known_size
      then v_breed_size
    -- Anything else questions a known size. Only staff can answer that.
    else null
  end;

  update public.dogs d
  set name = v_name,
      breed = v_breed,
      size = v_new_size,
      size_before_breed_change = case when v_new_size is null then v_known_size end,
      reported_size = v_size,
      dob = v_dob
  where d.id = p_dog_id
    and d.human_id = v_my_id
  returning d.* into v_dog;

  if not found then
    raise exception 'dog_not_found' using errcode = '42704';
  end if;

  return query
    select v_dog.id, v_dog.name, v_dog.breed, v_dog.size,
           v_dog.reported_size, v_dog.dob, v_dog.human_id;
end;
$$;

revoke all on function public.update_customer_dog(uuid, text, text, text, text) from public;
revoke all on function public.update_customer_dog(uuid, text, text, text, text) from anon;
revoke all on function public.update_customer_dog(uuid, text, text, text, text) from authenticated;
grant execute on function public.update_customer_dog(uuid, text, text, text, text) to authenticated;

-- ── 2. The to-do names the earlier size ─────────────────────
create or replace function public.dog_size_check_todo_text(
  p_dog_name text,
  p_breed text,
  p_owner text,
  p_reported text,
  p_size_before text
)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select 'Confirm size: ' || coalesce(nullif(btrim(p_dog_name), ''), 'a dog')
    || coalesce(' (' || nullif(btrim(p_breed), '') || ')', '')
    || ' — ' || coalesce(nullif(btrim(p_owner), ''), 'the owner')
    || case
         when p_reported is not null then ' thinks ' || p_reported
         else ' gave no estimate'
       end
    || coalesce('. They were ' || p_size_before || ' before the breed was changed', '')
    || '. They can''t book online until it''s set.';
$$;

comment on function public.dog_size_check_todo_text(text, text, text, text, text) is
  'Internal. The wording of a "Confirm size" to-do, shared by the writer and the refresher.';

revoke all on function public.dog_size_check_todo_text(text, text, text, text, text) from public;
revoke all on function public.dog_size_check_todo_text(text, text, text, text, text) from anon;
revoke all on function public.dog_size_check_todo_text(text, text, text, text, text) from authenticated;

create or replace function public.raise_dog_size_check_todo(
  p_dog_id uuid,
  p_expected_human_id uuid default null
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dog_name text;
  v_breed text;
  v_size text;
  v_reported text;
  v_size_before text;
  v_archived timestamptz;
  v_human_id uuid;
  v_owner text;
  v_approved timestamptz;
begin
  select d.name, d.breed, d.size, d.reported_size, d.size_before_breed_change,
         d.archived_at, d.human_id,
         concat_ws(' ', btrim(h.name), btrim(h.surname)),
         h.approved_at
  into v_dog_name, v_breed, v_size, v_reported, v_size_before,
       v_archived, v_human_id, v_owner, v_approved
  from public.dogs d
  join public.humans h on h.id = d.human_id
  where d.id = p_dog_id
  for update of d;

  if not found or v_size is not null or v_archived is not null or v_approved is null
     or (p_expected_human_id is not null and v_human_id is distinct from p_expected_human_id) then
    return false;
  end if;

  insert into public.salon_todos (text, done, kind, human_id, dog_id, sort_order)
  values (
    public.dog_size_check_todo_text(v_dog_name, v_breed, v_owner, v_reported, v_size_before),
    false, 'general', v_human_id, p_dog_id,
    coalesce((select max(t.sort_order) from public.salon_todos t), -1) + 1
  )
  on conflict (dog_id) where dog_id is not null and done = false
  do update set text = excluded.text, human_id = excluded.human_id, updated_at = now();
  return true;
end;
$$;

revoke all on function public.raise_dog_size_check_todo(uuid, uuid) from public;
revoke all on function public.raise_dog_size_check_todo(uuid, uuid) from anon;
revoke all on function public.raise_dog_size_check_todo(uuid, uuid) from authenticated;

create or replace function public.refresh_dog_size_check_todo(p_dog_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dog_name text;
  v_breed text;
  v_reported text;
  v_size_before text;
  v_human_id uuid;
  v_owner text;
begin
  select d.name, d.breed, d.reported_size, d.size_before_breed_change, d.human_id,
         concat_ws(' ', btrim(h.name), btrim(h.surname))
  into v_dog_name, v_breed, v_reported, v_size_before, v_human_id, v_owner
  from public.dogs d
  join public.humans h on h.id = d.human_id
  where d.id = p_dog_id
  for update of d;
  -- The dog lock (already held when called from the dog trigger; taken after
  -- the owner row when called from the owner-rename trigger) means a
  -- concurrent owner move is waited for, so the human_id written is current.

  if not found then
    return false;
  end if;

  -- An UPDATE, not an upsert: a row ticked off concurrently is re-checked
  -- after its lock is released, no longer matches done = false, and is left
  -- alone. Nothing is ever inserted here.
  update public.salon_todos
  set text = public.dog_size_check_todo_text(v_dog_name, v_breed, v_owner, v_reported, v_size_before),
      human_id = v_human_id,
      updated_at = now()
  where dog_id = p_dog_id and done = false;
  return found;
end;
$$;

revoke all on function public.refresh_dog_size_check_todo(uuid) from public;
revoke all on function public.refresh_dog_size_check_todo(uuid) from anon;
revoke all on function public.refresh_dog_size_check_todo(uuid) from authenticated;

-- Nothing calls the four-argument wording any more.
drop function public.dog_size_check_todo_text(text, text, text, text);
