# Responsive staff Inbox and conversation

Status: Active  
Issue: [#1418](https://github.com/leamonline/Smarter-dog-bookings/issues/1418)  
Base: main at `61f8233eb6fcb2b625d693f01dd6d2e9c17e5f34`  
Last verified: 2026-12-06  
Owners: staff shell, Inbox workspace and synthetic test surfaces  
Dependencies: [PR #1412](https://github.com/leamonline/Smarter-dog-bookings/pull/1412) touches the message chronology separately; preserve its staff booking notes when integrating. No database dependency.  
Related requirements: [project intent](../../../PROJECT.md), [app Inbox](../../app-inbox.md)  
Related ADRs: none introduced

## Goal

Keep the same brand and workflows while giving the conversation most of the folded viewport and preserving draft, channel, selection and reading position during resize.

## Why

The dense original phone chrome competes with the chat and composer. A reported right-hand overlay also obscured controls; its owner and bounds are not established by the code.

## Current behaviour

The web staff shell uses the official lockup asset, brand stripe and a shared mobile nav; the workspace already uses one tree across viewport changes and measures its available visual height. A phone keyboard can shrink the visual viewport without resizing layout. The existing native staff swift target has Today and More; More opens the staff web routes in the browser. There is no parallel native Inbox screen to renovate in this slice.

## Desired behaviour

At compact widths use focused, branded chrome, a short conversation header, a contextual menu, a single-line composer that grows with the draft, and discoverable staff review controls. Use the existing split view at medium widths and docked context at wide widths. Never infer successful delivery from submission or attach a reaction without an exact target relationship.

## Scope

Staff web frame and toolbar; Inbox presentation, local composer choice and existing action integration; conversation and accessibility regression coverage. Wider routes receive shared frame side-inset and toolbar touch-target improvements, not independent redesigns.

## Non-goals

Changing permissions, scheduling policies, provider enforcement, native Today, database or production release. No hard-coded fold-device widths. Do not combine independently stored SMS and WhatsApp histories into new server-side conversation identities.

## Relevant code

- `src/components/ui/PageShell.jsx`, `src/components/layout/AppToolbar.jsx`, `src/hooks/useFillViewportHeight.js`: chrome and viewport.
- `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` and `ThreadPane.jsx`: data and conversation surface.
- `src/components/views/inbox/thread/ComposePanel.jsx`, `MessageBubble.jsx`: messaging presentation.
- `e2e/viewport-continuity.spec.ts`: browser continuity and geometry.
- `ios/SmarterDog/StaffRootView.swift`: native/web boundary.

## Architecture

Use existing pane state without mounting another composer. Compact web presentation is below the shared 48 rem transition; wide retains the existing 90 rem rail breakpoint. Existing viewport measurement remains the source for keyboard height. The frame applies browser-reported horizontal safe areas once; unsupported inset APIs fall back to zero. The Inbox uses less reserved space below the composer. Browser CSS cannot know the geometry of a system overlay that supplies neither insets nor viewport changes. No device-specific exclusion strip was added. Fold segment handling is not assumed when no usable segment information is exposed.

## Data/database changes

None.

## API changes

No server contract changes. The channel picker uses existing SMS/WhatsApp send paths, only offering an alternate SMS route when the exact matching existing thread and enabled contact are known. A new reply and a failed-message retry have independent routing; losing eligibility does not silently switch a pending draft to a different provider.

## UI changes

Use existing brand tokens and lockup. Compact controls keep named targets while large widths retain the context rail. Read-only upcoming booking summary uses the customer-context projection and existing appointment detail route; old-customer context is suppressed when selecting another thread. Reactions match provider IDs, with a fallback for missing targets. The compact review panel can open without a send. AI cannot overwrite typed text; dispatch and generation retain separate existing controls.

## Security/privacy considerations

No production reads or writes. Use the existing staff-authorised booking context and provider opt-out enforcement. Screenshots use repository demo data only. No new logging, secrets or monitoring.

## Dependencies

Coordinate chronology changes with #1412 before merging either PR. An approved draft does not authorise merging.

## Risks

Transient viewport geometry, narrow height, stale customer selection, missing reply metadata, and consent changes can produce misleading UI. Use synthetic resizing, focus and missing-data tests; fail closed on loss of alternate-channel eligibility.

## Migration/rollout

No schema work. Review the draft and validate a preview or local fixture on the actual handset before considering merge. Rollback is a source revert; no stored data to undo.

## Implementation sequence

1. Audit chrome, Inbox, native boundaries, baseline and open work.
2. Introduce compact shell and contextual workspace without changing pane identity.
3. Reuse booking projection, offer grouped reactions and honest delivery status.
4. Fit the keyboard-aware composer, test generation and explicit/missing channel selection.
5. Validate the viewport matrix, keyboard geometry, shared routes and accessibility. Capture synthetic screenshots.

## Testing

Run focused Inbox/component tests, repo lint/typecheck/docs/migrations/build and Vitest. Run the continuity, adaptive and accessibility Playwright suites against the offline fixture; simulate asymmetric viewport insets and keyboard. Collect physical Safari/installed PWA evidence separately. Never mark simulation as a handset pass.

## Observability

Record visible conversation height before/after, overflow and focus assertions, actual viewport / browser, and gaps. Do not collect production telemetry.

## Documentation updates

Keep this plan and its verification checkpoint linked from the issue and draft PR. Record any unresolved physical-device behaviour rather than guessing at the OS overlay.

## Definition of done

Review code, screenshots and regression evidence; approve native-device/PWA verification where available; confirm no draft loss, false delivery labels, layout-driven requests or workflow regression. Keep the PR a draft until explicit owner review.

## Open questions

What creates the reported overlay on the actual handset, and does its geometry appear in CSS insets or Visual Viewport measurements? This cannot be concluded from the repository.

## Checkpoint

Working branch `ux/1418-responsive-inbox`, tracked by #1418. The base and changed app have been rendered using the fictional offline fixture. The baseline already used `viewport-fit=cover`, `interactive-widget=resizes-content`, dynamic viewport sizing and keyboard measurement. Next: review final regression evidence, then verify the actual iPhone and installed web app.

### Measured performance and verification limits

On comparable local offline production builds, the Inbox route bundle increased from 56.25 to 58.49 kB gzip; the staff application bundle increased from 31.97 to 32.66 kB gzip. No dependencies were added. This is bundle evidence, not a device latency or energy benchmark. The compact/expanded/wide modes keep the same conversation tree; the existing data hooks do not switch on viewport width.

The simulated 466 × 678 screenshots use the synthetic staff conversation. Chromium and mobile-profile WebKit verification are separate from physical iPhone Duo, system overlay, VoiceOver and installed PWA checks.

### Hosted demo follow-up

The full-width sample-data warning made the hosted preview a poor comparison on a folded device. An intentional Vercel sample Preview now uses a small “Demo” label within the existing staff header. The build still requires sample mode and clears hosted bindings. The standard production warning is unchanged, as are actual network and staff error notices.

### Folded Inbox list follow-up

(Since PR #1448 the filter categories and on-demand bulk selection are gone: the list has Inbox N and Done, search shares a row with New message on phones, and selection starts with a long-press.)

The handset screenshot showed the toolbar, navigation, search and filter chips using nearly half the vertical space before the first row. In compact list mode, the branded toolbar places New message beside Menu, which contains navigation and New booking. A single control row contains search, all existing filter categories and on-demand bulk selection. The list prioritises a timestamp and message excerpt, retains the primary workflow status and the failed-send action, and keeps expanded list metadata at larger widths. This only uses the width the browser reports; an operating-system strip with no exposed dimensions cannot be reclaimed by the app.

### Folded New message dialog

The real handset screenshot showed system chrome over the portalled dialog, not only over an image viewer. New message now applies browser-reported safe areas to its own portal, sizes to the visual viewport while the keyboard is open, and places Close at the leading edge. Compact/touch layouts defer the keyboard until the user focuses Search. Its customer lookup, template policy, SMS routing and delivery code are unchanged. iOS may still draw overlays without reporting an inset; the app does not guess their width or disable zoom.
