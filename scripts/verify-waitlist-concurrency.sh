#!/usr/bin/env bash
# Disposable local Supabase only. Both contenders use synthetic data.
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/postgres-concurrency-driver.sh"
concurrency_init_local_supabase "Waitlist concurrency" "$REPO_ROOT"
sql() {
  "$CONCURRENCY_PSQL_BIN" -XqAt -v ON_ERROR_STOP=1 -c "$1"
}
human=60101010-0000-4000-8000-000000000001
dog=60101010-0000-4000-8000-000000000002
# Fail on a fixture collision, without ever clearing pre-existing rows.
sql "begin;
insert into public.humans(id,name,surname) values('$human','Synthetic','Waitlist');
insert into public.dogs(id,name,human_id,size,breed) values('$dog','Synthetic','$human','small','Poodle');
set local session_replication_role=replica;
insert into public.waitlist_entries(human_id,target_date,requested_services)
 values('$human',date_trunc('week',current_date)::date+35,'{\"$dog\":\"full-groom\"}');
commit;"
cleanup_waitlist_fixture() {
  sql "begin; delete from public.waitlist_entries where human_id='$human';
       delete from public.dogs where id='$dog'; delete from public.humans where id='$human';commit;"
}
trap cleanup_waitlist_fixture EXIT
claim="select public.offer_waitlist_entry(id,'[{\"dogId\":\"$dog\",\"slot\":\"09:00\"}]','[]','Any time') is not null
 from public.waitlist_entries where human_id='$human';"
sql "begin;$claim select pg_sleep(1);commit;" &
first=$!
for _ in {1..100}; do
  if [[ "$(sql "select exists(select from public.waitlist_entries where human_id='$human' for update skip locked)")" == f ]]; then break; fi
  sleep 0.05
done
second="$(sql "$claim")"
wait "$first"
[[ "$second" == f ]]
[[ "$(sql "select count(*) from public.waitlist_entries where human_id='$human' and offered_until>now()")" == 1 ]]
echo 'Only one competing worker could claim the offer.'
