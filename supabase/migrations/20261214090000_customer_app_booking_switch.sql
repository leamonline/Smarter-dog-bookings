-- The server-side switch for booking in the iPhone app.
--
-- The app's own switches are fixed when a build is made. This switch lets the
-- owner open in-app booking to named customers, then to everyone, and close it
-- again in minutes without shipping a build. It only decides what the app
-- SHOWS: a customer who is switched off sees the website link instead of the
-- confirm button. It is not a booking gate. create_customer_booking_group and
-- the three BEFORE INSERT gates are unchanged and stay the authority, and any
-- approved customer can already book the same way on the website.
--
-- Off by default. Applying this migration changes nothing for anyone.
--
--   mode 'off'      nobody books in the app (the default)
--   mode 'named'    only customers listed in app_booking_testers
--   mode 'everyone' every signed-in customer
--
-- There is no app or website screen for this yet. The owner changes it with
-- SQL, which is a production write and needs their approval each time.

create table if not exists public.app_booking_access (
  singleton boolean primary key default true check (singleton),
  mode text not null default 'off' check (mode in ('off', 'named', 'everyone')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

insert into public.app_booking_access(singleton) values (true)
on conflict (singleton) do nothing;

create table if not exists public.app_booking_testers (
  human_id uuid primary key references public.humans(id) on delete cascade,
  note text check (note is null or length(note) <= 200),
  added_at timestamptz not null default now(),
  added_by uuid references auth.users(id) on delete set null
);

-- No customer or staff policy: neither table is read or written through the
-- Data API. The function below is the only reader.
alter table public.app_booking_access enable row level security;
alter table public.app_booking_testers enable row level security;
revoke all on public.app_booking_access from public, anon, authenticated;
revoke all on public.app_booking_testers from public, anon, authenticated;

-- True when the signed-in customer may book in the app. False for anyone
-- signed out, anyone without a linked customer record in 'named' mode, and
-- everyone when the singleton row is missing.
create or replace function public.customer_app_booking_enabled()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select case a.mode
      when 'everyone' then auth.uid() is not null
      when 'named' then exists (
        select 1
          from public.app_booking_testers t
          join public.humans h on h.id = t.human_id
         where h.customer_user_id = auth.uid()
      )
      else false
    end
      from public.app_booking_access a
     where a.singleton
  ), false);
$$;

revoke all on function public.customer_app_booking_enabled() from public;
revoke all on function public.customer_app_booking_enabled() from anon;
revoke all on function public.customer_app_booking_enabled() from authenticated;
grant execute on function public.customer_app_booking_enabled() to authenticated;
