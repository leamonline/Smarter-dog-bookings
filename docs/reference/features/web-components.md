# Browser screens, modals and supporting components

[System map](../README.md) · [Actions and rules](../business-rules.md)

Use the surface guide for ordered behaviour. These are bindings and static references, including previews, declarations and lazy imports. Actions, data and error markers belong to the source module and can be shared by several views. A reference does not guarantee a render. Where mounting is unclear the status is **Unknown** pending navigation under the relevant role and switches.

### UI0001

**`src/App.jsx / App`** · `src/App.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/index.jsx`. Module actions · `addDog`, `addEventListener`, `addHuman`, `fetchBookingForVisit`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleOpenBooking`, `handleOpenClosureVisit`, `handleRemove`, `handleUpdate`, `loadErrors`, `onAdd`, `onAddDog`, `onAddHuman`, `onCloseDogProfile`. Data · delegated or no literal data object found. State and failure indicators · `authError`, `authLoading`, `bookingsError`, `bookingsLoading`, `dataError`, `dismissError`, `error`, `isOffline`. Local flags · `VITE_STAFF_SAMPLE_PREVIEW`. Test references · `src/appShell.test.ts`, `src/components/views/inbox/conversation-list/ConversationListItem.component.test.jsx`, `src/components/views/inbox/thread/MessageBubble.component.test.jsx`, `src/lib/ai/agentRisk.test.ts`, `src/routing/todayLanding.test.ts`.

### UI0002

**`src/App.jsx / AuthedApp`** · `src/App.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addEventListener`, `addHuman`, `fetchBookingForVisit`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleOpenBooking`, `handleOpenClosureVisit`, `handleRemove`, `handleUpdate`, `loadErrors`, `onAdd`, `onAddDog`, `onAddHuman`, `onCloseDogProfile`. Data · delegated or no literal data object found. State and failure indicators · `authError`, `authLoading`, `bookingsError`, `bookingsLoading`, `dataError`, `dismissError`, `error`, `isOffline`. Local flags · `VITE_STAFF_SAMPLE_PREVIEW`. Test references · no direct test reference located.

### UI0003

**`src/App.jsx / LoginPage`** · `src/App.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addEventListener`, `addHuman`, `fetchBookingForVisit`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleOpenBooking`, `handleOpenClosureVisit`, `handleRemove`, `handleUpdate`, `loadErrors`, `onAdd`, `onAddDog`, `onAddHuman`, `onCloseDogProfile`. Data · delegated or no literal data object found. State and failure indicators · `authError`, `authLoading`, `bookingsError`, `bookingsLoading`, `dataError`, `dismissError`, `error`, `isOffline`. Local flags · `VITE_STAFF_SAMPLE_PREVIEW`. Test references · `src/components/auth/LoginPage.component.test.jsx`.

### UI0004

**`src/App.jsx / StaffAccessDeniedPage`** · `src/App.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addEventListener`, `addHuman`, `fetchBookingForVisit`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleOpenBooking`, `handleOpenClosureVisit`, `handleRemove`, `handleUpdate`, `loadErrors`, `onAdd`, `onAddDog`, `onAddHuman`, `onCloseDogProfile`. Data · delegated or no literal data object found. State and failure indicators · `authError`, `authLoading`, `bookingsError`, `bookingsLoading`, `dataError`, `dismissError`, `error`, `isOffline`. Local flags · `VITE_STAFF_SAMPLE_PREVIEW`. Test references · no direct test reference located.

### UI0005

**`src/CustomerApp.jsx / BookingWizard`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`.

### UI0006

**`src/CustomerApp.jsx / CustomerApp`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/index.jsx`. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/lib/sentry.test.js`.

### UI0007

**`src/CustomerApp.jsx / CustomerAppContent`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`.

### UI0008

**`src/CustomerApp.jsx / CustomerAuthedApp`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`.

### UI0009

**`src/CustomerApp.jsx / CustomerDashboard`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/CustomerDashboard.bookAgain.component.test.jsx`, `src/components/customer/CustomerDashboard.breachBanner.component.test.jsx`, `src/components/customer/CustomerDashboard.nextAppointment.component.test.jsx`.

### UI0010

**`src/CustomerApp.jsx / CustomerRoutes`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`.

### UI0011

**`src/CustomerApp.jsx / EmergencyRebookPage`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/rebook/EmergencyRebookPage.component.test.tsx`.

### UI0012

**`src/CustomerApp.jsx / JoinThePackOnboarding`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.referral.component.test.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.validation.component.test.jsx`.

### UI0013

**`src/CustomerApp.jsx / JoinThePackWelcome`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`.

### UI0014

**`src/CustomerApp.jsx / PendingApprovalGate`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/onboarding/PendingApprovalGate.component.test.jsx`.

### UI0015

**`src/CustomerApp.jsx / ProfileGate`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/security/legalRiskTranche1Migration.test.ts`.

### UI0016

**`src/CustomerApp.jsx / SetPasswordGate`** · `src/CustomerApp.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelChangePassword`, `onChangePassword`, `onCheckPhone`, `onComplete`, `onDismissPasswordWarning`, `onRefresh`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSignOut`, `onStart`, `onVerifyOtp`, `openChangePassword`, `sendOtp`, `useCustomerAuth`, `useCustomerProfileGate`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/onboarding/SetPasswordGate.component.test.jsx`.

### UI0017

**`src/components/CustomerUnavailablePage.jsx / CustomerUnavailablePage`** · `src/components/CustomerUnavailablePage.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/index.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/CustomerUnavailablePage.component.test.jsx`.

### UI0018

**`src/components/StaffCare.jsx / StaffCare`** · `src/components/StaffCare.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`, `src/components/modals/DogCardModal.jsx`, `src/components/modals/new-booking/DogSearchSection.jsx`, `src/components/views/booking-workspace/BookingActionsPane.jsx`, `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`. Module actions · `removeCare`, `setBusy`, `setConfirm`, `setFailed`, `useStaffDogCare`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `setFailed`. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/CareReview.component.test.jsx`.

### UI0019

**`src/components/StaffMisconfiguredPage.jsx / StaffMisconfiguredPage`** · `src/components/StaffMisconfiguredPage.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/index.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`. Test references · no direct test reference located.

### UI0020

**`src/components/StaffSearch.tsx / SearchDialog`** · `src/components/StaffSearch.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onOpenBooking`, `onOpenDog`, `onOpenHuman`, `onOpenRemoteBooking`, `setQuery`, `useDialogViewport`, `useStaffAppData`, `useStaffRecents`, `useStaffSearch`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/StaffSearch.component.test.tsx`.

### UI0021

**`src/components/StaffSearch.tsx / StaffSearch`** · `src/components/StaffSearch.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `onOpenBooking`, `onOpenDog`, `onOpenHuman`, `onOpenRemoteBooking`, `setQuery`, `useDialogViewport`, `useStaffAppData`, `useStaffRecents`, `useStaffSearch`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/StaffSearch.component.test.tsx`.

### UI0022

**`src/components/auth/CustomerLoginPage.jsx / CustomerLoginPage`** · `src/components/auth/CustomerLoginPage.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `addEventListener`, `cancelAnimationFrame`, `handleForgotPassword`, `handlePasswordSubmit`, `handlePhoneSubmit`, `handleResendOtp`, `handleStartSignup`, `handleUseDifferentNumber`, `handleVerifyOtp`, `onCheckPhone`, `onError`, `onExpire`, `onResetOtp`, `onSendOtp`, `onSignInWithPassword`, `onSuccess`. Data · delegated or no literal data object found. State and failure indicators · `captchaError`, `configError`, `disabled`, `error`, `localError`, `onError`, `setLocalError`. Local flags · none identified locally. Test references · `src/CustomerApp.loading.component.test.jsx`, `src/components/auth/CustomerLoginPage.component.test.jsx`, `src/components/auth/CustomerLoginPage.resend.component.test.jsx`.

### UI0023

**`src/components/auth/DogSilhouetteScatter.jsx / DogSilhouetteScatter`** · `src/components/auth/DogSilhouetteScatter.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/auth/CustomerLoginPage.jsx`, `src/components/auth/LoginPage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0024

**`src/components/auth/LoginPage.jsx / CaptchaUnavailable`** · `src/components/auth/LoginPage.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleResetPassword`, `handleSubmit`, `onError`, `onExpire`, `onSignIn`, `onSuccess`, `requestPasswordReset`, `setEmail`, `setForgotMode`, `setLocalError`, `setPassword`, `setResetEmail`, `setResetError`, `setResetSending`, `setResetSent`, `setSubmitting`. Data · delegated or no literal data object found. State and failure indicators · `configError`, `disabled`, `error`, `isOffline`, `localError`, `onError`, `resetError`, `setLocalError`. Local flags · none identified locally. Test references · `src/components/auth/LoginPage.component.test.jsx`.

### UI0025

**`src/components/auth/LoginPage.jsx / LoginPage`** · `src/components/auth/LoginPage.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `handleResetPassword`, `handleSubmit`, `onError`, `onExpire`, `onSignIn`, `onSuccess`, `requestPasswordReset`, `setEmail`, `setForgotMode`, `setLocalError`, `setPassword`, `setResetEmail`, `setResetError`, `setResetSending`, `setResetSent`, `setSubmitting`. Data · delegated or no literal data object found. State and failure indicators · `configError`, `disabled`, `error`, `isOffline`, `localError`, `onError`, `resetError`, `setLocalError`. Local flags · none identified locally. Test references · `src/components/auth/LoginPage.component.test.jsx`.

### UI0026

**`src/components/auth/LoginPage.jsx / PortalShell`** · `src/components/auth/LoginPage.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleResetPassword`, `handleSubmit`, `onError`, `onExpire`, `onSignIn`, `onSuccess`, `requestPasswordReset`, `setEmail`, `setForgotMode`, `setLocalError`, `setPassword`, `setResetEmail`, `setResetError`, `setResetSending`, `setResetSent`, `setSubmitting`. Data · delegated or no literal data object found. State and failure indicators · `configError`, `disabled`, `error`, `isOffline`, `localError`, `onError`, `resetError`, `setLocalError`. Local flags · none identified locally. Test references · `src/components/auth/LoginPage.component.test.jsx`.

### UI0027

**`src/components/auth/ResetPasswordPage.jsx / ResetPasswordPage`** · `src/components/auth/ResetPasswordPage.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/index.jsx`. Module actions · `handleSubmit`, `onAuthStateChange`, `setConfirm`, `setDone`, `setEmail`, `setError`, `setExpired`, `setPassword`, `setReady`, `setSaving`, `setTimeout`, `updatePassword`, `useDocumentTitle`, `useStaffAuthActions`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/auth/ResetPasswordPage.component.test.jsx`.

### UI0028

**`src/components/booking/BlockedSeatCell.jsx / BlockedSeatCell`** · `src/components/booking/BlockedSeatCell.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0029

**`src/components/booking/BookingCardNew.jsx / AlertsPopover`** · `src/components/booking/BookingCardNew.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addEventListener`, `cancelLabel`, `confirmLabel`, `fetchHumanById`, `handleCardClick`, `markPaid`, `onAdd`, `onAddHuman`, `onBookAgain`, `onConfirm`, `onDown`, `onDragEnd`, `onDragStart`, `onKey`, `onOpenDog`, `onOpenHuman`. Data · delegated or no literal data object found. State and failure indicators · `deliveryFailure`, `error`, `useBookingDeliveryFailure`. Local flags · none identified locally. Test references · `src/components/booking/BookingCardNew.component.test.jsx`, `src/components/booking/BookingCardNew.deliveryWiring.component.test.jsx`, `src/components/booking/BookingCardNew.statusResult.component.test.jsx`.

### UI0030

**`src/components/booking/BookingCardNew.jsx / BookingCardNew`** · `src/components/booking/BookingCardNew.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`, `src/components/layout/ClosedDayView.jsx`. Module actions · `addEventListener`, `cancelLabel`, `confirmLabel`, `fetchHumanById`, `handleCardClick`, `markPaid`, `onAdd`, `onAddHuman`, `onBookAgain`, `onConfirm`, `onDown`, `onDragEnd`, `onDragStart`, `onKey`, `onOpenDog`, `onOpenHuman`. Data · delegated or no literal data object found. State and failure indicators · `deliveryFailure`, `error`, `useBookingDeliveryFailure`. Local flags · none identified locally. Test references · `src/components/booking/BookingCardNew.component.test.jsx`, `src/components/booking/BookingCardNew.deliveryWiring.component.test.jsx`, `src/components/booking/BookingCardNew.statusResult.component.test.jsx`, `src/components/layout/ClosedDayView.component.test.jsx`, `src/supabase/hooks/useBookings.component.test.jsx`.

### UI0031

**`src/components/booking/BookingCardNew.jsx / BookingDetailModal`** · `src/components/booking/BookingCardNew.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `addEventListener`, `cancelLabel`, `confirmLabel`, `fetchHumanById`, `handleCardClick`, `markPaid`, `onAdd`, `onAddHuman`, `onBookAgain`, `onConfirm`, `onDown`, `onDragEnd`, `onDragStart`, `onKey`, `onOpenDog`, `onOpenHuman`. Data · delegated or no literal data object found. State and failure indicators · `deliveryFailure`, `error`, `useBookingDeliveryFailure`. Local flags · none identified locally. Test references · `src/components/booking/BookingCardNew.component.test.jsx`, `src/components/booking/BookingCardNew.deliveryWiring.component.test.jsx`, `src/components/booking/BookingCardNew.statusResult.component.test.jsx`, `src/components/modals/BookingDetailModal.autosave.component.test.jsx`, `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`.

### UI0032

**`src/components/booking/CapacityOverrideDialog.jsx / CapacityOverrideDialog`** · `src/components/booking/CapacityOverrideDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotRowMenu.jsx`, `src/components/modals/NewBookingModal.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `onConfirm`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0033

**`src/components/booking/ClosureCard.jsx / ClosureCard`** · `src/components/booking/ClosureCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`. Module actions · `addEventListener`, `onDocDown`, `onEditReason`, `onKey`, `onReopen`, `removeEventListener`, `setMenuBottomUp`, `setMenuOpen`, `useLayoutEffect`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/booking/ClosureCard.component.test.jsx`.

### UI0034

**`src/components/booking/GhostSeat.jsx / BlockMenu`** · `src/components/booking/GhostSeat.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onBlock`, `onBlock1`, `onBlock2`, `onBlockBoth`, `onDragLeave`, `onDragOver`, `onDrop`, `setShowMenu`, `showMenu`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0035

**`src/components/booking/GhostSeat.jsx / GhostSeat`** · `src/components/booking/GhostSeat.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`. Module actions · `onBlock`, `onBlock1`, `onBlock2`, `onBlockBoth`, `onDragLeave`, `onDragOver`, `onDrop`, `setShowMenu`, `showMenu`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0036

**`src/components/booking/NeedsAttentionFrame.jsx / NeedsAttentionFrame`** · `src/components/booking/NeedsAttentionFrame.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/booking/NeedsAttentionFrame.component.test.jsx`.

### UI0037

**`src/components/booking/RearrangeFrame.jsx / RearrangeFrame`** · `src/components/booking/RearrangeFrame.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/ClosedDayView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0038

**`src/components/booking/SlotGrid.jsx / SlotGrid`** · `src/components/booking/SlotGrid.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/BookingMainPanel.jsx`. Module actions · `handleMoveBooking`, `onBlockSeat`, `onCardDragEnd`, `onCardDragStart`, `onCloseFromHere`, `onCloseFromSlot`, `onDragEnd`, `onDragLeave`, `onDragOver`, `onDragStart`, `onDrop`, `onEditClosureReason`, `onEditReason`, `onMoveBooking`, `onOpenBooking`, `onOpenNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `loading`. Local flags · none identified locally. Test references · `src/components/booking/SlotGrid.closures.component.test.jsx`, `src/components/booking/SlotGrid.component.test.jsx`, `src/components/booking/SlotGrid.moveResult.component.test.jsx`, `src/test/uxRefinements.component.test.jsx`.

### UI0039

**`src/components/booking/SlotRowMenu.jsx / SlotRowMenu`** · `src/components/booking/SlotRowMenu.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`. Module actions · `addEventListener`, `handleConfirmOverbook`, `onBlockSeat`, `onCloseFromHere`, `onConfirm`, `onKey`, `onOpenBooking`, `onOverbook`, `onToggleImmediate`, `openMenu`, `removeEventListener`, `setAnchorRect`, `setMenuOpen`, `setPendingOverbook`, `setPos`, `useLayoutEffect`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/booking/SlotRowMenu.component.test.jsx`.

### UI0040

**`src/components/customer/AddToCalendarButton.tsx / AddToCalendarButton`** · `src/components/customer/AddToCalendarButton.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/BookingCard.jsx`, `src/components/customer/booking/BookedScreen.tsx`. Module actions · `handleClick`, `setFailed`, `setLoading`, `useCustomerCalendarFeed`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `error`, `loading`, `setFailed`, `setLoading`. Local flags · none identified locally. Test references · `src/components/customer/BookingCard.component.test.jsx`, `src/components/customer/BookingCard.deposit.component.test.jsx`, `src/components/customer/BookingCard.nextSlot.component.test.jsx`, `src/components/customer/CustomerDashboard.bookAgain.component.test.jsx`, `src/components/customer/CustomerDashboard.breachBanner.component.test.jsx`.

### UI0041

**`src/components/customer/AppointmentsSection.jsx / AppointmentsSection`** · `src/components/customer/AppointmentsSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/CustomerDashboard.jsx`, `src/components/dev/CustomerDashboardCardsPreview.jsx`. Module actions · `onLoadMore`, `setPastExpanded`, `showEmptyCopy`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`. Local flags · none identified locally. Test references · `src/components/customer/AppointmentsSection.component.test.jsx`, `src/components/customer/portalEmptyStates.component.test.jsx`.

### UI0042

**`src/components/customer/BookingCard.jsx / AppointmentCard`** · `src/components/customer/BookingCard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelBooking`, `cancelError`, `cancelLabel`, `confirmLabel`, `handleCancelConfirm`, `handleRescheduleConfirm`, `onBook`, `onBookAgain`, `onBookingChanged`, `onChoose`, `onChooseSlot`, `onConfirm`, `setCancelError`, `setCancellationCommitted`, `setCancelling`, `setCheckingDeposit`. Data · delegated or no literal data object found. State and failure indicators · `cancelError`, `disabled`, `error`, `friendlyCancellationError`, `loading`, `saving`, `setCancelError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/customer/BookingCard.component.test.jsx`, `src/components/customer/BookingCard.deposit.component.test.jsx`, `src/components/customer/BookingCard.nextSlot.component.test.jsx`.

### UI0043

**`src/components/customer/BookingCard.jsx / BookingCard`** · `src/components/customer/BookingCard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/CustomerDashboard.jsx`, `src/components/dev/CustomerDashboardCardsPreview.jsx`. Module actions · `cancelBooking`, `cancelError`, `cancelLabel`, `confirmLabel`, `handleCancelConfirm`, `handleRescheduleConfirm`, `onBook`, `onBookAgain`, `onBookingChanged`, `onChoose`, `onChooseSlot`, `onConfirm`, `setCancelError`, `setCancellationCommitted`, `setCancelling`, `setCheckingDeposit`. Data · delegated or no literal data object found. State and failure indicators · `cancelError`, `disabled`, `error`, `friendlyCancellationError`, `loading`, `saving`, `setCancelError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/customer/BookingCard.component.test.jsx`, `src/components/customer/BookingCard.deposit.component.test.jsx`, `src/components/customer/BookingCard.nextSlot.component.test.jsx`, `src/components/customer/portalEmptyStates.component.test.jsx`, `src/security/iosBookingCancel.test.ts`.

### UI0044

**`src/components/customer/BookingCard.jsx / ChangeNote`** · `src/components/customer/BookingCard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelBooking`, `cancelError`, `cancelLabel`, `confirmLabel`, `handleCancelConfirm`, `handleRescheduleConfirm`, `onBook`, `onBookAgain`, `onBookingChanged`, `onChoose`, `onChooseSlot`, `onConfirm`, `setCancelError`, `setCancellationCommitted`, `setCancelling`, `setCheckingDeposit`. Data · delegated or no literal data object found. State and failure indicators · `cancelError`, `disabled`, `error`, `friendlyCancellationError`, `loading`, `saving`, `setCancelError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/customer/BookingCard.component.test.jsx`, `src/components/customer/BookingCard.deposit.component.test.jsx`, `src/components/customer/BookingCard.nextSlot.component.test.jsx`.

### UI0045

**`src/components/customer/BookingCard.jsx / NextSlotPanel`** · `src/components/customer/BookingCard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelBooking`, `cancelError`, `cancelLabel`, `confirmLabel`, `handleCancelConfirm`, `handleRescheduleConfirm`, `onBook`, `onBookAgain`, `onBookingChanged`, `onChoose`, `onChooseSlot`, `onConfirm`, `setCancelError`, `setCancellationCommitted`, `setCancelling`, `setCheckingDeposit`. Data · delegated or no literal data object found. State and failure indicators · `cancelError`, `disabled`, `error`, `friendlyCancellationError`, `loading`, `saving`, `setCancelError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/customer/BookingCard.component.test.jsx`, `src/components/customer/BookingCard.deposit.component.test.jsx`, `src/components/customer/BookingCard.nextSlot.component.test.jsx`.

### UI0046

**`src/components/customer/BookingCard.jsx / WhatsAppLink`** · `src/components/customer/BookingCard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelBooking`, `cancelError`, `cancelLabel`, `confirmLabel`, `handleCancelConfirm`, `handleRescheduleConfirm`, `onBook`, `onBookAgain`, `onBookingChanged`, `onChoose`, `onChooseSlot`, `onConfirm`, `setCancelError`, `setCancellationCommitted`, `setCancelling`, `setCheckingDeposit`. Data · delegated or no literal data object found. State and failure indicators · `cancelError`, `disabled`, `error`, `friendlyCancellationError`, `loading`, `saving`, `setCancelError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/customer/BookingCard.component.test.jsx`, `src/components/customer/BookingCard.deposit.component.test.jsx`, `src/components/customer/BookingCard.nextSlot.component.test.jsx`.

### UI0047

**`src/components/customer/CalendarSubscribeModal.tsx / CalendarSubscribeModal`** · `src/components/customer/CalendarSubscribeModal.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/CustomerDashboard.jsx`. Module actions · `fetchToken`, `handleCopy`, `handleRegenerate`, `removeChild`, `setCopied`, `setFeedUrl`, `setLoading`, `setRegenerating`, `setTimeout`, `useCustomerCalendarFeed`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `error`, `loading`, `setLoading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0048

**`src/components/customer/CustomerDashboard.jsx / CustomerDashboard`** · `src/components/customer/CustomerDashboard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `addDog`, `confirmLabel`, `handleAddressChange`, `handleBook`, `handleBookAgain`, `handleCancel`, `handleSave`, `handleSetEditing`, `loadError`, `loadMore`, `onAddressChange`, `onBook`, `onBookAgain`, `onBookingChanged`, `onChangePassword`, `onChanged`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `friendlyError`, `friendlySaveError`, `loadError`, `loading`, `saveError`, `saving`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/CustomerDashboard.bookAgain.component.test.jsx`, `src/components/customer/CustomerDashboard.breachBanner.component.test.jsx`, `src/components/customer/CustomerDashboard.nextAppointment.component.test.jsx`.

### UI0049

**`src/components/customer/DepositHoldInstructions.tsx / CopyDetails`** · `src/components/customer/DepositHoldInstructions.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `setMessage`. Data · delegated or no literal data object found. State and failure indicators · `Error`. Local flags · none identified locally. Test references · `src/components/customer/DepositHoldInstructions.component.test.tsx`.

### UI0050

**`src/components/customer/DepositHoldInstructions.tsx / DepositHoldInstructions`** · `src/components/customer/DepositHoldInstructions.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/BookingCard.jsx`, `src/components/customer/booking/BookedScreen.tsx`, `src/components/dev/CustomerDashboardCardsPreview.jsx`. Module actions · `setMessage`. Data · delegated or no literal data object found. State and failure indicators · `Error`. Local flags · none identified locally. Test references · `src/components/customer/DepositHoldInstructions.component.test.tsx`.

### UI0051

**`src/components/customer/DepositHoldInstructions.tsx / DepositNotices`** · `src/components/customer/DepositHoldInstructions.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/BookingCard.jsx`, `src/components/customer/booking/BookedScreen.tsx`. Module actions · `setMessage`. Data · delegated or no literal data object found. State and failure indicators · `Error`. Local flags · none identified locally. Test references · `src/components/customer/DepositHoldInstructions.component.test.tsx`.

### UI0052

**`src/components/customer/DogsSection.jsx / DogAvatar`** · `src/components/customer/DogsSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleAdded`, `handleFile`, `onDogAdded`, `onDogUpdated`, `onError`, `onLoadError`, `onPhotoChanged`, `onPhotoLoadError`, `onSaved`, `setAddingNew`, `setUploading`, `useCustomerDogActions`, `useCustomerDogPhoto`, `useDogPhotoUrl`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `friendlyDogPhotoError`, `onError`, `onLoadError`, `onPhotoLoadError`, `uploadError`. Local flags · none identified locally. Test references · `src/components/customer/DogsSection.photo.component.test.jsx`.

### UI0053

**`src/components/customer/DogsSection.jsx / DogRow`** · `src/components/customer/DogsSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/modals/human-card/DogsPanel.jsx`, `src/components/views/booking-workspace/DogServicePicker.jsx`, `src/supabase/hooks/dogs/useDogsDirectory.ts`, `src/supabase/hooks/useTomorrowReminders.ts`. Module actions · `handleAdded`, `handleFile`, `onDogAdded`, `onDogUpdated`, `onError`, `onLoadError`, `onPhotoChanged`, `onPhotoLoadError`, `onSaved`, `setAddingNew`, `setUploading`, `useCustomerDogActions`, `useCustomerDogPhoto`, `useDogPhotoUrl`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `friendlyDogPhotoError`, `onError`, `onLoadError`, `onPhotoLoadError`, `uploadError`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/CancelFlowModelTests.swift`, `ios/AuthCoreTests/HomeSelectorTests.swift`, `src/components/customer/DogsSection.photo.component.test.jsx`, `src/lib/whatsapp/flowBooking.test.ts`.

### UI0054

**`src/components/customer/DogsSection.jsx / DogsSection`** · `src/components/customer/DogsSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/CustomerDashboard.jsx`, `src/components/dev/CustomerDashboardCardsPreview.jsx`. Module actions · `handleAdded`, `handleFile`, `onDogAdded`, `onDogUpdated`, `onError`, `onLoadError`, `onPhotoChanged`, `onPhotoLoadError`, `onSaved`, `setAddingNew`, `setUploading`, `useCustomerDogActions`, `useCustomerDogPhoto`, `useDogPhotoUrl`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `friendlyDogPhotoError`, `onError`, `onLoadError`, `onPhotoLoadError`, `uploadError`. Local flags · none identified locally. Test references · `src/components/customer/DogsSection.photo.component.test.jsx`, `src/components/customer/portalEmptyStates.component.test.jsx`, `src/security/legalRiskTranche1Migration.test.ts`.

### UI0055

**`src/components/customer/MyDetailsCard.jsx / DetailRow`** · `src/components/customer/MyDetailsCard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`, `src/components/modals/booking-detail/PaymentStateSection.jsx`, `src/components/modals/booking-detail/PickupPersonField.jsx`, `src/components/modals/booking-detail/ServicesAddonsCard.jsx`, `src/components/views/today/stack/HouseholdCard.jsx`. Module actions · `addPrompt`, `onAdd`, `onAddressChange`, `onSave`, `saveError`, `setDetails`, `setEditing`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `saveError`, `saving`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0056

**`src/components/customer/MyDetailsCard.jsx / MyDetailsCard`** · `src/components/customer/MyDetailsCard.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/CustomerDashboard.jsx`, `src/components/dev/CustomerDashboardCardsPreview.jsx`. Module actions · `addPrompt`, `onAdd`, `onAddressChange`, `onSave`, `saveError`, `setDetails`, `setEditing`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `saveError`, `saving`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0057

**`src/components/customer/TrustedHumansSection.jsx / ContactForm`** · `src/components/customer/TrustedHumansSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleRemove`, `handleSubmit`, `onChanged`, `onDone`, `onEdit`, `onRemove`, `onRetry`, `onSave`, `removeError`, `saveError`, `setBusy`, `setEditing`, `setError`, `setForm`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `friendlySaveError`, `loading`, `phoneError`, `removeError`, `saveError`. Local flags · none identified locally. Test references · `src/components/customer/TrustedHumansSection.component.test.jsx`.

### UI0058

**`src/components/customer/TrustedHumansSection.jsx / PersonRow`** · `src/components/customer/TrustedHumansSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleRemove`, `handleSubmit`, `onChanged`, `onDone`, `onEdit`, `onRemove`, `onRetry`, `onSave`, `removeError`, `saveError`, `setBusy`, `setEditing`, `setError`, `setForm`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `friendlySaveError`, `loading`, `phoneError`, `removeError`, `saveError`. Local flags · none identified locally. Test references · `src/components/customer/TrustedHumansSection.component.test.jsx`.

### UI0059

**`src/components/customer/TrustedHumansSection.jsx / TrustedHumansList`** · `src/components/customer/TrustedHumansSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleRemove`, `handleSubmit`, `onChanged`, `onDone`, `onEdit`, `onRemove`, `onRetry`, `onSave`, `removeError`, `saveError`, `setBusy`, `setEditing`, `setError`, `setForm`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `friendlySaveError`, `loading`, `phoneError`, `removeError`, `saveError`. Local flags · none identified locally. Test references · `src/components/customer/TrustedHumansSection.component.test.jsx`.

### UI0060

**`src/components/customer/TrustedHumansSection.jsx / TrustedHumansSection`** · `src/components/customer/TrustedHumansSection.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/CustomerDashboard.jsx`, `src/components/dev/CustomerDashboardCardsPreview.jsx`. Module actions · `handleRemove`, `handleSubmit`, `onChanged`, `onDone`, `onEdit`, `onRemove`, `onRetry`, `onSave`, `removeError`, `saveError`, `setBusy`, `setEditing`, `setError`, `setForm`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `friendlySaveError`, `loading`, `phoneError`, `removeError`, `saveError`. Local flags · none identified locally. Test references · `src/components/customer/TrustedHumansSection.component.test.jsx`, `src/security/legalRiskTranche1Migration.test.ts`.

### UI0061

**`src/components/customer/booking/AddDogInline.tsx / AddDogInline`** · `src/components/customer/booking/AddDogInline.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/DogsSection.jsx`, `src/components/customer/booking/DogSelection.tsx`. Module actions · `handleBreedChange`, `handleSave`, `onDogAdded`, `setBreed`, `setError`, `setName`, `setSaving`, `setSize`, `useCustomerDogActions`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `Saving`, `disabled`, `error`, `friendlyError`, `friendlySaveError`, `saving`, `setError`. Local flags · none identified locally. Test references · `src/security/supabaseSecurityReview.test.ts`.

### UI0062

**`src/components/customer/booking/BookedScreen.tsx / BookedScreen`** · `src/components/customer/booking/BookedScreen.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingTerminalScreen.tsx`, `src/components/customer/booking/SavedBookingReceipt.tsx`. Module actions · `onComplete`, `onError`, `onLoadError`, `onRecheck`, `useCustomerDogPhoto`, `useDogPhotoUrl`. Data · delegated or no literal data object found. State and failure indicators · `onError`, `onLoadError`. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingTerminalScreen.component.test.tsx`.

### UI0063

**`src/components/customer/booking/BookedScreen.tsx / SuccessFigure`** · `src/components/customer/booking/BookedScreen.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onComplete`, `onError`, `onLoadError`, `onRecheck`, `useCustomerDogPhoto`, `useDogPhotoUrl`. Data · delegated or no literal data object found. State and failure indicators · `onError`, `onLoadError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0064

**`src/components/customer/booking/BookingConfirmation.tsx / BookingConfirmation`** · `src/components/customer/booking/BookingConfirmation.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`, `src/components/dev/BookingWizardShellPreview.jsx`. Module actions · `onBack`, `onConfirm`, `onEdit`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingConfirmation.commitmentFacts.component.test.tsx`, `src/components/customer/booking/BookingConfirmation.essentialMessages.component.test.tsx`, `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`.

### UI0065

**`src/components/customer/booking/BookingRecovery.tsx / BookingRecovery`** · `src/components/customer/booking/BookingRecovery.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · `onComplete`, `setChecking`, `setMessage`, `setSaved`, `useCustomerBookingWizard`, `useNavigate`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0066

**`src/components/customer/booking/BookingSummarySidebar.tsx / BookingSummarySidebar`** · `src/components/customer/booking/BookingSummarySidebar.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`, `src/components/dev/BookingWizardShellPreview.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0067

**`src/components/customer/booking/BookingTerminalScreen.tsx / BookingTerminalScreen`** · `src/components/customer/booking/BookingTerminalScreen.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`, `src/components/customer/booking/SavedBookingReceipt.tsx`. Module actions · `onComplete`, `requestSent`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingTerminalScreen.component.test.tsx`.

### UI0068

**`src/components/customer/booking/BookingWizard.tsx / BookingForm`** · `src/components/customer/booking/BookingWizard.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addEventListener`, `confirmErrorMessage`, `confirmFailure`, `fetchDogs`, `handleConfirm`, `handleDateAvailability`, `handleDogAdded`, `handleJoinWaitlist`, `handleNoAvailability`, `loadConfirmAvailability`, `onApply`, `onAvailabilitySummary`, `onBack`, `onChangeDate`, `onComplete`. Data · `create_customer_booking_group`, `reschedule_customer_booking`. State and failure indicators · `Error`, `categoriseConfirmFailure`, `confirmFailure`, `dogsError`, `dogsLoading`, `error`, `fireConfirmFailed`, `insertError`. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`, `src/components/customer/booking/BookingWizard.draft.component.test.tsx`.

### UI0069

**`src/components/customer/booking/BookingWizard.tsx / BookingWizard`** · `src/components/customer/booking/BookingWizard.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `addDog`, `addEventListener`, `confirmErrorMessage`, `confirmFailure`, `fetchDogs`, `handleConfirm`, `handleDateAvailability`, `handleDogAdded`, `handleJoinWaitlist`, `handleNoAvailability`, `loadConfirmAvailability`, `onApply`, `onAvailabilitySummary`, `onBack`, `onChangeDate`, `onComplete`. Data · `create_customer_booking_group`, `reschedule_customer_booking`. State and failure indicators · `Error`, `categoriseConfirmFailure`, `confirmFailure`, `dogsError`, `dogsLoading`, `error`, `fireConfirmFailed`, `insertError`. Local flags · none identified locally. Test references · `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`.

### UI0070

**`src/components/customer/booking/CustomerWaitlist.tsx / CustomerWaitlist`** · `src/components/customer/booking/CustomerWaitlist.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/CustomerDashboard.jsx`, `src/components/customer/booking/BookingWizard.tsx`. Module actions · `requestLabel`, `setError`, `setPending`, `showModal`, `useCustomerWaitlist`, `useNavigate`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `pending`, `setError`, `setPending`. Local flags · none identified locally. Test references · `src/components/customer/booking/CustomerWaitlist.component.test.tsx`.

### UI0071

**`src/components/customer/booking/CustomerWaitlist.tsx / WaitlistDialog`** · `src/components/customer/booking/CustomerWaitlist.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · `requestLabel`, `setError`, `setPending`, `showModal`, `useCustomerWaitlist`, `useNavigate`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `pending`, `setError`, `setPending`. Local flags · none identified locally. Test references · `src/components/customer/booking/CustomerWaitlist.component.test.tsx`.

### UI0072

**`src/components/customer/booking/DateSelection.tsx / DateSelection`** · `src/components/customer/booking/DateSelection.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`, `src/components/dev/BookingWizardShellPreview.jsx`. Module actions · `addEventListener`, `loadImmediateSlots`, `loadPageAvailability`, `onAvailabilitySummary`, `onBack`, `onNext`, `onPageChange`, `onSelect`, `onWaitlist`, `openDayCount`, `openRes`, `removeEventListener`, `requestError`, `setDate`, `setImmediate`, `setImmediateChecked`. Data · `get_blocked_seats`, `get_occupancy_range`, `get_open_days`. State and failure indicators · `Failed`, `Loading`, `continueDisabled`, `disabled`, `displayLoading`, `error`, `isContinueDisabled`, `loading`. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`, `src/components/customer/booking/BookingWizard.draft.component.test.tsx`.

### UI0073

**`src/components/customer/booking/DogSelection.tsx / DogPortrait`** · `src/components/customer/booking/DogSelection.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleDogAdded`, `onDogAdded`, `onError`, `onLoadError`, `onNext`, `onRequestSizeCheck`, `onSelect`, `setShowAddDog`, `setSizeCheckRequested`, `showAddDog`, `toggleDog`, `useCustomerDogPhoto`, `useDogPhotoUrl`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`, `onError`, `onLoadError`. Local flags · none identified locally. Test references · `src/components/customer/booking/DogSelection.pregnant.component.test.tsx`, `src/components/customer/booking/DogSelection.sizeVerification.component.test.tsx`.

### UI0074

**`src/components/customer/booking/DogSelection.tsx / DogSelection`** · `src/components/customer/booking/DogSelection.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · `handleDogAdded`, `onDogAdded`, `onError`, `onLoadError`, `onNext`, `onRequestSizeCheck`, `onSelect`, `setShowAddDog`, `setSizeCheckRequested`, `showAddDog`, `toggleDog`, `useCustomerDogPhoto`, `useDogPhotoUrl`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`, `onError`, `onLoadError`. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`, `src/components/customer/booking/BookingWizard.draft.component.test.tsx`.

### UI0075

**`src/components/customer/booking/MobileBookingEstimate.tsx / MobileBookingEstimate`** · `src/components/customer/booking/MobileBookingEstimate.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · no named action matched. Data · `dogs`. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0076

**`src/components/customer/booking/NoticeScreens.tsx / InvalidRescheduleScreen`** · `src/components/customer/booking/NoticeScreens.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · `onComplete`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingTerminalScreen.component.test.tsx`.

### UI0077

**`src/components/customer/booking/NoticeScreens.tsx / RequestSentScreen`** · `src/components/customer/booking/NoticeScreens.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingTerminalScreen.tsx`. Module actions · `onComplete`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0078

**`src/components/customer/booking/NoticeScreens.tsx / WaitlistScreen`** · `src/components/customer/booking/NoticeScreens.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingTerminalScreen.tsx`. Module actions · `onComplete`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0079

**`src/components/customer/booking/RepeatBookingNotice.tsx / RepeatBookingNotice`** · `src/components/customer/booking/RepeatBookingNotice.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0080

**`src/components/customer/booking/SavedBookingReceipt.tsx / SavedBookingReceipt`** · `src/components/customer/booking/SavedBookingReceipt.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingRecovery.tsx`, `src/components/customer/booking/BookingWizard.tsx`. Module actions · `onComplete`, `onRecheck`, `setAttempt`, `setResult`, `useCustomerBookingWizard`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0081

**`src/components/customer/booking/ServiceSelection.tsx / ServiceSelection`** · `src/components/customer/booking/ServiceSelection.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · `onBack`, `onNext`, `onSelect`, `setActive`, `setMonth`, `showDog`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`, `src/components/customer/booking/BookingWizard.draft.component.test.tsx`.

### UI0082

**`src/components/customer/booking/SlotSelection.tsx / SlotSelection`** · `src/components/customer/booking/SlotSelection.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookingWizard.tsx`. Module actions · `loadDayAvailability`, `loadError`, `onBack`, `onChangeDate`, `onJoinWaitlist`, `onNext`, `onNoAvailability`, `onSelect`, `setAttempt`, `setAvailableSlots`, `setLoadError`, `setLoading`, `setPreferredSlots`, `useCustomerAvailability`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `loadError`, `loading`, `setLoadError`, `setLoading`. Local flags · none identified locally. Test references · `mcp/availabilityParity.test.ts`, `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`.

### UI0083

**`src/components/customer/booking/SuccessShell.tsx / BackToDashboardButton`** · `src/components/customer/booking/SuccessShell.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookedScreen.tsx`, `src/components/customer/booking/NoticeScreens.tsx`, `src/components/customer/booking/TerminalNotice.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0084

**`src/components/customer/booking/SuccessShell.tsx / SuccessShell`** · `src/components/customer/booking/SuccessShell.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/BookedScreen.tsx`, `src/components/customer/booking/NoticeScreens.tsx`, `src/components/customer/booking/TerminalNotice.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0085

**`src/components/customer/booking/TerminalNotice.tsx / TerminalNotice`** · `src/components/customer/booking/TerminalNotice.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/NoticeScreens.tsx`. Module actions · `onComplete`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0086

**`src/components/customer/booking/WizardTick.tsx / WizardTick`** · `src/components/customer/booking/WizardTick.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/booking/DateSelection.tsx`, `src/components/customer/booking/DogSelection.tsx`, `src/components/customer/booking/ServiceSelection.tsx`, `src/components/customer/booking/SlotSelection.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0087

**`src/components/customer/onboarding/AddressPicker.jsx / AddressPicker`** · `src/components/customer/onboarding/AddressPicker.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/customer/MyDetailsCard.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.jsx`, `src/components/customer/onboarding/ProfileGate.jsx`. Module actions · `setEditing`, `setLookupError`, `setLookupStatus`, `setManualAddress`, `setManualMode`, `setManualPostcode`, `setNormalisedPostcode`, `setQuery`, `setResults`, `setSelectedIndex`, `useCustomerOnboardingActions`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `lookupError`, `lookupFailed`, `setLookupError`. Local flags · none identified locally. Test references · `src/components/customer/onboarding/AddressPicker.component.test.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.referral.component.test.jsx`.

### UI0088

**`src/components/customer/onboarding/AddressPicker.jsx / SearchAttribution`** · `src/components/customer/onboarding/AddressPicker.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `setEditing`, `setLookupError`, `setLookupStatus`, `setManualAddress`, `setManualMode`, `setManualPostcode`, `setNormalisedPostcode`, `setQuery`, `setResults`, `setSelectedIndex`, `useCustomerOnboardingActions`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `lookupError`, `lookupFailed`, `setLookupError`. Local flags · none identified locally. Test references · `src/components/customer/onboarding/AddressPicker.component.test.jsx`.

### UI0089

**`src/components/customer/onboarding/JoinThePackOnboarding.jsx / JoinThePackOnboarding`** · `src/components/customer/onboarding/JoinThePackOnboarding.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `addDog`, `handleSubmit`, `onComplete`, `onSignOut`, `removeDog`, `saveDraft`, `setAddr`, `setDogs`, `setEmail`, `setError`, `setHeardAboutUs`, `setHeardAboutUsOther`, `setName`, `setPoliciesAccepted`, `setSaving`, `setShowValidation`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `disabled`, `error`, `fieldError`, `friendlyDogPhotoError`, `friendlyError`, `friendlySaveError`, `saving`. Local flags · none identified locally. Test references · `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.referral.component.test.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.validation.component.test.jsx`.

### UI0090

**`src/components/customer/onboarding/JoinThePackWelcome.jsx / JoinThePackWelcome`** · `src/components/customer/onboarding/JoinThePackWelcome.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `handleStart`, `onSignOut`, `onStart`, `setError`, `setStarting`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0091

**`src/components/customer/onboarding/PendingApprovalGate.jsx / PendingApprovalGate`** · `src/components/customer/onboarding/PendingApprovalGate.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `handleCheck`, `onRefresh`, `onSignOut`, `setChecking`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/customer/onboarding/PendingApprovalGate.component.test.jsx`.

### UI0092

**`src/components/customer/onboarding/ProfileGate.jsx / ProfileGate`** · `src/components/customer/onboarding/ProfileGate.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `handleSubmit`, `onComplete`, `onSignOut`, `setAddr`, `setError`, `setName`, `setPoliciesAccepted`, `setSaving`, `setSurname`, `useCustomerOnboardingActions`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `friendlyError`, `friendlySaveError`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/security/legalRiskTranche1Migration.test.ts`.

### UI0093

**`src/components/customer/onboarding/SetPasswordGate.jsx / SetPasswordGate`** · `src/components/customer/onboarding/SetPasswordGate.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `handleSubmit`, `handleSuggestPassword`, `onComplete`, `onSignOut`, `setConfirm`, `setError`, `setPassword`, `setSaving`, `setShow`, `setSuggested`, `useCustomerOnboardingActions`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/components/customer/onboarding/SetPasswordGate.component.test.jsx`.

### UI0094

**`src/components/customer/rebook/EmergencyRebookPage.jsx / EmergencyRebookPage`** · `src/components/customer/rebook/EmergencyRebookPage.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/CustomerApp.jsx`. Module actions · `setDeclineNote`, `setSelectedDate`, `setSelectedSlots`, `setShowDeclineForm`, `showDeclineForm`, `submitDeclineDates`, `submitRebook`, `useCustomerEmergencyRebooking`, `useDocumentTitle`, `useParams`. Data · delegated or no literal data object found. State and failure indicators · `clearError`, `disabled`, `error`, `loading`. Local flags · none identified locally. Test references · `src/components/customer/rebook/EmergencyRebookPage.component.test.tsx`.

### UI0095

**`src/components/dashboard/AgentFailuresCard.jsx / AgentFailuresCard`** · `src/components/dashboard/AgentFailuresCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/RightWorkflowSidebar.jsx`. Module actions · `useAgentFailures`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0096

**`src/components/dashboard/BookingGridControls.jsx / BookingGridControls`** · `src/components/dashboard/BookingGridControls.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/BookingMainPanel.jsx`. Module actions · `onJumpToNow`, `onMessageDay`, `onOpen`, `onOpenDaySettings`, `onOpenEmergencyRebooking`, `onOpenOverview`, `onOpenReminders`, `onOpenTodos`, `onOpenWaitlist`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/dashboard/BookingGridControls.component.test.jsx`, `src/components/emergency/EmergencyRebookingModal.component.test.tsx`.

### UI0097

**`src/components/dashboard/BookingHistoryCard.jsx / BookingHistoryCard`** · `src/components/dashboard/BookingHistoryCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/RightWorkflowSidebar.jsx`. Module actions · `useBookingEvents`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `loading`. Local flags · none identified locally. Test references · `src/components/dashboard/RightWorkflowSidebar.component.test.jsx`, `src/test/uxRefinements.component.test.jsx`.

### UI0098

**`src/components/dashboard/BookingMainPanel.jsx / BookingMainPanel`** · `src/components/dashboard/BookingMainPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `addEventListener`, `onAddBooking`, `onCloseDay`, `onCloseFromSlot`, `onEditClosureReason`, `onJumpToNow`, `onMessageDay`, `onMoveBooking`, `onOpen`, `onOpenDay`, `onOpenDaySettings`, `onOpenEmergencyRebooking`, `onOpenNewBooking`, `onOpenOverview`, `onOpenReminders`, `onOpenTodos`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `loading`, `showError`. Local flags · none identified locally. Test references · `src/components/dashboard/BookingMainPanel.component.test.jsx`, `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0099

**`src/components/dashboard/CapacityCard.jsx / CapacityCard`** · `src/components/dashboard/CapacityCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/OverviewDrawer.jsx`. Module actions · `onSelectDate`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/dashboard/CapacityCard.component.test.jsx`, `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`, `src/test/uxRefinements.component.test.jsx`.

### UI0100

**`src/components/dashboard/DashboardShell.jsx / DashboardShell`** · `src/components/dashboard/DashboardShell.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/dashboard/DashboardShell.component.test.jsx`, `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0101

**`src/components/dashboard/DaySettingsDrawer.jsx / DaySettingsDrawer`** · `src/components/dashboard/DaySettingsDrawer.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `onAddSlot`, `onCloseTimes`, `onOpenEmergencyRebooking`, `onPrintDaySheet`, `onRemoveSlot`, `onToggleDayOpen`. Data · `bookings`. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0102

**`src/components/dashboard/DeliveryFailuresCard.jsx / DeliveryFailuresCard`** · `src/components/dashboard/DeliveryFailuresCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/RightWorkflowSidebar.jsx`, `src/components/dashboard/WorkflowStatusStrip.jsx`, `src/components/layout/WeekCalendarView.jsx`. Module actions · `onSelectFailure`, `useDeliveryFailures`. Data · delegated or no literal data object found. State and failure indicators · `loading`, `onSelectFailure`. Local flags · none identified locally. Test references · `src/components/dashboard/DeliveryFailuresCard.component.test.jsx`, `src/components/dashboard/WorkflowStatusStrip.component.test.jsx`.

### UI0103

**`src/components/dashboard/EmptyDayPanel.jsx / EmptyDayPanel`** · `src/components/dashboard/EmptyDayPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/BookingMainPanel.jsx`. Module actions · `onAddBooking`, `onCloseDay`, `onOpenWaitlist`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0104

**`src/components/dashboard/LeftSidebar.jsx / LeftSidebar`** · `src/components/dashboard/LeftSidebar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `onSelectDate`. Data · delegated or no literal data object found. State and failure indicators · `bookingsLoading`, `loading`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0105

**`src/components/dashboard/MiniCalendarCard.jsx / MiniCalendarCard`** · `src/components/dashboard/MiniCalendarCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/LeftSidebar.jsx`, `src/components/layout/WeekCalendarView.jsx`. Module actions · `onSelectDate`, `setViewMonth`, `setViewYear`, `useMonthBookings`, `useMonthDaySettings`, `useWaitlistCountsByDate`, `useWaitlistUpcoming`. Data · `bookings`. State and failure indicators · `loading`, `monthBookingsLoading`, `monthDaySettingsLoading`, `monthLoading`. Local flags · none identified locally. Test references · `src/components/dashboard/MiniCalendarCard.component.test.jsx`, `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0106

**`src/components/dashboard/OverviewDrawer.jsx / OverviewDrawer`** · `src/components/dashboard/OverviewDrawer.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `handleSelectAndClose`, `onSelectDate`, `onSelectDay`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0107

**`src/components/dashboard/RightRailCalmRow.jsx / RightRailCalmRow`** · `src/components/dashboard/RightRailCalmRow.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/RightRailPreview.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0108

**`src/components/dashboard/RightRailCard.jsx / RightRailCard`** · `src/components/dashboard/RightRailCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/AgentFailuresCard.jsx`, `src/components/dashboard/DeliveryFailuresCard.jsx`, `src/components/dashboard/TodoListCard.jsx`, `src/components/dashboard/TomorrowRemindersCard.jsx`, `src/components/dashboard/WaitlistCard.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0109

**`src/components/dashboard/RightWorkflowSidebar.jsx / RightWorkflowSidebar`** · `src/components/dashboard/RightWorkflowSidebar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `onOpen`, `onOpenReminders`, `onOpenTodos`, `onOpenWaitlist`, `onSelectFailure`, `useAgentFailures`, `useDeliveryFailures`, `useNavigate`, `useTodos`, `useTomorrowReminders`, `useWaitlistUpcoming`, `useWhatsAppSummary`. Data · delegated or no literal data object found. State and failure indicators · `error`, `hasError`, `loading`, `onSelectFailure`, `todosError`, `todosLoading`, `waitlistError`, `waitlistLoading`. Local flags · none identified locally. Test references · `src/components/dashboard/RightWorkflowSidebar.component.test.jsx`, `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0110

**`src/components/dashboard/SidebarCard.jsx / SidebarCard`** · `src/components/dashboard/SidebarCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/BookingHistoryCard.jsx`, `src/components/dashboard/DashboardShell.jsx`, `src/components/dashboard/LeftSidebar.jsx`, `src/components/dashboard/RightRailCard.jsx`. Module actions · `setLocal`, `setOpen`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/dashboard/DashboardShell.component.test.jsx`.

### UI0111

**`src/components/dashboard/StaffRescheduleReviews.tsx / ReviewForm`** · `src/components/dashboard/StaffRescheduleReviews.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onSaved`, `saveStaffRescheduleReview`, `setEvidence`, `setFailed`, `setReason`, `setSaving`, `useStaffRescheduleReviewQueue`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `pending`, `saving`, `setFailed`, `setSaving`. Local flags · none identified locally. Test references · `src/components/dashboard/StaffRescheduleReviews.component.test.tsx`.

### UI0112

**`src/components/dashboard/StaffRescheduleReviews.tsx / ReviewsPanel`** · `src/components/dashboard/StaffRescheduleReviews.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onSaved`, `saveStaffRescheduleReview`, `setEvidence`, `setFailed`, `setReason`, `setSaving`, `useStaffRescheduleReviewQueue`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `pending`, `saving`, `setFailed`, `setSaving`. Local flags · none identified locally. Test references · `src/components/dashboard/StaffRescheduleReviews.component.test.tsx`.

### UI0113

**`src/components/dashboard/StaffRescheduleReviews.tsx / StaffRescheduleReviews`** · `src/components/dashboard/StaffRescheduleReviews.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `onSaved`, `saveStaffRescheduleReview`, `setEvidence`, `setFailed`, `setReason`, `setSaving`, `useStaffRescheduleReviewQueue`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `pending`, `saving`, `setFailed`, `setSaving`. Local flags · none identified locally. Test references · `src/components/dashboard/StaffRescheduleReviews.component.test.tsx`.

### UI0114

**`src/components/dashboard/TodoListCard.jsx / TodoListCard`** · `src/components/dashboard/TodoListCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/RightWorkflowSidebar.jsx`, `src/components/dashboard/UtilityTabs.jsx`. Module actions · `onOpen`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0115

**`src/components/dashboard/TomorrowRemindersCard.jsx / TomorrowRemindersCard`** · `src/components/dashboard/TomorrowRemindersCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/RightWorkflowSidebar.jsx`, `src/components/dashboard/UtilityTabs.jsx`, `src/components/modals/RemindersModal.jsx`. Module actions · `handleSend`, `handleSendRemaining`, `onOpen`, `onSent`, `sendBookingReminder`, `setBusyKeys`, `setModalRow`, `useStaffMessaging`, `useToast`, `useTomorrowReminders`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `disabled`, `error`, `loading`, `parseSupabaseFunctionError`, `pending`. Local flags · none identified locally. Test references · `src/test/uxRefinements.component.test.jsx`.

### UI0116

**`src/components/dashboard/UtilityTabs.jsx / UtilityTabs`** · `src/components/dashboard/UtilityTabs.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/WorkflowStatusStrip.jsx`. Module actions · `onCreateBooking`, `onCreateBookingFromWhatsApp`, `onOpen`, `onOpenTodos`, `onOpenWaitlist`, `setActive`. Data · delegated or no literal data object found. State and failure indicators · `loading`, `todoLoading`, `waitlistLoading`. Local flags · none identified locally. Test references · `src/components/dashboard/WorkflowStatusStrip.component.test.jsx`.

### UI0117

**`src/components/dashboard/WaitlistCard.jsx / WaitlistCard`** · `src/components/dashboard/WaitlistCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/RightWorkflowSidebar.jsx`, `src/components/dashboard/UtilityTabs.jsx`. Module actions · `onOpen`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0118

**`src/components/dashboard/WeekOverviewCard.jsx / WeekOverviewCard`** · `src/components/dashboard/WeekOverviewCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/OverviewDrawer.jsx`. Module actions · `onSelectDay`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `src/components/dashboard/WeekOverviewCard.component.test.jsx`.

### UI0119

**`src/components/dashboard/WeeklyRevenueCard.jsx / WeeklyRevenueCard`** · `src/components/dashboard/WeeklyRevenueCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/LeftSidebar.jsx`, `src/components/layout/AppContextRow.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0120

**`src/components/dashboard/WhatsAppInboxCard.jsx / WhatsAppInboxCard`** · `src/components/dashboard/WhatsAppInboxCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/RightWorkflowSidebar.jsx`, `src/components/dashboard/UtilityTabs.jsx`. Module actions · `handleOpenConversation`, `onCreateBooking`, `onOpen`, `openInbox`, `useNavigate`, `useWhatsAppSummary`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`. Local flags · none identified locally. Test references · `src/supabase/hooks/useAwaitingReply.component.test.jsx`, `src/test/uxRefinements.component.test.jsx`.

### UI0121

**`src/components/dashboard/WorkflowStatusStrip.jsx / WorkflowStatusStrip`** · `src/components/dashboard/WorkflowStatusStrip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`. Module actions · `onCreateBookingFromWhatsApp`, `onOpenTodos`, `onOpenWaitlist`, `onSelectFailure`, `setExpanded`. Data · delegated or no literal data object found. State and failure indicators · `onSelectFailure`, `todoLoading`, `waitlistLoading`. Local flags · none identified locally. Test references · `src/components/dashboard/WorkflowStatusStrip.component.test.jsx`.

### UI0122

**`src/components/dev/BookingWizardShellPreview.jsx / BookingWizardShellPreview`** · `src/components/dev/BookingWizardShellPreview.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffRoutes.jsx`. Module actions · `onBack`, `onConfirm`, `onNext`, `onSelect`, `setNote`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · `VITE_FORCE_OFFLINE`. Test references · no direct test reference located.

### UI0123

**`src/components/dev/ComposePreview.jsx / ComposePreview`** · `src/components/dev/ComposePreview.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffRoutes.jsx`. Module actions · `onGenerateReply`, `onSend`, `onSendTemplate`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0124

**`src/components/dev/CustomerDashboardCardsPreview.jsx / CustomerDashboardCardsPreview`** · `src/components/dev/CustomerDashboardCardsPreview.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/layout/StaffRoutes.jsx`. Module actions · `onAddressChange`, `onBook`, `onBookingChanged`, `onLoadMore`, `onRemove`, `onRetry`, `onSave`, `onSubscribe`, `saveError`, `setDetails`, `setEditing`, `setPastExpanded`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`, `saveError`, `saving`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0125

**`src/components/dev/DevConnectionBanner.jsx / DevConnectionBanner`** · `src/components/dev/DevConnectionBanner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/index.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `forceOffline`. Local flags · `VITE_FORCE_OFFLINE`, `VITE_SUPABASE_URL`. Test references · `src/components/dev/DevConnectionBanner.component.test.jsx`.

### UI0126

**`src/components/dev/NewClientPreview.jsx / NewClientPreview`** · `src/components/dev/NewClientPreview.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffRoutes.jsx`. Module actions · `addDog`, `addHuman`, `onAddBookings`, `onBookAnother`, `setDogN`, `setFailBooking`, `setOpen`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0127

**`src/components/dev/RightRailPreview.jsx / RightRailPreview`** · `src/components/dev/RightRailPreview.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffRoutes.jsx`. Module actions · `onOpenInbox`, `onOpenReminders`, `onOpenTodos`, `onOpenWaitlist`. Data · delegated or no literal data object found. State and failure indicators · `Pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0128

**`src/components/dev/UiKitchenSink.jsx / UiKitchenSink`** · `src/components/dev/UiKitchenSink.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `onCreateBookingFromWhatsApp`, `onOpenTodos`, `onOpenWaitlist`, `setLoading`, `setShellFooterOpen`, `setShellOpen`, `setTimeout`. Data · delegated or no literal data object found. State and failure indicators · `Disabled`, `Error`, `InlineError`, `Loading`, `Saving`, `disabled`, `loading`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0129

**`src/components/emergency/EmergencyClosureDashboardStage.jsx / EmergencyClosureDashboardStage`** · `src/components/emergency/EmergencyClosureDashboardStage.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/emergency/EmergencyRebookingModal.jsx`. Module actions · `cancelOriginalAsSalon`, `confirmSend`, `onApproveNotifications`, `onMarkManualAssistance`, `onRebookVisit`, `onResolveVisit`, `onRetryOrReconcileNotification`, `onSelectClosure`, `onStartNewClosure`, `onViewAppointmentDate`, `openRebookForm`, `openResolveForm`, `setActiveRebookVisitId`, `setActiveResolveVisitId`, `setCancelOriginalAsSalon`, `setConfirmSend`. Data · delegated or no literal data object found. State and failure indicators · `deliveryFailed`, `disabled`, `loading`, `notificationPending`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0130

**`src/components/emergency/EmergencyClosureSetupStages.jsx / EmergencyClosureSetupStages`** · `src/components/emergency/EmergencyClosureSetupStages.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/emergency/EmergencyRebookingModal.jsx`. Module actions · `confirmActivation`, `handleAddReplacementDate`, `handleRemoveDate`, `handleUpdateDateAuth`, `onActivate`, `onChangeClosureDate`, `onChangeInternalNote`, `onChangeReasonCode`, `onChangeReplacementDates`, `onChangeStage`, `onTogglePartialManualResolution`, `setCandidateDate`, `setConfirmActivation`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0131

**`src/components/emergency/EmergencyRebookingModal.jsx / EmergencyRebookingModal`** · `src/components/emergency/EmergencyRebookingModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `handleActivate`, `loadClosures`, `loadDashboard`, `markManualAssistance`, `onActivate`, `onApproveNotifications`, `onChangeClosureDate`, `onChangeInternalNote`, `onChangeReasonCode`, `onChangeReplacementDates`, `onChangeStage`, `onMarkBookingUpdates`, `onMarkManualAssistance`, `onRebookVisit`, `onRefreshBookings`, `onRefreshDiary`. Data · delegated or no literal data object found. State and failure indicators · `clearError`, `error`, `loading`. Local flags · none identified locally. Test references · `src/components/emergency/EmergencyRebookingModal.component.test.tsx`.

### UI0132

**`src/components/layout/AppContextRow.jsx / AppContextRow`** · `src/components/layout/AppContextRow.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `onGoToday`, `onNavigateDay`, `onOpenCalendar`, `setRevenue`, `useLocation`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/layout/AppContextRow.component.test.jsx`, `src/test/uxRefinements.component.test.jsx`.

### UI0133

**`src/components/layout/AppToolbar.jsx / AppToolbar`** · `src/components/layout/AppToolbar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addEventListener`, `onNewBooking`, `onNewClient`, `onNewDog`, `onOpenSearch`, `onSignOut`, `openMenu`, `removeEventListener`, `setOpenMenu`, `showSamplePreviewLabel`, `useNavigate`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/layout/AppToolbar.component.test.jsx`, `src/hooks/useWeekNav.component.test.jsx`.

### UI0134

**`src/components/layout/CalendarTabs.jsx / CalendarTabs`** · `src/components/layout/CalendarTabs.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `handleKeyDown`, `onSelectDay`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/layout/CalendarTabs.component.test.jsx`, `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0135

**`src/components/layout/ClosedDayView.jsx / ClosedDayView`** · `src/components/layout/ClosedDayView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/BookingMainPanel.jsx`. Module actions · `onOpen`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/layout/ClosedDayView.component.test.jsx`.

### UI0136

**`src/components/layout/DayTab.jsx / DayTab`** · `src/components/layout/DayTab.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/MiniCalendarCard.jsx`, `src/components/dashboard/WeekOverviewCard.jsx`, `src/components/layout/CalendarTabs.jsx`. Module actions · `setHours`. Data · delegated or no literal data object found. State and failure indicators · `isLoading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0137

**`src/components/layout/MobileNavStrip.jsx / MobileNavStrip`** · `src/components/layout/MobileNavStrip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/AppToolbar.jsx`. Module actions · `useAwaitingReply`, `usePendingSignupsCount`. Data · `humans`. State and failure indicators · `pending`. Local flags · none identified locally. Test references · `src/components/layout/AppToolbar.component.test.jsx`, `src/hooks/useWeekNav.component.test.jsx`, `src/supabase/hooks/useAwaitingReply.component.test.jsx`.

### UI0138

**`src/components/layout/StaffModals.jsx / AddDogModal`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`, `src/components/views/DogsView.jsx`. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/AddDogModal.component.test.jsx`.

### UI0139

**`src/components/layout/StaffModals.jsx / BookingDetailModal`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/BookingCardNew.jsx`. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/booking/BookingCardNew.deliveryWiring.component.test.jsx`, `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/BookingDetailModal.autosave.component.test.jsx`, `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`.

### UI0140

**`src/components/layout/StaffModals.jsx / CollectionNoticeModal`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/collection-notice/CollectionNoticeModal.component.test.jsx`, `src/components/modals/collection-notice/CollectionNoticeModal.offline.component.test.jsx`.

### UI0141

**`src/components/layout/StaffModals.jsx / DatePickerModal`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/DatePickerModal.component.test.jsx`.

### UI0142

**`src/components/layout/StaffModals.jsx / DogCardModal`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/DogCardModal.characterisation.component.test.jsx`, `src/components/modals/DogCardModal.component.test.jsx`, `src/components/modals/DogCardModal.photoUpload.component.test.jsx`.

### UI0143

**`src/components/layout/StaffModals.jsx / FreedSpaceWaitlistPrompt`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/FreedSpaceWaitlistPrompt.component.test.jsx`.

### UI0144

**`src/components/layout/StaffModals.jsx / HumanCardModal`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `e2e/booking-modal-continuity.spec.ts`, `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/layout/StaffShellWhatsappReenable.component.test.jsx`, `src/components/modals/HumanCardModal.component.test.jsx`.

### UI0145

**`src/components/layout/StaffModals.jsx / NewBookingModal`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/NewBookingModal.component.test.jsx`, `src/components/modals/NewBookingModal.receiptScope.component.test.jsx`, `src/engine/capacity.test.js`.

### UI0146

**`src/components/layout/StaffModals.jsx / NewClientWizard`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/NewClientPreview.jsx`. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/new-client/NewClientWizard.component.test.jsx`.

### UI0147

**`src/components/layout/StaffModals.jsx / StaffModals`** · `src/components/layout/StaffModals.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addDog`, `addHuman`, `deleteDog`, `deleteHuman`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleDatePick`, `handleRemove`, `handleUpdate`, `loadErrors`, `markWhatsappReenabled`, `onAdd`, `onAddAnother`, `onAddBookings`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `ProfileLoading`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/appShell.test.ts`, `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/layout/StaffShellWhatsappReenable.component.test.jsx`.

### UI0148

**`src/components/layout/StaffRoutes.jsx / BookingWizardShellPreview`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · no direct test reference located.

### UI0149

**`src/components/layout/StaffRoutes.jsx / CashUpView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/views/reports/ReportsRouteBoundaries.component.test.jsx`.

### UI0150

**`src/components/layout/StaffRoutes.jsx / ComposePreview`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · no direct test reference located.

### UI0151

**`src/components/layout/StaffRoutes.jsx / CustomerDashboardCardsPreview`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · no direct test reference located.

### UI0152

**`src/components/layout/StaffRoutes.jsx / DogsView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/views/DogsView.component.test.jsx`.

### UI0153

**`src/components/layout/StaffRoutes.jsx / HumansView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/views/HumansView.component.test.jsx`.

### UI0154

**`src/components/layout/StaffRoutes.jsx / InboxView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/layout/StaffShellWhatsappReenable.component.test.jsx`, `src/components/views/inbox/InboxView.component.test.jsx`.

### UI0155

**`src/components/layout/StaffRoutes.jsx / NeedsAttentionView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/views/NeedsAttentionView.component.test.jsx`.

### UI0156

**`src/components/layout/StaffRoutes.jsx / NewClientPreview`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · no direct test reference located.

### UI0157

**`src/components/layout/StaffRoutes.jsx / ReportsInsightsView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/views/reports/ReportsInsights.loading.component.test.jsx`, `src/components/views/reports/ReportsRouteBoundaries.component.test.jsx`.

### UI0158

**`src/components/layout/StaffRoutes.jsx / ReportsLayout`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/views/reports/ReportsLayout.component.test.jsx`.

### UI0159

**`src/components/layout/StaffRoutes.jsx / RightRailPreview`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · no direct test reference located.

### UI0160

**`src/components/layout/StaffRoutes.jsx / SettingsView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/views/SettingsView.component.test.jsx`, `src/test/viteConfig.test.js`.

### UI0161

**`src/components/layout/StaffRoutes.jsx / StaffRoutes`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/appShell.test.ts`, `src/components/layout/StaffShellWhatsappReenable.component.test.jsx`.

### UI0162

**`src/components/layout/StaffRoutes.jsx / TodayView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/ui/ErrorBoundary.component.test.jsx`, `src/components/views/today/today.component.test.jsx`, `src/lib/sentry.test.js`, `src/supabase/hooks/useBookings.component.test.jsx`.

### UI0163

**`src/components/layout/StaffRoutes.jsx / WeekCalendarView`** · `src/components/layout/StaffRoutes.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · `addClosure`, `fetchArchivedDogs`, `fetchArchivedHumans`, `handleAddSlot`, `handleDatePick`, `handleOverride`, `handleRemoveSlot`, `handleUpdate`, `loadError`, `loadErrors`, `loadMore`, `markWhatsappReenabled`, `onApproveSignup`, `onDeclineSignup`, `onLetterChange`, `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · `bookingRulesError`, `bookingRulesLoading`, `bookingsError`, `bookingsLoading`, `isInitialLoading`, `isLoading`, `loadError`. Local flags · `VITE_FORCE_OFFLINE`. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0164

**`src/components/layout/WeekCalendarView.jsx / BroadcastMessageModal`** · `src/components/layout/WeekCalendarView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `confirmDayToggle`, `confirmLabel`, `confirmRemoveSlot`, `handleAddSlot`, `handleConfirmDayToggle`, `handleDatePick`, `handleOverride`, `handlePrintDaySheet`, `handleRemoveSlot`, `handleReopenClosure`, `handleSaveClosure`, `handleSaveClosureReason`, `handleSelectFailure`, `handleUpdate`, `onAddSlot`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `dayTogglePending`, `error`, `handleSelectFailure`, `loading`, `onSelectFailure`, `pending`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`, `src/components/modals/day-closure/BroadcastMessageModal.component.test.jsx`.

### UI0165

**`src/components/layout/WeekCalendarView.jsx / CloseTimesDialog`** · `src/components/layout/WeekCalendarView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `confirmDayToggle`, `confirmLabel`, `confirmRemoveSlot`, `handleAddSlot`, `handleConfirmDayToggle`, `handleDatePick`, `handleOverride`, `handlePrintDaySheet`, `handleRemoveSlot`, `handleReopenClosure`, `handleSaveClosure`, `handleSaveClosureReason`, `handleSelectFailure`, `handleUpdate`, `onAddSlot`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `dayTogglePending`, `error`, `handleSelectFailure`, `loading`, `onSelectFailure`, `pending`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`, `src/components/modals/CloseTimesDialog.component.test.jsx`.

### UI0166

**`src/components/layout/WeekCalendarView.jsx / EmergencyRebookingModal`** · `src/components/layout/WeekCalendarView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `confirmDayToggle`, `confirmLabel`, `confirmRemoveSlot`, `handleAddSlot`, `handleConfirmDayToggle`, `handleDatePick`, `handleOverride`, `handlePrintDaySheet`, `handleRemoveSlot`, `handleReopenClosure`, `handleSaveClosure`, `handleSaveClosureReason`, `handleSelectFailure`, `handleUpdate`, `onAddSlot`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `dayTogglePending`, `error`, `handleSelectFailure`, `loading`, `onSelectFailure`, `pending`. Local flags · none identified locally. Test references · `src/components/emergency/EmergencyRebookingModal.component.test.tsx`, `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0167

**`src/components/layout/WeekCalendarView.jsx / RemindersModal`** · `src/components/layout/WeekCalendarView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `confirmDayToggle`, `confirmLabel`, `confirmRemoveSlot`, `handleAddSlot`, `handleConfirmDayToggle`, `handleDatePick`, `handleOverride`, `handlePrintDaySheet`, `handleRemoveSlot`, `handleReopenClosure`, `handleSaveClosure`, `handleSaveClosureReason`, `handleSelectFailure`, `handleUpdate`, `onAddSlot`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `dayTogglePending`, `error`, `handleSelectFailure`, `loading`, `onSelectFailure`, `pending`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0168

**`src/components/layout/WeekCalendarView.jsx / TodoModal`** · `src/components/layout/WeekCalendarView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/ClosingChecklist.jsx`. Module actions · `addClosure`, `confirmDayToggle`, `confirmLabel`, `confirmRemoveSlot`, `handleAddSlot`, `handleConfirmDayToggle`, `handleDatePick`, `handleOverride`, `handlePrintDaySheet`, `handleRemoveSlot`, `handleReopenClosure`, `handleSaveClosure`, `handleSaveClosureReason`, `handleSelectFailure`, `handleUpdate`, `onAddSlot`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `dayTogglePending`, `error`, `handleSelectFailure`, `loading`, `onSelectFailure`, `pending`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`, `src/components/modals/TodoModal.closureIntegrity.component.test.jsx`, `src/components/modals/TodoModal.rescheduleRequest.component.test.jsx`.

### UI0169

**`src/components/layout/WeekCalendarView.jsx / WaitlistModal`** · `src/components/layout/WeekCalendarView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addClosure`, `confirmDayToggle`, `confirmLabel`, `confirmRemoveSlot`, `handleAddSlot`, `handleConfirmDayToggle`, `handleDatePick`, `handleOverride`, `handlePrintDaySheet`, `handleRemoveSlot`, `handleReopenClosure`, `handleSaveClosure`, `handleSaveClosureReason`, `handleSelectFailure`, `handleUpdate`, `onAddSlot`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `dayTogglePending`, `error`, `handleSelectFailure`, `loading`, `onSelectFailure`, `pending`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`, `src/components/modals/WaitlistModal.component.test.jsx`.

### UI0170

**`src/components/layout/WeekCalendarView.jsx / WeekCalendarView`** · `src/components/layout/WeekCalendarView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `addClosure`, `confirmDayToggle`, `confirmLabel`, `confirmRemoveSlot`, `handleAddSlot`, `handleConfirmDayToggle`, `handleDatePick`, `handleOverride`, `handlePrintDaySheet`, `handleRemoveSlot`, `handleReopenClosure`, `handleSaveClosure`, `handleSaveClosureReason`, `handleSelectFailure`, `handleUpdate`, `onAddSlot`. Data · delegated or no literal data object found. State and failure indicators · `bookingsError`, `bookingsLoading`, `dayTogglePending`, `error`, `handleSelectFailure`, `loading`, `onSelectFailure`, `pending`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`.

### UI0171

**`src/components/modals/AddDogModal.jsx / AddDogModal`** · `src/components/modals/AddDogModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`, `src/components/modals/HumanCardModal.jsx`, `src/components/views/DogsView.jsx`. Module actions · `addAnother`, `handleSubmit`, `markRequired`, `onAdd`, `onAddAnother`, `onAddHuman`, `selectOwner`, `setAlerts`, `setAllergyInput`, `setBreed`, `setColour`, `setCustomBreed`, `setDobMonth`, `setDobYear`, `setFieldErrors`, `setGender`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `Saving`, `clearFieldError`, `disabled`, `error`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/AddDogModal.component.test.jsx`.

### UI0172

**`src/components/modals/AddHumanModal.jsx / AddHumanModal`** · `src/components/modals/AddHumanModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `handleSubmit`, `markRequired`, `onAdd`, `onUpdateDog`, `removeDog`, `setAddress`, `setDogQuery`, `setDuplicate`, `setEmail`, `setError`, `setName`, `setNotes`, `setPhone`, `setSelectedDogIds`, `setSms`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `disabled`, `error`, `phoneError`, `setError`. Local flags · none identified locally. Test references · `src/components/modals/AddHumanModal.component.test.jsx`.

### UI0173

**`src/components/modals/BookingDetailModal.jsx / BookingDetailModal`** · `src/components/modals/BookingDetailModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/BookingCardNew.jsx`, `src/components/layout/StaffModals.jsx`. Module actions · `cancelOverride`, `cancelSaveOverride`, `confirmOverride`, `confirmSaveOverride`, `fetchHumanById`, `handleCloseAttempt`, `handleReminderSent`, `handleSave`, `onAdd`, `onAddHuman`, `onBookAgain`, `onCancelEdit`, `onEnterEdit`, `onMarkReceived`, `onMessageOwner`, `onOpenCamera`. Data · delegated or no literal data object found. State and failure indicators · `saveError`, `saving`, `setSaveError`, `setSaving`, `useBookingDeliveryFailure`. Local flags · none identified locally. Test references · `src/components/booking/BookingCardNew.deliveryWiring.component.test.jsx`, `src/components/modals/BookingDetailModal.autosave.component.test.jsx`, `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/BookingDetailModal.component.test.jsx`, `src/debtSizeRatchet.test.ts`.

### UI0174

**`src/components/modals/ChainBookingModal.jsx / ChainBookingModal`** · `src/components/modals/ChainBookingModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/dog-card/DogChainBooking.jsx`. Module actions · `addFirstAppointment`, `addNextAppointment`, `addWeeks`, `cancelLabel`, `confirmLabel`, `confirmPendingOverride`, `handleDone`, `onConfirm`, `onCreateChain`, `onUpdateDog`, `removeLink`, `setChain`, `setCreating`, `setCustomPrice`, `setDate`, `setFirstDateStr`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`. Local flags · none identified locally. Test references · `src/components/modals/DogCardModal.characterisation.component.test.jsx`.

### UI0175

**`src/components/modals/CloseTimesDialog.jsx / CloseTimesDialog`** · `src/components/modals/CloseTimesDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `handleSave`, `onSave`, `saveError`, `setFrom`, `setReason`, `setSaveError`, `setSaving`, `setTo`, `submitLabel`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `saveError`, `saving`, `setSaveError`, `setSaving`, `visibleError`. Local flags · none identified locally. Test references · `src/components/modals/CloseTimesDialog.component.test.jsx`.

### UI0176

**`src/components/modals/ConfirmDeleteModal.jsx / ConfirmDeleteModal`** · `src/components/modals/ConfirmDeleteModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/BookingActions.jsx`. Module actions · `confirmLabel`, `handleConfirm`, `onConfirm`, `setAcknowledged`, `setSubmitting`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0177

**`src/components/modals/ConfirmDialog.jsx / ConfirmDialog`** · `src/components/modals/ConfirmDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/BookingCardNew.jsx`, `src/components/booking/CapacityOverrideDialog.jsx`, `src/components/customer/BookingCard.jsx`, `src/components/customer/CustomerDashboard.jsx`, `src/components/layout/WeekCalendarView.jsx`. Module actions · `cancelLabel`, `confirmClass`, `confirmLabel`, `onConfirm`, `useId`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0178

**`src/components/modals/DatePickerModal.jsx / DatePickerModal`** · `src/components/modals/DatePickerModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.jsx`. Module actions · `onSelectDate`, `setViewMonth`, `setViewYear`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/DatePickerModal.component.test.jsx`.

### UI0179

**`src/components/modals/DogCardModal.jsx / DogCardModal`** · `src/components/modals/DogCardModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `fetchBookingHistoryForDog`, `fetchDogById`, `fetchHumanById`, `handleAdd`, `handleCancel`, `handleEditBreedChange`, `handleEditSizeChange`, `handlePhotoFile`, `handleSave`, `onAddHuman`, `onBook`, `onConfirm`, `onConfirmed`, `onDeleteDog`. Data · delegated or no literal data object found. State and failure indicators · `DogCardLoading`, `error`, `friendlyDogPhotoError`, `loading`, `onFailed`. Local flags · none identified locally. Test references · `src/components/modals/DogCardModal.characterisation.component.test.jsx`, `src/components/modals/DogCardModal.component.test.jsx`, `src/components/modals/DogCardModal.photoUpload.component.test.jsx`, `src/test/viteConfig.test.js`.

### UI0180

**`src/components/modals/FreedSpaceWaitlistPrompt.jsx / FreedSpaceWaitlistPrompt`** · `src/components/modals/FreedSpaceWaitlistPrompt.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `onBookPerson`, `onFreedSpace`, `onOpenHuman`, `setSpace`, `useWaitlistUpcoming`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/FreedSpaceWaitlistPrompt.component.test.jsx`.

### UI0181

**`src/components/modals/HumanCardModal.jsx / HumanCardModal`** · `src/components/modals/HumanCardModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `cancelArchive`, `cancelDelete`, `cancelEdit`, `confirmArchive`, `confirmDelete`, `fetchHumanById`, `handleApproveSignup`, `handleCopyPhone`, `handleLinkTrustedOnDog`, `handleOpenBooking`, `handlePhoneTaken`, `handleRejectSignup`, `handleShowHistory`, `onAdd`, `onAddDog`, `onAddHuman`. Data · delegated or no literal data object found. State and failure indicators · `HumanCardPending`, `bookingsError`, `bookingsLoading`, `pending`, `saving`. Local flags · none identified locally. Test references · `e2e/booking-modal-continuity.spec.ts`, `src/components/layout/StaffShellWhatsappReenable.component.test.jsx`, `src/components/modals/HumanCardModal.component.test.jsx`, `src/components/modals/human-card/useHumanCardActions.component.test.jsx`, `src/debtSizeRatchet.test.ts`.

### UI0182

**`src/components/modals/NewBookingModal.jsx / NewBookingModal`** · `src/components/modals/NewBookingModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `cancelLabel`, `confirmCapacityOverride`, `confirmLabel`, `confirmNotifyRecipients`, `fetchTrustedContactsForHuman`, `handleAddAnotherDog`, `handleAddonsChange`, `handleClearAll`, `handleConfirm`, `handleOpenAddDog`, `handleRemoveDog`, `handleSelectDate`, `handleSelectEntry`, `handleSelectSlot`, `handleServiceChange`, `handleSizeChange`. Data · delegated or no literal data object found. State and failure indicators · `bareError`, `disabled`, `error`, `isSaving`, `loading`, `searchFailed`, `setError`, `setIsSaving`. Local flags · none identified locally. Test references · `src/components/layout/StaffModals.bookingPricing.component.test.jsx`, `src/components/layout/StaffModals.parkedConfirmation.component.test.jsx`, `src/components/modals/NewBookingModal.component.test.jsx`, `src/components/modals/NewBookingModal.receiptScope.component.test.jsx`, `src/engine/capacity.test.js`.

### UI0183

**`src/components/modals/PhotoGalleryModal.jsx / PhotoGalleryModal`** · `src/components/modals/PhotoGalleryModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/dog-card/DogPhotoGallery.jsx`. Module actions · `deletePhoto`, `fetchPhotosForDog`, `handleDelete`, `handleRetry`, `handleUpdateNotes`, `onDelete`, `onError`, `onUpdateNotes`, `setError`, `setFailedIds`, `setLoading`, `setPhotos`, `setSelectedPhoto`, `setTimeout`, `updatePhotoNotes`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `loading`, `onError`, `setError`, `setLoading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0184

**`src/components/modals/PhotoLightbox.jsx / PhotoLightbox`** · `src/components/modals/PhotoLightbox.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/PhotoGalleryModal.jsx`. Module actions · `confirmLabel`, `handleDelete`, `handleSaveNotes`, `onConfirm`, `onDelete`, `onError`, `onUpdateNotes`, `setDeleting`, `setEditingNotes`, `setImgFailed`, `setNotesValue`, `setShowDeleteConfirm`, `showDeleteConfirm`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `imgFailed`, `onError`, `setImgFailed`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0185

**`src/components/modals/PhotoUploadModal.jsx / PhotoUploadModal`** · `src/components/modals/PhotoUploadModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`. Module actions · `handleFileChange`, `handleSave`, `onSaved`, `setError`, `setFile`, `setNotes`, `setPreview`, `setSaving`. Data · delegated or no literal data object found. State and failure indicators · `Failed`, `InlineError`, `Saving`, `disabled`, `error`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/PhotoUploadModal.component.test.jsx`.

### UI0186

**`src/components/modals/RecurringBookingModal.jsx / RecurringBookingModal`** · `src/components/modals/RecurringBookingModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`. Module actions · `cancelBookings`, `confirmLabel`, `handleCancelFuture`, `onCloseParent`, `onConfirm`, `setCancelling`, `setShowCancelAll`, `showCancelAll`, `useGroupBookings`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `error`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`.

### UI0187

**`src/components/modals/RemindersModal.jsx / RemindersModal`** · `src/components/modals/RemindersModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0188

**`src/components/modals/RescheduleModal.jsx / RescheduleModal`** · `src/components/modals/RescheduleModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`. Module actions · `handleConfirm`, `loadDayOccupancy`, `onConfirm`, `setDayBookings`, `setReloadKey`, `setSelectedDateStr`, `setSelectedSlot`, `setSlotsError`, `setSlotsLoading`, `setViewMonth`, `setViewYear`, `useMonthBookings`, `useMonthDaySettings`, `useStaffAvailability`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `loading`, `monthBookingsLoading`, `monthDaySettingsLoading`, `monthLoading`, `setSlotsError`, `setSlotsLoading`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/RescheduleModal.component.test.jsx`, `src/components/modals/RescheduleModal.occupancy.component.test.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.rescheduleResult.component.test.jsx`, `src/engine/capacity.test.js`.

### UI0189

**`src/components/modals/TodoModal.jsx / ClosureRearrangementTodo`** · `src/components/modals/TodoModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addTodo`, `handleAdd`, `handleApprove`, `handleComplete`, `handleDeny`, `handleMove`, `handleOpen`, `handleRemove`, `handleToggle`, `onOpenClosureVisit`, `onOpened`, `removeTodo`, `setDecisionReason`, `setDenying`, `setInFlight`, `setInput`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `Loading`, `disabled`, `error`, `loading`, `reportFailure`. Local flags · none identified locally. Test references · `src/components/modals/TodoModal.closureIntegrity.component.test.jsx`, `src/components/modals/TodoModal.rescheduleRequest.component.test.jsx`.

### UI0190

**`src/components/modals/TodoModal.jsx / RescheduleRequestTodo`** · `src/components/modals/TodoModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addTodo`, `handleAdd`, `handleApprove`, `handleComplete`, `handleDeny`, `handleMove`, `handleOpen`, `handleRemove`, `handleToggle`, `onOpenClosureVisit`, `onOpened`, `removeTodo`, `setDecisionReason`, `setDenying`, `setInFlight`, `setInput`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `Loading`, `disabled`, `error`, `loading`, `reportFailure`. Local flags · none identified locally. Test references · `src/components/modals/TodoModal.closureIntegrity.component.test.jsx`, `src/components/modals/TodoModal.rescheduleRequest.component.test.jsx`.

### UI0191

**`src/components/modals/TodoModal.jsx / TodoModal`** · `src/components/modals/TodoModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`, `src/components/views/today/ClosingChecklist.jsx`. Module actions · `addTodo`, `handleAdd`, `handleApprove`, `handleComplete`, `handleDeny`, `handleMove`, `handleOpen`, `handleRemove`, `handleToggle`, `onOpenClosureVisit`, `onOpened`, `removeTodo`, `setDecisionReason`, `setDenying`, `setInFlight`, `setInput`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `Loading`, `disabled`, `error`, `loading`, `reportFailure`. Local flags · none identified locally. Test references · `src/components/modals/TodoModal.closureIntegrity.component.test.jsx`, `src/components/modals/TodoModal.rescheduleRequest.component.test.jsx`.

### UI0192

**`src/components/modals/TodoModal.jsx / UnavailableTypedTodo`** · `src/components/modals/TodoModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addTodo`, `handleAdd`, `handleApprove`, `handleComplete`, `handleDeny`, `handleMove`, `handleOpen`, `handleRemove`, `handleToggle`, `onOpenClosureVisit`, `onOpened`, `removeTodo`, `setDecisionReason`, `setDenying`, `setInFlight`, `setInput`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `Loading`, `disabled`, `error`, `loading`, `reportFailure`. Local flags · none identified locally. Test references · `src/components/modals/TodoModal.closureIntegrity.component.test.jsx`, `src/components/modals/TodoModal.rescheduleRequest.component.test.jsx`.

### UI0193

**`src/components/modals/WaitlistModal.jsx / WaitlistModal`** · `src/components/modals/WaitlistModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `confirmLabel`, `confirmRemove`, `handleJoin`, `onConfirm`, `onOpenHuman`, `setAddingId`, `setConfirmRemove`, `setShowAdd`, `setTerm`, `showAdd`, `useToast`, `useWaitlistCandidates`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `Loading`, `disabled`, `error`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/WaitlistModal.component.test.jsx`.

### UI0194

**`src/components/modals/booking-detail/AppointmentDetailsCard.jsx / AppointmentDetailsCard`** · `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `onOpenDatePicker`, `onOpenHuman`, `setEditData`, `setSaveError`, `useNavigate`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `setSaveError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0195

**`src/components/modals/booking-detail/BookingActions.jsx / BookingActions`** · `src/components/modals/booking-detail/BookingActions.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`, `src/components/modals/NewBookingModal.jsx`. Module actions · `cancelCause`, `cancelError`, `cancelLabel`, `cancelReason`, `cancelSaving`, `confirmLabel`, `onAdd`, `onCancelEdit`, `onConfirm`, `onRemove`, `onReschedule`, `onSave`, `onUpdate`, `setCancelCause`, `setCancelError`, `setCancelReason`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `cancelError`, `cancelSaving`, `disabled`, `error`, `pending`, `saving`, `setCancelError`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingActions.component.test.jsx`, `src/test/uxRefinements.component.test.jsx`.

### UI0196

**`src/components/modals/booking-detail/BookingAlerts.jsx / BookingAlerts`** · `src/components/modals/booking-detail/BookingAlerts.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `setAllergyInput`, `setEditData`, `setHasAllergy`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0197

**`src/components/modals/booking-detail/BookingDetailOverlays.jsx / BookingDetailOverlays`** · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `cancelLabel`, `cancelSaveOverride`, `confirmLabel`, `confirmSaveOverride`, `handleSelectDate`, `onCloseParent`, `onConfirm`, `onDiscard`, `onKeepEditing`, `onRemove`, `onSaved`, `onSelectDate`, `onUpdate`, `setEditData`, `setSaveError`, `setShowDatePicker`. Data · delegated or no literal data object found. State and failure indicators · `error`, `setSaveError`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingDetailOverlays.rescheduleResult.component.test.jsx`.

### UI0198

**`src/components/modals/booking-detail/BookingDetailOverlays.jsx / DatePickerModal`** · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `cancelLabel`, `cancelSaveOverride`, `confirmLabel`, `confirmSaveOverride`, `handleSelectDate`, `onCloseParent`, `onConfirm`, `onDiscard`, `onKeepEditing`, `onRemove`, `onSaved`, `onSelectDate`, `onUpdate`, `setEditData`, `setSaveError`, `setShowDatePicker`. Data · delegated or no literal data object found. State and failure indicators · `error`, `setSaveError`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/DatePickerModal.component.test.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.rescheduleResult.component.test.jsx`.

### UI0199

**`src/components/modals/booking-detail/BookingDetailOverlays.jsx / PhotoUploadModal`** · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelLabel`, `cancelSaveOverride`, `confirmLabel`, `confirmSaveOverride`, `handleSelectDate`, `onCloseParent`, `onConfirm`, `onDiscard`, `onKeepEditing`, `onRemove`, `onSaved`, `onSelectDate`, `onUpdate`, `setEditData`, `setSaveError`, `setShowDatePicker`. Data · delegated or no literal data object found. State and failure indicators · `error`, `setSaveError`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/PhotoUploadModal.component.test.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.rescheduleResult.component.test.jsx`.

### UI0200

**`src/components/modals/booking-detail/BookingDetailOverlays.jsx / RecurringBookingModal`** · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelLabel`, `cancelSaveOverride`, `confirmLabel`, `confirmSaveOverride`, `handleSelectDate`, `onCloseParent`, `onConfirm`, `onDiscard`, `onKeepEditing`, `onRemove`, `onSaved`, `onSelectDate`, `onUpdate`, `setEditData`, `setSaveError`, `setShowDatePicker`. Data · delegated or no literal data object found. State and failure indicators · `error`, `setSaveError`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.rescheduleResult.component.test.jsx`.

### UI0201

**`src/components/modals/booking-detail/BookingDetailOverlays.jsx / RescheduleModal`** · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelLabel`, `cancelSaveOverride`, `confirmLabel`, `confirmSaveOverride`, `handleSelectDate`, `onCloseParent`, `onConfirm`, `onDiscard`, `onKeepEditing`, `onRemove`, `onSaved`, `onSelectDate`, `onUpdate`, `setEditData`, `setSaveError`, `setShowDatePicker`. Data · delegated or no literal data object found. State and failure indicators · `error`, `setSaveError`. Local flags · none identified locally. Test references · `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/RescheduleModal.component.test.jsx`, `src/components/modals/RescheduleModal.occupancy.component.test.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.rescheduleResult.component.test.jsx`, `src/engine/capacity.test.js`.

### UI0202

**`src/components/modals/booking-detail/BookingHeader.jsx / BookingHeader`** · `src/components/modals/booking-detail/BookingHeader.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `onEnterEdit`, `onMessageOwner`, `onOpenCamera`, `onOpenDog`, `onOpenHuman`, `openDog`, `setEditData`, `setSaveError`. Data · delegated or no literal data object found. State and failure indicators · `setSaveError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0203

**`src/components/modals/booking-detail/BookingMetaFooters.jsx / BookingMetaFooters`** · `src/components/modals/booking-detail/BookingMetaFooters.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `useStaffName`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingMetaFooters.component.test.jsx`.

### UI0204

**`src/components/modals/booking-detail/BookingMetaFooters.jsx / ConfirmedFooter`** · `src/components/modals/booking-detail/BookingMetaFooters.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `useStaffName`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingMetaFooters.component.test.jsx`.

### UI0205

**`src/components/modals/booking-detail/BookingMetaFooters.jsx / CreatedByFooter`** · `src/components/modals/booking-detail/BookingMetaFooters.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `useStaffName`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingMetaFooters.component.test.jsx`.

### UI0206

**`src/components/modals/booking-detail/BookingMetaFooters.jsx / OverrideAuditFooter`** · `src/components/modals/booking-detail/BookingMetaFooters.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `useStaffName`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingMetaFooters.component.test.jsx`.

### UI0207

**`src/components/modals/booking-detail/BookingReminderModal.jsx / BookingReminderModal`** · `src/components/modals/booking-detail/BookingReminderModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `onSent`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0208

**`src/components/modals/booking-detail/BookingReminderModal.jsx / SendReminderModal`** · `src/components/modals/booking-detail/BookingReminderModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/TomorrowRemindersCard.jsx`. Module actions · `onSent`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0209

**`src/components/modals/booking-detail/BookingStatusBar.jsx / BookingStatusBar`** · `src/components/modals/booking-detail/BookingStatusBar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `handleKeyNav`, `onRebook`, `onSolid`, `onUpdate`, `setAnnouncement`, `setSavingStatus`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingStatusBar.component.test.jsx`.

### UI0210

**`src/components/modals/booking-detail/DeliveryFailureCard.jsx / DeliveryFailureCard`** · `src/components/modals/booking-detail/DeliveryFailureCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `handleResend`, `handleSavePhone`, `onUpdateHuman`, `setEditing`, `setPhoneDraft`, `setPhoneError`, `setResending`, `setSavingPhone`, `useDeliveryFailures`, `useStaffMessaging`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `Saving`, `anyError`, `disabled`, `error`, `isHumanPhoneTakenError`, `parseSupabaseFunctionError`, `phoneError`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/DeliveryFailureCard.component.test.jsx`.

### UI0211

**`src/components/modals/booking-detail/DepositSection.jsx / DepositSection`** · `src/components/modals/booking-detail/DepositSection.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `markReceived`, `onMarkReceived`, `setCopied`, `setSaving`, `setTimeout`, `useDepositSettings`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `saving`, `setSaving`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/DepositSection.component.test.jsx`.

### UI0212

**`src/components/modals/booking-detail/ExitConfirmDialog.jsx / ExitConfirmDialog`** · `src/components/modals/booking-detail/ExitConfirmDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/BookingDetailOverlays.jsx`. Module actions · `onDiscard`, `onKeepEditing`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0213

**`src/components/modals/booking-detail/PaymentHistoryPanel.jsx / PaymentHistoryPanel`** · `src/components/modals/booking-detail/PaymentHistoryPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/ServicesPaymentCard.jsx`. Module actions · `onRestored`, `setOpen`, `setReason`, `setRestoreError`, `setRestoring`, `setSelectedId`, `submitRestore`, `useBookingPaymentHistory`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `Loading`, `disabled`, `error`, `loading`, `restoreError`, `setRestoreError`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/PaymentHistoryPanel.component.test.jsx`.

### UI0214

**`src/components/modals/booking-detail/PaymentStateSection.jsx / PaymentStateSection`** · `src/components/modals/booking-detail/PaymentStateSection.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/ServicesPaymentCard.jsx`. Module actions · `markPaid`, `onUpdate`, `setEditData`, `setSavingMethod`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `depositValidationError`, `disabled`, `error`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/PaymentStateSection.component.test.jsx`.

### UI0215

**`src/components/modals/booking-detail/PickupPersonField.jsx / PickupPersonField`** · `src/components/modals/booking-detail/PickupPersonField.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`. Module actions · `setEditData`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/PickupPersonField.component.test.jsx`.

### UI0216

**`src/components/modals/booking-detail/ReminderCard.jsx / ReminderCard`** · `src/components/modals/booking-detail/ReminderCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `onSendReminder`, `showPickupMessage`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/ReminderCard.component.test.jsx`.

### UI0217

**`src/components/modals/booking-detail/ReminderCard.jsx / StatusIcon`** · `src/components/modals/booking-detail/ReminderCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onSendReminder`, `showPickupMessage`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/ReminderCard.component.test.jsx`.

### UI0218

**`src/components/modals/booking-detail/ServicesAddonsCard.jsx / ServicesAddonsCard`** · `src/components/modals/booking-detail/ServicesAddonsCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/ServicesPaymentCard.jsx`. Module actions · `saveAsUsual`, `setEditData`, `setSaveError`, `useSalonPricing`. Data · delegated or no literal data object found. State and failure indicators · `setSaveError`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/ServicesAddonsCard.component.test.jsx`.

### UI0219

**`src/components/modals/booking-detail/ServicesPaymentCard.jsx / ServicesPaymentCard`** · `src/components/modals/booking-detail/ServicesPaymentCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`. Module actions · `onPaymentRestored`, `onRestored`, `onUpdate`, `setEditData`, `setSaveError`. Data · delegated or no literal data object found. State and failure indicators · `setSaveError`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/ServicesPaymentCard.component.test.jsx`.

### UI0220

**`src/components/modals/booking-detail/shared.jsx / CardRow`** · `src/components/modals/booking-detail/shared.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0221

**`src/components/modals/booking-detail/shared.jsx / DetailRow`** · `src/components/modals/booking-detail/shared.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/MyDetailsCard.jsx`, `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`, `src/components/modals/booking-detail/PaymentStateSection.jsx`, `src/components/modals/booking-detail/PickupPersonField.jsx`, `src/components/modals/booking-detail/ServicesAddonsCard.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0222

**`src/components/modals/booking-detail/shared.jsx / FinanceLabel`** · `src/components/modals/booking-detail/shared.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/PaymentStateSection.jsx`, `src/components/modals/booking-detail/ServicesAddonsCard.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0223

**`src/components/modals/booking-detail/shared.jsx / LogisticsLabel`** · `src/components/modals/booking-detail/shared.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`, `src/components/modals/booking-detail/PickupPersonField.jsx`, `src/components/modals/booking-detail/ServicesAddonsCard.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0224

**`src/components/modals/booking-detail/shared.jsx / Row`** · `src/components/modals/booking-detail/shared.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`, `src/components/modals/booking-detail/PickupPersonField.jsx`, `src/components/modals/new-booking/NotifyRecipientsDialog.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingModelsTests.swift`, `ios/AuthCoreTests/BookingWizardTests.swift`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/modals/human-card/useHumanCardActions.component.test.jsx`, `src/engine/denials.test.ts`.

### UI0225

**`src/components/modals/booking-detail/shared.jsx / SectionCard`** · `src/components/modals/booking-detail/shared.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/ChainBookingModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0226

**`src/components/modals/collection-notice/CollectionNoticeModal.jsx / CollectionNoticeModal`** · `src/components/modals/collection-notice/CollectionNoticeModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`. Module actions · `handleSend`, `onCloseRef`, `sendSmsTemplate`, `sendWhatsAppTemplate`, `setContactLoadAttempt`, `setContactLoadError`, `setContactsUnavailable`, `setGate`, `setLoading`, `setMinutes`, `setReadyDogNames`, `setRecipients`, `setSendingId`, `setSentIds`, `setStep`, `setUnconfirmedIds`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `Loading`, `contactLoadError`, `disabled`, `error`, `loading`, `setContactLoadError`, `setLoading`. Local flags · none identified locally. Test references · `src/components/modals/collection-notice/CollectionNoticeModal.component.test.jsx`, `src/components/modals/collection-notice/CollectionNoticeModal.offline.component.test.jsx`.

### UI0227

**`src/components/modals/day-closure/BroadcastMessageModal.jsx / BroadcastMessageModal`** · `src/components/modals/day-closure/BroadcastMessageModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `setBusy`, `setDate`, `setError`, `setReason`, `setResult`, `setResultMode`, `useStaffMessaging`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `disabled`, `error`, `parseSupabaseFunctionError`, `setError`. Local flags · none identified locally. Test references · `src/components/modals/day-closure/BroadcastMessageModal.component.test.jsx`.

### UI0228

**`src/components/modals/dog-card/ConfirmReportedSize.jsx / ConfirmReportedSize`** · `src/components/modals/dog-card/ConfirmReportedSize.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `handleConfirm`, `onConfirmed`, `onFailed`, `onUpdateDog`, `setSaving`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `onFailed`, `saving`, `setSaving`. Local flags · none identified locally. Test references · `src/components/modals/dog-card/ConfirmReportedSize.component.test.jsx`.

### UI0229

**`src/components/modals/dog-card/DogCardActions.jsx / DogCardActions`** · `src/components/modals/dog-card/DogCardActions.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `onSave`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0230

**`src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardLoading`** · `src/components/modals/dog-card/DogCardFallbacks.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `DogCardLoading`, `Loading`, `ProfileLoading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0231

**`src/components/modals/dog-card/DogCardFallbacks.jsx / DogCardNotFound`** · `src/components/modals/dog-card/DogCardFallbacks.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `DogCardLoading`, `Loading`, `ProfileLoading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0232

**`src/components/modals/dog-card/DogCardHeader.jsx / DogCardHeader`** · `src/components/modals/dog-card/DogCardHeader.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `onEnterEdit`, `onOpenGallery`, `onPhotoFile`, `setEditBreed`, `setEditDobMonth`, `setEditDobYear`, `setEditName`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0233

**`src/components/modals/dog-card/DogChainBooking.jsx / ChainBookingModal`** · `src/components/modals/dog-card/DogChainBooking.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleAdd`, `onCreateChain`, `onUpdateDog`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/DogCardModal.characterisation.component.test.jsx`.

### UI0234

**`src/components/modals/dog-card/DogChainBooking.jsx / DogChainBooking`** · `src/components/modals/dog-card/DogChainBooking.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `handleAdd`, `onCreateChain`, `onUpdateDog`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0235

**`src/components/modals/dog-card/DogDetailsSection.jsx / DogDetailsSection`** · `src/components/modals/dog-card/DogDetailsSection.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `setAllergyInput`, `setEditAlerts`, `setEditColour`, `setEditIsPregnant`, `setEditMicrochip`, `setEditNeutered`, `setEditNotes`, `setEditOwnerId`, `setEditPrice`, `setEditSex`, `setEditSize`, `setEditVet`, `setHasAllergy`, `setOwnerSearchQuery`, `setShowOwnerSearch`, `showOwnerSearch`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0236

**`src/components/modals/dog-card/DogPhotoGallery.jsx / DogPhotoGallery`** · `src/components/modals/dog-card/DogPhotoGallery.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `deletePhoto`, `fetchPhotosForDog`, `updatePhotoNotes`, `useGroomPhotos`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0237

**`src/components/modals/dog-card/DogProfile.jsx / AboutDog`** · `src/components/modals/dog-card/DogProfile.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `onBook`, `onEditNotes`, `onGallery`, `onOpenBooking`, `onOpenOwner`, `onRepeat`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0238

**`src/components/modals/dog-card/DogProfile.jsx / DogProfile`** · `src/components/modals/dog-card/DogProfile.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `onBook`, `onEditNotes`, `onGallery`, `onOpenBooking`, `onOpenOwner`, `onRepeat`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0239

**`src/components/modals/dog-card/DogProfile.jsx / HandlingAlerts`** · `src/components/modals/dog-card/DogProfile.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `onBook`, `onEditNotes`, `onGallery`, `onOpenBooking`, `onOpenOwner`, `onRepeat`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0240

**`src/components/modals/dog-card/GroomingHistory.jsx / GroomingHistory`** · `src/components/modals/dog-card/GroomingHistory.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/DogCardModal.jsx`. Module actions · `cancelReason`, `handleRetry`, `onOpenBooking`, `setExpanded`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0241

**`src/components/modals/dog-card/LastGroomPhoto.jsx / LastGroomPhoto`** · `src/components/modals/dog-card/LastGroomPhoto.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/dog-card/DogProfile.jsx`. Module actions · `fetchReferencePhoto`, `onError`, `setOpen`, `setPhoto`, `useGroomPhotos`. Data · delegated or no literal data object found. State and failure indicators · `onError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0242

**`src/components/modals/human-card/AiMessagingPanel.jsx / AiMessagingPanel`** · `src/components/modals/human-card/AiMessagingPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onUpdateHuman`, `setAllowed`, `setSaving`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `saving`, `setSaving`. Local flags · none identified locally. Test references · `src/components/modals/human-card/AiMessagingPanel.component.test.jsx`.

### UI0243

**`src/components/modals/human-card/AtAGlanceStrip.jsx / AtAGlanceStrip`** · `src/components/modals/human-card/AtAGlanceStrip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onNewBookingForHuman`, `onOpenBooking`, `onShowHistory`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/human-card/AtAGlanceStrip.component.test.jsx`.

### UI0244

**`src/components/modals/human-card/AtAGlanceStrip.jsx / Tile`** · `src/components/modals/human-card/AtAGlanceStrip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onNewBookingForHuman`, `onOpenBooking`, `onShowHistory`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/human-card/AtAGlanceStrip.component.test.jsx`.

### UI0245

**`src/components/modals/human-card/BookingRulesPanel.jsx / BookingRulesPanel`** · `src/components/modals/human-card/BookingRulesPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onToggle`, `onUpdateHuman`, `setOpen`, `toggleBlocked`, `togglePreferred`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/human-card/BookingRulesPanel.component.test.jsx`.

### UI0246

**`src/components/modals/human-card/BookingRulesPanel.jsx / SlotRow`** · `src/components/modals/human-card/BookingRulesPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onToggle`, `onUpdateHuman`, `setOpen`, `toggleBlocked`, `togglePreferred`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/human-card/BookingRulesPanel.component.test.jsx`.

### UI0247

**`src/components/modals/human-card/BookingRulesPanel.jsx / SlotSection`** · `src/components/modals/human-card/BookingRulesPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onToggle`, `onUpdateHuman`, `setOpen`, `toggleBlocked`, `togglePreferred`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/human-card/BookingRulesPanel.component.test.jsx`.

### UI0248

**`src/components/modals/human-card/CancellationHistoryPanel.tsx / CancellationHistoryPanel`** · `src/components/modals/human-card/CancellationHistoryPanel.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/human-card/BookingRulesPanel.jsx`. Module actions · `setError`, `setHistory`, `setReason`, `setRefresh`, `setSaving`, `setWaiving`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `error`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/modals/human-card/CancellationHistoryPanel.component.test.tsx`.

### UI0249

**`src/components/modals/human-card/ContactPanel.jsx / ContactPanel`** · `src/components/modals/human-card/ContactPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `handleCopy`, `onCopy`, `onStartEdit`, `setEditAddress`, `setEditEmail`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0250

**`src/components/modals/human-card/ContactPanel.jsx / FieldInput`** · `src/components/modals/human-card/ContactPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleCopy`, `onCopy`, `onStartEdit`, `setEditAddress`, `setEditEmail`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0251

**`src/components/modals/human-card/ContactPanel.jsx / InlineRow`** · `src/components/modals/human-card/ContactPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleCopy`, `onCopy`, `onStartEdit`, `setEditAddress`, `setEditEmail`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0252

**`src/components/modals/human-card/DogPill.jsx / DogPill`** · `src/components/modals/human-card/DogPill.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onOpenDog`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0253

**`src/components/modals/human-card/DogsPanel.jsx / DogRow`** · `src/components/modals/human-card/DogsPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/DogsSection.jsx`, `src/components/views/booking-workspace/DogServicePicker.jsx`, `src/supabase/hooks/dogs/useDogsDirectory.ts`, `src/supabase/hooks/useTomorrowReminders.ts`. Module actions · `onOpenDog`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/CancelFlowModelTests.swift`, `ios/AuthCoreTests/HomeSelectorTests.swift`, `src/components/modals/human-card/DogsPanel.component.test.jsx`, `src/lib/whatsapp/flowBooking.test.ts`.

### UI0254

**`src/components/modals/human-card/DogsPanel.jsx / DogsPanel`** · `src/components/modals/human-card/DogsPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onOpenDog`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/human-card/DogsPanel.component.test.jsx`.

### UI0255

**`src/components/modals/human-card/HumanBookingHistory.jsx / HumanBookingHistory`** · `src/components/modals/human-card/HumanBookingHistory.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onBookAgain`, `onNewBookingForHuman`, `onOpenBooking`, `setExpanded`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/human-card/HumanBookingHistory.component.test.jsx`.

### UI0256

**`src/components/modals/human-card/HumanCardConfirmDialogs.jsx / HumanCardConfirmDialogs`** · `src/components/modals/human-card/HumanCardConfirmDialogs.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `onCancelArchive`, `onCancelDelete`, `onConfirm`, `onConfirmArchive`, `onConfirmDelete`, `onDiscardEdits`, `onKeepEditing`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/human-card/HumanCardConfirmDialogs.component.test.jsx`.

### UI0257

**`src/components/modals/human-card/HumanCardFallbacks.jsx / HumanCardPending`** · `src/components/modals/human-card/HumanCardFallbacks.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `HumanCardPending`, `Loading`, `ProfileLoading`, `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0258

**`src/components/modals/human-card/HumanEditFooter.jsx / HumanEditFooter`** · `src/components/modals/human-card/HumanEditFooter.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onDelete`, `onSave`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `saving`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0259

**`src/components/modals/human-card/HumanEventTimeline.jsx / HumanEventTimeline`** · `src/components/modals/human-card/HumanEventTimeline.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `useOwnerBookingEvents`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0260

**`src/components/modals/human-card/HumanHeader.jsx / HumanHeader`** · `src/components/modals/human-card/HumanHeader.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onApproveSignup`, `onCopyPhone`, `onLinkClaimedSignup`, `onRejectSignup`, `onRetryClaimLookup`, `onStartEdit`, `setEditName`, `setEditPhone`, `setEditSurname`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `disabled`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/human-card/HumanHeader.claim.component.test.jsx`, `src/components/modals/human-card/HumanHeader.optOut.component.test.jsx`.

### UI0261

**`src/components/modals/human-card/LinkDogActions.jsx / LinkDogActions`** · `src/components/modals/human-card/LinkDogActions.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `handlePick`, `onAddOwnedDog`, `onLinkTrustedOnDog`, `setBusyId`, `setQuery`, `setShowSearch`, `showSearch`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0262

**`src/components/modals/human-card/MergeHumanDialog.jsx / CompareColumn`** · `src/components/modals/human-card/MergeHumanDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelLabel`, `confirmLabel`, `handleConfirmMerge`, `onConfirm`, `onMerge`, `onMerged`, `setMerging`, `setOtherId`, `setPendingConfirm`, `setQuery`, `setTimeout`, `setWinnerIsCurrent`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · `src/components/modals/human-card/MergeHumanDialog.component.test.jsx`.

### UI0263

**`src/components/modals/human-card/MergeHumanDialog.jsx / MergeHumanDialog`** · `src/components/modals/human-card/MergeHumanDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `handleConfirmMerge`, `onConfirm`, `onMerge`, `onMerged`, `setMerging`, `setOtherId`, `setPendingConfirm`, `setQuery`, `setTimeout`, `setWinnerIsCurrent`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · `src/components/modals/human-card/MergeHumanDialog.component.test.jsx`.

### UI0264

**`src/components/modals/human-card/MobileNewBookingBar.jsx / MobileNewBookingBar`** · `src/components/modals/human-card/MobileNewBookingBar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onNewBooking`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/human-card/MobileNewBookingBar.component.test.jsx`.

### UI0265

**`src/components/modals/human-card/NoShowHistoryPanel.tsx / NoShowHistoryPanel`** · `src/components/modals/human-card/NoShowHistoryPanel.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/human-card/BookingRulesPanel.jsx`. Module actions · `setError`, `setHistory`, `setRefresh`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/modals/human-card/NoShowHistoryPanel.component.test.tsx`.

### UI0266

**`src/components/modals/human-card/NotesPanel.jsx / NotesPanel`** · `src/components/modals/human-card/NotesPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onStartEdit`, `onToggleExpanded`, `setEditHistoryFlag`, `setEditNotes`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0267

**`src/components/modals/human-card/PreferredContactPanel.jsx / Icon`** · `src/components/modals/human-card/PreferredContactPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/BookingCardNew.jsx`, `src/components/booking/SlotRowMenu.jsx`, `src/components/dashboard/BookingGridControls.jsx`, `src/components/dashboard/RightRailCard.jsx`, `src/components/dashboard/SidebarCard.jsx`. Module actions · `onUpdateHuman`, `setEditWhatsapp`, `setSavingKey`, `setTimeout`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/security/iosProjectIsolation.test.ts`.

### UI0268

**`src/components/modals/human-card/PreferredContactPanel.jsx / PreferredContactPanel`** · `src/components/modals/human-card/PreferredContactPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onUpdateHuman`, `setEditWhatsapp`, `setSavingKey`, `setTimeout`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0269

**`src/components/modals/human-card/RejectSignupDialog.jsx / RejectSignupDialog`** · `src/components/modals/human-card/RejectSignupDialog.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onConfirm`, `setReason`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/human-card/RejectSignupDialog.component.test.jsx`.

### UI0270

**`src/components/modals/human-card/SignupLinkDialogs.jsx / ClaimSignupDialog`** · `src/components/modals/human-card/SignupLinkDialogs.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelLabel`, `confirmLabel`, `handleCancelLink`, `handleConfirmClaimLink`, `handleConfirmLink`, `onConfirm`. Data · delegated or no literal data object found. State and failure indicators · `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0271

**`src/components/modals/human-card/SignupLinkDialogs.jsx / PhoneLinkSignupDialog`** · `src/components/modals/human-card/SignupLinkDialogs.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelLabel`, `confirmLabel`, `handleCancelLink`, `handleConfirmClaimLink`, `handleConfirmLink`, `onConfirm`. Data · delegated or no literal data object found. State and failure indicators · `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0272

**`src/components/modals/human-card/SignupLinkDialogs.jsx / SignupLinkDialogs`** · `src/components/modals/human-card/SignupLinkDialogs.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `handleCancelLink`, `handleConfirmClaimLink`, `handleConfirmLink`, `onConfirm`. Data · delegated or no literal data object found. State and failure indicators · `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0273

**`src/components/modals/human-card/SocialMediaPanel.jsx / HandleInput`** · `src/components/modals/human-card/SocialMediaPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `setEditFb`, `setEditInsta`, `setEditTiktok`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0274

**`src/components/modals/human-card/SocialMediaPanel.jsx / Pill`** · `src/components/modals/human-card/SocialMediaPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `setEditFb`, `setEditInsta`, `setEditTiktok`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0275

**`src/components/modals/human-card/SocialMediaPanel.jsx / SocialMediaPanel`** · `src/components/modals/human-card/SocialMediaPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `setEditFb`, `setEditInsta`, `setEditTiktok`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0276

**`src/components/modals/human-card/WhatsAppStopNotice.jsx / WhatsAppStopNotice`** · `src/components/modals/human-card/WhatsAppStopNotice.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/HumanCardModal.jsx`. Module actions · `onOpenHuman`, `onReenabled`, `setOpen`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/modals/human-card/WhatsAppStopNotice.component.test.jsx`.

### UI0277

**`src/components/modals/new-booking/AvailabilityCalendar.jsx / AvailabilityCalendar`** · `src/components/modals/new-booking/AvailabilityCalendar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/new-booking/BookingFormFields.jsx`, `src/components/modals/new-client/StepFirstBooking.jsx`. Module actions · `onMouseEnter`, `onMouseLeave`, `onSelectDate`, `setViewMonth`, `setViewYear`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/new-booking/AvailabilityCalendar.component.test.jsx`.

### UI0278

**`src/components/modals/new-booking/BookingActions.jsx / BookingActions`** · `src/components/modals/new-booking/BookingActions.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`, `src/components/modals/NewBookingModal.jsx`. Module actions · `onConfirm`, `useId`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `isSaving`. Local flags · none identified locally. Test references · `src/components/modals/booking-detail/BookingActions.component.test.jsx`, `src/test/uxRefinements.component.test.jsx`.

### UI0279

**`src/components/modals/new-booking/BookingConfirmationSection.jsx / BookingConfirmationSection`** · `src/components/modals/new-booking/BookingConfirmationSection.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/NewBookingModal.jsx`. Module actions · `onChannelChange`, `useId`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `error`, `isSaving`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0280

**`src/components/modals/new-booking/BookingFormFields.jsx / BookingFormFields`** · `src/components/modals/new-booking/BookingFormFields.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/NewBookingModal.jsx`. Module actions · `onFind`, `onSelectDate`, `onSelectSlot`, `setEditingDateTime`, `setRecurringWeeks`. Data · delegated or no literal data object found. State and failure indicators · `searchFailed`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0281

**`src/components/modals/new-booking/BookingReceipt.jsx / BookingReceipt`** · `src/components/modals/new-booking/BookingReceipt.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/NewBookingModal.jsx`. Module actions · `onBookAnother`, `onRebook`, `useBookingConfirmation`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0282

**`src/components/modals/new-booking/DogSearchSection.jsx / DogSearchSection`** · `src/components/modals/new-booking/DogSearchSection.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/NewBookingModal.jsx`. Module actions · `onAddAnotherDog`, `onAddonsChange`, `onClearAll`, `onMouseEnter`, `onMouseLeave`, `onOpenAddDog`, `onOpenNewClient`, `onRemoveDog`, `onSearchDogs`, `onSelectEntry`, `onServiceChange`, `onSizeChange`, `selectPrimary`, `setAddingAnotherDog`, `setDogQuery`, `setError`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `setError`, `stillLoading`. Local flags · none identified locally. Test references · `src/components/modals/new-booking/DogSearchSection.component.test.jsx`.

### UI0283

**`src/components/modals/new-booking/NotifyRecipientsDialog.jsx / NotifyRecipientsDialog`** · `src/components/modals/new-booking/NotifyRecipientsDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/NewBookingModal.jsx`. Module actions · `onConfirm`, `setSelected`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0284

**`src/components/modals/new-booking/NotifyRecipientsDialog.jsx / Row`** · `src/components/modals/new-booking/NotifyRecipientsDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`, `src/components/modals/booking-detail/PickupPersonField.jsx`. Module actions · `onConfirm`, `setSelected`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingModelsTests.swift`, `ios/AuthCoreTests/BookingWizardTests.swift`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/modals/human-card/useHumanCardActions.component.test.jsx`, `src/engine/denials.test.ts`.

### UI0285

**`src/components/modals/new-booking/TimeSlotPicker.jsx / TimeSlotPicker`** · `src/components/modals/new-booking/TimeSlotPicker.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/new-booking/BookingFormFields.jsx`, `src/components/modals/new-client/StepFirstBooking.jsx`. Module actions · `onMouseEnter`, `onMouseLeave`, `onSelectSlot`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/modals/new-booking/TimeSlotPicker.component.test.jsx`, `src/engine/capacity.test.js`.

### UI0286

**`src/components/modals/new-client/NewClientWizard.jsx / NewClientWizard`** · `src/components/modals/new-client/NewClientWizard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/NewClientPreview.jsx`, `src/components/layout/StaffModals.jsx`. Module actions · `addDog`, `addHuman`, `confirmReady`, `handleCommit`, `handleNext`, `onAddBookings`, `onAddDog`, `onAddonsChange`, `onBookAnother`, `onCustomerCreated`, `onHumanChange`, `onRemoveDog`, `onSelectDate`, `onSelectSlot`, `onServiceChange`, `onToggleBooked`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `phoneError`, `setError`, `setPhoneError`. Local flags · none identified locally. Test references · `src/components/modals/new-client/NewClientWizard.component.test.jsx`.

### UI0287

**`src/components/modals/new-client/ServiceAddonsPicker.jsx / ServiceAddonsPicker`** · `src/components/modals/new-client/ServiceAddonsPicker.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/new-client/StepFirstBooking.jsx`. Module actions · `onAddonsChange`, `onServiceChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0288

**`src/components/modals/new-client/StepCustomer.jsx / StepCustomer`** · `src/components/modals/new-client/StepCustomer.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/modals/new-client/NewClientWizard.jsx`. Module actions · `setShowMore`, `showMore`. Data · delegated or no literal data object found. State and failure indicators · `phoneError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0289

**`src/components/modals/new-client/StepDogs.jsx / StepDogs`** · `src/components/modals/new-client/StepDogs.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/new-client/NewClientWizard.jsx`. Module actions · `addDog`, `onAddDog`, `onBreed`, `onRemoveDog`, `onSize`, `setDraft`, `setErr`, `setField`, `setShowMore`, `setSizeOverridden`, `showMore`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0290

**`src/components/modals/new-client/StepFirstBooking.jsx / StepFirstBooking`** · `src/components/modals/new-client/StepFirstBooking.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/new-client/NewClientWizard.jsx`. Module actions · `onAddonsChange`, `onSelectDate`, `onSelectSlot`, `onServiceChange`, `onToggleBooked`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0291

**`src/components/modals/send-reminder/EmailComposer.jsx / EmailComposer`** · `src/components/modals/send-reminder/EmailComposer.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/send-reminder/SendReminderModal.jsx`. Module actions · `onSend`, `setBody`, `setSubject`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0292

**`src/components/modals/send-reminder/SendReminderModal.jsx / ChannelPill`** · `src/components/modals/send-reminder/SendReminderModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleSend`, `onSelect`, `onSend`, `onSent`, `sendReminder`, `setError`, `setHuman`, `setLoading`, `setSelectedChannel`, `setSending`, `setServiceIds`, `useStaffContacts`, `useStaffMessaging`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `Loading`, `disabled`, `error`, `loading`, `parseSupabaseFunctionError`, `setError`, `setLoading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0293

**`src/components/modals/send-reminder/SendReminderModal.jsx / SendReminderModal`** · `src/components/modals/send-reminder/SendReminderModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/TomorrowRemindersCard.jsx`, `src/components/modals/booking-detail/BookingReminderModal.jsx`. Module actions · `handleSend`, `onSelect`, `onSend`, `onSent`, `sendReminder`, `setError`, `setHuman`, `setLoading`, `setSelectedChannel`, `setSending`, `setServiceIds`, `useStaffContacts`, `useStaffMessaging`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `Loading`, `disabled`, `error`, `loading`, `parseSupabaseFunctionError`, `setError`, `setLoading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0294

**`src/components/modals/send-reminder/SmsComposer.jsx / SmsComposer`** · `src/components/modals/send-reminder/SmsComposer.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/send-reminder/SendReminderModal.jsx`. Module actions · `onSend`, `setText`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0295

**`src/components/modals/send-reminder/WhatsAppComposer.jsx / WhatsAppComposer`** · `src/components/modals/send-reminder/WhatsAppComposer.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/send-reminder/SendReminderModal.jsx`. Module actions · `onSend`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0296

**`src/components/modals/shared/TrustedHumansPanel.jsx / TrustedHumansPanel`** · `src/components/modals/shared/TrustedHumansPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/BookingDetailModal.jsx`, `src/components/modals/DogCardModal.jsx`, `src/components/modals/HumanCardModal.jsx`. Module actions · `confirmLabel`, `confirmRemoveCustomerAdded`, `confirmRemoveTrusted`, `handleAddNewTrusted`, `handleAddTrusted`, `handleRemoveTrusted`, `onAddHuman`, `onConfirm`, `onOpenHuman`, `onRemove`, `onUpdateHuman`, `onUpdateRelationship`, `removeCustomerAdded`, `setCustomerAddedToRemove`, `setNewName`, `setNewPhone`. Data · delegated or no literal data object found. State and failure indicators · `Failed`, `disabled`, `error`, `phoneError`. Local flags · none identified locally. Test references · `src/components/modals/human-card/TrustedHumansPanel.component.test.jsx`, `src/components/modals/shared/TrustedHumansPanel.customerAdded.component.test.jsx`.

### UI0297

**`src/components/modals/shared/TrustedHumansPanel.jsx / TrustedRow`** · `src/components/modals/shared/TrustedHumansPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmLabel`, `confirmRemoveCustomerAdded`, `confirmRemoveTrusted`, `handleAddNewTrusted`, `handleAddTrusted`, `handleRemoveTrusted`, `onAddHuman`, `onConfirm`, `onOpenHuman`, `onRemove`, `onUpdateHuman`, `onUpdateRelationship`, `removeCustomerAdded`, `setCustomerAddedToRemove`, `setNewName`, `setNewPhone`. Data · delegated or no literal data object found. State and failure indicators · `Failed`, `disabled`, `error`, `phoneError`. Local flags · none identified locally. Test references · `src/components/modals/shared/TrustedHumansPanel.customerAdded.component.test.jsx`.

### UI0298

**`src/components/modals/shell/HeaderIconButton.jsx / HeaderIconButton`** · `src/components/modals/shell/HeaderIconButton.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/modals/AddDogModal.jsx`, `src/components/modals/AddHumanModal.jsx`, `src/components/modals/ChainBookingModal.jsx`, `src/components/modals/DatePickerModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0299

**`src/components/modals/shell/OverflowMenu.jsx / OverflowMenu`** · `src/components/modals/shell/OverflowMenu.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/modals/human-card/HumanHeader.jsx`. Module actions · `addEventListener`, `onDocClick`, `onKey`, `removeEventListener`, `setMenuOpen`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0300

**`src/components/modals/shell/PanelShell.jsx / PanelShell`** · `src/components/modals/shell/PanelShell.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/modals/booking-detail/AppointmentDetailsCard.jsx`, `src/components/modals/booking-detail/ServicesAddonsCard.jsx`, `src/components/modals/booking-detail/ServicesPaymentCard.jsx`, `src/components/modals/dog-card/DogDetailsSection.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0301

**`src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx / ReenableMovedRecords`** · `src/components/modals/whatsapp-reenable/ReenableMovedRecords.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`. Module actions · `onOpenProfile`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0302

**`src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableAlert`** · `src/components/modals/whatsapp-reenable/ReenableNotices.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`. Module actions · `onAction`, `onReload`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0303

**`src/components/modals/whatsapp-reenable/ReenableNotices.jsx / ReenableNotice`** · `src/components/modals/whatsapp-reenable/ReenableNotices.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`, `src/supabase/hooks/useWhatsappNumberReenable.ts`. Module actions · `onAction`, `onReload`. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0304

**`src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ReenableScopeList`** · `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`. Module actions · `onOpenProfile`, `useId`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0305

**`src/components/modals/whatsapp-reenable/ReenableScopeList.jsx / ScopeRow`** · `src/components/modals/whatsapp-reenable/ReenableScopeList.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onOpenProfile`, `useId`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0306

**`src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx / ReenableWhatsAppDialog`** · `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/human-card/WhatsAppStopNotice.jsx`, `src/components/views/inbox/thread/NumberStoppedBanner.jsx`. Module actions · `onAction`, `onOpenHuman`, `onOpenProfile`, `onReenabled`, `onReload`, `openProfile`, `setNote`, `showNoteError`, `useId`, `useReenableDialogFocus`, `useToast`, `useWhatsappNumberReenable`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `disabled`, `loading`, `showNoteError`. Local flags · none identified locally. Test references · `src/components/modals/human-card/WhatsAppStopNotice.component.test.jsx`, `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.component.test.jsx`, `src/components/views/inbox/thread/NumberStoppedBanner.component.test.jsx`.

### UI0307

**`src/components/shared/BreedCombobox.jsx / BreedCombobox`** · `src/components/shared/BreedCombobox.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/booking/AddDogInline.tsx`, `src/components/modals/dog-card/DogCardHeader.jsx`. Module actions · `addEventListener`, `handleKeyDown`, `onMouseEnter`, `removeEventListener`, `setActiveIndex`, `setOpen`, `useId`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0308

**`src/components/shared/ConfirmDialog.jsx / ConfirmDialog`** · `src/components/shared/ConfirmDialog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/BookingCardNew.jsx`, `src/components/booking/CapacityOverrideDialog.jsx`, `src/components/customer/BookingCard.jsx`, `src/components/customer/CustomerDashboard.jsx`, `src/components/layout/WeekCalendarView.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `onConfirm`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0309

**`src/components/shared/DrawerShell.tsx / DrawerShell`** · `src/components/shared/DrawerShell.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/DaySettingsDrawer.jsx`, `src/components/dashboard/OverviewDrawer.jsx`, `src/components/modals/NewBookingModal.jsx`, `src/components/views/humans/SignupReviewPanel.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/shared/DrawerShell.component.test.tsx`.

### UI0310

**`src/components/shared/PullToRefresh.jsx / PullToRefresh`** · `src/components/shared/PullToRefresh.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`, `src/components/views/TodayView.jsx`, `src/components/views/today/stack/DayStack.jsx`. Module actions · `addEventListener`, `onRefresh`, `removeEventListener`, `setState`, `usePullToRefresh`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/layout/WeekCalendarView.closureIntegrity.component.test.jsx`, `src/components/layout/WeekCalendarView.weekArrows.component.test.jsx`, `src/components/shared/PullToRefresh.component.test.jsx`.

### UI0311

**`src/components/shared/SkeletonCard.jsx / SkeletonCard`** · `src/components/shared/SkeletonCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0312

**`src/components/shared/StaffDogPhoto.jsx / StaffDogPhoto`** · `src/components/shared/StaffDogPhoto.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/dog-card/DogCardHeader.jsx`, `src/components/views/today/stack/StackCard.jsx`. Module actions · `onError`, `onLoadError`, `useStaffDogPhoto`, `useStaffDogPhotoUrl`. Data · delegated or no literal data object found. State and failure indicators · `onError`, `onLoadError`. Local flags · none identified locally. Test references · `src/components/shared/StaffDogPhoto.component.test.jsx`.

### UI0313

**`src/components/shared/useReschedulePrompt.jsx / useReschedulePrompt`** · `src/components/shared/useReschedulePrompt.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotGrid.jsx`, `src/components/modals/BookingDetailModal.jsx`, `src/components/modals/TodoModal.jsx`, `src/components/modals/booking-detail/BookingDetailOverlays.jsx`. Module actions · `setDetails`, `useId`, `useReschedulePrompt`. Data · delegated or no literal data object found · AccessibleModal returns move and send, move only or no choice. Cancelling leaves the booking untouched. State and failure indicators · `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0314

**`src/components/ui/AccessibleModal.tsx / AccessibleModal`** · `src/components/ui/AccessibleModal.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/StaffSearch.tsx`, `src/components/customer/CalendarSubscribeModal.tsx`, `src/components/modals/CloseTimesDialog.jsx`, `src/components/modals/ConfirmDeleteModal.jsx`, `src/components/modals/PhotoLightbox.jsx`. Module actions · `addEventListener`, `removeEventListener`, `setHiddenBySiblingModal`, `useDialog`, `useModal`. Data · delegated or no literal data object found. State and failure indicators · `isDisabled`. Local flags · none identified locally. Test references · `src/components/ui/AccessibleModal.component.test.tsx`, `src/handRolledDialogs.ratchet.test.ts`.

### UI0315

**`src/components/ui/AccessibleModal.tsx / ModalDialog`** · `src/components/ui/AccessibleModal.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addEventListener`, `removeEventListener`, `setHiddenBySiblingModal`, `useDialog`, `useModal`. Data · delegated or no literal data object found. State and failure indicators · `isDisabled`. Local flags · none identified locally. Test references · `src/components/ui/AccessibleModal.component.test.tsx`.

### UI0316

**`src/components/ui/Badge.jsx / Badge`** · `src/components/ui/Badge.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/dev/UiKitchenSink.jsx`, `src/components/emergency/EmergencyClosureDashboardStage.jsx`, `src/components/emergency/EmergencyClosureSetupStages.jsx`, `src/components/views/directory/DirectoryHeaderKey.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/ui/Badge.component.test.jsx`.

### UI0317

**`src/components/ui/BookingStatusBadge.tsx / BookingStatusBadge`** · `src/components/ui/BookingStatusBadge.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/ui/DayCard.jsx`, `src/components/views/inbox/appointment/AppointmentSummary.jsx`, `src/components/views/inbox/customer-context/GroomTimeline.jsx`. Module actions · `cancelReason`, `onTint`. Data · delegated or no literal data object found. State and failure indicators · `reminderFailed`. Local flags · none identified locally. Test references · `src/components/ui/BookingStatusBadge.component.test.tsx`, `src/components/ui/DayCard.component.test.jsx`, `src/engine/staffDayParity.ios.test.ts`.

### UI0318

**`src/components/ui/BrandStripe.jsx / BrandStripe`** · `src/components/ui/BrandStripe.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/auth/CustomerLoginPage.jsx`, `src/components/auth/LoginPage.jsx`, `src/components/customer/CustomerDashboard.jsx`, `src/components/customer/booking/SuccessShell.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingTerminalScreen.component.test.tsx`, `src/components/ui/flyerMotifs.component.test.jsx`, `src/security/iosColourType.test.ts`, `website/src/components/sections/BrandStripe.test.jsx`.

### UI0319

**`src/components/ui/Button.jsx / Button`** · `src/components/ui/Button.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/StaffCare.jsx`, `src/components/StaffSearch.tsx`, `src/components/customer/CustomerDashboard.jsx`, `src/components/customer/booking/BookingConfirmation.tsx`, `src/components/customer/booking/BookingWizard.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `isDisabled`, `loading`. Local flags · none identified locally. Test references · `src/components/ui/Button.component.test.jsx`, `src/components/ui/Field.component.test.jsx`, `src/designSyncSnapshot.test.ts`, `src/designTokens.a11y.test.ts`, `src/rawButtons.ratchet.test.ts`.

### UI0320

**`src/components/ui/Card.jsx / Card`** · `src/components/ui/Card.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/dev/UiKitchenSink.jsx`, `src/components/emergency/EmergencyClosureDashboardStage.jsx`, `src/components/emergency/EmergencyClosureSetupStages.jsx`, `src/components/ui/index.js`. Module actions · `handleKeyDown`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `e2e/day-stack.spec.ts`, `ios/AuthCoreTests/StaffCheckoutTests.swift`, `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/booking-detail/PaymentHistoryPanel.component.test.jsx`, `src/components/modals/booking-detail/PaymentStateSection.component.test.jsx`.

### UI0321

**`src/components/ui/DayCard.jsx / DayCard`** · `src/components/ui/DayCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/stack/HouseholdCard.jsx`, `src/components/views/today/stack/StackCard.jsx`. Module actions · `cancelReason`, `onPointerCancel`, `onPointerMove`, `onPointerUp`, `onTheWay`, `onToggle`, `removeProperty`, `setPointerCapture`, `setProperty`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/ui/DayCard.component.test.jsx`, `src/components/ui/DayCard.test.ts`.

### UI0322

**`src/components/ui/DayCard.jsx / DayCardStep`** · `src/components/ui/DayCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelReason`, `onPointerCancel`, `onPointerMove`, `onPointerUp`, `onTheWay`, `onToggle`, `removeProperty`, `setPointerCapture`, `setProperty`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/ui/DayCard.component.test.jsx`, `src/components/ui/DayCard.test.ts`.

### UI0323

**`src/components/ui/EmptyState.jsx / EmptyState`** · `src/components/ui/EmptyState.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/emergency/EmergencyClosureDashboardStage.jsx`, `src/components/emergency/EmergencyClosureSetupStages.jsx`, `src/components/views/DogsView.jsx`, `src/components/views/HumansView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/ui/EmptyState.component.test.jsx`.

### UI0324

**`src/components/ui/ErrorBanner.jsx / ErrorBanner`** · `src/components/ui/ErrorBanner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/dashboard/BookingMainPanel.jsx`, `src/components/dev/UiKitchenSink.jsx`, `src/components/emergency/EmergencyRebookingModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `error`. Local flags · none identified locally. Test references · `src/components/ui/ErrorBanner.component.test.jsx`.

### UI0325

**`src/components/ui/ErrorBoundary.jsx / ErrorBoundary`** · `src/components/ui/ErrorBoundary.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/CustomerApp.jsx`, `src/components/layout/StaffModals.jsx`, `src/index.jsx`. Module actions · `handleReset`, `handleStaleChunkError`, `setState`. Data · delegated or no literal data object found. State and failure indicators · `error`, `getDerivedStateFromError`, `handleStaleChunkError`, `hasError`, `isChunkReloadPending`, `isStaleChunkError`. Local flags · none identified locally. Test references · `src/components/ui/ErrorBoundary.component.test.jsx`, `website/src/components/accessibility.test.jsx`.

### UI0326

**`src/components/ui/Field.jsx / Field`** · `src/components/ui/Field.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/dashboard/StaffRescheduleReviews.tsx`, `src/components/emergency/EmergencyClosureDashboardStage.jsx`, `src/components/emergency/EmergencyClosureSetupStages.jsx`, `src/components/modals/AddDogModal.jsx`. Module actions · `markRequired`, `useControlProps`, `useId`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `error`. Local flags · none identified locally. Test references · `src/components/ui/Field.component.test.jsx`, `src/rawFormControls.ratchet.test.ts`.

### UI0327

**`src/components/ui/IconButton.jsx / IconButton`** · `src/components/ui/IconButton.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/DaySettingsDrawer.jsx`, `src/components/dashboard/MiniCalendarCard.jsx`, `src/components/dashboard/OverviewDrawer.jsx`, `src/components/emergency/EmergencyRebookingModal.jsx`, `src/components/layout/WeekCalendarView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/ui/IconButton.component.test.jsx`, `src/rawButtons.ratchet.test.ts`.

### UI0328

**`src/components/ui/InlineError.jsx / InlineError`** · `src/components/ui/InlineError.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/modals/AddDogModal.jsx`, `src/components/modals/AddHumanModal.jsx`, `src/components/modals/PhotoUploadModal.jsx`, `src/components/modals/TodoModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `InlineError`. Local flags · none identified locally. Test references · `src/components/ui/InlineError.component.test.jsx`.

### UI0329

**`src/components/ui/Input.jsx / Input`** · `src/components/ui/Input.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/StaffSearch.tsx`, `src/components/auth/CustomerLoginPage.jsx`, `src/components/auth/LoginPage.jsx`, `src/components/customer/BookingCard.jsx`, `src/components/customer/DogsSection.jsx`. Module actions · `useControlProps`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `e2e/day-stack-wallet.spec.ts`, `src/components/ui/Field.component.test.jsx`, `src/designSyncSnapshot.test.ts`, `src/rawFormControls.ratchet.test.ts`.

### UI0330

**`src/components/ui/LoadingSpinner.jsx / LoadingSpinner`** · `src/components/ui/LoadingSpinner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/CustomerApp.jsx`, `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/dev/UiKitchenSink.jsx`, `src/components/layout/StaffModals.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `Loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0331

**`src/components/ui/MenuItem.jsx / MenuItem`** · `src/components/ui/MenuItem.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/SlotRowMenu.jsx`, `src/components/modals/shell/OverflowMenu.jsx`, `src/components/views/inbox/MarkCompleteButton.jsx`, `src/components/views/inbox/conversation-list/ConversationListItem.jsx`, `src/components/views/inbox/workspace/ConversationPane.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/ui/MenuItem.component.test.jsx`, `src/menusAndToggles.ratchet.test.ts`.

### UI0332

**`src/components/ui/MetricBar.jsx / MetricBar`** · `src/components/ui/MetricBar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dashboard/CapacityCard.jsx`, `src/components/dashboard/WeeklyRevenueCard.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `src/components/ui/MetricBar.component.test.jsx`.

### UI0333

**`src/components/ui/ModalShell.jsx / ModalShell`** · `src/components/ui/ModalShell.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/emergency/EmergencyRebookingModal.jsx`, `src/components/layout/AppContextRow.jsx`, `src/components/layout/WeekCalendarView.jsx`, `src/components/modals/AddDogModal.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/today/MiniInvoiceModal.component.test.jsx`, `src/handRolledDialogs.ratchet.test.ts`.

### UI0334

**`src/components/ui/NetworkOfflineBanner.jsx / NetworkOfflineBanner`** · `src/components/ui/NetworkOfflineBanner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/CustomerApp.jsx`. Module actions · `useOnlineStatus`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0335

**`src/components/ui/OfflineDemoBanner.jsx / OfflineDemoBanner`** · `src/components/ui/OfflineDemoBanner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0336

**`src/components/ui/PageHeader.jsx / PageHeader`** · `src/components/ui/PageHeader.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/DogsView.jsx`, `src/components/views/HumansView.jsx`, `src/components/views/reports/ReportsLayout.jsx`, `src/components/views/today/TodayHeader.jsx`. Module actions · `onClear`, `useImperativeHandle`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/ui/PageHeader.component.test.jsx`.

### UI0337

**`src/components/ui/PageShell.jsx / CenteredScreen`** · `src/components/ui/PageShell.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/CustomerApp.jsx`, `src/components/CustomerUnavailablePage.jsx`, `src/components/StaffMisconfiguredPage.jsx`, `src/components/auth/ResetPasswordPage.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0338

**`src/components/ui/PageShell.jsx / PortalCard`** · `src/components/ui/PageShell.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/CustomerUnavailablePage.jsx`, `src/components/StaffMisconfiguredPage.jsx`, `src/components/auth/ResetPasswordPage.jsx`, `src/components/customer/rebook/EmergencyRebookPage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0339

**`src/components/ui/ProfileStates.jsx / ProfileLoading`** · `src/components/ui/ProfileStates.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffModals.jsx`, `src/components/modals/dog-card/DogCardFallbacks.jsx`, `src/components/modals/human-card/HumanCardFallbacks.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `ProfileLoading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0340

**`src/components/ui/ProfileStates.jsx / ProfileUnavailable`** · `src/components/ui/ProfileStates.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/modals/dog-card/DogCardFallbacks.jsx`, `src/components/modals/human-card/HumanCardFallbacks.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `ProfileLoading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0341

**`src/components/ui/SafetyAlertChip.jsx / SafetyAlertChip`** · `src/components/ui/SafetyAlertChip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/HumansView.jsx`. Module actions · `setExpanded`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/ui/SafetyAlertChip.component.test.jsx`.

### UI0342

**`src/components/ui/ScribbleUnderline.jsx / ScribbleUnderline`** · `src/components/ui/ScribbleUnderline.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/auth/CustomerLoginPage.jsx`, `src/components/auth/LoginPage.jsx`, `src/components/customer/booking/BookedScreen.tsx`, `src/components/customer/booking/BookingSummarySidebar.tsx`, `src/components/customer/booking/BookingWizard.tsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingTerminalScreen.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`, `src/components/customer/booking/BookingWizard.draft.component.test.tsx`.

### UI0343

**`src/components/ui/SectionLabel.jsx / SectionLabel`** · `src/components/ui/SectionLabel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/views/booking-workspace/BookingActionsPane.jsx`, `src/components/views/inbox/appointment/AppointmentSummary.jsx`, `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`, `src/components/views/inbox/customer-context/GroomTimeline.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0344

**`src/components/ui/Select.jsx / Select`** · `src/components/ui/Select.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/BookingCard.jsx`, `src/components/customer/DogsSection.jsx`, `src/components/customer/booking/SlotSelection.tsx`, `src/components/customer/onboarding/AddressPicker.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.jsx`. Module actions · `useControlProps`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `e2e-customer/new-booking.spec.ts`, `e2e/accessibility.spec.ts`, `e2e/viewport-continuity.spec.ts`, `ios/AuthCoreTests/BookingWizardTests.swift`, `src/components/customer/onboarding/AddressPicker.component.test.jsx`.

### UI0345

**`src/components/ui/ServiceMascot.jsx / ServiceMascot`** · `src/components/ui/ServiceMascot.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/booking/BookedScreen.tsx`, `src/components/customer/booking/ServiceSelection.tsx`, `src/components/ui/EmptyState.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingServicesTests.swift`, `ios/AuthCoreTests/HomeSelectorTests.swift`, `src/components/customer/booking/BookingTerminalScreen.component.test.tsx`, `src/components/ui/flyerMotifs.component.test.jsx`.

### UI0346

**`src/components/ui/SizeDot.jsx / SizeDot`** · `src/components/ui/SizeDot.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/booking/BookingCardNew.jsx`, `src/components/dev/UiKitchenSink.jsx`, `src/components/modals/human-card/DogsPanel.jsx`, `src/components/views/DogsView.jsx`, `src/components/views/directory/DirectoryHeaderKey.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0347

**`src/components/ui/SizeTag.jsx / SizeTag`** · `src/components/ui/SizeTag.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0348

**`src/components/ui/Spinner.jsx / Spinner`** · `src/components/ui/Spinner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/ui/Button.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `Loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0349

**`src/components/ui/StackPile.jsx / StackPile`** · `src/components/ui/StackPile.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/stack/DayStack.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0350

**`src/components/ui/StatusPill.jsx / StatusPill`** · `src/components/ui/StatusPill.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/UiKitchenSink.jsx`, `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0351

**`src/components/ui/Textarea.jsx / Textarea`** · `src/components/ui/Textarea.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/onboarding/AddressPicker.jsx`, `src/components/customer/onboarding/JoinThePackOnboarding.jsx`, `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/dashboard/StaffRescheduleReviews.tsx`, `src/components/dev/BookingWizardShellPreview.jsx`. Module actions · `useControlProps`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/ui/Field.component.test.jsx`, `src/rawFormControls.ratchet.test.ts`.

### UI0352

**`src/components/ui/ToggleChip.jsx / ToggleChip`** · `src/components/ui/ToggleChip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/booking/CustomerWaitlist.tsx`, `src/components/customer/booking/ServiceSelection.tsx`, `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/emergency/EmergencyClosureDashboardStage.jsx`, `src/components/emergency/EmergencyClosureSetupStages.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/ui/ToggleChip.component.test.jsx`, `src/menusAndToggles.ratchet.test.ts`.

### UI0353

**`src/components/views/DogsView.jsx / DogsView`** · `src/components/views/DogsView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `fetchArchivedDogs`, `handleLoadMore`, `handleUnarchive`, `loadError`, `loadMore`, `onAdd`, `onAddDog`, `onAddHuman`, `onClear`, `onLetterChange`, `onOpenDog`, `onSearch`, `onSortModeChange`, `onToggleFilter`, `onUnarchive`, `onUpdateDog`. Data · `dogs`. State and failure indicators · `Loading`, `isInitialLoading`, `loadError`, `loading`. Local flags · none identified locally. Test references · `src/components/views/DogsView.component.test.jsx`.

### UI0354

**`src/components/views/HumansView.jsx / HumanDogPanel`** · `src/components/views/HumansView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `fetchArchivedHumans`, `handleLoadMore`, `handleUnarchive`, `loadError`, `loadMore`, `onApprove`, `onApproveSignup`, `onClear`, `onDecline`, `onDeclineSignup`, `onLetterChange`, `onNewClient`, `onOpen`, `onOpenHuman`, `onSearch`, `onSortModeChange`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `archivedError`, `isInitialLoading`, `loadError`, `loading`, `setArchivedError`. Local flags · none identified locally. Test references · `src/components/views/HumansView.component.test.jsx`.

### UI0355

**`src/components/views/HumansView.jsx / HumansView`** · `src/components/views/HumansView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `fetchArchivedHumans`, `handleLoadMore`, `handleUnarchive`, `loadError`, `loadMore`, `onApprove`, `onApproveSignup`, `onClear`, `onDecline`, `onDeclineSignup`, `onLetterChange`, `onNewClient`, `onOpen`, `onOpenHuman`, `onSearch`, `onSortModeChange`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `archivedError`, `isInitialLoading`, `loadError`, `loading`, `setArchivedError`. Local flags · none identified locally. Test references · `src/components/views/HumansView.component.test.jsx`.

### UI0356

**`src/components/views/NeedsAttentionView.jsx / NeedsAttentionView`** · `src/components/views/NeedsAttentionView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `onOpenBooking`, `onRefresh`, `useNeedsAttention`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · `src/components/views/NeedsAttentionView.component.test.jsx`.

### UI0357

**`src/components/views/SettingsView.jsx / SettingsView`** · `src/components/views/SettingsView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `addEventListener`, `cancelLabel`, `confirmDiscard`, `confirmLabel`, `handleKeyDown`, `onConfirm`, `onDirtyChange`, `onUpdateBookingRules`, `onUpdateConfig`, `removeEventListener`, `requestTab`, `setActiveTab`, `setClickedTab`, `setDirty`, `useNavigate`, `useParams`. Data · delegated or no literal data object found. State and failure indicators · `bookingPolicyError`, `bookingPolicyLoading`, `bookingRulesError`, `bookingRulesLoading`. Local flags · none identified locally. Test references · `src/components/views/SettingsView.component.test.jsx`, `src/test/viteConfig.test.js`.

### UI0358

**`src/components/views/TodayView.jsx / TodayView`** · `src/components/views/TodayView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `addDaysStr`, `cancelLabel`, `confirmCareSkip`, `confirmLabel`, `onAction`, `onCheckInHousehold`, `onCollectWithPayment`, `onConfirm`, `onGoToDate`, `onManage`, `onManageAvailability`, `onMessageOwner`, `onNewBooking`, `onNextDay`, `onNotice`, `onOpenBooking`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `bookingsError`, `bookingsLoading`, `error`, `reminderFailure`. Local flags · none identified locally. Test references · `src/components/ui/ErrorBoundary.component.test.jsx`, `src/components/views/today/today.component.test.jsx`, `src/lib/sentry.test.js`, `src/supabase/hooks/useBookings.component.test.jsx`.

### UI0359

**`src/components/views/booking-workspace/BookingActionsPane.jsx / BookingActionsPane`** · `src/components/views/booking-workspace/BookingActionsPane.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · `handleContinueToBooking`, `handleInsert`, `onBookFromInbox`, `onChoose`, `onInsertIntoReply`, `onPickDate`, `onReschedule`, `onSetService`, `onToggleChoice`, `onToggleDog`, `onView`, `onViewBooking`, `setMode`, `setService`, `showDogs`, `showSlots`. Data · `dogs`. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/views/booking-workspace/BookingActionsPane.component.test.jsx`.

### UI0360

**`src/components/views/booking-workspace/BookingPane.jsx / BookingPane`** · `src/components/views/booking-workspace/BookingPane.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/booking-workspace/BookingActionsPane.jsx`. Module actions · `onClear`, `onInsertIntoReply`, `onPickDate`, `onToggleChoice`, `setDate`, `showInsertAction`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/views/booking-workspace/BookingPane.component.test.jsx`.

### UI0361

**`src/components/views/booking-workspace/DogServicePicker.jsx / DogServicePicker`** · `src/components/views/booking-workspace/DogServicePicker.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/booking-workspace/BookingActionsPane.jsx`. Module actions · `onSetService`, `onToggleDog`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/views/booking-workspace/DogServicePicker.component.test.jsx`.

### UI0362

**`src/components/views/directory/AlphabetRail.jsx / AlphabetRail`** · `src/components/views/directory/AlphabetRail.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/DogsView.jsx`, `src/components/views/HumansView.jsx`. Module actions · `onLetterChange`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0363

**`src/components/views/directory/DirectoryHeaderKey.jsx / DirectoryHeaderKey`** · `src/components/views/directory/DirectoryHeaderKey.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/DogsView.jsx`, `src/components/views/HumansView.jsx`. Module actions · no named action matched. Data · `dogs`. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0364

**`src/components/views/directory/DogDirectoryCard.jsx / DogDirectoryCard`** · `src/components/views/directory/DogDirectoryCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/DogsView.jsx`. Module actions · `onOpenDog`, `onUnarchive`, `showArchived`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0365

**`src/components/views/directory/SafetyAlertPopover.jsx / SafetyAlertPopover`** · `src/components/views/directory/SafetyAlertPopover.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/directory/DogDirectoryCard.jsx`. Module actions · `addEventListener`, `onPointerEnter`, `onPointerLeave`, `removeEventListener`, `setAbove`, `setPinned`, `setPreviewed`, `useId`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0366

**`src/components/views/humans/SignupApprovalQueue.tsx / SignupApprovalQueue`** · `src/components/views/humans/SignupApprovalQueue.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/views/HumansView.jsx`. Module actions · `onApprove`, `onDecline`, `setExpanded`, `setPage`, `setSelectedId`, `useSignupApprovalQueue`, `useSignupDecline`, `useSignupReview`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `error`, `loading`. Local flags · none identified locally. Test references · `src/components/views/humans/SignupApprovalQueue.component.test.tsx`.

### UI0367

**`src/components/views/humans/SignupDecline.tsx / DeclineConfirm`** · `src/components/views/humans/SignupDecline.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/humans/SignupReviewPanel.tsx`. Module actions · `setMessage`, `setReason`, `useSignupDecline`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `disabled`, `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0368

**`src/components/views/humans/SignupDecline.tsx / DeclineOutcome`** · `src/components/views/humans/SignupDecline.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/humans/SignupReviewPanel.tsx`. Module actions · `setMessage`, `setReason`, `useSignupDecline`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `disabled`, `error`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0369

**`src/components/views/humans/SignupReviewPanel.tsx / SignupReviewPanel`** · `src/components/views/humans/SignupReviewPanel.tsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/views/humans/SignupApprovalQueue.tsx`. Module actions · `confirmClose`, `onApprove`, `onDecline`, `saveForLaterNote`, `saveNote`, `saveNoteId`, `setConfirmClose`, `useId`, `useSignupDecline`, `useSignupReview`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `loading`, `saving`. Local flags · none identified locally. Test references · `src/components/views/humans/SignupApprovalQueue.component.test.tsx`, `src/components/views/humans/SignupReviewPanel.component.test.tsx`.

### UI0370

**`src/components/views/inbox/InitialsAvatar.jsx / InitialsAvatar`** · `src/components/views/inbox/InitialsAvatar.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0371

**`src/components/views/inbox/MarkCompleteButton.jsx / MarkCompleteButton`** · `src/components/views/inbox/MarkCompleteButton.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `addEventListener`, `handleClick`, `onAfterAction`, `onReopen`, `onResolve`, `removeEventListener`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/views/inbox/MarkCompleteButton.component.test.jsx`.

### UI0372

**`src/components/views/inbox/RiskPill.jsx / RiskPill`** · `src/components/views/inbox/RiskPill.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/DraftPanel.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0373

**`src/components/views/inbox/appointment/AppointmentSummary.jsx / AppointmentSummary`** · `src/components/views/inbox/appointment/AppointmentSummary.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/booking-workspace/BookingActionsPane.jsx`, `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `onReschedule`, `onView`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/inbox/appointment/AppointmentSummary.component.test.jsx`.

### UI0374

**`src/components/views/inbox/compose-new/ComposeNewModal.jsx / ComposeNewModal`** · `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · `handleSend`, `onOpenChat`, `onOpenConversation`, `onSelect`, `onSend`, `onSent`, `onSentSMS`, `openConversation`, `setChannel`, `setDogNames`, `setError`, `setInterval`, `setNowMs`, `setQuery`, `setResults`, `setSearching`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/compose-new/ComposeNewModal.component.test.jsx`, `src/components/views/inbox/compose-new/ComposeNewModal.offline.component.test.jsx`.

### UI0375

**`src/components/views/inbox/compose-new/ComposeNewModal.jsx / SMSComposer`** · `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleSend`, `onOpenChat`, `onOpenConversation`, `onSelect`, `onSend`, `onSent`, `onSentSMS`, `openConversation`, `setChannel`, `setDogNames`, `setError`, `setInterval`, `setNowMs`, `setQuery`, `setResults`, `setSearching`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/compose-new/ComposeNewModal.component.test.jsx`, `src/components/views/inbox/compose-new/ComposeNewModal.offline.component.test.jsx`.

### UI0376

**`src/components/views/inbox/compose-new/ComposeNewModal.jsx / WindowOpenPanel`** · `src/components/views/inbox/compose-new/ComposeNewModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleSend`, `onOpenChat`, `onOpenConversation`, `onSelect`, `onSend`, `onSent`, `onSentSMS`, `openConversation`, `setChannel`, `setDogNames`, `setError`, `setInterval`, `setNowMs`, `setQuery`, `setResults`, `setSearching`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/compose-new/ComposeNewModal.component.test.jsx`, `src/components/views/inbox/compose-new/ComposeNewModal.offline.component.test.jsx`.

### UI0377

**`src/components/views/inbox/conversation-list/ConversationListItem.jsx / ConversationListItem`** · `src/components/views/inbox/conversation-list/ConversationListItem.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ConversationPane.jsx`. Module actions · `onLongPress`, `onOpenKeyDown`, `onRowAction`, `onSelect`, `onShowFailed`, `onToggle`, `openButtonRef`, `showFailedPreview`, `useLongPress`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `onShowFailed`. Local flags · none identified locally. Test references · `src/components/views/inbox/conversation-list/ConversationListItem.component.test.jsx`.

### UI0378

**`src/components/views/inbox/customer-context/CustomerContextPanel.jsx / CustomerContextPanel`** · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · `handleUpdateNotes`, `onOpenBooking`, `onOpenDog`, `onOpenHuman`, `onUpdateNotes`, `saveNotes`, `setDraft`, `setFailed`, `setSaving`, `setUpdatingNotes`, `useStaffDogCare`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `loading`, `saving`, `setFailed`, `setSaving`. Local flags · none identified locally. Test references · `src/components/views/inbox/customer-context/CustomerContextPanel.component.test.jsx`.

### UI0379

**`src/components/views/inbox/customer-context/CustomerContextPanel.jsx / NoteCard`** · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleUpdateNotes`, `onOpenBooking`, `onOpenDog`, `onOpenHuman`, `onUpdateNotes`, `saveNotes`, `setDraft`, `setFailed`, `setSaving`, `setUpdatingNotes`, `useStaffDogCare`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `loading`, `saving`, `setFailed`, `setSaving`. Local flags · none identified locally. Test references · `src/components/views/inbox/customer-context/CustomerContextPanel.component.test.jsx`.

### UI0380

**`src/components/views/inbox/customer-context/DogSummaryCard.jsx / DogSummaryCard`** · `src/components/views/inbox/customer-context/DogSummaryCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0381

**`src/components/views/inbox/customer-context/GroomTimeline.jsx / GroomTimeline`** · `src/components/views/inbox/customer-context/GroomTimeline.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`. Module actions · `onOpenBooking`, `setShowAll`, `showAll`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0382

**`src/components/views/inbox/customer-context/TrustedHumansChips.jsx / TrustedHumansChips`** · `src/components/views/inbox/customer-context/TrustedHumansChips.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/customer-context/CustomerContextPanel.jsx`. Module actions · `onOpenHuman`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0383

**`src/components/views/inbox/thread/BookingActionPanel.jsx / BookingActionPanel`** · `src/components/views/inbox/thread/BookingActionPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `handleApply`, `handleReject`, `onApply`, `onReject`, `setEdits`, `setError`, `setReason`, `setRejectingId`, `setValue`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/BookingActionPanel.component.test.jsx`.

### UI0384

**`src/components/views/inbox/thread/BookingCapacityPreview.jsx / BookingCapacityPreview`** · `src/components/views/inbox/thread/BookingCapacityPreview.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/BookingActionPanel.jsx`. Module actions · `useSlotCapacityPreview`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0385

**`src/components/views/inbox/thread/BookingCreatedCard.jsx / BookingCreatedCard`** · `src/components/views/inbox/thread/BookingCreatedCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/BookingCreatedCard.component.test.jsx`.

### UI0386

**`src/components/views/inbox/thread/CareReview.jsx / CareReview`** · `src/components/views/inbox/thread/CareReview.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `cancelAnimationFrame`, `onReview`, `removeCare`, `requestAnimationFrame`, `setBody`, `setBusy`, `setDismissed`, `setDogId`, `setEditing`, `setError`, `setKind`, `setScope`, `useStaffDogCare`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `loading`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/CareReview.component.test.jsx`.

### UI0387

**`src/components/views/inbox/thread/ComposePanel.jsx / ComposePanel`** · `src/components/views/inbox/thread/ComposePanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/dev/ComposePreview.jsx`, `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `cancelAnimationFrame`, `handleGenerate`, `handleKeyDown`, `handleSend`, `onChooseChannel`, `onDismissTemplate`, `onGenerate`, `onGenerateReply`, `onSend`, `onSendTemplate`, `requestAnimationFrame`, `sendLock`, `setError`, `setInterval`, `setNowMs`, `setSelectionRange`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/ComposePanel.component.test.jsx`.

### UI0388

**`src/components/views/inbox/thread/DraftPanel.jsx / DraftPanel`** · `src/components/views/inbox/thread/DraftPanel.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `handleApprove`, `handleConfirmReject`, `onApprove`, `onReject`, `sendOnWhatsApp`, `setEditedText`, `setEditing`, `setError`, `setRejectReason`, `setRejecting`, `useEditedText`, `useId`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `pending`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/DraftPanel.component.test.jsx`.

### UI0389

**`src/components/views/inbox/thread/FlowBookingCard.jsx / FlowBookingCard`** · `src/components/views/inbox/thread/FlowBookingCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0390

**`src/components/views/inbox/thread/GenerateReplyButton.jsx / GenerateReplyButton`** · `src/components/views/inbox/thread/GenerateReplyButton.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/ComposePanel.jsx`. Module actions · `handleClick`, `onGenerate`, `setBusy`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0391

**`src/components/views/inbox/thread/InboundMediaAudio.jsx / InboundMediaAudio`** · `src/components/views/inbox/thread/InboundMediaAudio.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/StoredInboundMedia.jsx`. Module actions · `onError`, `setBrokenUrl`, `useSignedMediaUrl`. Data · delegated or no literal data object found. State and failure indicators · `onError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0392

**`src/components/views/inbox/thread/InboundMediaImage.jsx / InboundMediaImage`** · `src/components/views/inbox/thread/InboundMediaImage.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/StoredInboundMedia.jsx`. Module actions · `onError`, `setBrokenUrl`, `useSignedMediaUrl`. Data · delegated or no literal data object found. State and failure indicators · `loading`, `onError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0393

**`src/components/views/inbox/thread/InboundMediaLoader.jsx / InboundMediaLoader`** · `src/components/views/inbox/thread/InboundMediaLoader.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/UnstoredInboundMedia.jsx`. Module actions · `showButton`, `useInboundMediaLoader`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0394

**`src/components/views/inbox/thread/InboundMediaVideo.jsx / InboundMediaVideo`** · `src/components/views/inbox/thread/InboundMediaVideo.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/StoredInboundMedia.jsx`. Module actions · `onError`, `setBrokenUrl`, `useSignedMediaUrl`. Data · delegated or no literal data object found. State and failure indicators · `onError`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0395

**`src/components/views/inbox/thread/MediaChip.jsx / MediaChip`** · `src/components/views/inbox/thread/MediaChip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/InboundMediaAudio.jsx`, `src/components/views/inbox/thread/InboundMediaImage.jsx`, `src/components/views/inbox/thread/InboundMediaLoader.jsx`, `src/components/views/inbox/thread/InboundMediaVideo.jsx`, `src/components/views/inbox/thread/UnstoredInboundMedia.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0396

**`src/components/views/inbox/thread/MessageBubble.jsx / MessageBubble`** · `src/components/views/inbox/thread/MessageBubble.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `handleConfirmedRetry`, `onCharcoal`, `onOpenTemplates`, `onRetry`, `setExpanded`, `setRetryState`, `setTimeout`. Data · delegated or no literal data object found. State and failure indicators · `Failed`, `Pending`, `describeSendFailure`, `disabled`, `isFailed`, `pending`. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/MessageBubble.component.test.jsx`.

### UI0397

**`src/components/views/inbox/thread/NumberStoppedBanner.jsx / NumberStoppedBanner`** · `src/components/views/inbox/thread/NumberStoppedBanner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/ComposePanel.jsx`, `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `onOpenHuman`, `onReenabled`, `setOpen`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/NumberStoppedBanner.component.test.jsx`.

### UI0398

**`src/components/views/inbox/thread/ReactionLine.jsx / ReactionLine`** · `src/components/views/inbox/thread/ReactionLine.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/MessageBubble.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0399

**`src/components/views/inbox/thread/StaffBookedNote.jsx / StaffBookedNote`** · `src/components/views/inbox/thread/StaffBookedNote.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0400

**`src/components/views/inbox/thread/StoredInboundMedia.jsx / StoredInboundMedia`** · `src/components/views/inbox/thread/StoredInboundMedia.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/InboundMediaLoader.jsx`, `src/components/views/inbox/thread/MessageBubble.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0401

**`src/components/views/inbox/thread/TemplatePicker.jsx / TemplatePicker`** · `src/components/views/inbox/thread/TemplatePicker.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/compose-new/ComposeNewModal.jsx`, `src/components/views/inbox/thread/ComposePanel.jsx`. Module actions · `handleSend`, `onSend`, `setError`, `setParamValues`, `setSelectedTemplateName`, `setSending`, `setSent`. Data · delegated or no literal data object found. State and failure indicators · `Failed`, `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/views/inbox/compose-new/ComposeNewModal.component.test.jsx`, `src/components/views/inbox/compose-new/ComposeNewModal.offline.component.test.jsx`, `src/components/views/inbox/thread/TemplatePicker.component.test.jsx`.

### UI0402

**`src/components/views/inbox/thread/UnstoredInboundMedia.jsx / UnstoredInboundMedia`** · `src/components/views/inbox/thread/UnstoredInboundMedia.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/MessageBubble.jsx`. Module actions · `setNow`, `setTimeout`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0403

**`src/components/views/inbox/thread/WhyHeldExplainer.jsx / WhyHeldExplainer`** · `src/components/views/inbox/thread/WhyHeldExplainer.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/thread/DraftPanel.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/inbox/thread/WhyHeldExplainer.test.js`.

### UI0404

**`src/components/views/inbox/thread/WindowClosedBanner.jsx / WindowClosedBanner`** · `src/components/views/inbox/thread/WindowClosedBanner.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/ThreadPane.jsx`. Module actions · `setInterval`, `setNowMs`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0405

**`src/components/views/inbox/workspace/BookingCustomerPane.jsx / BookingCustomerPane`** · `src/components/views/inbox/workspace/BookingCustomerPane.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · `onDismissSuggestion`, `onExpand`, `showSuggestion`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/inbox/workspace/BookingCustomerPane.component.test.jsx`.

### UI0406

**`src/components/views/inbox/workspace/ConversationPane.jsx / ConversationPane`** · `src/components/views/inbox/workspace/ConversationPane.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · `handleOpenKeyDown`, `onBulkAction`, `onCancelSelecting`, `onChooseMode`, `onClearSearch`, `onFilterChange`, `onLongPress`, `onNewMessage`, `onOpenKeyDown`, `onRowAction`, `onSearchQueryChange`, `onSelect`, `onSelectConversation`, `onShowFailed`, `onStartSelecting`, `onToggle`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `error`, `listError`, `loading`, `onShowFailed`, `searchFailed`. Local flags · none identified locally. Test references · `src/components/views/inbox/workspace/ConversationPane.component.test.jsx`.

### UI0407

**`src/components/views/inbox/workspace/InboxMenu.jsx / InboxMenu`** · `src/components/views/inbox/workspace/InboxMenu.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/conversation-list/ConversationListItem.jsx`, `src/components/views/inbox/workspace/ConversationPane.jsx`. Module actions · `setOpen`, `useId`, `useOverlay`, `useOverlayPosition`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0408

**`src/components/views/inbox/workspace/InboxWorkspaceController.jsx / InboxView`** · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `handleBookFromInbox`, `handleBulkAction`, `handleComposeSMSSent`, `handleComposeSent`, `handleInsertOfferText`, `handlePickDate`, `handleResolveConversation`, `onApplyBookingAction`, `onApproveDraft`, `onBack`, `onBookFromInbox`, `onBooked`, `onBulkAction`, `onCancelSelecting`, `onChooseMode`, `onChooseReplyChannel`. Data · delegated or no literal data object found. State and failure indicators · `detailError`, `error`, `listError`, `listLoading`, `loading`, `onShowFailed`, `pending`, `searchFailed`. Local flags · `VITE_APP_INBOX_ENABLED`. Test references · `src/components/layout/StaffShellWhatsappReenable.component.test.jsx`, `src/components/views/inbox/InboxView.component.test.jsx`.

### UI0409

**`src/components/views/inbox/workspace/InboxWorkspaceShell.jsx / InboxWorkspaceShell`** · `src/components/views/inbox/workspace/InboxWorkspaceShell.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · `addEventListener`, `handleKeyDown`, `onDismissContext`, `onPaneBack`, `onScrollCapture`, `removeEventListener`, `useLayoutEffect`, `useMediaQuery`, `useRailDocked`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/inbox/workspace/InboxWorkspaceShell.component.test.jsx`, `src/components/views/inbox/workspace/InboxWorkspaceShell.focus.component.test.jsx`.

### UI0410

**`src/components/views/inbox/workspace/SelectionSummary.jsx / SelectionSummary`** · `src/components/views/inbox/workspace/SelectionSummary.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0411

**`src/components/views/inbox/workspace/ThreadPane.jsx / ThreadPane`** · `src/components/views/inbox/workspace/ThreadPane.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/inbox/workspace/InboxWorkspaceController.jsx`. Module actions · `addEventListener`, `handleThreadScroll`, `onAfterAction`, `onApply`, `onApplyBookingAction`, `onApprove`, `onApproveDraft`, `onBack`, `onChooseChannel`, `onChooseReplyChannel`, `onDismissTemplate`, `onDraftChange`, `onFailedFocusHandled`, `onGenerateReply`, `onNewBooking`, `onOpenBooking`. Data · delegated or no literal data object found. State and failure indicators · `detailError`, `disabled`, `error`, `listLoading`, `loading`, `pending`. Local flags · none identified locally. Test references · `src/components/views/inbox/InboxView.component.test.jsx`, `src/components/views/inbox/workspace/ThreadPane.component.test.jsx`, `src/components/views/inbox/workspace/ThreadPane.flowBooking.component.test.jsx`, `src/components/views/inbox/workspace/ThreadPane.loading.component.test.jsx`.

### UI0412

**`src/components/views/reports/BookingHealth.jsx / BookingHealth`** · `src/components/views/reports/BookingHealth.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `useNavigate`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/reports/BookingHealth.component.test.jsx`.

### UI0413

**`src/components/views/reports/CapacityPreventedReport.jsx / CapacityPreventedReport`** · `src/components/views/reports/CapacityPreventedReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `useDenialsData`, `useReportsData`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `src/components/views/reports/MeasurementReports.component.test.jsx`.

### UI0414

**`src/components/views/reports/CashUpView.jsx / CashUpView`** · `src/components/views/reports/CashUpView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffRoutes.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/reports/ReportsRouteBoundaries.component.test.jsx`.

### UI0415

**`src/components/views/reports/CollectedByMethodReport.jsx / CollectedByMethodReport`** · `src/components/views/reports/CollectedByMethodReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0416

**`src/components/views/reports/CustomerRanking.jsx / CustomerRanking`** · `src/components/views/reports/CustomerRanking.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0417

**`src/components/views/reports/DemandPattern.jsx / DemandPattern`** · `src/components/views/reports/DemandPattern.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `openDow`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0418

**`src/components/views/reports/FunnelReport.jsx / FunnelReport`** · `src/components/views/reports/FunnelReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `useFunnelData`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · `src/components/views/reports/MeasurementReports.component.test.jsx`.

### UI0419

**`src/components/views/reports/KeyInsights.jsx / KeyInsights`** · `src/components/views/reports/KeyInsights.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `openDays`. Data · `bookings`. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0420

**`src/components/views/reports/OutcomesReport.jsx / OutcomesReport`** · `src/components/views/reports/OutcomesReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `cancelCount`, `useReportsData`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0421

**`src/components/views/reports/ReportsBacklog.jsx / ReportsBacklog`** · `src/components/views/reports/ReportsBacklog.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsLayout.jsx`. Module actions · `onOpenReports`, `showDueBack`, `showUnpaid`, `useUnpaidFortnight`. Data · `dogs`. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/reports/ReportsBacklog.component.test.jsx`.

### UI0422

**`src/components/views/reports/ReportsInsightsView.jsx / ReportsInsightsView`** · `src/components/views/reports/ReportsInsightsView.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/StaffRoutes.jsx`. Module actions · `loadError`, `openDays`, `setAllExpanded`, `setDays`, `setSearchParams`, `useMediaQuery`, `useReportsData`, `useSalon`, `useSearchParams`. Data · delegated or no literal data object found. State and failure indicators · `combinedError`, `error`, `loadError`, `loading`, `reportsError`. Local flags · none identified locally. Test references · `src/components/views/reports/ReportsInsights.loading.component.test.jsx`, `src/components/views/reports/ReportsRouteBoundaries.component.test.jsx`.

### UI0423

**`src/components/views/reports/ReportsLayout.jsx / ReportsLayout`** · `src/components/views/reports/ReportsLayout.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/layout/StaffRoutes.jsx`. Module actions · `onOpenReports`, `openReport`, `useLocation`, `useNavigate`, `useRetentionData`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/reports/ReportsLayout.component.test.jsx`.

### UI0424

**`src/components/views/reports/RetentionReport.jsx / RetentionReport`** · `src/components/views/reports/RetentionReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `setBusyDog`, `setDate`, `useNavigate`, `useOutletContext`, `useReportsData`, `useRetentionData`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0425

**`src/components/views/reports/RevenueTrend.jsx / RevenueTrend`** · `src/components/views/reports/RevenueTrend.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `useReportsData`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0426

**`src/components/views/reports/ServiceMix.jsx / ServiceMix`** · `src/components/views/reports/ServiceMix.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0427

**`src/components/views/reports/ServiceValueReport.jsx / ServiceValueReport`** · `src/components/views/reports/ServiceValueReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `cancelRatePct`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0428

**`src/components/views/reports/SlotFillReport.jsx / SlotFillReport`** · `src/components/views/reports/SlotFillReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `openDays`, `openWeekdays`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0429

**`src/components/views/reports/SourceMixReport.jsx / SourceMixReport`** · `src/components/views/reports/SourceMixReport.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/ReportsInsightsView.jsx`. Module actions · `cancelRatePct`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0430

**`src/components/views/reports/WeeklyCashUp.jsx / CashUpDayCard`** · `src/components/views/reports/WeeklyCashUp.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `openDates`, `setDate`, `setHours`, `setWeekOffset`, `useDaySettings`, `useReportsData`, `useWeeklyCashUp`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `bookingsLoading`, `disabled`, `loading`, `settingsLoading`. Local flags · none identified locally. Test references · `src/components/views/reports/WeeklyCashUp.component.test.jsx`.

### UI0431

**`src/components/views/reports/WeeklyCashUp.jsx / WeeklyCashUp`** · `src/components/views/reports/WeeklyCashUp.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/reports/CashUpView.jsx`. Module actions · `openDates`, `setDate`, `setHours`, `setWeekOffset`, `useDaySettings`, `useReportsData`, `useWeeklyCashUp`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `bookingsLoading`, `disabled`, `loading`, `settingsLoading`. Local flags · none identified locally. Test references · `src/components/views/reports/ReportsRouteBoundaries.component.test.jsx`, `src/components/views/reports/WeeklyCashUp.component.test.jsx`.

### UI0432

**`src/components/views/settings/AccountSettings.jsx / AccountSettings`** · `src/components/views/settings/AccountSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `handleSave`, `onDirtyChange`, `setAccount`, `setBaseline`, `setEmailPending`, `setError`, `setSaved`, `setSaving`, `setTimeout`, `updateAccountEmail`, `updateStaffProfile`. Data · delegated or no literal data object found. State and failure indicators · `emailPending`, `error`, `saving`, `setEmailPending`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/views/settings/AccountSettings.component.test.jsx`.

### UI0433

**`src/components/views/settings/AiWhatsAppSettings.jsx / AiWhatsAppSettings`** · `src/components/views/settings/AiWhatsAppSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `onToggle`, `saveError`, `setAiWhatsAppEnabled`, `setEnabled`, `setError`, `setLoading`, `setSaving`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `loading`, `readError`, `saveError`, `saving`, `setError`, `setLoading`. Local flags · none identified locally. Test references · `src/components/views/settings/AiWhatsAppSettings.component.test.jsx`.

### UI0434

**`src/components/views/settings/BookingRulesSettings.jsx / BookingRulesSettings`** · `src/components/views/settings/BookingRulesSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `onUpdateBookingRules`, `onUpdateConfig`, `saveBank`, `saveHorizon`, `saveLegacy`, `saveLegacyBank`, `saveRules`, `saveTerms`, `setBank`, `setBankDirty`, `setFormError`, `setHorizon`, `setLegacyBank`, `setLegacyError`, `setTerms`, `updateLegacyNumericField`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `bookingPolicyError`, `bookingPolicyLoading`, `disabled`, `error`, `formError`, `legacyError`. Local flags · none identified locally. Test references · `src/components/views/settings/BusinessSettings.component.test.jsx`.

### UI0435

**`src/components/views/settings/BusinessSettings.jsx / BusinessSettings`** · `src/components/views/settings/BusinessSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `handleSave`, `onDirtyChange`, `onUpdateConfig`, `setBusiness`, `setDirty`, `setError`, `setSaved`, `setSaving`, `setTimeout`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/views/settings/BusinessSettings.component.test.jsx`.

### UI0436

**`src/components/views/settings/CalendarSettings.jsx / CalendarSettings`** · `src/components/views/settings/CalendarSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `fetchToken`, `handleCopy`, `handleRegenerate`, `removeChild`, `setCopied`, `setCopyFailed`, `setFeedUrl`, `setLoading`, `setRegenerating`, `setRevealed`, `setTimeout`, `useStaffCalendarFeed`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `copyFailed`, `disabled`, `error`, `loading`, `setCopyFailed`, `setLoading`. Local flags · none identified locally. Test references · `src/components/views/settings/CalendarSettings.component.test.jsx`.

### UI0437

**`src/components/views/settings/CapacitySettings.jsx / CapacitySettings`** · `src/components/views/settings/CapacitySettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/settings/CapacitySettings.component.test.jsx`.

### UI0438

**`src/components/views/settings/CustomerPortalSettings.jsx / CustomerPortalSettings`** · `src/components/views/settings/CustomerPortalSettings.jsx`

[Surface and gates](portal.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `onToggle`, `onUpdateBookingRules`, `showHistory`, `togglePortal`, `useAutosaveStatus`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `bookingRulesError`, `bookingRulesLoading`, `disabled`. Local flags · none identified locally. Test references · `src/components/views/settings/BusinessSettings.component.test.jsx`.

### UI0439

**`src/components/views/settings/DeviceNotifications.jsx / DeviceNotifications`** · `src/components/views/settings/DeviceNotifications.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/settings/AccountSettings.jsx`. Module actions · `handleDisable`, `handleEnable`, `handleToggle`, `onToggle`, `setPref`, `useStaffPush`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`. Local flags · none identified locally. Test references · `src/components/views/settings/AccountSettings.component.test.jsx`.

### UI0440

**`src/components/views/settings/HolidaySettings.tsx / HolidaySettings`** · `src/components/views/settings/HolidaySettings.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `loadHolidays`, `onDirtyChange`, `saveHoliday`, `setBusy`, `setDraft`, `setError`, `setHolidays`, `setMessage`, `setReady`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `Saving`, `disabled`, `error`, `setError`. Local flags · none identified locally. Test references · `src/components/views/settings/HolidaySettings.component.test.tsx`.

### UI0441

**`src/components/views/settings/HoursSettings.jsx / HoursSettings`** · `src/components/views/settings/HoursSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `addClosure`, `handleSave`, `markDirty`, `onDirtyChange`, `onUpdateConfig`, `removeClosure`, `setClosures`, `setDirty`, `setError`, `setHours`, `setNewClosureDate`, `setNewClosureLabel`, `setSaved`, `setSaving`, `setTimeout`, `toggleClosed`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `error`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/views/settings/HoursSettings.component.test.jsx`.

### UI0442

**`src/components/views/settings/NotificationSettings.jsx / NotificationSettings`** · `src/components/views/settings/NotificationSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0443

**`src/components/views/settings/PricingSettings.jsx / PricingSettings`** · `src/components/views/settings/PricingSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/views/settings/PricingSettings.component.test.jsx`.

### UI0444

**`src/components/views/settings/TeamSettings.jsx / TeamSettings`** · `src/components/views/settings/TeamSettings.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/SettingsView.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `confirmOwner`, `handleSubmit`, `loadError`, `onConfirm`, `setConfirmOwner`, `setEmail`, `setErrors`, `setName`, `setNotice`, `setRole`, `setSending`, `setSubmitError`, `submitError`, `useStaffTeam`. Data · delegated or no literal data object found. State and failure indicators · `InlineError`, `Loading`, `disabled`, `error`, `loadError`, `loading`, `setSubmitError`, `submitError`. Local flags · none identified locally. Test references · `src/components/views/settings/TeamSettings.component.test.jsx`.

### UI0445

**`src/components/views/settings/shared.jsx / Card`** · `src/components/views/settings/shared.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/customer/rebook/EmergencyRebookPage.jsx`, `src/components/dev/UiKitchenSink.jsx`, `src/components/emergency/EmergencyClosureDashboardStage.jsx`, `src/components/emergency/EmergencyClosureSetupStages.jsx`, `src/components/ui/index.js`. Module actions · `onToggle`, `onUpdateConfig`, `setStatus`, `setTimeout`, `useAutosaveStatus`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `loading`, `saving`. Local flags · none identified locally. Test references · `e2e/day-stack.spec.ts`, `ios/AuthCoreTests/StaffCheckoutTests.swift`, `src/components/modals/BookingDetailModal.characterisation.component.test.jsx`, `src/components/modals/booking-detail/PaymentHistoryPanel.component.test.jsx`, `src/components/modals/booking-detail/PaymentStateSection.component.test.jsx`.

### UI0446

**`src/components/views/today/AvailabilityModal.jsx / AvailabilityModal`** · `src/components/views/today/AvailabilityModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onNewBooking`, `onToggleImmediate`, `useId`. Data · `dogs`. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/today/today.component.test.jsx`.

### UI0447

**`src/components/views/today/AwaitingDepositsCard.jsx / AwaitingDepositsCard`** · `src/components/views/today/AwaitingDepositsCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onOpenBooking`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/today/AwaitingDepositsCard.component.test.jsx`.

### UI0448

**`src/components/views/today/ClosingChecklist.jsx / ClosingChecklist`** · `src/components/views/today/ClosingChecklist.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`, `src/components/views/today/TodayEmptyState.jsx`. Module actions · `onOpenClosureVisit`, `onSelectReason`, `setShowTodos`, `showTodos`, `useTodos`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`. Local flags · none identified locally. Test references · `src/supabase/hooks/useAwaitingReply.component.test.jsx`.

### UI0449

**`src/components/views/today/ClosingChecklist.jsx / TodoModal`** · `src/components/views/today/ClosingChecklist.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/layout/WeekCalendarView.jsx`. Module actions · `onOpenClosureVisit`, `onSelectReason`, `setShowTodos`, `showTodos`, `useTodos`. Data · delegated or no literal data object found. State and failure indicators · `error`, `loading`. Local flags · none identified locally. Test references · `src/components/modals/TodoModal.closureIntegrity.component.test.jsx`, `src/components/modals/TodoModal.rescheduleRequest.component.test.jsx`.

### UI0450

**`src/components/views/today/EndOfDayFacts.jsx / EndOfDayFacts`** · `src/components/views/today/EndOfDayFacts.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0451

**`src/components/views/today/MiniInvoiceModal.jsx / MiniInvoiceModal`** · `src/components/views/today/MiniInvoiceModal.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `cancelLabel`, `confirmLabel`, `onConfirm`, `onSave`, `requestClose`, `requestDirtyClose`, `setAddons`, `setBasePrice`, `setConfirmingDiscard`, `setDepositAmount`, `setDirty`, `setError`, `setPaymentMethod`, `setPaymentReceived`, `setPaymentWasEdited`, `setSaving`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `saving`, `setError`, `setSaving`. Local flags · none identified locally. Test references · `src/components/views/today/MiniInvoiceModal.component.test.jsx`.

### UI0452

**`src/components/views/today/MissingSizeNotice.jsx / MissingSizeNotice`** · `src/components/views/today/MissingSizeNotice.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onOpenDog`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0453

**`src/components/views/today/NeedsAttentionSummary.jsx / NeedsAttentionSummary`** · `src/components/views/today/NeedsAttentionSummary.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onSelectReason`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/views/today/needsAttentionSummary.component.test.jsx`.

### UI0454

**`src/components/views/today/TodayEmptyState.jsx / TodayEmptyState`** · `src/components/views/today/TodayEmptyState.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onGoToDate`, `onManageAvailability`, `onOpenClosureVisit`, `useAwaitingReply`, `useNextOpenDayBrief`, `usePendingSignupsCount`. Data · `dogs`. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `src/components/views/today/TodayEmptyState.component.test.jsx`, `src/supabase/hooks/useAwaitingReply.component.test.jsx`.

### UI0455

**`src/components/views/today/TodayHeader.jsx / TodayHeader`** · `src/components/views/today/TodayHeader.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onManageAvailability`, `onNextDay`, `onOpenDatePicker`, `onPreviousDay`, `onToday`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/today/today.component.test.jsx`.

### UI0456

**`src/components/views/today/UnknownStatusRecovery.jsx / UnknownStatusRecovery`** · `src/components/views/today/UnknownStatusRecovery.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onOpenBooking`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0457

**`src/components/views/today/WaitlistStrip.jsx / WaitlistStrip`** · `src/components/views/today/WaitlistStrip.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `onGoToDate`, `onManage`, `onOpenHuman`, `setOpen`, `useId`, `useWaitlistUpcoming`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/components/views/today/WaitlistStrip.component.test.jsx`.

### UI0458

**`src/components/views/today/stack/CheckoutChain.jsx / CheckoutChain`** · `src/components/views/today/stack/CheckoutChain.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/stack/StackCard.jsx`. Module actions · `confirmChecked`, `confirmFailed`, `confirmNotPaid`, `onCollect`, `onStepChange`, `onTerminal`, `setChecking`, `setConfirmFailed`, `setConfirming`, `setElapsedFor`, `setStep`, `setText`, `setTimeout`, `useId`, `useSquareTerminalContext`. Data · delegated or no literal data object found. State and failure indicators · `confirmFailed`, `disabled`, `setConfirmFailed`. Local flags · none identified locally. Test references · `src/components/views/today/stack/checkoutTerminal.component.test.jsx`.

### UI0459

**`src/components/views/today/stack/CollectedSummary.jsx / CollectedSummary`** · `src/components/views/today/stack/CollectedSummary.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/today/stack/collectedSummary.component.test.jsx`.

### UI0460

**`src/components/views/today/stack/DayStack.jsx / DayStack`** · `src/components/views/today/stack/DayStack.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/TodayView.jsx`. Module actions · `addEventListener`, `cancelAnimationFrame`, `cancelLabel`, `confirmLabel`, `onAction`, `onCheckIn`, `onCheckInHousehold`, `onCollectWithPayment`, `onConfirm`, `onNewBooking`, `onOpenInvoice`, `onPopState`, `onSaveHouseholdPayment`, `onSavePayment`, `onSetPrice`, `onTheWay`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/views/today/stack/dayStack.component.test.jsx`, `src/components/views/today/stack/undelivered.component.test.jsx`.

### UI0461

**`src/components/views/today/stack/HouseholdCard.jsx / HouseholdCard`** · `src/components/views/today/stack/HouseholdCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/stack/DayStack.jsx`. Module actions · `cancelReason`, `onAction`, `onCheckIn`, `onSave`, `onSavePayment`, `onSelect`, `onTheWay`, `onUnsavedChange`, `setFailedPayment`, `setMethod`, `setPayment`, `setSaving`, `useId`, `useSquareTerminalContext`, `useUndeliveredNotice`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `saving`, `setSaving`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0462

**`src/components/views/today/stack/HouseholdCard.jsx / PaymentDialog`** · `src/components/views/today/stack/HouseholdCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelReason`, `onAction`, `onCheckIn`, `onSave`, `onSavePayment`, `onSelect`, `onTheWay`, `onUnsavedChange`, `setFailedPayment`, `setMethod`, `setPayment`, `setSaving`, `useId`, `useSquareTerminalContext`, `useUndeliveredNotice`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `saving`, `setSaving`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0463

**`src/components/views/today/stack/PriceField.jsx / PriceField`** · `src/components/views/today/stack/PriceField.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/stack/StackCard.jsx`. Module actions · `onSave`, `setDraft`, `setEditing`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0464

**`src/components/views/today/stack/StackActions.jsx / StackActions`** · `src/components/views/today/stack/StackActions.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/stack/HouseholdCard.jsx`, `src/components/views/today/stack/StackCard.jsx`. Module actions · `onSelect`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0465

**`src/components/views/today/stack/StackCard.jsx / StackCard`** · `src/components/views/today/stack/StackCard.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/components/views/today/stack/DayStack.jsx`, `src/components/views/today/stack/HouseholdCard.jsx`. Module actions · `cancelReason`, `confirmLabel`, `confirmNoShow`, `markState`, `onAction`, `onCollect`, `onCollectWithPayment`, `onConfirm`, `onNewBooking`, `onOpen`, `onOpenInvoice`, `onRun`, `onSave`, `onSelect`, `onSetPrice`, `onStepChange`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `useBookingDeliveryFailure`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0466

**`src/contexts/SalonContext.tsx / SalonContext`** · `src/contexts/SalonContext.tsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/components/booking/BookingCardNew.jsx`, `src/components/emergency/EmergencyRebookingModal.jsx`, `src/components/layout/WeekCalendarView.jsx`, `src/components/modals/BookingDetailModal.jsx`. Module actions · `fetchHumanById`, `onAdd`, `onAddDog`, `onAddHuman`, `onOpenDog`, `onOpenHuman`, `onRefreshBookings`, `onRemove`, `onUpdate`, `onUpdateDog`, `onUpdateHuman`, `useSalon`, `useSalonPricing`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `bookingsError`, `bookingsLoading`. Local flags · none identified locally. Test references · `src/components/booking/BookingCardNew.component.test.jsx`, `src/components/booking/BookingCardNew.deliveryWiring.component.test.jsx`, `src/components/booking/BookingCardNew.statusResult.component.test.jsx`, `src/components/booking/SlotGrid.closures.component.test.jsx`, `src/components/booking/SlotGrid.component.test.jsx`.

### UI0467

**`src/contexts/ToastContext.jsx / ToastContext`** · `src/contexts/ToastContext.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · `src/App.jsx`, `src/CustomerApp.jsx`, `src/components/booking/BookingCardNew.jsx`, `src/components/booking/SlotGrid.jsx`, `src/components/customer/CustomerDashboard.jsx`. Module actions · `setTimeout`, `setToasts`, `useToast`. Data · delegated or no literal data object found. State and failure indicators · `Error`, `error`. Local flags · none identified locally. Test references · `src/components/booking/BookingCardNew.component.test.jsx`, `src/components/booking/BookingCardNew.deliveryWiring.component.test.jsx`, `src/components/booking/BookingCardNew.statusResult.component.test.jsx`, `src/components/booking/SlotGrid.closures.component.test.jsx`, `src/components/booking/SlotGrid.component.test.jsx`.

### UI0468

**`src/index.jsx / App`** · `src/index.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `removeLegacyServiceWorkers`. Data · delegated or no literal data object found. State and failure indicators · `supabaseConfigError`. Local flags · none identified locally. Test references · `src/appShell.test.ts`, `src/components/views/inbox/conversation-list/ConversationListItem.component.test.jsx`, `src/components/views/inbox/thread/MessageBubble.component.test.jsx`, `src/lib/ai/agentRisk.test.ts`, `src/routing/todayLanding.test.ts`.

### UI0469

**`src/index.jsx / CustomerApp`** · `src/index.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `removeLegacyServiceWorkers`. Data · delegated or no literal data object found. State and failure indicators · `supabaseConfigError`. Local flags · none identified locally. Test references · `src/CustomerApp.breachPassword.component.test.jsx`, `src/CustomerApp.loading.component.test.jsx`, `src/lib/sentry.test.js`.

### UI0470

**`src/index.jsx / ResetPasswordPage`** · `src/index.jsx`

[Surface and gates](staff.md) · Same-name reference candidates · no external symbol reference located. Module actions · `removeLegacyServiceWorkers`. Data · delegated or no literal data object found. State and failure indicators · `supabaseConfigError`. Local flags · none identified locally. Test references · `src/components/auth/ResetPasswordPage.component.test.jsx`.

### UI0471

**`website/src/App.jsx / App`** · `website/src/App.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/entry-server.jsx`, `website/src/main.jsx`. Module actions · `onBookClick`, `usePageTracking`, `useRouteSeo`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/appShell.test.ts`, `src/components/views/inbox/conversation-list/ConversationListItem.component.test.jsx`, `src/components/views/inbox/thread/MessageBubble.component.test.jsx`, `src/lib/ai/agentRisk.test.ts`, `src/routing/todayLanding.test.ts`.

### UI0472

**`website/src/App.jsx / MarketingApp`** · `website/src/App.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/entry-server.jsx`. Module actions · `onBookClick`, `usePageTracking`, `useRouteSeo`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0473

**`website/src/components/BackgroundSticker.jsx / BackgroundSticker`** · `website/src/components/BackgroundSticker.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/FooterSection.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0474

**`website/src/components/CookieConsent.jsx / CookieConsent`** · `website/src/components/CookieConsent.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `handleChoice`, `setDismissed`, `setItem`, `useSyncExternalStore`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/CookieConsent.test.jsx`.

### UI0475

**`website/src/components/DogSilhouette.jsx / DogSilhouette`** · `website/src/components/DogSilhouette.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/pages/CommunityPage.jsx`, `website/src/components/pages/FAQPage.jsx`, `website/src/components/pages/NotFoundPage.jsx`, `website/src/components/pages/OurApproachPage.jsx`, `website/src/components/pages/ServicesPage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/DogSilhouette.test.jsx`.

### UI0476

**`website/src/components/ErrorBoundary.jsx / ErrorBoundary`** · `website/src/components/ErrorBoundary.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `error`, `getDerivedStateFromError`, `hasError`. Local flags · none identified locally. Test references · `src/components/ui/ErrorBoundary.component.test.jsx`, `website/src/components/accessibility.test.jsx`.

### UI0477

**`website/src/components/ExternalRedirect.jsx / ExternalRedirect`** · `website/src/components/ExternalRedirect.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/ExternalRedirect.test.jsx`.

### UI0478

**`website/src/components/FadeIn.jsx / FadeIn`** · `website/src/components/FadeIn.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/pages/CommunityPage.jsx`, `website/src/components/sections/AIConciergeSection.jsx`, `website/src/components/sections/AftercareGuidesSection.jsx`, `website/src/components/sections/CTASection.jsx`, `website/src/components/sections/HoundslySection.jsx`. Module actions · `setIsVisible`, `usePrefersReducedMotion`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0479

**`website/src/components/GoogleReviews.jsx / GoogleReviews`** · `website/src/components/GoogleReviews.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/TestimonialsSection.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/GoogleReviews.test.jsx`.

### UI0480

**`website/src/components/GoogleReviews.jsx / ReviewCard`** · `website/src/components/GoogleReviews.jsx`

[Surface and gates](website.md) · Same-name reference candidates · no external symbol reference located. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/GoogleReviews.test.jsx`.

### UI0481

**`website/src/components/GuideLinks.jsx / GuideLinks`** · `website/src/components/GuideLinks.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/pages/FAQPage.jsx`, `website/src/components/pages/OurApproachPage.jsx`, `website/src/components/pages/ServicesPage.jsx`, `website/src/components/sections/FooterSection.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0482

**`website/src/components/HolidayNoticeCard.jsx / HolidayNoticeCard`** · `website/src/components/HolidayNoticeCard.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/HeroSection.jsx`. Module actions · `onBookClick`, `useHolidayNotices`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/HolidayNoticeCard.test.jsx`.

### UI0483

**`website/src/components/LandingPopup.jsx / BankHolidayPopup`** · `website/src/components/LandingPopup.jsx`

[Surface and gates](website.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDays`, `fetchBankHolidayEvents`, `handleBookNow`, `handleClose`, `onBookClick`, `openDays`, `setIsOpen`, `setTimeout`, `useFocusTrap`, `useHolidayNoticeStatus`, `useHolidayNotices`, `useOpenDays`, `usePrefersReducedMotion`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `website/src/components/LandingPopup.test.jsx`.

### UI0484

**`website/src/components/LandingPopup.jsx / LandingPopup`** · `website/src/components/LandingPopup.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · `addDays`, `fetchBankHolidayEvents`, `handleBookNow`, `handleClose`, `onBookClick`, `openDays`, `setIsOpen`, `setTimeout`, `useFocusTrap`, `useHolidayNoticeStatus`, `useHolidayNotices`, `useOpenDays`, `usePrefersReducedMotion`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `website/src/components/LandingPopup.test.jsx`.

### UI0485

**`website/src/components/MagneticButton.jsx / MagneticButton`** · `website/src/components/MagneticButton.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/HeroSection.jsx`. Module actions · `handleMouseLeave`, `handleMouseMove`, `onMouseLeave`, `onMouseMove`, `setPosition`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0486

**`website/src/components/MobileQuickActions.jsx / MobileQuickActions`** · `website/src/components/MobileQuickActions.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · `handleWhatsAppClick`, `onBookClick`, `removeProperty`, `setProperty`, `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/MobileQuickActions.test.jsx`.

### UI0487

**`website/src/components/OpenDaysCalendar.jsx / OpenDaysCalendar`** · `website/src/components/OpenDaysCalendar.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/CTASection.jsx`. Module actions · `openDay`, `openDays`, `setHours`, `useHolidayNotices`, `useOpenDays`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/OpenDaysCalendar.test.jsx`.

### UI0488

**`website/src/components/ParallaxSection.jsx / ParallaxSection`** · `website/src/components/ParallaxSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/HeroSection.jsx`. Module actions · `addEventListener`, `handleScroll`, `removeEventListener`, `requestAnimationFrame`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0489

**`website/src/components/PawPrint.jsx / PawPrint`** · `website/src/components/PawPrint.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/HeroSection.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0490

**`website/src/components/PolaroidImage.jsx / PolaroidImage`** · `website/src/components/PolaroidImage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/sections/GallerySection.jsx`, `website/src/components/sections/HeroSection.jsx`, `website/src/components/sections/HoundslySection.jsx`. Module actions · `fetchPriority`, `handleOptimizedLoadError`, `onError`, `setDevelopStage`, `setTimeout`, `setUseOptimizedSources`, `useOptimizedSources`, `usePrefersReducedMotion`. Data · delegated or no literal data object found. State and failure indicators · `handleOptimizedLoadError`, `loading`, `onError`. Local flags · none identified locally. Test references · `website/src/components/PolaroidImage.test.jsx`, `website/src/components/performance.test.jsx`, `website/src/components/sections/GallerySection.test.jsx`.

### UI0491

**`website/src/components/ProcessTimeline.jsx / ProcessTimeline`** · `website/src/components/ProcessTimeline.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/pages/ServicesPage.jsx`. Module actions · `usePrefersReducedMotion`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0492

**`website/src/components/ResponsiveImage.jsx / ResponsiveImage`** · `website/src/components/ResponsiveImage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · no external symbol reference located. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### UI0493

**`website/src/components/ScrollRestoration.jsx / ScrollRestoration`** · `website/src/components/ScrollRestoration.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `useLocation`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0494

**`website/src/components/ScrollToTop.jsx / ScrollToTop`** · `website/src/components/ScrollToTop.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · `addEventListener`, `removeEventListener`, `setIsVisible`, `toggleVisibility`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`.

### UI0495

**`website/src/components/SectionDivider.jsx / SectionDivider`** · `website/src/components/SectionDivider.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`, `website/src/components/pages/CommunityPage.jsx`, `website/src/components/pages/ServicesPage.jsx`, `website/src/components/sections/CTASection.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`.

### UI0496

**`website/src/components/ServiceCard.jsx / ServiceCard`** · `website/src/components/ServiceCard.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/pages/ServicesPage.jsx`, `website/src/components/sections/ServicesSection.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/ServiceCard.test.jsx`, `website/src/components/accessibility.test.jsx`, `website/src/components/performance.test.jsx`.

### UI0497

**`website/src/components/SmarterDogHomepage.jsx / SmarterDogHomepage`** · `website/src/components/SmarterDogHomepage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.integration.test.jsx`, `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/accessibility.test.jsx`, `website/src/components/performance.test.jsx`.

### UI0498

**`website/src/components/pages/CommunityPage.jsx / CommunityPage`** · `website/src/components/pages/CommunityPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0499

**`website/src/components/pages/CommunityPage.jsx / ListingCard`** · `website/src/components/pages/CommunityPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0500

**`website/src/components/pages/FAQPage.jsx / FAQPage`** · `website/src/components/pages/FAQPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`, `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/FAQPage.test.jsx`, `website/src/seo/publicSeo.test.js`.

### UI0501

**`website/src/components/pages/MattedCoatPolicyPage.jsx / MattedCoatPolicyPage`** · `website/src/components/pages/MattedCoatPolicyPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`, `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0502

**`website/src/components/pages/NeedGuide.jsx / NeedGuide`** · `website/src/components/pages/NeedGuide.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/NeedGuide.test.jsx`.

### UI0503

**`website/src/components/pages/NotFoundPage.jsx / NotFoundPage`** · `website/src/components/pages/NotFoundPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0504

**`website/src/components/pages/OurApproachPage.jsx / OurApproachPage`** · `website/src/components/pages/OurApproachPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### UI0505

**`website/src/components/pages/PrivacyPolicyPage.jsx / PrivacyPolicyPage`** · `website/src/components/pages/PrivacyPolicyPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`, `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/PrivacyPolicyPage.test.jsx`.

### UI0506

**`website/src/components/pages/ServicesPage.jsx / ServicesPage`** · `website/src/components/pages/ServicesPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `addEventListener`, `onBookClick`, `removeEventListener`, `setIsLoaded`, `setPointerCapture`, `setSize`, `setTimeout`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/ServicesPage.test.jsx`.

### UI0507

**`website/src/components/pages/ServicesPage.jsx / SizePicker`** · `website/src/components/pages/ServicesPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addEventListener`, `onBookClick`, `removeEventListener`, `setIsLoaded`, `setPointerCapture`, `setSize`, `setTimeout`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/ServicesPage.test.jsx`.

### UI0508

**`website/src/components/pages/ServicesPage.jsx / StickerSheet`** · `website/src/components/pages/ServicesPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addEventListener`, `onBookClick`, `removeEventListener`, `setIsLoaded`, `setPointerCapture`, `setSize`, `setTimeout`, `useDocumentTitle`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/ServicesPage.test.jsx`.

### UI0509

**`website/src/components/pages/SupportPage.jsx / SupportPage`** · `website/src/components/pages/SupportPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `openDays`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`, `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/SupportPage.test.jsx`.

### UI0510

**`website/src/components/pages/TermsPage.jsx / TermsPage`** · `website/src/components/pages/TermsPage.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/App.jsx`. Module actions · `onBookClick`, `setIsLoaded`, `setTimeout`, `useDocumentTitle`, `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/pages/TermsPage.test.jsx`.

### UI0511

**`website/src/components/sections/AIConciergeSection.jsx / AIConciergeSection`** · `website/src/components/sections/AIConciergeSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · no external symbol reference located. Module actions · `handleOptionChange`, `handleTextChange`, `handleUseRecommendation`, `onBookClick`, `setProfile`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/sections/AIConciergeSection.test.jsx`.

### UI0512

**`website/src/components/sections/AftercareGuidesSection.jsx / AftercareGuidesSection`** · `website/src/components/sections/AftercareGuidesSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · `onBookClick`, `setActiveGuideId`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`.

### UI0513

**`website/src/components/sections/CTASection.jsx / CTASection`** · `website/src/components/sections/CTASection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`, `website/src/components/pages/ServicesPage.jsx`. Module actions · `onBookClick`, `openDays`, `openHoursSentence`, `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/sections/CTASection.test.jsx`.

### UI0514

**`website/src/components/sections/FooterSection.jsx / FooterSection`** · `website/src/components/sections/FooterSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`, `website/src/components/pages/CommunityPage.jsx`, `website/src/components/pages/FAQPage.jsx`, `website/src/components/pages/MattedCoatPolicyPage.jsx`, `website/src/components/pages/NeedGuide.jsx`. Module actions · `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/accessibility.test.jsx`, `website/src/components/sections/FooterSection.test.jsx`.

### UI0515

**`website/src/components/sections/GallerySection.jsx / GallerySection`** · `website/src/components/sections/GallerySection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/sections/GallerySection.test.jsx`.

### UI0516

**`website/src/components/sections/HeroSection.jsx / HeroSection`** · `website/src/components/sections/HeroSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · `fetchPriority`, `onBookClick`, `usePrefersReducedMotion`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/sections/HeroSection.test.jsx`.

### UI0517

**`website/src/components/sections/HoundslySection.jsx / HoundslySection`** · `website/src/components/sections/HoundslySection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/sections/HoundslySection.test.jsx`.

### UI0518

**`website/src/components/sections/LocationCredibilitySection.jsx / LocationCredibilitySection`** · `website/src/components/sections/LocationCredibilitySection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · `useSalonFacts`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`.

### UI0519

**`website/src/components/sections/Navigation.jsx / Navigation`** · `website/src/components/sections/Navigation.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`, `website/src/components/pages/CommunityPage.jsx`, `website/src/components/pages/FAQPage.jsx`, `website/src/components/pages/MattedCoatPolicyPage.jsx`, `website/src/components/pages/NeedGuide.jsx`. Module actions · `addEventListener`, `handleScroll`, `removeEventListener`, `requestAnimationFrame`, `setIsMenuOpen`, `setScrolled`, `toggleMenu`, `useFocusTrap`, `usePrefersReducedMotion`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/accessibility.test.jsx`, `website/src/components/sections/BrandStripe.test.jsx`, `website/src/components/sections/Navigation.test.jsx`.

### UI0520

**`website/src/components/sections/ServicesSection.jsx / ServicesSection`** · `website/src/components/sections/ServicesSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/sections/ServicesSection.test.jsx`.

### UI0521

**`website/src/components/sections/TestimonialsSection.jsx / TestimonialsSection`** · `website/src/components/sections/TestimonialsSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/sections/TestimonialsSection.test.jsx`.

### UI0522

**`website/src/components/sections/TrustSection.jsx / TrustSection`** · `website/src/components/sections/TrustSection.jsx`

[Surface and gates](website.md) · Same-name reference candidates · `website/src/components/SmarterDogHomepage.jsx`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `website/src/components/SmarterDogHomepage.test.jsx`, `website/src/components/sections/TrustSection.test.jsx`.
