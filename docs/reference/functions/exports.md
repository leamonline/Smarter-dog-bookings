# JavaScript and TypeScript exports

One line per callable export, with compiler parameter names, re-export origin and an example lexical reference where found. Includes some view exports to keep workflow entry points visible. An options parameter can stand for destructuring. See [rebuild](../coverage.md#rebuild) for scope.

### EXPORT0001

`default(req, res)` · `api/mcp/customer.ts`

### EXPORT0002

`default(req, res)` · `api/mcp/staff.ts`

### EXPORT0003

`default(req, res)` · `api/oauth-consent.ts`

### EXPORT0004

`default(req, res)` · `api/oauth-protected-resource.ts`

### EXPORT0005

`buildAddonCatalogue()` · `mcp/availability.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0006

`computeAvailableDropOffs(input)` · `mcp/availability.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0007

`computeCanonicalActionHash(action, payload)` · `mcp/availability.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0008

`computeDepositSummary(dogCount, depositRequired)` · `mcp/availability.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0009

`dogBookingBlockReason(dog)` · `mcp/availability.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0010

`eligibleServicesForDog(dog, configPricing, now)` · `mcp/availability.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0011

`isConfirmedDogSize(size)` · `mcp/availability.ts`

### EXPORT0012

`londonTodayIso(now)` · `mcp/availability.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0013

`bookingHandler(audience, env, request)` · `mcp/booking.ts` · referenced in `api/mcp/customer.ts`

### EXPORT0014

`consentPageHandler(env)` · `mcp/consentPage.ts` · referenced in `api/oauth-consent.ts`

### EXPORT0015

`renderConsentPage(env)` · `mcp/consentPage.ts`

### EXPORT0016

`registerCustomerAuthenticatedTools(server, identity, env, request)` · `mcp/customerTools.ts` · referenced in `mcp/booking.ts`

### EXPORT0017

`buildProtectedResourceMetadata(env)` · `mcp/oauth.ts`

### EXPORT0018

`buildWwwAuthenticateHeader(canonicalOrigin)` · `mcp/oauth.ts` · referenced in `mcp/booking.ts`

### EXPORT0019

`clearJwksCache()` · `mcp/oauth.ts`

### EXPORT0020

`protectedResourceHandler(env)` · `mcp/oauth.ts` · referenced in `api/oauth-protected-resource.ts`

### EXPORT0021

`resolvePublicOrigin(env)` · `mcp/oauth.ts` · referenced in `mcp/booking.ts`

### EXPORT0022

`resolveSupabaseConfig(env)` · `mcp/oauth.ts` · referenced in `mcp/consentPage.ts`

### EXPORT0023

`verifyOAuthBearerToken(authHeader, env, request, nowMs)` · `mcp/oauth.ts` · referenced in `mcp/booking.ts`

### EXPORT0024

`registerBookingWidget(server)` · `mcp/widget.ts` · referenced in `mcp/booking.ts`

### EXPORT0025

`renderBookingWidgetHtml()` · `mcp/widget.ts`

### EXPORT0026

`disallowsEverything(robots)` · `scripts/lib/combined-output.mjs` · referenced in `scripts/build-combined.mjs`

### EXPORT0027

`findCollisions(websitePaths, bookingPaths)` · `scripts/lib/combined-output.mjs` · referenced in `scripts/build-combined.mjs`

### EXPORT0028

`mergeRobots(websiteRobots, prefixes)` · `scripts/lib/combined-output.mjs` · referenced in `scripts/build-combined.mjs`

### EXPORT0029

`loadEnvLocal(options)` · `scripts/lib/load-env-local.mjs` · referenced in `scripts/check-captcha-live.mjs`

### EXPORT0030

`comparePixels(a, b, options)` · `scripts/lib/png-compare.mjs` · referenced in `scripts/check-icons.mjs`

### EXPORT0031

`decodePng(buf)` · `scripts/lib/png-compare.mjs` · referenced in `scripts/check-icons.mjs`

### EXPORT0032

`combinedBuildEnvironment(env)` · `scripts/lib/preview-guard.mjs` · referenced in `scripts/build-combined.mjs`

### EXPORT0033

`isHostedSamplePreview(env)` · `scripts/lib/preview-guard.mjs` · referenced in `vite.config.js`

### EXPORT0034

`previewDataGuard(env)` · `scripts/lib/preview-guard.mjs` · referenced in `scripts/build-combined.mjs`

### EXPORT0035

`default()` · `src/App.jsx`

### EXPORT0036

`default()` · `src/CustomerApp.jsx`

### EXPORT0037

`CustomerUnavailablePage()` · `src/components/CustomerUnavailablePage.jsx` · referenced in `src/index.jsx`

### EXPORT0038

`CareList(options)` · `src/components/StaffCare.jsx` · referenced in `src/components/views/booking-workspace/BookingActionsPane.jsx`

### EXPORT0039

`StaffCare(options)` · `src/components/StaffCare.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0040

`StaffMisconfiguredPage()` · `src/components/StaffMisconfiguredPage.jsx` · referenced in `src/index.jsx`

### EXPORT0041

`StaffSearch(props)` · `src/components/StaffSearch.tsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0042

`CustomerLoginPage(options)` · `src/components/auth/CustomerLoginPage.jsx` · referenced in `.github/workflows/customer-journeys.yml`

### EXPORT0043

`DogSilhouetteScatter(options)` · `src/components/auth/DogSilhouetteScatter.jsx` · referenced in `src/components/auth/CustomerLoginPage.jsx`

### EXPORT0044

`LoginPage(options)` · `src/components/auth/LoginPage.jsx` · referenced in `src/App.jsx`

### EXPORT0045

`ResetPasswordPage()` · `src/components/auth/ResetPasswordPage.jsx` · referenced in `src/designSystemHealth/ratchets.ts`

### EXPORT0046

`getCustomerAuthRouteState(options)` · `src/components/auth/routeGuards.js` · referenced in `src/CustomerApp.jsx`

### EXPORT0047

`getSafeRedirectPath(from, fallback)` · `src/components/auth/routeGuards.js`

### EXPORT0048

`getStaffAuthRouteState(options)` · `src/components/auth/routeGuards.js` · referenced in `src/App.jsx`

### EXPORT0049

`BlockedSeatCell(options)` · `src/components/booking/BlockedSeatCell.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0050

`BookingCardNew(options)` · `src/components/booking/BookingCardNew.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0051

`CapacityOverrideDialog(options)` · `src/components/booking/CapacityOverrideDialog.jsx` · referenced in `src/components/booking/SlotRowMenu.jsx`

### EXPORT0052

`ClosureCard(options)` · `src/components/booking/ClosureCard.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0053

`GhostSeat(options)` · `src/components/booking/GhostSeat.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0054

`NeedsAttentionFrame(options)` · `src/components/booking/NeedsAttentionFrame.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0055

`RearrangeFrame(options)` · `src/components/booking/RearrangeFrame.jsx` · referenced in `src/components/layout/ClosedDayView.jsx`

### EXPORT0056

`SlotGrid(options)` · `src/components/booking/SlotGrid.jsx` · referenced in `src/components/dashboard/BookingMainPanel.jsx`

### EXPORT0057

`SlotRowMenu(options)` · `src/components/booking/SlotRowMenu.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0058

`computePlacement(rect, menuH, menuW)` · `src/components/booking/SlotRowMenu.jsx`

### EXPORT0059

`AddToCalendarButton(options)` · `src/components/customer/AddToCalendarButton.tsx` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0060

`AppointmentsSection(options)` · `src/components/customer/AppointmentsSection.jsx` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0061

`BookingCard(props)` · `src/components/customer/BookingCard.jsx` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0062

`CalendarSubscribeModal(options)` · `src/components/customer/CalendarSubscribeModal.tsx` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0063

`CustomerDashboard(options)` · `src/components/customer/CustomerDashboard.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0064

`DepositHoldInstructions(options)` · `src/components/customer/DepositHoldInstructions.tsx` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0065

`DepositNotices(options)` · `src/components/customer/DepositHoldInstructions.tsx` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0066

`DogsSection(options)` · `src/components/customer/DogsSection.jsx` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0067

`MyDetailsCard(options)` · `src/components/customer/MyDetailsCard.jsx` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0068

`TrustedHumansSection(options)` · `src/components/customer/TrustedHumansSection.jsx` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0069

`AddDogInline(options)` · `src/components/customer/booking/AddDogInline.tsx` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT0070

`BookedScreen(options)` · `src/components/customer/booking/BookedScreen.tsx` · referenced in `src/components/customer/booking/BookingTerminalScreen.tsx`

### EXPORT0071

`BookingConfirmation(options)` · `src/components/customer/booking/BookingConfirmation.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0072

`BookingRecovery(options)` · `src/components/customer/booking/BookingRecovery.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0073

`BookingSummarySidebar(options)` · `src/components/customer/booking/BookingSummarySidebar.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0074

`BookingTerminalScreen(props)` · `src/components/customer/booking/BookingTerminalScreen.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0075

`BookingWizard(props)` · `src/components/customer/booking/BookingWizard.tsx` · referenced in `ios/Package.swift`

### EXPORT0076

`CustomerWaitlist(options)` · `src/components/customer/booking/CustomerWaitlist.tsx` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0077

`WaitlistDialog(options)` · `src/components/customer/booking/CustomerWaitlist.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0078

`DateSelection(options)` · `src/components/customer/booking/DateSelection.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0079

`isContinueDisabled(options)` · `src/components/customer/booking/DateSelection.tsx`

### EXPORT0080

`DogSelection(options)` · `src/components/customer/booking/DogSelection.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0081

`MobileBookingEstimate(options)` · `src/components/customer/booking/MobileBookingEstimate.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0082

`InvalidRescheduleScreen(options)` · `src/components/customer/booking/NoticeScreens.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0083

`RequestSentScreen(options)` · `src/components/customer/booking/NoticeScreens.tsx` · referenced in `src/components/customer/booking/BookingTerminalScreen.tsx`

### EXPORT0084

`WaitlistScreen(options)` · `src/components/customer/booking/NoticeScreens.tsx` · referenced in `src/components/customer/booking/BookingTerminalScreen.tsx`

### EXPORT0085

`RepeatBookingNotice(options)` · `src/components/customer/booking/RepeatBookingNotice.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0086

`SavedBookingReceipt(options)` · `src/components/customer/booking/SavedBookingReceipt.tsx` · referenced in `src/components/customer/booking/BookingRecovery.tsx`

### EXPORT0087

`ServiceSelection(options)` · `src/components/customer/booking/ServiceSelection.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0088

`SlotSelection(options)` · `src/components/customer/booking/SlotSelection.tsx` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0089

`BackToDashboardButton(options)` · `src/components/customer/booking/SuccessShell.tsx` · referenced in `src/components/customer/booking/BookedScreen.tsx`

### EXPORT0090

`SuccessShell(options)` · `src/components/customer/booking/SuccessShell.tsx` · referenced in `src/components/customer/booking/BookedScreen.tsx`

### EXPORT0091

`TerminalNotice(options)` · `src/components/customer/booking/TerminalNotice.tsx` · referenced in `src/components/customer/booking/NoticeScreens.tsx`

### EXPORT0092

`WizardTick(options)` · `src/components/customer/booking/WizardTick.tsx` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT0093

`formatSlot(slot)` · `src/components/customer/booking/formatSlot.ts` · referenced in `src/components/booking/SlotRowMenu.jsx`

### EXPORT0094

`cardAnim(delay)` · `src/components/customer/dashboardConstants.js` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT0095

`formatDate(dateStr)` · `src/components/customer/dashboardConstants.js` · referenced in `src/components/customer/AppointmentsSection.jsx`

### EXPORT0096

`formatSlot(slot)` · `src/components/customer/dashboardConstants.js` · referenced in `src/components/booking/SlotRowMenu.jsx`

### EXPORT0097

`groupUpcomingBookings(bookings)` · `src/components/customer/groupUpcomingBookings.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0098

`AddressPicker(options)` · `src/components/customer/onboarding/AddressPicker.jsx` · referenced in `src/components/customer/MyDetailsCard.jsx`

### EXPORT0099

`JoinThePackOnboarding(options)` · `src/components/customer/onboarding/JoinThePackOnboarding.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0100

`JoinThePackWelcome(options)` · `src/components/customer/onboarding/JoinThePackWelcome.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0101

`PendingApprovalGate(options)` · `src/components/customer/onboarding/PendingApprovalGate.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0102

`ProfileGate(options)` · `src/components/customer/onboarding/ProfileGate.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0103

`SetPasswordGate(options)` · `src/components/customer/onboarding/SetPasswordGate.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0104

`EmergencyRebookPage(props)` · `src/components/customer/rebook/EmergencyRebookPage.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0105

`AgentFailuresCard(options)` · `src/components/dashboard/AgentFailuresCard.jsx` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0106

`BookingGridControls(options)` · `src/components/dashboard/BookingGridControls.jsx` · referenced in `src/components/dashboard/BookingMainPanel.jsx`

### EXPORT0107

`BookingHistoryCard(options)` · `src/components/dashboard/BookingHistoryCard.jsx` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0108

`BookingMainPanel(options)` · `src/components/dashboard/BookingMainPanel.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0109

`CapacityCard(options)` · `src/components/dashboard/CapacityCard.jsx` · referenced in `src/components/dashboard/OverviewDrawer.jsx`

### EXPORT0110

`CompactWorkflow(props)` · `src/components/dashboard/CompactWorkflow.ts` · referenced in `src/components/dashboard/RightRailCard.jsx`

### EXPORT0111

`SidebarExpansion(props)` · `src/components/dashboard/CompactWorkflow.ts` · referenced in `src/components/dashboard/SidebarCard.jsx`

### EXPORT0112

`DashboardShell(options)` · `src/components/dashboard/DashboardShell.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0113

`DaySettingsDrawer(options)` · `src/components/dashboard/DaySettingsDrawer.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0114

`DeliveryFailuresCard(options)` · `src/components/dashboard/DeliveryFailuresCard.jsx` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0115

`EmptyDayPanel(options)` · `src/components/dashboard/EmptyDayPanel.jsx` · referenced in `src/components/dashboard/BookingMainPanel.jsx`

### EXPORT0116

`LeftSidebar(options)` · `src/components/dashboard/LeftSidebar.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0117

`MiniCalendarCard(options)` · `src/components/dashboard/MiniCalendarCard.jsx` · referenced in `src/components/dashboard/LeftSidebar.jsx`

### EXPORT0118

`OverviewDrawer(options)` · `src/components/dashboard/OverviewDrawer.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0119

`RightRailCalmRow(options)` · `src/components/dashboard/RightRailCalmRow.jsx` · referenced in `src/components/dev/RightRailPreview.jsx`

### EXPORT0120

`RightRailCard(options)` · `src/components/dashboard/RightRailCard.jsx` · referenced in `src/components/dashboard/AgentFailuresCard.jsx`

### EXPORT0121

`RightWorkflowSidebar(options)` · `src/components/dashboard/RightWorkflowSidebar.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0122

`SidebarCard(options)` · `src/components/dashboard/SidebarCard.jsx` · referenced in `src/components/dashboard/BookingHistoryCard.jsx`

### EXPORT0123

`SidebarGroup(options)` · `src/components/dashboard/SidebarCard.jsx` · referenced in `src/components/dashboard/DashboardShell.jsx`

### EXPORT0124

`StaffRescheduleReviews()` · `src/components/dashboard/StaffRescheduleReviews.tsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0125

`TodoListCard(options)` · `src/components/dashboard/TodoListCard.jsx` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0126

`TomorrowRemindersCard(options)` · `src/components/dashboard/TomorrowRemindersCard.jsx` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0127

`UtilityTabs(options)` · `src/components/dashboard/UtilityTabs.jsx` · referenced in `src/components/dashboard/WorkflowStatusStrip.jsx`

### EXPORT0128

`WaitlistCard(options)` · `src/components/dashboard/WaitlistCard.jsx` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0129

`WeekOverviewCard(options)` · `src/components/dashboard/WeekOverviewCard.jsx` · referenced in `src/components/dashboard/OverviewDrawer.jsx`

### EXPORT0130

`WeeklyRevenueCard(options)` · `src/components/dashboard/WeeklyRevenueCard.jsx` · referenced in `src/components/dashboard/LeftSidebar.jsx`

### EXPORT0131

`WhatsAppInboxCard(options)` · `src/components/dashboard/WhatsAppInboxCard.jsx` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0132

`WorkflowStatusStrip(options)` · `src/components/dashboard/WorkflowStatusStrip.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0133

`resolveInboxTone(options)` · `src/components/dashboard/tone/inbox.ts` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0134

`resolveRemindersTone(options)` · `src/components/dashboard/tone/reminders.ts` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0135

`resolveTodosTone(options)` · `src/components/dashboard/tone/todos.ts` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0136

`resolveWaitlistTone(options)` · `src/components/dashboard/tone/waitlist.ts` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT0137

`DogSilhouette(options)` · `src/components/decor/index.jsx` · referenced in `src/components/dashboard/EmptyDayPanel.jsx`

### EXPORT0138

`FloatingDecor()` · `src/components/decor/index.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0139

`BookingWizardShellPreview()` · `src/components/dev/BookingWizardShellPreview.jsx` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT0140

`ComposePreview()` · `src/components/dev/ComposePreview.jsx` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT0141

`CustomerDashboardCardsPreview()` · `src/components/dev/CustomerDashboardCardsPreview.jsx` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT0142

`DevConnectionBanner(options)` · `src/components/dev/DevConnectionBanner.jsx` · referenced in `src/index.jsx`

### EXPORT0143

`NewClientPreview()` · `src/components/dev/NewClientPreview.jsx` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT0144

`RightRailPreview()` · `src/components/dev/RightRailPreview.jsx` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT0145

`UiKitchenSink()` · `src/components/dev/UiKitchenSink.jsx` · referenced in `src/App.jsx`

### EXPORT0146

`EmergencyClosureDashboardStage(options)` · `src/components/emergency/EmergencyClosureDashboardStage.jsx` · referenced in `src/components/emergency/EmergencyRebookingModal.jsx`

### EXPORT0147

`EmergencyClosureSetupStages(options)` · `src/components/emergency/EmergencyClosureSetupStages.jsx` · referenced in `src/components/emergency/EmergencyRebookingModal.jsx`

### EXPORT0148

`EmergencyRebookingModal(options)` · `src/components/emergency/EmergencyRebookingModal.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0149

`IconBlock(options)` · `src/components/icons/index.jsx`

### EXPORT0150

`IconCamera(options)` · `src/components/icons/index.jsx` · referenced in `src/components/modals/PhotoUploadModal.jsx`

### EXPORT0151

`IconEdit(options)` · `src/components/icons/index.jsx`

### EXPORT0152

`IconGallery(options)` · `src/components/icons/index.jsx` · referenced in `src/components/modals/PhotoGalleryModal.jsx`

### EXPORT0153

`IconMessage(options)` · `src/components/icons/index.jsx` · referenced in `src/components/modals/booking-detail/ReminderCard.jsx`

### EXPORT0154

`IconReopen(options)` · `src/components/icons/index.jsx` · referenced in `src/components/modals/booking-detail/BookingActions.jsx`

### EXPORT0155

`IconSearch(options)` · `src/components/icons/index.jsx` · referenced in `src/components/modals/AddDogModal.jsx`

### EXPORT0156

`IconTick(options)` · `src/components/icons/index.jsx` · referenced in `src/components/modals/booking-detail/BookingActions.jsx`

### EXPORT0157

`AppContextRow(options)` · `src/components/layout/AppContextRow.jsx` · referenced in `src/App.jsx`

### EXPORT0158

`AppToolbar(options)` · `src/components/layout/AppToolbar.jsx` · referenced in `src/App.jsx`

### EXPORT0159

`CalendarTabs(options)` · `src/components/layout/CalendarTabs.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0160

`ClosedDayView(options)` · `src/components/layout/ClosedDayView.jsx` · referenced in `src/components/dashboard/BookingMainPanel.jsx`

### EXPORT0161

`DayTab(options)` · `src/components/layout/DayTab.jsx` · referenced in `src/components/dashboard/MiniCalendarCard.jsx`

### EXPORT0162

`WaitlistCountBadge(options)` · `src/components/layout/DayTab.jsx` · referenced in `src/components/dashboard/MiniCalendarCard.jsx`

### EXPORT0163

`dayCircleStyle(options)` · `src/components/layout/DayTab.jsx` · referenced in `src/components/dashboard/MiniCalendarCard.jsx`

### EXPORT0164

`startOfDay(d)` · `src/components/layout/DayTab.jsx` · referenced in `ios/SmarterDog/BookingModels.swift`

### EXPORT0165

`MobileNavStrip(options)` · `src/components/layout/MobileNavStrip.jsx` · referenced in `src/App.jsx`

### EXPORT0166

`PrimaryNavigation(options)` · `src/components/layout/MobileNavStrip.jsx` · referenced in `src/components/layout/AppToolbar.jsx`

### EXPORT0167

`StaffModals(options)` · `src/components/layout/StaffModals.jsx` · referenced in `src/App.jsx`

### EXPORT0168

`StaffRoutes(options)` · `src/components/layout/StaffRoutes.jsx` · referenced in `src/App.jsx`

### EXPORT0169

`WeekCalendarView(options)` · `src/components/layout/WeekCalendarView.jsx` · referenced in `src/App.jsx`

### EXPORT0170

`navLabelFor(item, awaitingReply, pendingSignups)` · `src/components/layout/navConfig.jsx` · referenced in `src/components/layout/MobileNavStrip.jsx`

### EXPORT0171

`navTargetFor(item, currentDateStr)` · `src/components/layout/navConfig.jsx` · referenced in `src/components/layout/MobileNavStrip.jsx`

### EXPORT0172

`sectionKeyFor(pathname)` · `src/components/layout/navConfig.jsx` · referenced in `src/hooks/useMainScrollReset.js`

### EXPORT0173

`sectionScrollsInShell(pathname)` · `src/components/layout/navConfig.jsx` · referenced in `src/App.jsx`

### EXPORT0174

`sectionSurfaceClass(pathname)` · `src/components/layout/navConfig.jsx` · referenced in `src/App.jsx`

### EXPORT0175

`sectionTitleFor(pathname)` · `src/components/layout/navConfig.jsx` · referenced in `src/components/layout/AppContextRow.jsx`

### EXPORT0176

`AddDogModal(options)` · `src/components/modals/AddDogModal.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0177

`AddHumanModal(options)` · `src/components/modals/AddHumanModal.jsx`

### EXPORT0178

`BookingDetailModal(options)` · `src/components/modals/BookingDetailModal.jsx` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0179

`ChainBookingModal(options)` · `src/components/modals/ChainBookingModal.jsx` · referenced in `src/components/modals/dog-card/DogChainBooking.jsx`

### EXPORT0180

`CloseTimesDialog(options)` · `src/components/modals/CloseTimesDialog.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0181

`ConfirmDeleteModal(options)` · `src/components/modals/ConfirmDeleteModal.jsx` · referenced in `src/components/modals/booking-detail/BookingActions.jsx`

### EXPORT0182

`ConfirmDialog(options)` · `src/components/modals/ConfirmDialog.jsx` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0183

`DatePickerModal(options)` · `src/components/modals/DatePickerModal.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0184

`DogCardModal(options)` · `src/components/modals/DogCardModal.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0185

`FreedSpaceWaitlistPrompt(options)` · `src/components/modals/FreedSpaceWaitlistPrompt.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0186

`HumanCardModal(options)` · `src/components/modals/HumanCardModal.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0187

`NewBookingModal(options)` · `src/components/modals/NewBookingModal.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0188

`PhotoGalleryModal(options)` · `src/components/modals/PhotoGalleryModal.jsx` · referenced in `src/components/modals/dog-card/DogPhotoGallery.jsx`

### EXPORT0189

`PhotoLightbox(options)` · `src/components/modals/PhotoLightbox.jsx` · referenced in `src/components/modals/PhotoGalleryModal.jsx`

### EXPORT0190

`PhotoUploadModal(options)` · `src/components/modals/PhotoUploadModal.jsx` · referenced in `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

### EXPORT0191

`RecurringBookingModal(options)` · `src/components/modals/RecurringBookingModal.jsx` · referenced in `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

### EXPORT0192

`RemindersModal(options)` · `src/components/modals/RemindersModal.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0193

`RescheduleModal(options)` · `src/components/modals/RescheduleModal.jsx` · referenced in `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

### EXPORT0194

`ClosureRearrangementTodo(options)` · `src/components/modals/TodoModal.jsx`

### EXPORT0195

`RescheduleRequestTodo(options)` · `src/components/modals/TodoModal.jsx`

### EXPORT0196

`TodoModal(options)` · `src/components/modals/TodoModal.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0197

`UnavailableTypedTodo(options)` · `src/components/modals/TodoModal.jsx`

### EXPORT0198

`WaitlistModal(options)` · `src/components/modals/WaitlistModal.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0199

`AppointmentDetailsCard(options)` · `src/components/modals/booking-detail/AppointmentDetailsCard.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0200

`BookingActions(options)` · `src/components/modals/booking-detail/BookingActions.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0201

`BookingAlerts(options)` · `src/components/modals/booking-detail/BookingAlerts.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0202

`BookingDetailOverlays(options)` · `src/components/modals/booking-detail/BookingDetailOverlays.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0203

`BookingHeader(options)` · `src/components/modals/booking-detail/BookingHeader.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0204

`BookingMetaFooters(options)` · `src/components/modals/booking-detail/BookingMetaFooters.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0205

`BookingReminderModal(options)` · `src/components/modals/booking-detail/BookingReminderModal.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0206

`BookingStatusBar(options)` · `src/components/modals/booking-detail/BookingStatusBar.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0207

`DeliveryFailureCard(options)` · `src/components/modals/booking-detail/DeliveryFailureCard.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0208

`DepositSection(options)` · `src/components/modals/booking-detail/DepositSection.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0209

`ExitConfirmDialog(options)` · `src/components/modals/booking-detail/ExitConfirmDialog.jsx` · referenced in `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

### EXPORT0210

`PaymentHistoryPanel(options)` · `src/components/modals/booking-detail/PaymentHistoryPanel.jsx` · referenced in `src/components/modals/booking-detail/ServicesPaymentCard.jsx`

### EXPORT0211

`PaymentStateSection(options)` · `src/components/modals/booking-detail/PaymentStateSection.jsx` · referenced in `src/components/modals/booking-detail/ServicesPaymentCard.jsx`

### EXPORT0212

`PickupPersonField(options)` · `src/components/modals/booking-detail/PickupPersonField.jsx` · referenced in `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`

### EXPORT0213

`ReminderCard(options)` · `src/components/modals/booking-detail/ReminderCard.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0214

`ServicesAddonsCard(options)` · `src/components/modals/booking-detail/ServicesAddonsCard.jsx` · referenced in `src/components/modals/booking-detail/ServicesPaymentCard.jsx`

### EXPORT0215

`ServicesPaymentCard(options)` · `src/components/modals/booking-detail/ServicesPaymentCard.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0216

`bookingPricingDate(booking, currentDateStr, editDate)` · `src/components/modals/booking-detail/resolveEditDay.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0217

`resolveEditDay(options)` · `src/components/modals/booking-detail/resolveEditDay.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0218

`CardRow(options)` · `src/components/modals/booking-detail/shared.jsx`

### EXPORT0219

`DetailRow(options)` · `src/components/modals/booking-detail/shared.jsx` · referenced in `src/components/customer/MyDetailsCard.jsx`

### EXPORT0220

`FinanceLabel(options)` · `src/components/modals/booking-detail/shared.jsx` · referenced in `src/components/modals/booking-detail/PaymentStateSection.jsx`

### EXPORT0221

`LogisticsLabel(options)` · `src/components/modals/booking-detail/shared.jsx` · referenced in `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`

### EXPORT0222

`Row(options)` · `src/components/modals/booking-detail/shared.jsx` · referenced in `ios/SmarterDog/BookingModels.swift`

### EXPORT0223

`SectionCard(options)` · `src/components/modals/booking-detail/shared.jsx` · referenced in `src/components/modals/ChainBookingModal.jsx`

### EXPORT0224

`useBookingDetailAutosave(options)` · `src/components/modals/booking-detail/useBookingDetailAutosave.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0225

`useBookingDetailClose(options)` · `src/components/modals/booking-detail/useBookingDetailClose.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0226

`applyReminderSentOverride(booking, override)` · `src/components/modals/booking-detail/useReminderSentOverride.ts`

### EXPORT0227

`useReminderSentOverride(booking)` · `src/components/modals/booking-detail/useReminderSentOverride.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0228

`CollectionNoticeModal(options)` · `src/components/modals/collection-notice/CollectionNoticeModal.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0229

`BroadcastMessageModal(options)` · `src/components/modals/day-closure/BroadcastMessageModal.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0230

`ConfirmReportedSize(options)` · `src/components/modals/dog-card/ConfirmReportedSize.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0231

`DogCardActions(options)` · `src/components/modals/dog-card/DogCardActions.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0232

`DogCardLoading(options)` · `src/components/modals/dog-card/DogCardFallbacks.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0233

`DogCardNotFound(options)` · `src/components/modals/dog-card/DogCardFallbacks.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0234

`DogCardHeader(options)` · `src/components/modals/dog-card/DogCardHeader.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0235

`DogChainBooking(options)` · `src/components/modals/dog-card/DogChainBooking.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0236

`findLastBooking(dog, bookingsByDate)` · `src/components/modals/dog-card/DogChainBooking.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0237

`DogDetailsSection(options)` · `src/components/modals/dog-card/DogDetailsSection.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0238

`DogPhotoGallery(options)` · `src/components/modals/dog-card/DogPhotoGallery.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0239

`AboutDog(options)` · `src/components/modals/dog-card/DogProfile.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0240

`DogProfile(options)` · `src/components/modals/dog-card/DogProfile.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0241

`HandlingAlerts(options)` · `src/components/modals/dog-card/DogProfile.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0242

`GroomingHistory(options)` · `src/components/modals/dog-card/GroomingHistory.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0243

`LastGroomPhoto(options)` · `src/components/modals/dog-card/LastGroomPhoto.jsx` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0244

`calcAge(dob)` · `src/components/modals/dog-card/helpers.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0245

`formatBookingDate(iso)` · `src/components/modals/dog-card/helpers.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0246

`isGroomed(booking)` · `src/components/modals/dog-card/helpers.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0247

`normalisePhoneDigits(phone)` · `src/components/modals/dog-card/helpers.js` · defined in `src/utils/phone.js` · referenced in `ios/SmarterDog/PhoneNumber.swift`

### EXPORT0248

`profileVisits(dogId, history, bookingsByDate)` · `src/components/modals/dog-card/helpers.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0249

`serviceName(id)` · `src/components/modals/dog-card/helpers.js` · referenced in `ios/SmarterDog/CustomerV2.swift`

### EXPORT0250

`telLink(phone)` · `src/components/modals/dog-card/helpers.js` · defined in `src/utils/phone.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0251

`titleCase(str)` · `src/components/modals/dog-card/helpers.js` · defined in `src/utils/text.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT0252

`validateContactPhone(raw)` · `src/components/modals/dog-card/helpers.js` · defined in `src/utils/phone.js` · referenced in `src/components/customer/TrustedHumansSection.jsx`

### EXPORT0253

`waLink(phone)` · `src/components/modals/dog-card/helpers.js` · defined in `src/utils/phone.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0254

`ConfirmReportedSize(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/ConfirmReportedSize.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0255

`DogCardActions(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogCardActions.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0256

`DogCardHeader(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogCardHeader.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0257

`DogCardLoading(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogCardFallbacks.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0258

`DogCardNotFound(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogCardFallbacks.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0259

`DogChainBooking(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogChainBooking.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0260

`DogDetailsSection(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogDetailsSection.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0261

`DogPhotoGallery(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogPhotoGallery.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0262

`GroomingHistory(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/GroomingHistory.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0263

`calcAge(dob)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/helpers.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0264

`findLastBooking(dog, bookingsByDate)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/DogChainBooking.jsx` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0265

`telLink(phone)` · `src/components/modals/dog-card/index.js` · defined in `src/utils/phone.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0266

`titleCase(str)` · `src/components/modals/dog-card/index.js` · defined in `src/utils/text.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT0267

`useDogEditForm(options)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/useDogEditForm.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0268

`useResolvedDog(dogId, dogs, fetchDogById)` · `src/components/modals/dog-card/index.js` · defined in `src/components/modals/dog-card/useResolvedDog.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0269

`waLink(phone)` · `src/components/modals/dog-card/index.js` · defined in `src/utils/phone.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0270

`returnWindow(history, lastDate, today)` · `src/components/modals/dog-card/returnWindow.ts` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0271

`useDogEditForm(options)` · `src/components/modals/dog-card/useDogEditForm.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0272

`useGroomingHistory(dogId, fetchBookingHistoryForDog)` · `src/components/modals/dog-card/useGroomingHistory.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0273

`useResolvedDog(dogId, dogs, fetchDogById)` · `src/components/modals/dog-card/useResolvedDog.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0274

`AiMessagingPanel(options)` · `src/components/modals/human-card/AiMessagingPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0275

`AtAGlanceStrip(options)` · `src/components/modals/human-card/AtAGlanceStrip.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0276

`BookingRulesPanel(options)` · `src/components/modals/human-card/BookingRulesPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0277

`CancellationHistoryPanel(options)` · `src/components/modals/human-card/CancellationHistoryPanel.tsx` · referenced in `src/components/modals/human-card/BookingRulesPanel.jsx`

### EXPORT0278

`ContactPanel(options)` · `src/components/modals/human-card/ContactPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0279

`DogPill(options)` · `src/components/modals/human-card/DogPill.jsx` · referenced in `src/components/modals/human-card/index.js`

### EXPORT0280

`DogsPanel(options)` · `src/components/modals/human-card/DogsPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0281

`HumanBookingHistory(options)` · `src/components/modals/human-card/HumanBookingHistory.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0282

`HumanCardConfirmDialogs(options)` · `src/components/modals/human-card/HumanCardConfirmDialogs.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0283

`HumanCardPending(options)` · `src/components/modals/human-card/HumanCardFallbacks.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0284

`HumanEditFooter(options)` · `src/components/modals/human-card/HumanEditFooter.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0285

`HumanEventTimeline(options)` · `src/components/modals/human-card/HumanEventTimeline.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0286

`HumanHeader(options)` · `src/components/modals/human-card/HumanHeader.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0287

`LinkDogActions(options)` · `src/components/modals/human-card/LinkDogActions.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0288

`MergeHumanDialog(options)` · `src/components/modals/human-card/MergeHumanDialog.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0289

`MobileNewBookingBar(options)` · `src/components/modals/human-card/MobileNewBookingBar.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0290

`NoShowHistoryPanel(options)` · `src/components/modals/human-card/NoShowHistoryPanel.tsx` · referenced in `src/components/modals/human-card/BookingRulesPanel.jsx`

### EXPORT0291

`NotesPanel(options)` · `src/components/modals/human-card/NotesPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0292

`PreferredContactPanel(options)` · `src/components/modals/human-card/PreferredContactPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0293

`RejectSignupDialog(options)` · `src/components/modals/human-card/RejectSignupDialog.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0294

`ClaimSignupDialog(options)` · `src/components/modals/human-card/SignupLinkDialogs.jsx`

### EXPORT0295

`PhoneLinkSignupDialog(options)` · `src/components/modals/human-card/SignupLinkDialogs.jsx`

### EXPORT0296

`SignupLinkDialogs(options)` · `src/components/modals/human-card/SignupLinkDialogs.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0297

`SocialMediaPanel(options)` · `src/components/modals/human-card/SocialMediaPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0298

`WhatsAppStopNotice(options)` · `src/components/modals/human-card/WhatsAppStopNotice.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0299

`AiMessagingPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/AiMessagingPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0300

`AtAGlanceStrip(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/AtAGlanceStrip.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0301

`BookingRulesPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/BookingRulesPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0302

`ContactPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/ContactPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0303

`DogPill(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/DogPill.jsx` · referenced in `src/components/modals/human-card/DogPill.jsx`

### EXPORT0304

`DogsPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/DogsPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0305

`HumanBookingHistory(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/HumanBookingHistory.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0306

`HumanCardConfirmDialogs(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/HumanCardConfirmDialogs.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0307

`HumanCardPending(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/HumanCardFallbacks.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0308

`HumanEditFooter(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/HumanEditFooter.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0309

`HumanEventTimeline(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/HumanEventTimeline.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0310

`HumanHeader(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/HumanHeader.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0311

`LinkDogActions(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/LinkDogActions.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0312

`MergeHumanDialog(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/MergeHumanDialog.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0313

`MobileNewBookingBar(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/MobileNewBookingBar.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0314

`NotesPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/NotesPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0315

`PanelShell(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/shell/PanelShell.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0316

`PreferredContactPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/PreferredContactPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0317

`RejectSignupDialog(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/RejectSignupDialog.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0318

`SignupLinkDialogs(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/SignupLinkDialogs.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0319

`SocialMediaPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/SocialMediaPanel.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0320

`TrustedHumansPanel(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/shared/TrustedHumansPanel.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0321

`WhatsAppStopNotice(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/WhatsAppStopNotice.jsx` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0322

`useHumanCardActions(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/useHumanCardActions.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0323

`useHumanDraft(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/useHumanDraft.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0324

`useHumanLoadStates(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/useHumanLoadStates.ts` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0325

`useHumanRemoval(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/useHumanRemoval.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0326

`usePendingSignupLink(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/usePendingSignupLink.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0327

`useResolvedHuman(humanId, humans, fetchHumanById)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/useResolvedHuman.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0328

`useTrustedOwnerLinks(options)` · `src/components/modals/human-card/index.js` · defined in `src/components/modals/human-card/useTrustedOwnerLinks.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0329

`useHumanCardActions(options)` · `src/components/modals/human-card/useHumanCardActions.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0330

`useHumanDraft(options)` · `src/components/modals/human-card/useHumanDraft.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0331

`useHumanLoadStates(options)` · `src/components/modals/human-card/useHumanLoadStates.ts` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0332

`useHumanRemoval(options)` · `src/components/modals/human-card/useHumanRemoval.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0333

`usePendingSignupLink(options)` · `src/components/modals/human-card/usePendingSignupLink.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0334

`useResolvedHuman(humanId, humans, fetchHumanById)` · `src/components/modals/human-card/useResolvedHuman.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0335

`useTrustedOwnerLinks(options)` · `src/components/modals/human-card/useTrustedOwnerLinks.js` · referenced in `src/components/modals/HumanCardModal.jsx`

### EXPORT0336

`AvailabilityCalendar(options)` · `src/components/modals/new-booking/AvailabilityCalendar.jsx` · referenced in `src/components/modals/new-booking/BookingFormFields.jsx`

### EXPORT0337

`BookingActions(options)` · `src/components/modals/new-booking/BookingActions.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0338

`BookingConfirmationSection(options)` · `src/components/modals/new-booking/BookingConfirmationSection.jsx` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0339

`BookingFormFields(options)` · `src/components/modals/new-booking/BookingFormFields.jsx` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0340

`BookingReceipt(options)` · `src/components/modals/new-booking/BookingReceipt.jsx` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0341

`DogSearchSection(options)` · `src/components/modals/new-booking/DogSearchSection.jsx` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0342

`NotifyRecipientsDialog(options)` · `src/components/modals/new-booking/NotifyRecipientsDialog.jsx` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0343

`TimeSlotPicker(options)` · `src/components/modals/new-booking/TimeSlotPicker.jsx` · referenced in `src/components/modals/new-booking/BookingFormFields.jsx`

### EXPORT0344

`buildSearchEntries(dogs, humans)` · `src/components/modals/new-booking/helpers.js` · referenced in `src/components/modals/new-booking/DogSearchSection.jsx`

### EXPORT0345

`isDateOpen(dateStr, dayOpenState, daySettings)` · `src/components/modals/new-booking/helpers.js` · defined in `src/engine/utils.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0346

`titleCase(str)` · `src/components/modals/new-booking/helpers.js` · defined in `src/utils/text.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT0347

`nextAppointment(options)` · `src/components/modals/new-booking/nextAppointment.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0348

`NewClientWizard(options)` · `src/components/modals/new-client/NewClientWizard.jsx` · referenced in `src/components/dev/NewClientPreview.jsx`

### EXPORT0349

`ServiceAddonsPicker(options)` · `src/components/modals/new-client/ServiceAddonsPicker.jsx` · referenced in `src/components/modals/new-client/StepFirstBooking.jsx`

### EXPORT0350

`StepCustomer(options)` · `src/components/modals/new-client/StepCustomer.jsx` · referenced in `src/components/modals/new-client/NewClientWizard.jsx`

### EXPORT0351

`StepDogs(options)` · `src/components/modals/new-client/StepDogs.jsx` · referenced in `src/components/modals/new-client/NewClientWizard.jsx`

### EXPORT0352

`StepFirstBooking(options)` · `src/components/modals/new-client/StepFirstBooking.jsx` · referenced in `src/components/modals/new-client/NewClientWizard.jsx`

### EXPORT0353

`buildWizardBookings(options, makeId)` · `src/components/modals/new-client/buildWizardBookings.js` · referenced in `src/components/modals/new-client/commitNewClient.js`

### EXPORT0354

`commitNewClient(options)` · `src/components/modals/new-client/commitNewClient.js` · referenced in `src/components/modals/new-client/NewClientWizard.jsx`

### EXPORT0355

`NewClientWizard(options)` · `src/components/modals/new-client/index.js` · defined in `src/components/modals/new-client/NewClientWizard.jsx` · referenced in `src/components/dev/NewClientPreview.jsx`

### EXPORT0356

`bookedDogs(dogs, selections)` · `src/components/modals/new-client/wizardValidation.js` · referenced in `src/components/modals/new-client/buildWizardBookings.js`

### EXPORT0357

`canAdvanceCustomer(human)` · `src/components/modals/new-client/wizardValidation.js` · referenced in `src/components/modals/new-client/NewClientWizard.jsx`

### EXPORT0358

`canAdvanceDogs(dogs)` · `src/components/modals/new-client/wizardValidation.js`

### EXPORT0359

`canConfirm(dogs, selections, dateStr, slot)` · `src/components/modals/new-client/wizardValidation.js` · referenced in `ios/SmarterDog/BookingFlowModel.swift`

### EXPORT0360

`EmailComposer(options)` · `src/components/modals/send-reminder/EmailComposer.jsx` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT0361

`SendReminderModal(options)` · `src/components/modals/send-reminder/SendReminderModal.jsx` · referenced in `src/components/dashboard/TomorrowRemindersCard.jsx`

### EXPORT0362

`SmsComposer(options)` · `src/components/modals/send-reminder/SmsComposer.jsx` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT0363

`WhatsAppComposer(options)` · `src/components/modals/send-reminder/WhatsAppComposer.jsx` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT0364

`bookingToReminderRow(booking)` · `src/components/modals/send-reminder/bookingToReminderRow.js` · referenced in `src/components/modals/booking-detail/BookingReminderModal.jsx`

### EXPORT0365

`computeAvailability(human)` · `src/components/modals/send-reminder/channelAvailability.js` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT0366

`TrustedHumansPanel(options)` · `src/components/modals/shared/TrustedHumansPanel.jsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0367

`HeaderIconButton(options)` · `src/components/modals/shell/HeaderIconButton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0368

`OverflowMenu(options)` · `src/components/modals/shell/OverflowMenu.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0369

`PanelShell(options)` · `src/components/modals/shell/PanelShell.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0370

`alertTint(label)` · `src/components/modals/shell/alertTints.js` · referenced in `src/components/modals/booking-detail/BookingHeader.jsx`

### EXPORT0371

`HeaderIconButton(options)` · `src/components/modals/shell/index.js` · defined in `src/components/modals/shell/HeaderIconButton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0372

`OverflowMenu(options)` · `src/components/modals/shell/index.js` · defined in `src/components/modals/shell/OverflowMenu.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0373

`PanelShell(options)` · `src/components/modals/shell/index.js` · defined in `src/components/modals/shell/PanelShell.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0374

`ReenableMovedRecords(options)` · `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT0375

`movedRecords(options)` · `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT0376

`ReenableAlert(props)` · `src/components/modals/whatsapp-reenable/ReenableNotices.jsx` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT0377

`ReenableNotice(props)` · `src/components/modals/whatsapp-reenable/ReenableNotices.jsx` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT0378

`ReenableScopeList(options)` · `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT0379

`ReenableWhatsAppDialog(options)` · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx` · referenced in `src/components/modals/human-card/WhatsAppStopNotice.jsx`

### EXPORT0380

`useReenableDialogFocus(options)` · `src/components/modals/whatsapp-reenable/useReenableDialogFocus.js` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT0381

`BreedCombobox(options)` · `src/components/shared/BreedCombobox.jsx` · referenced in `src/components/customer/booking/AddDogInline.tsx`

### EXPORT0382

`ConfirmDialog(options)` · `src/components/shared/ConfirmDialog.jsx` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0383

`DrawerShell(options)` · `src/components/shared/DrawerShell.tsx` · referenced in `src/components/dashboard/DaySettingsDrawer.jsx`

### EXPORT0384

`PullToRefresh(options)` · `src/components/shared/PullToRefresh.jsx` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT0385

`usePullToRefresh()` · `src/components/shared/PullToRefresh.jsx` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0386

`SkeletonCard()` · `src/components/shared/SkeletonCard.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0387

`StaffDogPhoto(options)` · `src/components/shared/StaffDogPhoto.jsx` · referenced in `src/components/modals/dog-card/DogCardHeader.jsx`

### EXPORT0388

`useReschedulePrompt()` · `src/components/shared/useReschedulePrompt.jsx` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0389

`AccessibleModal(options)` · `src/components/ui/AccessibleModal.tsx` · referenced in `src/components/StaffSearch.tsx`

### EXPORT0390

`Badge(options)` · `src/components/ui/Badge.jsx` · referenced in `src/components/customer/rebook/EmergencyRebookPage.jsx`

### EXPORT0391

`BookingStatusBadge(options)` · `src/components/ui/BookingStatusBadge.tsx` · referenced in `src/components/ui/DayCard.jsx`

### EXPORT0392

`resolveDayStatus(status, cancelReason, confirmation)` · `src/components/ui/BookingStatusBadge.tsx` · referenced in `src/components/modals/dog-card/GroomingHistory.jsx`

### EXPORT0393

`BrandStripe(options)` · `src/components/ui/BrandStripe.jsx` · referenced in `ios/SmarterDog/BookingFlowView.swift`

### EXPORT0394

`Button(props)` · `src/components/ui/Button.jsx` · referenced in `ios/SmarterDog/BookGroomView.swift`

### EXPORT0395

`Card(props)` · `src/components/ui/Card.jsx` · referenced in `ios/SmarterDog/CustomerV2.swift`

### EXPORT0396

`CardStripe(options)` · `src/components/ui/Card.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0397

`DayCard(options)` · `src/components/ui/DayCard.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0398

`EmptyState(options)` · `src/components/ui/EmptyState.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0399

`ErrorBanner(options)` · `src/components/ui/ErrorBanner.jsx` · referenced in `src/App.jsx`

### EXPORT0400

`ErrorBoundary.componentDidCatch(error, info)` · `src/components/ui/ErrorBoundary.jsx` · referenced in `website/src/components/ErrorBoundary.jsx`

### EXPORT0401

`ErrorBoundary.getDerivedStateFromError(error)` · `src/components/ui/ErrorBoundary.jsx` · referenced in `website/src/components/ErrorBoundary.jsx`

### EXPORT0402

`ErrorBoundary.render()` · `src/components/ui/ErrorBoundary.jsx` · referenced in `ios/SmarterDog/StaffDiaryModel.swift`

### EXPORT0403

`Field(options)` · `src/components/ui/Field.jsx` · referenced in `.github/workflows/database-backup.yml`

### EXPORT0404

`useControlProps(options)` · `src/components/ui/Field.jsx` · referenced in `src/components/ui/Input.jsx`

### EXPORT0405

`IconButton(props)` · `src/components/ui/IconButton.jsx` · referenced in `src/components/dashboard/DaySettingsDrawer.jsx`

### EXPORT0406

`InlineError(options)` · `src/components/ui/InlineError.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0407

`Input(props)` · `src/components/ui/Input.jsx` · referenced in `scripts/release/format-migration-dispatch.mjs`

### EXPORT0408

`LoadingSpinner(options)` · `src/components/ui/LoadingSpinner.jsx` · referenced in `src/App.jsx`

### EXPORT0409

`MenuItem(props)` · `src/components/ui/MenuItem.jsx` · referenced in `src/components/booking/SlotRowMenu.jsx`

### EXPORT0410

`MetricBar(options)` · `src/components/ui/MetricBar.jsx` · referenced in `src/components/dashboard/CapacityCard.jsx`

### EXPORT0411

`ModalShell(options)` · `src/components/ui/ModalShell.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0412

`NetworkOfflineBanner()` · `src/components/ui/NetworkOfflineBanner.jsx` · referenced in `src/App.jsx`

### EXPORT0413

`OfflineDemoBanner(options)` · `src/components/ui/OfflineDemoBanner.jsx` · referenced in `src/App.jsx`

### EXPORT0414

`PageHeader(options)` · `src/components/ui/PageHeader.jsx` · referenced in `.design-sync/build-css-entry.mjs`

### EXPORT0415

`PageHeaderAction(props)` · `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0416

`PageHeaderPill(options)` · `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0417

`PageHeaderSearch(props)` · `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0418

`PageHeaderSegmented(options)` · `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0419

`AppFrame(options)` · `src/components/ui/PageShell.jsx` · referenced in `src/App.jsx`

### EXPORT0420

`CenteredScreen(options)` · `src/components/ui/PageShell.jsx` · referenced in `src/CustomerApp.jsx`

### EXPORT0421

`PortalCard(options)` · `src/components/ui/PageShell.jsx` · referenced in `src/components/CustomerUnavailablePage.jsx`

### EXPORT0422

`ProfileLoading(options)` · `src/components/ui/ProfileStates.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0423

`ProfileUnavailable(options)` · `src/components/ui/ProfileStates.jsx` · referenced in `src/components/modals/dog-card/DogCardFallbacks.jsx`

### EXPORT0424

`SafetyAlertChip(options)` · `src/components/ui/SafetyAlertChip.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0425

`ScribbleUnderline(options)` · `src/components/ui/ScribbleUnderline.jsx` · referenced in `src/components/auth/CustomerLoginPage.jsx`

### EXPORT0426

`SectionLabel(options)` · `src/components/ui/SectionLabel.jsx` · referenced in `ios/SmarterDog/BookingFlowView.swift`

### EXPORT0427

`Select(props)` · `src/components/ui/Select.jsx` · referenced in `.github/workflows/ci.yml`

### EXPORT0428

`ServiceMascot(options)` · `src/components/ui/ServiceMascot.jsx` · referenced in `ios/SmarterDog/BookGroomView.swift`

### EXPORT0429

`SizeDot(options)` · `src/components/ui/SizeDot.jsx` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0430

`SizeTag(options)` · `src/components/ui/SizeTag.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0431

`CardGridSkeleton(options)` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0432

`LoadingBlock(options)` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0433

`SkeletonBlock(options)` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dashboard/RightRailCard.jsx`

### EXPORT0434

`SkeletonChart()` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0435

`SkeletonCircle(options)` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0436

`SkeletonKpiRow(options)` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0437

`SkeletonText(options)` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0438

`ThreadSkeleton(options)` · `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0439

`Spinner(options)` · `src/components/ui/Spinner.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0440

`StackPile(options)` · `src/components/ui/StackPile.jsx` · referenced in `src/components/ui/index.js`

### EXPORT0441

`StatusPill(options)` · `src/components/ui/StatusPill.jsx` · referenced in `ios/SmarterDog/CustomerHomeScreen.swift`

### EXPORT0442

`Textarea(props)` · `src/components/ui/Textarea.jsx` · referenced in `src/components/customer/onboarding/AddressPicker.jsx`

### EXPORT0443

`ToggleChip(props)` · `src/components/ui/ToggleChip.jsx` · referenced in `src/components/customer/booking/CustomerWaitlist.tsx`

### EXPORT0444

`controlClassName(options)` · `src/components/ui/formControl.js` · referenced in `src/components/ui/Input.jsx`

### EXPORT0445

`AccessibleModal(options)` · `src/components/ui/index.js` · defined in `src/components/ui/AccessibleModal.tsx` · referenced in `src/components/StaffSearch.tsx`

### EXPORT0446

`Badge(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Badge.jsx` · referenced in `src/components/customer/rebook/EmergencyRebookPage.jsx`

### EXPORT0447

`BookingStatusBadge(options)` · `src/components/ui/index.js` · defined in `src/components/ui/BookingStatusBadge.tsx` · referenced in `src/components/ui/BookingStatusBadge.tsx`

### EXPORT0448

`BrandStripe(options)` · `src/components/ui/index.js` · defined in `src/components/ui/BrandStripe.jsx` · referenced in `ios/SmarterDog/BookingFlowView.swift`

### EXPORT0449

`Button(props)` · `src/components/ui/index.js` · defined in `src/components/ui/Button.jsx` · referenced in `ios/SmarterDog/BookGroomView.swift`

### EXPORT0450

`Card(props)` · `src/components/ui/index.js` · defined in `src/components/ui/Card.jsx` · referenced in `ios/SmarterDog/CustomerV2.swift`

### EXPORT0451

`CardGridSkeleton(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0452

`CardStripe(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Card.jsx` · referenced in `src/components/ui/Card.jsx`

### EXPORT0453

`DayCard(options)` · `src/components/ui/index.js` · defined in `src/components/ui/DayCard.jsx` · referenced in `src/components/ui/DayCard.jsx`

### EXPORT0454

`EmptyState(options)` · `src/components/ui/index.js` · defined in `src/components/ui/EmptyState.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0455

`ErrorBanner(options)` · `src/components/ui/index.js` · defined in `src/components/ui/ErrorBanner.jsx` · referenced in `src/App.jsx`

### EXPORT0456

`Field(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Field.jsx` · referenced in `.github/workflows/database-backup.yml`

### EXPORT0457

`IconButton(props)` · `src/components/ui/index.js` · defined in `src/components/ui/IconButton.jsx` · referenced in `src/components/dashboard/DaySettingsDrawer.jsx`

### EXPORT0458

`InlineError(options)` · `src/components/ui/index.js` · defined in `src/components/ui/InlineError.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0459

`Input(props)` · `src/components/ui/index.js` · defined in `src/components/ui/Input.jsx` · referenced in `scripts/release/format-migration-dispatch.mjs`

### EXPORT0460

`LoadingBlock(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0461

`LoadingSpinner(options)` · `src/components/ui/index.js` · defined in `src/components/ui/LoadingSpinner.jsx` · referenced in `src/App.jsx`

### EXPORT0462

`MenuItem(props)` · `src/components/ui/index.js` · defined in `src/components/ui/MenuItem.jsx` · referenced in `src/components/booking/SlotRowMenu.jsx`

### EXPORT0463

`MetricBar(options)` · `src/components/ui/index.js` · defined in `src/components/ui/MetricBar.jsx` · referenced in `src/components/dashboard/CapacityCard.jsx`

### EXPORT0464

`ModalShell(options)` · `src/components/ui/index.js` · defined in `src/components/ui/ModalShell.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0465

`PageHeader(options)` · `src/components/ui/index.js` · defined in `src/components/ui/PageHeader.jsx` · referenced in `.design-sync/build-css-entry.mjs`

### EXPORT0466

`PageHeaderAction(props)` · `src/components/ui/index.js` · defined in `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/PageHeader.jsx`

### EXPORT0467

`PageHeaderPill(options)` · `src/components/ui/index.js` · defined in `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/PageHeader.jsx`

### EXPORT0468

`PageHeaderSearch(props)` · `src/components/ui/index.js` · defined in `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/PageHeader.jsx`

### EXPORT0469

`PageHeaderSegmented(options)` · `src/components/ui/index.js` · defined in `src/components/ui/PageHeader.jsx` · referenced in `src/components/ui/PageHeader.jsx`

### EXPORT0470

`ProfileLoading(options)` · `src/components/ui/index.js` · defined in `src/components/ui/ProfileStates.jsx` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT0471

`ProfileUnavailable(options)` · `src/components/ui/index.js` · defined in `src/components/ui/ProfileStates.jsx` · referenced in `src/components/modals/dog-card/DogCardFallbacks.jsx`

### EXPORT0472

`SafetyAlertChip(options)` · `src/components/ui/index.js` · defined in `src/components/ui/SafetyAlertChip.jsx` · referenced in `src/components/ui/SafetyAlertChip.jsx`

### EXPORT0473

`ScribbleUnderline(options)` · `src/components/ui/index.js` · defined in `src/components/ui/ScribbleUnderline.jsx` · referenced in `src/components/auth/CustomerLoginPage.jsx`

### EXPORT0474

`SectionLabel(options)` · `src/components/ui/index.js` · defined in `src/components/ui/SectionLabel.jsx` · referenced in `ios/SmarterDog/BookingFlowView.swift`

### EXPORT0475

`Select(props)` · `src/components/ui/index.js` · defined in `src/components/ui/Select.jsx` · referenced in `.github/workflows/ci.yml`

### EXPORT0476

`ServiceMascot(options)` · `src/components/ui/index.js` · defined in `src/components/ui/ServiceMascot.jsx` · referenced in `ios/SmarterDog/BookGroomView.swift`

### EXPORT0477

`SizeDot(options)` · `src/components/ui/index.js` · defined in `src/components/ui/SizeDot.jsx` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0478

`SizeTag(options)` · `src/components/ui/index.js` · defined in `src/components/ui/SizeTag.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0479

`SkeletonBlock(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dashboard/RightRailCard.jsx`

### EXPORT0480

`SkeletonChart()` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0481

`SkeletonCircle(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0482

`SkeletonKpiRow(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0483

`SkeletonText(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0484

`Spinner(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Spinner.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0485

`StackPile(options)` · `src/components/ui/index.js` · defined in `src/components/ui/StackPile.jsx` · referenced in `src/components/ui/StackPile.jsx`

### EXPORT0486

`StatusPill(options)` · `src/components/ui/index.js` · defined in `src/components/ui/StatusPill.jsx` · referenced in `ios/SmarterDog/CustomerHomeScreen.swift`

### EXPORT0487

`Textarea(props)` · `src/components/ui/index.js` · defined in `src/components/ui/Textarea.jsx` · referenced in `src/components/customer/onboarding/AddressPicker.jsx`

### EXPORT0488

`ThreadSkeleton(options)` · `src/components/ui/index.js` · defined in `src/components/ui/Skeleton.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0489

`ToggleChip(props)` · `src/components/ui/index.js` · defined in `src/components/ui/ToggleChip.jsx` · referenced in `src/components/customer/booking/CustomerWaitlist.tsx`

### EXPORT0490

`resolveDayStatus(status, cancelReason, confirmation)` · `src/components/ui/index.js` · defined in `src/components/ui/BookingStatusBadge.tsx` · referenced in `src/components/modals/dog-card/GroomingHistory.jsx`

### EXPORT0491

`DogsView(options)` · `src/components/views/DogsView.jsx` · referenced in `ios/Package.swift`

### EXPORT0492

`isIncompleteDogProfile(dog, humans)` · `src/components/views/DogsView.jsx`

### EXPORT0493

`HumansView(options)` · `src/components/views/HumansView.jsx` · referenced in `src/App.jsx`

### EXPORT0494

`NeedsAttentionContent(options)` · `src/components/views/NeedsAttentionView.jsx`

### EXPORT0495

`NeedsAttentionView(options)` · `src/components/views/NeedsAttentionView.jsx` · referenced in `src/App.jsx`

### EXPORT0496

`SettingsView(options)` · `src/components/views/SettingsView.jsx` · referenced in `src/App.jsx`

### EXPORT0497

`TodayView(options)` · `src/components/views/TodayView.jsx` · referenced in `src/App.jsx`

### EXPORT0498

`BookingActionsPane(options)` · `src/components/views/booking-workspace/BookingActionsPane.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0499

`BookingPane(options)` · `src/components/views/booking-workspace/BookingPane.jsx` · referenced in `src/components/views/booking-workspace/BookingActionsPane.jsx`

### EXPORT0500

`DraftOffer(options)` · `src/components/views/booking-workspace/BookingPane.jsx`

### EXPORT0501

`formatDate(dateStr, options)` · `src/components/views/booking-workspace/BookingPane.jsx` · referenced in `src/components/customer/AppointmentsSection.jsx`

### EXPORT0502

`parseDate(dateStr)` · `src/components/views/booking-workspace/BookingPane.jsx` · referenced in `src/components/views/booking-workspace/bookingComposerModel.js`

### EXPORT0503

`DogServicePicker(options)` · `src/components/views/booking-workspace/DogServicePicker.jsx` · referenced in `src/components/views/booking-workspace/BookingActionsPane.jsx`

### EXPORT0504

`availableServicesFor(dog)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `src/components/views/booking-workspace/DogServicePicker.jsx`

### EXPORT0505

`buildOfferText(options)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `src/components/views/booking-workspace/useBookingComposer.js`

### EXPORT0506

`defaultServiceFor(dog, lastServiceByDogId)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `src/components/views/booking-workspace/useBookingComposer.js`

### EXPORT0507

`isDogSelectable(dog)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `src/components/views/booking-workspace/DogServicePicker.jsx`

### EXPORT0508

`joinNames(names)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT0509

`offerSlotKey(choice)` · `src/components/views/booking-workspace/bookingComposerModel.js`

### EXPORT0510

`seatOccupancy(slot, dayBookings, activeSlots)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `src/components/views/booking-workspace/BookingPane.jsx`

### EXPORT0511

`toggleBookSlot(choices, choice)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `src/components/views/booking-workspace/useBookingComposer.js`

### EXPORT0512

`toggleOfferSlot(choices, choice)` · `src/components/views/booking-workspace/bookingComposerModel.js` · referenced in `src/components/views/booking-workspace/useBookingComposer.js`

### EXPORT0513

`buildActiveRequestQueue(conversations, nowMs)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js`

### EXPORT0514

`buildBookingRequest(conversation, nowMs)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0515

`formatRequestAge(iso, nowMs)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js`

### EXPORT0516

`isActiveAppointmentRequest(conversation)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0517

`mergedRequestState(conversation)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0518

`requestStatus(conversation, dogName, service, size)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js`

### EXPORT0519

`slotChoiceKey(choice)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js` · referenced in `src/components/views/booking-workspace/BookingPane.jsx`

### EXPORT0520

`toggleDraftSlot(choices, choice, limit)` · `src/components/views/booking-workspace/bookingWorkspaceModel.js`

### EXPORT0521

`describeDayAvailability(options)` · `src/components/views/booking-workspace/slotFit.ts` · referenced in `src/components/views/booking-workspace/BookingPane.jsx`

### EXPORT0522

`findNextAvailableDate(options)` · `src/components/views/booking-workspace/slotFit.ts` · referenced in `src/components/views/booking-workspace/BookingPane.jsx`

### EXPORT0523

`isUpcomingBooking(booking, today)` · `src/components/views/booking-workspace/upcomingBookings.ts`

### EXPORT0524

`selectUpcomingBookings(bookings, today)` · `src/components/views/booking-workspace/upcomingBookings.ts` · referenced in `src/components/views/inbox/hooks/groomTimeline.ts`

### EXPORT0525

`structuredRequestDates(values)` · `src/components/views/booking-workspace/upcomingBookings.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0526

`useBookingComposer(options)` · `src/components/views/booking-workspace/useBookingComposer.js` · referenced in `src/components/views/booking-workspace/BookingActionsPane.jsx`

### EXPORT0527

`AlphabetRail(options)` · `src/components/views/directory/AlphabetRail.jsx` · referenced in `src/components/views/DogsView.jsx`

### EXPORT0528

`DirectoryHeaderKey(options)` · `src/components/views/directory/DirectoryHeaderKey.jsx` · referenced in `src/components/views/DogsView.jsx`

### EXPORT0529

`DogDirectoryCard(options)` · `src/components/views/directory/DogDirectoryCard.jsx` · referenced in `src/components/views/DogsView.jsx`

### EXPORT0530

`DogSizeMark(options)` · `src/components/views/directory/IdentityMarker.jsx` · referenced in `src/components/views/directory/DogDirectoryCard.jsx`

### EXPORT0531

`HumanInitials(options)` · `src/components/views/directory/IdentityMarker.jsx` · referenced in `src/components/views/HumansView.jsx`

### EXPORT0532

`ProfileArrow(options)` · `src/components/views/directory/IdentityMarker.jsx` · referenced in `src/components/views/HumansView.jsx`

### EXPORT0533

`SafetyAlertPopover(options)` · `src/components/views/directory/SafetyAlertPopover.jsx` · referenced in `src/components/views/directory/DogDirectoryCard.jsx`

### EXPORT0534

`SignupApprovalQueue(options)` · `src/components/views/humans/SignupApprovalQueue.tsx` · referenced in `src/components/views/HumansView.jsx`

### EXPORT0535

`DeclineConfirm(options)` · `src/components/views/humans/SignupDecline.tsx` · referenced in `src/components/views/humans/SignupReviewPanel.tsx`

### EXPORT0536

`DeclineOutcome(options)` · `src/components/views/humans/SignupDecline.tsx` · referenced in `src/components/views/humans/SignupReviewPanel.tsx`

### EXPORT0537

`SignupReviewPanel(options)` · `src/components/views/humans/SignupReviewPanel.tsx` · referenced in `src/components/views/humans/SignupApprovalQueue.tsx`

### EXPORT0538

`InboxView(options)` · `src/components/views/inbox/InboxView.jsx` · defined in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` · referenced in `src/App.jsx`

### EXPORT0539

`InitialsAvatar(options)` · `src/components/views/inbox/InitialsAvatar.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0540

`MarkCompleteButton(options)` · `src/components/views/inbox/MarkCompleteButton.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0541

`RiskPill(options)` · `src/components/views/inbox/RiskPill.jsx` · referenced in `src/components/views/inbox/thread/DraftPanel.jsx`

### EXPORT0542

`StatusPill(options)` · `src/components/views/inbox/StatusPill.jsx` · defined in `src/components/ui/StatusPill.jsx` · referenced in `ios/SmarterDog/CustomerHomeScreen.swift`

### EXPORT0543

`AppointmentSummary(options)` · `src/components/views/inbox/appointment/AppointmentSummary.jsx` · referenced in `src/components/views/booking-workspace/BookingActionsPane.jsx`

### EXPORT0544

`AppointmentSummaryLine(options)` · `src/components/views/inbox/appointment/AppointmentSummary.jsx` · referenced in `src/components/views/booking-workspace/BookingActionsPane.jsx`

### EXPORT0545

`appointmentDayLabel(dateStr, todayStr)` · `src/components/views/inbox/appointment/appointmentDate.ts` · referenced in `src/components/views/inbox/customer-context/GroomTimeline.jsx`

### EXPORT0546

`appointmentHeading(dateStr, slot, todayStr)` · `src/components/views/inbox/appointment/appointmentDate.ts` · referenced in `src/components/views/inbox/appointment/AppointmentSummary.jsx`

### EXPORT0547

`appointmentOneLine(visit, todayStr)` · `src/components/views/inbox/appointment/appointmentDate.ts` · referenced in `src/components/views/inbox/appointment/AppointmentSummary.jsx`

### EXPORT0548

`dogServiceLine(booking)` · `src/components/views/inbox/appointment/appointmentDate.ts` · referenced in `src/components/views/inbox/appointment/AppointmentSummary.jsx`

### EXPORT0549

`nextAppointment(bookings)` · `src/components/views/inbox/appointment/appointmentDate.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0550

`serviceLabel(serviceId)` · `src/components/views/inbox/appointment/appointmentDate.ts` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT0551

`timeAgo(dateStr, todayStr)` · `src/components/views/inbox/appointment/appointmentDate.ts` · referenced in `src/components/views/inbox/customer-context/GroomTimeline.jsx`

### EXPORT0552

`appointmentEntryLayout(options)` · `src/components/views/inbox/appointment/appointmentEntry.ts` · referenced in `src/components/views/booking-workspace/BookingActionsPane.jsx`

### EXPORT0553

`ComposeNewModal(options)` · `src/components/views/inbox/compose-new/ComposeNewModal.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0554

`ConversationListItem(options)` · `src/components/views/inbox/conversation-list/ConversationListItem.jsx` · referenced in `src/components/views/inbox/workspace/ConversationPane.jsx`

### EXPORT0555

`useLongPress(onLongPress, options)` · `src/components/views/inbox/conversation-list/useLongPress.js` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0556

`CustomerContextPanel(options)` · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0557

`DogSummaryCard(options)` · `src/components/views/inbox/customer-context/DogSummaryCard.jsx` · referenced in `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`

### EXPORT0558

`GroomTimeline(options)` · `src/components/views/inbox/customer-context/GroomTimeline.jsx` · referenced in `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`

### EXPORT0559

`TrustedHumansChips(options)` · `src/components/views/inbox/customer-context/TrustedHumansChips.jsx` · referenced in `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`

### EXPORT0560

`formatAddress(address)` · `src/components/views/inbox/customer-context/panelText.ts` · referenced in `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`

### EXPORT0561

`panelSubtitle(dogs)` · `src/components/views/inbox/customer-context/panelText.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0562

`describeSendFailure(message, conversation, now)` · `src/components/views/inbox/describeSendFailure.ts` · referenced in `src/components/views/inbox/thread/MessageBubble.jsx`

### EXPORT0563

`confidenceLabel(c)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/thread/DraftPanel.jsx`

### EXPORT0564

`displayName(conv)` · `src/components/views/inbox/helpers.js` · referenced in `ios/SmarterDog/AuthService.swift`

### EXPORT0565

`findOpenWindowConversation(conversations, human, nowMs)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

### EXPORT0566

`formatConversationalDate(dateStr)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/workspace/inboxWorkspaceModel.js`

### EXPORT0567

`formatDayToken(iso)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/thread/MessageBubble.jsx`

### EXPORT0568

`formatShortDate(dateStr)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/modals/human-card/AtAGlanceStrip.jsx`

### EXPORT0569

`formatTime(iso)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/modals/CloseTimesDialog.jsx`

### EXPORT0570

`formatWhen(iso)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/modals/booking-detail/BookingMetaFooters.jsx`

### EXPORT0571

`freeRepliesFor(lastInboundAt, nowMs)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/thread/ComposePanel.jsx`

### EXPORT0572

`inboxWindowBadge(conv, nowMs)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0573

`intentLabel(intent)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/thread/DraftPanel.jsx`

### EXPORT0574

`isWindowClosingSoon(conv, nowMs)` · `src/components/views/inbox/helpers.js`

### EXPORT0575

`isWindowOpen(lastInboundAt, nowMs)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/describeSendFailure.ts`

### EXPORT0576

`serviceLabel(service)` · `src/components/views/inbox/helpers.js` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT0577

`windowCountdown(lastInboundAt, nowMs)` · `src/components/views/inbox/helpers.js` · referenced in `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

### EXPORT0578

`windowRemainingMs(lastInboundAt, nowMs)` · `src/components/views/inbox/helpers.js`

### EXPORT0579

`windowTimeLeft(lastInboundAt, nowMs)` · `src/components/views/inbox/helpers.js`

### EXPORT0580

`buildCustomerSummary(options)` · `src/components/views/inbox/hooks/customerContextSummary.js` · referenced in `src/components/views/inbox/hooks/useCustomerContext.js`

### EXPORT0581

`formatBookingDate(dateStr)` · `src/components/views/inbox/hooks/customerContextSummary.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0582

`telLink(phone)` · `src/components/views/inbox/hooks/customerContextSummary.js` · defined in `src/utils/phone.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT0583

`waMeLink(phone)` · `src/components/views/inbox/hooks/customerContextSummary.js` · defined in `src/utils/phone.js` · referenced in `src/utils/phone.js`

### EXPORT0584

`buildGroomTimeline(options)` · `src/components/views/inbox/hooks/groomTimeline.ts` · referenced in `src/components/views/inbox/customer-context/GroomTimeline.jsx`

### EXPORT0585

`daysBetween(from, to)` · `src/components/views/inbox/hooks/groomTimeline.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0586

`hasPastGroom(pastBookings, today)` · `src/components/views/inbox/hooks/groomTimeline.ts` · referenced in `src/components/views/inbox/hooks/customerContextSummary.js`

### EXPORT0587

`relativeDayLabel(days)` · `src/components/views/inbox/hooks/groomTimeline.ts`

### EXPORT0588

`classifyProposedBooking(options)` · `src/components/views/inbox/hooks/slotCapacityPreview.js` · referenced in `src/components/views/inbox/hooks/useSlotCapacityPreview.js`

### EXPORT0589

`summariseExistingBookings(bookings, slot)` · `src/components/views/inbox/hooks/slotCapacityPreview.js`

### EXPORT0590

`useCustomerContext(humanId)` · `src/components/views/inbox/hooks/useCustomerContext.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0591

`useInboxMessageSearch(query)` · `src/components/views/inbox/hooks/useInboxMessageSearch.js` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0592

`useSlotCapacityPreview(options)` · `src/components/views/inbox/hooks/useSlotCapacityPreview.js` · referenced in `src/components/views/inbox/thread/BookingCapacityPreview.jsx`

### EXPORT0593

`BookingActionPanel(options)` · `src/components/views/inbox/thread/BookingActionPanel.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0594

`BookingCapacityPreview(options)` · `src/components/views/inbox/thread/BookingCapacityPreview.jsx` · referenced in `src/components/views/inbox/thread/BookingActionPanel.jsx`

### EXPORT0595

`BookingCreatedCard(options)` · `src/components/views/inbox/thread/BookingCreatedCard.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0596

`CareReview(options)` · `src/components/views/inbox/thread/CareReview.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0597

`ComposePanel(options)` · `src/components/views/inbox/thread/ComposePanel.jsx` · referenced in `src/components/dev/ComposePreview.jsx`

### EXPORT0598

`DraftPanel(options)` · `src/components/views/inbox/thread/DraftPanel.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0599

`FlowBookingCard(options)` · `src/components/views/inbox/thread/FlowBookingCard.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0600

`GenerateReplyButton(options)` · `src/components/views/inbox/thread/GenerateReplyButton.jsx` · referenced in `src/components/views/inbox/thread/ComposePanel.jsx`

### EXPORT0601

`InboundMediaAudio(options)` · `src/components/views/inbox/thread/InboundMediaAudio.jsx` · referenced in `src/components/views/inbox/thread/StoredInboundMedia.jsx`

### EXPORT0602

`InboundMediaImage(options)` · `src/components/views/inbox/thread/InboundMediaImage.jsx` · referenced in `src/components/views/inbox/thread/StoredInboundMedia.jsx`

### EXPORT0603

`InboundMediaLoader(options)` · `src/components/views/inbox/thread/InboundMediaLoader.jsx` · referenced in `src/components/views/inbox/thread/UnstoredInboundMedia.jsx`

### EXPORT0604

`InboundMediaVideo(options)` · `src/components/views/inbox/thread/InboundMediaVideo.jsx` · referenced in `src/components/views/inbox/thread/StoredInboundMedia.jsx`

### EXPORT0605

`MediaChip(options)` · `src/components/views/inbox/thread/MediaChip.jsx` · referenced in `src/components/views/inbox/thread/InboundMediaAudio.jsx`

### EXPORT0606

`MessageBubble(options)` · `src/components/views/inbox/thread/MessageBubble.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0607

`NumberStoppedBanner(options)` · `src/components/views/inbox/thread/NumberStoppedBanner.jsx` · referenced in `src/components/views/inbox/thread/ComposePanel.jsx`

### EXPORT0608

`isThreadWhatsappStopped(conversation)` · `src/components/views/inbox/thread/NumberStoppedBanner.jsx` · referenced in `src/components/views/inbox/thread/ComposePanel.jsx`

### EXPORT0609

`ReactionLine(options)` · `src/components/views/inbox/thread/ReactionLine.jsx` · referenced in `src/components/views/inbox/thread/MessageBubble.jsx`

### EXPORT0610

`StaffBookedNote(options)` · `src/components/views/inbox/thread/StaffBookedNote.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0611

`StoredInboundMedia(options)` · `src/components/views/inbox/thread/StoredInboundMedia.jsx` · referenced in `src/components/views/inbox/thread/InboundMediaLoader.jsx`

### EXPORT0612

`isShowableMime(mime)` · `src/components/views/inbox/thread/StoredInboundMedia.jsx` · referenced in `src/components/views/inbox/thread/MessageBubble.jsx`

### EXPORT0613

`TemplatePicker(options)` · `src/components/views/inbox/thread/TemplatePicker.jsx` · referenced in `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

### EXPORT0614

`UnstoredInboundMedia(options)` · `src/components/views/inbox/thread/UnstoredInboundMedia.jsx` · referenced in `src/components/views/inbox/thread/MessageBubble.jsx`

### EXPORT0615

`WhyHeldExplainer(options)` · `src/components/views/inbox/thread/WhyHeldExplainer.jsx` · referenced in `src/components/views/inbox/thread/DraftPanel.jsx`

### EXPORT0616

`whyHeld(draft, conversation)` · `src/components/views/inbox/thread/WhyHeldExplainer.jsx` · defined in `src/components/views/inbox/thread/whyHeld.js` · referenced in `src/components/views/inbox/thread/whyHeld.js`

### EXPORT0617

`WindowClosedBanner(options)` · `src/components/views/inbox/thread/WindowClosedBanner.jsx` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0618

`suggestCare(text)` · `src/components/views/inbox/thread/careSuggestion.ts` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0619

`suggestedDog(text, dogs)` · `src/components/views/inbox/thread/careSuggestion.ts` · referenced in `src/components/views/inbox/thread/CareReview.jsx`

### EXPORT0620

`groupThreadReactions(messages)` · `src/components/views/inbox/thread/groupThreadReactions.ts` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0621

`canLoadInboundMedia(message, parsed, now)` · `src/components/views/inbox/thread/mediaLoad.ts` · referenced in `src/components/views/inbox/thread/UnstoredInboundMedia.jsx`

### EXPORT0622

`msUntilLoadOffered(message, parsed, now)` · `src/components/views/inbox/thread/mediaLoad.ts` · referenced in `src/components/views/inbox/thread/UnstoredInboundMedia.jsx`

### EXPORT0623

`isReminderConfirm(content)` · `src/components/views/inbox/thread/messageContent.ts` · referenced in `src/components/views/inbox/thread/MessageBubble.jsx`

### EXPORT0624

`mediaPresentation(mediaType)` · `src/components/views/inbox/thread/messageContent.ts` · referenced in `src/components/views/inbox/thread/InboundMediaLoader.jsx`

### EXPORT0625

`parseMessageContent(content)` · `src/components/views/inbox/thread/messageContent.ts` · referenced in `src/components/views/inbox/describeSendFailure.ts`

### EXPORT0626

`presentTemplate(templateId, values, rawArgs)` · `src/components/views/inbox/thread/messageContent.ts` · referenced in `src/components/views/inbox/thread/MessageBubble.jsx`

### EXPORT0627

`previewMessageText(content)` · `src/components/views/inbox/thread/messageContent.ts` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0628

`textForSmsRetry(content)` · `src/components/views/inbox/thread/messageContent.ts` · referenced in `src/components/views/inbox/workspace/useInboxActionHandlers.ts`

### EXPORT0629

`staffBookingNoteText(note)` · `src/components/views/inbox/thread/staffBookingNotes.ts` · referenced in `src/components/views/inbox/thread/StaffBookedNote.jsx`

### EXPORT0630

`staffBookingNotes(rows, bookingActions, dogNamesById)` · `src/components/views/inbox/thread/staffBookingNotes.ts` · referenced in `src/components/views/inbox/thread/StaffBookedNote.jsx`

### EXPORT0631

`whyHeld(draft, conversation)` · `src/components/views/inbox/thread/whyHeld.js` · referenced in `src/components/views/inbox/thread/WhyHeldExplainer.jsx`

### EXPORT0632

`BookingCustomerPane(options)` · `src/components/views/inbox/workspace/BookingCustomerPane.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0633

`ConversationPane(options)` · `src/components/views/inbox/workspace/ConversationPane.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0634

`InboxMenu(options)` · `src/components/views/inbox/workspace/InboxMenu.jsx` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0635

`InboxView(options)` · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx` · referenced in `src/App.jsx`

### EXPORT0636

`InboxWorkspaceShell(options)` · `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0637

`SelectionSummary(options)` · `src/components/views/inbox/workspace/SelectionSummary.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0638

`ThreadPane(options)` · `src/components/views/inbox/workspace/ThreadPane.jsx` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0639

`isRailDocked()` · `src/components/views/inbox/workspace/dockedRail.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0640

`useRailDocked()` · `src/components/views/inbox/workspace/dockedRail.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx`

### EXPORT0641

`conversationActivityAt(c)` · `src/components/views/inbox/workspace/inboxListGrouping.ts` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0642

`dayGroupFor(iso, now)` · `src/components/views/inbox/workspace/inboxListGrouping.ts` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0643

`groupConversationsByDay(conversations, now)` · `src/components/views/inbox/workspace/inboxListGrouping.ts` · referenced in `src/components/views/inbox/workspace/ConversationPane.jsx`

### EXPORT0644

`previewPrefix(c)` · `src/components/views/inbox/workspace/inboxListGrouping.ts` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0645

`rowTimeLabel(iso, kind, now)` · `src/components/views/inbox/workspace/inboxListGrouping.ts` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0646

`sortByLastMessage(conversations)` · `src/components/views/inbox/workspace/inboxListGrouping.ts` · referenced in `src/components/views/inbox/workspace/inboxListModel.ts`

### EXPORT0647

`threadDayLabel(iso, now)` · `src/components/views/inbox/workspace/inboxListGrouping.ts` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0648

`countInboxFilters(active, closed, nowMs)` · `src/components/views/inbox/workspace/inboxListModel.ts` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0649

`countOpenModes(active, nowMs)` · `src/components/views/inbox/workspace/inboxListModel.ts` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0650

`filterInboxConversations(filter, active, closed, nowMs, mode)` · `src/components/views/inbox/workspace/inboxListModel.ts` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0651

`parseInboxListFilter(value)` · `src/components/views/inbox/workspace/inboxListModel.ts` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0652

`searchInboxConversations(conversations, trimmedQuery, messageMatchIds)` · `src/components/views/inbox/workspace/inboxListModel.ts` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0653

`splitByClosed(conversations)` · `src/components/views/inbox/workspace/inboxListModel.ts` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0654

`summariseInboxList(options)` · `src/components/views/inbox/workspace/inboxListModel.ts` · referenced in `src/components/views/inbox/workspace/useInboxListState.ts`

### EXPORT0655

`appendSlotOffer(draft, choices)` · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` · referenced in `src/components/views/inbox/workspace/useInboxWorkspaceState.js`

### EXPORT0656

`buildDiaryDates(dateStr, count)` · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0657

`formatSlotOffer(choices)` · `src/components/views/inbox/workspace/inboxWorkspaceModel.js`

### EXPORT0658

`getConversationPresentation(conversation)` · `src/components/views/inbox/workspace/inboxWorkspaceModel.js` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT0659

`getConversationRowStatus(conversation)` · `src/components/views/inbox/workspace/inboxWorkspaceModel.js`

### EXPORT0660

`selectedChatsLabel(count)` · `src/components/views/inbox/workspace/selectionModel.ts` · referenced in `src/components/views/inbox/workspace/SelectionSummary.jsx`

### EXPORT0661

`selectedHeading(count)` · `src/components/views/inbox/workspace/selectionModel.ts` · referenced in `src/components/views/inbox/workspace/ConversationPane.jsx`

### EXPORT0662

`selectedNames(names, shown)` · `src/components/views/inbox/workspace/selectionModel.ts` · referenced in `src/components/views/inbox/workspace/SelectionSummary.jsx`

### EXPORT0663

`selectionActionLabel(count, view)` · `src/components/views/inbox/workspace/selectionModel.ts` · referenced in `src/components/views/inbox/workspace/ConversationPane.jsx`

### EXPORT0664

`selectionExplainer(count, view)` · `src/components/views/inbox/workspace/selectionModel.ts` · referenced in `src/components/views/inbox/workspace/SelectionSummary.jsx`

### EXPORT0665

`dispatchSmsRetry(conversation, selectedId, text, send)` · `src/components/views/inbox/workspace/smsRetryDispatch.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0666

`smsRetryArgs(conversation, selectedId, text)` · `src/components/views/inbox/workspace/smsRetryDispatch.ts`

### EXPORT0667

`useInboxActionHandlers(options)` · `src/components/views/inbox/workspace/useInboxActionHandlers.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0668

`useInboxDeepLinks(options)` · `src/components/views/inbox/workspace/useInboxDeepLinks.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0669

`useInboxListState(options)` · `src/components/views/inbox/workspace/useInboxListState.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0670

`useInboxWorkspaceState(options)` · `src/components/views/inbox/workspace/useInboxWorkspaceState.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0671

`useOutboundCompose(options)` · `src/components/views/inbox/workspace/useOutboundCompose.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT0672

`BookingHealth(options)` · `src/components/views/reports/BookingHealth.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0673

`CapacityPreventedReport(options)` · `src/components/views/reports/CapacityPreventedReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0674

`CashUpView()` · `src/components/views/reports/CashUpView.jsx` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT0675

`CollectedByMethodReport(options)` · `src/components/views/reports/CollectedByMethodReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0676

`CustomerRanking(options)` · `src/components/views/reports/CustomerRanking.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0677

`DemandPattern(options)` · `src/components/views/reports/DemandPattern.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0678

`FunnelReport(options)` · `src/components/views/reports/FunnelReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0679

`KeyInsights(options)` · `src/components/views/reports/KeyInsights.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0680

`OutcomesReport(options)` · `src/components/views/reports/OutcomesReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0681

`DetailedReportsDisclosure(options)` · `src/components/views/reports/ReportWidgets.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0682

`Kpi(options)` · `src/components/views/reports/ReportWidgets.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0683

`ReportsExpandAllContext(props)` · `src/components/views/reports/ReportWidgets.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0684

`Section(options)` · `src/components/views/reports/ReportWidgets.jsx` · referenced in `src/components/dev/UiKitchenSink.jsx`

### EXPORT0685

`Trend(options)` · `src/components/views/reports/ReportWidgets.jsx` · referenced in `src/components/views/reports/RevenueTrend.jsx`

### EXPORT0686

`ReportsBacklog(options)` · `src/components/views/reports/ReportsBacklog.jsx` · referenced in `src/components/views/reports/ReportsLayout.jsx`

### EXPORT0687

`ReportsInsightsView(options)` · `src/components/views/reports/ReportsInsightsView.jsx` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT0688

`ReportsLayout()` · `src/components/views/reports/ReportsLayout.jsx` · referenced in `src/App.jsx`

### EXPORT0689

`RetentionReport()` · `src/components/views/reports/RetentionReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0690

`RevenueTrend(options)` · `src/components/views/reports/RevenueTrend.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0691

`ServiceMix(options)` · `src/components/views/reports/ServiceMix.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0692

`ServiceValueReport(options)` · `src/components/views/reports/ServiceValueReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0693

`SlotFillReport(options)` · `src/components/views/reports/SlotFillReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0694

`SourceMixReport(options)` · `src/components/views/reports/SourceMixReport.jsx` · referenced in `src/components/views/reports/ReportsInsightsView.jsx`

### EXPORT0695

`WeeklyCashUp()` · `src/components/views/reports/WeeklyCashUp.jsx` · referenced in `src/components/views/reports/CashUpView.jsx`

### EXPORT0696

`useWeeklyCashUp(weekStart)` · `src/components/views/reports/useWeeklyCashUp.js` · referenced in `src/components/views/reports/WeeklyCashUp.jsx`

### EXPORT0697

`AccountSettings(options)` · `src/components/views/settings/AccountSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0698

`AiWhatsAppSettings()` · `src/components/views/settings/AiWhatsAppSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0699

`BookingRulesSettings(options)` · `src/components/views/settings/BookingRulesSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0700

`BusinessSettings(options)` · `src/components/views/settings/BusinessSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0701

`CalendarSettings()` · `src/components/views/settings/CalendarSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0702

`CapacitySettings()` · `src/components/views/settings/CapacitySettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0703

`CustomerPortalSettings(options)` · `src/components/views/settings/CustomerPortalSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0704

`DeviceNotifications(options)` · `src/components/views/settings/DeviceNotifications.jsx` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT0705

`HolidaySettings(options)` · `src/components/views/settings/HolidaySettings.tsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0706

`HoursSettings(options)` · `src/components/views/settings/HoursSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0707

`NotificationSettings()` · `src/components/views/settings/NotificationSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0708

`PricingSettings(options)` · `src/components/views/settings/PricingSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0709

`TeamSettings(options)` · `src/components/views/settings/TeamSettings.jsx` · referenced in `src/components/views/SettingsView.jsx`

### EXPORT0710

`Card(options)` · `src/components/views/settings/shared.jsx` · referenced in `ios/SmarterDog/CustomerV2.swift`

### EXPORT0711

`CardBody(options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT0712

`CardHead(options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT0713

`InlineField(options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/BookingRulesSettings.jsx`

### EXPORT0714

`ReadOnlyNotice(options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/HolidaySettings.tsx`

### EXPORT0715

`SaveButton(options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT0716

`SaveStatus(options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/BookingRulesSettings.jsx`

### EXPORT0717

`SettingRow(options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/AiWhatsAppSettings.jsx`

### EXPORT0718

`Toggle(options)` · `src/components/views/settings/shared.jsx` · referenced in `ios/SmarterDog/BookedView.swift`

### EXPORT0719

`isValidEmail(s)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT0720

`useAutosaveStatus(onUpdateConfig, options)` · `src/components/views/settings/shared.jsx` · referenced in `src/components/views/settings/BookingRulesSettings.jsx`

### EXPORT0721

`AvailabilityModal(options)` · `src/components/views/today/AvailabilityModal.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0722

`AwaitingDepositsCard(options)` · `src/components/views/today/AwaitingDepositsCard.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0723

`ClosingChecklist(options)` · `src/components/views/today/ClosingChecklist.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0724

`EndOfDayFacts(options)` · `src/components/views/today/EndOfDayFacts.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0725

`MiniInvoiceModal(options)` · `src/components/views/today/MiniInvoiceModal.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0726

`MissingSizeNotice(options)` · `src/components/views/today/MissingSizeNotice.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0727

`NeedsAttentionSummary(options)` · `src/components/views/today/NeedsAttentionSummary.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0728

`TodayEmptyState(options)` · `src/components/views/today/TodayEmptyState.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0729

`describeDay(bookings)` · `src/components/views/today/TodayEmptyState.jsx`

### EXPORT0730

`TodayHeader(options)` · `src/components/views/today/TodayHeader.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0731

`UnknownStatusRecovery(options)` · `src/components/views/today/UnknownStatusRecovery.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0732

`WaitlistStrip(options)` · `src/components/views/today/WaitlistStrip.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0733

`dayOverview(rows, attention, paymentOf, failed, excluded)` · `src/components/views/today/dayOverview.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0734

`Chip(options)` · `src/components/views/today/parts.jsx` · referenced in `src/components/dashboard/RightRailCalmRow.jsx`

### EXPORT0735

`PaymentState(options)` · `src/components/views/today/parts.jsx`

### EXPORT0736

`PrimaryButton(options)` · `src/components/views/today/parts.jsx` · referenced in `ios/SmarterDog/BookingFlowView.swift`

### EXPORT0737

`SecondaryButton(options)` · `src/components/views/today/parts.jsx` · referenced in `src/components/views/today/AvailabilityModal.jsx`

### EXPORT0738

`TertiaryLink(options)` · `src/components/views/today/parts.jsx` · referenced in `src/components/views/today/AvailabilityModal.jsx`

### EXPORT0739

`confirmationLabel(booking)` · `src/components/views/today/parts.jsx`

### EXPORT0740

`dogCountLabel(count)` · `src/components/views/today/parts.jsx`

### EXPORT0741

`firstName(name)` · `src/components/views/today/parts.jsx` · referenced in `ios/SmarterDog/CustomerHomeScreen.swift`

### EXPORT0742

`formatLondonTime(iso)` · `src/components/views/today/parts.jsx`

### EXPORT0743

`formatMoney(amount)` · `src/components/views/today/parts.jsx` · referenced in `src/components/views/today/EndOfDayFacts.jsx`

### EXPORT0744

`serviceLabel(service)` · `src/components/views/today/parts.jsx` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT0745

`telephoneHref(phone)` · `src/components/views/today/parts.jsx` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT0746

`CheckoutChain(options)` · `src/components/views/today/stack/CheckoutChain.jsx` · referenced in `src/components/views/today/stack/StackCard.jsx`

### EXPORT0747

`CollectedSummary(options)` · `src/components/views/today/stack/CollectedSummary.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0748

`DayStack(options)` · `src/components/views/today/stack/DayStack.jsx` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0749

`HouseholdCard(options)` · `src/components/views/today/stack/HouseholdCard.jsx` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0750

`PriceField(options)` · `src/components/views/today/stack/PriceField.jsx` · referenced in `src/components/views/today/stack/StackCard.jsx`

### EXPORT0751

`StackActions(options)` · `src/components/views/today/stack/StackActions.jsx` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT0752

`DetailRow(options)` · `src/components/views/today/stack/StackCard.jsx` · referenced in `src/components/customer/MyDetailsCard.jsx`

### EXPORT0753

`SafetyNote(options)` · `src/components/views/today/stack/StackCard.jsx` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT0754

`StackCard(options)` · `src/components/views/today/stack/StackCard.jsx` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0755

`cardDogName(display)` · `src/components/views/today/stack/StackCard.jsx` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT0756

`cardMark(options)` · `src/components/views/today/stack/StackCard.jsx`

### EXPORT0757

`dogSafetyFacts(welfare)` · `src/components/views/today/stack/StackCard.jsx` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT0758

`markState(toneKey)` · `src/components/views/today/stack/StackCard.jsx`

### EXPORT0759

`useUndeliveredNotice(booking)` · `src/components/views/today/stack/StackCard.jsx` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT0760

`groupArrivals(rows)` · `src/components/views/today/stack/householdArrivals.ts` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0761

`stackLayout(options)` · `src/components/views/today/stack/stackLayout.ts` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0762

`SquareTerminalContext(props)` · `src/components/views/today/stack/terminalContext.js` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0763

`useSquareTerminalContext()` · `src/components/views/today/stack/terminalContext.js` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0764

`undeliveredNotice(failures, ownerId, isUnreachable)` · `src/components/views/today/stack/undeliveredNotice.ts` · referenced in `src/components/views/today/stack/StackCard.jsx`

### EXPORT0765

`useReducedMotion()` · `src/components/views/today/stack/useReducedMotion.js` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0766

`measureLiftFrame(list)` · `src/components/views/today/stack/useStackGeometry.js` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0767

`useSplitPane(listRef, active)` · `src/components/views/today/stack/useStackGeometry.js` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0768

`useStripHeights(listRef, groups)` · `src/components/views/today/stack/useStackGeometry.js` · referenced in `src/components/views/today/stack/DayStack.jsx`

### EXPORT0769

`useBookingActions(options)` · `src/components/views/today/useBookingActions.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0770

`getSizeForBreed(breed)` · `src/constants/breeds.ts` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT0771

`bookedOrNullStatusOr()` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `src/constants/salon.ts`

### EXPORT0772

`createDefaultBookingRules()` · `src/constants/index.ts` · defined in `src/constants/salonSettings.ts` · referenced in `src/components/views/settings/BookingRulesSettings.jsx`

### EXPORT0773

`createDefaultSalonConfig()` · `src/constants/index.ts` · defined in `src/constants/salonSettings.ts` · referenced in `src/constants/salonSettings.ts`

### EXPORT0774

`createDefaultSalonSettings()` · `src/constants/index.ts` · defined in `src/constants/salonSettings.ts` · referenced in `src/constants/salonSettings.ts`

### EXPORT0775

`depositForDogsPence(dogCount)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `mcp/availability.ts`

### EXPORT0776

`getSizeForBreed(breed)` · `src/constants/index.ts` · defined in `src/constants/breeds.ts` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT0777

`getStatusDisplay(statusId)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0778

`isActiveBooking(status)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0779

`isNoShowReason(cancelReason)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT0780

`isStackVisibleStatus(status)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `src/constants/salon.ts`

### EXPORT0781

`isTerminalStatus(status)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `src/constants/salon.ts`

### EXPORT0782

`keepingNullStatusOr(excluded)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `src/constants/salon.ts`

### EXPORT0783

`mergeSalonSettings(settings)` · `src/constants/index.ts` · defined in `src/constants/salonSettings.ts` · referenced in `src/constants/salonSettings.ts`

### EXPORT0784

`nextStatus(status)` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0785

`occupyingStatusOr()` · `src/constants/index.ts` · defined in `src/constants/salon.ts` · referenced in `src/constants/salon.ts`

### EXPORT0786

`bookedOrNullStatusOr()` · `src/constants/salon.ts` · referenced in `src/constants/index.ts`

### EXPORT0787

`depositForDogsPence(dogCount)` · `src/constants/salon.ts` · referenced in `mcp/availability.ts`

### EXPORT0788

`getAddonPrice(addon, bookingDate)` · `src/constants/salon.ts` · referenced in `src/components/modals/booking-detail/ServicesAddonsCard.jsx`

### EXPORT0789

`getAddonsTotal(addons, bookingDate)` · `src/constants/salon.ts` · referenced in `src/components/views/today/MiniInvoiceModal.jsx`

### EXPORT0790

`getStatusDisplay(statusId)` · `src/constants/salon.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0791

`isActiveBooking(status)` · `src/constants/salon.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0792

`isNoShowReason(cancelReason)` · `src/constants/salon.ts` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT0793

`isStackVisibleStatus(status)` · `src/constants/salon.ts` · referenced in `src/constants/index.ts`

### EXPORT0794

`isTerminalStatus(status)` · `src/constants/salon.ts` · referenced in `src/constants/index.ts`

### EXPORT0795

`keepingNullStatusOr(excluded)` · `src/constants/salon.ts` · referenced in `src/constants/index.ts`

### EXPORT0796

`nextStatus(status)` · `src/constants/salon.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0797

`occupyingStatusOr()` · `src/constants/salon.ts` · referenced in `src/constants/index.ts`

### EXPORT0798

`paymentMethodLabel(id)` · `src/constants/salon.ts` · referenced in `src/components/modals/booking-detail/PaymentHistoryPanel.jsx`

### EXPORT0799

`createDefaultBookingRules()` · `src/constants/salonSettings.ts` · referenced in `src/components/views/settings/BookingRulesSettings.jsx`

### EXPORT0800

`createDefaultSalonConfig()` · `src/constants/salonSettings.ts` · referenced in `src/constants/index.ts`

### EXPORT0801

`createDefaultSalonSettings()` · `src/constants/salonSettings.ts` · referenced in `src/constants/index.ts`

### EXPORT0802

`mergeSalonSettings(settings)` · `src/constants/salonSettings.ts` · referenced in `src/constants/index.ts`

### EXPORT0803

`buildTemplateParams(template, values)` · `src/constants/whatsappTemplates.js` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT0804

`SalonProvider(options)` · `src/contexts/SalonContext.tsx` · referenced in `src/App.jsx`

### EXPORT0805

`useSalon()` · `src/contexts/SalonContext.tsx` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0806

`useSalonPricing()` · `src/contexts/SalonContext.tsx` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT0807

`ToastProvider(options)` · `src/contexts/ToastContext.jsx` · referenced in `src/App.jsx`

### EXPORT0808

`useToast()` · `src/contexts/ToastContext.jsx` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0809

`sampleWaitlistEntries(today)` · `src/data/sampleWaitlist.ts` · referenced in `src/supabase/hooks/useWaitlist.ts`

### EXPORT0810

`belowFloor(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0811

`countColourLiterals(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0812

`countHandRolledDialogs(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0813

`countMenusAndToggles(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0814

`countOffScale(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0815

`countRawButtons(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0816

`countRawFormControls(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0817

`lowerCeilingsInSource(source, measured)` · `src/designSystemHealth/ratchets.ts` · referenced in `scripts/design-system-health.mjs`

### EXPORT0818

`measureColourLiterals(srcDir)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0819

`measureHandRolledDialogs(srcDir)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0820

`measureMenusAndToggles(srcDir)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0821

`measureOffScale(srcDir)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0822

`measureRawButtons(srcDir)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0823

`measureRawFormControls(srcDir)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0824

`measureSmallText(srcDir)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0825

`namedSizeStragglers(source)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0826

`openingTag(source, start)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0827

`sourceFiles(dir, out)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0828

`topFiles(perFile, limit)` · `src/designSystemHealth/ratchets.ts`

### EXPORT0829

`awaitingReplyCutoff(nowMs)` · `src/engine/awaitingReply.ts` · defined in `supabase/functions/_shared/awaitingReply.ts` · referenced in `src/supabase/hooks/useAwaitingReply.ts`

### EXPORT0830

`customerWroteLast(conv)` · `src/engine/awaitingReply.ts` · defined in `supabase/functions/_shared/awaitingReply.ts` · referenced in `src/components/views/inbox/helpers.js`

### EXPORT0831

`isAwaitingReply(conv, nowMs)` · `src/engine/awaitingReply.ts` · defined in `supabase/functions/_shared/awaitingReply.ts` · referenced in `src/components/views/inbox/workspace/inboxListModel.ts`

### EXPORT0832

`confirmationChoiceAvailable(contact, channel)` · `src/engine/bookingConfirmation.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0833

`confirmationOutcome(snapshot, bookingIds, humanIds)` · `src/engine/bookingConfirmation.ts` · referenced in `src/supabase/hooks/useBookingConfirmation.ts`

### EXPORT0834

`confirmationServiceLabel(service)` · `src/engine/bookingConfirmation.ts` · referenced in `src/components/modals/new-booking/BookingConfirmationSection.jsx`

### EXPORT0835

`preferredConfirmationService(contact)` · `src/engine/bookingConfirmation.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0836

`bookedLine(booking, now)` · `src/engine/bookingCreator.ts` · referenced in `src/components/views/today/stack/StackCard.jsx`

### EXPORT0837

`actionRefusalCopy(action)` · `src/engine/bookingPolicy.ts`

### EXPORT0838

`countableIncidents(incidents)` · `src/engine/bookingPolicy.ts`

### EXPORT0839

`depositLabel(state)` · `src/engine/bookingPolicy.ts`

### EXPORT0840

`incidentsInRollingYear(incidents, asOf)` · `src/engine/bookingPolicy.ts`

### EXPORT0841

`isDepositCheckDue(visit, now)` · `src/engine/bookingPolicy.ts`

### EXPORT0842

`remainingReschedulesLabel(remaining)` · `src/engine/bookingPolicy.ts`

### EXPORT0843

`visitStatusView(visit, now)` · `src/engine/bookingPolicy.ts`

### EXPORT0844

`buildTerminalSummary(input)` · `src/engine/bookingReceipt.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0845

`pickHero(selectedDogs, listed, services)` · `src/engine/bookingReceipt.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0846

`receiptChangeGuidance(preview, policy)` · `src/engine/bookingReceipt.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0847

`restoredBooking(state, humanId)` · `src/engine/bookingReceipt.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0848

`terminalKind(flags)` · `src/engine/bookingReceipt.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0849

`captureBooking(humanId, date, inputs)` · `src/engine/bookingRecovery.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0850

`completeBookingIds(ids, expected)` · `src/engine/bookingRecovery.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0851

`knownBookingRefusal(code)` · `src/engine/bookingRecovery.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0852

`pendingBooking(state, humanId)` · `src/engine/bookingRecovery.ts` · referenced in `src/App.jsx`

### EXPORT0853

`recoverBooking(p, rows)` · `src/engine/bookingRecovery.ts` · referenced in `src/components/customer/booking/BookingRecovery.tsx`

### EXPORT0854

`buildMarkPaidPatch(input, method, amountOverride)` · `src/engine/bookingRules.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0855

`computeBookingPricing(input)` · `src/engine/bookingRules.ts` · referenced in `mcp/availability.ts`

### EXPORT0856

`getAllowedServicesForSize(size)` · `src/engine/bookingRules.ts` · referenced in `mcp/availability.ts`

### EXPORT0857

`getDogByIdOrName(dogs, idOrName)` · `src/engine/bookingRules.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0858

`getHumanByIdOrName(humans, idOrName)` · `src/engine/bookingRules.ts` · referenced in `src/components/modals/AddHumanModal.jsx`

### EXPORT0859

`getServicePriceAmount(serviceId, size, configPricing)` · `src/engine/bookingRules.ts` · referenced in `src/components/customer/booking/BookingConfirmation.tsx`

### EXPORT0860

`getServicePriceLabel(serviceId, size, configPricing)` · `src/engine/bookingRules.ts` · referenced in `mcp/availability.ts`

### EXPORT0861

`isCountableBooking(b)` · `src/engine/bookingRules.ts` · referenced in `src/engine/cashup.ts`

### EXPORT0862

`isServiceSupportedForSize(serviceId, size)` · `src/engine/bookingRules.ts` · referenced in `src/engine/repeatBooking.ts`

### EXPORT0863

`looksLikeUuid(value)` · `src/engine/bookingRules.ts` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT0864

`normalizeServiceForSize(serviceId, size)` · `src/engine/bookingRules.ts` · referenced in `ios/SmarterDog/StaffCheckout.swift`

### EXPORT0865

`resolveBookingDisplay(booking, dogs, humans)` · `src/engine/bookingRules.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0866

`resolveServicePricePence(serviceId, size, configPricing)` · `src/engine/bookingRules.ts` · referenced in `ios/SmarterDog/StaffCheckout.swift`

### EXPORT0867

`toLocalDateStr(date)` · `src/engine/bookingRules.ts` · referenced in `src/components/views/inbox/customer-context/GroomTimeline.jsx`

### EXPORT0868

`validateDepositAmount(payment, depositAmount, subtotal)` · `src/engine/bookingRules.ts` · referenced in `src/components/modals/booking-detail/PaymentStateSection.jsx`

### EXPORT0869

`canBookSlot(bookings, slot, size, activeSlots, options)` · `src/engine/capacity.ts` · referenced in `ios/SmarterDog/CapacityEngine.swift`

### EXPORT0870

`computeSlotCapacities(bookings, activeSlots)` · `src/engine/capacity.ts` · referenced in `src/components/modals/new-booking/AvailabilityCalendar.jsx`

### EXPORT0871

`findGroupedSlots(dogs, bookings, activeSlots, dailyDogCap, overrides)` · `src/engine/capacity.ts` · referenced in `mcp/availability.ts`

### EXPORT0872

`getBookableSeatCount(bookings, slot, activeSlots, overrides, selectedSeatIndex)` · `src/engine/capacity.ts` · referenced in `src/engine/today.ts`

### EXPORT0873

`getMaxSeatsForSlot(slotIndex, seatsMap, activeSlots)` · `src/engine/capacity.ts` · referenced in `src/components/views/booking-workspace/bookingComposerModel.js`

### EXPORT0874

`getSeatStatesForSlot(bookings, slot, activeSlots, overrides, selectedSeatIndex)` · `src/engine/capacity.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0875

`getSeatsNeeded(size, slot)` · `src/engine/capacity.ts` · referenced in `supabase/functions/_shared/capacity.ts`

### EXPORT0876

`getSeatsUsed(bookings, slot)` · `src/engine/capacity.ts` · referenced in `supabase/functions/_shared/capacity.ts`

### EXPORT0877

`getSeatsUsedMap(bookings, activeSlots)` · `src/engine/capacity.ts` · referenced in `supabase/functions/_shared/capacity.ts`

### EXPORT0878

`hasLargeDog(bookings, slot)` · `src/engine/capacity.ts` · referenced in `ios/SmarterDog/CapacityEngine.swift`

### EXPORT0879

`isCapacityRejection(reason)` · `src/engine/capacity.ts` · referenced in `src/components/modals/ChainBookingModal.jsx`

### EXPORT0880

`isEarlyCloseActive(bookings)` · `src/engine/capacity.ts` · referenced in `ios/SmarterDog/CapacityEngine.swift`

### EXPORT0881

`capFor(fixture)` · `src/engine/capacityParityFixtures.ts` · referenced in `scripts/generate-capacity-parity-cases.ts`

### EXPORT0882

`buildWeeklyCashUp(openDates, bookingsByDate, dogs)` · `src/engine/cashup.ts` · referenced in `src/components/views/reports/WeeklyCashUp.jsx`

### EXPORT0883

`deadlineAnchorSlot(allocation)` · `src/engine/changeDeadline.ts` · referenced in `src/hooks/customerBooking/useChangeDeadlinePreview.ts`

### EXPORT0884

`bookingsNeedingRearranging(bookings, isDayOpen)` · `src/engine/closedDay.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0885

`needsRearranging(booking, isDayOpen)` · `src/engine/closedDay.ts` · referenced in `src/components/layout/ClosedDayView.jsx`

### EXPORT0886

`rearrangeSummary(count)` · `src/engine/closedDay.ts` · referenced in `src/components/layout/ClosedDayView.jsx`

### EXPORT0887

`applyClosure(overrides, closure, activeSlots)` · `src/engine/closures.ts` · referenced in `src/hooks/useOfflineState.ts`

### EXPORT0888

`bookingsInClosure(bookings, closure, activeSlots)` · `src/engine/closures.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0889

`buildCalendarRows(activeSlots, closures)` · `src/engine/closures.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0890

`closureForSlot(slot, closures, activeSlots)` · `src/engine/closures.ts`

### EXPORT0891

`closureLabel(closure)` · `src/engine/closures.ts` · referenced in `src/components/booking/ClosureCard.jsx`

### EXPORT0892

`closureRangeLabel(closure)` · `src/engine/closures.ts` · referenced in `src/components/booking/ClosureCard.jsx`

### EXPORT0893

`endTimeOptions(from, activeSlots)` · `src/engine/closures.ts` · referenced in `src/components/modals/CloseTimesDialog.jsx`

### EXPORT0894

`isSlotClosed(slot, closures, activeSlots)` · `src/engine/closures.ts`

### EXPORT0895

`releaseClosure(overrides, closure, activeSlots)` · `src/engine/closures.ts` · referenced in `src/hooks/useOfflineState.ts`

### EXPORT0896

`sanitiseClosures(value, activeSlots)` · `src/engine/closures.ts` · referenced in `src/supabase/hooks/useDaySettings.ts`

### EXPORT0897

`slotsCoveredBy(closure, activeSlots)` · `src/engine/closures.ts` · referenced in `src/components/modals/CloseTimesDialog.jsx`

### EXPORT0898

`validateClosure(candidate, existing, activeSlots, ignoreId)` · `src/engine/closures.ts` · referenced in `src/components/modals/CloseTimesDialog.jsx`

### EXPORT0899

`blocksCollectionNotice(status)` · `src/engine/collectionNotice.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT0900

`collectionNoticeReadiness(rows, currentBookingId)` · `src/engine/collectionNotice.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT0901

`collectionNoticeRoute(contact, opts)` · `src/engine/collectionNotice.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT0902

`releasesHeldNotice(before, after)` · `src/engine/collectionNotice.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT0903

`categoriseConfirmFailure(cause, flags)` · `src/engine/confirmFailure.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0904

`confirmErrorMessage(code, refusal)` · `src/engine/confirmFailure.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0905

`appointmentCountdown(date, today)` · `src/engine/customerAppointments.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0906

`daysBetween(from, to)` · `src/engine/customerAppointments.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0907

`isAwaited(row)` · `src/engine/customerAppointments.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0908

`onlineMove(preview)` · `src/engine/customerAppointments.ts` · referenced in `src/supabase/hooks/useOnlineMove.ts`

### EXPORT0909

`recheckDelay(until, now)` · `src/engine/customerAppointments.ts` · referenced in `src/supabase/hooks/useOnlineMove.ts`

### EXPORT0910

`splitAppointments(rows, today)` · `src/engine/customerAppointments.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0911

`timeSince(date, today)` · `src/engine/customerAppointments.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0912

`visitStage(rows)` · `src/engine/customerAppointments.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT0913

`greetingName(name)` · `src/engine/customerName.ts` · defined in `supabase/functions/_shared/customerName.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0914

`isPlaceholderName(name)` · `src/engine/customerName.ts` · defined in `supabase/functions/_shared/customerName.ts` · referenced in `src/components/modals/human-card/HumanHeader.jsx`

### EXPORT0915

`realFirstName(name)` · `src/engine/customerName.ts` · defined in `supabase/functions/_shared/customerName.ts` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT0916

`buildDailyBriefBoard(bookings, selectedDateStr, now)` · `src/engine/dailyBrief.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0917

`buildDailyBriefFeed(bookings, selectedDateStr, now, opts)` · `src/engine/dailyBrief.ts` · referenced in `src/engine/dayStack.ts`

### EXPORT0918

`buildJourneyActions(booking)` · `src/engine/dailyBrief.ts`

### EXPORT0919

`buildMiniInvoicePatch(input)` · `src/engine/dailyBrief.ts` · referenced in `src/components/views/today/MiniInvoiceModal.jsx`

### EXPORT0920

`paymentVisual(booking)` · `src/engine/dailyBrief.ts`

### EXPORT0921

`requiresCareSkipConfirmation(currentStatus, targetStatus)` · `src/engine/dailyBrief.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0922

`adjustCheckoutAmount(current, delta)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0923

`buildCollectedRows(collected, takings)` · `src/engine/dayStack.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0924

`buildDayStack(options)` · `src/engine/dayStack.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0925

`checkoutAmount(options)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0926

`checkoutAmountNote(amountDue, amount)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0927

`checkoutChain(options)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0928

`isTakeableAmount(amount)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0929

`money(amount)` · `src/engine/dayStack.ts` · referenced in `ios/SmarterDog/StaffCheckout.swift`

### EXPORT0930

`nextCheckoutStep(buttonId)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0931

`ownerSurname(name)` · `src/engine/dayStack.ts` · referenced in `ios/SmarterDog/StaffDayModels.swift`

### EXPORT0932

`parseCheckoutAmount(text)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT0933

`selectCollected(bookings, dateStr, now)` · `src/engine/dayStack.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0934

`stackConfirmation(entry)` · `src/engine/dayStack.ts` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT0935

`computeDenialStats(rows, days, today)` · `src/engine/denials.ts` · referenced in `src/hooks/useDenialsData.ts`

### EXPORT0936

`friendlyDenialMessage(message, details)` · `src/engine/denials.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0937

`isAccountRefusal(message, details)` · `src/engine/denials.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT0938

`mapDenialReason(message, details)` · `src/engine/denials.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0939

`squareDepositOutcome(input)` · `src/engine/depositOutcome.ts`

### EXPORT0940

`buildAwaitingDeposits(bookings, now)` · `src/engine/deposits.ts` · referenced in `src/components/views/today/AwaitingDepositsCard.jsx`

### EXPORT0941

`depositDueByMs(createdAtMs, bookingDate, slot, releaseHours)` · `src/engine/deposits.ts`

### EXPORT0942

`formatDepositDeadline(dueBy)` · `src/engine/deposits.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0943

`isAwaitingDeposit(b)` · `src/engine/deposits.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0944

`isDepositReference(value)` · `src/engine/deposits.ts`

### EXPORT0945

`outstandingDeposits(lines)` · `src/engine/deposits.ts` · referenced in `mcp/customerTools.ts`

### EXPORT0946

`partitionSlotsForHuman(allocations, rules)` · `src/engine/deposits.ts` · referenced in `mcp/availability.ts`

### EXPORT0947

`activateDemoEmergencyClosure(ctx, input)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0948

`approveDemoEmergencyNotifications(closureId, visitIds)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0949

`computeEligibleSlotsForVisit(params)` · `src/engine/emergencyRebooking.ts` · referenced in `src/components/customer/rebook/EmergencyRebookPage.jsx`

### EXPORT0950

`demoRetryOrReconcileNotification(notificationId, action)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0951

`demoStaffMarkManualAssistance(affectedVisitId, note)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0952

`demoStaffRebookVisit(ctx, affectedVisitId, targetDate, allocations, note)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0953

`demoStaffResolveVisit(ctx, affectedVisitId, outcome, note, cancelOriginalAsSalon)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0954

`formatDateUk(isoDate)` · `src/engine/emergencyRebooking.ts` · referenced in `src/components/customer/rebook/EmergencyRebookPage.jsx`

### EXPORT0955

`formatEmergencyReason(reason)` · `src/engine/emergencyRebooking.ts` · referenced in `src/components/emergency/EmergencyClosureDashboardStage.jsx`

### EXPORT0956

`getDemoEmergencyClosureDashboard(closureId)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0957

`listDemoEmergencyClosures()` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0958

`previewDemoEmergencyClosure(ctx, closureDate, replacementDates)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT0959

`resetDemoEmergencyRebookingStore()` · `src/engine/emergencyRebooking.ts`

### EXPORT0960

`resolveDemoCustomerInvitation(token, bookingsByDate, daySettings)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useCustomerEmergencyRebooking.ts`

### EXPORT0961

`submitDemoCustomerChoice(params)` · `src/engine/emergencyRebooking.ts` · referenced in `src/supabase/hooks/useCustomerEmergencyRebooking.ts`

### EXPORT0962

`estimatedTotalPounds(selectedDogs, services)` · `src/engine/estimatedTotal.ts` · referenced in `src/components/customer/booking/MobileBookingEstimate.tsx`

### EXPORT0963

`isExpectedRefusal(err)` · `src/engine/expectedRefusal.ts` · referenced in `src/supabase/hooks/useBookings.ts`

### EXPORT0964

`bookingReference(bookingId)` · `src/engine/flowSessionSummary.ts`

### EXPORT0965

`dropOffLabel(slot)` · `src/engine/flowSessionSummary.ts`

### EXPORT0966

`flowSummariesForThread(rows, now)` · `src/engine/flowSessionSummary.ts` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT0967

`shortDateLabel(dateStr)` · `src/engine/flowSessionSummary.ts`

### EXPORT0968

`summariseFlowSession(row)` · `src/engine/flowSessionSummary.ts`

### EXPORT0969

`computeFunnelStats(rows, days, today)` · `src/engine/funnel.ts` · referenced in `src/hooks/useFunnelData.ts`

### EXPORT0970

`dateStepBlocker(input)` · `src/engine/funnelBlockers.ts` · referenced in `src/hooks/customerBooking/useWizardTelemetry.ts`

### EXPORT0971

`dogStepBlocker(dogs, loading)` · `src/engine/funnelBlockers.ts` · referenced in `src/hooks/customerBooking/useWizardTelemetry.ts`

### EXPORT0972

`isSelectableDog(dog)` · `src/engine/funnelBlockers.ts` · referenced in `src/hooks/customerBooking/usePreselectOnlyDog.ts`

### EXPORT0973

`formatHolidayDate(date)` · `src/engine/holidayNotice.ts` · referenced in `src/components/views/settings/HolidaySettings.tsx`

### EXPORT0974

`holidayCopy(notice)` · `src/engine/holidayNotice.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT0975

`isHolidayDate(notices, dateStr)` · `src/engine/holidayNotice.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT0976

`londonDate(now)` · `src/engine/holidayNotice.ts` · referenced in `ios/SmarterDog/BookingFlowModel.swift`

### EXPORT0977

`scheduleHolidayNotices(notices, today)` · `src/engine/holidayNotice.ts` · referenced in `src/supabase/hooks/useHolidayNotices.ts`

### EXPORT0978

`allocationIsImmediate(allocation, immediateSlots)` · `src/engine/immediateBooking.ts` · referenced in `mcp/availability.ts`

### EXPORT0979

`isBeforeImmediateCutoff(slot, now)` · `src/engine/immediateBooking.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0980

`applyLifecycleStamps(booking, previousStatus, nowIso)` · `src/engine/lifecycleStamps.ts` · referenced in `src/hooks/useOfflineState.ts`

### EXPORT0981

`londonDateStr(now)` · `src/engine/londonTime.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0982

`londonNowParts(now)` · `src/engine/londonTime.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT0983

`londonOffsetMs(instant)` · `src/engine/londonTime.ts` · referenced in `src/engine/today.ts`

### EXPORT0984

`londonWallClockToUtcMs(dateStr, timeHHMM)` · `src/engine/londonTime.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT0985

`measurementWindow(days, now)` · `src/engine/measurementWindow.ts` · referenced in `src/engine/denials.ts`

### EXPORT0986

`ageLabel(ageDays)` · `src/engine/needsAttention.ts` · referenced in `src/components/views/NeedsAttentionView.jsx`

### EXPORT0987

`attentionDetail(kind, b)` · `src/engine/needsAttention.ts`

### EXPORT0988

`buildNeedsAttention(bookings, todayStr)` · `src/engine/needsAttention.ts` · referenced in `src/hooks/useNeedsAttention.ts`

### EXPORT0989

`classifyNeedsAttention(b, todayStr)` · `src/engine/needsAttention.ts`

### EXPORT0990

`daysBetweenDateStrings(from, to)` · `src/engine/needsAttention.ts`

### EXPORT0991

`findNextAvailableSlot(options)` · `src/engine/nextAvailableSlot.ts` · referenced in `src/supabase/hooks/useNextAvailableSlot.ts`

### EXPORT0992

`isOnlineBookableDog(dog)` · `src/engine/nextAvailableSlot.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT0993

`excludeCancelled(bookings)` · `src/engine/occupancy.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT0994

`detectOnTheWay(text)` · `src/engine/onTheWay.ts`

### EXPORT0995

`latestOnTheWaySignal(messages, now, windowMinutes)` · `src/engine/onTheWay.ts` · referenced in `src/hooks/useOnTheWaySignals.ts`

### EXPORT0996

`computeRevenue(bookings, dogs, configPricing)` · `src/engine/pricing.ts` · referenced in `src/components/dashboard/WeeklyRevenueCard.jsx`

### EXPORT0997

`rebookDraft(booking, fallbackOwnerId)` · `src/engine/rebookDraft.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT0998

`applyReminderFailures(entries, failedIds)` · `src/engine/reminderFailure.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT0999

`failedReminderBookingIds(failuresByBooking)` · `src/engine/reminderFailure.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1000

`initialRepeatMode(entryCount, draftHasDogs)` · `src/engine/repeatBooking.ts` · referenced in `src/hooks/customerBooking/useRepeatBooking.ts`

### EXPORT1001

`lastVisitEntries(pastBookings)` · `src/engine/repeatBooking.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT1002

`readRepeatEntries(raw)` · `src/engine/repeatBooking.ts` · referenced in `src/engine/wizardEntry.ts`

### EXPORT1003

`repeatLandingStep(seed)` · `src/engine/repeatBooking.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1004

`resolveRepeatSeed(entries, freshDogs)` · `src/engine/repeatBooking.ts` · referenced in `src/hooks/customerBooking/useRepeatBooking.ts`

### EXPORT1005

`applyChatConfirmations(entries, signals)` · `src/engine/replyConfirmation.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1006

`detectReplyConfirmation(text)` · `src/engine/replyConfirmation.ts` · defined in `supabase/functions/_shared/reminderConfirmation.ts` · referenced in `supabase/functions/_shared/reminderConfirmation.ts`

### EXPORT1007

`hasConfirmationBlocker(text)` · `src/engine/replyConfirmation.ts` · defined in `supabase/functions/_shared/reminderConfirmation.ts` · referenced in `supabase/functions/_shared/reminderConfirmation.ts`

### EXPORT1008

`latestReplyConfirmation(messages, reminderSentAt)` · `src/engine/replyConfirmation.ts` · defined in `supabase/functions/_shared/reminderConfirmation.ts` · referenced in `src/hooks/useReplyConfirmations.ts`

### EXPORT1009

`actualGroomMinutes(b)` · `src/engine/reportsAnalytics.ts`

### EXPORT1010

`attributionRole(booking)` · `src/engine/reportsAnalytics.ts`

### EXPORT1011

`computeCollectedByMethod(bookings, dogMap, days, today, isOpen)` · `src/engine/reportsAnalytics.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1012

`computeOutcomes(bookings, events, days, today, isOpen)` · `src/engine/reportsAnalytics.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1013

`computeRetentionCandidates(args)` · `src/engine/reportsAnalytics.ts` · referenced in `src/hooks/useRetentionData.ts`

### EXPORT1014

`computeServiceValue(bookings, dogMap, days, today, isOpen)` · `src/engine/reportsAnalytics.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1015

`computeSlotFill(bookings, days, today, isOpen)` · `src/engine/reportsAnalytics.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1016

`computeSlotLevers(daySettingsByDate, bookings, days, today)` · `src/engine/reportsAnalytics.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1017

`computeSourceMix(bookings, dogMap, days, today, isOpen)` · `src/engine/reportsAnalytics.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1018

`isLateCancellation(event)` · `src/engine/reportsAnalytics.ts`

### EXPORT1019

`orderSafetyFacts(facts)` · `src/engine/safetyOrder.ts` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT1020

`safetyLevel(facts)` · `src/engine/safetyOrder.ts` · referenced in `src/components/views/directory/SafetyAlertPopover.jsx`

### EXPORT1021

`buildAttentionSummary(tokens, isToday)` · `src/engine/salonBoard.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1022

`buildBoardTokens(options)` · `src/engine/salonBoard.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1023

`buildZoneCounts(tokens)` · `src/engine/salonBoard.ts`

### EXPORT1024

`reverseStatusFor(action, previousStatus)` · `src/engine/salonBoard.ts` · referenced in `src/components/views/today/useBookingActions.ts`

### EXPORT1025

`tokenActions(token, context)` · `src/engine/salonBoard.ts` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT1026

`zoneForStatus(status)` · `src/engine/salonBoard.ts` · referenced in `src/components/views/today/useBookingActions.ts`

### EXPORT1027

`declineTextBlock(contact)` · `src/engine/signupDecline.ts` · referenced in `src/supabase/hooks/humans/useSignupDecline.ts`

### EXPORT1028

`declineTextOutcome(status, reply)` · `src/engine/signupDecline.ts` · referenced in `src/supabase/hooks/humans/useSignupDecline.ts`

### EXPORT1029

`defaultDeclineText(options)` · `src/engine/signupDecline.ts` · referenced in `src/supabase/hooks/humans/useSignupDecline.ts`

### EXPORT1030

`buildSlotGrid(extraSlots)` · `src/engine/slotGrid.ts` · referenced in `mcp/availability.ts`

### EXPORT1031

`applyTerminalCancelReply(attempt, reply)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1032

`applyTerminalReply(attempt, reply, nowMs)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1033

`asFollowUp(reply)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1034

`canConfirmTerminalChecked(phase, nowMs)` · `src/engine/squareTerminal.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT1035

`isTerminalAttemptOpen(attempt)` · `src/engine/squareTerminal.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT1036

`newTerminalAttempt(bookingId, amount)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1037

`readOpenTerminalAttempts(status, body)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1038

`readTerminalCheck(status, body)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1039

`readTerminalLookup(status, body)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1040

`readTerminalReply(status, body)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1041

`shouldPollTerminal(attempt)` · `src/engine/squareTerminal.ts` · referenced in `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1042

`terminalHeadline(attempt)` · `src/engine/squareTerminal.ts` · referenced in `src/components/views/today/stack/CheckoutChain.jsx`

### EXPORT1043

`terminalRefusalText(reason, status)` · `src/engine/squareTerminal.ts`

### EXPORT1044

`terminalStripNote(attempt)` · `src/engine/squareTerminal.ts` · referenced in `src/components/views/today/stack/HouseholdCard.jsx`

### EXPORT1045

`toPence(pounds)` · `src/engine/squareTerminal.ts` · referenced in `ios/SmarterDog/StaffCheckout.swift`

### EXPORT1046

`buildArrivalsBySlot(bookings, activeSlots, now)` · `src/engine/today.ts`

### EXPORT1047

`buildAvailabilityView(opportunities, immediateSlots)` · `src/engine/today.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1048

`buildCollectionQueue(bookings, now)` · `src/engine/today.ts`

### EXPORT1049

`buildDaySummary(bookings, dogs, configPricing)` · `src/engine/today.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1050

`buildFutureDayFeed(bookings, opts)` · `src/engine/today.ts` · referenced in `src/engine/dailyBrief.ts`

### EXPORT1051

`buildImmediateAttention(bookings, now, opts)` · `src/engine/today.ts`

### EXPORT1052

`buildInSalonList(bookings, now)` · `src/engine/today.ts`

### EXPORT1053

`buildNowCounts(entries)` · `src/engine/today.ts`

### EXPORT1054

`buildPaymentsList(bookings)` · `src/engine/today.ts`

### EXPORT1055

`buildSlotOpportunities(args)` · `src/engine/today.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1056

`buildTakingsByMethod(bookings, dogs, configPricing)` · `src/engine/today.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1057

`buildTodayFeed(bookings, now, opts)` · `src/engine/today.ts` · referenced in `src/engine/dailyBrief.ts`

### EXPORT1058

`collectionWaitMinutes(b, now)` · `src/engine/today.ts` · referenced in `src/engine/dailyBrief.ts`

### EXPORT1059

`countDogsPerOwner(entries, dogs)` · `src/engine/today.ts`

### EXPORT1060

`dedupeConcernSections(attention, collection, payments)` · `src/engine/today.ts`

### EXPORT1061

`entryOpStatus(entry)` · `src/engine/today.ts` · referenced in `src/engine/salonBoard.ts`

### EXPORT1062

`formatDuration(minutes)` · `src/engine/today.ts` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT1063

`groupFeedBySlot(entries)` · `src/engine/today.ts`

### EXPORT1064

`isGroupSettled(group)` · `src/engine/today.ts`

### EXPORT1065

`isLateArrival(b, now, graceMinutes)` · `src/engine/today.ts`

### EXPORT1066

`isPaymentOutstanding(b)` · `src/engine/today.ts` · referenced in `src/engine/dailyBrief.ts`

### EXPORT1067

`liveFocusContext(entry, now)` · `src/engine/today.ts`

### EXPORT1068

`londonDateStr(now)` · `src/engine/today.ts` · defined in `src/engine/londonTime.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1069

`londonNowParts(now)` · `src/engine/today.ts` · defined in `src/engine/londonTime.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT1070

`londonOffsetMs(instant)` · `src/engine/today.ts` · defined in `src/engine/londonTime.ts` · referenced in `src/engine/londonTime.ts`

### EXPORT1071

`londonWallClockToUtcMs(dateStr, timeHHMM)` · `src/engine/today.ts` · defined in `src/engine/londonTime.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1072

`minutesOverdue(b, now)` · `src/engine/today.ts`

### EXPORT1073

`minutesPastSlotStart(slot, now)` · `src/engine/today.ts`

### EXPORT1074

`minutesUntilSlot(slot, now)` · `src/engine/today.ts` · referenced in `src/engine/dailyBrief.ts`

### EXPORT1075

`needsConfirmation(b)` · `src/engine/today.ts` · referenced in `ios/SmarterDog/StaffDayStack.swift`

### EXPORT1076

`paymentState(b, customPrice, configPricing)` · `src/engine/today.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1077

`selectDogsMissingSize(bookingsByDate, dogs, todayStr)` · `src/engine/today.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1078

`selectLiveFocus(entries)` · `src/engine/today.ts`

### EXPORT1079

`splitArrivalGroups(groups)` · `src/engine/today.ts`

### EXPORT1080

`statusRank(status)` · `src/engine/today.ts` · referenced in `src/engine/dailyBrief.ts`

### EXPORT1081

`timeInSalonMinutes(b, now)` · `src/engine/today.ts` · referenced in `src/engine/dailyBrief.ts`

### EXPORT1082

`capacityRatio(count, isOpen)` · `src/engine/utilisation.ts` · referenced in `src/components/dashboard/BookingGridControls.jsx`

### EXPORT1083

`computeDayCapacity(bookingCount, isOpen)` · `src/engine/utilisation.ts` · referenced in `src/components/dashboard/CapacityCard.jsx`

### EXPORT1084

`computeFillRate(bookingCount, openDays)` · `src/engine/utilisation.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1085

`computeWeekCapacity(dates, bookingsByDate, dayOpenState)` · `src/engine/utilisation.ts` · referenced in `src/components/dashboard/CapacityCard.jsx`

### EXPORT1086

`currentSlotIndex(activeSlots, now)` · `src/engine/utilisation.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT1087

`findNextAvailable(options)` · `src/engine/utilisation.ts` · referenced in `src/components/dashboard/CapacityCard.jsx`

### EXPORT1088

`slotToMinutes(slot)` · `src/engine/utilisation.ts` · referenced in `src/engine/immediateBooking.ts`

### EXPORT1089

`utilisationColor(pct, over)` · `src/engine/utilisation.ts` · referenced in `src/components/dashboard/BookingGridControls.jsx`

### EXPORT1090

`utilisationLabel(pct, isOpen)` · `src/engine/utilisation.ts`

### EXPORT1091

`formatFullDate(d)` · `src/engine/utils.ts` · referenced in `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`

### EXPORT1092

`generateTimeOptions(startStr)` · `src/engine/utils.ts`

### EXPORT1093

`getDefaultOpenForDate(date)` · `src/engine/utils.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1094

`getDefaultPickupTime(startStr)` · `src/engine/utils.ts`

### EXPORT1095

`isDateOpen(dateStr, dayOpenState, daySettings)` · `src/engine/utils.ts` · referenced in `mcp/customerTools.ts`

### EXPORT1096

`liveOfferLabel(entry, now)` · `src/engine/waitlistDisplay.ts` · referenced in `src/components/modals/FreedSpaceWaitlistPrompt.jsx`

### EXPORT1097

`preferenceFitsSlot(preference, slot)` · `src/engine/waitlistDisplay.ts` · referenced in `src/components/modals/FreedSpaceWaitlistPrompt.jsx`

### EXPORT1098

`upcomingWaitlistDays(counts, fromDateStr, excludeDateStr, limit)` · `src/engine/waitlistDisplay.ts` · referenced in `src/components/views/today/WaitlistStrip.jsx`

### EXPORT1099

`waitlistPersonId(entry)` · `src/engine/waitlistDisplay.ts` · referenced in `src/components/modals/FreedSpaceWaitlistPrompt.jsx`

### EXPORT1100

`waitlistPersonName(entry)` · `src/engine/waitlistDisplay.ts` · referenced in `src/components/modals/FreedSpaceWaitlistPrompt.jsx`

### EXPORT1101

`attributeCleared(options)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1102

`auditReadSince(scope)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1103

`classifyReenableError(error, options)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1104

`conversationWhatsappStop(conv)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/views/inbox/describeSendFailure.ts`

### EXPORT1105

`diffScopes(prev, next, leftNumber)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1106

`findOurRow(options)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1107

`formatOptOutTime(iso)` · `src/engine/whatsappReenable.ts`

### EXPORT1108

`goneRecordsMessage(records)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx`

### EXPORT1109

`hasScopeChanges(diff)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1110

`isNewerStop(observed, shown)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1111

`isPermissionNoteLongEnough(note)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT1112

`isSameNumber(a, b)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1113

`isScopeEmpty(scope)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1114

`isStrictlyLater(a, b)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/repositories/whatsappOptOutRepo.ts`

### EXPORT1115

`joinNames(names)` · `src/engine/whatsappReenable.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT1116

`leftNumberMessage(records, options)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx`

### EXPORT1117

`optOutReasonLabel(reason)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/human-card/HumanHeader.jsx`

### EXPORT1118

`optOutTimeLabel(iso)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/human-card/HumanHeader.jsx`

### EXPORT1119

`profileButtonLabel(record)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx`

### EXPORT1120

`recordDisplayName(record)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx`

### EXPORT1121

`scopePredatesRow(next, row)` · `src/engine/whatsappReenable.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1122

`unconfirmedRecordsMessage(records, options)` · `src/engine/whatsappReenable.ts` · referenced in `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx`

### EXPORT1123

`bookingDraftKey(humanId)` · `src/engine/wizardDraft.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1124

`draftHasDogs(draft)` · `src/engine/wizardDraft.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1125

`isApprovalRequired(search, rescheduleFrom)` · `src/engine/wizardEntry.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1126

`parseRescheduleSource(search, routeState, humanId)` · `src/engine/wizardEntry.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1127

`readRepeatRequest(search, routeState, isReschedule)` · `src/engine/wizardEntry.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1128

`readSuggestedSlot(search)` · `src/engine/wizardEntry.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1129

`toggleDogSelection(prev, dog, max)` · `src/engine/wizardSelection.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1130

`workingHoursSince(start, schedule, now)` · `src/engine/workingHoursSince.ts` · referenced in `src/supabase/hooks/useInboxWaitingTimes.ts`

### EXPORT1131

`useBookingDraftAutosave(options)` · `src/hooks/customerBooking/useBookingDraftAutosave.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1132

`useChangeDeadlinePreview(options)` · `src/hooks/customerBooking/useChangeDeadlinePreview.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1133

`useCustomerDogs(wizard, humanId)` · `src/hooks/customerBooking/useCustomerDogs.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1134

`useDepositRequirement(wizard, humanId)` · `src/hooks/customerBooking/useDepositRequirement.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1135

`usePortalPolicy(wizard, humanId)` · `src/hooks/customerBooking/usePortalPolicy.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1136

`usePreselectOnlyDog(options)` · `src/hooks/customerBooking/usePreselectOnlyDog.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1137

`useRepeatBooking(options)` · `src/hooks/customerBooking/useRepeatBooking.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1138

`useWizardTelemetry(options)` · `src/hooks/customerBooking/useWizardTelemetry.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1139

`useAutosave(data, saveFn, options)` · `src/hooks/useAutosave.ts` · referenced in `src/components/modals/booking-detail/useBookingDetailAutosave.ts`

### EXPORT1140

`useBookingActions(options)` · `src/hooks/useBookingActions.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1141

`useBookingDeepLink(options)` · `src/hooks/useBookingDeepLink.ts` · referenced in `src/App.jsx`

### EXPORT1142

`useBookingEditState(booking, dogData, currentDateObj, configPricing)` · `src/hooks/useBookingEditState.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT1143

`useBookingSave(options)` · `src/hooks/useBookingSave.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT1144

`useBookingSession(options)` · `src/hooks/useBookingSession.ts` · referenced in `src/App.jsx`

### EXPORT1145

`useDenialsData(days)` · `src/hooks/useDenialsData.ts` · referenced in `src/components/views/reports/CapacityPreventedReport.jsx`

### EXPORT1146

`useDialogViewport(ref)` · `src/hooks/useDialogViewport.js` · referenced in `src/components/StaffSearch.tsx`

### EXPORT1147

`useDirectoryWarmup(options)` · `src/hooks/useDirectoryWarmup.ts` · referenced in `src/App.jsx`

### EXPORT1148

`useDocumentTitle(mount, auth)` · `src/hooks/useDocumentTitle.js` · referenced in `src/App.jsx`

### EXPORT1149

`useDraftPersistence(key, options)` · `src/hooks/useDraftPersistence.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT1150

`useFillViewportHeight(ref, options)` · `src/hooks/useFillViewportHeight.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT1151

`useFunnelData(days)` · `src/hooks/useFunnelData.ts` · referenced in `src/components/views/reports/FunnelReport.jsx`

### EXPORT1152

`useGroomPhotos()` · `src/hooks/useGroomPhotos.ts` · referenced in `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

### EXPORT1153

`isTextEntryElement(element)` · `src/hooks/useKeyboardOpen.js`

### EXPORT1154

`useKeyboardOpen()` · `src/hooks/useKeyboardOpen.js` · referenced in `src/App.jsx`

### EXPORT1155

`useKeyboardShortcuts(options)` · `src/hooks/useKeyboardShortcuts.ts` · referenced in `src/App.jsx`

### EXPORT1156

`useMainScrollReset(ref, pathname)` · `src/hooks/useMainScrollReset.js` · referenced in `src/App.jsx`

### EXPORT1157

`useMediaQuery(query)` · `src/hooks/useMediaQuery.ts` · referenced in `src/App.jsx`

### EXPORT1158

`useModalState()` · `src/hooks/useModalState.ts` · referenced in `src/App.jsx`

### EXPORT1159

`useNeedsAttention()` · `src/hooks/useNeedsAttention.ts` · referenced in `src/components/views/NeedsAttentionView.jsx`

### EXPORT1160

`fetchNextOpenDayBrief(client, todayStr, signal)` · `src/hooks/useNextOpenDayBrief.ts`

### EXPORT1161

`resolveNextOpenDay(todayStr, openByDate, lookaheadDays)` · `src/hooks/useNextOpenDayBrief.ts`

### EXPORT1162

`useNextOpenDayBrief(todayStr, enabled)` · `src/hooks/useNextOpenDayBrief.ts` · referenced in `src/components/views/today/TodayEmptyState.jsx`

### EXPORT1163

`useOfflineState(weekStart, currentDateStr, currentDateObj)` · `src/hooks/useOfflineState.ts` · referenced in `src/hooks/useBookingActions.ts`

### EXPORT1164

`useOnScreen(element, inset)` · `src/hooks/useOnScreen.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT1165

`useOnTheWaySignals(bookings)` · `src/hooks/useOnTheWaySignals.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1166

`useOnlineStatus()` · `src/hooks/useOnlineStatus.ts` · referenced in `src/components/ui/NetworkOfflineBanner.jsx`

### EXPORT1167

`useProfileRouting(options)` · `src/hooks/useProfileRouting.ts` · referenced in `src/App.jsx`

### EXPORT1168

`useReplyConfirmations(bookings)` · `src/hooks/useReplyConfirmations.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1169

`buildChartLabels(chart, days)` · `src/hooks/useReportsData.ts`

### EXPORT1170

`buildReportInsights(stats)` · `src/hooks/useReportsData.ts`

### EXPORT1171

`buildReportSourceFromSalon(source)` · `src/hooks/useReportsData.ts`

### EXPORT1172

`computeReportStats(days, bookings, dogMap, humanMap, today, isOpen)` · `src/hooks/useReportsData.ts`

### EXPORT1173

`fmtLabel(dateStr, short)` · `src/hooks/useReportsData.ts` · referenced in `src/components/views/reports/CapacityPreventedReport.jsx`

### EXPORT1174

`fmtSlot(slot)` · `src/hooks/useReportsData.ts` · referenced in `src/components/views/reports/WeeklyCashUp.jsx`

### EXPORT1175

`useReportsData(days, source)` · `src/hooks/useReportsData.ts` · referenced in `src/components/views/reports/CapacityPreventedReport.jsx`

### EXPORT1176

`useRetentionData()` · `src/hooks/useRetentionData.ts` · referenced in `src/components/views/reports/ReportsLayout.jsx`

### EXPORT1177

`useSlotAvailability(options)` · `src/hooks/useSlotAvailability.ts` · referenced in `src/components/modals/BookingDetailModal.jsx`

### EXPORT1178

`useSlotDragAndDrop(options)` · `src/hooks/useSlotDragAndDrop.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT1179

`useStaffAppData(options)` · `src/hooks/useStaffAppData.ts` · referenced in `src/App.jsx`

### EXPORT1180

`useStaffPush(userId)` · `src/hooks/useStaffPush.ts` · referenced in `src/components/views/settings/DeviceNotifications.jsx`

### EXPORT1181

`notifyStaffReschedule(toast, id)` · `src/hooks/useStaffRescheduleNotice.ts`

### EXPORT1182

`useStaffRescheduleNotice(toast)` · `src/hooks/useStaffRescheduleNotice.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT1183

`saveStaffRescheduleReview(review, outcome, evidence, reason)` · `src/hooks/useStaffRescheduleReviewQueue.ts` · defined in `src/supabase/staffRescheduleReconciliation.ts` · referenced in `src/components/dashboard/StaffRescheduleReviews.tsx`

### EXPORT1184

`staffRescheduleNotificationsEnabled()` · `src/hooks/useStaffRescheduleReviewQueue.ts` · defined in `src/supabase/staffRescheduleNotification.ts` · referenced in `src/components/dashboard/StaffRescheduleReviews.tsx`

### EXPORT1185

`useStaffRescheduleReviewQueue()` · `src/hooks/useStaffRescheduleReviewQueue.ts` · referenced in `src/components/dashboard/StaffRescheduleReviews.tsx`

### EXPORT1186

`useStaffRecents(dogId, humanId, bookingId)` · `src/hooks/useStaffSearch.ts` · referenced in `src/components/StaffSearch.tsx`

### EXPORT1187

`useStaffSearch(data, isOnline, term, recent)` · `src/hooks/useStaffSearch.ts` · referenced in `src/components/StaffSearch.tsx`

### EXPORT1188

`addDaysStr(dateStr, n)` · `src/hooks/useUnpaidFortnight.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1189

`fetchUnpaidFortnightCount(client, todayStr, signal)` · `src/hooks/useUnpaidFortnight.ts`

### EXPORT1190

`useUnpaidFortnight(todayStr)` · `src/hooks/useUnpaidFortnight.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1191

`shouldPinToVisualViewport(win)` · `src/hooks/useVisualViewportFrame.js`

### EXPORT1192

`useVisualViewportFrame(enabled)` · `src/hooks/useVisualViewportFrame.js` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT1193

`buildWaitlistCandidates(term, sources)` · `src/hooks/useWaitlistCandidates.ts`

### EXPORT1194

`useWaitlistCandidates(term, local)` · `src/hooks/useWaitlistCandidates.ts` · referenced in `src/components/modals/WaitlistModal.jsx`

### EXPORT1195

`mondayIndexedDayOfWeek(date)` · `src/hooks/useWeekNav.ts`

### EXPORT1196

`useWeekNav()` · `src/hooks/useWeekNav.ts` · referenced in `src/App.jsx`

### EXPORT1197

`scheduleSettled(measure, delays)` · `src/hooks/viewportSettle.js` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT1198

`announceFreedSpace(space)` · `src/hooks/waitlistIntents.ts` · referenced in `src/components/modals/booking-detail/BookingActions.jsx`

### EXPORT1199

`consumeDiaryWaitlistRequest()` · `src/hooks/waitlistIntents.ts` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT1200

`onFreedSpace(listener)` · `src/hooks/waitlistIntents.ts` · referenced in `src/components/modals/FreedSpaceWaitlistPrompt.jsx`

### EXPORT1201

`requestDiaryWaitlist()` · `src/hooks/waitlistIntents.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1202

`buildPostHogConfig(host, distinctId)` · `src/lib/analytics.ts`

### EXPORT1203

`isAnalyticsEnabled(env)` · `src/lib/analytics.ts`

### EXPORT1204

`mirrorIfLogged(result, event, env, load)` · `src/lib/analytics.ts` · referenced in `src/hooks/customerBooking/useWizardTelemetry.ts`

### EXPORT1205

`resetAnalyticsForTests()` · `src/lib/analytics.ts`

### EXPORT1206

`scrubEvent(event)` · `src/lib/analytics.ts`

### EXPORT1207

`scrubUrl(value)` · `src/lib/analytics.ts`

### EXPORT1208

`trackFunnelStep(event, env, load)` · `src/lib/analytics.ts`

### EXPORT1209

`isAppInboxEnabled(flag)` · `src/lib/appInboxFlag.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT1210

`eventSentence(event)` · `src/lib/bookingEventFormat.js` · referenced in `src/components/dashboard/BookingHistoryCard.jsx`

### EXPORT1211

`formatRelative(iso)` · `src/lib/bookingEventFormat.js` · referenced in `src/components/dashboard/BookingHistoryCard.jsx`

### EXPORT1212

`fetchDeployedBuildId(fetcher)` · `src/lib/buildFreshness.ts`

### EXPORT1213

`installBuildFreshnessCheck(options)` · `src/lib/buildFreshness.ts` · referenced in `src/index.jsx`

### EXPORT1214

`isLegacyScope(scope, origin)` · `src/lib/buildFreshness.ts`

### EXPORT1215

`removeLegacyServiceWorkers(env)` · `src/lib/buildFreshness.ts` · referenced in `src/index.jsx`

### EXPORT1216

`shouldReloadForBuild(localId, remoteId, alreadyTriedId)` · `src/lib/buildFreshness.ts`

### EXPORT1217

`handleStaleChunkError(source, error)` · `src/lib/chunkReload.js` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT1218

`installChunkReloadHandler()` · `src/lib/chunkReload.js` · referenced in `src/index.jsx`

### EXPORT1219

`isChunkReloadPending()` · `src/lib/chunkReload.js` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT1220

`isLazyImportShadow(value)` · `src/lib/chunkReload.js` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT1221

`isStaleChunkError(value)` · `src/lib/chunkReload.js` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT1222

`reloadFreshDocument()` · `src/lib/chunkReload.js` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT1223

`resetChunkReloadForTests()` · `src/lib/chunkReload.js`

### EXPORT1224

`staleChunkReloadAllowed()` · `src/lib/chunkReload.js` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT1225

`friendlyDogPhotoError(error)` · `src/lib/dogPhoto.ts` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT1226

`prepareDogPhoto(file)` · `src/lib/dogPhoto.ts` · referenced in `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

### EXPORT1227

`targetSize(width, height, maxEdge)` · `src/lib/dogPhoto.ts`

### EXPORT1228

`newDogPhotoObjectName(dogId)` · `src/lib/dogPhotoName.ts` · referenced in `src/supabase/hooks/useCustomerDogPhoto.ts`

### EXPORT1229

`randomUuid()` · `src/lib/dogPhotoName.ts` · referenced in `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

### EXPORT1230

`isEmergencyRebookingEnabled(flag)` · `src/lib/emergencyRebookingFlag.ts` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT1231

`formatSlotTime(slot)` · `src/lib/formatSlotTime.js` · referenced in `src/components/dashboard/TomorrowRemindersCard.jsx`

### EXPORT1232

`claimFunnelBlocker(reason)` · `src/lib/funnelSession.ts` · referenced in `src/hooks/customerBooking/useWizardTelemetry.ts`

### EXPORT1233

`claimFunnelStep(step)` · `src/lib/funnelSession.ts` · referenced in `src/hooks/customerBooking/useWizardTelemetry.ts`

### EXPORT1234

`clearFunnelSession()` · `src/lib/funnelSession.ts` · referenced in `src/components/customer/booking/BookingRecovery.tsx`

### EXPORT1235

`getOrCreateFunnelSession()` · `src/lib/funnelSession.ts`

### EXPORT1236

`isIOS(nav)` · `src/lib/iosFocusZoom.js`

### EXPORT1237

`suppressIOSFocusZoom(doc, nav)` · `src/lib/iosFocusZoom.js` · referenced in `src/index.jsx`

### EXPORT1238

`logger.error(message, errorOrContext, maybeContext)` · `src/lib/logger.ts` · referenced in `.claude/hooks/session-start.sh`

### EXPORT1239

`logger.info(message, context)` · `src/lib/logger.ts` · referenced in `.claude/hooks/session-start.sh`

### EXPORT1240

`logger.warn(message, context)` · `src/lib/logger.ts` · referenced in `.design-sync/build-css-entry.mjs`

### EXPORT1241

`urlBase64ToUint8Array(base64String)` · `src/lib/push/urlBase64.ts` · referenced in `src/hooks/useStaffPush.ts`

### EXPORT1242

`randomUuid()` · `src/lib/randomUuid.ts` · referenced in `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

### EXPORT1243

`readMeasurementPages(fetchPage, signal)` · `src/lib/readMeasurementPages.ts` · referenced in `src/hooks/useDenialsData.ts`

### EXPORT1244

`buildWhatsAppReminderParams(args)` · `src/lib/reminders/templates.js` · referenced in `src/components/modals/send-reminder/WhatsAppComposer.jsx`

### EXPORT1245

`formatDateShort(dateStr)` · `src/lib/reminders/templates.js` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT1246

`formatDateWhen(dateStr)` · `src/lib/reminders/templates.js`

### EXPORT1247

`formatTime(slot)` · `src/lib/reminders/templates.js` · defined in `src/lib/formatSlotTime.js` · referenced in `src/components/modals/CloseTimesDialog.jsx`

### EXPORT1248

`getReminderTemplate()` · `src/lib/reminders/templates.js` · referenced in `src/components/modals/send-reminder/WhatsAppComposer.jsx`

### EXPORT1249

`joinNames(names)` · `src/lib/reminders/templates.js` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT1250

`renderEmailReminder(options)` · `src/lib/reminders/templates.js` · referenced in `src/components/modals/send-reminder/EmailComposer.jsx`

### EXPORT1251

`renderSmsCollectionNotice(options)` · `src/lib/reminders/templates.js` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1252

`renderSmsReminder(options)` · `src/lib/reminders/templates.js` · referenced in `src/components/modals/send-reminder/SmsComposer.jsx`

### EXPORT1253

`renderWhatsAppReminderPreview(args)` · `src/lib/reminders/templates.js` · referenced in `src/components/modals/send-reminder/WhatsAppComposer.jsx`

### EXPORT1254

`captureException(error, context)` · `src/lib/sentry.js` · referenced in `scripts/build-mcp-functions.mjs`

### EXPORT1255

`initSentry()` · `src/lib/sentry.js` · referenced in `scripts/build-mcp-functions.mjs`

### EXPORT1256

`registerChunkReloadNoiseFilter(fn)` · `src/lib/sentry.js` · referenced in `src/lib/chunkReload.js`

### EXPORT1257

`sentryBeforeSend(event)` · `src/lib/sentry.js`

### EXPORT1258

`tagMount(mount)` · `src/lib/sentry.js` · referenced in `src/index.jsx`

### EXPORT1259

`isGsm7Char(ch)` · `src/lib/sms/segments.js`

### EXPORT1260

`smsSegmentInfo(text)` · `src/lib/sms/segments.js` · referenced in `src/components/modals/send-reminder/SmsComposer.jsx`

### EXPORT1261

`safeGet(area, key)` · `src/lib/storage.ts` · referenced in `eslint.config.js`

### EXPORT1262

`safeRemove(area, key)` · `src/lib/storage.ts` · referenced in `eslint.config.js`

### EXPORT1263

`safeSet(area, key, value)` · `src/lib/storage.ts` · referenced in `eslint.config.js`

### EXPORT1264

`getTurnstileErrorMessage(code)` · `src/lib/turnstile.ts` · referenced in `src/components/auth/CustomerLoginPage.jsx`

### EXPORT1265

`isCaptchaRejection(message)` · `src/lib/turnstile.ts` · referenced in `src/components/auth/LoginPage.jsx`

### EXPORT1266

`resolveTurnstileConfig(options)` · `src/lib/turnstile.ts`

### EXPORT1267

`isRequestText(text)` · `src/lib/whatsapp/unansweredRequest.ts`

### EXPORT1268

`unansweredRequestSince(c)` · `src/lib/whatsapp/unansweredRequest.ts` · referenced in `src/components/views/inbox/workspace/inboxListModel.ts`

### EXPORT1269

`documentTitleFor(mount, pathname, sectionTitle, auth)` · `src/routing/documentTitle.ts` · referenced in `src/hooks/useDocumentTitle.js`

### EXPORT1270

`normaliseTitlePath(pathname)` · `src/routing/documentTitle.ts` · referenced in `src/hooks/useDocumentTitle.js`

### EXPORT1271

`resolveLegacyRedirect(pathname)` · `src/routing/entrypoints.ts` · referenced in `src/index.jsx`

### EXPORT1272

`resolveMount(pathname)` · `src/routing/entrypoints.ts` · referenced in `src/index.jsx`

### EXPORT1273

`landsOnToday(pathname, search)` · `src/routing/todayLanding.ts` · referenced in `src/App.jsx`

### EXPORT1274

`appThreadId(appConversationId)` · `src/supabase/appInbox.ts`

### EXPORT1275

`applyUnifiedInbox(whatsappConversations, unifiedRows)` · `src/supabase/appInbox.ts` · referenced in `src/supabase/hooks/useAppInboxOverlay.ts`

### EXPORT1276

`channelMarkerLabel(channels)` · `src/supabase/appInbox.ts` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT1277

`isAppThreadId(id)` · `src/supabase/appInbox.ts` · referenced in `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

### EXPORT1278

`parseAppThreadId(id)` · `src/supabase/appInbox.ts` · referenced in `src/supabase/hooks/useAppInboxOverlay.ts`

### EXPORT1279

`plainAppSendError(message)` · `src/supabase/appInbox.ts`

### EXPORT1280

`replyChannelForMessages(messages)` · `src/supabase/appInbox.ts` · referenced in `src/supabase/hooks/useAppInboxOverlay.ts`

### EXPORT1281

`sendAppReplyWithClient(client, humanId, text)` · `src/supabase/appInbox.ts` · referenced in `src/supabase/hooks/useAppInboxOverlay.ts`

### EXPORT1282

`toInboxMessage(row)` · `src/supabase/appInbox.ts` · referenced in `src/supabase/hooks/useAppInboxOverlay.ts`

### EXPORT1283

`assertCreditAllocation(pence)` · `src/supabase/bookingVisitReceipt.ts`

### EXPORT1284

`decodeCustomerCreditRefundReceipt(raw)` · `src/supabase/bookingVisitReceipt.ts`

### EXPORT1285

`decodeCustomerVisitReceipt(raw)` · `src/supabase/bookingVisitReceipt.ts`

### EXPORT1286

`_resetBootPrefetchForTests()` · `src/supabase/bootPrefetch.js`

### EXPORT1287

`computeBootWeekRange()` · `src/supabase/bootPrefetch.js`

### EXPORT1288

`primeBootPrefetch()` · `src/supabase/bootPrefetch.js` · referenced in `src/supabase/hooks/useAuth.ts`

### EXPORT1289

`takeBootPrefetch(name, params)` · `src/supabase/bootPrefetch.js` · referenced in `src/supabase/hooks/useBookings.ts`

### EXPORT1290

`changeAppointmentCopy(options)` · `src/supabase/customerBookingRules.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1291

`parseChangeDeadlinePreview(payload)` · `src/supabase/customerBookingRules.ts`

### EXPORT1292

`parseCustomerBookingHorizonDays(payload)` · `src/supabase/customerBookingRules.ts`

### EXPORT1293

`parseCustomerPortalPolicy(payload)` · `src/supabase/customerBookingRules.ts`

### EXPORT1294

`resolveChangeDeadlinePreview(client, params, onRpcError)` · `src/supabase/customerBookingRules.ts` · referenced in `src/hooks/customerBooking/useChangeDeadlinePreview.ts`

### EXPORT1295

`resolveCustomerBookingHorizonDays(client, onRpcError)` · `src/supabase/customerBookingRules.ts`

### EXPORT1296

`resolveCustomerPortalPolicy(client, onRpcError)` · `src/supabase/customerBookingRules.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1297

`customerReadyFor(humanId)` · `src/supabase/customerClient.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1298

`customerReadError(error)` · `src/supabase/customerReadError.ts` · referenced in `src/hooks/customerBooking/useCustomerDogs.ts`

### EXPORT1299

`createCustomerSession()` · `src/supabase/customerSession.ts`

### EXPORT1300

`devConnectedProjectRef(options)` · `src/supabase/devConnection.ts` · referenced in `src/components/dev/DevConnectionBanner.jsx`

### EXPORT1301

`loadHolidays()` · `src/supabase/holidays.ts` · referenced in `src/components/views/settings/HolidaySettings.tsx`

### EXPORT1302

`saveHoliday(holiday)` · `src/supabase/holidays.ts` · referenced in `src/components/views/settings/HolidaySettings.tsx`

### EXPORT1303

`createCalendarFeedActions(client, feedType)` · `src/supabase/hooks/calendarFeedActions.ts` · referenced in `src/supabase/hooks/useCustomerCalendarFeed.ts`

### EXPORT1304

`buildDirectoryDogEntry(row, humansById)` · `src/supabase/hooks/dogs/helpers.ts` · referenced in `src/supabase/hooks/dogs/useDogsDirectory.ts`

### EXPORT1305

`useDogLookups(options)` · `src/supabase/hooks/dogs/useDogLookups.ts` · referenced in `src/supabase/hooks/useDogs.ts`

### EXPORT1306

`useDogMutations(options)` · `src/supabase/hooks/dogs/useDogMutations.ts` · referenced in `src/supabase/hooks/useDogs.ts`

### EXPORT1307

`useDogsDirectory(options)` · `src/supabase/hooks/dogs/useDogsDirectory.ts` · referenced in `src/supabase/hooks/useDogs.ts`

### EXPORT1308

`e2eFixtureCount(rawValue, forceOffline)` · `src/supabase/hooks/e2eFixtureCounts.ts` · referenced in `src/supabase/hooks/usePendingSignupsCount.ts`

### EXPORT1309

`groupRemindersByCustomer(bookings, sentMap)` · `src/supabase/hooks/groupRemindersByCustomer.ts` · referenced in `src/supabase/hooks/useTomorrowReminders.ts`

### EXPORT1310

`buildHumanMapEntry(row)` · `src/supabase/hooks/humans/helpers.ts` · referenced in `src/supabase/hooks/humans/useHumanLookups.ts`

### EXPORT1311

`fullNameFromRow(row)` · `src/supabase/hooks/humans/helpers.ts` · referenced in `src/supabase/hooks/humans/useTrustedContacts.ts`

### EXPORT1312

`humanEntryToRow(entry)` · `src/supabase/hooks/humans/helpers.ts` · referenced in `src/supabase/hooks/humans/useHumanMutations.ts`

### EXPORT1313

`isRawHumanCacheRow(entry)` · `src/supabase/hooks/humans/helpers.ts` · referenced in `src/supabase/hooks/humans/useHumanMutations.ts`

### EXPORT1314

`whatsappOptOutFromRow(row)` · `src/supabase/hooks/humans/helpers.ts` · referenced in `src/supabase/hooks/humans/useHumanMutations.ts`

### EXPORT1315

`isHumanPhoneTakenError(err)` · `src/supabase/hooks/humans/phoneTaken.ts` · referenced in `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

### EXPORT1316

`isPhoneUniqueViolation(err)` · `src/supabase/hooks/humans/phoneTaken.ts` · referenced in `src/supabase/hooks/humans/useHumanMutations.ts`

### EXPORT1317

`useHumanLifecycle(options)` · `src/supabase/hooks/humans/useHumanLifecycle.ts` · referenced in `src/supabase/hooks/useHumans.ts`

### EXPORT1318

`useHumanLookups(options)` · `src/supabase/hooks/humans/useHumanLookups.ts` · referenced in `src/supabase/hooks/useHumans.ts`

### EXPORT1319

`useHumanMutations(options)` · `src/supabase/hooks/humans/useHumanMutations.ts` · referenced in `src/supabase/hooks/useHumans.ts`

### EXPORT1320

`useHumansData(options)` · `src/supabase/hooks/humans/useHumansData.ts` · referenced in `src/supabase/hooks/useHumans.ts`

### EXPORT1321

`useHumansSearch()` · `src/supabase/hooks/humans/useHumansSearch.ts` · referenced in `src/supabase/hooks/useHumans.ts`

### EXPORT1322

`useSignupApprovalQueue(enabled)` · `src/supabase/hooks/humans/useSignupApprovalQueue.ts` · referenced in `src/components/views/humans/SignupApprovalQueue.tsx`

### EXPORT1323

`useSignupDecline(review, onDecline)` · `src/supabase/hooks/humans/useSignupDecline.ts` · referenced in `src/components/views/humans/SignupApprovalQueue.tsx`

### EXPORT1324

`useSignupReview(humanId, approve, enabled)` · `src/supabase/hooks/humans/useSignupReview.ts` · referenced in `src/components/views/humans/SignupApprovalQueue.tsx`

### EXPORT1325

`fetchTrustedContactsForHuman(humanId)` · `src/supabase/hooks/humans/useTrustedContacts.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT1326

`fetchTrustedOwnerIdsForHuman(humanId)` · `src/supabase/hooks/humans/useTrustedContacts.ts` · referenced in `src/components/modals/human-card/useTrustedOwnerLinks.js`

### EXPORT1327

`useTrustedContacts()` · `src/supabase/hooks/humans/useTrustedContacts.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT1328

`invokeWithSessionRetry(client, name, options)` · `src/supabase/hooks/inbox/helpers.ts` · referenced in `src/supabase/hooks/inbox/useDraftActions.ts`

### EXPORT1329

`parseSupabaseFunctionError(error, fallbackMessage)` · `src/supabase/hooks/inbox/helpers.ts` · referenced in `src/components/dashboard/TomorrowRemindersCard.jsx`

### EXPORT1330

`fetchConversationDetail(client, conversationId, signal)` · `src/supabase/hooks/inbox/inboxFetchers.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1331

`fetchConversationsList(client, options)` · `src/supabase/hooks/inbox/inboxFetchers.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1332

`filterAttachedActions(draft, bookingActions)` · `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1333

`getSelectedConversationForSend(conversations, selectedId)` · `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1334

`latestMessagesChronological(rows)` · `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/inbox/inboxFetchers.ts`

### EXPORT1335

`mergeFailedMessageFlags(conversations, failedMessages)` · `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/inbox/inboxFetchers.ts`

### EXPORT1336

`useAIModeControls(options)` · `src/supabase/hooks/inbox/useAIModeControls.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1337

`useBookingActionDecisions(options)` · `src/supabase/hooks/inbox/useBookingActionDecisions.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1338

`useConversationLifecycle(options)` · `src/supabase/hooks/inbox/useConversationLifecycle.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1339

`useConversationNotes(options)` · `src/supabase/hooks/inbox/useConversationNotes.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1340

`useDraftActions(options)` · `src/supabase/hooks/inbox/useDraftActions.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1341

`useOutboundSender(options)` · `src/supabase/hooks/inbox/useOutboundSender.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1342

`createSignedUrlHook(options)` · `src/supabase/hooks/signedStorageUrl.ts` · referenced in `src/supabase/hooks/useCustomerDogPhoto.ts`

### EXPORT1343

`saveInboxNotes(humanId, dogId, version, notes)` · `src/supabase/hooks/staffInboxNotes.ts` · referenced in `src/components/views/inbox/hooks/useCustomerContext.js`

### EXPORT1344

`shapeAgentFailures(rows)` · `src/supabase/hooks/useAgentFailures.ts`

### EXPORT1345

`useAgentFailures()` · `src/supabase/hooks/useAgentFailures.ts` · referenced in `src/components/dashboard/AgentFailuresCard.jsx`

### EXPORT1346

`staffReplyNote(options)` · `src/supabase/hooks/useAppInboxOverlay.ts`

### EXPORT1347

`useAppInboxOverlay(options)` · `src/supabase/hooks/useAppInboxOverlay.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT1348

`useAuth()` · `src/supabase/hooks/useAuth.ts` · referenced in `src/App.jsx`

### EXPORT1349

`useAwaitingReply()` · `src/supabase/hooks/useAwaitingReply.ts` · referenced in `src/components/layout/MobileNavStrip.jsx`

### EXPORT1350

`useBookingConfirmation(bookingIds, humanIds, enabled)` · `src/supabase/hooks/useBookingConfirmation.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT1351

`useConfirmationContact(humanId, sampleContact)` · `src/supabase/hooks/useBookingConfirmation.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT1352

`useBookingEvents(options)` · `src/supabase/hooks/useBookingEvents.ts` · referenced in `src/components/dashboard/BookingHistoryCard.jsx`

### EXPORT1353

`useBookingPaymentHistory(bookingId, options)` · `src/supabase/hooks/useBookingPaymentHistory.ts` · referenced in `src/components/modals/booking-detail/PaymentHistoryPanel.jsx`

### EXPORT1354

`useBookingPolicyRuntime()` · `src/supabase/hooks/useBookingPolicyRuntime.ts` · referenced in `src/supabase/hooks/useSalonConfig.ts`

### EXPORT1355

`columnsToWrite(columns, currentRow, changedFields, dateMoved)` · `src/supabase/hooks/useBookings.ts`

### EXPORT1356

`groupBookingsByDate(rows, dogsById, humansById)` · `src/supabase/hooks/useBookings.ts` · referenced in `src/supabase/hooks/useInboxDiaryData.ts`

### EXPORT1357

`useBookings(weekStart, dogsById, humansById, options)` · `src/supabase/hooks/useBookings.ts` · referenced in `src/hooks/useStaffAppData.ts`

### EXPORT1358

`useCustomerAddedContacts(ownerHumanId)` · `src/supabase/hooks/useCustomerAddedContacts.ts` · referenced in `src/components/modals/shared/TrustedHumansPanel.jsx`

### EXPORT1359

`useCustomerAuth()` · `src/supabase/hooks/useCustomerAuth.ts` · referenced in `src/CustomerApp.jsx`

### EXPORT1360

`blockedSeatChunks(startDate, endDate)` · `src/supabase/hooks/useCustomerAvailability.ts`

### EXPORT1361

`loadBookingRules(humanId)` · `src/supabase/hooks/useCustomerAvailability.ts` · referenced in `src/supabase/hooks/useNextAvailableSlot.ts`

### EXPORT1362

`loadDayAvailability(date, humanId)` · `src/supabase/hooks/useCustomerAvailability.ts` · referenced in `src/components/customer/booking/SlotSelection.tsx`

### EXPORT1363

`loadImmediateSlots()` · `src/supabase/hooks/useCustomerAvailability.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1364

`loadPageAvailability(rangeStart, rangeEnd)` · `src/supabase/hooks/useCustomerAvailability.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1365

`useCustomerAvailability()` · `src/supabase/hooks/useCustomerAvailability.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1366

`useCustomerBookingActions()` · `src/supabase/hooks/useCustomerBookingActions.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT1367

`loadConfirmAvailability(date)` · `src/supabase/hooks/useCustomerBookingWizard.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1368

`useCustomerBookingWizard()` · `src/supabase/hooks/useCustomerBookingWizard.ts` · referenced in `src/components/customer/booking/BookingRecovery.tsx`

### EXPORT1369

`useCustomerCalendarFeed()` · `src/supabase/hooks/useCustomerCalendarFeed.ts` · referenced in `src/components/customer/AddToCalendarButton.tsx`

### EXPORT1370

`useCustomerDashboardData(humanRecord)` · `src/supabase/hooks/useCustomerDashboardData.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT1371

`useCustomerDogActions()` · `src/supabase/hooks/useCustomerDogActions.ts` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT1372

`useCustomerDogPhoto()` · `src/supabase/hooks/useCustomerDogPhoto.ts` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT1373

`useDogPhotoUrl(path)` · `src/supabase/hooks/useCustomerDogPhoto.ts` · referenced in `src/components/customer/DogsSection.jsx`

### EXPORT1374

`useCustomerEmergencyRebooking(token, options)` · `src/supabase/hooks/useCustomerEmergencyRebooking.ts` · referenced in `src/components/customer/rebook/EmergencyRebookPage.jsx`

### EXPORT1375

`completeProfile(input)` · `src/supabase/hooks/useCustomerOnboardingActions.ts` · referenced in `src/components/customer/onboarding/ProfileGate.jsx`

### EXPORT1376

`lookupAddress(text)` · `src/supabase/hooks/useCustomerOnboardingActions.ts` · referenced in `src/components/customer/onboarding/AddressPicker.jsx`

### EXPORT1377

`lookupPostcode(postcode)` · `src/supabase/hooks/useCustomerOnboardingActions.ts`

### EXPORT1378

`setPassword(password)` · `src/supabase/hooks/useCustomerOnboardingActions.ts` · referenced in `src/components/auth/CustomerLoginPage.jsx`

### EXPORT1379

`submitSignup(input)` · `src/supabase/hooks/useCustomerOnboardingActions.ts` · referenced in `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

### EXPORT1380

`useCustomerOnboardingActions()` · `src/supabase/hooks/useCustomerOnboardingActions.ts` · referenced in `src/components/customer/onboarding/AddressPicker.jsx`

### EXPORT1381

`useCustomerProfileGate(humanRecord)` · `src/supabase/hooks/useCustomerProfileGate.ts` · referenced in `src/CustomerApp.jsx`

### EXPORT1382

`useCustomerSignupGate(humanRecord)` · `src/supabase/hooks/useCustomerSignupGate.ts` · referenced in `src/CustomerApp.jsx`

### EXPORT1383

`useCustomerWaitlist(humanId, enabled)` · `src/supabase/hooks/useCustomerWaitlist.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1384

`useDaySettings(weekStart)` · `src/supabase/hooks/useDaySettings.ts` · referenced in `src/components/views/reports/WeeklyCashUp.jsx`

### EXPORT1385

`applyDismissals(failures, dismissals)` · `src/supabase/hooks/useDeliveryFailures.ts`

### EXPORT1386

`applyMetaVerdicts(rows, failedByMetaId)` · `src/supabase/hooks/useDeliveryFailures.ts`

### EXPORT1387

`baseTrigger(triggerType)` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

### EXPORT1388

`deliveryIsUncertain(error)` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

### EXPORT1389

`isUnknownOutcomeLogMessage(message)` · `src/supabase/hooks/useDeliveryFailures.ts` · defined in `supabase/functions/_shared/sendOutcome.ts` · referenced in `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

### EXPORT1390

`liveFailuresByBooking(rowsNewestFirst)` · `src/supabase/hooks/useDeliveryFailures.ts`

### EXPORT1391

`metaVerdictReason(rawError)` · `src/supabase/hooks/useDeliveryFailures.ts`

### EXPORT1392

`triggerLabel(triggerType)` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/dashboard/DeliveryFailuresCard.jsx`

### EXPORT1393

`uncertainCancellation(failure)` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

### EXPORT1394

`unreachableHumanIds(whatsappRowsNewestFirst, threshold)` · `src/supabase/hooks/useDeliveryFailures.ts`

### EXPORT1395

`useBookingDeliveryFailure(bookingId)` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT1396

`useDeliveryFailures()` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/booking/BookingCardNew.jsx`

### EXPORT1397

`useLiveFailuresByBooking()` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1398

`useUnreachableHumans()` · `src/supabase/hooks/useDeliveryFailures.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1399

`useCustomerDepositSettings(enabled)` · `src/supabase/hooks/useDepositSettings.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT1400

`useDepositSettings(enabled)` · `src/supabase/hooks/useDepositSettings.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT1401

`useDogs(humansById, options)` · `src/supabase/hooks/useDogs.ts` · referenced in `src/hooks/useBookingActions.ts`

### EXPORT1402

`useEmergencyRebooking(params)` · `src/supabase/hooks/useEmergencyRebooking.ts` · referenced in `src/components/emergency/EmergencyRebookingModal.jsx`

### EXPORT1403

`useGroupBookings(groupId)` · `src/supabase/hooks/useGroupBookings.ts` · referenced in `src/components/modals/RecurringBookingModal.jsx`

### EXPORT1404

`holidayCopy(notice)` · `src/supabase/hooks/useHolidayNotices.ts` · defined in `src/engine/holidayNotice.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1405

`isHolidayDate(notices, dateStr)` · `src/supabase/hooks/useHolidayNotices.ts` · defined in `src/engine/holidayNotice.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1406

`londonDate(now)` · `src/supabase/hooks/useHolidayNotices.ts` · defined in `src/engine/holidayNotice.ts` · referenced in `ios/SmarterDog/BookingFlowModel.swift`

### EXPORT1407

`useHolidayNotices()` · `src/supabase/hooks/useHolidayNotices.ts` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT1408

`useHumans(options)` · `src/supabase/hooks/useHumans.ts` · referenced in `src/hooks/useBookingActions.ts`

### EXPORT1409

`inboundMediaFailure(reason, status)` · `src/supabase/hooks/useInboundMediaLoader.ts`

### EXPORT1410

`useInboundMediaLoader(messageId)` · `src/supabase/hooks/useInboundMediaLoader.ts` · referenced in `src/components/views/inbox/thread/InboundMediaLoader.jsx`

### EXPORT1411

`useInboxDiaryData(centerDateStr)` · `src/supabase/hooks/useInboxDiaryData.ts` · referenced in `src/components/modals/NewBookingModal.jsx`

### EXPORT1412

`useInboxWaitingTimes(conversations)` · `src/supabase/hooks/useInboxWaitingTimes.ts` · referenced in `src/components/views/inbox/workspace/ConversationPane.jsx`

### EXPORT1413

`groupByDate(rows)` · `src/supabase/hooks/useMonthBookings.ts`

### EXPORT1414

`useMonthBookings(year, month)` · `src/supabase/hooks/useMonthBookings.ts` · referenced in `src/components/dashboard/MiniCalendarCard.jsx`

### EXPORT1415

`useMonthDaySettings(year, month)` · `src/supabase/hooks/useMonthDaySettings.ts` · referenced in `src/components/dashboard/MiniCalendarCard.jsx`

### EXPORT1416

`nextSlotWindow(today, days)` · `src/supabase/hooks/useNextAvailableSlot.ts`

### EXPORT1417

`useNextAvailableSlot(dog, humanId, enabled)` · `src/supabase/hooks/useNextAvailableSlot.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT1418

`useOnlineMove(bookingDate, slot)` · `src/supabase/hooks/useOnlineMove.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT1419

`useOwnerBookingEvents(options)` · `src/supabase/hooks/useOwnerBookingEvents.ts` · referenced in `src/components/modals/human-card/HumanEventTimeline.jsx`

### EXPORT1420

`usePendingSignupsCount()` · `src/supabase/hooks/usePendingSignupsCount.ts` · referenced in `src/components/layout/MobileNavStrip.jsx`

### EXPORT1421

`useSalonConfig(options)` · `src/supabase/hooks/useSalonConfig.ts` · referenced in `src/hooks/useStaffAppData.ts`

### EXPORT1422

`useSignedMediaUrl(path)` · `src/supabase/hooks/useSignedMediaUrl.ts` · referenced in `src/components/views/inbox/thread/InboundMediaAudio.jsx`

### EXPORT1423

`invokeSquareTerminal(body)` · `src/supabase/hooks/useSquareTerminal.ts`

### EXPORT1424

`useSquareTerminal(options)` · `src/supabase/hooks/useSquareTerminal.ts` · referenced in `src/components/views/TodayView.jsx`

### EXPORT1425

`useStaffAuthActions()` · `src/supabase/hooks/useStaffAuthActions.ts` · referenced in `src/components/auth/LoginPage.jsx`

### EXPORT1426

`loadDayOccupancy(date)` · `src/supabase/hooks/useStaffAvailability.ts` · referenced in `src/components/modals/RescheduleModal.jsx`

### EXPORT1427

`useStaffAvailability()` · `src/supabase/hooks/useStaffAvailability.ts` · referenced in `src/components/modals/RescheduleModal.jsx`

### EXPORT1428

`useStaffCalendarFeed()` · `src/supabase/hooks/useStaffCalendarFeed.ts` · referenced in `src/components/views/settings/CalendarSettings.jsx`

### EXPORT1429

`useStaffContacts()` · `src/supabase/hooks/useStaffContacts.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1430

`approveCare(input)` · `src/supabase/hooks/useStaffDogCare.ts` · referenced in `src/components/views/inbox/thread/CareReview.jsx`

### EXPORT1431

`careFor(rows, dogId, bookingId)` · `src/supabase/hooks/useStaffDogCare.ts` · referenced in `src/components/StaffCare.jsx`

### EXPORT1432

`removeCare(id)` · `src/supabase/hooks/useStaffDogCare.ts` · referenced in `src/components/StaffCare.jsx`

### EXPORT1433

`useStaffDogCare(ids)` · `src/supabase/hooks/useStaffDogCare.ts` · referenced in `src/components/StaffCare.jsx`

### EXPORT1434

`useStaffDogPhotoUrl(path)` · `src/supabase/hooks/useStaffDogPhoto.ts` · referenced in `src/components/shared/StaffDogPhoto.jsx`

### EXPORT1435

`useStaffDogPhotoUpload()` · `src/supabase/hooks/useStaffDogPhotoUpload.ts` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT1436

`loadCustomerContext(humanId, options)` · `src/supabase/hooks/useStaffInboxReads.ts` · referenced in `src/components/views/inbox/hooks/useCustomerContext.js`

### EXPORT1437

`useStaffInboxReads()` · `src/supabase/hooks/useStaffInboxReads.ts` · referenced in `src/components/views/inbox/hooks/useCustomerContext.js`

### EXPORT1438

`broadcastMessage(input)` · `src/supabase/hooks/useStaffMessaging.ts` · referenced in `src/components/modals/day-closure/BroadcastMessageModal.jsx`

### EXPORT1439

`resendBookingNotification(bookingId, triggerType, eventId)` · `src/supabase/hooks/useStaffMessaging.ts` · referenced in `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

### EXPORT1440

`sendBookingReminder(anchorBookingId)` · `src/supabase/hooks/useStaffMessaging.ts` · referenced in `src/components/dashboard/TomorrowRemindersCard.jsx`

### EXPORT1441

`sendReminder(anchorBookingId, channelPayload)` · `src/supabase/hooks/useStaffMessaging.ts` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT1442

`sendSmsTemplate(input)` · `src/supabase/hooks/useStaffMessaging.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1443

`sendWhatsAppTemplate(input)` · `src/supabase/hooks/useStaffMessaging.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1444

`useStaffMessaging()` · `src/supabase/hooks/useStaffMessaging.ts` · referenced in `src/components/dashboard/TomorrowRemindersCard.jsx`

### EXPORT1445

`useStaffName(userId)` · `src/supabase/hooks/useStaffName.ts` · referenced in `src/components/modals/booking-detail/BookingMetaFooters.jsx`

### EXPORT1446

`isTeamBackendAvailable()` · `src/supabase/hooks/useStaffTeam.ts` · referenced in `src/components/views/settings/TeamSettings.jsx`

### EXPORT1447

`useStaffTeam(enabled)` · `src/supabase/hooks/useStaffTeam.ts` · referenced in `src/components/views/settings/TeamSettings.jsx`

### EXPORT1448

`loadWeekSnapshot(startStr, endStr, signal)` · `src/supabase/hooks/useStaffWeekSnapshot.ts` · referenced in `src/components/views/reports/useWeeklyCashUp.js`

### EXPORT1449

`useStaffWeekSnapshot()` · `src/supabase/hooks/useStaffWeekSnapshot.ts` · referenced in `src/components/views/reports/useWeeklyCashUp.js`

### EXPORT1450

`useTodos()` · `src/supabase/hooks/useTodos.ts` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT1451

`buildReminderSentMap(logs)` · `src/supabase/hooks/useTomorrowReminders.ts`

### EXPORT1452

`selectTomorrowReminderBookings(client, targetDate)` · `src/supabase/hooks/useTomorrowReminders.ts`

### EXPORT1453

`useTomorrowReminders()` · `src/supabase/hooks/useTomorrowReminders.ts` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT1454

`useWaitlist(targetDateObj)` · `src/supabase/hooks/useWaitlist.ts` · referenced in `src/components/layout/WeekCalendarView.jsx`

### EXPORT1455

`refreshWaitlistUpcoming()` · `src/supabase/hooks/useWaitlistUpcoming.ts` · referenced in `src/components/modals/FreedSpaceWaitlistPrompt.jsx`

### EXPORT1456

`useWaitlistCountsByDate()` · `src/supabase/hooks/useWaitlistUpcoming.ts` · referenced in `src/components/dashboard/MiniCalendarCard.jsx`

### EXPORT1457

`useWaitlistUpcoming()` · `src/supabase/hooks/useWaitlistUpcoming.ts` · referenced in `src/components/dashboard/MiniCalendarCard.jsx`

### EXPORT1458

`waitlistCountsByDate(entries)` · `src/supabase/hooks/useWaitlistUpcoming.ts` · referenced in `src/components/views/today/WaitlistStrip.jsx`

### EXPORT1459

`useWhatsAppFlowSessions(phoneE164, refreshKey)` · `src/supabase/hooks/useWhatsAppFlowSessions.ts` · referenced in `src/components/views/inbox/workspace/ThreadPane.jsx`

### EXPORT1460

`filterAttachedActions(draft, bookingActions)` · `src/supabase/hooks/useWhatsAppInbox.ts` · defined in `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/inbox/inboxListHelpers.ts`

### EXPORT1461

`getSelectedConversationForSend(conversations, selectedId)` · `src/supabase/hooks/useWhatsAppInbox.ts` · defined in `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/inbox/inboxListHelpers.ts`

### EXPORT1462

`latestMessagesChronological(rows)` · `src/supabase/hooks/useWhatsAppInbox.ts` · defined in `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/inbox/inboxFetchers.ts`

### EXPORT1463

`mergeFailedMessageFlags(conversations, failedMessages)` · `src/supabase/hooks/useWhatsAppInbox.ts` · defined in `src/supabase/hooks/inbox/inboxListHelpers.ts` · referenced in `src/supabase/hooks/inbox/inboxFetchers.ts`

### EXPORT1464

`useWhatsAppInbox(options)` · `src/supabase/hooks/useWhatsAppInbox.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT1465

`useWhatsAppSummary()` · `src/supabase/hooks/useWhatsAppSummary.ts` · referenced in `src/components/dashboard/RightWorkflowSidebar.jsx`

### EXPORT1466

`useWhatsappNumberReenable(options)` · `src/supabase/hooks/useWhatsappNumberReenable.ts` · referenced in `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

### EXPORT1467

`fetchAllPostgrestPages(buildQuery, opts)` · `src/supabase/pagination.ts` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1468

`fetchBookingsWeek(client, startStr, endStr, signal)` · `src/supabase/queries/bootQueries.js` · referenced in `src/supabase/bootPrefetch.js`

### EXPORT1469

`fetchDaySettingsWeek(client, startStr, endStr, signal)` · `src/supabase/queries/bootQueries.js` · referenced in `src/hooks/useReportsData.ts`

### EXPORT1470

`fetchSalonConfigRow(client, signal)` · `src/supabase/queries/bootQueries.js` · referenced in `src/supabase/bootPrefetch.js`

### EXPORT1471

`uniqueChannelName(base)` · `src/supabase/realtimeChannels.ts` · referenced in `src/supabase/hooks/dogs/useDogsDirectory.ts`

### EXPORT1472

`isAppHidden()` · `src/supabase/refreshOnResume.js` · referenced in `src/supabase/hooks/useBookingPolicyRuntime.ts`

### EXPORT1473

`registerResume(callback)` · `src/supabase/refreshOnResume.js` · referenced in `src/components/views/inbox/hooks/useCustomerContext.js`

### EXPORT1474

`isAccountBackendAvailable()` · `src/supabase/repositories/accountRepo.ts` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT1475

`updateAccountEmail(email)` · `src/supabase/repositories/accountRepo.ts` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT1476

`updateStaffProfile(profileId, fields)` · `src/supabase/repositories/accountRepo.ts` · referenced in `src/components/views/settings/AccountSettings.jsx`

### EXPORT1477

`getAiWhatsAppSetting()` · `src/supabase/repositories/aiMessagingRepo.ts` · referenced in `src/components/views/settings/AiWhatsAppSettings.jsx`

### EXPORT1478

`isAiMessagingBackendAvailable()` · `src/supabase/repositories/aiMessagingRepo.ts` · referenced in `src/components/views/settings/AiWhatsAppSettings.jsx`

### EXPORT1479

`setAiWhatsAppEnabled(enabled)` · `src/supabase/repositories/aiMessagingRepo.ts` · referenced in `src/components/views/settings/AiWhatsAppSettings.jsx`

### EXPORT1480

`fetchConfirmationContact(client, humanId)` · `src/supabase/repositories/bookingConfirmationRepo.ts` · referenced in `src/supabase/hooks/useBookingConfirmation.ts`

### EXPORT1481

`fetchConfirmationSnapshot(client, bookingIds)` · `src/supabase/repositories/bookingConfirmationRepo.ts` · referenced in `src/supabase/hooks/useBookingConfirmation.ts`

### EXPORT1482

`isCustomerBookingVisit(value)` · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` · referenced in `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1483

`isNonEmptyString(value)` · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` · referenced in `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1484

`isRecord(value)` · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` · referenced in `src/supabase/bookingVisitReceipt.ts`

### EXPORT1485

`isStaffBookingPolicyAttention(value)` · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` · referenced in `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1486

`isStaffBookingVisit(value)` · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` · referenced in `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1487

`isUuid(value)` · `src/supabase/repositories/bookingPolicyProjectionGuards.ts` · referenced in `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1488

`getStaffBookingVisit(client, visitId)` · `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1489

`listCustomerBookingVisits(client, includeHistory)` · `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1490

`listStaffBookingPolicyAttention(client)` · `src/supabase/repositories/bookingPolicyRepo.ts`

### EXPORT1491

`cancelCustomerBooking(client, input)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerBookingActions.ts`

### EXPORT1492

`createMany(client, inputs)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1493

`getDepositSettings(client)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/components/customer/booking/SavedBookingReceipt.tsx`

### EXPORT1494

`hasCustomerBookingsBefore(client, options)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1495

`joinWaitlist(client, options)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/components/customer/booking/BookingWizard.tsx`

### EXPORT1496

`listBlockedSeats(client, startDate, endDate)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerAvailability.ts`

### EXPORT1497

`listCustomerBookings(client, options)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1498

`listDepositStamps(client, bookingIds)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/components/customer/booking/SavedBookingReceipt.tsx`

### EXPORT1499

`listImmediateSlots(client)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerAvailability.ts`

### EXPORT1500

`listOlderCustomerBookings(client, options)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1501

`listOnDateForCapacity(client, dateStr)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerAvailability.ts`

### EXPORT1502

`listOwnerBookingsOnDate(client, date, ownerId)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1503

`listRangeForCapacity(client, startDate, endDate)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerAvailability.ts`

### EXPORT1504

`listRecentPastForOwner(client, options, signal)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useStaffInboxReads.ts`

### EXPORT1505

`listRecoveryDay(client, humanId, date)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1506

`listSeatsOnDate(client, date)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/components/views/inbox/hooks/useSlotCapacityPreview.js`

### EXPORT1507

`listServicesForBookings(client, bookingIds)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT1508

`listUpcomingForOwner(client, options, signal)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useStaffInboxReads.ts`

### EXPORT1509

`requestCustomerOverrideReschedule(client, input)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1510

`rescheduleCustomerBooking(client, input)` · `src/supabase/repositories/bookingsRepo.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1511

`getCancellationHistory(humanId, client)` · `src/supabase/repositories/cancellationHistoryRepo.ts` · referenced in `src/components/modals/human-card/CancellationHistoryPanel.tsx`

### EXPORT1512

`waiveCancellation(incidentId, reason, client)` · `src/supabase/repositories/cancellationHistoryRepo.ts` · referenced in `src/components/modals/human-card/CancellationHistoryPanel.tsx`

### EXPORT1513

`createForHuman(client, options)` · `src/supabase/repositories/dogsRepo.ts` · referenced in `src/supabase/hooks/useCustomerDogActions.ts`

### EXPORT1514

`getDogPhotoPath(client, dogId)` · `src/supabase/repositories/dogsRepo.ts` · referenced in `src/supabase/hooks/useCustomerDogPhoto.ts`

### EXPORT1515

`listCashUpDogs(client, signal)` · `src/supabase/repositories/dogsRepo.ts` · referenced in `src/supabase/hooks/useStaffWeekSnapshot.ts`

### EXPORT1516

`listCustomerContextDogs(client, humanId, signal)` · `src/supabase/repositories/dogsRepo.ts` · referenced in `src/supabase/hooks/useStaffInboxReads.ts`

### EXPORT1517

`listForHuman(client, options)` · `src/supabase/repositories/dogsRepo.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1518

`requestSizeCheck(client, dogId)` · `src/supabase/repositories/dogsRepo.ts` · referenced in `src/supabase/hooks/useCustomerDogActions.ts`

### EXPORT1519

`updateForCustomer(client, options)` · `src/supabase/repositories/dogsRepo.ts` · referenced in `src/supabase/hooks/useCustomerDogActions.ts`

### EXPORT1520

`activateEmergencyClosure(input)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1521

`dispatchEmergencyNotifications(closureId)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1522

`getEmergencyClosureDashboard(params)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1523

`listEmergencyClosures(limit)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1524

`previewEmergencyClosure(closureDate, replacementDates)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1525

`staffApproveEmergencyNotifications(closureId, visitIds)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1526

`staffEmergencyRebookVisit(params)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1527

`staffMarkEmergencyVisitManualAssistance(affectedVisitId, note)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1528

`staffResolveEmergencyVisit(params)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1529

`staffRetryOrReconcileEmergencyNotification(notificationId, action, input)` · `src/supabase/repositories/emergencyRebookingRepo.ts` · referenced in `src/supabase/hooks/useEmergencyRebooking.ts`

### EXPORT1530

`findHumanByPhone(client, phone)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT1531

`getBookingRules(client, humanId)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/hooks/customerBooking/useDepositRequirement.ts`

### EXPORT1532

`getContactCard(client, humanId)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1533

`getCustomerContextProfile(client, humanId, signal)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/supabase/hooks/useStaffInboxReads.ts`

### EXPORT1534

`getHumanById(client, id)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

### EXPORT1535

`getReminderContact(client, humanId)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT1536

`listCashUpHumans(client, signal)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/supabase/hooks/useStaffWeekSnapshot.ts`

### EXPORT1537

`listContactCards(client, humanIds)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1538

`listTrustedContactLinks(client, humanId)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

### EXPORT1539

`listTrustedContactsWithNames(client, humanId, signal)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/supabase/hooks/useStaffInboxReads.ts`

### EXPORT1540

`mergeHumanSearchHits(lists)` · `src/supabase/repositories/humansRepo.ts`

### EXPORT1541

`searchHumansAndDogs(client, query)` · `src/supabase/repositories/humansRepo.ts` · referenced in `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

### EXPORT1542

`fetchInboxWorkingSchedule(client, from, to)` · `src/supabase/repositories/inboxWorkingSchedule.ts` · referenced in `src/supabase/hooks/useInboxWaitingTimes.ts`

### EXPORT1543

`getNoShowHistory(humanId, client)` · `src/supabase/repositories/noShowHistoryRepo.ts` · referenced in `src/components/modals/human-card/NoShowHistoryPanel.tsx`

### EXPORT1544

`getSignupReview(client, humanId)` · `src/supabase/repositories/signupApprovalRepo.ts` · referenced in `src/supabase/hooks/humans/useSignupDecline.ts`

### EXPORT1545

`isSignupDeclined(client, humanId)` · `src/supabase/repositories/signupApprovalRepo.ts` · referenced in `src/supabase/hooks/humans/useSignupDecline.ts`

### EXPORT1546

`listPendingSignups(client, page)` · `src/supabase/repositories/signupApprovalRepo.ts` · referenced in `src/supabase/hooks/humans/useSignupApprovalQueue.ts`

### EXPORT1547

`restoreDeclinedSignup(client, humanId)` · `src/supabase/repositories/signupApprovalRepo.ts` · referenced in `src/supabase/hooks/humans/useSignupDecline.ts`

### EXPORT1548

`saveSignupDogSize(client, humanId, dog, size)` · `src/supabase/repositories/signupApprovalRepo.ts` · referenced in `src/supabase/hooks/humans/useSignupReview.ts`

### EXPORT1549

`deleteCare(id)` · `src/supabase/repositories/staffDogCareRepo.ts` · referenced in `src/supabase/hooks/useStaffDogCare.ts`

### EXPORT1550

`insertCare(input)` · `src/supabase/repositories/staffDogCareRepo.ts` · referenced in `src/supabase/hooks/useStaffDogCare.ts`

### EXPORT1551

`readCare(dogIds)` · `src/supabase/repositories/staffDogCareRepo.ts` · referenced in `src/supabase/hooks/useStaffDogCare.ts`

### EXPORT1552

`dbRowToPrefs(row)` · `src/supabase/repositories/staffPushRepo.ts`

### EXPORT1553

`deleteSubscriptionByEndpoint(client, endpoint)` · `src/supabase/repositories/staffPushRepo.ts` · referenced in `src/hooks/useStaffPush.ts`

### EXPORT1554

`getPrefs(client, userId)` · `src/supabase/repositories/staffPushRepo.ts` · referenced in `src/hooks/useStaffPush.ts`

### EXPORT1555

`prefsToDbRow(userId, prefs)` · `src/supabase/repositories/staffPushRepo.ts`

### EXPORT1556

`saveSubscription(client, sub)` · `src/supabase/repositories/staffPushRepo.ts` · referenced in `src/hooks/useStaffPush.ts`

### EXPORT1557

`upsertPrefs(client, userId, prefs)` · `src/supabase/repositories/staffPushRepo.ts` · referenced in `src/hooks/useStaffPush.ts`

### EXPORT1558

`bookingDate(term)` · `src/supabase/repositories/staffSearchRepo.ts` · referenced in `ios/SmarterDog/RescheduleFlow.swift`

### EXPORT1559

`canSearchDirectory()` · `src/supabase/repositories/staffSearchRepo.ts` · referenced in `src/hooks/useWaitlistCandidates.ts`

### EXPORT1560

`matchesSearch(term, text, phone)` · `src/supabase/repositories/staffSearchRepo.ts` · referenced in `src/hooks/useStaffSearch.ts`

### EXPORT1561

`readStaffSearch(term, recentIds, signal)` · `src/supabase/repositories/staffSearchRepo.ts` · referenced in `src/hooks/useStaffSearch.ts`

### EXPORT1562

`readWaitlistCandidates(term, signal)` · `src/supabase/repositories/staffSearchRepo.ts` · referenced in `src/hooks/useWaitlistCandidates.ts`

### EXPORT1563

`listStaffTeam(client)` · `src/supabase/repositories/staffTeamRepo.ts` · referenced in `src/supabase/hooks/useStaffTeam.ts`

### EXPORT1564

`toStaffMember(row)` · `src/supabase/repositories/staffTeamRepo.ts`

### EXPORT1565

`listCustomerAddedContacts(client, ownerHumanId, signal)` · `src/supabase/repositories/trustedContactsRepo.ts` · referenced in `src/supabase/hooks/useCustomerAddedContacts.ts`

### EXPORT1566

`removeCustomerAddedContact(client, id)` · `src/supabase/repositories/trustedContactsRepo.ts` · referenced in `src/supabase/hooks/useCustomerAddedContacts.ts`

### EXPORT1567

`getNumberOptOutScope(client, phone)` · `src/supabase/repositories/whatsappOptOutRepo.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1568

`getSignedInUserId(client)` · `src/supabase/repositories/whatsappOptOutRepo.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1569

`getWhatsappOptOutNow(client, humanIds)` · `src/supabase/repositories/whatsappOptOutRepo.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1570

`listNumberReenables(client, phoneKey, sinceIso, humanIds)` · `src/supabase/repositories/whatsappOptOutRepo.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1571

`reenableNumber(client, scope, permissionNote)` · `src/supabase/repositories/whatsappOptOutRepo.ts` · referenced in `src/supabase/hooks/useWhatsappNumberReenable.ts`

### EXPORT1572

`escapeLike(value)` · `src/supabase/repositories/whatsappRepo.ts`

### EXPORT1573

`searchMessageConversationIds(client, query, limit)` · `src/supabase/repositories/whatsappRepo.ts` · referenced in `src/components/views/inbox/hooks/useInboxMessageSearch.js`

### EXPORT1574

`applyWhatsappBookingAction(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/inbox/useBookingActionDecisions.ts`

### EXPORT1575

`approveBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1576

`approveCustomerSignup(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/humans/useHumanLifecycle.ts`

### EXPORT1577

`cancelCustomerBooking(client, input)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerBookingActions.ts`

### EXPORT1578

`cancelCustomerBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1579

`cancelCustomerCreditRefund(client, params)` · `src/supabase/rpc.ts`

### EXPORT1580

`cancelStaffBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1581

`closeDayWithRearrangementTasks(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useDaySettings.ts`

### EXPORT1582

`completeClosureRearrangementTask(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useTodos.ts`

### EXPORT1583

`completeCustomerProfile(client, input)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerOnboardingActions.ts`

### EXPORT1584

`createCustomerBookingGroup(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/bookingsRepo.ts`

### EXPORT1585

`createCustomerDog(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/dogsRepo.ts`

### EXPORT1586

`createPendingCustomer(client)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerAuth.ts`

### EXPORT1587

`createStaffBookingFromConversation(client, params)` · `src/supabase/rpc.ts`

### EXPORT1588

`createStaffBookingGroup(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useBookings.ts`

### EXPORT1589

`createStaffBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1590

`decideBookingChangeRequest(client, params)` · `src/supabase/rpc.ts`

### EXPORT1591

`decideCustomerOverrideRescheduleRequest(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useTodos.ts`

### EXPORT1592

`declineBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1593

`getBlockedSeats(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/bookingsRepo.ts`

### EXPORT1594

`getBookingPolicyRuntimeStatus(client)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useBookingPolicyRuntime.ts`

### EXPORT1595

`getBookingRules(client)` · `src/supabase/rpc.ts` · referenced in `src/hooks/customerBooking/useDepositRequirement.ts`

### EXPORT1596

`getBookingVisitBackfillReview(client)` · `src/supabase/rpc.ts`

### EXPORT1597

`getCustomerBookingRules(client)` · `src/supabase/rpc.ts` · referenced in `src/supabase/customerBookingRules.ts`

### EXPORT1598

`getCustomerBookingVisitCapabilities(client, params)` · `src/supabase/rpc.ts`

### EXPORT1599

`getCustomerChangeDeadlinePreview(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/customerBookingRules.ts`

### EXPORT1600

`getCustomerCreditBalance(client)` · `src/supabase/rpc.ts`

### EXPORT1601

`getDogGroomingIntervals(client)` · `src/supabase/rpc.ts` · referenced in `src/hooks/useRetentionData.ts`

### EXPORT1602

`getImmediateSlots(client)` · `src/supabase/rpc.ts` · referenced in `src/supabase/client.type-contract.ts`

### EXPORT1603

`getOccupancyRange(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/bookingsRepo.ts`

### EXPORT1604

`getOpenDays(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerAvailability.ts`

### EXPORT1605

`getOrCreateCalendarFeedToken(client, feedType)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/calendarFeedActions.ts`

### EXPORT1606

`getSlotOccupancy(client, dateStr)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/bookingsRepo.ts`

### EXPORT1607

`getStaffCustomerCreditBalance(client, params)` · `src/supabase/rpc.ts`

### EXPORT1608

`getWhatsappNumberOptOutScope(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/whatsappOptOutRepo.ts`

### EXPORT1609

`linkCustomerToHuman(client)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerAuth.ts`

### EXPORT1610

`linkPendingSignup(client, params)` · `src/supabase/rpc.ts` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT1611

`listCustomerTrustedContacts(client)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1612

`listCustomerTrustedHumans(client)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1613

`listStaffUnifiedInbox(client)` · `src/supabase/rpc.ts`

### EXPORT1614

`listStaffUnifiedThread(client, params)` · `src/supabase/rpc.ts`

### EXPORT1615

`logBookingDenial(client, input)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1616

`logFunnelEvent(client, input)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1617

`markAppMessagesRead(client, conversationId)` · `src/supabase/rpc.ts`

### EXPORT1618

`markBookingVisitNoShow(client, params)` · `src/supabase/rpc.ts`

### EXPORT1619

`markWhatsappConversationRead(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useWhatsAppInbox.ts`

### EXPORT1620

`mergeHumans(client, params)` · `src/supabase/rpc.ts` · referenced in `src/components/layout/StaffModals.jsx`

### EXPORT1621

`previewCustomerCancelVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1622

`recordBookingIncident(client, params)` · `src/supabase/rpc.ts`

### EXPORT1623

`recordCustomerBookingContact(client, params)` · `src/supabase/rpc.ts`

### EXPORT1624

`recordVisitDepositOutcome(client, params)` · `src/supabase/rpc.ts`

### EXPORT1625

`reenableWhatsappNumber(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/whatsappOptOutRepo.ts`

### EXPORT1626

`rejectCustomerSignup(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/humans/useHumanLifecycle.ts`

### EXPORT1627

`removeCustomerTrustedContact(client, id)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1628

`replaceTrustedContacts(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/humans/useTrustedContacts.ts`

### EXPORT1629

`requestCustomerCreditRefund(client, params)` · `src/supabase/rpc.ts`

### EXPORT1630

`requestCustomerOverrideReschedule(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1631

`rescheduleCustomerBooking(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerBookingWizard.ts`

### EXPORT1632

`rescheduleStaffBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1633

`resolveVisitDepositMoney(client, params)` · `src/supabase/rpc.ts`

### EXPORT1634

`revokeCalendarFeedToken(client, feedType)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/calendarFeedActions.ts`

### EXPORT1635

`saveCustomerTrustedContact(client, input)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1636

`searchDogsDirectory(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/dogs/useDogsDirectory.ts`

### EXPORT1637

`searchHumansDirectory(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/humans/useHumansData.ts`

### EXPORT1638

`sendAppMessage(client, params)` · `src/supabase/rpc.ts`

### EXPORT1639

`setBookingIncidentWaiver(client, params)` · `src/supabase/rpc.ts`

### EXPORT1640

`setCustomerDepositOverride(client, params)` · `src/supabase/rpc.ts`

### EXPORT1641

`setCustomerDogPhoto(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerDogPhoto.ts`

### EXPORT1642

`settleBookingRefundDue(client, params)` · `src/supabase/rpc.ts`

### EXPORT1643

`submitCustomerSignup(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerOnboardingActions.ts`

### EXPORT1644

`updateBookingRules(client, params)` · `src/supabase/rpc.ts` · referenced in `src/components/layout/StaffRoutes.jsx`

### EXPORT1645

`updateCustomerContactDetails(client, input)` · `src/supabase/rpc.ts` · referenced in `src/supabase/hooks/useCustomerDashboardData.ts`

### EXPORT1646

`updateCustomerDog(client, params)` · `src/supabase/rpc.ts` · referenced in `src/supabase/repositories/dogsRepo.ts`

### EXPORT1647

`updateStaffBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1648

`waiveVisitDepositRequirement(client, params)` · `src/supabase/rpc.ts`

### EXPORT1649

`withdrawCustomerBookingChangeRequest(client, params)` · `src/supabase/rpc.ts`

### EXPORT1650

`withdrawCustomerBookingVisit(client, params)` · `src/supabase/rpc.ts`

### EXPORT1651

`dispatchStaffRescheduleNotification(operationId)` · `src/supabase/staffRescheduleNotification.ts` · referenced in `src/hooks/useStaffRescheduleNotice.ts`

### EXPORT1652

`saveStaffRescheduleEdit(operationId, bookingId, revision, patch)` · `src/supabase/staffRescheduleNotification.ts` · referenced in `src/supabase/hooks/useBookings.ts`

### EXPORT1653

`saveStaffRescheduleNotification(operationId, action, input)` · `src/supabase/staffRescheduleNotification.ts` · referenced in `src/hooks/useStaffRescheduleNotice.ts`

### EXPORT1654

`staffRescheduleNotificationsEnabled()` · `src/supabase/staffRescheduleNotification.ts` · referenced in `src/components/dashboard/StaffRescheduleReviews.tsx`

### EXPORT1655

`listStaffRescheduleReviews()` · `src/supabase/staffRescheduleReconciliation.ts` · referenced in `src/hooks/useStaffRescheduleReviewQueue.ts`

### EXPORT1656

`saveStaffRescheduleReview(review, outcome, evidence, reason)` · `src/supabase/staffRescheduleReconciliation.ts` · referenced in `src/components/dashboard/StaffRescheduleReviews.tsx`

### EXPORT1657

`appConfigToDb(config)` · `src/supabase/transforms.ts` · referenced in `src/supabase/hooks/useSalonConfig.ts`

### EXPORT1658

`buildDogsById(rows)` · `src/supabase/transforms.ts` · referenced in `src/components/views/reports/useWeeklyCashUp.js`

### EXPORT1659

`buildHumansById(rows)` · `src/supabase/transforms.ts` · referenced in `src/components/views/reports/useWeeklyCashUp.js`

### EXPORT1660

`dbBookingPolicyRuntimeToApp(payload)` · `src/supabase/transforms.ts` · referenced in `src/supabase/hooks/useBookingPolicyRuntime.ts`

### EXPORT1661

`dbBookingRulesToApp(payload)` · `src/supabase/transforms.ts` · referenced in `src/supabase/hooks/useBookingPolicyRuntime.ts`

### EXPORT1662

`dbBookingsToArray(rows, dogsById, humansById, humans)` · `src/supabase/transforms.ts` · referenced in `src/components/views/reports/useWeeklyCashUp.js`

### EXPORT1663

`dbConfigToApp(row)` · `src/supabase/transforms.ts` · referenced in `src/supabase/hooks/useSalonConfig.ts`

### EXPORT1664

`dbDogsToMap(rows, humansById)` · `src/supabase/transforms.ts` · referenced in `src/components/views/reports/useWeeklyCashUp.js`

### EXPORT1665

`dbHumansToMap(rows, trustedMap, trustedContactsMap)` · `src/supabase/transforms.ts` · referenced in `src/components/views/reports/useWeeklyCashUp.js`

### EXPORT1666

`dogPhotoPathOf(row)` · `src/supabase/transforms.ts` · referenced in `src/supabase/hooks/dogs/helpers.ts`

### EXPORT1667

`findDogByIdOrName(dogsById, dogs, value)` · `src/supabase/transforms.ts`

### EXPORT1668

`findHumanByIdOrName(humansById, humansOrValue, maybeValue)` · `src/supabase/transforms.ts` · referenced in `src/supabase/hooks/dogs/useDogMutations.ts`

### EXPORT1669

`toDateStr(date)` · `src/supabase/transforms.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT1670

`filterDogsForDirectory(dogs, humans, query)` · `src/utils/directorySearch.ts` · referenced in `src/components/views/DogsView.jsx`

### EXPORT1671

`filterHumansForDirectory(humans, dogs, dogsByHumanId, query)` · `src/utils/directorySearch.ts` · referenced in `src/components/views/HumansView.jsx`

### EXPORT1672

`getDogsForHuman(human, dogs, dogsByHumanId)` · `src/utils/directorySearch.ts` · referenced in `src/components/modals/human-card/AtAGlanceStrip.jsx`

### EXPORT1673

`formatOwnerLabel(dog, humans)` · `src/utils/formatOwnerLabel.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT1674

`looksLikeUuid(value)` · `src/utils/formatOwnerLabel.js` · referenced in `src/components/modals/DogCardModal.jsx`

### EXPORT1675

`friendlySaveError(err, fallback)` · `src/utils/friendlyError.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT1676

`isNetworkError(err)` · `src/utils/friendlyError.ts` · referenced in `src/supabase/customerReadError.ts`

### EXPORT1677

`resizeImage(file, maxDim, quality)` · `src/utils/imageResize.js` · referenced in `src/components/modals/PhotoUploadModal.jsx`

### EXPORT1678

`formatDelta(current, previous)` · `src/utils/intl.js` · referenced in `src/components/views/reports/ReportWidgets.jsx`

### EXPORT1679

`intlPlural(n, singular, plural)` · `src/utils/intl.js`

### EXPORT1680

`pluralCount(n, singular, plural)` · `src/utils/intl.js` · referenced in `src/components/views/reports/KeyInsights.jsx`

### EXPORT1681

`formatGBP(pence)` · `src/utils/money.ts` · referenced in `src/components/customer/AppointmentsSection.jsx`

### EXPORT1682

`parseGBPInput(input)` · `src/utils/money.ts` · referenced in `src/components/modals/dog-card/useDogEditForm.js`

### EXPORT1683

`penceToPounds(pence)` · `src/utils/money.ts` · referenced in `src/components/modals/dog-card/useDogEditForm.js`

### EXPORT1684

`poundsToPence(pounds)` · `src/utils/money.ts` · referenced in `src/components/customer/AppointmentsSection.jsx`

### EXPORT1685

`pricePenceFromTableValue(value)` · `src/utils/money.ts` · referenced in `src/components/views/settings/PricingSettings.jsx`

### EXPORT1686

`parseBookingHintsFromMessage(text, options)` · `src/utils/parseBookingHintsFromMessage.js`

### EXPORT1687

`generatePassphrase()` · `src/utils/passphrase.ts` · referenced in `src/components/customer/onboarding/SetPasswordGate.jsx`

### EXPORT1688

`formatPhoneForDisplay(raw)` · `src/utils/phone.js` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT1689

`normalisePhoneDigits(phone)` · `src/utils/phone.js` · referenced in `ios/SmarterDog/PhoneNumber.swift`

### EXPORT1690

`normaliseUkMobile(raw)` · `src/utils/phone.js` · referenced in `src/components/auth/CustomerLoginPage.jsx`

### EXPORT1691

`stripFormatChars(raw)` · `src/utils/phone.js` · referenced in `src/supabase/hooks/humans/useHumanMutations.ts`

### EXPORT1692

`telLink(phone)` · `src/utils/phone.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT1693

`telLinkOrNull(phone)` · `src/utils/phone.js` · referenced in `src/components/views/inbox/hooks/customerContextSummary.js`

### EXPORT1694

`validateContactPhone(raw)` · `src/utils/phone.js` · referenced in `src/components/customer/TrustedHumansSection.jsx`

### EXPORT1695

`waLink(phone)` · `src/utils/phone.js` · referenced in `src/components/modals/dog-card/DogProfile.jsx`

### EXPORT1696

`waMeLink(phone)` · `src/utils/phone.js` · referenced in `src/components/views/inbox/hooks/customerContextSummary.js`

### EXPORT1697

`hasPwnedWeakPasswordReason(payload)` · `src/utils/pwnedPassword.ts` · referenced in `src/components/auth/ResetPasswordPage.jsx`

### EXPORT1698

`isPasswordPwned(password)` · `src/utils/pwnedPassword.ts` · referenced in `src/components/auth/ResetPasswordPage.jsx`

### EXPORT1699

`sanitiseFieldValue(value)` · `src/utils/sanitiseFieldValue.ts` · referenced in `src/supabase/hooks/dogs/helpers.ts`

### EXPORT1700

`claimsExistingFromSignupResult(data)` · `src/utils/signupOutcome.ts` · referenced in `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

### EXPORT1701

`signupSavedToast(claimsExisting)` · `src/utils/signupOutcome.ts` · referenced in `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

### EXPORT1702

`formatDateStr(dateStr)` · `src/utils/text.ts` · referenced in `src/components/modals/PhotoGalleryModal.jsx`

### EXPORT1703

`isRealPersonName(value)` · `src/utils/text.ts` · referenced in `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

### EXPORT1704

`normaliseSurname(raw)` · `src/utils/text.ts` · referenced in `src/components/modals/AddDogModal.jsx`

### EXPORT1705

`titleCase(str)` · `src/utils/text.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT1706

`addCalendarDays(day, days)` · `supabase/functions/_shared/agentContext.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1707

`agentCalendar(now)` · `supabase/functions/_shared/agentContext.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1708

`bookEntryOutcome(response)` · `supabase/functions/_shared/agentContext.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1709

`contextHorizon(value)` · `supabase/functions/_shared/agentContext.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1710

`mergeDogMemory(previous, patch)` · `supabase/functions/_shared/agentDogMemory.ts` · referenced in `supabase/functions/_shared/agentRisk.ts`

### EXPORT1711

`parseDogMemory(value, ownedIds)` · `supabase/functions/_shared/agentDogMemory.ts` · referenced in `supabase/functions/_shared/agentStateConcurrency.ts`

### EXPORT1712

`isPositiveConfirm(text)` · `supabase/functions/_shared/agentHelpers.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1713

`canAutoBook(input)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1714

`canAutoSend(intent, riskLevel, handoffRequired, options)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1715

`classifyRisk(intent, messageText, confidence)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1716

`extractMissingFields(state)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1717

`fallbackReplyForIntent(intent, state)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1718

`guessIntentFromText(messageText)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1719

`humanNeededKind(messageText)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1720

`isCancellationSpaceRequest(messageText)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1721

`isChasing(messageText)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1722

`isOutOfHoursRequest(messageText)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1723

`isPortalTrouble(messageText)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1724

`isServiceRecovery(messageText)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1725

`isWalkInService(messageText)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1726

`mergeAgentState(prev, patch)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/_shared/agentStateConcurrency.ts`

### EXPORT1727

`requiresHandoff(intent, riskLevel, confidence)` · `supabase/functions/_shared/agentRisk.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1728

`validateAppointmentTime(time)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1729

`validateOpeningDay(dateStr)` · `supabase/functions/_shared/agentRisk.ts`

### EXPORT1730

`rebaseAgentPatch(original, latest, patch)` · `supabase/functions/_shared/agentStateConcurrency.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1731

`isCreditExhausted(errorBody)` · `supabase/functions/_shared/aiCreditAlert.ts` · referenced in `supabase/functions/dashboard-summary/index.ts`

### EXPORT1732

`reportAiCreditExhausted(source)` · `supabase/functions/_shared/aiCreditAlert.ts` · referenced in `supabase/functions/dashboard-summary/index.ts`

### EXPORT1733

`decideAiMessagingSend(input)` · `supabase/functions/_shared/aiMessagingGate.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1734

`apnsHost(environment)` · `supabase/functions/_shared/apns.ts`

### EXPORT1735

`buildApnsJwt(args)` · `supabase/functions/_shared/apns.ts`

### EXPORT1736

`classifyApnsResponse(status, bodyText)` · `supabase/functions/_shared/apns.ts`

### EXPORT1737

`normaliseApnsEnvironment(raw)` · `supabase/functions/_shared/apns.ts` · referenced in `supabase/functions/apns-send/handler.ts`

### EXPORT1738

`normaliseApnsToken(raw)` · `supabase/functions/_shared/apns.ts` · referenced in `supabase/functions/apns-send/handler.ts`

### EXPORT1739

`normaliseBundleId(raw)` · `supabase/functions/_shared/apns.ts` · referenced in `supabase/functions/apns-send/handler.ts`

### EXPORT1740

`normalisePem(raw)` · `supabase/functions/_shared/apns.ts` · referenced in `supabase/functions/apns-send/handler.ts`

### EXPORT1741

`resetApnsTokenCacheForTests()` · `supabase/functions/_shared/apns.ts`

### EXPORT1742

`sendApnsAlert(alert, secrets, fetchImpl, nowSeconds)` · `supabase/functions/_shared/apns.ts` · referenced in `supabase/functions/apns-send/handler.ts`

### EXPORT1743

`apnsTokenIsFresh(token, now)` · `supabase/functions/_shared/apnsChannel.ts` · referenced in `supabase/functions/_shared/deviceTokens.ts`

### EXPORT1744

`freshApnsTokens(tokens, now)` · `supabase/functions/_shared/apnsChannel.ts`

### EXPORT1745

`iosPushEnabled(raw)` · `supabase/functions/_shared/apnsChannel.ts` · referenced in `supabase/functions/apns-send/handler.ts`

### EXPORT1746

`authFor(functionName)` · `supabase/functions/_shared/authManifest.ts`

### EXPORT1747

`edgeFunctionNames()` · `supabase/functions/_shared/authManifest.ts`

### EXPORT1748

`familyFor(functionName)` · `supabase/functions/_shared/authManifest.ts`

### EXPORT1749

`functionsInFamily(family)` · `supabase/functions/_shared/authManifest.ts`

### EXPORT1750

`awaitingReplyCutoff(nowMs)` · `supabase/functions/_shared/awaitingReply.ts` · referenced in `src/engine/awaitingReply.ts`

### EXPORT1751

`customerWroteLast(conv)` · `supabase/functions/_shared/awaitingReply.ts` · referenced in `src/components/views/inbox/helpers.js`

### EXPORT1752

`isAwaitingReply(conv, nowMs)` · `supabase/functions/_shared/awaitingReply.ts` · referenced in `src/components/views/inbox/workspace/inboxListModel.ts`

### EXPORT1753

`bookingEntryInteractive(name)` · `supabase/functions/_shared/bookingEntry.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1754

`buildRepByHuman(rows)` · `supabase/functions/_shared/broadcast.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1755

`pickChannelWaSms(human)` · `supabase/functions/_shared/broadcast.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1756

`renderMessage(firstName, reason)` · `supabase/functions/_shared/broadcast.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1757

`validateFeedToken(token, supabaseUrl, serviceRoleKey)` · `supabase/functions/_shared/calendar-auth.ts` · referenced in `supabase/functions/calendar-feed/handler.ts`

### EXPORT1758

`canBookSlot(bookings, slot, size, activeSlots, options)` · `supabase/functions/_shared/capacity.ts` · referenced in `ios/SmarterDog/CapacityEngine.swift`

### EXPORT1759

`computeSlotCapacities(bookings, activeSlots)` · `supabase/functions/_shared/capacity.ts` · referenced in `src/components/modals/new-booking/AvailabilityCalendar.jsx`

### EXPORT1760

`findGroupedSlots(dogs, bookings, activeSlots, dailyDogCap, overrides)` · `supabase/functions/_shared/capacity.ts` · referenced in `mcp/availability.ts`

### EXPORT1761

`getBookableSeatCount(bookings, slot, activeSlots, overrides, selectedSeatIndex)` · `supabase/functions/_shared/capacity.ts` · referenced in `src/engine/capacity.ts`

### EXPORT1762

`getMaxSeatsForSlot(slotIndex, seatsMap, activeSlots)` · `supabase/functions/_shared/capacity.ts` · referenced in `src/components/views/booking-workspace/bookingComposerModel.js`

### EXPORT1763

`getSeatStatesForSlot(bookings, slot, activeSlots, overrides, selectedSeatIndex)` · `supabase/functions/_shared/capacity.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT1764

`getSeatsNeeded(size, slot)` · `supabase/functions/_shared/capacity.ts` · referenced in `src/engine/capacity.ts`

### EXPORT1765

`getSeatsUsed(bookings, slot)` · `supabase/functions/_shared/capacity.ts` · referenced in `src/engine/capacity.ts`

### EXPORT1766

`getSeatsUsedMap(bookings, activeSlots)` · `supabase/functions/_shared/capacity.ts` · referenced in `src/engine/capacity.ts`

### EXPORT1767

`hasLargeDog(bookings, slot)` · `supabase/functions/_shared/capacity.ts` · referenced in `ios/SmarterDog/CapacityEngine.swift`

### EXPORT1768

`isEarlyCloseActive(bookings)` · `supabase/functions/_shared/capacity.ts` · referenced in `ios/SmarterDog/CapacityEngine.swift`

### EXPORT1769

`buildEnvelope(line, dsn, opts, eventId)` · `supabase/functions/_shared/captureFault.ts`

### EXPORT1770

`buildHeartbeatEnvelope(monitor, status, opts, checkInId)` · `supabase/functions/_shared/captureFault.ts`

### EXPORT1771

`captureFault(line, env, send)` · `supabase/functions/_shared/captureFault.ts` · referenced in `supabase/functions/_shared/log.ts`

### EXPORT1772

`parseDsn(raw)` · `supabase/functions/_shared/captureFault.ts`

### EXPORT1773

`sendHeartbeat(monitor, status, env, send)` · `supabase/functions/_shared/captureFault.ts` · referenced in `supabase/functions/notify-booking-reminder/index.ts`

### EXPORT1774

`shouldReport(line)` · `supabase/functions/_shared/captureFault.ts`

### EXPORT1775

`blockReason(contact, channel)` · `supabase/functions/_shared/channelPolicy.ts` · referenced in `mcp/customerTools.ts`

### EXPORT1776

`blockText(channel, reason)` · `supabase/functions/_shared/channelPolicy.ts` · referenced in `src/components/modals/send-reminder/channelAvailability.js`

### EXPORT1777

`canSendMarketing(contact, channel)` · `supabase/functions/_shared/channelPolicy.ts`

### EXPORT1778

`isSmsCapableNumber(phone)` · `supabase/functions/_shared/channelPolicy.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT1779

`operationalChannelAvailable(contact, channel)` · `supabase/functions/_shared/channelPolicy.ts` · referenced in `src/engine/bookingConfirmation.ts`

### EXPORT1780

`isDayClosed(supabase, dateStr)` · `supabase/functions/_shared/closedDay.ts` · referenced in `supabase/functions/notify-booking-reminder/index.ts`

### EXPORT1781

`chaseFailedCollectionNotice(metaMessageId, errorMessage, deps)` · `supabase/functions/_shared/collectionFallback.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1782

`collectionSmsText(dogs, minutes)` · `supabase/functions/_shared/collectionFallback.ts` · referenced in `src/lib/reminders/templates.js`

### EXPORT1783

`planCollectionFallback(notice, now)` · `supabase/functions/_shared/collectionFallback.ts`

### EXPORT1784

`buildConfirmButtonsMetaBody(args)` · `supabase/functions/_shared/confirmButtons.ts`

### EXPORT1785

`runConfirmButtons(deps, body)` · `supabase/functions/_shared/confirmButtons.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1786

`toMetaTo(phone)` · `supabase/functions/_shared/confirmButtons.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1787

`validateConfirmButtonsBody(body)` · `supabase/functions/_shared/confirmButtons.ts`

### EXPORT1788

`yesLabelFor(actionKind)` · `supabase/functions/_shared/confirmButtons.ts`

### EXPORT1789

`buildAllowedOrigins(envVarName)` · `supabase/functions/_shared/cors.ts` · referenced in `scripts/check-edge-function-auth.mjs`

### EXPORT1790

`buildCorsHeaders(req, allowedOrigins, options)` · `supabase/functions/_shared/cors.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1791

`greetingName(name)` · `supabase/functions/_shared/customerName.ts` · referenced in `src/components/customer/CustomerDashboard.jsx`

### EXPORT1792

`isPlaceholderName(name)` · `supabase/functions/_shared/customerName.ts` · referenced in `src/components/modals/human-card/HumanHeader.jsx`

### EXPORT1793

`realFirstName(name)` · `supabase/functions/_shared/customerName.ts` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT1794

`metaFailureSummary(errors)` · `supabase/functions/_shared/deliveryStatus.ts` · referenced in `src/supabase/hooks/useDeliveryFailures.ts`

### EXPORT1795

`notificationLogPatchForStatus(status, errors)` · `supabase/functions/_shared/deliveryStatus.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1796

`shouldAdvanceWhatsAppStatus(current, incoming)` · `supabase/functions/_shared/deliveryStatus.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1797

`canRetryAnotherTime(message, details)` · `supabase/functions/_shared/denialCopy.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1798

`friendlyDenialMessage(message, details)` · `supabase/functions/_shared/denialCopy.ts` · referenced in `mcp/customerTools.ts`

### EXPORT1799

`mapDenialReason(message, details)` · `supabase/functions/_shared/denialCopy.ts` · referenced in `mcp/customerTools.ts`

### EXPORT1800

`loadDeviceTokensForHuman(supabase, humanId)` · `supabase/functions/_shared/deviceTokens.ts` · referenced in `supabase/functions/notify-booking-reminder/index.ts`

### EXPORT1801

`sendableDeviceTokens(rows, now, limit)` · `supabase/functions/_shared/deviceTokens.ts` · referenced in `supabase/functions/notify-booking-reminder/index.ts`

### EXPORT1802

`emailParts(subject, text, options, portalUrl)` · `supabase/functions/_shared/email.ts`

### EXPORT1803

`sendEmail(to, subject, text, options)` · `supabase/functions/_shared/email.ts` · referenced in `supabase/functions/notify-booking-confirmed/index.ts`

### EXPORT1804

`sendEmailDetailed(to, subject, text, options)` · `supabase/functions/_shared/email.ts` · referenced in `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT1805

`escapeHtml(value)` · `supabase/functions/_shared/emailHtml.ts` · referenced in `mcp/consentPage.ts`

### EXPORT1806

`portalUrlFrom(envValue)` · `supabase/functions/_shared/emailHtml.ts` · referenced in `supabase/functions/_shared/email.ts`

### EXPORT1807

`renderEmailHtml(text, options)` · `supabase/functions/_shared/emailHtml.ts` · referenced in `supabase/functions/_shared/email.ts`

### EXPORT1808

`emergencyAttemptHooks(supabase, attempt, channel)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/sms-send/handler.ts`

### EXPORT1809

`emergencyStatusAction(status, current)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1810

`generateInvitationToken()` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/emergency-rebooking-notify/dispatch.ts`

### EXPORT1811

`hashInvitationToken(token)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/emergency-rebooking-invite/handler.ts`

### EXPORT1812

`isEmergencyAttempt(value)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts`

### EXPORT1813

`isInvitationToken(value)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts`

### EXPORT1814

`isValidEmergencyAttempt(parsed, internal)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1815

`isValidEmergencySmsAttempt(parsed, internal)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/sms-send/handler.ts`

### EXPORT1816

`rebookLink(token)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/emergency-rebooking-notify/dispatch.ts`

### EXPORT1817

`redactInvitationLinks(text)` · `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/sms-send/handler.ts`

### EXPORT1818

`addDays(dateStr, days)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `src/components/views/booking-workspace/slotFit.ts`

### EXPORT1819

`addonOptions()` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1820

`allocationIsImmediate(allocation, immediateSlots)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `mcp/availability.ts`

### EXPORT1821

`availableDateOptions(db, size, today, windowDays)` · `supabase/functions/_shared/flowBooking.ts`

### EXPORT1822

`availableGroupDateOptions(db, dogs, today, windowDays)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1823

`availableSlotOptions(db, size, dateStr, now)` · `supabase/functions/_shared/flowBooking.ts`

### EXPORT1824

`bookingGroupSummary(args)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1825

`bookingRef(bookingId)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `src/components/customer/booking/BookedScreen.tsx`

### EXPORT1826

`bookingSummary(args)` · `supabase/functions/_shared/flowBooking.ts`

### EXPORT1827

`confirmBooking(db, input)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `ios/SmarterDog/AppPushDelegate.swift`

### EXPORT1828

`confirmGroupBooking(db, input, now)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1829

`formatDateLong(dateStr)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/_shared/format.ts`

### EXPORT1830

`groupAllocations(db, dogs, dateStr, now)` · `supabase/functions/_shared/flowBooking.ts`

### EXPORT1831

`groupSlotOptions(db, dogs, dateStr, now)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1832

`isBookableOnline(dog)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/waitlist-offers/index.ts`

### EXPORT1833

`listPetOptions(db, humanId)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1834

`petOptions(dogs)` · `supabase/functions/_shared/flowBooking.ts`

### EXPORT1835

`sanitizeDayOverrides(raw)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/waitlist-offers/index.ts`

### EXPORT1836

`serviceName(serviceId)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `ios/SmarterDog/CustomerV2.swift`

### EXPORT1837

`serviceOptions(size, pricing)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1838

`slotOptions(slots)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `src/components/views/inbox/thread/BookingActionPanel.jsx`

### EXPORT1839

`toDateStr(d)` · `supabase/functions/_shared/flowBooking.ts` · referenced in `src/components/booking/SlotGrid.jsx`

### EXPORT1840

`decryptFlowRequest(body, privatePem, passphrase)` · `supabase/functions/_shared/flowCrypto.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1841

`encryptFlowResponse(response, aesKey, initialVector)` · `supabase/functions/_shared/flowCrypto.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1842

`verifyFlowSignature(rawBody, header, appSecret)` · `supabase/functions/_shared/flowCrypto.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1843

`buildFlowMetaBody(p)` · `supabase/functions/_shared/flowMessage.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1844

`validateFlowMessageParams(p)` · `supabase/functions/_shared/flowMessage.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1845

`formatDateLong(dateStr)` · `supabase/functions/_shared/format.ts` · referenced in `supabase/functions/_shared/flowBooking.ts`

### EXPORT1846

`formatDateShort(dateStr)` · `supabase/functions/_shared/format.ts` · referenced in `src/components/modals/send-reminder/SendReminderModal.jsx`

### EXPORT1847

`formatTime(slot)` · `supabase/functions/_shared/format.ts` · referenced in `src/components/modals/CloseTimesDialog.jsx`

### EXPORT1848

`joinNames(names)` · `supabase/functions/_shared/format.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT1849

`sanitise(str)` · `supabase/functions/_shared/format.ts` · referenced in `supabase/functions/_shared/staffPush.ts`

### EXPORT1850

`fetchWithTimeout(input, init, timeoutMs)` · `supabase/functions/_shared/http.ts` · referenced in `supabase/functions/_shared/email.ts`

### EXPORT1851

`addMinutesToSlot(slot, minutes)` · `supabase/functions/_shared/ics-generator.ts`

### EXPORT1852

`escapeIcsText(text)` · `supabase/functions/_shared/ics-generator.ts`

### EXPORT1853

`foldLine(line)` · `supabase/functions/_shared/ics-generator.ts`

### EXPORT1854

`formatIcsDateTime(dateStr, slotStr, tzid)` · `supabase/functions/_shared/ics-generator.ts`

### EXPORT1855

`formatIcsUtcTimestamp(isoStr)` · `supabase/functions/_shared/ics-generator.ts`

### EXPORT1856

`generateVEvent(input, tzid)` · `supabase/functions/_shared/ics-generator.ts` · referenced in `supabase/functions/calendar-feed/handler.ts`

### EXPORT1857

`mapStatus(appStatus)` · `supabase/functions/_shared/ics-generator.ts`

### EXPORT1858

`wrapCalendar(events, calName, refreshInterval)` · `supabase/functions/_shared/ics-generator.ts` · referenced in `supabase/functions/calendar-feed/handler.ts`

### EXPORT1859

`extractInboundMedia(msg)` · `supabase/functions/_shared/inboundMessage.ts` · referenced in `supabase/functions/_shared/whatsappMedia.ts`

### EXPORT1860

`extractMessageText(msg)` · `supabase/functions/_shared/inboundMessage.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1861

`flowCompletionRef(msg)` · `supabase/functions/_shared/inboundMessage.ts`

### EXPORT1862

`isFlowCompletion(msg)` · `supabase/functions/_shared/inboundMessage.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1863

`mediaFileExtension(mimeType)` · `supabase/functions/_shared/inboundMessage.ts` · referenced in `supabase/functions/_shared/whatsappMedia.ts`

### EXPORT1864

`mediaTooLargeToStore(size)` · `supabase/functions/_shared/inboundMessage.ts` · referenced in `supabase/functions/_shared/whatsappMedia.ts`

### EXPORT1865

`reactionFields(msg)` · `supabase/functions/_shared/inboundMessage.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1866

`createInternalInvoker(options)` · `supabase/functions/_shared/internalInvoker.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1867

`buildLine(fn, requestId, level, event, fields, opts, now)` · `supabase/functions/_shared/log.ts`

### EXPORT1868

`createLogger(fn, requestId, sink, reporter)` · `supabase/functions/_shared/log.ts` · referenced in `supabase/functions/notify-booking-confirmed/index.ts`

### EXPORT1869

`isRequestId(value)` · `supabase/functions/_shared/log.ts` · referenced in `supabase/functions/_shared/internalInvoker.ts`

### EXPORT1870

`redact(value)` · `supabase/functions/_shared/log.ts`

### EXPORT1871

`resolveRequestId(inbound)` · `supabase/functions/_shared/log.ts` · referenced in `supabase/functions/notify-booking-confirmed/index.ts`

### EXPORT1872

`buildRescheduleInitialState(visit, dogSizes)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1873

`formatVisitWhen(dateStr, slot)` · `supabase/functions/_shared/manageBooking.ts`

### EXPORT1874

`groupUpcomingBookings(rows)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT1875

`isInsideManageCutoff(visitStart, now)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT1876

`isManageActionBlocked(action, visitStart, now)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `supabase/functions/apply-customer-confirm/handler.ts`

### EXPORT1877

`joinNames(names)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `ios/SmarterDog/StaffCollectionNotice.swift`

### EXPORT1878

`manageRowId(nonce, visitKey)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1879

`parseManageRowId(id)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1880

`salonToday(now)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1881

`serviceName(serviceId)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `ios/SmarterDog/CustomerV2.swift`

### EXPORT1882

`summariseVisit(dogs, dateStr, slot)` · `supabase/functions/_shared/manageBooking.ts`

### EXPORT1883

`visitStartInstant(dateStr, slot)` · `supabase/functions/_shared/manageBooking.ts` · referenced in `supabase/functions/apply-customer-confirm/handler.ts`

### EXPORT1884

`decideOptOutSend(input)` · `supabase/functions/_shared/optOut.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT1885

`isOptOutRequest(messageText)` · `supabase/functions/_shared/optOut.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT1886

`phoneMatchKey(phone)` · `supabase/functions/_shared/optOut.ts` · referenced in `src/engine/whatsappReenable.ts`

### EXPORT1887

`phoneMatchPattern(phone)` · `supabase/functions/_shared/optOut.ts` · referenced in `supabase/functions/_shared/smsStop.ts`

### EXPORT1888

`ukNationalDigits(phone)` · `supabase/functions/_shared/optOut.ts`

### EXPORT1889

`ukPhoneMatchPattern(phone)` · `supabase/functions/_shared/optOut.ts`

### EXPORT1890

`buildPipelineHealthLine(c, windowHours)` · `supabase/functions/_shared/pipelineHealth.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1891

`parsePipelineHealthCounts(raw)` · `supabase/functions/_shared/pipelineHealth.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1892

`pipelineHealthIsClean(c)` · `supabase/functions/_shared/pipelineHealth.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1893

`bookingCancellationSkipReason(booking)` · `supabase/functions/_shared/recipients.ts` · referenced in `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT1894

`bookingConfirmationSkipReason(booking)` · `supabase/functions/_shared/recipients.ts` · referenced in `supabase/functions/notify-booking-confirmed/index.ts`

### EXPORT1895

`channelAvailableFor(human, channel)` · `supabase/functions/_shared/recipients.ts` · referenced in `supabase/functions/_shared/broadcast.ts`

### EXPORT1896

`fetchHumansByIds(supabase, ids)` · `supabase/functions/_shared/recipients.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1897

`pickChannel(human, options / human, options)` · `supabase/functions/_shared/recipients.ts` · referenced in `src/engine/bookingConfirmation.ts`

### EXPORT1898

`recipientIdsForBooking(notifyHumanIds, ownerHumanId)` · `supabase/functions/_shared/recipients.ts` · referenced in `supabase/functions/_shared/broadcast.ts`

### EXPORT1899

`reportStaffRescheduleReplacement(args)` · `supabase/functions/_shared/recipients.ts` · referenced in `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT1900

`resolveConfirmationChannel(choice, human)` · `supabase/functions/_shared/recipients.ts` · referenced in `supabase/functions/notify-booking-confirmed/index.ts`

### EXPORT1901

`staffRescheduleReplacementWarning(input)` · `supabase/functions/_shared/recipients.ts`

### EXPORT1902

`detectReplyConfirmation(text)` · `supabase/functions/_shared/reminderConfirmation.ts` · referenced in `src/engine/replyConfirmation.ts`

### EXPORT1903

`hasConfirmationBlocker(text)` · `supabase/functions/_shared/reminderConfirmation.ts` · referenced in `src/engine/replyConfirmation.ts`

### EXPORT1904

`latestReplyConfirmation(messages, reminderSentAt)` · `supabase/functions/_shared/reminderConfirmation.ts` · referenced in `src/engine/replyConfirmation.ts`

### EXPORT1905

`interpretApnsSend(args)` · `supabase/functions/_shared/reminderPush.ts`

### EXPORT1906

`postApnsSend(args, fetchImpl)` · `supabase/functions/_shared/reminderPush.ts` · referenced in `supabase/functions/notify-booking-reminder/index.ts`

### EXPORT1907

`reminderPushBody(input)` · `supabase/functions/_shared/reminderPush.ts` · referenced in `supabase/functions/notify-booking-reminder/index.ts`

### EXPORT1908

`reminderPushBookingId(bookings)` · `supabase/functions/_shared/reminderPush.ts`

### EXPORT1909

`reminderPushConfirmTarget(bookings)` · `supabase/functions/_shared/reminderPush.ts` · referenced in `supabase/functions/notify-booking-reminder/index.ts`

### EXPORT1910

`bookedOrNullStatusOr()` · `supabase/functions/_shared/salonConstants.ts` · referenced in `src/constants/index.ts`

### EXPORT1911

`buildSlotGrid(extraSlots)` · `supabase/functions/_shared/salonConstants.ts` · referenced in `mcp/availability.ts`

### EXPORT1912

`isActiveBooking(status)` · `supabase/functions/_shared/salonConstants.ts` · referenced in `mcp/customerTools.ts`

### EXPORT1913

`isServiceAllowedForSize(serviceId, size, pricing)` · `supabase/functions/_shared/salonConstants.ts` · referenced in `supabase/functions/_shared/flowBooking.ts`

### EXPORT1914

`keepingNullStatusOr(excluded)` · `supabase/functions/_shared/salonConstants.ts` · referenced in `src/constants/index.ts`

### EXPORT1915

`occupyingStatusOr()` · `supabase/functions/_shared/salonConstants.ts` · referenced in `src/constants/index.ts`

### EXPORT1916

`priceLabel(price)` · `supabase/functions/_shared/salonConstants.ts` · referenced in `ios/SmarterDog/BookingServices.swift`

### EXPORT1917

`priceString(serviceId, size, pricing)` · `supabase/functions/_shared/salonConstants.ts` · referenced in `supabase/functions/_shared/flowBooking.ts`

### EXPORT1918

`slotLabel(slot)` · `supabase/functions/_shared/salonConstants.ts` · referenced in `src/components/booking/SlotRowMenu.jsx`

### EXPORT1919

`checkSendIdentity(f)` · `supabase/functions/_shared/sendIdentity.ts`

### EXPORT1920

`observeSendIdentity(db, input)` · `supabase/functions/_shared/sendIdentity.ts` · referenced in `supabase/functions/sms-send/handler.ts`

### EXPORT1921

`classifyProviderResponse(facts)` · `supabase/functions/_shared/sendOutcome.ts` · referenced in `supabase/functions/_shared/twilio.ts`

### EXPORT1922

`failedSendMayHaveGone(result)` · `supabase/functions/_shared/sendOutcome.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1923

`isUnknownOutcomeBody(body)` · `supabase/functions/_shared/sendOutcome.ts`

### EXPORT1924

`isUnknownOutcomeLogMessage(message)` · `supabase/functions/_shared/sendOutcome.ts` · referenced in `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

### EXPORT1925

`sendCallMayHaveGone(result)` · `supabase/functions/_shared/sendOutcome.ts`

### EXPORT1926

`unknownOutcomeLogMessage(detail)` · `supabase/functions/_shared/sendOutcome.ts` · referenced in `supabase/functions/broadcast-message/index.ts`

### EXPORT1927

`decidePosting(ctx, now)` · `supabase/functions/_shared/slackAlertWindow.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1928

`isQueuedAlertStale(bookingDate, now)` · `supabase/functions/_shared/slackAlertWindow.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1929

`isWithinPostingWindow(now)` · `supabase/functions/_shared/slackAlertWindow.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1930

`londonDatePlus(now, days)` · `supabase/functions/_shared/slackAlertWindow.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1931

`londonWallClock(now)` · `supabase/functions/_shared/slackAlertWindow.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1932

`qualifiesForImmediatePost(ctx, now)` · `supabase/functions/_shared/slackAlertWindow.ts`

### EXPORT1933

`alertBookingDate(input)` · `supabase/functions/_shared/slackMessage.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1934

`alertBookingId(input)` · `supabase/functions/_shared/slackMessage.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1935

`alertConversationId(input)` · `supabase/functions/_shared/slackMessage.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1936

`bookingLink(bookingId, bookingDate)` · `supabase/functions/_shared/slackMessage.ts`

### EXPORT1937

`buildAlertBody(input)` · `supabase/functions/_shared/slackMessage.ts`

### EXPORT1938

`buildAlertText(input)` · `supabase/functions/_shared/slackMessage.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1939

`buildDedupeKey(input)` · `supabase/functions/_shared/slackMessage.ts` · referenced in `supabase/functions/slack-alerts/index.ts`

### EXPORT1940

`conversationLink(conversationId)` · `supabase/functions/_shared/slackMessage.ts`

### EXPORT1941

`describeDog(booking)` · `supabase/functions/_shared/slackMessage.ts`

### EXPORT1942

`summaryShape(bookings, cap)` · `supabase/functions/_shared/slackMessage.ts`

### EXPORT1943

`applySmsStatus(supabase, event)` · `supabase/functions/_shared/smsDelivery.ts` · referenced in `supabase/functions/twilio-status/handler.ts`

### EXPORT1944

`classifyTwilioStatus(status)` · `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1945

`describeTwilioError(code)` · `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1946

`essentialKind(triggerType, content)` · `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1947

`shouldApplyStatus(current, next)` · `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1948

`smsFailureLine(outcome, code)` · `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1949

`isRecipientUnsubscribed(errorCode)` · `supabase/functions/_shared/smsStop.ts` · referenced in `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1950

`isSmsOptedOutOnNumber(supabase, phoneE164)` · `supabase/functions/_shared/smsStop.ts` · referenced in `supabase/functions/sms-send/handler.ts`

### EXPORT1951

`recordSmsStop(supabase, phoneE164, now)` · `supabase/functions/_shared/smsStop.ts` · referenced in `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1952

`createSquarePayment(input, fetchImpl)` · `supabase/functions/_shared/squareClient.ts` · referenced in `supabase/functions/square-deposit-charge/handler.ts`

### EXPORT1953

`depositsEnabled()` · `supabase/functions/_shared/squareClient.ts` · referenced in `supabase/functions/square-deposit-charge/handler.ts`

### EXPORT1954

`refundSquarePayment(input, fetchImpl)` · `supabase/functions/_shared/squareClient.ts` · referenced in `supabase/functions/_shared/squareDepositRefund.ts`

### EXPORT1955

`squareApiBase()` · `supabase/functions/_shared/squareClient.ts` · referenced in `supabase/functions/_shared/squareTerminal.ts`

### EXPORT1956

`squareConfigured()` · `supabase/functions/_shared/squareClient.ts` · referenced in `supabase/functions/square-deposit-charge/handler.ts`

### EXPORT1957

`executeDepositRefund(admin, paymentId, refund)` · `supabase/functions/_shared/squareDepositRefund.ts` · referenced in `supabase/functions/square-deposit-refund/handler.ts`

### EXPORT1958

`computeSquareSignature(signatureKey, notificationUrl, rawBody)` · `supabase/functions/_shared/squareSignature.ts`

### EXPORT1959

`isValidSquareSignature(signatureKey, notificationUrl, rawBody, header)` · `supabase/functions/_shared/squareSignature.ts` · referenced in `supabase/functions/square-deposit-webhook/handler.ts`

### EXPORT1960

`cancelReasonFromError(error)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `supabase/functions/square-terminal/handler.ts`

### EXPORT1961

`cancelTerminalCheckout(checkoutId, fetchImpl)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `scripts/square-terminal-sandbox.mjs`

### EXPORT1962

`createTerminalCheckout(input, fetchImpl)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `scripts/square-terminal-sandbox.mjs`

### EXPORT1963

`formatCancelError(reason)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `supabase/functions/square-deposit-webhook/handler.ts`

### EXPORT1964

`getTerminalCheckout(checkoutId, fetchImpl)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `scripts/square-terminal-sandbox.mjs`

### EXPORT1965

`isExpiredAttempt(row)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `supabase/functions/square-terminal/handler.ts`

### EXPORT1966

`isTimedOutAttempt(row)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `supabase/functions/square-terminal/handler.ts`

### EXPORT1967

`terminalConfigured()` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `supabase/functions/square-terminal/handler.ts`

### EXPORT1968

`terminalDeviceId()` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `supabase/functions/square-terminal/handler.ts`

### EXPORT1969

`terminalEnabled()` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `ios/SmarterDog/StaffTodayModel.swift`

### EXPORT1970

`verifiedTerminalPayment(checkoutId, ids, fetchImpl)` · `supabase/functions/_shared/squareTerminal.ts` · referenced in `supabase/functions/square-deposit-webhook/handler.ts`

### EXPORT1971

`withStaffCollectionClaim(db, input, reply, send)` · `supabase/functions/_shared/staffCollectionClaim.ts` · referenced in `supabase/functions/sms-send/handler.ts`

### EXPORT1972

`customerDisplayName(row)` · `supabase/functions/_shared/staffFollowUp.ts`

### EXPORT1973

`followUpTodoText(customerName, reason, reply, detail, ref)` · `supabase/functions/_shared/staffFollowUp.ts`

### EXPORT1974

`isStopReason(reason)` · `supabase/functions/_shared/staffFollowUp.ts`

### EXPORT1975

`raiseFollowUpTodo(client, humanId, reason, options)` · `supabase/functions/_shared/staffFollowUp.ts` · referenced in `supabase/functions/_shared/smsDelivery.ts`

### EXPORT1976

`buildStaffApnsMessage(eventType, ctx)` · `supabase/functions/_shared/staffPush.ts` · referenced in `supabase/functions/notify-staff/handler.ts`

### EXPORT1977

`buildStaffPushMessage(eventType, ctx)` · `supabase/functions/_shared/staffPush.ts` · referenced in `supabase/functions/notify-staff/handler.ts`

### EXPORT1978

`isStaffEventType(value)` · `supabase/functions/_shared/staffPush.ts` · referenced in `supabase/functions/notify-staff/handler.ts`

### EXPORT1979

`reconcilePushDeliveries(results, threshold)` · `supabase/functions/_shared/staffPush.ts` · referenced in `supabase/functions/notify-staff/handler.ts`

### EXPORT1980

`selectApnsRecipients(tokens, prefsByUser, eventType, actorId, expectedBundleId, now)` · `supabase/functions/_shared/staffPush.ts` · referenced in `supabase/functions/notify-staff/handler.ts`

### EXPORT1981

`selectRecipients(subs, prefsByUser, eventType, actorId)` · `supabase/functions/_shared/staffPush.ts` · referenced in `supabase/functions/notify-staff/handler.ts`

### EXPORT1982

`mapMetaStatus(metaStatus)` · `supabase/functions/_shared/templates.ts` · referenced in `supabase/functions/whatsapp-admin/index.ts`

### EXPORT1983

`mapTemplateStatusEvent(event)` · `supabase/functions/_shared/templates.ts`

### EXPORT1984

`normaliseCategory(category)` · `supabase/functions/_shared/templates.ts` · referenced in `supabase/functions/whatsapp-admin/index.ts`

### EXPORT1985

`normaliseTemplateLanguage(language)` · `supabase/functions/_shared/templates.ts`

### EXPORT1986

`parseTemplateStatusEvent(value)` · `supabase/functions/_shared/templates.ts` · referenced in `supabase/functions/whatsapp-webhook/index.ts`

### EXPORT1987

`fake(fx)` · `supabase/functions/_shared/testSupport/statefulDb.ts` · referenced in `scripts/generate-launch-kit.mjs`

### EXPORT1988

`normaliseUkPhone(raw)` · `supabase/functions/_shared/twilio.ts` · referenced in `supabase/functions/reminder-send/index.ts`

### EXPORT1989

`sendSms(to, body)` · `supabase/functions/_shared/twilio.ts` · referenced in `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

### EXPORT1990

`sendSmsBoolean(to, body)` · `supabase/functions/_shared/twilio.ts`

### EXPORT1991

`sendWhatsApp(to, body)` · `supabase/functions/_shared/twilio.ts`

### EXPORT1992

`sendWhatsAppBoolean(to, body)` · `supabase/functions/_shared/twilio.ts`

### EXPORT1993

`isDeliveryUnconfirmed(errorMessage)` · `supabase/functions/_shared/twilioDelivery.ts` · referenced in `src/engine/bookingConfirmation.ts`

### EXPORT1994

`notificationLogPatchForTwilioWhatsApp(result)` · `supabase/functions/_shared/twilioDelivery.ts`

### EXPORT1995

`computeTwilioSignature(authToken, url, params)` · `supabase/functions/_shared/twilioSignature.ts`

### EXPORT1996

`isValidTwilioSignature(authToken, url, params, header)` · `supabase/functions/_shared/twilioSignature.ts` · referenced in `supabase/functions/twilio-status/handler.ts`

### EXPORT1997

`isAuthorizedWebhook(authHeader, secret)` · `supabase/functions/_shared/webhook-auth.ts` · referenced in `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT1998

`timingSafeEqualHeader(provided, expected)` · `supabase/functions/_shared/webhook-auth.ts` · referenced in `supabase/functions/_shared/squareSignature.ts`

### EXPORT1999

`base64UrlToUint8Array(base64Url)` · `supabase/functions/_shared/webpush.ts` · referenced in `supabase/functions/_shared/webpush.proof.ts`

### EXPORT2000

`buildVapidJwt(audience, vapid, nowSeconds)` · `supabase/functions/_shared/webpush.ts` · referenced in `supabase/functions/_shared/webpush.proof.ts`

### EXPORT2001

`encryptPayload(payload, sub, salt, serverKeys)` · `supabase/functions/_shared/webpush.ts` · referenced in `supabase/functions/_shared/webpush.proof.ts`

### EXPORT2002

`sendWebPush(sub, payload, vapid, opts)` · `supabase/functions/_shared/webpush.ts` · referenced in `supabase/functions/notify-staff/handler.ts`

### EXPORT2003

`uint8ArrayToBase64Url(bytes)` · `supabase/functions/_shared/webpush.ts` · referenced in `supabase/functions/_shared/webpush.proof.ts`

### EXPORT2004

`fetchAndStoreInboundMedia(supabase, accessToken, conversationId, messageId, raw)` · `supabase/functions/_shared/whatsappMedia.ts` · referenced in `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT2005

`createApnsSendHandler(deps)` · `supabase/functions/apns-send/handler.ts`

### EXPORT2006

`handleApnsSend(req)` · `supabase/functions/apns-send/handler.ts` · referenced in `supabase/functions/apns-send/index.ts`

### EXPORT2007

`parseApnsSendBody(body)` · `supabase/functions/apns-send/handler.ts`

### EXPORT2008

`handleApplyCustomerConfirm(req)` · `supabase/functions/apply-customer-confirm/handler.ts` · referenced in `supabase/functions/apply-customer-confirm/index.ts`

### EXPORT2009

`handleCalendarFeed(req)` · `supabase/functions/calendar-feed/handler.ts` · referenced in `supabase/functions/calendar-feed/index.ts`

### EXPORT2010

`handleCalendarIcs(req)` · `supabase/functions/calendar-ics/handler.ts` · referenced in `supabase/functions/calendar-ics/index.ts`

### EXPORT2011

`handleCustomerPhoneOnFile(req)` · `supabase/functions/customer-phone-on-file/handler.ts` · referenced in `supabase/functions/customer-phone-on-file/index.ts`

### EXPORT2012

`createEmergencyRebookingInviteHandler(customDeps)` · `supabase/functions/emergency-rebooking-invite/handler.ts`

### EXPORT2013

`handleEmergencyRebookingInvite(req)` · `supabase/functions/emergency-rebooking-invite/handler.ts` · referenced in `supabase/functions/emergency-rebooking-invite/index.ts`

### EXPORT2014

`hashInvitationToken(token)` · `supabase/functions/emergency-rebooking-invite/handler.ts` · defined in `supabase/functions/_shared/emergencyRebookingDelivery.ts` · referenced in `supabase/functions/_shared/emergencyRebookingDelivery.ts`

### EXPORT2015

`verifyEmergencyInvitationToken(raw)` · `supabase/functions/emergency-rebooking-invite/handler.ts`

### EXPORT2016

`drainEmergencyClosure(closureId, deps)` · `supabase/functions/emergency-rebooking-notify/dispatch.ts` · referenced in `supabase/functions/emergency-rebooking-notify/handler.ts`

### EXPORT2017

`invitationSmsText(claim, token)` · `supabase/functions/emergency-rebooking-notify/dispatch.ts`

### EXPORT2018

`invitationTemplateParams(claim, humanName)` · `supabase/functions/emergency-rebooking-notify/dispatch.ts`

### EXPORT2019

`recoverEmergencyInvitations(deps)` · `supabase/functions/emergency-rebooking-notify/dispatch.ts` · referenced in `supabase/functions/notify-booking-confirmed/index.ts`

### EXPORT2020

`whatsappTemplateReady(admin, templateId)` · `supabase/functions/emergency-rebooking-notify/dispatch.ts`

### EXPORT2021

`createEmergencyNotifyHandler(deps)` · `supabase/functions/emergency-rebooking-notify/handler.ts`

### EXPORT2022

`handleEmergencyRebookingNotify(req)` · `supabase/functions/emergency-rebooking-notify/handler.ts` · referenced in `supabase/functions/emergency-rebooking-notify/index.ts`

### EXPORT2023

`cancellationAppointmentWhen(dateStr, slot)` · `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT2024

`cancellationCause(payload)` · `supabase/functions/notify-booking-cancelled/handler.ts` · referenced in `src/engine/depositOutcome.ts`

### EXPORT2025

`cancellationNotice(firstName, dogName, dateFormatted)` · `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT2026

`cancellationWhatsAppEnabled()` · `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT2027

`handleBookingCancelled(req)` · `supabase/functions/notify-booking-cancelled/handler.ts` · referenced in `supabase/functions/notify-booking-cancelled/index.ts`

### EXPORT2028

`isSalonCancellation(cause)` · `supabase/functions/notify-booking-cancelled/handler.ts`

### EXPORT2029

`createNotifyStaffHandler(deps)` · `supabase/functions/notify-staff/handler.ts`

### EXPORT2030

`handleNotifyStaff(req)` · `supabase/functions/notify-staff/handler.ts` · referenced in `supabase/functions/notify-staff/index.ts`

### EXPORT2031

`handleWaitlistJoined(req)` · `supabase/functions/notify-waitlist-joined/handler.ts` · referenced in `supabase/functions/notify-waitlist-joined/index.ts`

### EXPORT2032

`normalisePostcode(raw)` · `supabase/functions/postcode-lookup/input.ts` · referenced in `supabase/functions/postcode-lookup/provider.ts`

### EXPORT2033

`parseLookupInput(body)` · `supabase/functions/postcode-lookup/input.ts` · referenced in `supabase/functions/postcode-lookup/index.ts`

### EXPORT2034

`lookupAddresses(text, apiKey, request)` · `supabase/functions/postcode-lookup/provider.ts` · referenced in `supabase/functions/postcode-lookup/index.ts`

### EXPORT2035

`providerErrorCode(error)` · `supabase/functions/postcode-lookup/provider.ts` · referenced in `supabase/functions/postcode-lookup/index.ts`

### EXPORT2036

`createRegisterDeviceTokenHandler(deps)` · `supabase/functions/register-device-token/handler.ts`

### EXPORT2037

`handleRegisterDeviceToken(req)` · `supabase/functions/register-device-token/handler.ts` · referenced in `supabase/functions/register-device-token/index.ts`

### EXPORT2038

`parseRegisterBody(body)` · `supabase/functions/register-device-token/handler.ts`

### EXPORT2039

`handleSmsFallback(req)` · `supabase/functions/reminder-sms-fallback/handler.ts` · referenced in `supabase/functions/reminder-sms-fallback/index.ts`

### EXPORT2040

`noticeStillRelevant(triggerType, bookingStatus)` · `supabase/functions/reminder-sms-fallback/handler.ts`

### EXPORT2041

`smsGroupKey(row)` · `supabase/functions/reminder-sms-fallback/handler.ts`

### EXPORT2042

`handleSendRequest(req)` · `supabase/functions/sms-send/handler.ts` · referenced in `supabase/functions/sms-send/index.ts`

### EXPORT2043

`createSquareDepositChargeHandler(deps)` · `supabase/functions/square-deposit-charge/handler.ts`

### EXPORT2044

`handleSquareDepositCharge(req)` · `supabase/functions/square-deposit-charge/handler.ts` · referenced in `supabase/functions/square-deposit-charge/index.ts`

### EXPORT2045

`validateChargeBody(body)` · `supabase/functions/square-deposit-charge/handler.ts`

### EXPORT2046

`createSquareDepositRefundHandler(deps)` · `supabase/functions/square-deposit-refund/handler.ts`

### EXPORT2047

`handleSquareDepositRefund(req)` · `supabase/functions/square-deposit-refund/handler.ts` · referenced in `supabase/functions/square-deposit-refund/index.ts`

### EXPORT2048

`createSquareDepositStaffHandler(deps)` · `supabase/functions/square-deposit-staff/handler.ts`

### EXPORT2049

`handleSquareDepositStaff(req)` · `supabase/functions/square-deposit-staff/handler.ts` · referenced in `supabase/functions/square-deposit-staff/index.ts`

### EXPORT2050

`validateStaffBody(body)` · `supabase/functions/square-deposit-staff/handler.ts`

### EXPORT2051

`createSquareDepositWebhookHandler(deps)` · `supabase/functions/square-deposit-webhook/handler.ts`

### EXPORT2052

`handleSquareDepositWebhook(req)` · `supabase/functions/square-deposit-webhook/handler.ts` · referenced in `supabase/functions/square-deposit-webhook/index.ts`

### EXPORT2053

`createSquareTerminalHandler(deps)` · `supabase/functions/square-terminal/handler.ts`

### EXPORT2054

`handleSquareTerminal(req)` · `supabase/functions/square-terminal/handler.ts` · referenced in `supabase/functions/square-terminal/index.ts`

### EXPORT2055

`validateTerminalBody(body)` · `supabase/functions/square-terminal/handler.ts`

### EXPORT2056

`createStaffInviteHandler(deps)` · `supabase/functions/staff-invite/handler.ts`

### EXPORT2057

`handleStaffInvite(req)` · `supabase/functions/staff-invite/handler.ts` · referenced in `supabase/functions/staff-invite/index.ts`

### EXPORT2058

`validateInviteInput(body)` · `supabase/functions/staff-invite/handler.ts`

### EXPORT2059

`handleTwilioStatus(req, deps)` · `supabase/functions/twilio-status/handler.ts` · referenced in `supabase/functions/twilio-status/index.ts`

### EXPORT2060

`handleAgentRequest(req)` · `supabase/functions/whatsapp-agent/handler.ts` · referenced in `scripts/whatsapp-eval/capture.ts`

### EXPORT2061

`parseExtractedState(value, latestMessage, ownedDogIds, knownCustomer)` · `supabase/functions/whatsapp-agent/handler.ts`

### EXPORT2062

`clientErrorNotice(req)` · `supabase/functions/whatsapp-flow-endpoint/clientError.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2063

`cancelOldBookingForReschedule(supabase, humanId, sel)` · `supabase/functions/whatsapp-flow-endpoint/db.ts`

### EXPORT2064

`completeSession(supabase, flowToken, bookingId)` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2065

`createServiceClient()` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2066

`failSession(supabase, flowToken)` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2067

`getActiveOwnedBookings(supabase, humanId, sel)` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2068

`loadCommittedRescheduleReceipt(supabase, flowToken, humanId)` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2069

`loadSession(supabase, flowToken)` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2070

`makeFlowDb(supabase)` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2071

`saveSession(supabase, flowToken, patch)` · `supabase/functions/whatsapp-flow-endpoint/db.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2072

`gateFlowSession(args)` · `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2073

`handleRescheduleConfirm(args)` · `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts` · referenced in `src/components/customer/BookingCard.jsx`

### EXPORT2074

`reviewedBookingSnapshotsEqual(left, right)` · `supabase/functions/whatsapp-flow-endpoint/rescheduleConfirm.ts` · referenced in `supabase/functions/whatsapp-flow-endpoint/index.ts`

### EXPORT2075

`completeConversationAfterConfirmation(supabase, conversationId)` · `supabase/functions/whatsapp-send/confirmationCompletes.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT2076

`handleSendRequest(req)` · `supabase/functions/whatsapp-send/handler.ts` · referenced in `supabase/functions/sms-send/handler.ts`

### EXPORT2077

`dispatchStaffReschedule(options)` · `supabase/functions/whatsapp-send/staffReschedule.ts` · referenced in `supabase/functions/whatsapp-send/handler.ts`

### EXPORT2078

`recoverStaffReschedules(deps)` · `supabase/functions/whatsapp-send/staffReschedule.ts` · referenced in `supabase/functions/notify-booking-confirmed/index.ts`

### EXPORT2079

`rescheduleSmsText(claim, dogName)` · `supabase/functions/whatsapp-send/staffReschedule.ts`

### EXPORT2080

`rescheduleTemplateParams(claim, humanName, dogName)` · `supabase/functions/whatsapp-send/staffReschedule.ts`

### EXPORT2081

`MarketingApp()` · `website/src/App.jsx` · referenced in `website/src/entry-server.jsx`

### EXPORT2082

`default()` · `website/src/App.jsx`

### EXPORT2083

`default(options)` · `website/src/components/BackgroundSticker.jsx`

### EXPORT2084

`BrushIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/sections/AftercareGuidesSection.jsx`

### EXPORT2085

`CalendarCycleIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/sections/AftercareGuidesSection.jsx`

### EXPORT2086

`ChecklistIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/sections/AftercareGuidesSection.jsx`

### EXPORT2087

`DogWalkIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/pages/CommunityPage.jsx`

### EXPORT2088

`MapPinTrailIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/sections/LocationCredibilitySection.jsx`

### EXPORT2089

`ParkingIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/sections/LocationCredibilitySection.jsx`

### EXPORT2090

`PetShopIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/pages/CommunityPage.jsx`

### EXPORT2091

`PetSitterIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/pages/CommunityPage.jsx`

### EXPORT2092

`RouteClockIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/sections/LocationCredibilitySection.jsx`

### EXPORT2093

`VetIcon(options)` · `website/src/components/BrandIcons.jsx` · referenced in `website/src/components/pages/CommunityPage.jsx`

### EXPORT2094

`default()` · `website/src/components/CookieConsent.jsx`

### EXPORT2095

`default(options)` · `website/src/components/DogSilhouette.jsx`

### EXPORT2096

`default.componentDidCatch(error, errorInfo)` · `website/src/components/ErrorBoundary.jsx` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT2097

`default.getDerivedStateFromError(error)` · `website/src/components/ErrorBoundary.jsx` · referenced in `src/components/ui/ErrorBoundary.jsx`

### EXPORT2098

`default.render()` · `website/src/components/ErrorBoundary.jsx` · referenced in `ios/SmarterDog/StaffDiaryModel.swift`

### EXPORT2099

`default(options)` · `website/src/components/ExternalRedirect.jsx`

### EXPORT2100

`default(options)` · `website/src/components/FadeIn.jsx`

### EXPORT2101

`default()` · `website/src/components/GoogleReviews.jsx`

### EXPORT2102

`default(options)` · `website/src/components/GuideLinks.jsx`

### EXPORT2103

`default(options)` · `website/src/components/HolidayNoticeCard.jsx`

### EXPORT2104

`default(options)` · `website/src/components/LandingPopup.jsx`

### EXPORT2105

`default(options)` · `website/src/components/MagneticButton.jsx`

### EXPORT2106

`default(options)` · `website/src/components/MobileQuickActions.jsx`

### EXPORT2107

`default(options)` · `website/src/components/OpenDaysCalendar.jsx`

### EXPORT2108

`default(options)` · `website/src/components/ParallaxSection.jsx`

### EXPORT2109

`default(options)` · `website/src/components/PawPrint.jsx`

### EXPORT2110

`default(options)` · `website/src/components/PolaroidImage.jsx`

### EXPORT2111

`default(options)` · `website/src/components/ProcessTimeline.jsx`

### EXPORT2112

`default(options)` · `website/src/components/ResponsiveImage.jsx`

### EXPORT2113

`default()` · `website/src/components/ScrollRestoration.jsx`

### EXPORT2114

`default()` · `website/src/components/ScrollToTop.jsx`

### EXPORT2115

`default(options)` · `website/src/components/SectionDivider.jsx`

### EXPORT2116

`SizeGuide(options)` · `website/src/components/ServiceCard.jsx` · referenced in `website/src/components/sections/ServicesSection.jsx`

### EXPORT2117

`SizePrices(options)` · `website/src/components/ServiceCard.jsx` · referenced in `website/src/components/pages/ServicesPage.jsx`

### EXPORT2118

`default(options)` · `website/src/components/ServiceCard.jsx`

### EXPORT2119

`BathtubIcon(props)` · `website/src/components/ServiceIcons.jsx`

### EXPORT2120

`DogBrushIcon(props)` · `website/src/components/ServiceIcons.jsx`

### EXPORT2121

`EarIcon(props)` · `website/src/components/ServiceIcons.jsx`

### EXPORT2122

`GlandIcon(props)` · `website/src/components/ServiceIcons.jsx`

### EXPORT2123

`NailIcon(props)` · `website/src/components/ServiceIcons.jsx`

### EXPORT2124

`PuppyIcon(props)` · `website/src/components/ServiceIcons.jsx`

### EXPORT2125

`ScissorsIcon(props)` · `website/src/components/ServiceIcons.jsx`

### EXPORT2126

`default()` · `website/src/components/SmarterDogHomepage.jsx`

### EXPORT2127

`default()` · `website/src/components/pages/CommunityPage.jsx`

### EXPORT2128

`default(options)` · `website/src/components/pages/FAQPage.jsx`

### EXPORT2129

`default(options)` · `website/src/components/pages/MattedCoatPolicyPage.jsx`

### EXPORT2130

`SalonFactsNote()` · `website/src/components/pages/NeedGuide.jsx`

### EXPORT2131

`default(options)` · `website/src/components/pages/NeedGuide.jsx`

### EXPORT2132

`default()` · `website/src/components/pages/NotFoundPage.jsx`

### EXPORT2133

`default(options)` · `website/src/components/pages/OurApproachPage.jsx`

### EXPORT2134

`default(options)` · `website/src/components/pages/PrivacyPolicyPage.jsx`

### EXPORT2135

`default()` · `website/src/components/pages/ServicesPage.jsx`

### EXPORT2136

`default(options)` · `website/src/components/pages/SupportPage.jsx`

### EXPORT2137

`default(options)` · `website/src/components/pages/TermsPage.jsx`

### EXPORT2138

`default(options)` · `website/src/components/sections/AIConciergeSection.jsx`

### EXPORT2139

`default(options)` · `website/src/components/sections/AftercareGuidesSection.jsx`

### EXPORT2140

`default(options)` · `website/src/components/sections/CTASection.jsx`

### EXPORT2141

`default()` · `website/src/components/sections/FooterSection.jsx`

### EXPORT2142

`default()` · `website/src/components/sections/GallerySection.jsx`

### EXPORT2143

`default(options)` · `website/src/components/sections/HeroSection.jsx`

### EXPORT2144

`default()` · `website/src/components/sections/HoundslySection.jsx`

### EXPORT2145

`default()` · `website/src/components/sections/LocationCredibilitySection.jsx`

### EXPORT2146

`BrandStripe(options)` · `website/src/components/sections/Navigation.jsx` · referenced in `ios/SmarterDog/BookingFlowView.swift`

### EXPORT2147

`default(options)` · `website/src/components/sections/Navigation.jsx`

### EXPORT2148

`default()` · `website/src/components/sections/ServicesSection.jsx`

### EXPORT2149

`default()` · `website/src/components/sections/TestimonialsSection.jsx`

### EXPORT2150

`default()` · `website/src/components/sections/TrustSection.jsx`

### EXPORT2151

`formatTime12h(hhmm)` · `website/src/constants/salonFacts.js` · referenced in `website/src/components/pages/SupportPage.jsx`

### EXPORT2152

`toWhatsAppDigits(phone)` · `website/src/constants/salonFacts.js`

### EXPORT2153

`whatsAppUrl(phone)` · `website/src/constants/salonFacts.js` · referenced in `website/src/components/ErrorBoundary.jsx`

### EXPORT2154

`faqGroups(options)` · `website/src/content/faqs.js` · referenced in `website/src/seo/publicSeo.js`

### EXPORT2155

`linkLabelFor(part)` · `website/src/content/linkLabel.js` · referenced in `website/src/components/pages/NeedGuide.jsx`

### EXPORT2156

`render(url)` · `website/src/entry-server.jsx` · referenced in `ios/SmarterDog/StaffDiaryModel.swift`

### EXPORT2157

`default(title, absolute)` · `website/src/hooks/useDocumentTitle.js`

### EXPORT2158

`useDocumentTitle(title, absolute)` · `website/src/hooks/useDocumentTitle.js` · referenced in `src/App.jsx`

### EXPORT2159

`useFocusTrap(isActive, onEscape)` · `website/src/hooks/useFocusTrap.js` · referenced in `website/src/components/LandingPopup.jsx`

### EXPORT2160

`default()` · `website/src/hooks/useHolidayNotices.js`

### EXPORT2161

`useHolidayNoticeStatus()` · `website/src/hooks/useHolidayNotices.js` · referenced in `website/src/components/LandingPopup.jsx`

### EXPORT2162

`useHolidayNotices()` · `website/src/hooks/useHolidayNotices.js` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT2163

`default()` · `website/src/hooks/useOpenDays.js`

### EXPORT2164

`useOpenDays()` · `website/src/hooks/useOpenDays.js` · referenced in `website/src/components/LandingPopup.jsx`

### EXPORT2165

`default()` · `website/src/hooks/usePageTracking.js`

### EXPORT2166

`usePageTracking()` · `website/src/hooks/usePageTracking.js` · referenced in `website/src/App.jsx`

### EXPORT2167

`default()` · `website/src/hooks/usePrefersReducedMotion.js`

### EXPORT2168

`default()` · `website/src/hooks/useRouteSeo.js`

### EXPORT2169

`useRouteSeo()` · `website/src/hooks/useRouteSeo.js` · referenced in `website/src/App.jsx`

### EXPORT2170

`default()` · `website/src/hooks/useSalonFacts.js`

### EXPORT2171

`useSalonFacts()` · `website/src/hooks/useSalonFacts.js` · referenced in `website/src/components/MobileQuickActions.jsx`

### EXPORT2172

`formatDocumentTitle(title, absolute)` · `website/src/seo/documentTitle.js` · referenced in `website/src/hooks/useDocumentTitle.js`

### EXPORT2173

`canonicalPath(pathname)` · `website/src/seo/publicSeo.js`

### EXPORT2174

`faqSchemaFor(pathname, facts)` · `website/src/seo/publicSeo.js` · referenced in `website/scripts/prerender.mjs`

### EXPORT2175

`routeSeoFor(pathname)` · `website/src/seo/publicSeo.js` · referenced in `website/scripts/prerender.mjs`

### EXPORT2176

`salonFaqGroups(facts)` · `website/src/seo/publicSeo.js` · referenced in `website/src/components/pages/FAQPage.jsx`

### EXPORT2177

`stampHtml(template, options)` · `website/src/seo/publicSeo.js` · referenced in `website/scripts/prerender.mjs`

### EXPORT2178

`initializeAnalytics()` · `website/src/utils/analytics.js` · referenced in `website/src/components/CookieConsent.jsx`

### EXPORT2179

`trackEvent(category, action, label)` · `website/src/utils/analytics.js` · referenced in `website/src/components/LandingPopup.jsx`

### EXPORT2180

`trackPageView(path)` · `website/src/utils/analytics.js` · referenced in `website/src/hooks/usePageTracking.js`

### EXPORT2181

`bankHolidayMondayInWindow(events, now)` · `website/src/utils/bankHolidayWindow.js` · referenced in `website/src/components/LandingPopup.jsx`

### EXPORT2182

`fetchBankHolidayEvents(options)` · `website/src/utils/bankHolidayWindow.js` · referenced in `website/src/components/LandingPopup.jsx`

### EXPORT2183

`isInBankHolidayWindow(events, now)` · `website/src/utils/bankHolidayWindow.js`

### EXPORT2184

`goToBooking(source)` · `website/src/utils/booking.js` · referenced in `website/src/App.jsx`

### EXPORT2185

`closureLine(options, today)` · `website/src/utils/holidayNotice.js` · referenced in `website/src/components/OpenDaysCalendar.jsx`

### EXPORT2186

`formatHolidayDate(dateKey)` · `website/src/utils/holidayNotice.js` · referenced in `src/components/views/settings/HolidaySettings.tsx`

### EXPORT2187

`holidayCopy(notice)` · `website/src/utils/holidayNotice.js` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT2188

`isHolidayDate(notices, dateKey)` · `website/src/utils/holidayNotice.js` · referenced in `src/components/customer/booking/DateSelection.tsx`

### EXPORT2189

`londonDate(now)` · `website/src/utils/holidayNotice.js` · referenced in `ios/SmarterDog/BookingFlowModel.swift`

### EXPORT2190

`scheduleHolidayNotices(notices, today)` · `website/src/utils/holidayNotice.js` · referenced in `src/engine/holidayNotice.ts`

### EXPORT2191

`addDays(date, count)` · `website/src/utils/openDays.js` · referenced in `src/components/views/booking-workspace/slotFit.ts`

### EXPORT2192

`buildFullDays(rows)` · `website/src/utils/openDays.js` · referenced in `website/src/hooks/useOpenDays.js`

### EXPORT2193

`buildOverridesMap(rows)` · `website/src/utils/openDays.js` · referenced in `website/src/hooks/useOpenDays.js`

### EXPORT2194

`dayState(date, overridesByDate, fullDays)` · `website/src/utils/openDays.js` · referenced in `mcp/customerTools.ts`

### EXPORT2195

`defaultIsOpen(date)` · `website/src/utils/openDays.js` · referenced in `src/hooks/useReportsData.ts`

### EXPORT2196

`fromDateKey(key)` · `website/src/utils/openDays.js`

### EXPORT2197

`nextClosure(options)` · `website/src/utils/openDays.js` · referenced in `website/src/components/OpenDaysCalendar.jsx`

### EXPORT2198

`nextDaysFrom(start, count)` · `website/src/utils/openDays.js` · referenced in `website/src/components/OpenDaysCalendar.jsx`

### EXPORT2199

`planOpenDaysStrip(options)` · `website/src/utils/openDays.js` · referenced in `website/src/components/OpenDaysCalendar.jsx`

### EXPORT2200

`toDateKey(date)` · `website/src/utils/openDays.js` · referenced in `website/src/components/LandingPopup.jsx`

### EXPORT2201

`normalisePhoneE164UK(input)` · `website/src/utils/phone.js`

### EXPORT2202

`normalisePhoneLocalUK(input)` · `website/src/utils/phone.js`

### EXPORT2203

`validateEmail(email)` · `website/src/utils/validation.js`

### EXPORT2204

`validatePhone(phone)` · `website/src/utils/validation.js`
