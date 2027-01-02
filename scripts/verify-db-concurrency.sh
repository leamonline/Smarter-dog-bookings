#!/usr/bin/env bash
# Run every local-only, genuine PostgreSQL multi-session gate.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

bash "$SCRIPT_DIR/verify-whatsapp-reschedule-concurrency.sh"
bash "$SCRIPT_DIR/verify-capacity-concurrency.sh"

bash "$SCRIPT_DIR/verify-holiday-concurrency.sh"

bash "$SCRIPT_DIR/verify-trusted-contacts-concurrency.sh"

bash "$SCRIPT_DIR/verify-emergency-rebooking-concurrency.sh"

bash "$SCRIPT_DIR/verify-waitlist-concurrency.sh"

bash "$SCRIPT_DIR/verify-square-terminal-concurrency.sh"

bash "$SCRIPT_DIR/verify-staff-reply-holds-concurrency.sh"

bash "$SCRIPT_DIR/verify-square-deposit-concurrency.sh"
