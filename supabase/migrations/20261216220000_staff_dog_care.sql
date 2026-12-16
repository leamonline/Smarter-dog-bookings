-- These records are never copied into fields visible to customers or reply generation.
-- Source IDs record provenance without coupling welfare history to message retention.
create table public.staff_dog_care (
  id uuid primary key default gen_random_uuid(),
  dog_id uuid not null references public.dogs(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete cascade,
  source_message_id uuid not null,
  kind text not null check (kind in ('grooming', 'welfare')),
  body text not null check (char_length(body) between 1 and 500 and body ~ '[^[:space:]]'),
  created_at timestamptz not null default now(),
  created_by uuid not null default auth.uid(),
  check (kind <> 'welfare' or booking_id is null),
  unique (dog_id, source_message_id, kind)
);
create index staff_dog_care_booking on public.staff_dog_care (booking_id) where booking_id is not null;

alter table public.staff_dog_care enable row level security;
revoke all on public.staff_dog_care from public, anon, authenticated;
grant select, delete on public.staff_dog_care to authenticated;
grant insert (dog_id, booking_id, source_message_id, kind, body) on public.staff_dog_care to authenticated;

create policy staff_read_care on public.staff_dog_care for select
  to authenticated using ((select public.is_staff()));
create policy staff_remove_care on public.staff_dog_care for delete
  to authenticated using ((select public.is_staff()));
create policy staff_approve_care on public.staff_dog_care for insert
  to authenticated with check (
    (select public.is_staff())
    and exists (
      select 1 from public.dogs d
      where d.id = staff_dog_care.dog_id and d.archived_at is null
        and (exists (
          select 1 from public.whatsapp_messages m
          join public.whatsapp_conversations c on c.id = m.conversation_id
          where m.id = staff_dog_care.source_message_id and m.direction = 'inbound'
            and c.human_id = d.human_id
        ) or exists (
          select 1 from public.app_messages m
          join public.app_conversations c on c.id = m.conversation_id
          where m.id = staff_dog_care.source_message_id and m.sender = 'customer'
            and c.human_id = d.human_id
        ))
    )
    and (booking_id is null or exists (
      select 1 from public.bookings b
      where b.id = staff_dog_care.booking_id and b.dog_id = staff_dog_care.dog_id
        and b.booking_date >= (now() at time zone 'Europe/London')::date
        and b.status in ('Booked', 'Reconfirmed', 'Arrived', 'Ready for collection')
    ))
  );
