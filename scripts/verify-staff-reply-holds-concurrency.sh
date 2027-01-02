#!/usr/bin/env bash
# Staff reply holds (#1694): real connections racing each other. Disposable
# local Supabase only, synthetic customers. Nothing is sent.
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/postgres-concurrency-driver.sh"
concurrency_init_local_supabase "Staff reply holds concurrency" "$REPO_ROOT"
sql() { "$CONCURRENCY_PSQL_BIN" -XqAt -v ON_ERROR_STOP=1 -c "$1"; }

id() { printf '60202020-0000-4000-8000-%012d' "$1"; }
staff="$(id 90)"
OUT="$(mktemp -d)"
[[ "$(sql "select enabled_at is null from smarter_dog_private.staff_reply_hold_settings")" == t ]] \
  || { echo 'Holds are already switched on in this database; refusing to run.' >&2; exit 1; }
# Fails on a fixture collision, without clearing rows that were already there.
sql "begin;
set local session_replication_role = replica;
insert into auth.users (id) values ('$staff');
insert into public.staff_profiles (user_id, role, display_name) values ('$staff', 'staff', 'Race Staff');
insert into public.humans (id, name, surname, phone) values
  ('$(id 1)','Synthetic','Race one','07700 900621'), ('$(id 2)','Synthetic','Race two','07700 900622'),
  ('$(id 3)','Synthetic','Race three','07700 900623'), ('$(id 4)','Synthetic','Race four','07700 900625');
insert into public.dogs (id, name, breed, size, human_id) values ('$(id 31)','Race dog','Mixed','small','$(id 4)');
insert into public.whatsapp_conversations (id, phone_e164, channel, human_id) values
  ('$(id 11)','+447700900621','whatsapp','$(id 1)'),
  ('$(id 13)','+447700900624','whatsapp',null), ('$(id 14)','+447700900624','sms',null);
update smarter_dog_private.staff_reply_hold_settings set enabled_at = now() - interval '1 day';
commit;"
cleanup() {
  sql "begin;
    update smarter_dog_private.staff_reply_hold_settings set enabled_at = null;
    delete from smarter_dog_private.staff_reply_attempts where staff_user_id = '$staff';
    delete from public.whatsapp_conversations where id in ('$(id 11)','$(id 13)','$(id 14)');
    delete from public.dogs where id = '$(id 31)';
    delete from public.humans where id in ('$(id 1)','$(id 2)','$(id 3)','$(id 4)');
    delete from public.staff_profiles where user_id = '$staff';
    delete from auth.users where id = '$staff';
    commit;" >/dev/null
  rm -rf "$OUT"
}
trap cleanup EXIT
reset() {
  sql "delete from smarter_dog_private.staff_reply_attempts where staff_user_id = '$staff';
    update public.whatsapp_conversations set human_id = null where id = '$(id 13)';"
}

claim() { # channel, request, customer, thread
  echo "select public.claim_staff_reply('$1','typed','Race',$2,null,$3,$4,'$staff',null)->>'state';"
}
as_staff="select set_config('request.jwt.claims','{\"sub\":\"$staff\",\"role\":\"authenticated\"}',true);"

# Runs $1 and holds its transaction open until $2 is seen waiting on a lock.
race() {
  local name="sd-reply-race-$RANDOM"
  PGAPPNAME="$name-a" sql "begin; $1 select pg_sleep(1.5); commit;" >"$OUT/a" 2>&1 & local a=$!
  for _ in {1..60}; do
    [[ "$(sql "select count(*) from pg_stat_activity where application_name='$name-a' and wait_event='PgSleep'")" == 1 ]] && break
    sleep 0.05
  done
  PGAPPNAME="$name-b" sql "begin; $2 commit;" >"$OUT/b" 2>&1 & local b=$!
  waited=no
  for _ in {1..20}; do
    [[ "$(sql "select count(*) from pg_stat_activity where application_name='$name-b' and wait_event_type='Lock'")" == 1 ]] && { waited=yes; break; }
    sleep 0.05
  done
  wait "$a" || true; wait "$b" || true
}
check() { # file, expected text, description
  grep -q -- "$2" "$OUT/$1" || { echo "FAILED: $3"; cat "$OUT/a" "$OUT/b"; exit 1; }
}
did_wait() { [[ "$waited" == yes ]] || { echo "FAILED: $1 did not overlap"; exit 1; }; }

race "$(claim whatsapp 'gen_random_uuid()' null "'$(id 11)'")" "$(claim app 'gen_random_uuid()' "'$(id 1)'" null)"
did_wait 'two channels'; check a '^claimed$' 'first claim'; check b '^held$' 'second channel is held'
echo 'Two devices on different channels: one claim.'

reset
req="'$(id 101)'"
race "$(claim whatsapp "$req" null "'$(id 11)'")" "$(claim whatsapp "$req" null "'$(id 11)'")"
did_wait 'same request'; check a '^claimed$' 'first request'; check b '^handled$' 'the repeat is recognised'
echo 'The same request twice at once: one claim.'

reset
race "$(claim app "$req" "'$(id 2)'" null)" "$(claim app "$req" "'$(id 3)'" null)"
check a '^claimed$' 'first customer'; check b '^request_mismatch$' 'an ID cannot serve two customers'
echo 'One request ID for two customers at once: one claim.'

reset
race "$(claim whatsapp 'gen_random_uuid()' null "'$(id 13)'")" "$(claim sms 'gen_random_uuid()' null "'$(id 14)'")"
did_wait 'unlinked number'; check a '^claimed$' 'first thread'; check b '^held$' 'the other thread is held'
echo 'WhatsApp and SMS to one unlinked number: one claim.'

reset
race "$(claim whatsapp 'gen_random_uuid()' null "'$(id 13)'")" "update public.whatsapp_conversations set human_id='$(id 2)' where id='$(id 13)';"
did_wait 'linking'
[[ "$(sql "select human_id from smarter_dog_private.staff_reply_attempts where staff_user_id='$staff'")" == "$(id 2)" ]] \
  || { echo 'FAILED: a hold missed the link'; exit 1; }
echo 'A number linked mid-claim: the hold follows.'

reset
sql "$(claim whatsapp "$req" null "'$(id 11)'")" >/dev/null
attempt="$(sql "select id from smarter_dog_private.staff_reply_attempts where request_id=$req")"
sql "select public.take_staff_reply_permission('$attempt');" >/dev/null
race "insert into public.whatsapp_messages (conversation_id, direction, role, content) values ('$(id 11)','inbound','user','Race');" \
  "select public.settle_staff_reply('$attempt','accepted','wamid.race')->>'closed_as';"
did_wait 'message and result'; check b '^sent$' 'the result is saved after the message'
[[ "$(sql "select count(*) from public.whatsapp_messages where conversation_id='$(id 11)'")" == 2 ]] \
  || { echo 'FAILED: the chat lost a message'; exit 1; }
echo 'A message arriving while a result is saved: both are kept.'

for order in stop permission; do
  reset
  sql "$(claim whatsapp "$req" null "'$(id 11)'")" >/dev/null
  attempt="$(sql "select id from smarter_dog_private.staff_reply_attempts where request_id=$req")"
  stop="$as_staff select public.stop_staff_reply($req,'whatsapp','$(id 1)')->>'state';"
  permit="select 'permitted:' || public.take_staff_reply_permission('$attempt');"
  if [[ "$order" == stop ]]; then
    race "$stop" "$permit"; check a '^stopped$' 'stop first'; check b '^permitted:false$' 'the sender is refused'
  else
    race "$permit" "$stop"; check a '^permitted:true$' 'permission first'; check b '^too_late$' 'stop is told the truth'
  fi
  did_wait "stop and permission ($order first)"
done
echo 'Stop against permission: exactly one wins, in either order.'

# The result is being saved when the delivery failure arrives, and the other way round.
for order in result receipt; do
  reset
  sql "$(claim sms "$req" null "'$(id 14)'")" >/dev/null
  attempt="$(sql "select id from smarter_dog_private.staff_reply_attempts where request_id=$req")"
  sql "select public.take_staff_reply_permission('$attempt');" >/dev/null
  result="select public.settle_staff_reply('$attempt','accepted','SMrace-$order')->>'closed_as';"
  receipt="select public.record_staff_reply_receipt('sms','SMrace-$order','undelivered');"
  if [[ "$order" == result ]]; then race "$result" "$receipt"; else race "$receipt" "$result"; fi
  did_wait "result and receipt ($order first)"
  [[ "$(sql "select delivery_state from smarter_dog_private.staff_reply_attempts where id='$attempt'")" == failed ]] \
    || { echo "FAILED: a delivery failure was lost ($order first)"; exit 1; }
done
echo 'A delivery failure arriving while the result is saved: never lost.'

# Staff confirm a receipt while the sender, which could not save its result, writes the chat row itself.
reset
sql "$(claim whatsapp "$req" null "'$(id 11)'")" >/dev/null
attempt="$(sql "select id from smarter_dog_private.staff_reply_attempts where request_id=$req")"
sql "select public.take_staff_reply_permission('$attempt'); select public.record_staff_reply_receipt('whatsapp','wamid.race2','delivered','$attempt');" >/dev/null
race "$as_staff select (smarter_dog_private.staff_reply_lock('$attempt')).id; select pg_sleep(0.7); select public.confirm_staff_reply_match('$attempt')->>'state';" \
  "insert into public.whatsapp_messages (conversation_id, direction, role, content, meta_message_id) values ('$(id 11)','outbound','assistant','Race','wamid.race2');"
did_wait 'confirm and chat row'; check a '^closed$' 'staff can confirm'; check b 'duplicate key' 'the sender is told the row is there'
echo 'Confirming while the sender writes the same chat row: one row, no deadlock.'

# Two replies on their way to one customer on different channels, as after a merge.
reset
sql "insert into smarter_dog_private.staff_reply_attempts (request_id, channel, kind, human_id, conversation_id, staff_user_id, body) values
  ('$(id 102)','whatsapp','typed','$(id 1)','$(id 11)','$staff','Race'), ('$(id 103)','sms','typed','$(id 1)',null,'$staff','Race');"
permit() { echo "select 'permitted:' || public.take_staff_reply_permission((select id from smarter_dog_private.staff_reply_attempts where request_id='$1'));"; }
race "$(permit "$(id 102)")" "$(permit "$(id 103)")"
did_wait 'two permissions'; check a '^permitted:true$' 'the first may go'; check b '^permitted:false$' 'the second may not'
echo 'Two replies already on their way to one customer: one goes.'

# The first of those is over before the second asks.
reset
sql "insert into smarter_dog_private.staff_reply_attempts (request_id, channel, kind, human_id, conversation_id, staff_user_id, body) values
  ('$(id 102)','whatsapp','typed','$(id 1)','$(id 11)','$staff','Race'), ('$(id 103)','sms','typed','$(id 1)',null,'$staff','Race');"
settle="select public.settle_staff_reply((select id from smarter_dog_private.staff_reply_attempts where request_id='$(id 102)'),'accepted','wamid.race3')->>'closed_as';"
race "$(permit "$(id 102)") $settle" "$(permit "$(id 103)")"
did_wait 'settled, then permission'; check a '^sent$' 'the first went'; check b '^permitted:false$' 'the second may not follow it'
echo 'One sent and settled while the other waits: the other does not go.'

# The same for a number with no customer, whose WhatsApp and text threads are separate rows.
reset
sql "insert into smarter_dog_private.staff_reply_attempts (request_id, channel, kind, conversation_id, staff_user_id, body) values
  ('$(id 102)','whatsapp','typed','$(id 13)','$staff','Race'), ('$(id 103)','sms','typed','$(id 14)','$staff','Race');"
race "$(permit "$(id 102)")" "$(permit "$(id 103)")"
did_wait 'two permissions on one number'; check a '^permitted:true$' 'the first may go'; check b '^permitted:false$' 'the second may not'
echo 'Two replies on their way to one unlinked number: one goes.'

# Stop uses up an ID whose claim is still on its way and has the thread.
reset
race "select 1 from public.humans where id='$(id 1)' for no key update; select 1 from public.whatsapp_conversations where id='$(id 11)' for update; select pg_sleep(0.7); $(claim whatsapp "$req" null "'$(id 11)'")" \
  "$as_staff select public.stop_staff_reply($req,'whatsapp','$(id 1)','$(id 11)')->>'state';"
did_wait 'stop and an unfinished claim'; check a '^claimed$' 'the claim is not broken'; check b '^stopped$' 'and staff still stop it'
echo 'Stop against a claim that has not finished: stopped, no deadlock.'

# A number is linked while its result waits for the thread, and the customer is then deleted.
# The deletion has reached the hold, and waits for a dog, when the thread is let go.
reset
sql "$(claim whatsapp "$req" null "'$(id 13)'")" >/dev/null
attempt="$(sql "select id from smarter_dog_private.staff_reply_attempts where request_id=$req")"
sql "select public.take_staff_reply_permission('$attempt');" >/dev/null
waits() { # application name, until it waits for a lock
  for _ in {1..60}; do
    [[ "$(sql "select count(*) from pg_stat_activity where application_name='$1' and wait_event_type='Lock'")" == 1 ]] && return
    sleep 0.05
  done
  echo "FAILED: $1 did not wait"; exit 1
}
sql "begin; select 1 from public.whatsapp_conversations where id='$(id 13)' for key share; select pg_sleep(2); commit;" >/dev/null & pids=($!)
sql "begin; select 1 from public.dogs where id='$(id 31)' for update; select pg_sleep(3); commit;" >/dev/null & pids+=($!)
sleep 0.3
PGAPPNAME=sd-reply-settle sql "select public.settle_staff_reply('$attempt','unknown')->>'state';" >"$OUT/a" 2>&1 & pids+=($!)
waits sd-reply-settle
sql "update public.whatsapp_conversations set human_id='$(id 4)' where id='$(id 13)';"
PGAPPNAME=sd-reply-delete sql "delete from public.humans where id='$(id 4)'; select 'deleted';" >"$OUT/b" 2>&1 & pids+=($!)
waits sd-reply-delete
wait "${pids[@]}" || true
check a '^recorded$\|^ignored$' 'the result is saved'; check b '^deleted$' 'the customer is deleted'
[[ "$(sql "select closed_as from smarter_dog_private.staff_reply_attempts where id='$attempt'")" == customer_deleted ]] \
  || { echo 'FAILED: the hold outlived its customer'; exit 1; }
echo 'Linked, then deleted, while a result waits: no deadlock.'

reset
merge="$as_staff select public.merge_humans('$(id 2)','$(id 1)');"
race "$(claim app 'gen_random_uuid()' "'$(id 1)'" null)" "$merge"
check a '^claimed$' 'claim before merge'; check b 'merge_lock_conflict\|currently being changed' 'the merge asks staff to retry'
race "$merge" "$(claim app 'gen_random_uuid()' "'$(id 1)'" null)"
did_wait 'merge first'; check b '^not_found$' 'the merged record cannot be claimed'
[[ "$(sql "$(claim app 'gen_random_uuid()' "'$(id 2)'" null)")" == held ]] \
  || { echo 'FAILED: the merge lost a hold'; exit 1; }
echo 'Merge against claim: the hold is never lost.'
