#!/usr/bin/env bash
# Disposable local Supabase only. All contenders use synthetic data.
#
# Proves two Square Terminal concurrency invariants against real PostgreSQL
# sessions:
#   1. Canonical lock order (bookings -> square_terminal_checkouts): racing
#      begin_square_terminal_checkout (lazily expiring an 11-minute-old, staff-checked
#      IN_PROGRESS attempt) against record_square_terminal_checkout (late
#      verified COMPLETED on that same attempt) never deadlocks (40P01) and
#      leaves consistent booking and attempt rows in both arrival orders.
#   2. Fresh TIMED_OUT hold (5 minutes old): concurrent Cash UPDATE bookings
#      and begin_square_terminal_checkout behind the booking row lock are both
#      refused with terminal_in_progress and the timed-out message.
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

BOOKING_C="29610000-0000-4000-8000-000000000034"
STAFF_1="29610000-0000-4000-8000-000000000001"
STAFF_2="29610000-0000-4000-8000-000000000002"

sql() {
  concurrency_sql --command="$1"
}

cleanup() {
  concurrency_terminate_named_backends \
    sqterm_a1_s1 sqterm_a1_s2 \
    sqterm_a2_s1 sqterm_a2_s2 \
    sqterm_c_cash sqterm_c_card sqterm_c_first sqterm_c_second \
    sqterm_b_s1 sqterm_b_s2 sqterm_b_s3 >/dev/null 2>&1 || true
  concurrency_cleanup_tracked_psql_sessions || true
  sql "begin;
    delete from smarter_dog_private.terminal_exceptions where checkout_id in
      (select id from public.square_terminal_checkouts where booking_id = '$BOOKING_C');
    delete from public.staff_profiles where user_id in ('$STAFF_1','$STAFF_2');
    delete from public.square_terminal_checkouts
     where booking_id in ('$BOOKING_A1','$BOOKING_A2','$BOOKING_B','$BOOKING_C');
    delete from public.bookings
     where id in ('$BOOKING_A1','$BOOKING_A2','$BOOKING_B','$BOOKING_C');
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
  insert into public.staff_profiles(user_id,role,display_name) values
    ('$STAFF_1','staff','First reviewer'),('$STAFF_2','staff','Second reviewer');
  insert into public.bookings(id, booking_date, slot, dog_id, size, service, status, payment) values
    ('$BOOKING_A1', current_date, '09:00', '$DOG', 'small', 'full-groom', 'Ready for collection', 'Due at Pick-up'),
    ('$BOOKING_A2', current_date, '09:30', '$DOG', 'small', 'full-groom', 'Ready for collection', 'Due at Pick-up'),
    ('$BOOKING_C',  current_date, '10:30', '$DOG', 'small', 'full-groom', 'Ready for collection', 'Due at Pick-up'),
    ('$BOOKING_B',  current_date, '10:00', '$DOG', 'small', 'full-groom', 'Ready for collection', 'Due at Pick-up');
  set local session_replication_role = origin;
commit;"

ATTEMPT_A1="$(sql "select public.begin_square_terminal_checkout('$BOOKING_A1', 4700, 'dev', null);")"
sql "select public.record_square_terminal_checkout('$ATTEMPT_A1', 'sq_conc_a1', 'IN_PROGRESS', '', null, '');
     update public.square_terminal_checkouts set created_at = now() - interval '11 minutes' where id = '$ATTEMPT_A1';" >/dev/null

ATTEMPT_A2="$(sql "select public.begin_square_terminal_checkout('$BOOKING_A2', 4700, 'dev', null);")"
sql "select public.record_square_terminal_checkout('$ATTEMPT_A2', 'sq_conc_a2', 'IN_PROGRESS', '', null, '');
     update public.square_terminal_checkouts set created_at = now() - interval '11 minutes', staff_checked_at = now() where id = '$ATTEMPT_A2';" >/dev/null

ATTEMPT_B="$(sql "select public.begin_square_terminal_checkout('$BOOKING_B', 4700, 'dev', null);")"
sql "select public.record_square_terminal_checkout('$ATTEMPT_B', 'sq_conc_b', 'CANCELED', '', null, 'cancelled: TIMED_OUT');
     update public.square_terminal_checkouts set created_at = now() - interval '5 minutes' where id = '$ATTEMPT_B';" >/dev/null

# Scenario A1: record (late COMPLETED) acquires booking lock first, begin waits behind it.
concurrency_start_psql_session sqterm_a1_s1 "$WORK_DIR/a1_s1.out" \
  "begin; select public.record_square_terminal_checkout('$ATTEMPT_A1', 'sq_conc_a1', 'COMPLETED', 'pay_conc_a1', 4700, ''); select pg_sleep(0.5); commit;"
A1_S1_PID=$CONCURRENCY_SESSION_PID
wait_for_booking_lock "$BOOKING_A1"

concurrency_start_psql_session sqterm_a1_s2 "$WORK_DIR/a1_s2.out" \
  "select public.begin_square_terminal_checkout('$BOOKING_A1', 4700, 'dev', null);"
A1_S2_PID=$CONCURRENCY_SESSION_PID

concurrency_reap_psql_session "$A1_S1_PID" 15 "scenario A1 record"
a1_s2_ok=0
if concurrency_reap_psql_session "$A1_S2_PID" 15 "scenario A1 begin"; then
  a1_s2_ok=1
fi
assert_no_deadlock "$WORK_DIR/a1_s1.out"
assert_no_deadlock "$WORK_DIR/a1_s2.out"
[[ "$a1_s2_ok" == "0" ]] || concurrency_fail "scenario A1 begin should have been refused after settlement"
grep -Fq 'terminal_not_ready' "$WORK_DIR/a1_s2.out" || concurrency_fail "scenario A1 begin did not refuse settled booking with terminal_not_ready: $(cat "$WORK_DIR/a1_s2.out")"

[[ "$(sql "select payment || '|' || payment_method || '|' || round(paid_amount, 2)::text || '|' || status from public.bookings where id = '$BOOKING_A1';")" == "Paid in Full|card|47.00|Completed" ]] \
  || concurrency_fail "scenario A1 booking row mismatch"
[[ "$(sql "select status || '|' || outcome || '|' || square_payment_id from public.square_terminal_checkouts where id = '$ATTEMPT_A1';")" == "COMPLETED|settled|pay_conc_a1" ]] \
  || concurrency_fail "scenario A1 attempt row mismatch"
[[ "$(sql "select count(*) from public.square_terminal_checkouts where booking_id = '$BOOKING_A1';")" == "1" ]] \
  || concurrency_fail "scenario A1 should have exactly one attempt"

# Scenario A2: begin (lazy expiry) acquires booking lock first, record (late COMPLETED) waits behind it.
concurrency_start_psql_session sqterm_a2_s1 "$WORK_DIR/a2_s1.out" \
  "begin; select public.begin_square_terminal_checkout('$BOOKING_A2', 4700, 'dev', null); select pg_sleep(0.5); commit;"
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
[[ "$(sql "select count(*) from public.square_terminal_checkouts where booking_id = '$BOOKING_A2' and status = 'PENDING';")" == "1" ]] \
  || concurrency_fail "scenario A2 new PENDING attempt should exist"

# Scenario B: fresh TIMED_OUT hold blocks both Cash UPDATE and begin_square_terminal_checkout concurrently.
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
grep -Fq 'timed out on the Terminal' "$WORK_DIR/b_s2.out" || concurrency_fail "scenario B cash missing timed-out message: $(cat "$WORK_DIR/b_s2.out")"
grep -Fq 'timed out on the Terminal' "$WORK_DIR/b_s3.out" || concurrency_fail "scenario B begin missing timed-out message: $(cat "$WORK_DIR/b_s3.out")"

[[ "$(sql "select payment || '|' || status || '|' || coalesce(notes, '') from public.bookings where id = '$BOOKING_B';")" == "Due at Pick-up|Ready for collection|checked" ]] \
  || concurrency_fail "scenario B booking row mismatch"
[[ "$(sql "select count(*) || '|' || min(status) || '|' || min(error) from public.square_terminal_checkouts where booking_id = '$BOOKING_B';")" == "1|CANCELED|cancelled: TIMED_OUT" ]] \
  || concurrency_fail "scenario B attempt row mismatch"

# Scenario C. A verified timeout was checked, cash was taken, and a late
# callback arrives after a separate session has locked and committed cash.
ATTEMPT_C="$(sql "select public.begin_square_terminal_checkout('$BOOKING_C', 4700, 'dev', null);")"
sql "select public.record_square_terminal_checkout('$ATTEMPT_C', 'sq_conc_c', 'CANCELED', '', null, 'cancelled: TIMED_OUT');
     update public.square_terminal_checkouts set created_at = now() - interval '11 minutes' where id = '$ATTEMPT_C';" >/dev/null
[[ "$(sql "select public.confirm_square_terminal_checked('$ATTEMPT_C','$STAFF_1');")" == checked ]] \
  || concurrency_fail 'staff check did not clear the confirmed timeout'

concurrency_start_psql_session sqterm_c_cash "$WORK_DIR/c_cash.out" \
  "begin; update public.bookings set status='Completed', payment='Paid in Full', payment_method='cash', paid_amount=47
   where id='$BOOKING_C'; select pg_sleep(1); commit;"
C_CASH_PID=$CONCURRENCY_SESSION_PID
wait_for_booking_lock "$BOOKING_C"
concurrency_start_psql_session sqterm_c_card "$WORK_DIR/c_card.out" \
  "select public.record_square_terminal_checkout('$ATTEMPT_C','sq_conc_c','COMPLETED','pay_conc_c',4700,'');"
C_CARD_PID=$CONCURRENCY_SESSION_PID
concurrency_reap_psql_session "$C_CASH_PID" 15 'scenario C cash'
concurrency_reap_psql_session "$C_CARD_PID" 15 'scenario C late callback'
[[ "$(sql "select count(*) from smarter_dog_private.terminal_exceptions where checkout_id='$ATTEMPT_C'
       and kind='already_paid' and other_method='cash' and other_pence=4700 and reviewed_at is null;")" == 1 ]] \
  || concurrency_fail 'one open cash and card case expected'

# Both reviewers load the same case. The first holds the booking lock.
review() {
  printf "begin; set local request.jwt.claims='{\"sub\":\"%s\",\"role\":\"authenticated\"}'; set local role authenticated;
          select public.resolve_terminal_exception('%s','reconciled','Checked receipts')->>'reviewedAt';" "$1" "$ATTEMPT_C"
}
concurrency_start_psql_session sqterm_c_first "$WORK_DIR/c_first.out" \
  "$(review "$STAFF_1") select pg_sleep(1); commit;"
C_FIRST_PID=$CONCURRENCY_SESSION_PID
wait_for_booking_lock "$BOOKING_C"
concurrency_start_psql_session sqterm_c_second "$WORK_DIR/c_second.out" "$(review "$STAFF_2") commit;"
C_SECOND_PID=$CONCURRENCY_SESSION_PID
concurrency_reap_psql_session "$C_FIRST_PID" 15 'scenario C first review'
if concurrency_reap_psql_session "$C_SECOND_PID" 15 'scenario C competing review'; then
  concurrency_fail 'another reviewer replaced the original resolution'
fi
grep -Fq 'terminal_already_reviewed' "$WORK_DIR/c_second.out" || concurrency_fail 'wrong review conflict'
assert_no_deadlock "$WORK_DIR/c_second.out"

# Lose the first response and retry verbatim. Neither money nor audit changes.
original="$(sql "select reviewed_at from smarter_dog_private.terminal_exceptions where checkout_id='$ATTEMPT_C';")"
sql "$(review "$STAFF_1") commit;" >/dev/null
sql "select public.record_square_terminal_checkout('$ATTEMPT_C','sq_conc_c','COMPLETED','pay_conc_c',4700,'');" >/dev/null
[[ "$(sql "select count(*) from smarter_dog_private.terminal_exceptions e
    join public.square_terminal_checkouts t on t.id=e.checkout_id join public.bookings b on b.id=t.booking_id
    where e.checkout_id='$ATTEMPT_C' and e.reviewed_by='$STAFF_1' and e.reviewed_at='$original'::timestamptz
      and e.outcome='reconciled' and t.taken_pence=4700 and b.paid_amount=47 and b.payment_method='cash';")" == 1 ]] \
  || concurrency_fail 'review retry changed the receipts or decision'

echo 'Square Terminal concurrency checks passed (lock order, timeout, cash and late card, competing reviews and lost reply).'
