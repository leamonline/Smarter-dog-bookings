Status: Active
Issue: #1440
Base: origin/main 79e4e62675524958601cf4f71688fa58c054352c
Last verified: 2026-12-17
Owners: Inbox workspace, list, appointment line and viewport tests
Dependencies: #1443, #1448, #1473, #1484 and #1521 (merged)
Related requirements: REQ-UX-001, FLOW-06
Related ADRs: None

### Goal
Make operational chats easy to find while keeping the thread usable at 600px.

### Why
Failures disappear from filtered lists and unfolded portrait currently hides the list during replies.

### Current behaviour
Offline Chromium at the base shows one 610px pane at 626px and a 300px list at 1280px. The shell, staffNavigation.css and history independently decide when to stack.

### Desired behaviour
Keep Open as the default. Use optional open queues, global search, an independent failed-chat count and safe row and selection commands. Keep one workspace across folds.

### Scope
Staff web Inbox UI, local list state, tests and product documentation.

### Non-goals
No messaging policy, booking operations, dashboard, native or hosted work.

### Relevant code
inboxListModel and useInboxListState derive rows. InboxWorkspaceShell and useInboxWorkspaceState own visibility and history. ThreadPane owns the appointment callback.

### Architecture
Reuse loaded flags, STOP checks and existing ID-scoped commands. Measure usable layout width independently of keyboard height.

### Data/database changes
None.

### API changes
None. Preserve existing primary URL keys.

### UI changes
Expose Filters, row menus and a compact appointment target. Keep named regions, keyboard focus, list errors and opt-in selection.

### Security/privacy considerations
Use synthetic fixtures. Exclude app-only and hidden IDs. No diagnostics in alerts.

### Dependencies
Preserve the merged regressions above and the customer care controls from #1524.

### Risks
Day grouping can reorder urgency. Use a flat queue. Check keyboard and safe-area geometry against the compact five-row case.

### Migration/rollout
Draft review only. Revert the frontend change if needed. No migration or deployment.

### Implementation sequence
1. Capture baseline and test queue order, search and selection in the model and controller.
2. Wire list controls and row commands. Check IDs and recovery.
3. Align shell, history and compact appointment. Exercise fold, keyboard and context.
4. Update FLOW-06 and design guidance. Record evidence in the draft.

### Testing
Use VITE_FORCE_OFFLINE=1. Run Vitest for Inbox, Playwright viewport-continuity on desktop, tablet, mobile and mobile-webkit, npm run lint, typecheck, check:docs, check:design-system and build.

### Observability
Compare synthetic list and thread captures at 390, 626 and 1280. Inspect geometry and focus in browser assertions.

### Documentation updates
Update product/user-flows.md and ux/design-system.md.

### Definition of done
Verify filters, failure recovery, selection, draft continuity and five rows locally. Record required checks and physical device follow-up for review.

### Open questions
Review open-only queues, conversation counts, compact exceptions, 240px list and row overflow with the owner.

## Checkpoint

- **Revision and ownership** — [#1440](https://github.com/leamonline/Smarter-dog-bookings/issues/1440),
  Codex in an isolated cloud checkout on `codex/1440-open-split`. Base above,
  frontend and test candidate `8812300533d14a6981197a6c7d98b96383b1b696`.
- **Evidence** — On 17 December, offline captures gave a 240px list and 370px
  thread at 626px. At 390px the single pane remained 374px. At 1280px the
  list remained 300px. Targeted Vitest passed 1,222 tests, Chromium passed
  all 84 continuity and unfolded cases plus nine applicable accessibility and
  smoke cases. Six project-specific checks skipped as configured. Typecheck,
  lint (127 warnings), design checks and both builds passed. The additional
  fold test caught a filter lost on Back after a URL replace. The list now
  restores the chosen primary filter when the pane history entry is consumed.
  See the draft linked from the issue for the full matrix and commands.
- **Next** — Review the choices above, required CI and physical iPhone, iPad
  and foldable behaviour before considering release. No hosted work in scope.
