#!/bin/bash
# Drives the sample-data screens on iPhone 18 Pro / Pro Max and iPhone Duo simulators
# and saves a screenshot plus the accessibility tree for each. No sign-in, no salon traffic.
set -u
OUT="$PWD/layout-shots"; mkdir -p "$OUT"
APP="$1"
BUNDLE=uk.co.smarterdog.app

capped() { perl -e 'alarm shift; exec @ARGV' "$@"; } # seconds command...

udid_for() { # name
  xcrun simctl list devices available -j | python3 -c '
import json,sys
name=sys.argv[1]
data=json.load(sys.stdin)["devices"]
hits=[(rt,d["udid"]) for rt,ds in data.items() if "iOS" in rt for d in ds if d["name"]==name]
hits.sort(key=lambda h:[int(x) for x in h[0].split("iOS-")[-1].split("-")[:2]])
print(hits[-1][1] if hits else "")' "$1"
}

boot() {
  xcrun simctl boot "$1" || true
  xcrun simctl bootstatus "$1" -b
  xcrun simctl status_bar "$1" override --time 10:05 || true
  xcrun simctl install "$1" "$APP"
  # Warm-up launch: the first one after boot is slow.
  xcrun simctl launch "$1" $BUNDLE -sampleHome >/dev/null || true
  sleep 20
}

launch() { # udid args...
  local u=$1; shift
  xcrun simctl terminate "$u" $BUNDLE >/dev/null 2>&1
  sleep 1
  xcrun simctl launch "$u" $BUNDLE "$@" >/dev/null || echo "LAUNCH FAILED $*"
  sleep 5
}

shot() { # udid name
  sleep 2
  axe screenshot --udid "$1" --output "$OUT/$2.png" >/dev/null || xcrun simctl io "$1" screenshot "$OUT/$2.png" || echo "SHOT FAILED $2"
  capped 30 axe describe-ui --udid "$1" > "$OUT/$2.json" 2>/dev/null || echo "TREE FAILED $2"
  xcrun simctl spawn "$1" launchctl list 2>/dev/null | grep -q "$BUNDLE" || echo "NOT RUNNING at $2"
}

tap() { axe tap --label "$2" --wait-timeout 4 --udid "$1" || echo "TAP FAILED '$2'"; sleep 2; }

# Second, shorter pass: keyboard, large text on Duo, and folding part way through a task.

# Tap the centre of the first element whose type or label matches, read from the live tree.
tap_el() { # udid jq-ish-key value
  local u=$1 key=$2 want=$3 xy
  xy=$(capped 30 axe describe-ui --udid "$u" 2>/dev/null | python3 -I -c '
import json,sys
key,want=sys.argv[1],sys.argv[2]
def walk(n):
    if isinstance(n,list):
        for x in n:
            r=walk(x)
            if r: return r
        return None
    f=n.get("frame") or {}
    if f.get("width",0)>0 and want in str(n.get(key) or ""):
        return "%d %d"%(f["x"]+f["width"]/2, f["y"]+f["height"]/2)
    return walk(n.get("children",[]))
try: print(walk(json.load(sys.stdin)) or "")
except Exception: pass' "$key" "$want")
  if [ -z "$xy" ]; then echo "TAP FAILED $key=$want"; return 1; fi
  axe tap -x ${xy% *} -y ${xy#* } --udid "$u" || echo "TAP FAILED $key=$want at $xy"
  sleep 3
}
fold() { capped 40 axe hinge set "$1" --udid "$DUO" || echo "HINGE FAILED $1"; sleep 4; }
flow() { # name, screen already set up on the open Duo
  shot "$DUO" "flow-$1-a-open"; fold closed; shot "$DUO" "flow-$1-b-closed"
  fold tabletop; shot "$DUO" "flow-$1-c-half"; fold open; shot "$DUO" "flow-$1-d-reopen"
}
type_in() { capped 30 axe type "$2" --udid "$1" || echo "TYPE FAILED $2"; sleep 2; }

# Make the on-screen keyboard appear.
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false

PRO=$(udid_for "iPhone 18 Pro"); DUO=$(udid_for "iPhone Duo")
echo "PRO=$PRO DUO=$DUO"

echo "=== iPhone Duo: folding ==="
date; boot "$DUO"; fold open
launch "$DUO" -sampleHome -sampleTab messages; tap_el "$DUO" type TextField; type_in "$DUO" 'Running ten minutes late'; flow message
date
launch "$DUO"; type_in "$DUO" '07700900123'; flow signin
date
launch "$DUO" -sampleBookGroom -samplePreset times; flow booking
date
launch "$DUO" -sampleHome -sampleTab dogs; tap_el "$DUO" AXLabel "Add a dog"; tap_el "$DUO" type TextField; type_in "$DUO" 'Rolo'; flow adddog
date
launch "$DUO" -sampleStaffToday; tap_el "$DUO" AXLabel "Moose"; flow staffsheet
date

echo "=== iPhone Duo: keyboard ==="
for pose in closed open; do
  fold $pose
  launch "$DUO" -sampleHome -sampleTab messages; tap_el "$DUO" type TextField; shot "$DUO" "kb-$pose-messages"
  tap_el "$DUO" AXLabel "Done"; shot "$DUO" "kb-$pose-messages-after-done"
  launch "$DUO"; shot "$DUO" "kb-$pose-signin-before"
  capped 30 axe swipe --start-x 200 --start-y 200 --end-x 200 --end-y 600 --udid "$DUO"; sleep 2; shot "$DUO" "kb-$pose-signin-after-swipe-down"
done
date

echo "=== iPhone 18 Pro: keyboard ==="
boot "$PRO"
launch "$PRO" -sampleHome -sampleTab messages; tap_el "$PRO" type TextField; shot "$PRO" kb-pro-messages
tap_el "$PRO" AXLabel "Done"; shot "$PRO" kb-pro-messages-after-done
launch "$PRO"; shot "$PRO" kb-pro-signin-before
capped 30 axe swipe --start-x 200 --start-y 200 --end-x 200 --end-y 700 --udid "$PRO"; sleep 2; shot "$PRO" kb-pro-signin-after-swipe-down
launch "$PRO"; capped 30 axe swipe --start-x 200 --start-y 420 --end-x 200 --end-y 120 --udid "$PRO"; sleep 2; shot "$PRO" kb-pro-signin-after-swipe-up
xcrun simctl shutdown "$PRO"
date

echo "=== iPhone Duo: large text ==="
xcrun simctl ui "$DUO" content_size accessibility-large
for pose in closed open; do
  fold $pose
  launch "$DUO" -sampleHome; shot "$DUO" "ax-$pose-home"
  launch "$DUO" -sampleHome -sampleTab messages; shot "$DUO" "ax-$pose-messages"
  launch "$DUO" -sampleBookGroom -samplePreset times; shot "$DUO" "ax-$pose-book-times"
  launch "$DUO" -sampleStaffToday; shot "$DUO" "ax-$pose-staff-today"
  launch "$DUO" -sampleStaffDiary; shot "$DUO" "ax-$pose-staff-diary"
done
xcrun simctl ui "$DUO" content_size large
date

# Keep the download small: JPEG copies, longest side 1400.
for f in "$OUT"/*.png; do sips -s format jpeg -s formatOptions 70 -Z 1400 "$f" --out "${f%.png}.jpg" >/dev/null && rm "$f"; done
ls "$OUT" | wc -l
