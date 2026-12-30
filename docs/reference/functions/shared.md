# Shared Edge modules

[Handlers](edge.md) consume these helpers. Use the [export index](exports.md) for signatures. A module can also supply types or constants only.

### SHARED0001

**`agentContext`** · `supabase/functions/_shared/agentContext.ts`

Exports · `addCalendarDays`, `agentCalendar`, `bookEntryOutcome`, `contextHorizon`. Direct data references · none matched. Test · `supabase/functions/_shared/agentContext.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`.

### SHARED0002

**`agentDogMemory`** · `supabase/functions/_shared/agentDogMemory.ts`

Exports · `mergeDogMemory`, `parseDogMemory`. Direct data references · none matched. Test · `supabase/functions/_shared/agentDogMemory.test.ts`.

### SHARED0003

**`agentHelpers`** · `supabase/functions/_shared/agentHelpers.ts`

Exports · `isPositiveConfirm`. Direct data references · none matched. Test · `src/lib/ai/agentHelpers.test.ts`.

### SHARED0004

**`agentRisk`** · `supabase/functions/_shared/agentRisk.ts`

Exports · `canAutoBook`, `canAutoSend`, `classifyRisk`, `extractMissingFields`, `fallbackReplyForIntent`, `guessIntentFromText`, `humanNeededKind`, `isCancellationSpaceRequest`, `isChasing`, `isOutOfHoursRequest`, `isPortalTrouble`, `isServiceRecovery`, `isWalkInService`, `mergeAgentState`, `requiresHandoff`, `validateAppointmentTime`, `validateOpeningDay`. Direct data references · none matched. Test · `src/lib/ai/agentRisk.test.ts`, `src/lib/whatsapp/bookingEntryGate.test.ts`, `supabase/functions/whatsapp-send/__tests__/optOut.test.ts`.

### SHARED0005

**`agentStateConcurrency`** · `supabase/functions/_shared/agentStateConcurrency.ts`

Exports · `rebaseAgentPatch`. Direct data references · `dogs`. Test · `supabase/functions/_shared/agentStateConcurrency.test.ts`.

### SHARED0006

**`aiCreditAlert`** · `supabase/functions/_shared/aiCreditAlert.ts`

Exports · `isCreditExhausted`, `reportAiCreditExhausted`. Direct data references · none matched. Test · `supabase/functions/_shared/aiCreditAlert.test.ts`.

### SHARED0007

**`aiMessagingGate`** · `supabase/functions/_shared/aiMessagingGate.ts`

Exports · `decideAiMessagingSend`. Direct data references · none matched. Test · `supabase/functions/_shared/aiMessagingGate.test.ts`.

### SHARED0008

**`apns`** · `supabase/functions/_shared/apns.ts`

Exports · `apnsHost`, `buildApnsJwt`, `classifyApnsResponse`, `normaliseApnsEnvironment`, `normaliseApnsToken`, `normaliseBundleId`, `normalisePem`, `resetApnsTokenCacheForTests`, `sendApnsAlert`. Direct data references · none matched. Test · `src/security/edgeReliabilityContracts.test.ts`, `supabase/functions/_shared/apns.test.ts`, `supabase/functions/_shared/recipients.test.ts`, `supabase/functions/apns-send/handler.test.ts`, `supabase/functions/notify-staff/handler.test.ts`.

### SHARED0009

**`apnsChannel`** · `supabase/functions/_shared/apnsChannel.ts`

Exports · `apnsTokenIsFresh`, `freshApnsTokens`, `iosPushEnabled`. Direct data references · none matched. Test · `supabase/functions/_shared/apnsChannel.test.ts`.

### SHARED0010

**`authManifest`** · `supabase/functions/_shared/authManifest.ts`

Exports · `authFor`, `edgeFunctionNames`, `familyFor`, `functionsInFamily`. Direct data references · none matched. Test · `src/security/edgeFunctionAuthContract.test.ts`, `src/security/edgeFunctionAuthContractCi.test.ts`, `supabase/functions/_shared/authContracts.test.ts`.

### SHARED0011

**`awaitingReply`** · `supabase/functions/_shared/awaitingReply.ts`

Exports · `awaitingReplyCutoff`, `customerWroteLast`, `isAwaitingReply`. Direct data references · none matched. Test · `src/components/dashboard/RightWorkflowSidebar.component.test.jsx`, `src/components/dashboard/tone/inbox.test.ts`, `src/components/views/today/today.component.test.jsx`, `src/engine/awaitingReply.test.ts`, `src/test/uxRefinements.component.test.jsx`.

### SHARED0012

**`bookingEntry`** · `supabase/functions/_shared/bookingEntry.ts`

Exports · `bookingEntryInteractive`. Direct data references · none matched. Test · `supabase/functions/_shared/bookingEntry.test.ts`.

### SHARED0013

**`broadcast`** · `supabase/functions/_shared/broadcast.ts`

Exports · `buildRepByHuman`, `pickChannelWaSms`, `renderMessage`. Direct data references · none matched. Test · `src/components/modals/day-closure/BroadcastMessageModal.component.test.jsx`, `src/security/reconfirmedStatusRegression.test.ts`, `src/supabase/hooks/useStaffMessaging.test.ts`, `supabase/functions/_shared/broadcast.test.ts`.

### SHARED0014

**`calendar-auth`** · `supabase/functions/_shared/calendar-auth.ts`

Exports · `validateFeedToken`. Direct data references · `calendar_feed_tokens`. Test · no direct test reference located.

### SHARED0015

**`cancelReasons`** · `supabase/functions/_shared/cancelReasons.ts`

Exports · not determined. Direct data references · none matched. Test · `src/lib/whatsapp/rescheduleCancelReason.test.ts`, `src/security/staffRescheduleCancelReason.test.ts`.

### SHARED0016

**`capacity`** · `supabase/functions/_shared/capacity.ts`

Exports · `canBookSlot`, `computeSlotCapacities`, `findGroupedSlots`, `getBookableSeatCount`, `getMaxSeatsForSlot`, `getSeatStatesForSlot`, `getSeatsNeeded`, `getSeatsUsed`, `getSeatsUsedMap`, `hasLargeDog`, `isEarlyCloseActive`. Direct data references · none matched. Test · `e2e/adaptive-layout.spec.ts`, `ios/AuthCoreTests/CapacityParityTests.swift`, `src/components/booking/BookingCardNew.component.test.jsx`, `src/components/booking/SlotGrid.component.test.jsx`, `src/components/booking/SlotRowMenu.component.test.jsx`.

### SHARED0017

**`captureFault`** · `supabase/functions/_shared/captureFault.ts`

Exports · `buildEnvelope`, `buildHeartbeatEnvelope`, `captureFault`, `parseDsn`, `sendHeartbeat`, `shouldReport`. Direct data references · none matched. Test · `supabase/functions/_shared/captureFault.test.ts`.

### SHARED0018

**`channelPolicy`** · `supabase/functions/_shared/channelPolicy.ts`

Exports · `blockReason`, `blockText`, `canSendMarketing`, `isSmsCapableNumber`, `operationalChannelAvailable`. Direct data references · none matched. Test · `src/security/moduleBoundaries.test.ts`, `supabase/functions/_shared/channelPolicy.test.ts`.

### SHARED0019

**`closedDay`** · `supabase/functions/_shared/closedDay.ts`

Exports · `isDayClosed`. Direct data references · `day_settings`. Test · `src/engine/closedDay.test.ts`, `supabase/functions/_shared/closedDay.test.ts`.

### SHARED0020

**`collectionFallback`** · `supabase/functions/_shared/collectionFallback.ts`

Exports · `chaseFailedCollectionNotice`, `collectionSmsText`, `planCollectionFallback`. Direct data references · `whatsapp_conversations`, `whatsapp_messages`. Test · `supabase/functions/_shared/collectionFallback.test.ts`.

### SHARED0021

**`confirmButtons`** · `supabase/functions/_shared/confirmButtons.ts`

Exports · `buildConfirmButtonsMetaBody`, `runConfirmButtons`, `toMetaTo`, `validateConfirmButtonsBody`, `yesLabelFor`. Direct data references · `whatsapp_booking_actions`, `whatsapp_conversations`. Test · `src/lib/ai/confirmButtons.test.ts`, `src/security/supabaseSecurityReview.test.ts`.

### SHARED0022

**`cors`** · `supabase/functions/_shared/cors.ts`

Exports · `buildAllowedOrigins`, `buildCorsHeaders`. Direct data references · none matched. Test · `supabase/functions/_shared/authContracts.test.ts`, `supabase/functions/_shared/cors.test.ts`.

### SHARED0023

**`customerName`** · `supabase/functions/_shared/customerName.ts`

Exports · `greetingName`, `isPlaceholderName`, `realFirstName`. Direct data references · none matched. Test · `src/components/dashboard/DeliveryFailuresCard.component.test.jsx`, `src/components/modals/send-reminder/bookingToReminderRow.test.js`, `src/components/views/booking-workspace/BookingActionsPane.component.test.jsx`, `src/components/views/booking-workspace/BookingPane.component.test.jsx`, `src/components/views/booking-workspace/bookingComposerModel.test.js`.

### SHARED0024

**`deliveryStatus`** · `supabase/functions/_shared/deliveryStatus.ts`

Exports · `metaFailureSummary`, `notificationLogPatchForStatus`, `shouldAdvanceWhatsAppStatus`. Direct data references · none matched. Test · `src/lib/whatsapp/deliveryStatus.test.ts`, `src/security/edgeReliabilityContracts.test.ts`, `supabase/tests/242_notification_log_meta_failed_reconciliation.test.sql`.

### SHARED0025

**`denialCopy`** · `supabase/functions/_shared/denialCopy.ts`

Exports · `canRetryAnotherTime`, `friendlyDenialMessage`, `mapDenialReason`. Direct data references · none matched. Test · `src/lib/whatsapp/denialCopyParity.test.ts`.

### SHARED0026

**`deviceTokens`** · `supabase/functions/_shared/deviceTokens.ts`

Exports · `loadDeviceTokensForHuman`, `sendableDeviceTokens`. Direct data references · `device_tokens`, `humans`. Test · `supabase/functions/_shared/deviceTokens.test.ts`.

### SHARED0027

**`email`** · `supabase/functions/_shared/email.ts`

Exports · `emailParts`, `sendEmail`, `sendEmailDetailed`. Direct data references · none matched. Test · `e2e-bootprobe/boot-request-order.spec.ts`, `ios/AuthCoreTests/AuthFlowTests.swift`, `ios/AuthCoreTests/StaffPushTests.swift`, `mcp/booking.test.ts`, `mcp/oauth.test.ts`.

### SHARED0028

**`emailHtml`** · `supabase/functions/_shared/emailHtml.ts`

Exports · `escapeHtml`, `portalUrlFrom`, `renderEmailHtml`. Direct data references · none matched. Test · `supabase/functions/_shared/email.test.ts`, `supabase/functions/_shared/emailHtml.test.ts`.

### SHARED0029

**`emergencyRebookingDelivery`** · `supabase/functions/_shared/emergencyRebookingDelivery.ts`

Exports · `emergencyAttemptHooks`, `emergencyStatusAction`, `generateInvitationToken`, `hashInvitationToken`, `isEmergencyAttempt`, `isInvitationToken`, `isValidEmergencyAttempt`, `isValidEmergencySmsAttempt`, `rebookLink`, `redactInvitationLinks`. Direct data references · `emergency_rebooking_delivery`. Test · `supabase/functions/_shared/emergencyRebookingDelivery.test.ts`, `supabase/functions/emergency-rebooking-notify/dispatch.test.ts`.

### SHARED0030

**`flowBooking`** · `supabase/functions/_shared/flowBooking.ts`

Exports · `addDays`, `addonOptions`, `allocationIsImmediate`, `availableDateOptions`, `availableGroupDateOptions`, `availableSlotOptions`, `bookingGroupSummary`, `bookingRef`, `bookingSummary`, `confirmBooking`, `confirmGroupBooking`, `formatDateLong`, `groupAllocations`, `groupSlotOptions`, `isBookableOnline`, `listPetOptions`, `petOptions`, `sanitizeDayOverrides`, `serviceName`, `serviceOptions`, `slotOptions`, `toDateStr`. Direct data references · none matched. Test · `src/lib/whatsapp/flowBooking.test.ts`.

### SHARED0031

**`flowCrypto`** · `supabase/functions/_shared/flowCrypto.ts`

Exports · `decryptFlowRequest`, `encryptFlowResponse`, `verifyFlowSignature`. Direct data references · none matched. Test · `src/lib/whatsapp/flowCrypto.test.ts`.

### SHARED0032

**`flowMessage`** · `supabase/functions/_shared/flowMessage.ts`

Exports · `buildFlowMetaBody`, `validateFlowMessageParams`. Direct data references · none matched. Test · `src/lib/whatsapp/flowMessage.test.ts`.

### SHARED0033

**`format`** · `supabase/functions/_shared/format.ts`

Exports · `formatDateLong`, `formatDateShort`, `formatTime`, `joinNames`, `sanitise`. Direct data references · none matched. Test · `ios/AuthCoreTests/BookingAvailabilityTests.swift`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/vercelRuntime.test.ts`, `scripts/release/migration-security.test.mjs`.

### SHARED0034

**`http`** · `supabase/functions/_shared/http.ts`

Exports · `fetchWithTimeout`. Direct data references · none matched. Test · `mcp/booking.test.ts`, `mcp/consentPage.test.ts`, `mcp/customerTools.test.ts`, `mcp/oauth.test.ts`, `mcp/vercelRuntime.test.ts`.

### SHARED0035

**`ics-generator`** · `supabase/functions/_shared/ics-generator.ts`

Exports · `addMinutesToSlot`, `escapeIcsText`, `foldLine`, `formatIcsDateTime`, `formatIcsUtcTimestamp`, `generateVEvent`, `mapStatus`, `wrapCalendar`. Direct data references · none matched. Test · no direct test reference located.

### SHARED0036

**`inboundMessage`** · `supabase/functions/_shared/inboundMessage.ts`

Exports · `extractInboundMedia`, `extractMessageText`, `flowCompletionRef`, `isFlowCompletion`, `mediaFileExtension`, `mediaTooLargeToStore`, `reactionFields`. Direct data references · none matched. Test · `src/lib/ai/inboundMessage.test.ts`.

### SHARED0037

**`internalInvoker`** · `supabase/functions/_shared/internalInvoker.ts`

Exports · `createInternalInvoker`. Direct data references · none matched. Test · `src/security/edgeReliabilityContracts.test.ts`, `supabase/functions/_shared/internalInvoker.test.ts`.

### SHARED0038

**`log`** · `supabase/functions/_shared/log.ts`

Exports · `buildLine`, `createLogger`, `isRequestId`, `redact`, `resolveRequestId`. Direct data references · none matched. Test · `e2e-bootprobe/boot-request-order.spec.ts`, `e2e/unfolded-staff.spec.ts`, `e2e/viewport-continuity.spec.ts`, `ios/AuthCoreTests/StaffDayTests.swift`, `mcp/booking.test.ts`.

### SHARED0039

**`manageBooking`** · `supabase/functions/_shared/manageBooking.ts`

Exports · `buildRescheduleInitialState`, `formatVisitWhen`, `groupUpcomingBookings`, `isInsideManageCutoff`, `isManageActionBlocked`, `joinNames`, `manageRowId`, `parseManageRowId`, `salonToday`, `serviceName`, `summariseVisit`, `visitStartInstant`. Direct data references · none matched. Test · `src/lib/whatsapp/manageBooking.test.ts`.

### SHARED0040

**`optOut`** · `supabase/functions/_shared/optOut.ts`

Exports · `decideOptOutSend`, `isOptOutRequest`, `phoneMatchKey`, `phoneMatchPattern`, `ukNationalDigits`, `ukPhoneMatchPattern`. Direct data references · none matched. Test · `supabase/functions/_shared/optOut.test.ts`, `supabase/functions/notify-booking-cancelled/__tests__/delivery.test.ts`, `supabase/tests/244_whatsapp_number_opt_out.test.sql`.

### SHARED0041

**`pipelineHealth`** · `supabase/functions/_shared/pipelineHealth.ts`

Exports · `buildPipelineHealthLine`, `parsePipelineHealthCounts`, `pipelineHealthIsClean`. Direct data references · none matched. Test · `supabase/functions/_shared/pipelineHealth.test.ts`.

### SHARED0042

**`recipients`** · `supabase/functions/_shared/recipients.ts`

Exports · `bookingCancellationSkipReason`, `bookingConfirmationSkipReason`, `channelAvailableFor`, `fetchHumansByIds`, `pickChannel`, `recipientIdsForBooking`, `reportStaffRescheduleReplacement`, `resolveConfirmationChannel`, `staffRescheduleReplacementWarning`. Direct data references · `humans`. Test · `ios/AuthCoreTests/StaffDayActionsTests.swift`, `src/components/modals/booking-detail/DeliveryFailureCard.component.test.jsx`, `src/components/modals/collection-notice/CollectionNoticeModal.component.test.jsx`, `src/components/modals/day-closure/BroadcastMessageModal.component.test.jsx`, `src/engine/bookingConfirmation.test.ts`.

### SHARED0043

**`reminderConfirmation`** · `supabase/functions/_shared/reminderConfirmation.ts`

Exports · `detectReplyConfirmation`, `hasConfirmationBlocker`, `latestReplyConfirmation`. Direct data references · none matched. Test · `src/lib/whatsapp/reminderConfirmReply.test.ts`.

### SHARED0044

**`reminderPush`** · `supabase/functions/_shared/reminderPush.ts`

Exports · `interpretApnsSend`, `postApnsSend`, `reminderPushBody`, `reminderPushBookingId`, `reminderPushConfirmTarget`. Direct data references · none matched. Test · `supabase/functions/_shared/reminderPush.test.ts`.

### SHARED0045

**`salonConstants`** · `supabase/functions/_shared/salonConstants.ts`

Exports · `bookedOrNullStatusOr`, `buildSlotGrid`, `isActiveBooking`, `isServiceAllowedForSize`, `keepingNullStatusOr`, `occupyingStatusOr`, `priceLabel`, `priceString`, `slotLabel`. Direct data references · none matched. Test · `src/constants/salon.test.ts`, `src/engine/occupancy.test.ts`, `src/engine/reminderStatusFilter.test.ts`, `src/lib/reminders/reminderTemplateWiring.test.js`, `src/lib/whatsapp/capacityParity.test.ts`.

### SHARED0046

**`sendIdentity`** · `supabase/functions/_shared/sendIdentity.ts`

Exports · `checkSendIdentity`, `observeSendIdentity`. Direct data references · `humans`, `whatsapp_conversations`, `whatsapp_drafts`. Test · `supabase/functions/_shared/sendIdentity.test.ts`.

### SHARED0047

**`sendOutcome`** · `supabase/functions/_shared/sendOutcome.ts`

Exports · `classifyProviderResponse`, `failedSendMayHaveGone`, `isUnknownOutcomeBody`, `isUnknownOutcomeLogMessage`, `sendCallMayHaveGone`, `unknownOutcomeLogMessage`. Direct data references · none matched. Test · `supabase/functions/_shared/sendOutcome.test.ts`.

### SHARED0048

**`slackAlertThresholds`** · `supabase/functions/_shared/slackAlertThresholds.ts`

Exports · not determined. Direct data references · none matched. Test · no direct test reference located.

### SHARED0049

**`slackAlertWindow`** · `supabase/functions/_shared/slackAlertWindow.ts`

Exports · `decidePosting`, `isQueuedAlertStale`, `isWithinPostingWindow`, `londonDatePlus`, `londonWallClock`, `qualifiesForImmediatePost`. Direct data references · none matched. Test · `supabase/functions/_shared/slackAlertWindow.test.ts`.

### SHARED0050

**`slackMessage`** · `supabase/functions/_shared/slackMessage.ts`

Exports · `alertBookingDate`, `alertBookingId`, `alertConversationId`, `bookingLink`, `buildAlertBody`, `buildAlertText`, `buildDedupeKey`, `conversationLink`, `describeDog`, `summaryShape`. Direct data references · none matched. Test · `supabase/functions/_shared/slackMessage.test.ts`.

### SHARED0051

**`smsDelivery`** · `supabase/functions/_shared/smsDelivery.ts`

Exports · `applySmsStatus`, `classifyTwilioStatus`, `describeTwilioError`, `essentialKind`, `shouldApplyStatus`, `smsFailureLine`. Direct data references · `notification_log`, `salon_todos`, `whatsapp_conversations`, `whatsapp_messages`. Test · `supabase/functions/_shared/smsDelivery.test.ts`.

### SHARED0052

**`smsStop`** · `supabase/functions/_shared/smsStop.ts`

Exports · `isRecipientUnsubscribed`, `isSmsOptedOutOnNumber`, `recordSmsStop`. Direct data references · `humans`. Test · `supabase/functions/_shared/smsStop.test.ts`.

### SHARED0053

**`squareClient`** · `supabase/functions/_shared/squareClient.ts`

Exports · `createSquarePayment`, `depositsEnabled`, `refundSquarePayment`, `squareApiBase`, `squareConfigured`. Direct data references · none matched. Test · `supabase/functions/_shared/squareClient.test.ts`.

### SHARED0054

**`squareDepositRefund`** · `supabase/functions/_shared/squareDepositRefund.ts`

Exports · `executeDepositRefund`. Direct data references · `begin_square_deposit_refund`, `settle_square_deposit_refund`. Test · no direct test reference located.

### SHARED0055

**`squareSignature`** · `supabase/functions/_shared/squareSignature.ts`

Exports · `computeSquareSignature`, `isValidSquareSignature`. Direct data references · none matched. Test · `supabase/functions/_shared/authContracts.test.ts`, `supabase/functions/_shared/squareSignature.test.ts`, `supabase/functions/square-deposit-webhook/handler.test.ts`.

### SHARED0056

**`squareTerminal`** · `supabase/functions/_shared/squareTerminal.ts`

Exports · `cancelReasonFromError`, `cancelTerminalCheckout`, `createTerminalCheckout`, `formatCancelError`, `getTerminalCheckout`, `isExpiredAttempt`, `isTimedOutAttempt`, `terminalConfigured`, `terminalDeviceId`, `terminalEnabled`, `verifiedTerminalPayment`. Direct data references · none matched. Test · `src/components/views/today/stack/checkoutTerminal.component.test.jsx`, `src/components/views/today/stack/dayStack.component.test.jsx`, `src/engine/squareTerminal.test.ts`, `supabase/functions/_shared/squareTerminal.test.ts`, `supabase/functions/square-terminal/handler.test.ts`.

### SHARED0057

**`staffCollectionClaim`** · `supabase/functions/_shared/staffCollectionClaim.ts`

Exports · `withStaffCollectionClaim`. Direct data references · `claim_staff_collection_notice`, `settle_staff_collection_notice`. Test · `supabase/functions/_shared/staffCollectionClaim.test.ts`.

### SHARED0058

**`staffFollowUp`** · `supabase/functions/_shared/staffFollowUp.ts`

Exports · `customerDisplayName`, `followUpTodoText`, `isStopReason`, `raiseFollowUpTodo`. Direct data references · `humans`, `salon_todos`. Test · `src/lib/whatsapp/staffFollowUp.test.ts`, `supabase/functions/_shared/smsDelivery.test.ts`, `supabase/functions/_shared/smsStop.test.ts`, `supabase/tests/238_whatsapp_follow_up_todo.test.sql`.

### SHARED0059

**`staffPush`** · `supabase/functions/_shared/staffPush.ts`

Exports · `buildStaffApnsMessage`, `buildStaffPushMessage`, `isStaffEventType`, `reconcilePushDeliveries`, `selectApnsRecipients`, `selectRecipients`. Direct data references · none matched. Test · `src/engine/staffApnsPush.test.ts`, `src/lib/push/staffPush.test.ts`, `supabase/functions/_shared/staffPush.test.ts`, `supabase/functions/notify-staff/handler.test.ts`.

### SHARED0060

**`statefulDb`** · `supabase/functions/_shared/testSupport/statefulDb.ts`

Exports · `fake`. Direct data references · `humans`, `salon_todos`. Test · `supabase/functions/_shared/smsDelivery.test.ts`, `supabase/functions/twilio-status/__tests__/handler.test.ts`.

### SHARED0061

**`templates`** · `supabase/functions/_shared/templates.ts`

Exports · `mapMetaStatus`, `mapTemplateStatusEvent`, `normaliseCategory`, `normaliseTemplateLanguage`, `parseTemplateStatusEvent`. Direct data references · none matched. Test · `src/components/modals/human-card/WhatsAppStopNotice.component.test.jsx`, `src/components/views/inbox/describeSendFailure.test.ts`, `src/components/views/inbox/thread/ComposePanel.component.test.jsx`, `src/components/views/inbox/thread/NumberStoppedBanner.component.test.jsx`, `src/components/views/inbox/thread/messageContent.test.ts`.

### SHARED0062

**`twilio`** · `supabase/functions/_shared/twilio.ts`

Exports · `normaliseUkPhone`, `sendSms`, `sendSmsBoolean`, `sendWhatsApp`, `sendWhatsAppBoolean`. Direct data references · none matched. Test · `src/security/edgeReliabilityContracts.test.ts`, `src/supabase/hooks/useCustomerAuth.component.test.jsx`, `supabase/functions/_shared/twilio.test.ts`, `supabase/functions/_shared/twilioStatusCallback.test.ts`, `supabase/functions/notify-booking-cancelled/__tests__/delivery.test.ts`.

### SHARED0063

**`twilioDelivery`** · `supabase/functions/_shared/twilioDelivery.ts`

Exports · `isDeliveryUnconfirmed`, `notificationLogPatchForTwilioWhatsApp`. Direct data references · none matched. Test · `supabase/functions/_shared/twilioDelivery.test.ts`.

### SHARED0064

**`twilioSignature`** · `supabase/functions/_shared/twilioSignature.ts`

Exports · `computeTwilioSignature`, `isValidTwilioSignature`. Direct data references · none matched. Test · `supabase/functions/_shared/twilioSignature.test.ts`, `supabase/functions/twilio-status/__tests__/handler.test.ts`.

### SHARED0065

**`webhook-auth`** · `supabase/functions/_shared/webhook-auth.ts`

Exports · `isAuthorizedWebhook`, `timingSafeEqualHeader`. Direct data references · none matched. Test · no direct test reference located.

### SHARED0066

**`webpush`** · `supabase/functions/_shared/webpush.ts`

Exports · `base64UrlToUint8Array`, `buildVapidJwt`, `encryptPayload`, `sendWebPush`, `uint8ArrayToBase64Url`. Direct data references · none matched. Test · `src/lib/push/webpush.test.ts`, `supabase/functions/notify-staff/handler.test.ts`, `supabase/tests/266_device_tokens_rls.test.sql`.

### SHARED0067

**`webpush.proof`** · `supabase/functions/_shared/webpush.proof.ts`

Exports · not determined. Direct data references · none matched. Test · no direct test reference located.

### SHARED0068

**`whatsappMedia`** · `supabase/functions/_shared/whatsappMedia.ts`

Exports · `fetchAndStoreInboundMedia`. Direct data references · `whatsapp_messages`. Test · no direct test reference located.
