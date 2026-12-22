#!/usr/bin/env bash
#
# Local two-session PostgreSQL concurrency proof for MCP booking confirmations.
#
# Proves that when synthetic OAuth customers A and B both prepare and race
# public.mcp_confirm_booking_action() for the single remaining large-dog slot
# on 2099-06-15 (12:30, full takeover), PostgreSQL commits exactly ONE winner
# and rejects the loser with a capacity error, leaving zero invalid rows.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/postgres-concurrency-driver.sh"
concurrency_init_local_supabase "MCP concurrency" "$REPO_ROOT"

export PGCONNECT_TIMEOUT=5
export PGOPTIONS="-c statement_timeout=60000 -c lock_timeout=10000"
PSQL=("${CONCURRENCY_PSQL[@]}")

USER_A="15890000-0000-4000-8000-000000000001"
USER_B="15890000-0000-4000-8000-000000000002"
HUMAN_A="15890000-0000-4000-8000-000000000011"
HUMAN_B="15890000-0000-4000-8000-000000000012"
DOG_A="15890000-0000-4000-8000-000000000101"
DOG_B="15890000-0000-4000-8000-000000000102"
CONFIG_ID="15890000-0000-4000-8000-0000000000c0"
TARGET_DATE="2099-06-15"
CLIENT_ID="chatgpt-staging-concurrency"
HASH_A="$(printf 'a%.0s' {1..64})"
HASH_B="$(printf 'b%.0s' {1..64})"
OUT_DIR="$(mktemp -d)"

cleanup() {
  rm -rf "$OUT_DIR"
  concurrency_sql --command="
    begin;
    set local session_replication_role = replica;
    delete from public.bookings where dog_id in ('$DOG_A'::uuid, '$DOG_B'::uuid);
    delete from public.booking_visits where human_id in ('$HUMAN_A'::uuid, '$HUMAN_B'::uuid);
    delete from public.booking_lineages where human_id in ('$HUMAN_A'::uuid, '$HUMAN_B'::uuid);
    delete from smarter_dog_private.mcp_pending_confirmations where user_id in ('$USER_A'::uuid, '$USER_B'::uuid);
    delete from smarter_dog_private.mcp_customer_grants where user_id in ('$USER_A'::uuid, '$USER_B'::uuid);
    delete from public.dogs where id in ('$DOG_A'::uuid, '$DOG_B'::uuid);
    delete from public.humans where id in ('$HUMAN_A'::uuid, '$HUMAN_B'::uuid);
    delete from auth.users where id in ('$USER_A'::uuid, '$USER_B'::uuid);
    delete from public.salon_config where id = '$CONFIG_ID'::uuid;
    commit;" >/dev/null 2>&1 || true
}
trap cleanup EXIT

# Seed deterministic fixtures and prepare one pending confirmation per customer.
concurrency_sql --command="
  begin;
  set local session_replication_role = replica;
  insert into auth.users (id) values ('$USER_A'::uuid), ('$USER_B'::uuid) on conflict do nothing;
  insert into public.humans (id, name, surname, address, customer_user_id, source, approved_at, policies_accepted_at, policies_version)
  values
    ('$HUMAN_A'::uuid, 'RaceA', 'Synthetic', '1 Race Way', '$USER_A'::uuid, 'existing', now(), now(), '2099-race'),
    ('$HUMAN_B'::uuid, 'RaceB', 'Synthetic', '2 Race Way', '$USER_B'::uuid, 'existing', now(), now(), '2099-race')
  on conflict (id) do nothing;
  insert into public.dogs (id, name, breed, human_id, size, is_pregnant)
  values
    ('$DOG_A'::uuid, 'GiantA', 'Retriever', '$HUMAN_A'::uuid, 'large', false),
    ('$DOG_B'::uuid, 'GiantB', 'Retriever', '$HUMAN_B'::uuid, 'large', false)
  on conflict (id) do nothing;
  insert into public.day_settings (setting_date, is_open) values ('$TARGET_DATE'::date, true)
  on conflict (setting_date) do update set is_open = true;
  delete from public.salon_config;
  insert into public.salon_config (id, enforce_server_capacity, daily_dog_cap)
  values ('$CONFIG_ID'::uuid, true, 14);
  delete from public.bookings where booking_date = '$TARGET_DATE'::date;
  set local session_replication_role = origin;
  commit;" >/dev/null

# Insert inert Vault values if missing so notify triggers do not abort local commits.
concurrency_sql --file="$REPO_ROOT/supabase/tests/fixtures/ensure_local_vault_secrets.psql" >/dev/null

concurrency_sql --command="
  begin;
  set local request.jwt.claims = '{\"sub\":\"$USER_A\",\"role\":\"authenticated\",\"aud\":\"authenticated\"}';
  set local role authenticated;
  select public.mcp_record_customer_consent('$CLIENT_ID', 'write', 3600);
  commit;" >/dev/null

concurrency_sql --command="
  begin;
  set local request.jwt.claims = '{\"sub\":\"$USER_B\",\"role\":\"authenticated\",\"aud\":\"authenticated\"}';
  set local role authenticated;
  select public.mcp_record_customer_consent('$CLIENT_ID', 'write', 3600);
  commit;" >/dev/null

CONF_A="$(concurrency_sql --command="
  begin;
  set local request.jwt.claims = '{\"sub\":\"$USER_A\",\"role\":\"authenticated\",\"aud\":\"authenticated\",\"client_id\":\"$CLIENT_ID\"}';
  set local role authenticated;
  select confirmation_id from public.mcp_prepare_booking_action(
    'create', 'race-a', '$HASH_A', '{}'::jsonb,
    '{\"p_booking_date\":\"$TARGET_DATE\",\"p_bookings\":[{\"dog_id\":\"$DOG_A\",\"slot\":\"12:30\",\"service\":\"full-groom\"}]}'::jsonb
  );
  commit;" | concurrency_trim)"

CONF_B="$(concurrency_sql --command="
  begin;
  set local request.jwt.claims = '{\"sub\":\"$USER_B\",\"role\":\"authenticated\",\"aud\":\"authenticated\",\"client_id\":\"$CLIENT_ID\"}';
  set local role authenticated;
  select confirmation_id from public.mcp_prepare_booking_action(
    'create', 'race-b', '$HASH_B', '{}'::jsonb,
    '{\"p_booking_date\":\"$TARGET_DATE\",\"p_bookings\":[{\"dog_id\":\"$DOG_B\",\"slot\":\"12:30\",\"service\":\"full-groom\"}]}'::jsonb
  );
  commit;" | concurrency_trim)"

# Fire both independent psql sessions simultaneously against the same 12:30 large-dog slot.
"${PSQL[@]}" -X -q -v ON_ERROR_STOP=1 --command="
  begin;
  set local request.jwt.claims = '{\"sub\":\"$USER_A\",\"role\":\"authenticated\",\"aud\":\"authenticated\",\"client_id\":\"$CLIENT_ID\"}';
  set local role authenticated;
  select public.mcp_confirm_booking_action('$CONF_A'::uuid, '$HASH_A');
  commit;" >"$OUT_DIR/a.out" 2>"$OUT_DIR/a.err" &
PID_A=$!

"${PSQL[@]}" -X -q -v ON_ERROR_STOP=1 --command="
  begin;
  set local request.jwt.claims = '{\"sub\":\"$USER_B\",\"role\":\"authenticated\",\"aud\":\"authenticated\",\"client_id\":\"$CLIENT_ID\"}';
  set local role authenticated;
  select public.mcp_confirm_booking_action('$CONF_B'::uuid, '$HASH_B');
  commit;" >"$OUT_DIR/b.out" 2>"$OUT_DIR/b.err" &
PID_B=$!

RC_A=0; wait "$PID_A" || RC_A=$?
RC_B=0; wait "$PID_B" || RC_B=$?

ACTIVE_COUNT="$(concurrency_sql --command="
  select count(*) from public.bookings
   where booking_date = '$TARGET_DATE'::date
     and slot = '12:30'
     and status = 'Booked';" | concurrency_trim)"

echo "session_a_rc=$RC_A session_b_rc=$RC_B active_bookings=$ACTIVE_COUNT"
if [ "$ACTIVE_COUNT" != "1" ]; then
  echo "FAIL: expected exactly 1 committed large-dog booking at $TARGET_DATE 12:30, got $ACTIVE_COUNT" >&2
  cat "$OUT_DIR/a.err" "$OUT_DIR/b.err" >&2 || true
  exit 1
fi
if { [ "$RC_A" -eq 0 ] && [ "$RC_B" -eq 0 ]; } || { [ "$RC_A" -ne 0 ] && [ "$RC_B" -ne 0 ]; }; then
  echo "FAIL: expected exactly one winner and one loser (got rc_a=$RC_A rc_b=$RC_B)" >&2
  cat "$OUT_DIR/a.err" "$OUT_DIR/b.err" >&2 || true
  exit 1
fi
echo "PASS: MCP two-session large-dog last-slot race committed exactly 1 booking and refused the contender."
