#!/usr/bin/env bash
# Disposable local Supabase only. All contenders use synthetic data.
#
# Proves two Square Terminal concurrency invariants against real PostgreSQL
# sessions:
#   1. Canonical lock order (bookings -> square_terminal_checkouts): late
#      verified COMPLETED racing a refused automatic start never deadlocks
#      and leaves one consistent settlement in both arrival orders.
#      A stale cash UPDATE also cannot overwrite the completed payment.
#   2. Aged, historically staff-checked TIMED_OUT: concurrent Cash UPDATE
#      and automatic start behind the booking row lock both remain blocked.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/postgres-concurrency-driver.sh"
concurrency_init_local_supabase "Square Terminal concurrency" "$REPO_ROOT"

export PGCONNECT_TIMEOUT=5
export PGOPTIONS="-c statement_timeout=30000 -c lock_timeout=10000"

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/square-terminal-concurrency.XXXXXX")"

HUMAN="29610000-0000-4000-8000-000000000010"
DOG="29610000-0000-4000-8000-000000000020"
BOOKING_A1="29610000-0000-4000-8000-000000000031"
BOOKING_A2="29610000-0000-4000-8000-000000000032"
BOOKING_B="29610000-0000-4000-8000-000000000033"

sql() {
  concurrency_sql --command="$1"
}

cleanup() {
  concurrency_terminate_named_backends \
    sqterm_a1_s1 sqterm_a1_s2 sqterm_a1_s3 \
    sqterm_a2_s1 sqterm_a2_s2 \
    sqterm_b_s1 sqterm_b_s2 sqterm_b_s3 >/dev/null 2>&1 || true
  concurrency_cleanup_tracked_psql_sessions || true
  sql "begin;
    delete from public.square_terminal_checkouts
     where booking_id in ('$BOOKING_A1','$BOOKING_A2','$BOOKING_B');
    delete from public.bookings
     where id in ('$BOOKING_A1','$BOOKING_A2','$BOOKING_B');
    delete from public.dogs where id = '$DOG';
    delete from public.humans where id = '$HUMAN';
  commit;" >/dev/null 2>&1 || true
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

wait_for_booking_lock() {
  local booking_id=$1
  local attempt
  for attempt in $(seq 1 100); do
    if [[ "$(sql "select exists(select 1 from public.bookings where id = '$booking_id' for update skip locked)")" == "f" ]]; then
      return 0
    fi
    sleep 0.05
  done
  concurrency_fail "timed out waiting for booking lock on $booking_id"
}

assert_no_deadlock() {
  local file=$1
  if grep -Eq '40P01|deadlock detected' "$file"; then
    cat "$file" >&2
    concurrency_fail "deadlock detected in $file"
  fi
}

# Seed synthetic fixtures without touching pre-existing rows.
sql "begin;
  insert into public.humans(id, name, surname)
    values ('$HUMAN', 'Synthetic', 'Terminal');
  insert into public.dogs(id, human_id, name, size)
    values ('$DOG', '$HUMAN', 'ConcDog', 'small');
  set local session_replication_role = replica;
  insert into public.bookings(id, booking_date, slot, dog_id, size, service, status, payment) values
    ('$BOOKING_A1', current_date, '09:00', '$DOG', 'small', 'full-groom', 'Ready for collection', 'Due at Pick-up'),
    ('$BOOKING_A2', current_date, '09:30', '$DOG', 'small', 'full-groom', 'Ready for collection', 'Due at Pick-up'),
    ('$BOOKING_B',  current_date, '10:00', '$DOG', 'small', 'full-groom', 'Ready for collection', 'Due at Pick-up');
  set local session_replication_role = origin;
commit;"

ATTEMPT_A1="$(sql "insert into public.square_terminal_checkouts(booking_id,amount_pence,device_id) values('$BOOKING_A1',4700,'dev') returning id;")"
sql "select public.record_square_terminal_checkout('$ATTEMPT_A1', 'sq_conc_a1', 'IN_PROGRESS', '', null, '');
     update public.square_terminal_checkouts set created_at = now() - interval '11 minutes' where id = '$ATTEMPT_A1';" >/dev/null

ATTEMPT_A2="$(sql "insert into public.square_terminal_checkouts(booking_id,amount_pence,device_id) values('$BOOKING_A2',4700,'dev') returning id;")"
sql "select public.record_square_terminal_checkout('$ATTEMPT_A2', 'sq_conc_a2', 'IN_PROGRESS', '', null, '');
     update public.square_terminal_checkouts set created_at = now() - interval '11 minutes', staff_checked_at = now() where id = '$ATTEMPT_A2';" >/dev/null

ATTEMPT_B="$(sql "insert into public.square_terminal_checkouts(booking_id,amount_pence,device_id) values('$BOOKING_B',4700,'dev') returning id;")"
sql "select public.record_square_terminal_checkout('$ATTEMPT_B', 'sq_conc_b', 'CANCELED', '', null, 'cancelled: TIMED_OUT');
     update public.square_terminal_checkouts set created_at = now() - interval '11 minutes', staff_checked_at = now() where id = '$ATTEMPT_B';" >/dev/null

# Scenario A1: record (late COMPLETED) acquires booking lock first, begin waits behind it.
concurrency_start_psql_session sqterm_a1_s1 "$WORK_DIR/a1_s1.out" \
  "begin; select public.record_square_terminal_checkout('$ATTEMPT_A1', 'sq_conc_a1', 'COMPLETED', 'pay_conc_a1', 4700, ''); select pg_sleep(0.5); commit;"
A1_S1_PID=$CONCURRENCY_SESSION_PID
wait_for_booking_lock "$BOOKING_A1"

concurrency_start_psql_session sqterm_a1_s2 "$WORK_DIR/a1_s2.out" \
  "select public.begin_square_terminal_checkout('$BOOKING_A1', 4700, 'dev', null);"
A1_S2_PID=$CONCURRENCY_SESSION_PID

# A stale manual checkout has already been submitted, but waits behind Square.
concurrency_start_psql_session sqterm_a1_s3 "$WORK_DIR/a1_s3.out" \
  "update public.bookings set status='Completed', payment='Paid in Full', payment_method='cash', paid_amount=49 where id='$BOOKING_A1';"
A1_S3_PID=$CONCURRENCY_SESSION_PID

concurrency_reap_psql_session "$A1_S1_PID" 15 "scenario A1 record"
a1_s2_ok=0
if concurrency_reap_psql_session "$A1_S2_PID" 15 "scenario A1 begin"; then
  a1_s2_ok=1
fi
a1_s3_ok=0
if concurrency_reap_psql_session "$A1_S3_PID" 15 "scenario A1 stale cash"; then a1_s3_ok=1; fi
assert_no_deadlock "$WORK_DIR/a1_s1.out"
assert_no_deadlock "$WORK_DIR/a1_s2.out"
assert_no_deadlock "$WORK_DIR/a1_s3.out"
[[ "$a1_s3_ok" == "0" ]] || concurrency_fail "scenario A1 stale cash must not overwrite the verified Terminal payment"
grep -Fq 'A Terminal payment is already recorded' "$WORK_DIR/a1_s3.out" || concurrency_fail "scenario A1 stale cash was not refused for the expected reason"
[[ "$a1_s2_ok" == "0" ]] || concurrency_fail "scenario A1 begin should have been refused after settlement"
grep -Fq 'terminal_not_ready' "$WORK_DIR/a1_s2.out" || concurrency_fail "scenario A1 begin did not refuse settled booking with terminal_not_ready: $(cat "$WORK_DIR/a1_s2.out")"

[[ "$(sql "select payment || '|' || payment_method || '|' || round(paid_amount, 2)::text || '|' || status from public.bookings where id = '$BOOKING_A1';")" == "Paid in Full|card|47.00|Completed" ]] \
  || concurrency_fail "scenario A1 booking row mismatch"
[[ "$(sql "select status || '|' || outcome || '|' || square_payment_id from public.square_terminal_checkouts where id = '$ATTEMPT_A1';")" == "COMPLETED|settled|pay_conc_a1" ]] \
  || concurrency_fail "scenario A1 attempt row mismatch"
[[ "$(sql "select count(*) from public.square_terminal_checkouts where booking_id = '$BOOKING_A1';")" == "1" ]] \
  || concurrency_fail "scenario A1 should have exactly one attempt"

# Scenario A2: refused start holds the booking lock first; verified late completion waits.
concurrency_start_psql_session sqterm_a2_s1 "$WORK_DIR/a2_s1.out" \
  "begin; select 1 from public.bookings where id='$BOOKING_A2' for update;
   do \$\$ declare reason text; begin
     begin perform public.begin_square_terminal_checkout('$BOOKING_A2',4700,'dev',null);
       raise exception 'unexpected automatic start';
     exception when sqlstate 'P0001' then
       get stacked diagnostics reason=pg_exception_detail;
       if reason is distinct from 'terminal_in_progress' then raise; end if;
       raise notice 'expected terminal_in_progress';
     end;
   end \$\$; select pg_sleep(0.5); commit;"
A2_S1_PID=$CONCURRENCY_SESSION_PID
wait_for_booking_lock "$BOOKING_A2"

concurrency_start_psql_session sqterm_a2_s2 "$WORK_DIR/a2_s2.out" \
  "select public.record_square_terminal_checkout('$ATTEMPT_A2', 'sq_conc_a2', 'COMPLETED', 'pay_conc_a2', 4700, '');"
A2_S2_PID=$CONCURRENCY_SESSION_PID

concurrency_reap_psql_session "$A2_S1_PID" 15 "scenario A2 begin"
concurrency_reap_psql_session "$A2_S2_PID" 15 "scenario A2 record"
assert_no_deadlock "$WORK_DIR/a2_s1.out"
assert_no_deadlock "$WORK_DIR/a2_s2.out"

[[ "$(sql "select payment || '|' || payment_method || '|' || round(paid_amount, 2)::text || '|' || status from public.bookings where id = '$BOOKING_A2';")" == "Paid in Full|card|47.00|Completed" ]] \
  || concurrency_fail "scenario A2 booking row mismatch"
[[ "$(sql "select status || '|' || outcome || '|' || square_payment_id from public.square_terminal_checkouts where id = '$ATTEMPT_A2';")" == "COMPLETED|settled|pay_conc_a2" ]] \
  || concurrency_fail "scenario A2 expired attempt should still settle on late COMPLETED"
grep -Fq 'expected terminal_in_progress' "$WORK_DIR/a2_s1.out" || concurrency_fail "scenario A2 start refusal not verified"
[[ "$(sql "select count(*) from public.square_terminal_checkouts where booking_id = '$BOOKING_A2';")" == "1" ]] \
  || concurrency_fail "scenario A2 must not create a replacement attempt"

# Scenario B: aged, historically checked TIMED_OUT hold blocks both Cash UPDATE and begin_square_terminal_checkout concurrently.
concurrency_start_psql_session sqterm_b_s1 "$WORK_DIR/b_s1.out" \
  "begin; select 1 from public.bookings where id = '$BOOKING_B' for update; select pg_sleep(0.5); update public.bookings set notes = 'checked' where id = '$BOOKING_B'; commit;"
B_S1_PID=$CONCURRENCY_SESSION_PID
wait_for_booking_lock "$BOOKING_B"

concurrency_start_psql_session sqterm_b_s2 "$WORK_DIR/b_s2.out" \
  "update public.bookings set status = 'Completed', payment = 'Paid in Full', payment_method = 'cash', paid_amount = 47 where id = '$BOOKING_B';"
B_S2_PID=$CONCURRENCY_SESSION_PID

concurrency_start_psql_session sqterm_b_s3 "$WORK_DIR/b_s3.out" \
  "select public.begin_square_terminal_checkout('$BOOKING_B', 4700, 'dev', null);"
B_S3_PID=$CONCURRENCY_SESSION_PID

concurrency_reap_psql_session "$B_S1_PID" 15 "scenario B holder"
b_s2_ok=0
if concurrency_reap_psql_session "$B_S2_PID" 15 "scenario B cash"; then b_s2_ok=1; fi
b_s3_ok=0
if concurrency_reap_psql_session "$B_S3_PID" 15 "scenario B begin"; then b_s3_ok=1; fi
assert_no_deadlock "$WORK_DIR/b_s1.out"
assert_no_deadlock "$WORK_DIR/b_s2.out"
assert_no_deadlock "$WORK_DIR/b_s3.out"
[[ "$b_s2_ok" == "0" ]] || concurrency_fail "scenario B cash UPDATE should have been blocked by TIMED_OUT hold"
[[ "$b_s3_ok" == "0" ]] || concurrency_fail "scenario B begin should have been blocked by TIMED_OUT hold"
grep -Fq 'A Terminal payment is unresolved' "$WORK_DIR/b_s2.out" || concurrency_fail "scenario B cash missing unresolved payment message: $(cat "$WORK_DIR/b_s2.out")"
grep -Fq 'A Terminal payment is unresolved' "$WORK_DIR/b_s3.out" || concurrency_fail "scenario B begin missing unresolved payment message: $(cat "$WORK_DIR/b_s3.out")"

[[ "$(sql "select payment || '|' || status || '|' || coalesce(notes, '') from public.bookings where id = '$BOOKING_B';")" == "Due at Pick-up|Ready for collection|checked" ]] \
  || concurrency_fail "scenario B booking row mismatch"
[[ "$(sql "select count(*) || '|' || min(status) || '|' || min(error) from public.square_terminal_checkouts where booking_id = '$BOOKING_B';")" == "1|CANCELED|cancelled: TIMED_OUT" ]] \
  || concurrency_fail "scenario B attempt row mismatch"

echo 'Square Terminal concurrency checks passed (zero deadlocks, TIMED_OUT hold preserved).'
