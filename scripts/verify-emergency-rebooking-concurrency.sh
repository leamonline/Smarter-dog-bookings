#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/postgres-concurrency-driver.sh"

concurrency_init_local_supabase "Emergency rebooking concurrency" "$REPO_ROOT"

export EMERGENCY_REBOOKING_PSQL_BIN="$CONCURRENCY_PSQL_BIN"
python3 "$SCRIPT_DIR/verify-emergency-rebooking-concurrency.py"
