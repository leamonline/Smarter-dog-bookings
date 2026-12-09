# Staff Inbox triage review

> **Superseded in part (9 December 2026).** The owner's Inbox redesign brief (PR #1448)
> replaced the Needs you landing view, the secondary filter chips and the compact
> picker with two views, Inbox N and Done, and removed the Stopped chip from rows.
> The failure, STOP banner and unread-count findings below still apply.

- Status: Active
- Issue: [#1442](https://github.com/leamonline/Smarter-dog-bookings/issues/1442)
- Base: origin/main at 3a66206d
- Last verified: 2026-12-09
- Owners: Staff Inbox and navigation frontend, synthetic fixtures and tests
- Dependencies: None. The unpublished #1440 touch work and #1412 booking notes are separate.
- Related requirements: REQ-UX-001 and [staff Inbox flow](../../product/user-flows.md#flow-06--ai-assists-with-an-inbox-reply-or-booking-proposal)
- Related ADRs: None

## Goal and why

Staff can identify a failed or stopped chat, recover through an available action, and find the most urgent conversation on any supported width. Navigation and unread cues report what they count.

## Read-only discovery and state inventory

| Fix | Current code and observable states | Existing tests and discrepancies |
| --- | --- | --- |
| Failure | The agent stores Meta errors as JSON. `MessageBubble` renders failed, confirming, sending, success, retry failure, retry elsewhere, or no action, alongside inbound, outbound, template/system, non-text, media, reactions and delivery states. `ThreadPane` focuses the failed message by ID. `ComposePanel` and `TemplatePicker` handle the closed window, empty/selected template, missing fields, preview, pending, sent and send error. `useInboxActionHandlers` routes SMS separately; its WhatsApp retry has no client window check. `ConversationListItem` reserves a separate failure button that displaces the timestamp. | `MessageBubble.component.test.jsx`, `TemplatePicker.component.test.jsx`, `ThreadPane.component.test.jsx`, `ConversationPane.component.test.jsx`, `useInboxActionHandlers.component.test.jsx`, `useWhatsAppInbox.test.js`, accessibility and viewport suites. The list lookup in `inboxFetchers` fetches failure ID, conversation ID, error and timestamp only. `mergeFailedMessageFlags` keeps unresolved outbound failures. The denormalised preview can contain an accepted outbound whose status later changed to failed. Use the fallback copy and retain a follow-up for failed content. |
| STOP | `conversationWhatsappStop` handles number STOP, linked record off on the same number, linked record off on another number, clear state and non-WhatsApp. `NumberStoppedBanner` already preserves those states. `inboxWindowBadge` can advertise a template because it checks channel, last inbound/outbound and window without STOP. `conversationNeedsAttention` and awaiting reply do not exclude STOP. | `NumberStoppedBanner.component.test.jsx`, `helpers.test.js`, `inboxListModel.test.ts`. Both select shapes in `inboxFetchers` include channel, phone, human ID, conversation STOP timestamps and all linked-human fields read by the STOP helper. |
| Triage | `ConversationPane` has three desktop primary chips (Needs attention, All, Done), four secondary chips, and a compact picker combining all seven modes. There is no standalone failed-header chip on this base. The list shows loading, load error/retry, no conversations, empty filter, searching/no results, populated, compact selection/bulk, selected row and new-message entry. `useInboxListState` defaults to All and keeps global search. `useInboxWaitingTimes` displays no wait, numeric working time, or unavailable per row and never reuses failed schedule data. | `inboxListModel.test.ts`, `InboxView.component.test.jsx`, `ConversationPane.component.test.jsx`, `useInboxWaitingTimes.component.test.jsx`, viewport continuity. At 626px the base uses the compact layout. The breakpoint is outside this review. |
| Counts | `useWhatsAppUnread` sums unread messages on active WhatsApp-table rows. Desktop, mobile strip and focused mobile menu need consistent count labels. Today empty state also consumes the hook; WeekCalendarView does not directly use it at this revision. Counts are hidden at zero, visible when positive and visually capped at 99+. On read failure the last successful count persists. | Toolbar, Today empty-state tests and browser badge checks. Exact Needs you requires draft/booking joins, failure lookup, STOP and active sorting inputs and may include in-app rows. Use the supported fallback of unread open conversations with a lightweight count. Update all consumers. The main Inbox navigation keeps the Needs you landing view. Today’s explicitly labelled unread link opens the Unread filter. |
| Unread | `ConversationListItem` shows read/unread/selected/closed rows, various workflow states (draft, review, booking, snoozed, takeover), unread, channel, failure, working wait and window badges, timestamp, preview or empty preview, and selection controls. Desktop inbound previews can align right. | `ConversationListItem.component.test.jsx`, `inboxWorkspaceModel.test.js`, Inbox accessibility and viewport tests. Keep unread count in the row's accessible text and preserve existing selected and closed styles. |

## Scope, architecture and boundaries

Use the current staff read contracts, existing retry confirmation and TemplatePicker. Add a pure presenter using the shared window and STOP checks. Keep the raw error in a disclosure only. Treat the list fallback as staff copy. Sort triage in the list model and retain the current source recency for ties, All open and Done. The toolbar intentionally counts unread open WhatsApp/SMS conversations instead of unread messages. The existing full Inbox can include flagged app-only threads. A unified, lightweight Needs you read is a separate product/data follow-up.

- Data/database changes: None.
- API changes: Browser count query only. Existing delivery storage, notification semantics, customer wording and send APIs retain their contracts.
- Security/privacy: Synthetic captures only. Diagnostic text renders as plain text and never appears in a tooltip, preview or collapsed alert.
- Rollout: Draft PR only. Normal frontend review and deployment gates apply. Revert the frontend commits to roll back.
- Out of scope: Desktop customer panel, Done label, conversation menu dot, brand stripe, colour semantics and thread timestamp contrast.

## Implementation and verification

1. Present failed-send recovery and row geometry. Capture demo baseline before editing. Cover 131047, malformed metadata, generic failures, STOP and window checks. Preserve confirmed retry and separate SMS routing.
2. Add STOP label and exclusions. Test number and linked-record opt-outs and All open retention.
3. Add Needs you segments/default/sort, secondary filter picker and one schedule notice with the fixed demo schedule.
4. Count open unread conversations in the lightweight query and validate accessible labels on each navigation surface.
5. Style unread rows and verify text/chip contrast and accessible unread counts. Compare synthetic captures at 390, 626 and 1280px.

Run focused Vitest, existing Inbox/viewport Playwright tests and the three-width failed-row geometry regression. Run lint, typecheck, docs, migration-history check, full test and build. Record each fix in its own commit and open one draft PR with the issue, plan and captures.

## Open follow-ups

Consider including failed message text in the lightweight failure row read after agreeing on the preview data scope. An exact shared Needs you badge would need a dedicated bounded summary that matches the list and any enabled app-only scope. This review uses the current query vocabulary and approved template picker.

## Verification evidence

The [synthetic screenshots](../../ux/captures/2026-12-09-inbox-triage/) compare
the same three CSS widths and include the 390px failed-reply thread. The
browser regression checked timestamp alignment, chip containment, collapsed
diagnostics, initial failed-message focus and template focus on Chromium and
WebKit. In the All open view the sampled chips and preview text measured
7.21:1 or higher. The pre-existing WebKit new-message focus-return test also
fails on an unmodified archive of 3a66206d at its final opener-focus assertion.
It remains a separate follow-up. Browser checks use emulation and synthetic data.
