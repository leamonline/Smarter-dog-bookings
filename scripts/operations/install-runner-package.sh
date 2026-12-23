#!/usr/bin/env bash
# Both packages ship in Ubuntu. An unrelated vendor index must not prevent
# Swift signature verification or the encrypted backup from starting.
set -euo pipefail
case "${1:-}" in
  age|gnupg) package=$1 ;;
  *) echo "Expected age or gnupg" >&2; exit 2 ;;
esac

# Use the runner's signed distribution sources without editing its apt config.
sources=/etc/apt/sources.list.d/ubuntu.sources
if [[ ! -s "$sources" ]]; then
  sources=/etc/apt/sources.list
fi
test -s "$sources" || { echo "Ubuntu sources missing" >&2; exit 1; }
options=(-o "Dir::Etc::sourcelist=$sources" -o Dir::Etc::sourceparts=- -o Acquire::Retries=3)
sudo apt-get "${options[@]}" update --error-on=any -qq
sudo apt-get "${options[@]}" install -y -qq --no-install-recommends "$package"
