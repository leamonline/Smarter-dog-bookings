#!/usr/bin/env bash
# Disposable Supabase only. No HTTP work is committed. The contender sees a
# booking before the payment transaction commits, then must re-read the ledger.
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
source "$SCRIPT_DIR/postgres-concurrency-driver.sh"
concurrency_init_local_supabase "Overdue deposit protection" "$(cd "$SCRIPT_DIR/.." && pwd)"
export PGCONNECT_TIMEOUT=5
export PGOPTIONS="-c statement_timeout=30000 -c lock_timeout=10000"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/deposit-race.XXXXXX")"
sql() { concurrency_sql --command="$1"; }
human=30010000-0000-4000-8000-000000000010
dog=30010000-0000-4000-8000-000000000011
booking=30010000-0000-4000-8000-000000000012
customer=30010000-0000-4000-8000-000000000013
cleanup() {
  concurrency_terminate_named_backends sd_deposit_pay sd_deposit_check >/dev/null 2>&1 || true
  concurrency_cleanup_tracked_psql_sessions || true
  sql "begin;
    delete from public.deposit_payments where booking_id='$booking';
    delete from public.bookings where id='$booking';
    delete from public.booking_visits where human_id='$human';
    delete from public.booking_lineages where human_id='$human';
    delete from public.dogs where id='$dog';
    delete from public.humans where id='$human';
    delete from auth.users where id='$customer';
    commit;" >/dev/null
  rm -rf "$WORK_DIR"
}
# Use a unique fixture, with the global switch off between transactions.
sql "begin;
  set local session_replication_role=replica;
  insert into auth.users(id) values('$customer');
  insert into public.humans(id,name,surname,phone,customer_user_id,sms_opted_out)
    values('$human','Synthetic','Payment','07700'||'900301','$customer',false);
  insert into public.dogs(id,human_id,name,size) values('$dog','$human','Synthetic','small');
  insert into public.bookings(id,booking_date,slot,dog_id,size,service,status,payment,
    deposit_required,deposit_reference,deposit_due_by,visit_id)
    values('$booking',current_date+14,'10:00','$dog','small','full-groom','Booked','Due at Pick-up',
      true,'SDG-TEST',now()-interval '1 day',
      public.find_or_create_legacy_visit('$human',current_date+14,'deposit-concurrency'));
  set local session_replication_role=origin;
  select smarter_dog_private.advance_deposit('$booking','tick');
  commit;" >/dev/null
trap cleanup EXIT

# A winner holds the booking lock and opens a real pending Square attempt.
concurrency_start_psql_session sd_deposit_pay "$WORK_DIR/pay" \
  "begin; select public.prepare_square_deposit_charge('$booking','$customer');
   do \$barrier\$
   begin
     for attempt in 1..150 loop
       perform pg_stat_clear_snapshot();
       if exists (select from pg_stat_activity where application_name='sd_deposit_check'
                  and pg_backend_pid()=any(pg_blocking_pids(pid))) then
         return;
       end if;
       perform pg_sleep(0.05);
     end loop;
     raise exception 'final check never blocked on the payment transaction';
   end
   \$barrier\$;
   commit;"
pay_pid=$CONCURRENCY_SESSION_PID
for attempt in $(seq 1 100); do
  if [[ "$(sql "select exists(select from public.bookings where id='$booking' for update skip locked)")" == f ]]; then
    break
  fi
  sleep 0.03
done
[[ "$(sql "select exists(select from public.bookings where id='$booking' for update skip locked)")" == f ]] ||
  concurrency_fail "payment did not acquire the fixture lock"
# The sweep must skip the locked row. A direct final check must wait for
# the winner then see its newly inserted payment. Roll back test controls.
concurrency_start_psql_session sd_deposit_check "$WORK_DIR/check" \
  "begin;
   update smarter_dog_private.deposit_reminder_control set enabled=true;
   update smarter_dog_private.deposit_reminders
      set state='grace',provider_sid='test-deposit-race',delivered_at=now()-interval '7 hours',
          bank_required=false where booking_id='$booking';
   select public.run_legacy_deposit_auto_release();
   select smarter_dog_private.advance_deposit('$booking','tick');
   select 'result='||b.status||':'||c.state||':'||p.status
     from public.bookings b join smarter_dog_private.deposit_reminders c on c.booking_id=b.id
     join public.deposit_payments p on p.booking_id=b.id where b.id='$booking';
   rollback;"
check_pid=$CONCURRENCY_SESSION_PID
concurrency_reap_psql_session "$pay_pid" 15 "prepare payment"
concurrency_reap_psql_session "$check_pid" 15 "check overdue deposit"
grep -qx 'result=Booked:card_wait:pending' "$WORK_DIR/check" ||
  concurrency_fail "overdue release did not protect a racing card attempt"
echo "Overdue deposit concurrency passed"
