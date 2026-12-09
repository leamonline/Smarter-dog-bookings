# Module map (`src/`)

**Status:** Proposed evidence for [ADR 018](decisions/018-module-import-boundaries.md). The allow matrix is not an accepted rule yet.
**Authority:** Description of the booking app's source layout and the import edges counted in the tree.
**Baseline:** `main@5fc5ba2f93245a30eab98a898830de7b8d8b60a2`. Application source is unchanged by the change that added this page.
**Last verified:** 2 December 2026
**Issue:** [#1349](https://github.com/leamonline/Smarter-dog-bookings/issues/1349) (AE-04.1)

This page maps the staff dashboard and the customer portal, which share `src/`. The marketing site (`website/`) and the iPhone app (`ios/`) stay separate applications ([ADR 009](decisions/009-independent-applications-in-one-repository.md)). Edge Functions under `supabase/functions/` are a third runtime. A relative import from `src/` into that tree is an `outside` edge below.

## How the graph was counted

`node scripts/module-import-graph.mjs` walks `src/`, parses each `.js`, `.jsx`, `.ts` and `.tsx` file with the TypeScript compiler already installed for the app, and resolves relative specifiers with `scripts/moduleBoundaries.mjs`. No dependency was added. The script skips `src/test/`, `src/security/` and `*.test.*` / `*.spec.*` files, matching the lint exemption. On this baseline it resolved every relative import (0 unresolved) across **619** production files and found **62** imports that break the matrix below.

Stylesheets, SVG and JSON imports are assets. Any area may import an asset.

## Top-level areas

| Area | Production files | What it owns | May import |
|---|---:|---|---|
| `shell` | 4 | `src/index.jsx`, `src/App.jsx`, `src/CustomerApp.jsx`, `src/vite-env.d.ts`. Entrypoints and composition. | Every `src/` area, including the Supabase clients. |
| `components` | 373 | Screens, modals, the day stack, the booking wizard, shared UI. | `components`, `hooks`, `contexts`, `routing`, `engine`, `lib`, `constants`, `types`, `utils`, `designSystemHealth`, and `supabase/hooks` only. |
| `hooks` | 34 | UI state in `src/hooks/` (session, save, offline, reports). | `hooks`, `contexts`, `routing`, `engine`, `lib`, `constants`, `types`, `utils`, `data`, and all of `supabase`. |
| `contexts` | 2 | `SalonContext`, `ToastContext`. | `contexts`, `hooks`, `engine`, `lib`, `constants`, `types`, `utils`, and all of `supabase`. |
| `routing` | 3 | Entrypoint choice, today's landing path, document titles. | `routing`, `lib`, `constants`, `types`. |
| `supabase` | 117 | Data access. 83 of these files are `supabase/hooks`; the other 34 are clients, `rpc.ts`, repositories, transforms and generated `database.types.ts`. | Other `supabase` files, `engine`, `lib`, `constants`, `types`, `utils`, `data`. |
| `engine` | 41 | Pure booking, capacity, day and report calculations. | `engine`, `constants`, `types`, `utils`. |
| `lib` | 18 | Logger, storage, analytics, Turnstile, reminders, messaging helpers. | `lib`, `engine`, `constants`, `types`, `utils`. |
| `constants` | 11 | Salon grid, services, contact, settings defaults, breeds. | Other `constants` files. |
| `types` | 2 | Shared TypeScript types. | `types`, `constants`. |
| `utils` | 12 | Phone, money, text, images, search. | `utils`, `constants`, `types`. |
| `data` | 1 | `src/data/sample.js`, the deterministic offline sample. | `data`, `constants`, `types`. |
| `designSystemHealth` | 1 | Design-system ratchet definitions. | `designSystemHealth`, `constants`, `types`. |

`supabase/hooks` is called out inside `supabase` because the UI is allowed to call those hooks and is not allowed to reach the client, repositories, `rpc.ts` or transforms. The Debt #12 `no-restricted-imports` error already bans a component from importing the staff or customer client. That ban found nothing to report on this baseline: no production component imports either client.

The intended direction follows the data flow already used by the app: UI to hooks to repositories and RPCs, with `engine` kept free of React and of the data client. `shell` is the composition root, so it may construct the Supabase client (`src/index.jsx`, `src/App.jsx`).

## Paths to named domains

[#1349](https://github.com/leamonline/Smarter-dog-bookings/issues/1349) names seven domains. They are not folders. A file has one layer in the table above and a primary domain here. Several engine modules are shared by more than one domain (`bookingRules.ts`, `slotGrid.ts`, `londonTime.ts`). The warn-only lint enforces the layer matrix, because a domain rule cannot be expressed until the files sit in domain folders. That move is AE-04.3 and is not part of this map.

| Domain | Primary homes in `src/` |
|---|---|
| Booking | `engine/bookingRules.ts`, `bookingCreator.ts`, `bookingPolicy.ts`, `bookingConfirmation.ts`, `changeDeadline.ts`, `repeatBooking.ts`, `closedDay.ts`, `closures.ts`, `immediateBooking.ts`, `nextAvailableSlot.ts`; `components/booking/`, `components/customer/booking/`, `components/modals/` (new, reschedule, chain, date, waitlist), `components/views/booking-workspace/`; `supabase/repositories/bookingsRepo.ts`, `bookingPolicyRepo.ts`, `bookingConfirmationRepo.ts`, `bookingPolicyProjectionGuards.ts`; booking hooks under `supabase/hooks/` and `src/hooks/useBooking*.ts`. |
| Capacity | `engine/capacity.ts`, `occupancy.ts`, `utilisation.ts`, `slotGrid.ts`, `capacityParityFixtures.ts`; `components/booking/SlotGrid.jsx`, `components/dashboard/CapacityCard.jsx`. |
| Customers | `components/customer/` (outside the wizard), `components/views/humans/`, `components/views/directory/`, human and dog modals; `supabase/hooks/dogs/`, `supabase/hooks/humans/`, `dogsRepo.ts`, `humansRepo.ts`, `trustedContactsRepo.ts`, `signupApprovalRepo.ts`; `constants/breeds.ts`; `lib/dogPhoto.ts`. |
| Messaging | `components/views/inbox/`, `lib/whatsapp/unansweredRequest.ts`, `lib/sms/`, `lib/reminders/`, `lib/appInboxFlag.ts`; `supabase/appInbox.ts`, `whatsappRepo.ts`, `whatsappOptOutRepo.ts`, `aiMessagingRepo.ts`, inbox hooks; `engine/collectionNotice.ts`, `flowSessionSummary.ts`, `replyConfirmation.ts`, `reminderFailure.ts`, `whatsappReenable.ts`. |
| Payments | `engine/deposits.ts`, `pricing.ts`, `cashup.ts`; deposit and cash-up UI (`AwaitingDepositsCard`, `MiniInvoiceModal`, `WeeklyCashUp`, `WeeklyRevenueCard`); `useUnpaidFortnight.ts`. |
| Reporting | `engine/reportsAnalytics.ts`, `denials.ts`, `funnel.ts`, `funnelBlockers.ts`, `confirmFailure.ts`, `measurementWindow.ts`, `expectedRefusal.ts`; `components/views/reports/`; `useReportsData.ts`, `useDenialsData.ts`, `useFunnelData.ts`, `useRetentionData.ts`. |
| Staff day | `engine/today.ts`, `dayStack.ts`, `salonBoard.ts`, `dailyBrief.ts`, `lifecycleStamps.ts`, `needsAttention.ts`, `onTheWay.ts`, `safetyOrder.ts`, `workingHoursSince.ts`; `components/views/today/`, `routing/todayLanding.ts`; `useNeedsAttention.ts`, `useOnTheWaySignals.ts`, `useNextOpenDayBrief.ts`. |

Platform code, shared by every domain, is the shell, `components/ui/`, `components/layout/`, `components/auth/`, `contexts/`, `constants/`, `types/`, `utils/`, `lib/logger.ts`, `lib/storage.ts`, `lib/sentry.js`, and the Supabase clients, `rpc.ts` and `database.types.ts`.

## Imports that break the matrix

63 production import statements cross an edge the matrix does not allow. They are documented here and left in place. The ESLint rule `smarter-dog/import-boundaries` warns on the same 63 statements and reports no errors.

| Edge | Imports | What is happening |
|---|---:|---|
| `components` → `supabase` (past `supabase/hooks`) | 39 | Screens read transforms, repositories, `rpc.ts`, holidays, the app inbox and the dev-connection helper directly. |
| `engine` → `outside` (`supabase/functions/_shared`) | 10 | Pure channel, delivery, opt-out and greeting-name modules are imported so the browser and the Edge Function share one copy. |
| `components` → `outside` | 2 | A booking card and the reminder sender import Edge channel and delivery helpers. |
| `supabase/hooks` → `outside` | 2 | Delivery-failure hook imports Edge delivery status. |
| `lib` → `outside` | 1 | Reminder templates import the Edge collection fallback. |
| `components` → `data` | 2 | Inbox context and weekly cash-up import `src/data/sample.js` from the screen. |
| `engine` → `supabase` | 2 | `bookingConfirmation.ts` types come from a repository; `utilisation.ts` calls transforms. |
| `hooks` → `components` | 2 | Document title and scroll reset import `navConfig.jsx`. |
| `routing` → `hooks` | 1 | `documentTitle.ts` imports path constants from `useProfileRouting.ts`. |
| `constants` → `types` | 1 | `salonSettings.ts` imports types, while `types/index.ts` imports `constants/salon.ts`. |
| `utils` → `lib` | 1 | `formatOwnerLabel.js` imports the logger. |

### `components` → `supabase` (39)

- `src/components/booking/SlotGrid.jsx` → `src/supabase/transforms.ts`
- `src/components/customer/CustomerDashboard.jsx` → `src/supabase/transforms.ts`
- `src/components/customer/booking/AddDogInline.tsx` → `src/supabase/repositories/dogsRepo.ts` (type)
- `src/components/customer/booking/BookingConfirmation.tsx` → `src/supabase/repositories/dogsRepo.ts` (type)
- `src/components/customer/booking/BookingSummarySidebar.tsx` → `src/supabase/repositories/dogsRepo.ts` (type)
- `src/components/customer/booking/BookingWizard.tsx` → `src/supabase/repositories/dogsRepo.ts` (type)
- `src/components/customer/booking/BookingWizard.tsx` → `src/supabase/transforms.ts`
- `src/components/customer/booking/BookingWizard.tsx` → `src/supabase/rpc.ts` (type)
- `src/components/customer/booking/BookingWizard.tsx` → `src/supabase/customerBookingRules.ts`
- `src/components/customer/booking/DogSelection.tsx` → `src/supabase/repositories/dogsRepo.ts` (type)
- `src/components/customer/booking/SlotSelection.tsx` → `src/supabase/transforms.ts`
- `src/components/customer/groupUpcomingBookings.ts` → `src/supabase/repositories/bookingsRepo.ts` (type)
- `src/components/dashboard/CapacityCard.jsx` → `src/supabase/transforms.ts`
- `src/components/dashboard/MiniCalendarCard.jsx` → `src/supabase/transforms.ts`
- `src/components/dashboard/WeeklyRevenueCard.jsx` → `src/supabase/transforms.ts`
- `src/components/dev/DevConnectionBanner.jsx` → `src/supabase/devConnection.ts`
- `src/components/modals/ChainBookingModal.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/DatePickerModal.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/NewBookingModal.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/RescheduleModal.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/WaitlistModal.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/booking-detail/BookingDetailOverlays.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/booking-detail/resolveEditDay.ts` → `src/supabase/transforms.ts`
- `src/components/modals/booking-detail/useBookingDetailAutosave.ts` → `src/supabase/transforms.ts`
- `src/components/modals/human-card/AtAGlanceStrip.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/human-card/CancellationHistoryPanel.tsx` → `src/supabase/repositories/cancellationHistoryRepo.ts`
- `src/components/modals/human-card/DogsPanel.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/human-card/NoShowHistoryPanel.tsx` → `src/supabase/repositories/noShowHistoryRepo.ts`
- `src/components/modals/new-booking/AvailabilityCalendar.jsx` → `src/supabase/transforms.ts`
- `src/components/modals/new-client/NewClientWizard.jsx` → `src/supabase/transforms.ts`
- `src/components/views/humans/SignupApprovalQueue.tsx` → `src/supabase/repositories/signupApprovalRepo.ts`
- `src/components/views/inbox/conversation-list/ConversationListItem.jsx` → `src/supabase/appInbox.ts`
- `src/components/views/inbox/hooks/useCustomerContext.js` → `src/supabase/refreshOnResume.js`
- `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` → `src/supabase/appInbox.ts`
- `src/components/views/reports/WeeklyCashUp.jsx` → `src/supabase/transforms.ts`
- `src/components/views/reports/useWeeklyCashUp.js` → `src/supabase/transforms.ts`
- `src/components/views/settings/AccountSettings.jsx` → `src/supabase/repositories/accountRepo.ts`
- `src/components/views/settings/AiWhatsAppSettings.jsx` → `src/supabase/repositories/aiMessagingRepo.ts`
- `src/components/views/settings/HolidaySettings.tsx` → `src/supabase/holidays.ts`

### Cross-runtime imports into `supabase/functions/_shared` (15)

- `src/engine/bookingConfirmation.ts` → `channelPolicy.ts`, `recipients.ts`, `sendOutcome.ts`, `twilioDelivery.ts`
- `src/engine/collectionNotice.ts` → `channelPolicy.ts`
- `src/engine/customerName.ts` → `customerName.ts` (re-export; screens import the greeting rule from the engine)
- `src/engine/replyConfirmation.ts` → `reminderConfirmation.ts` (a type import, a value re-export, and a type re-export)
- `src/engine/whatsappReenable.ts` → `optOut.ts`
- `src/components/modals/booking-detail/DeliveryFailureCard.jsx` → `twilioDelivery.ts`
- `src/components/modals/send-reminder/channelAvailability.js` → `channelPolicy.ts`
- `src/supabase/hooks/useDeliveryFailures.ts` → `deliveryStatus.ts`, `twilioDelivery.ts`
- `src/lib/reminders/templates.js` → `collectionFallback.ts`

The engine and template files say why they import the Edge copy: one implementation of the channel and confirmation rules, shared with the function that sends. That reason is unchanged. The import still crosses from `src/` into the Edge tree.

### Other breaks (9)

- `src/components/views/inbox/hooks/useCustomerContext.js` → `src/data/sample.js`
- `src/components/views/reports/useWeeklyCashUp.js` → `src/data/sample.js`
- `src/engine/bookingConfirmation.ts` → `src/supabase/repositories/bookingConfirmationRepo.ts` (type)
- `src/engine/utilisation.ts` → `src/supabase/transforms.ts`
- `src/hooks/useDocumentTitle.js` → `src/components/layout/navConfig.jsx`
- `src/hooks/useMainScrollReset.js` → `src/components/layout/navConfig.jsx`
- `src/routing/documentTitle.ts` → `src/hooks/useProfileRouting.ts`
- `src/constants/salonSettings.ts` → `src/types/index.ts` (type)
- `src/utils/formatOwnerLabel.js` → `src/lib/logger.ts`

## Lint

`smarter-dog/import-boundaries` in `eslint.config.js` is **warn**. `npm run lint` runs `eslint .` with no `--max-warnings`, so warnings leave the command successful. Tests are exempt. The rule resolves the relative specifier and applies the same matrix as this page, which keeps it aligned with `src/hooks` versus `src/supabase/hooks`. Import declarations, re-exports, dynamic `import()` and inline `import("…")` types are all checked. It does not replace the error-level client ban on components.

Re-count after a later edit with `node scripts/module-import-graph.mjs`. Update this page when the set of violations changes. Promoting the rule to an error waits on [ADR 018](decisions/018-module-import-boundaries.md) being accepted.
