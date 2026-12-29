# SwiftUI views

[System map](../README.md) · [Actions and rules](../business-rules.md)

Use the surface guide for ordered behaviour. These are bindings and static references, including previews, declarations and lazy imports. Actions, data and error markers belong to the source module and can be shared by several views. A reference does not guarantee a render. Where mounting is unclear the status is **Unknown** pending navigation under the relevant role and switches.

### SWIFTUI0001

**`AccountErrorView`** · `ios/SmarterDog/RootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onAppear`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `accountError`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0002

**`AccountView`** · `ios/SmarterDog/CustomerShell.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTarget`, `onAddDog`, `onAppear`, `onBook`, `onReschedule`, `onRetry`, `requestDeletion`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0003

**`ActionPane`** · `ios/SmarterDog/AdaptiveScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/MessagesView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `onScrollGeometryChange`, `onScrollPhaseChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0004

**`AdaptivePair`** · `ios/SmarterDog/AdaptiveScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/CustomerHomeScreen.swift`, `ios/SmarterDog/DogProfileView.swift`, `ios/SmarterDog/MessagesView.swift`. Module actions · `onScrollGeometryChange`, `onScrollPhaseChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0005

**`AdaptiveScreen`** · `ios/SmarterDog/AdaptiveScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `onScrollGeometryChange`, `onScrollPhaseChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0006

**`AddToCalendarLink`** · `ios/SmarterDog/CalendarEventSheet.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/CustomerHomeScreen.swift`. Module actions · `updateUIViewController`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0007

**`AsyncDogPhoto`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0008

**`BookGroomView`** · `ios/SmarterDog/BookGroomView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/LiveBookingDebug.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `confirmState`, `loadDateStep`, `loadDogs`, `loadTimes`, `openDay`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0009

**`BookedView`** · `ios/SmarterDog/BookedView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `onDone`, `requestCustomerPermission`, `requestPermission`, `setWanted`, `toggleIsOn`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0010

**`BookingFlowView`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0011

**`BrandLogo`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerHomeScreen.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/MessagesView.swift`, `ios/SmarterDog/SignInView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0012

**`BrandStripe`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/SignInView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/components/customer/booking/BookingTerminalScreen.component.test.tsx`, `src/components/ui/flyerMotifs.component.test.jsx`, `src/security/iosColourType.test.ts`, `website/src/components/sections/BrandStripe.test.jsx`.

### SWIFTUI0013

**`CalendarAddSheet`** · `ios/SmarterDog/CalendarEventSheet.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `updateUIViewController`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0014

**`CancelSheet`** · `ios/SmarterDog/CancelSheet.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/HomeView.swift`. Module actions · `sendTitle`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `interactiveDismissDisabled`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0015

**`ChatBubble`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/MessagesView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0016

**`ConnectedRootView`** · `ios/SmarterDog/SmarterDogApp.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelClient`, `cancelReason`, `loadBookings`, `loadCalendar`, `loadDay`, `loadDogs`, `loadHome`, `loadLastMinuteSlots`, `loadRules`, `loadWeek`, `onDone`, `openRows`, `updateBooking`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0017

**`CustomerHomeLoader`** · `ios/SmarterDog/CustomerShell.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTarget`, `onAddDog`, `onAppear`, `onBook`, `onReschedule`, `onRetry`, `requestDeletion`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0018

**`CustomerHomeScreen`** · `ios/SmarterDog/CustomerHomeScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`. Module actions · `cancelTarget`, `onAddDog`, `onBook`, `onReschedule`, `onRetry`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0019

**`CustomerHomeView`** · `ios/SmarterDog/HomeView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelAction`, `cancelClient`, `cancelTarget`, `loadHome`, `loadPickupOffsetMinutes`, `onChanged`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0020

**`CustomerShell`** · `ios/SmarterDog/CustomerShell.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/RootView.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `cancelTarget`, `onAddDog`, `onAppear`, `onBook`, `onReschedule`, `onRetry`, `requestDeletion`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0021

**`DateChoiceRow`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0022

**`DateTile`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0023

**`DebugBookingsList`** · `ios/SmarterDog/LiveBookingDebug.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `cancelClient`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0024

**`DepositPaymentView`** · `ios/SmarterDog/DepositPaymentView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/BookedView.swift`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0025

**`DogChip`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0026

**`DogChoiceRow`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0027

**`DogEditorSheet`** · `ios/SmarterDog/DogsView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `loadDogs`, `onChanged`, `updateDog`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `interactiveDismissDisabled`, `loading`, `saving`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0028

**`DogListRow`** · `ios/SmarterDog/DogsView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addDog`, `loadDogs`, `onChanged`, `updateDog`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `interactiveDismissDisabled`, `loading`, `saving`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0029

**`DogPhotoView`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerHomeScreen.swift`, `ios/SmarterDog/MessagesView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0030

**`DogProfileView`** · `ios/SmarterDog/DogProfileView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/DogsView.swift`. Module actions · `loadTransferable`, `onAppear`, `onEdit`, `saveGroomPreferences`, `savePreference`. Data · delegated or no literal data object found. State and failure indicators · `Saving`, `disabled`, `error`, `photoError`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0031

**`DogRowView`** · `ios/SmarterDog/HomeView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelAction`, `cancelClient`, `cancelTarget`, `loadHome`, `loadPickupOffsetMinutes`, `onChanged`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0032

**`DogWordmark`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SignInView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0033

**`DogsView`** · `ios/SmarterDog/DogsView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/HomeView.swift`. Module actions · `addDog`, `loadDogs`, `onChanged`, `updateDog`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `interactiveDismissDisabled`, `loading`, `saving`. Local flags · none identified locally. Test references · `src/components/views/DogsView.component.test.jsx`.

### SWIFTUI0034

**`ErrorNote`** · `ios/SmarterDog/SignInView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/CancelSheet.swift`, `ios/SmarterDog/DogsView.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/LiveBookingDebug.swift`. Module actions · `onAction`, `onAppear`, `sendCode`, `sendCodeFromPassword`, `sendCodeStage`, `showPassword`, `submitCode`, `submitLabel`, `submitPassword`, `submitPhone`, `submitSendCode`, `submitStaff`. Data · delegated or no literal data object found. State and failure indicators · `SignInFailure`, `autocorrectionDisabled`, `disabled`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0035

**`FlyerStripe`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/SignInView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0036

**`GroomCard`** · `ios/SmarterDog/HomeView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelAction`, `cancelClient`, `cancelTarget`, `loadHome`, `loadPickupOffsetMinutes`, `onChanged`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0037

**`HandwrittenLine`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0038

**`HatchedFill`** · `ios/SmarterDog/StaffDiaryView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addLine`, `onAppear`, `onEnded`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openRow`, `showNextDay`, `showNextWeek`, `showPreviousDay`, `showPreviousWeek`, `showToday`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0039

**`HeroTitle`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/DogsView.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0040

**`HighlightedWord`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0041

**`Highlighter`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/SignInView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0042

**`IconCircle`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/RootView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0043

**`LastMinuteRow`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0044

**`LiveBookingDebugView`** · `ios/SmarterDog/LiveBookingDebug.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `cancelClient`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0045

**`LiveStaffTodayDebugView`** · `ios/SmarterDog/LiveBookingDebug.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `cancelClient`. Data · delegated or no literal data object found. State and failure indicators · `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0046

**`MascotBadge`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/CustomerHomeScreen.swift`, `ios/SmarterDog/MessagesView.swift`, `ios/SmarterDog/SignInView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0047

**`MascotCircle`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/HomeView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0048

**`MasterDetailPair`** · `ios/SmarterDog/AdaptiveScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `onScrollGeometryChange`, `onScrollPhaseChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0049

**`MessageScreen`** · `ios/SmarterDog/RootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onAppear`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `accountError`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0050

**`MessagesView`** · `ios/SmarterDog/MessagesView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`. Module actions · `loadThread`, `onEnded`, `onOpenVisit`, `sendFailed`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`, `sendFailed`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0051

**`NeedsConfigurationView`** · `ios/SmarterDog/RootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onAppear`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `accountError`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0052

**`NoteRow`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0053

**`PageTitle`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerHomeScreen.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/DogProfileView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0054

**`PaperScreen`** · `ios/SmarterDog/SignInView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/RootView.swift`, `ios/SmarterDog/StaffRootView.swift`. Module actions · `onAction`, `onAppear`, `sendCode`, `sendCodeFromPassword`, `sendCodeStage`, `showPassword`, `submitCode`, `submitLabel`, `submitPassword`, `submitPhone`, `submitSendCode`, `submitStaff`. Data · delegated or no literal data object found. State and failure indicators · `SignInFailure`, `autocorrectionDisabled`, `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0055

**`PendingApprovalView`** · `ios/SmarterDog/RootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onAppear`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `accountError`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0056

**`PrimaryButton`** · `ios/SmarterDog/SignInView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/CancelSheet.swift`, `ios/SmarterDog/DogsView.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/RootView.swift`. Module actions · `onAction`, `onAppear`, `sendCode`, `sendCodeFromPassword`, `sendCodeStage`, `showPassword`, `submitCode`, `submitLabel`, `submitPassword`, `submitPhone`, `submitSendCode`, `submitStaff`. Data · delegated or no literal data object found. State and failure indicators · `SignInFailure`, `autocorrectionDisabled`, `disabled`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0057

**`ReadingScroll`** · `ios/SmarterDog/AdaptiveScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/CancelSheet.swift`, `ios/SmarterDog/CustomerHomeScreen.swift`. Module actions · `onScrollGeometryChange`, `onScrollPhaseChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0058

**`RootView`** · `ios/SmarterDog/RootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `onAppear`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `accountError`, `pending`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0059

**`SampleCancellationView`** · `ios/SmarterDog/SmarterDogApp.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelClient`, `cancelReason`, `loadBookings`, `loadCalendar`, `loadDay`, `loadDogs`, `loadHome`, `loadLastMinuteSlots`, `loadRules`, `loadWeek`, `onDone`, `openRows`, `updateBooking`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0060

**`ScreenPairReader`** · `ios/SmarterDog/AdaptiveScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `onScrollGeometryChange`, `onScrollPhaseChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0061

**`SectionLabel`** · `ios/SmarterDog/HomeView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/CancelSheet.swift`, `ios/SmarterDog/DogsView.swift`, `ios/SmarterDog/StaffCollectionNoticeSheet.swift`, `ios/SmarterDog/StaffDiarySummaryPane.swift`. Module actions · `cancelAction`, `cancelClient`, `cancelTarget`, `loadHome`, `loadPickupOffsetMinutes`, `onChanged`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0062

**`SecurityCheckView`** · `ios/SmarterDog/SecurityCheckView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/SignInView.swift`. Module actions · `loadHTMLString`, `onEvent`, `onExpired`, `onFailed`, `onToken`, `removeScriptMessageHandler`, `updateUIView`. Data · delegated or no literal data object found. State and failure indicators · `error`, `onFailed`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0063

**`SelectionTick`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0064

**`ServiceChoiceRow`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0065

**`ServiceTile`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0066

**`SignInView`** · `ios/SmarterDog/SignInView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/RootView.swift`. Module actions · `onAction`, `onAppear`, `sendCode`, `sendCodeFromPassword`, `sendCodeStage`, `showPassword`, `submitCode`, `submitLabel`, `submitPassword`, `submitPhone`, `submitSendCode`, `submitStaff`. Data · delegated or no literal data object found. State and failure indicators · `SignInFailure`, `autocorrectionDisabled`, `disabled`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0067

**`SizeChip`** · `ios/SmarterDog/HomeView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`. Module actions · `cancelAction`, `cancelClient`, `cancelTarget`, `loadHome`, `loadPickupOffsetMinutes`, `onChanged`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0068

**`SmarterDogApp`** · `ios/SmarterDog/SmarterDogApp.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `cancelClient`, `cancelReason`, `loadBookings`, `loadCalendar`, `loadDay`, `loadDogs`, `loadHome`, `loadLastMinuteSlots`, `loadRules`, `loadWeek`, `onDone`, `openRows`, `updateBooking`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0069

**`StaffBannerView`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0070

**`StaffBrandBar`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SignInView.swift`, `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0071

**`StaffCalendarSheet`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0072

**`StaffCheckoutAmountEditor`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0073

**`StaffCollectedDetail`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0074

**`StaffCollectedRowView`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0075

**`StaffCollectionNoticeSheet`** · `ios/SmarterDog/StaffCollectionNoticeSheet.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `loadContacts`, `onAction`, `sendFeedback`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `isError`, `loading`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0076

**`StaffDayRowView`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0077

**`StaffDaySummaryPane`** · `ios/SmarterDog/StaffDaySummaryPane.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `onAction`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0078

**`StaffDiaryCard`** · `ios/SmarterDog/StaffDiaryView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addLine`, `onAppear`, `onEnded`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openRow`, `showNextDay`, `showNextWeek`, `showPreviousDay`, `showPreviousWeek`, `showToday`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0079

**`StaffDiarySummaryPane`** · `ios/SmarterDog/StaffDiarySummaryPane.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/StaffDiaryView.swift`. Module actions · `onAction`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0080

**`StaffDiaryView`** · `ios/SmarterDog/StaffDiaryView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffRootView.swift`. Module actions · `addLine`, `onAppear`, `onEnded`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openRow`, `showNextDay`, `showNextWeek`, `showPreviousDay`, `showPreviousWeek`, `showToday`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `error`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0081

**`StaffDismissAttempt`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0082

**`StaffListDivider`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0083

**`StaffListSection`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0084

**`StaffMoreView`** · `ios/SmarterDog/StaffRootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `openSettingsURLString`, `openURL`, `requestPermissionAndRegister`. Data · delegated or no literal data object found. State and failure indicators · `error`, `registrationError`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0085

**`StaffRootView`** · `ios/SmarterDog/StaffRootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/RootView.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `openSettingsURLString`, `openURL`, `requestPermissionAndRegister`. Data · delegated or no literal data object found. State and failure indicators · `error`, `registrationError`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0086

**`StaffRowCircle`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0087

**`StaffRowDetail`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0088

**`StaffSheetCloseButton`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0089

**`StaffStatusPill`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0090

**`StaffSummaryCard`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0091

**`StaffTerminalPanel`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0092

**`StaffTodayRowView`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0093

**`StaffTodayView`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/LiveBookingDebug.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffRootView.swift`. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.

### SWIFTUI0094

**`StaffWebsiteLink`** · `ios/SmarterDog/StaffTodayView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `cancelTerminal`, `confirmTerminalChecked`, `handleCheckoutTap`, `onAttempt`, `onCheckAgain`, `onConfirmNotPaid`, `onGeometryChange`, `onPayAnotherWay`, `onPick`, `onRetry`, `onToday`, `onUndo`, `openCheckout`, `openRow`, `requestClose`, `sendToTerminal`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `Saving`, `disabled`, `error`, `interactiveDismissDisabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0095

**`StatusPill`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerHomeScreen.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0096

**`StatusScreen`** · `ios/SmarterDog/RootView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `onAppear`. Data · delegated or no literal data object found. State and failure indicators · `Pending`, `accountError`, `pending`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0097

**`StepDots`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0098

**`StepTitle`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0099

**`SummaryRow`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0100

**`SwashUnderline`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0101

**`TapedPolaroid`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/DogProfileView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0102

**`TextLink`** · `ios/SmarterDog/SignInView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/CancelSheet.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/RootView.swift`. Module actions · `onAction`, `onAppear`, `sendCode`, `sendCodeFromPassword`, `sendCodeStage`, `showPassword`, `submitCode`, `submitLabel`, `submitPassword`, `submitPhone`, `submitSendCode`, `submitStaff`. Data · delegated or no literal data object found. State and failure indicators · `SignInFailure`, `autocorrectionDisabled`, `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0103

**`TimeCapsule`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0104

**`TimeChoiceRow`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `confirmButtonTitle`, `confirmOutcome`, `confirmState`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `loadTimes`, `selectLastMinute`, `showDatePage`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `disabled`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0105

**`TurnstileWebView`** · `ios/SmarterDog/SecurityCheckView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `loadHTMLString`, `onEvent`, `onExpired`, `onFailed`, `onToken`, `removeScriptMessageHandler`, `updateUIView`. Data · delegated or no literal data object found. State and failure indicators · `error`, `onFailed`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0106

**`UpcomingGroomsSection`** · `ios/SmarterDog/HomeView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/LiveBookingDebug.swift`. Module actions · `cancelAction`, `cancelClient`, `cancelTarget`, `loadHome`, `loadPickupOffsetMinutes`, `onChanged`. Data · delegated or no literal data object found. State and failure indicators · `Loading`, `loading`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0107

**`UpperPaneReader`** · `ios/SmarterDog/AdaptiveScreen.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `onScrollGeometryChange`, `onScrollPhaseChange`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0108

**`V2Field`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0109

**`V2IconButton`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/DepositPaymentView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0110

**`V2Label`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/CustomerHomeScreen.swift`, `ios/SmarterDog/DogProfileView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0111

**`V2PrimaryButton`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/CustomerHomeScreen.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/DepositPaymentView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0112

**`V2SizeChip`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/DogProfileView.swift`, `ios/SmarterDog/DogsView.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0113

**`V2TextLink`** · `ios/SmarterDog/CustomerV2.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CalendarEventSheet.swift`. Module actions · `addCurve`, `showMeta`. Data · delegated or no literal data object found. State and failure indicators · `disabled`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFTUI0114

**`WordmarkAccent`** · `ios/SmarterDog/Decorations.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SignInView.swift`. Module actions · `markHeight`. Data · delegated or no literal data object found. State and failure indicators · none named locally. Local flags · none identified locally. Test references · `src/security/iosColourType.test.ts`.
