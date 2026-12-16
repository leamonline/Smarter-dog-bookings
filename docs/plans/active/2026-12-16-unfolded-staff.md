# Unfolded staff web workspace

Status: Active
Issue: #1514
Base: main 12f864e0
Last verified: 2026-12-16
Owners: Staff navigation, Inbox, day stack, diary
Dependencies: None
Related requirements: [Staff Inbox](../../app-inbox.md)
Related ADRs: None

## Goal
Check the day quickly in portrait and operate the salon in landscape.
## Why
An on-screen keyboard can obscure the reply. The wide diary spends space on permanent secondary tools.
## Current behaviour
The 48rem Inbox split and 64rem desktop shell respond independently of usable touch space.
## Desired behaviour
Keep one active thread, visible reply controls, an unobstructed diary and the selected visit alongside the queue.
## Scope
Unfolded touch web layouts and keyboard continuity.
## Non-goals
Native iOS, customer pages and changes to booking or messaging rules.
## Relevant code
AppToolbar, InboxWorkspaceShell, ThreadPane, WeekCalendarView and DayStack.
## Architecture
Use responsive layout around existing mounted state, with the visual viewport as the keyboard boundary.
## Data/database changes
None.
## API changes
None.
## UI changes
Compact top bar, expandable Month and Revenue, single portrait thread, focused typing and persistent landscape details.
## Security/privacy considerations
Use synthetic fixtures. Retain warnings and approvals.
## Dependencies
Keep #1440 triage and native Diary work separate.
## Risks
Rotation must preserve selected records, draft, cursor and history. Check multi-dog and closed days.
## Migration/rollout
Frontend only. Revert the layout patch to roll back.
## Implementation sequence
Exercise typing and resize first, then navigation, diary and day stack. Verify existing phone and desktop behaviour.
## Testing
Run the unfolded and viewport continuity Playwright specs offline, component tests and repository checks.
## Observability
Inspect visible bounds and focus in fixtures. No new telemetry.
## Documentation updates
Record test evidence and physical device gaps here.
## Definition of done
Check Safari and installed web app in both orientations with long replies, draft review, emoji, keyboard dismissal and folding. Confirm both seats and all day actions are reachable.
## Open questions
Verify actual keyboard toolbar and safe area geometry on hardware.

## Implementation and evidence

The layout targets coarse input at 600–1399 CSS pixels wide and at least 520 pixels tall. This leaves the 466 × 678 folded example on phone navigation in both orientations. Other touch screens that fit the same space also receive the layout. The landscape split starts at 48rem. The top bar keeps other sections and account actions under More.

The Inbox fills the visual viewport frame already measured by the app. While typing, the conversation list yields its width, the full review collapses to a warning and review control, and the reply and Send share a row. Search uses the space for the list. Editing an AI draft uses the review panel and keeps the manual reply separate.

The diary opens the existing date picker and weekly revenue calculation. Its two seats keep individual booking controls, including for households, since merging separate seats would obscure their independent statuses. Today shows grouped visits through the existing household card. The next arrival is a preview until staff select a visit. The selected card keeps its detail content while its layout changes.

### Repeatable checks

- Build with the offline variables in playwright.config.ts. Run the unfolded-staff and viewport-continuity specs, plus the fold-open adaptive-layout checks.
- In Chromium and WebKit, run the three unfolded journeys against synthetic data. Model the visual viewport at 626 × 890, 890 × 626, 939 × 1335 and 1335 × 939 with a 12px pan, and check text, cursor, Send, review, date and visit continuity.
- The physical keyboard toolbar, safe areas, larger text, Safari and installed web app still need the device checks above. Browser emulation cannot certify those.
