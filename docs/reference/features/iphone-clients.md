# Native clients, models and services

[System map](../README.md) · [Actions and rules](../business-rules.md)

Use the surface guide for ordered behaviour. These are bindings and static references, including previews, declarations and lazy imports. Actions, data and error markers belong to the source module and can be shared by several views. A reference does not guarantee a render. Where mounting is unclear the status is **Unknown** pending navigation under the relevant role and switches.

### SWIFT0001

**`AppBookingSwitch`** · `ios/SmarterDog/AppBookingSwitch.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`. Module actions · `appBookingEnabled`, `refresh`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/AppBookingSwitchTests.swift`.

### SWIFT0002

**`AppBookingSwitchClient`** · `ios/SmarterDog/AppBookingSwitch.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SupabaseBookingClient.swift`. Module actions · `appBookingEnabled`, `refresh`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/AppBookingSwitchTests.swift`.

### SWIFT0003

**`AppPushDelegate`** · `ios/SmarterDog/AppPushDelegate.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/RootView.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffRootView.swift`. Module actions · `application`, `currentAuthorizationStatus`, `customerPermission`, `disableCustomerPush`, `endCustomerPushSession`, `handleReminderConfirm`, `mapAuthorization`, `postCouldNotConfirm`, `refreshCustomerPush`, `registerReminderCategory`, `registerWithApple`, `requestAlertAuthorization`, `requestCustomerPermission`, `requestPermissionAndRegister`, `stringValues`, `syncAuthorizationAndRegisterIfAllowed`. Data · delegated or no literal data object found. State and failure indicators · `error`, `guard`, `nil`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0004

**`AuthModels`** · `ios/SmarterDog/AuthModels.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `hasRealName`, `joined`, `request`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0005

**`AuthService`** · `ios/SmarterDog/AuthService.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/RootView.swift`, `ios/SmarterDog/SignInView.swift`. Module actions · `beginResolve`, `checkPhone`, `giveUpRestoring`, `handle`, `listen`, `message`, `refreshAccount`, `requireClient`, `resolve`, `sendCode`, `signInStaff`, `signInWithPassword`, `signOut`, `verifyCode`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `error`, `failure`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/AuthFlowTests.swift`.

### SWIFT0006

**`BookingAvailability`** · `ios/SmarterDog/BookingAvailability.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `blockedSeats`, `bookings`, `chunks`, `dateOnly`, `flaggedSlots`, `grid`, `isOpen`, `isOpenByDefault`, `isRealTime`, `isoWeekday`, `lastMinute`, `options`, `page`, `pageCount`, `parse`, `readRange`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0007

**`BookingCancel`** · `ios/SmarterDog/BookingCancel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CancelFlowModel.swift`, `ios/SmarterDog/HomeModels.swift`, `ios/SmarterDog/SampleCancellationClient.swift`. Module actions · `canCancel`, `earliestStart`, `fitting`, `isTimestamp`, `isUUID`, `isValid`, `outcome`, `refusal`, `sendResult`, `text`, `visit`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingCancelTests.swift`, `src/security/iosBookingCancel.test.ts`.

### SWIFT0008

**`BookingConfirm`** · `ios/SmarterDog/BookingConfirm.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookingFlowModel.swift`, `ios/SmarterDog/BookingFlowView.swift`. Module actions · `endpoint`, `from`, `isStaging`, `neverLeftThePhone`, `recover`, `refusal`, `sendResult`. Data · delegated or no literal data object found. State and failure indicators · `error`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingWireTests.swift`, `src/security/iosDeposit.test.ts`.

### SWIFT0009

**`BookingFlowModel`** · `ios/SmarterDog/BookingFlowModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookingFlowView.swift`. Module actions · `advanceToSummary`, `arrived`, `back`, `bookedSummary`, `checkOutcome`, `confirm`, `createBooking`, `dogsChanged`, `findBookings`, `isSelectable`, `loadBookings`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `failure`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingFlowModelGroupTests.swift`, `ios/AuthCoreTests/BookingFlowModelTests.swift`.

### SWIFT0010

**`BookingFlowView`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `choiceHighlight`, `dot`, `loadCalendar`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `makeBody`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0011

**`BookingModels`** · `ios/SmarterDog/BookingModels.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `customerMessage`, `dates`, `displayName`, `fromDatabase`, `isISODate`, `isOffered`, `make`, `parse`, `reason`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `src/engine/capacityParityFixtures.ios.test.ts`, `src/security/iosBookingDenials.test.ts`.

### SWIFT0012

**`BookingReminder`** · `ios/SmarterDog/BookingReminder.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/AppPushDelegate.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`. Module actions · `bookingId`, `category`, `customerMessage`, `isHex`, `isQuietFailure`, `uuid`. Data · `confirm_customer_booking`. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingReminderTests.swift`.

### SWIFT0013

**`BookingServices`** · `ios/SmarterDog/BookingServices.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `formatPounds`, `offered`, `priceLabel`, `priceLine`, `pricePence`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `src/security/iosBookingServices.test.ts`.

### SWIFT0014

**`BookingTimes`** · `ios/SmarterDog/BookingTimes.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `arrangements`, `groups`, `hour`, `label`, `offered`. Data · delegated or no literal data object found. State and failure indicators · `guard`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0015

**`BookingWizard`** · `ios/SmarterDog/BookingWizard.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `back`, `choose`, `clearDate`, `clearTime`, `go`, `isComplete`, `make`, `names`, `next`, `nonEmpty`, `remove`, `request`, `setAddOn`, `toggle`, `toggled`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `src/CustomerApp.loading.component.test.jsx`, `src/components/customer/booking/BookingWizard.bookedMoment.component.test.tsx`, `src/components/customer/booking/BookingWizard.changeDeadline.component.test.tsx`, `src/components/customer/booking/BookingWizard.denialReasonCode.component.test.tsx`, `src/components/customer/booking/BookingWizard.depositTruthfulness.component.test.tsx`.

### SWIFT0016

**`CancelFlowModel`** · `ios/SmarterDog/CancelFlowModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CancelSheet.swift`. Module actions · `cancelBooking`, `checkAgain`, `finish`, `reloadBooking`, `send`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/CancelFlowModelTests.swift`, `ios/AuthCoreTests/SampleCancellationTests.swift`.

### SWIFT0017

**`CapacityEngine`** · `ios/SmarterDog/CapacityEngine.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/BookingAvailability.swift`, `ios/SmarterDog/BookingTimes.swift`, `ios/SmarterDog/StaffDiary.swift`. Module actions · `add`, `bookableSeatCount`, `canBookSlot`, `capacities`, `groupedAllocations`, `hasLargeDog`, `holdsTogether`, `index`, `isDouble`, `isEarlyCloseActive`, `isTaken`, `maxSeats`, `no`, `offeredSlots`, `priority`, `record`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingWizardGroupTests.swift`, `ios/AuthCoreTests/BookingWizardTests.swift`, `ios/AuthCoreTests/CapacityParityTests.swift`, `src/engine/capacityParityFixtures.ios.test.ts`.

### SWIFT0018

**`CardTokenProvider`** · `ios/SmarterDog/DepositPayment.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/DepositCardForm.swift`, `ios/SmarterDog/DepositPaymentView.swift`. Module actions · `charge`, `collectToken`, `isOffered`, `outcome`, `pay`. Data · delegated or no literal data object found · protocol for obtaining a payment token. Only a sandbox implementation was located. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/DepositPaymentTests.swift`.

### SWIFT0019

**`CustomerPush`** · `ios/SmarterDog/CustomerPush.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `didReceiveDeviceToken`, `isHexDigit`, `permissionBecame`, `refresh`, `remember`, `run`, `setSessionActive`, `setWanted`, `signOut`, `stepAfterPermission`, `tokenArrived`, `turnOff`, `turnOn`, `upload`, `uploadFinished`, `uploadIfNeeded`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `nil`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0020

**`CustomerPushCoordinator`** · `ios/SmarterDog/CustomerPush.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/AppPushDelegate.swift`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookedView.swift`, `ios/SmarterDog/CustomerShell.swift`. Module actions · `didReceiveDeviceToken`, `isHexDigit`, `permissionBecame`, `refresh`, `remember`, `run`, `setSessionActive`, `setWanted`, `signOut`, `stepAfterPermission`, `tokenArrived`, `turnOff`, `turnOn`, `upload`, `uploadFinished`, `uploadIfNeeded`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/CustomerPushTests.swift`.

### SWIFT0021

**`DepositChargeClient`** · `ios/SmarterDog/DepositPayment.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SupabaseDepositClient.swift`. Module actions · `charge`, `collectToken`, `isOffered`, `outcome`, `pay`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/DepositPaymentTests.swift`.

### SWIFT0022

**`DogPhotoClient`** · `ios/SmarterDog/DogPhotoClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerV2.swift`, `ios/SmarterDog/DogProfileView.swift`, `ios/SmarterDog/DogsView.swift`. Module actions · `image`, `jpeg`, `replace`. Data · `set_customer_dog_photo`. State and failure indicators · `catch`, `failure`, `guard`, `nil`. Local flags · none identified locally. Test references · `src/security/iosApiContract.test.ts`, `src/security/iosProjectIsolation.test.ts`.

### SWIFT0023

**`DogsModels`** · `ios/SmarterDog/DogsModels.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `addDog`, `birthdayToSend`, `clipped`, `counter`, `date`, `isMonthOnly`, `isoDate`, `items`, `loadDogs`, `nonEmpty`, `ownHumanId`, `problem`, `saveGroomPreferences`, `script`, `sectionTitle`, `updateDog`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0024

**`HomeModels`** · `ios/SmarterDog/HomeModels.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `assetName`, `cancelTarget`, `dateText`, `dayMonth`, `dogSize`, `dogs`, `effectiveStatus`, `guidePrice`, `interval`, `isoDate`, `loadHome`, `loadPickupOffsetMinutes`, `londonDate`, `nonEmpty`, `pastVisits`, `readyClock`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0025

**`LiveBookingDebug`** · `ios/SmarterDog/LiveBookingDebug.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `signIn`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `failure`, `guard`, `nil`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0026

**`MessengerClient`** · `ios/SmarterDog/MessengerClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `changes`, `loadThread`, `parse`, `send`. Data · `app_conversations`, `app_messages`, `mark_app_messages_read`, `send_app_message`. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `src/security/iosApiContract.test.ts`.

### SWIFT0027

**`PreviewBookingClient`** · `ios/SmarterDog/BookingFlowView.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `choiceHighlight`, `dot`, `loadCalendar`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `makeBody`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0028

**`RescheduleFlow`** · `ios/SmarterDog/RescheduleFlow.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/BookingFlowModel.swift`. Module actions · `call`, `rescheduleTarget`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `error`, `failure`, `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/RescheduleFlowTests.swift`.

### SWIFT0029

**`SalonBookingDataClient`** · `ios/SmarterDog/BookingFlowModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`. Module actions · `advanceToSummary`, `arrived`, `back`, `bookedSummary`, `checkOutcome`, `confirm`, `createBooking`, `dogsChanged`, `findBookings`, `isSelectable`, `loadBookings`, `loadCalendar`, `loadDateStep`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `failure`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/BookingFlowModelGroupTests.swift`, `ios/AuthCoreTests/BookingFlowModelTests.swift`.

### SWIFT0030

**`SalonCancelClient`** · `ios/SmarterDog/CancelFlowModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CancelSheet.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/LiveBookingDebug.swift`, `ios/SmarterDog/SampleCancellationClient.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`. Module actions · `cancelBooking`, `checkAgain`, `finish`, `reloadBooking`, `send`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/CancelFlowModelTests.swift`.

### SWIFT0031

**`SalonClient`** · `ios/SmarterDog/SalonClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/DogPhotoClient.swift`, `ios/SmarterDog/LiveBookingDebug.swift`, `ios/SmarterDog/MessengerClient.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `src/security/iosProjectIsolation.test.ts`.

### SWIFT0032

**`SalonDogsClient`** · `ios/SmarterDog/DogsModels.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/DogProfileView.swift`, `ios/SmarterDog/DogsView.swift`, `ios/SmarterDog/SupabaseDogsClient.swift`. Module actions · `addDog`, `birthdayToSend`, `clipped`, `counter`, `date`, `isMonthOnly`, `isoDate`, `items`, `loadDogs`, `nonEmpty`, `ownHumanId`, `problem`, `saveGroomPreferences`, `script`, `sectionTitle`, `updateDog`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0033

**`SalonHomeClient`** · `ios/SmarterDog/HomeModels.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/LiveBookingDebug.swift`, `ios/SmarterDog/SampleCancellationClient.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `assetName`, `cancelTarget`, `dateText`, `dayMonth`, `dogSize`, `dogs`, `effectiveStatus`, `guidePrice`, `interval`, `isoDate`, `loadHome`, `loadPickupOffsetMinutes`, `londonDate`, `nonEmpty`, `pastVisits`, `readyClock`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0034

**`SalonMessengerClient`** · `ios/SmarterDog/MessengerClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/MessagesView.swift`. Module actions · `changes`, `loadThread`, `parse`, `send`. Data · `app_conversations`, `app_messages`, `mark_app_messages_read`, `send_app_message`. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0035

**`SalonSessionClient`** · `ios/SmarterDog/SessionClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/AuthService.swift`, `ios/SmarterDog/SupabaseSessionClient.swift`. Module actions · `classifySalonFailure`, `linkHuman`, `phoneOnFile`, `sendCode`, `signIn`, `signInFailureMessage`, `signOut`, `signupState`, `staffProfile`, `verifyCode`. Data · delegated or no literal data object found. State and failure indicators · `error`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/AuthFlowTests.swift`.

### SWIFT0036

**`SampleBookingClient`** · `ios/SmarterDog/SmarterDogApp.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`. Module actions · `ago`, `argument`, `booking`, `createBooking`, `loadBookings`, `loadCalendar`, `loadDay`, `loadDogs`, `loadHome`, `loadLastMinuteSlots`, `loadRules`, `loadWeek`, `seedBookings`, `updateBooking`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0037

**`SampleCancellationClient`** · `ios/SmarterDog/SampleCancellationClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/SmarterDogApp.swift`. Module actions · `cancelBooking`, `date`, `loadHome`, `reloadBooking`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/SampleCancellationTests.swift`.

### SWIFT0038

**`SampleGroupBookingClient`** · `ios/SmarterDog/SmarterDogApp.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/BookGroomView.swift`. Module actions · `ago`, `argument`, `booking`, `createBooking`, `loadBookings`, `loadCalendar`, `loadDay`, `loadDogs`, `loadHome`, `loadLastMinuteSlots`, `loadRules`, `loadWeek`, `seedBookings`, `updateBooking`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0039

**`SampleHomeClient`** · `ios/SmarterDog/SmarterDogApp.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `ago`, `argument`, `booking`, `createBooking`, `loadBookings`, `loadCalendar`, `loadDay`, `loadDogs`, `loadHome`, `loadLastMinuteSlots`, `loadRules`, `loadWeek`, `seedBookings`, `updateBooking`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0040

**`SampleStaffDayClient`** · `ios/SmarterDog/SmarterDogApp.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `ago`, `argument`, `booking`, `createBooking`, `loadBookings`, `loadCalendar`, `loadDay`, `loadDogs`, `loadHome`, `loadLastMinuteSlots`, `loadRules`, `loadWeek`, `seedBookings`, `updateBooking`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0041

**`SandboxCardTokenProvider`** · `ios/SmarterDog/DepositCardForm.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · no external symbol reference located. Module actions · `collectToken`, `makeDepositCardTokenProvider`. Data · delegated or no literal data object found · DEBUG only. The release path does not supply a card token. State and failure indicators · `nil`. Local flags · `SQUARE_ENVIRONMENT`. Test references · no direct test reference located.

### SWIFT0042

**`SessionClient`** · `ios/SmarterDog/SessionClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `classifySalonFailure`, `linkHuman`, `phoneOnFile`, `sendCode`, `signIn`, `signInFailureMessage`, `signOut`, `signupState`, `staffProfile`, `verifyCode`. Data · delegated or no literal data object found. State and failure indicators · `error`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0043

**`StaffDayClient`** · `ios/SmarterDog/StaffTodayModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffCollectionNotice.swift`, `ios/SmarterDog/StaffCollectionNoticeSheet.swift`, `ios/SmarterDog/StaffDiaryModel.swift`, `ios/SmarterDog/StaffTodayView.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`. Module actions · `absorb`, `adopt`, `applyPersistedRow`, `cancelTerminal`, `checkCollectionReadiness`, `checkTerminal`, `checkTerminalAgain`, `confirmTerminalChecked`, `dismissBanner`, `dismissTerminal`, `execute`, `isBusy`, `listenForRealtimeUpdates`, `load`, `loadCollectionRecipients`, `loadDay`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `error`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffCheckoutTests.swift`, `ios/AuthCoreTests/StaffDayActionsTests.swift`, `ios/AuthCoreTests/StaffDayTests.swift`, `ios/AuthCoreTests/StaffTerminalTests.swift`.

### SWIFT0044

**`StaffDayModels`** · `ios/SmarterDog/StaffDayModels.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `accessibilityLabel`, `bookings`, `callURL`, `dateText`, `detailLine`, `dogName`, `hasLiveFailedReminder`, `headerDateText`, `isOpen`, `iso`, `nonEmpty`, `noonUTC`, `pickerDate`, `reminderState`, `safetySummary`, `shift`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · `src/routing/todayLanding.test.ts`.

### SWIFT0045

**`StaffDiaryClient`** · `ios/SmarterDog/StaffDiaryModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/SmarterDogApp.swift`, `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/SupabaseStaffDiaryClient.swift`. Module actions · `apply`, `listenForRealtimeUpdates`, `load`, `loadWeek`, `merged`, `performLoad`, `prepareActions`, `refreshQuietly`, `render`, `row`, `show`, `showNextDay`, `showNextWeek`, `showPreviousDay`, `showPreviousWeek`, `showToday`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffDiaryTests.swift`.

### SWIFT0046

**`StaffDiaryModel`** · `ios/SmarterDog/StaffDiaryModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/StaffDiaryView.swift`. Module actions · `apply`, `listenForRealtimeUpdates`, `load`, `loadWeek`, `merged`, `performLoad`, `prepareActions`, `refreshQuietly`, `render`, `row`, `show`, `showNextDay`, `showNextWeek`, `showPreviousDay`, `showPreviousWeek`, `showToday`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffDiaryTests.swift`.

### SWIFT0047

**`StaffPush`** · `ios/SmarterDog/StaffPush.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/AppPushDelegate.swift`. Module actions · `activateStaffSession`, `consumePendingDestination`, `daysIn`, `didReceiveDeviceToken`, `disableOnSignOut`, `handleNotificationTap`, `hexToken`, `nonEmpty`, `register`, `registerDevice`, `resetSessionState`, `route`, `sessionAction`, `settle`, `updateAuthorizationState`, `validISODate`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffPushTests.swift`.

### SWIFT0048

**`StaffPushCoordinator`** · `ios/SmarterDog/StaffPush.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/AppPushDelegate.swift`. Module actions · `activateStaffSession`, `consumePendingDestination`, `daysIn`, `didReceiveDeviceToken`, `disableOnSignOut`, `handleNotificationTap`, `hexToken`, `nonEmpty`, `register`, `registerDevice`, `resetSessionState`, `route`, `sessionAction`, `settle`, `updateAuthorizationState`, `validISODate`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffPushTests.swift`.

### SWIFT0049

**`StaffPushRegistrationClient`** · `ios/SmarterDog/StaffPush.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerPush.swift`, `ios/SmarterDog/SupabasePushClient.swift`. Module actions · `activateStaffSession`, `consumePendingDestination`, `daysIn`, `didReceiveDeviceToken`, `disableOnSignOut`, `handleNotificationTap`, `hexToken`, `nonEmpty`, `register`, `registerDevice`, `resetSessionState`, `route`, `sessionAction`, `settle`, `updateAuthorizationState`, `validISODate`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/CustomerPushTests.swift`, `ios/AuthCoreTests/StaffPushTests.swift`.

### SWIFT0050

**`StaffTerminal`** · `ios/SmarterDog/StaffTerminal.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/StaffTodayModel.swift`, `ios/SmarterDog/StaffTodayView.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`. Module actions · `apply`, `applyCancel`, `canConfirmChecked`, `cancel`, `check`, `confirmChecked`, `find`, `followUp`, `isEnabled`, `isPastHold`, `lookup`, `openPayments`, `parseISO8601`, `pence`, `refusalText`, `reply`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffTerminalTests.swift`.

### SWIFT0051

**`StaffTerminalClient`** · `ios/SmarterDog/StaffTerminal.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffTodayModel.swift`, `ios/SmarterDog/StaffTodayView.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`. Module actions · `apply`, `applyCancel`, `canConfirmChecked`, `cancel`, `check`, `confirmChecked`, `find`, `followUp`, `isEnabled`, `isPastHold`, `lookup`, `openPayments`, `parseISO8601`, `pence`, `refusalText`, `reply`. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffTerminalTests.swift`.

### SWIFT0052

**`StaffTodayModel`** · `ios/SmarterDog/StaffTodayModel.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/StaffDiaryModel.swift`, `ios/SmarterDog/StaffTodayView.swift`. Module actions · `absorb`, `adopt`, `applyPersistedRow`, `cancelTerminal`, `checkCollectionReadiness`, `checkTerminal`, `checkTerminalAgain`, `confirmTerminalChecked`, `dismissBanner`, `dismissTerminal`, `execute`, `isBusy`, `listenForRealtimeUpdates`, `load`, `loadCollectionRecipients`, `loadDay`. Data · delegated or no literal data object found. State and failure indicators · `catch`, `error`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `ios/AuthCoreTests/StaffCheckoutTests.swift`, `ios/AuthCoreTests/StaffDayActionsTests.swift`, `ios/AuthCoreTests/StaffDayTests.swift`, `ios/AuthCoreTests/StaffTerminalTests.swift`.

### SWIFT0053

**`SupabaseBookingClient`** · `ios/SmarterDog/SupabaseBookingClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/AppPushDelegate.swift`, `ios/SmarterDog/BookGroomView.swift`, `ios/SmarterDog/BookingFlowView.swift`, `ios/SmarterDog/CustomerShell.swift`. Module actions · `appBookingEnabled`, `blockedSeats`, `cancelBooking`, `confirmBooking`, `createBooking`, `findBookings`, `loadBookings`, `loadCalendar`, `loadDogs`, `loadLastMinuteSlots`, `loadRules`, `post`, `read`, `reloadBooking`, `reschedule`. Data · `bookings`, `current_customer_booking_rules`, `customer_app_booking_enabled`, `dogs`, `get_blocked_seats`, `get_immediate_slots`, `get_occupancy_range`, `get_open_days`, `reschedule_customer_booking`. State and failure indicators · `catch`, `error`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `src/security/iosApiContract.test.ts`, `src/security/iosProjectIsolation.test.ts`.

### SWIFT0054

**`SupabaseConfig`** · `ios/SmarterDog/SupabaseConfig.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/LiveBookingDebug.swift`, `ios/SmarterDog/SalonClient.swift`, `ios/SmarterDog/SignInView.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`. Module actions · no named action matched. Data · delegated or no literal data object found. State and failure indicators · `guard`, `nil`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0055

**`SupabaseDepositClient`** · `ios/SmarterDog/SupabaseDepositClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/DepositPaymentView.swift`. Module actions · `charge`. Data · delegated or no literal data object found. State and failure indicators · `catch`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0056

**`SupabaseDogsClient`** · `ios/SmarterDog/SupabaseDogsClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/DogsView.swift`. Module actions · `addDog`, `blankToNil`, `loadDogs`, `ownHumanId`, `saveGroomPreferences`, `updateDog`. Data · `create_customer_dog`, `dogs`, `humans`, `update_customer_dog`. State and failure indicators · `nil`, `throws`. Local flags · none identified locally. Test references · `src/security/iosApiContract.test.ts`.

### SWIFT0057

**`SupabaseHomeClient`** · `ios/SmarterDog/SupabaseHomeClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/CustomerShell.swift`, `ios/SmarterDog/HomeView.swift`, `ios/SmarterDog/LiveBookingDebug.swift`. Module actions · `daysBefore`, `loadHome`, `loadPickupOffsetMinutes`. Data · `bookings`, `dogs`, `salon_config`. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0058

**`SupabaseMessengerClient`** · `ios/SmarterDog/MessengerClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/CustomerShell.swift`. Module actions · `changes`, `loadThread`, `parse`, `send`. Data · `app_conversations`, `app_messages`, `mark_app_messages_read`, `send_app_message`. State and failure indicators · `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0059

**`SupabasePushClient`** · `ios/SmarterDog/SupabasePushClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/AppPushDelegate.swift`. Module actions · `registerDevice`. Data · delegated or no literal data object found. State and failure indicators · `throws`. Local flags · none identified locally. Test references · `src/security/iosApiContract.test.ts`.

### SWIFT0060

**`SupabaseSessionClient`** · `ios/SmarterDog/SupabaseSessionClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/LiveBookingDebug.swift`. Module actions · `connected`, `linkHuman`, `make`, `phoneOnFile`, `sendCode`, `signIn`, `signOut`, `signupState`, `staffProfile`, `translated`, `verifyCode`. Data · `humans`, `link_customer_to_human`, `staff_profiles`. State and failure indicators · `catch`, `error`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `src/security/iosApiContract.test.ts`.

### SWIFT0061

**`SupabaseStaffDayClient`** · `ios/SmarterDog/SupabaseStaffDayClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`, `ios/SmarterDog/LiveBookingDebug.swift`, `ios/SmarterDog/StaffDiaryView.swift`, `ios/SmarterDog/StaffTodayView.swift`, `ios/SmarterDog/SupabaseStaffDiaryClient.swift`. Module actions · `cancel`, `confirmChecked`, `executePatch`, `find`, `isEnabled`, `loadCollectionRecipients`, `loadDay`, `observeBookings`, `openPayments`, `post`, `send`, `sendCollectionNotice`, `start`, `status`, `updateBooking`. Data · `bookings`, `day_settings`, `dogs`, `human_trusted_contacts`, `humans`, `notification_log`, `salon_config`. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · `src/security/iosApiContract.test.ts`.

### SWIFT0062

**`SupabaseStaffDiaryClient`** · `ios/SmarterDog/SupabaseStaffDiaryClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/Package.swift`. Module actions · `loadWeek`. Data · `bookings`, `day_settings`, `dogs`, `humans`, `salon_config` · extension on SupabaseStaffDayClient conforming to StaffDiaryClient through loadWeek. State and failure indicators · `throws`. Local flags · none identified locally. Test references · no direct test reference located.

### SWIFT0063

**`SupabaseTerminalClient`** · `ios/SmarterDog/SupabaseStaffDayClient.swift`

[Surface and gates](iphone.md) · Same-name reference candidates · `ios/SmarterDog/StaffRootView.swift`. Module actions · `cancel`, `confirmChecked`, `executePatch`, `find`, `isEnabled`, `loadCollectionRecipients`, `loadDay`, `observeBookings`, `openPayments`, `post`, `send`, `sendCollectionNotice`, `start`, `status`, `updateBooking`. Data · `bookings`, `day_settings`, `dogs`, `human_trusted_contacts`, `humans`, `notification_log`, `salon_config`. State and failure indicators · `catch`, `guard`, `nil`, `throws`. Local flags · none identified locally. Test references · no direct test reference located.
