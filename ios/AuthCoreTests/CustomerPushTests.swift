import XCTest
@testable import AuthCore

final class CustomerPushTests: XCTestCase {
    private let token = String(repeating: "ab", count: 32)

    func testTurningOnAsksBeforePermissionIsKnown() {
        var machine = CustomerPushMachine()
        XCTAssertEqual(machine.turnOn(), .requestPermission)
        XCTAssertTrue(machine.wantsReminders)
        XCTAssertFalse(machine.toggleIsOn)
    }

    func testADeniedPermissionLeavesTheToggleOffAndDoesNotAskAgain() {
        var machine = CustomerPushMachine()
        machine.permission = .denied
        XCTAssertEqual(machine.turnOn(), .none)
        XCTAssertFalse(machine.wantsReminders)
        XCTAssertFalse(machine.toggleIsOn)
        XCTAssertNotNil(machine.message)
    }

    func testPermissionThenTokenThenUploadTurnsTheToggleOn() {
        var machine = CustomerPushMachine()
        XCTAssertEqual(machine.turnOn(), .requestPermission)
        XCTAssertEqual(machine.permissionBecame(.authorized), .registerWithApple)
        XCTAssertEqual(machine.tokenArrived(token), .upload(enabled: true))
        machine.uploadFinished(enabled: true, succeeded: true)
        XCTAssertTrue(machine.toggleIsOn)
    }

    func testATokenBeforeTheyAskIsStoredAndUploadedAsDisabled() {
        var machine = CustomerPushMachine()
        XCTAssertEqual(machine.tokenArrived(token), .upload(enabled: false))
        XCTAssertEqual(machine.token, token)
        XCTAssertFalse(machine.toggleIsOn)
    }

    func testATokenForSomeoneElseIsStoredButNotUploaded() {
        var machine = CustomerPushMachine()
        XCTAssertEqual(machine.tokenArrived(token, sessionActive: false), .none)
        XCTAssertEqual(machine.token, token)
    }

    func testRefreshWhileSignedInUploadsAgain() {
        var machine = registered()
        XCTAssertEqual(machine.refresh(permission: .authorized), .upload(enabled: true))
        XCTAssertEqual(machine.refresh(permission: .denied), .upload(enabled: false))
    }

    func testRefreshWithoutATokenAsksAppleAndDoesNotPrompt() {
        var machine = CustomerPushMachine()
        machine.wantsReminders = true
        XCTAssertEqual(machine.refresh(permission: .authorized), .registerWithApple)
        XCTAssertEqual(machine.refresh(permission: .notDetermined), .none)
    }

    func testAShortOrNonHexTokenIsIgnored() {
        var machine = CustomerPushMachine()
        machine.wantsReminders = true
        machine.permission = .authorized
        XCTAssertEqual(machine.tokenArrived("abc"), .none)
        XCTAssertNil(machine.token)
        XCTAssertEqual(machine.tokenArrived(String(repeating: "zz", count: 32)), .none)
    }

    func testTurningOffUploadsDisabledAndClearsTheToggle() {
        var machine = registered()
        XCTAssertEqual(machine.turnOff(), .upload(enabled: false))
        machine.uploadFinished(enabled: false, succeeded: true)
        XCTAssertFalse(machine.toggleIsOn)
        XCTAssertFalse(machine.wantsReminders)
    }

    func testSignOutDisablesARegisteredToken() {
        var machine = registered()
        XCTAssertEqual(machine.signOut(), .upload(enabled: false))
        machine.uploadFinished(enabled: false, succeeded: true)
        XCTAssertFalse(machine.toggleIsOn)
    }

    func testSignOutDoesNothingWhenRemindersWereNeverRegistered() {
        var machine = CustomerPushMachine()
        machine.token = token
        XCTAssertEqual(machine.signOut(), .none)
    }

    func testAFailedEnableTurnsTheToggleOff() {
        var machine = CustomerPushMachine()
        machine.wantsReminders = true
        machine.permission = .authorized
        machine.token = token
        machine.uploadFinished(enabled: true, succeeded: false)
        XCTAssertFalse(machine.toggleIsOn)
        XCTAssertNotNil(machine.message)
    }

    func testAFailedDisableKeepsTheRegistrationSoSignOutCanRetry() {
        var machine = registered()
        machine.uploadFinished(enabled: false, succeeded: false)
        XCTAssertEqual(machine.registeredEnabled, true)
        XCTAssertEqual(machine.signOut(), .upload(enabled: false))
    }

    private func registered() -> CustomerPushMachine {
        var machine = CustomerPushMachine()
        machine.wantsReminders = true
        machine.permission = .authorized
        machine.token = token
        machine.registeredEnabled = true
        return machine
    }
}

@MainActor
final class CustomerPushCoordinatorTests: XCTestCase {
    func testWantingRemindersUploadsTheTokenOncePermissionAndAppleAgree() async {
        let client = FakePushRegistration()
        let coordinator = CustomerPushCoordinator(
            client: client,
            bundleId: "uk.co.smarterdog.app",
            environment: .sandbox,
            defaults: UserDefaults(suiteName: "customer-push-on")!
        )
        let token = String(repeating: "cd", count: 32)
        coordinator.setSessionActive(true)
        await coordinator.setWanted(true, requestPermission: { .authorized }, registerWithApple: {})
        await coordinator.didReceiveDeviceToken(token)
        XCTAssertEqual(client.uploads.map(\.token), [token])
        XCTAssertEqual(client.uploads.map(\.enabled), [true])
        XCTAssertTrue(coordinator.toggleIsOn)
    }

    func testSignOutUploadsDisabledBeforeTheSessionEnds() async {
        let client = FakePushRegistration()
        let coordinator = CustomerPushCoordinator(
            client: client,
            bundleId: "uk.co.smarterdog.app",
            environment: .production,
            defaults: UserDefaults(suiteName: "customer-push-out")!
        )
        let token = String(repeating: "ef", count: 32)
        coordinator.setSessionActive(true)
        await coordinator.setWanted(true, requestPermission: { .authorized }, registerWithApple: {})
        await coordinator.didReceiveDeviceToken(token)
        await coordinator.signOut()
        XCTAssertEqual(client.uploads.map(\.enabled), [true, false])
        XCTAssertFalse(coordinator.toggleIsOn)
    }
}

private final class FakePushRegistration: StaffPushRegistrationClient, @unchecked Sendable {
    var uploads: [(token: String, enabled: Bool)] = []

    func registerDevice(_ payload: StaffPushRegistrationPayload) async throws {
        uploads.append((payload.apns_token, payload.notifications_enabled))
    }
}
