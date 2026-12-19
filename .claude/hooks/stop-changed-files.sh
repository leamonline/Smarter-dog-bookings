#!/usr/bin/env bash
# Stop hook: before Claude finishes a turn, lint and run the related Vitest
# tests for every src/ file changed in the working tree.
#
# WHY THIS EXISTS
#
# A lint error or broken colocated test otherwise surfaces only when CI runs
# after a push, costing a full round trip. These three checks take about 2s
# for a lint failure and about 13s for a passing change with its related tests
# (measured 19 December 2026), so they run on every turn that touched src/.
# Typecheck (about 17s for the whole project) and the build are left to the
# full local bar before pushing.
#
# Exit 2 sends the failures back to Claude to fix. When `stop_hook_active` is
# already true, Claude has had its one retry, so the hook lets it stop and
# report rather than looping. Written for macOS's default bash 3.2 (no
# mapfile, no associative arrays).
set -uo pipefail

input="$(cat)"
case "$input" in
  *'"stop_hook_active":true'* | *'"stop_hook_active": true'*) exit 0 ;;
esac

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

# Without installed dependencies there is nothing to run; never let npx fetch
# a package from a hook.
if [ ! -x node_modules/.bin/eslint ] || [ ! -x node_modules/.bin/vitest ]; then
  exit 0
fi

# GUI sessions may omit Homebrew and nvm from PATH (same fix as the guard hook).
if ! command -v node >/dev/null 2>&1; then
  for bin in /opt/homebrew/bin /usr/local/bin "${HOME:-}/.nvm/versions/node"/v*/bin; do
    if [ -x "$bin/node" ]; then
      export PATH="$bin:$PATH"
      break
    fi
  done
fi

files=""
for f in $( { git diff --name-only HEAD; git ls-files --others --exclude-standard; } 2>/dev/null \
            | grep -E '^src/.+\.(js|jsx|ts|tsx)$' | sort -u ); do
  [ -f "$f" ] && files="$files $f"
done
[ -z "$files" ] && exit 0

# Word-splitting $files is intended: src/ paths contain no spaces.
# shellcheck disable=SC2086
if ! out="$(node_modules/.bin/eslint --quiet $files 2>&1 \
  && node scripts/check-import-extensions.mjs 2>&1 \
  && node_modules/.bin/vitest related $files --run --reporter=dot 2>&1)"; then
  {
    echo "Changed-file checks failed. Fix these before finishing:"
    printf '%s\n' "$out" | tail -60
  } >&2
  exit 2
fi
exit 0
