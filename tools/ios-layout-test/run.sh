#!/bin/bash
# Drives the sample-data screens on iPhone 18 Pro / Pro Max and iPhone Duo simulators
# and saves a screenshot plus the accessibility tree for each. No sign-in, no salon traffic.
set -u
OUT="$PWD/layout-shots"; mkdir -p "$OUT"
APP="$1"
BUNDLE=uk.co.smarterdog.app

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
  axe describe-ui --udid "$1" > "$OUT/$2.json" 2>/dev/null || echo "TREE FAILED $2"
  xcrun simctl spawn "$1" launchctl list 2>/dev/null | grep -q "$BUNDLE" || echo "NOT RUNNING at $2"
}

tap() { axe tap --label "$2" --wait-timeout 4 --udid "$1" || echo "TAP FAILED '$2'"; sleep 2; }

screens() { # udid prefix
  local u=$1 p=$2
  launch "$u";                                   shot "$u" "$p-signin"
  launch "$u" -sampleHome;                       shot "$u" "$p-home"
  for t in bookings dogs messages account; do
    launch "$u" -sampleHome -sampleTab "$t";     shot "$u" "$p-$t"
  done
  launch "$u" -sampleBookGroom;                  shot "$u" "$p-book-start"
  launch "$u" -sampleBookGroom -samplePreset times; shot "$u" "$p-book-times"
  launch "$u" -sampleBookedGroup;                shot "$u" "$p-booked"
  launch "$u" -sampleCancellation;               shot "$u" "$p-cancel-list"
  launch "$u" -sampleStaffToday;                 shot "$u" "$p-staff-today"
  tap "$u" "More";                               shot "$u" "$p-staff-more"
  launch "$u" -sampleStaffDiary;                 shot "$u" "$p-staff-diary"
}

xcrun simctl list runtimes; xcrun simctl list devices available
axe --version; axe hinge --help; axe rotate --help; axe tap --help

# Make the on-screen keyboard appear.
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false

PRO=$(udid_for "iPhone 18 Pro"); MAX=$(udid_for "iPhone 18 Pro Max"); DUO=$(udid_for "iPhone Duo")
echo "PRO=$PRO MAX=$MAX DUO=$DUO"

echo "=== iPhone 18 Pro ==="
boot "$PRO"
screens "$PRO" pro
# Keyboard
launch "$PRO" -sampleHome -sampleTab messages
axe describe-ui --udid "$PRO" | grep -i '"AXValue"\|TextField' | head
tap "$PRO" "Message Smarter Dog";               shot "$PRO" pro-kb-messages
launch "$PRO";                                  tap "$PRO" "Mobile number"; shot "$PRO" pro-kb-signin
launch "$PRO";                                  tap "$PRO" "Staff sign-in"; shot "$PRO" pro-staff-signin
tap "$PRO" "Password";                          shot "$PRO" pro-kb-staff-signin
launch "$PRO" -sampleHome -sampleTab dogs;      tap "$PRO" "Add a dog"; shot "$PRO" pro-dog-add
# Rotation
launch "$PRO" -sampleHome; axe rotate left --udid "$PRO" || echo ROTATE FAILED; sleep 3
screens "$PRO" proland
axe rotate right --udid "$PRO"; sleep 3
# Large text
for size in extra-extra-large accessibility-large; do
  xcrun simctl ui "$PRO" content_size "$size"
  screens "$PRO" "pro-text-$size"
done
xcrun simctl ui "$PRO" content_size large
xcrun simctl ui "$PRO" appearance dark
launch "$PRO" -sampleHome; shot "$PRO" pro-dark-home
launch "$PRO" -sampleStaffToday; shot "$PRO" pro-dark-staff-today
xcrun simctl ui "$PRO" appearance light
xcrun simctl shutdown "$PRO"

echo "=== iPhone 18 Pro Max ==="
boot "$MAX"; screens "$MAX" max; xcrun simctl shutdown "$MAX"

echo "=== iPhone Duo ==="
boot "$DUO"
for pose in closed open tabletop; do
  axe hinge set "$pose" --udid "$DUO" || echo "HINGE FAILED $pose"; sleep 4
  screens "$DUO" "duo-$pose"
  launch "$DUO" -sampleHome -sampleTab messages; tap "$DUO" "Message Smarter Dog"; shot "$DUO" "duo-$pose-kb-messages"
  launch "$DUO"; tap "$DUO" "Staff sign-in"; shot "$DUO" "duo-$pose-staff-signin"
  tap "$DUO" "Password"; shot "$DUO" "duo-$pose-kb-staff-signin"
  launch "$DUO" -sampleHome -sampleTab dogs; tap "$DUO" "Add a dog"; shot "$DUO" "duo-$pose-dog-add"
done
# Rotated
for pose in closed open; do
  axe hinge set "$pose" --udid "$DUO"; sleep 3
  launch "$DUO" -sampleHome; axe rotate left --udid "$DUO" || echo ROTATE FAILED; sleep 3
  screens "$DUO" "duo-$pose-rot"
  axe rotate right --udid "$DUO"; sleep 3
done
# Large text on both Duo screens
xcrun simctl ui "$DUO" content_size accessibility-large
for pose in closed open; do
  axe hinge set "$pose" --udid "$DUO"; sleep 3; screens "$DUO" "duo-$pose-text-ax"
done
xcrun simctl ui "$DUO" content_size large

# Fold and unfold part way through a task.
fold() { axe hinge set "$1" --udid "$DUO" || echo "HINGE FAILED $1"; sleep 4; }
flow() { # name, then the screen is already set up
  shot "$DUO" "flow-$1-a-open"; fold closed; shot "$DUO" "flow-$1-b-closed"
  fold tabletop; shot "$DUO" "flow-$1-c-half"; fold open; shot "$DUO" "flow-$1-d-reopen"
}
fold open
launch "$DUO" -sampleHome -sampleTab messages; tap "$DUO" "Message Smarter Dog"; axe type 'Running ten minutes late' --udid "$DUO"; flow message
launch "$DUO"; tap "$DUO" "Mobile number"; axe type '07700900123' --udid "$DUO"; flow signin
launch "$DUO" -sampleBookGroom -samplePreset times; axe swipe --start-x 300 --start-y 600 --end-x 300 --end-y 250 --udid "$DUO"; flow booking
launch "$DUO" -sampleHome -sampleTab dogs; tap "$DUO" "Add a dog"; axe type 'Rolo' --udid "$DUO"; flow adddog
launch "$DUO" -sampleStaffToday; tap "$DUO" "Biscuit"; shot "$DUO" probe-biscuit; flow staffsheet

# Keep the download small: JPEG copies, longest side 1400.
for f in "$OUT"/*.png; do sips -s format jpeg -s formatOptions 70 -Z 1400 "$f" --out "${f%.png}.jpg" >/dev/null && rm "$f"; done
ls "$OUT" | wc -l
