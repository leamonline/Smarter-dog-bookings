Status: Active
Issue: [#1441](https://github.com/leamonline/Smarter-dog-bookings/issues/1441)
Base: main at 3a66206d
Last verified: 2026-12-09
Owners: staff web Today, shared staff frame and Reports layout
Dependencies: None
Related requirements: Staff diary and booking workflow in [Today command centre](../../today-command-centre.md)
Related ADRs: None

## Goal and why

Staff can scan and work the day's diary with one hand on a narrow phone, an
unfolded phone or a desktop. A household arriving together needs one obvious
drop-off action and an itemised total, with individual controls for exceptions.

## Current and desired behaviour

Today composes a chronological feed, the wallet deck, a collected disclosure,
day totals and the Later backlog. Card height includes a mostly empty preview
and the return control follows the full details. Pin the focused card and tuck
the rest of the deck into the visible workspace. Keep history, focus, reduced
motion, collected and unpaid visibility, warnings, notes, delivery state, files,
recovery actions, availability, refresh, and day totals. Move the backlog to the
shared Reports layout.

## Scope and architecture

Update the pinned staff frame, Today header and wallet, and Reports route.
Group the day feed in the web presentation using a stable owner ID and a valid
arrival slot. Keep individual booking identity, revision, legal actions and
optimistic rollback. Keep the collected disclosure as a financial summary.
Use the existing booking write and payment recording paths per dog. Record bulk
payment as itemised balances, retaining any deposits and settled payments.

## Data, API and security

No schema, API, notification or policy changes. Use sample bookings only. No
live payment, customer access or production rollout is needed for verification.

## Implementation sequence

1. Move the safe-area inset to the staff frame and Later to Reports. Compact
   the date and day status.
2. Keep the resting deck in place while a card moves within the workspace.
   Scroll the focused details independently. Dismiss with Close, swipe or the
   bottom deck and restore focus and scroll.
3. Add household summaries and actions using the existing per-dog paths.
   Provide payment confirmation and report partial writes by dog.
4. Update the [Today guide](../../today-command-centre.md). Verify with focused
   component and browser tests, then the repository validation suite.

## Risks and observability

Check for scrolling or clipping when the deck changes height and when focus
returns from the bottom of a long day. A multi-dog action can partially save.
Show which rows failed and require reconciliation before recording money a
second time. Respect current status and balance when confirming a payment.

## Testing and definition of done

Exercise browser history, touch dismissal, overflow and simulated safe area
at 390px, 626px and 1280px with synthetic data. Check persisted per-dog sample
rows for payment and check-in, including deposits and partial failures.
Run documentation, lint, types, migration inventory, tests and build.
Record device and rollout verification limits. The frontend change can be
reverted with the release's usual rollback procedure.

## Open questions

Physical-device verification depends on access to the requested devices.

## Checkpoint

Implementation is available in [draft PR #1445](https://github.com/leamonline/Smarter-dog-bookings/pull/1445).
The existing shared status palette covers the requested colours. The web deck
keeps collected bookings at the scheduled time and retains the day summary's
settled and unpaid collected rows. Reports uses the current London date for the
unpaid fortnight and shares the retention fetch with Insights.

Local synthetic checks cover the wallet at 390px, 626px and 1280px in Chromium
and WebKit using an iPhone 16 profile. Chromium drove a touch swipe and WebKit
received the pointer sequence. The browser checks simulated status-bar
clearance. Household tests observed the individual booking rows after bulk and
individual check-in, deposit-adjusted payment, and a partial payment failure.
A browser check used two synthetic appointments in one slot to verify the
household at all three widths. Physical hardware and release verification
are pending.
