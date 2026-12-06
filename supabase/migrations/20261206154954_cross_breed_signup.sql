-- Keep signup photographs off directory queries. Staff read them during review.
create table public.signup_dog_photos (
  dog_id uuid primary key references public.dogs(id) on delete cascade,
  photo text not null
);
alter table public.signup_dog_photos enable row level security;
revoke all on public.signup_dog_photos from public, anon, authenticated;
grant select on public.signup_dog_photos to authenticated;
create policy staff_read_signup_dog_photos on public.signup_dog_photos
  for select to authenticated using ((select public.is_staff()));

create or replace function public.submit_customer_signup(p_owner jsonb, p_dogs jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := (select auth.uid());
  v_human public.humans%rowtype;
  v_name text;
  v_surname text;
  v_address text;
  v_elem jsonb;
  v_breed text;
  v_existing_id uuid;
  v_dog_id uuid;
  v_parents text[];
  v_photo text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select * into v_human
  from public.humans h
  where h.customer_user_id = v_uid
  limit 1
  for update;

  if v_human.id is null then
    raise exception 'No account is linked to set up' using errcode = '28000';
  end if;

  if v_human.source is distinct from 'self_signup'
     or v_human.approved_at is not null
     or v_human.signup_submitted_at is not null then
    raise exception 'signup_not_pending' using errcode = 'P0001';
  end if;

  v_name := trim(coalesce(p_owner->>'name', ''));
  v_surname := trim(coalesce(p_owner->>'surname', ''));
  v_address := trim(coalesce(p_owner->>'address', ''));
  if v_name = '' or v_surname = '' or v_address = '' then
    raise exception 'Please give your name and address.' using errcode = 'P0001';
  end if;

  if p_dogs is null
     or jsonb_typeof(p_dogs) <> 'array'
     or jsonb_array_length(p_dogs) < 1 then
    raise exception 'Please tell us about at least one dog.' using errcode = 'P0001';
  end if;

  -- The typed name belongs to a record already on the books? That is almost
  -- always the same person on a new number. Keep the placeholder name, save
  -- everything else exactly as a normal signup would, and point the shell at
  -- the record it claims so staff can link rather than re-key.
  select h.id into v_existing_id
  from public.humans h
  where h.name = v_name
    and h.surname = v_surname
    and h.id <> v_human.id
  order by (h.source is distinct from 'self_signup') desc, h.created_at asc, h.id asc
  limit 1;

  if v_existing_id is null then
    update public.humans h
    set name = v_name,
        surname = v_surname,
        address = v_address,
        postcode = nullif(trim(coalesce(p_owner->>'postcode', '')), ''),
        email = nullif(trim(coalesce(p_owner->>'email', '')), ''),
        sms = coalesce((p_owner->>'sms')::boolean, false),
        whatsapp = coalesce((p_owner->>'whatsapp')::boolean, false),
        heard_about_us = nullif(trim(coalesce(p_owner->>'heard_about_us', '')), ''),
        policies_accepted_at = now(),
        policies_version = nullif(trim(coalesce(p_owner->>'policies_version', '')), ''),
        signup_submitted_at = now()
    where h.id = v_human.id;
  else
    update public.humans h
    set address = v_address,
        postcode = nullif(trim(coalesce(p_owner->>'postcode', '')), ''),
        email = nullif(trim(coalesce(p_owner->>'email', '')), ''),
        sms = coalesce((p_owner->>'sms')::boolean, false),
        whatsapp = coalesce((p_owner->>'whatsapp')::boolean, false),
        heard_about_us = nullif(trim(coalesce(p_owner->>'heard_about_us', '')), ''),
        policies_accepted_at = now(),
        policies_version = nullif(trim(coalesce(p_owner->>'policies_version', '')), ''),
        signup_submitted_at = now(),
        claims_human_id = v_existing_id
    where h.id = v_human.id;
  end if;

  for v_elem in select * from jsonb_array_elements(p_dogs) loop
    v_breed := trim(coalesce(v_elem->>'breed', ''));
    if trim(coalesce(v_elem->>'name', '')) = '' or v_breed = '' then
      raise exception 'Each dog needs a name and breed.' using errcode = 'P0001';
    end if;

    v_photo := null;
    if lower(v_breed) = 'cross breed' then
      select array_agg(parent order by position) into v_parents
      from (
        select min(trim(value)) as parent, min(ord) as position
        from jsonb_array_elements_text(
          case when jsonb_typeof(v_elem->'parents') = 'array' then v_elem->'parents' else '[]'::jsonb end
        ) with ordinality as p(value, ord)
        where public.canonical_single_breed_size(value) is not null
        group by lower(trim(value))
      ) parents;
      if cardinality(v_parents) >= 2 then
        v_breed := array_to_string(v_parents, ' x ');
      else
        v_photo := v_elem->>'signup_photo';
        if coalesce(v_elem->>'size', '') not in ('small', 'medium', 'large')
           or v_photo is null or length(v_photo) > 2796227
           or left(v_photo, 27) <> 'data:image/jpeg;base64,/9j/'
           or right(encode(decode(substr(v_photo, 24), 'base64'), 'hex'), 4) <> 'ffd9' then
          raise exception 'Choose two breeds or supply a photograph and estimated size.';
        end if;
      end if;
    end if;

    insert into public.dogs (
      human_id, name, breed, reported_size, size, sex, dob,
      microchip, neutered, vet, colour, groom_notes, alerts
    ) values (
      v_human.id,
      trim(v_elem->>'name'),
      v_breed,
      nullif(trim(lower(coalesce(v_elem->>'size', ''))), ''),
      public.derive_canonical_dog_size(v_breed),
      nullif(trim(lower(coalesce(v_elem->>'sex', ''))), ''),
      nullif(trim(coalesce(v_elem->>'dob', '')), ''),
      nullif(trim(coalesce(v_elem->>'microchip', '')), ''),
      (v_elem->>'neutered')::boolean,
      nullif(trim(coalesce(v_elem->>'vet', '')), ''),
      nullif(trim(coalesce(v_elem->>'colour', '')), ''),
      coalesce(trim(v_elem->>'groom_notes'), ''),
      coalesce(
        array(
          select jsonb_array_elements_text(
            case
              when jsonb_typeof(v_elem->'alerts') = 'array' then v_elem->'alerts'
              else '[]'::jsonb
            end
          )
        ),
        '{}'::text[]
      )
    ) returning id into v_dog_id;
    if v_photo is not null then
      insert into public.signup_dog_photos (dog_id, photo) values (v_dog_id, v_photo);
    end if;
  end loop;

  -- Only a boolean goes back: the customer typed the name themselves, but
  -- nothing about the claimed record is disclosed.
  return jsonb_build_object('claims_existing', v_existing_id is not null);
end;
$$;
