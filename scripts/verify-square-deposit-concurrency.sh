#!/usr/bin/env bash
# Disposable local Supabase only. All contenders use synthetic data.
#
# Proves that a booking ends with one £10 deposit however Square's answers
# race. Each scenario runs two real PostgreSQL sessions: the first holds the
# booking lock, the second has to wait behind it. The assertions read the rows
# that were written.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/postgres-concurrency-driver.sh"
concurrency_init_local_supabase "Square deposit concurrency" "$REPO_ROOT"

export PGCONNECT_TIMEOUT=5
export PGOPTIONS="-c statement_timeout=30000 -c lock_timeout=10000"

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/square-deposit-concurrency.XXXXXX")"
PREFIX="30610000-0000-4000-8000-000000000"
CUSTOMER="${PREFIX}00a"
HUMAN="${PREFIX}010"
DOG="${PREFIX}011"

sql() {
  concurrency_sql --command="$1"
}

cleanup() {
  concurrency_terminate_named_backends sqdep_first sqdep_second >/dev/null 2>&1 || true
  concurrency_cleanup_tracked_psql_sessions || true
  sql "begin;
    delete from public.deposit_payments where human_id = '$HUMAN';
    delete from public.bookings where dog_id = '$DOG';
    delete from public.dogs where id = '$DOG';
    delete from public.humans where id = '$HUMAN';
    delete from auth.users where id = '$CUSTOMER';
  commit;" >/dev/null 2>&1 || true
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

# Booking 10N has an old attempt 30N, recorded as failed, and (where asked) a
# newer attempt 40N that is still pending.
seed() {
  local n=$1 newer=$2
  sql "begin;
    set local session_replication_role = replica;
    insert into public.bookings(id, booking_date, slot, dog_id, size, service, status, payment, deposit_required)
      values ('${PREFIX}10$n', current_date + 30 + $n, '09:00', '$DOG', 'small', 'full-groom', 'Booked', 'Due at Pick-up', true);
    insert into public.deposit_payments(id, booking_id, original_booking_id, human_id, amount_pence, currency, status, idempotency_key)
      select id::uuid, '${PREFIX}10$n', '${PREFIX}10$n', '$HUMAN', 1000, 'GBP', status, 'sqdep-' || id
        from (values ('${PREFIX}30$n', 'failed'), ('${PREFIX}40$n', 'pending')) as v(id, status)
       where status = 'failed' or $newer;
  commit;"
}

settle() {
  echo "select public.settle_square_deposit_charge('${PREFIX}$1', 'sq-$1', 'COMPLETED', 1000, 'GBP', '')"
}

prepare() {
  echo "select public.prepare_square_deposit_charge('${PREFIX}10$1', '$CUSTOMER')"
}

# race <booking number> <label> <first statement> <second statement>
race() {
  local n=$1 label=$2 first_pid second_pid
  concurrency_start_psql_session sqdep_first "$WORK_DIR/first" \
    "begin; $3; select pg_sleep(0.6); commit;"
  first_pid=$CONCURRENCY_SESSION_PID
  local held=f
  for _ in $(seq 1 100); do
    held="$(sql "select not exists(select 1 from public.bookings where id = '${PREFIX}10$n' for update skip locked)")"
    [[ "$held" == "t" ]] && break
    sleep 0.02
  done
  [[ "$held" == "t" ]] || concurrency_fail "$label: the first session never held the booking"
  concurrency_start_psql_session sqdep_second "$WORK_DIR/second" "$4;"
  second_pid=$CONCURRENCY_SESSION_PID
  local waited=f
  for _ in $(seq 1 100); do
    waited="$(sql "select exists(select 1 from pg_stat_activity where application_name = 'sqdep_second' and wait_event_type = 'Lock')")"
    [[ "$waited" == "t" ]] && break
    sleep 0.01
  done
  concurrency_reap_psql_session "$first_pid" 15 "$label first" || concurrency_fail "$label first: $(cat "$WORK_DIR/first")"
  concurrency_reap_psql_session "$second_pid" 15 "$label second" || concurrency_fail "$label second: $(cat "$WORK_DIR/second")"
  [[ "$waited" == "t" ]] || concurrency_fail "$label: the sessions did not overlap"
}

# expect <booking number> <label> <attempts as id=status> <booking payment>
expect() {
  local actual
  actual="$(sql "select (select string_agg(case when id::text like '${PREFIX}%' then right(id::text, 3) else 'new' end || '=' || status, ' ' order by created_at, id)
                           from public.deposit_payments where booking_id = b.id)
                        || ' | ' || payment || '/' || coalesce(deposit_amount::numeric::int::text, '-')
                   from public.bookings b where id = '${PREFIX}10$1'")"
  [[ "$actual" == "$3 | $4" ]] || concurrency_fail "$2: expected '$3 | $4', got '$actual'"
  echo "ok - $2"
}

sql "begin;
  insert into auth.users(id) values ('$CUSTOMER');
  insert into public.humans(id, name, surname, customer_user_id, deposit_required)
    values ('$HUMAN', 'Synthetic', 'Deposit', '$CUSTOMER', true);
  insert into public.dogs(id, human_id, name, size, is_pregnant)
    values ('$DOG', '$HUMAN', 'ConcDog', 'small', false);
commit;"

seed 1 true
race 1 "late payment first" "$(settle 301)" "$(settle 401)"
expect 1 "a late payment and a new one arrive together, late one first" "301=refund_due 401=completed" "Deposit Paid/10"

seed 2 true
race 2 "new payment first" "$(settle 402)" "$(settle 302)"
expect 2 "a late payment and a new one arrive together, new one first" "302=refund_due 402=completed" "Deposit Paid/10"

seed 3 false
race 3 "late payment before a new charge" "$(settle 303)" "$(prepare 3)"
grep -Fq deposit_already_paid "$WORK_DIR/second" || concurrency_fail "a new charge was allowed after the deposit was paid: $(cat "$WORK_DIR/second")"
expect 3 "a new charge waiting behind a late payment is refused" "303=completed" "Deposit Paid/10"

seed 4 false
race 4 "new charge before a late payment" "$(prepare 4)" "$(settle 304)"
expect 4 "a late payment waiting behind a new charge is returned" "304=refund_due new=pending" "Due at Pick-up/-"

seed 5 false
race 5 "two devices" "$(prepare 5)" "$(prepare 5)"
expect 5 "two devices share one attempt" "305=failed new=pending" "Due at Pick-up/-"

seed 6 false
race 6 "same confirmation twice" "$(settle 306)" "$(settle 306)"
expect 6 "the same confirmation delivered twice counts once" "306=completed" "Deposit Paid/10"

seed 7 true
sql "$(settle 307); select public.begin_square_deposit_refund('${PREFIX}307');" >/dev/null
race 7 "surplus refund against the deposit" "$(settle 407)" \
  "select public.settle_square_deposit_refund('${PREFIX}307', 'rf-307', 'COMPLETED', '', 1000)"
expect 7 "a surplus refund finishing with the deposit leaves it in place" "307=refunded 407=completed" "Deposit Paid/10"

seed 8 true
race 8 "no-show against a late payment" \
  "update public.bookings set status = 'No-show' where id = '${PREFIX}108'" "$(settle 308)"
expect 8 "a late payment waiting behind a no-show is returned while another charge is open" "308=refund_due 408=pending" "Due at Pick-up/-"

echo "Square deposit concurrency: 8 scenarios passed."
