Status: Active
Issue: [#1476](https://github.com/leamonline/Smarter-dog-bookings/issues/1476)
Base: main 94cbab80
Last verified: 2026-12-12
Owners: Staff shell integration and independent UI slices below
Dependencies: None
Related requirements: [REQ-UX-001](../../product/requirements.md)
Related ADRs: None

## Goal

Let staff find the next task, record or appointment from the daily workspace on phones and desktops.

## Why

Staff need one-handed navigation, fast repeat bookings and clear handover information between grooms.

## Current behaviour

At the base revision App.jsx dispatches a week overview event from any page but WeekCalendarView listens only in Bookings. MobileNavStrip sits above the workspace. Today already highlights attention items, Inbox offers open and done lists and StaffModals can start another booking from history.

## Desired behaviour

Staff can use one search across sections, revisit records, triage unread threads and navigate a day by date, swipe or current time. Today shows tappable totals, important card facts and unfinished closing work. A new booking can start from a previous service or available time.

## Scope

Staff web UI, existing authorised reads, tests and flow documentation.

## Non-goals

No changes to customer policy, messaging semantics, payment processing, visit activation, permissions or deployment.

## Relevant code

App.jsx composes AppFrame, StaffRoutes and StaffModals. useBookingSession owns drafts. useFillViewportHeight handles mobile keyboard geometry. See [design rules](../../ux/design-system.md).

## Architecture

Keep the flex frame in charge of available space. Use the existing booking editor and server validation for every booking. Reuse staff profile routing and authorised data access. Search is read-only.

## Data/database changes

None.

## API changes

Component props and read helpers only. No server contract changes.

## UI changes

Use labelled buttons and keyboard access, preserve touch alternatives and respect safe areas. Keep loading and error separate from clear states. Preserve all existing safety, unpaid, deposit, late and communication states.

## Security/privacy considerations

Use synthetic test records. Keep recents scoped to the signed-in staff session. Do not log queries or customer details.

## Dependencies

No blockers listed on #1476. Review concurrent #604 calendar edits before merge. Inbox split view #1440 remains independent.

## Risks

Check short screens and keyboard overlap, stale query results, unavailability, overlapping cards, accidentally copied visit state and lost outstanding payments.

## Migration/rollout

No migration. Review draft PR before any separately authorised merge. Revert frontend changes through review if needed.

## Implementation sequence

1. Parallel writers own layout navigation, TodayView and today, WeekCalendarView and calendar controls including useWaitlistUpcoming, Inbox, new search files, and booking editor/detail including StaffModals and BookingCardNew respectively. Each owns related component tests. Calendar owns mobile-calendar and partial-day-closures specs.
2. Shell writer integrates callbacks in App.jsx, PageShell, keyboard shortcuts and index.css, then updates remaining browser tests and docs. No shared database, config or RPC edits.
3. Review combined layout and checks together before handover.

## Testing

Run focused Vitest component tests and Playwright adaptive-layout, viewport-continuity, mobile-calendar and day-stack-wallet with sample data. Run npm run check:docs, npm run check:design-system, npm run lint, npm run typecheck, npm run check:migrations, npm run test and npm run build.

## Observability

Use synthetic browser assertions for reachable actions and clipping, component tests for state transitions and existing error reporting. No new telemetry.

## Documentation updates

Update [staff flows](../../product/user-flows.md) and [Today](../../today-command-centre.md).

## Definition of done

All three requested groups implemented, documented, checked against the combined app and linked to review evidence. Release requires separate approval.

## Open questions

None for implementation.

## Checkpoint

On 12 December 2026 the combined candidate on ux/1476-staff added two
integration safeguards. The calendar marks a different week busy from its
first render so search cannot consume a deep link against stale rows.
Search and New message share useDialogViewport to fit the keyboard.
The focused useBookings prefetch and deep-link tests passed (15), as did
nine Chromium checks of touch targets, Today, calendar, Inbox and search.
Use the linked PR for final checks and the reviewed revision. Keep the plan
active through review and release verification.
