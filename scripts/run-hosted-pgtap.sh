#!/usr/bin/env bash
set -euo pipefail

# Usage: run-hosted-pgtap.sh <staging-project-ref> [supabase/tests/NNN_name.test.sql ...]
# With no test files, runs the default hosted suite below. Named files replace
# it; each must be an existing pgTAP file under supabase/tests/.
STAGING_PROJECT_REF="${1:?Usage: run-hosted-pgtap.sh <staging-project-ref> [supabase/tests/NNN_name.test.sql ...]}"
shift
EXPECTED_STAGING_PROJECT_REF="btjnxvgkpdbfrrqxvkfj"
PRODUCTION_PROJECT_REF="nlzhllhkigmsvrzduefz"

test "$STAGING_PROJECT_REF" = "$EXPECTED_STAGING_PROJECT_REF"
test "$STAGING_PROJECT_REF" != "$PRODUCTION_PROJECT_REF"

tests=(
  supabase/tests/100_customer_write_permissions.test.sql
  supabase/tests/120_trusted_contact_lock.test.sql
  supabase/tests/110_customer_cancellation.test.sql
  supabase/tests/115_customer_cancellation_concurrency.test.sql
  supabase/tests/125_merge_humans_opt_outs.test.sql
)

if [ "$#" -gt 0 ]; then
  tests=()
  for test_file in "$@"; do
    if [[ ! "$test_file" =~ ^supabase/tests/[0-9]{3}_[a-z0-9_]+\.test\.sql$ ]] || [ ! -f "$test_file" ]; then
      echo "Not a pgTAP file under supabase/tests/: $test_file" >&2
      exit 2
    fi
    tests+=("$test_file")
  done
fi

umask 077
credential_script="$(mktemp)"
credential_exports="$(mktemp)"
tap_dir="$(mktemp -d)"

cleanup() {
  rm -f "$credential_script"
  rm -f "$credential_exports"
  rm -rf "$tap_dir"
  unset PGPASSWORD || true
}
trap cleanup EXIT

command -v psql >/dev/null
command -v prove >/dev/null

test "$(cat supabase/.temp/project-ref)" = "$STAGING_PROJECT_REF"
supabase db dump --linked --schema public --dry-run > "$credential_script"
sed -En '/^export PG(HOST|PORT|USER|PASSWORD|DATABASE)=/p' \
  "$credential_script" > "$credential_exports"
test "$(wc -l < "$credential_exports" | tr -d ' ')" = 5
source "$credential_exports"

if [[ ! "${PGPASSWORD:-}" =~ ^[A-Za-z0-9_-]+$ ]]; then
  echo "Temporary password needs unsupported conninfo escaping." >&2
  exit 1
fi

psql -X -q --set ON_ERROR_STOP=1 \
  --command "set role postgres; create extension if not exists pg_net with schema extensions;"
extension_schema="$(
  psql -X -A -t -q --set ON_ERROR_STOP=1 \
    --command "select extnamespace::regnamespace::text from pg_extension where extname = 'pg_net';"
)"
test "$extension_schema" = "extensions"

for test_file in "${tests[@]}"; do
  tap_file="$tap_dir/$(basename "$test_file").tap"
  psql_args=(
    -X
    -A
    -t
    -q
    --set ON_ERROR_STOP=1
    --command "set role postgres; set search_path = public, extensions;"
  )

  # Two-session tests read the password for their dblink backends.
  if grep -q 'hosted_dblink_password' "$test_file"; then
    psql_args+=(--set=hosted_dblink_password="$PGPASSWORD")
  fi

  psql "${psql_args[@]}" --file "$test_file" > "$tap_file"
  prove --nocolor --exec cat "$tap_file"
done
