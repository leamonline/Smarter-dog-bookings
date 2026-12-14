#!/usr/bin/env bash
# PreToolUse guard adapter for Claude Code's Supabase MCP and shell guardrails.
#
# Validates the response from scripts/guard-supabase-hook.sh -> scripts/guard-supabase-migration.mjs
# so Claude Code and Antigravity share one launcher and target-classification boundary.
# .claude/settings.json intentionally omits permissions.allow and sets onFailure: "block".
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SUPERVISOR="$SCRIPT_DIR/../../scripts/guard-supabase-pretool.mjs"

# GUI sessions may omit Homebrew and nvm from PATH.
if ! command -v node >/dev/null 2>&1; then
  for bin in /opt/homebrew/bin /usr/local/bin "${HOME:-}/.nvm/versions/node"/v*/bin; do
    if [ -x "$bin/node" ]; then
      export PATH="$bin:$PATH"
      break
    fi
  done
fi

if output="$(node "$SUPERVISOR" claude 2>/dev/null)" && [ -n "$output" ]; then
  printf '%s\n' "$output"
else
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"Supabase guard unavailable. Operation blocked."}}\n'
fi
