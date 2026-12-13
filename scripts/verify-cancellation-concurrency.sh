#!/usr/bin/env bash
# Disposable local Supabase only. Run after the cancellation migration.
set -euo pipefail
[[ "${CONCURRENCY_LOCAL_STACK_CONFIRMED:-}" = 1 ]] || exit 2
db=(psql -XqAt -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 54322 -U postgres -d postgres)
export PGPASSWORD=postgres
booking=$("${db[@]}" -c 'select gen_random_uuid()')
recipient=$("${db[@]}" -c 'select gen_random_uuid()')
dog=$("${db[@]}" -c 'select gen_random_uuid()')
event=$("${db[@]}" -c 'select gen_random_uuid()')
"${db[@]}" <<SQL
begin;
set local session_replication_role = replica;
insert into public.humans(id,name,surname) values ('$recipient','Synthetic','Race');
insert into public.dogs(id,name,breed,size,human_id) values ('$dog','Test','Poodle','small','$recipient');
insert into public.bookings(id,dog_id,booking_date,slot,service,size,status,cancellation_event_id)
values ('$booking','$dog','2099-01-06','09:00','full-groom','small','Cancelled','$event');
commit;
SQL
cleanup_fixture() {
  "${db[@]}" <<SQL
begin;
set local session_replication_role = replica;
delete from public.notification_log where booking_id='$booking';
delete from public.bookings where id='$booking';
delete from public.dogs where id='$dog';
delete from public.humans where id='$recipient';
commit;
SQL
}
trap cleanup_fixture EXIT
claim="insert into public.notification_log(booking_id,human_id,cancellation_event_id,channel,trigger_type)
 values ('$booking','$recipient','$event','sms',"
"${db[@]}" <<SQL &
begin;
$claim 'cancelled');
select pg_sleep(2) /* $booking */;
update public.notification_log set status='failed',error_message='outcome unknown: timeout' where booking_id='$booking';
commit;
SQL
writer=$!
for attempt in {1..40}; do
  ready=$("${db[@]}" -c "select count(*) from pg_stat_activity where wait_event='PgSleep' and query like '%$booking%'")
  [[ "$ready" = 1 ]] && break
  sleep 0.03
done
[[ "$ready" = 1 ]]
if error=$("${db[@]}" -c "$claim 'cancelled_sms_fallback');" 2>&1); then
  echo "Second claimant unexpectedly succeeded" >&2
  exit 1
fi
wait "$writer"
[[ "$error" = *cancellation_recipient_claim* ]]
[[ $("${db[@]}" -c "select count(*) from public.notification_log where booking_id='$booking' and error_message like 'outcome unknown:%'") = 1 ]]
echo 'Concurrent SMS fallback blocked through uncertain finalisation.'
