import XCTest
@testable import AuthCore

@MainActor
final class StaffPushTests: XCTestCase {
    private let bundleId = "uk.co.smarterdog.app"
    private let validToken = String(repeating: "ab", count: 32)

    func testHexTokenFormatsLowercaseBytes() async {
        let data = Data([0x0A, 0xFF, 0x00, 0x19])
        XCTAssertEqual(StaffPush.hexToken(from: data), "0aff0019")
    }

    func testRoutesAllSixStaffEventsAndIgnoresUntrustedPayloads() async {
        XCTAssertEqual(
            StaffPush.route(from: [
                "kind": "staff_alert",
                "event_type": "new_booking",
                "destination": "today",
                "booking_date": "2026-12-01",
            ]),
            .today(date: "2026-12-01")
        )
        XCTAssertEqual(
            StaffPush.route(from: [
                "kind": "staff_alert",
                "event_type": "cancellation",
                "destination": "today",
                "booking_date": "not-a-date",
            ]),
            .today(date: nil)
        )
        XCTAssertEqual(
            StaffPush.route(from: [
                "kind": "staff_alert",
                "event_type": "reschedule",
                "destination": "today",
            ]),
            .today(date: nil)
        )
        XCTAssertEqual(
            StaffPush.route(from: [
                "kind": "staff_alert",
                "event_type": "message",
                "destination": "inbox",
            ]),
            .webLink(StaffLinks.inbox)
        )
        XCTAssertEqual(
            StaffPush.route(from: [
                "kind": "staff_alert",
                "event_type": "new_client",
                "destination": "customers",
            ]),
            .webLink(StaffLinks.customers)
        )
        XCTAssertEqual(
            StaffPush.route(from: [
                "kind": "staff_alert",
                "event_type": "waitlist",
                "destination": "calendar",
            ]),
            .webLink(StaffLinks.calendar)
        )

        XCTAssertNil(StaffPush.route(from: ["destination": "inbox"]))
        XCTAssertNil(StaffPush.route(from: ["kind": "booking_reminder", "destination": "today"]))
        XCTAssertNil(StaffPush.route(from: ["kind": "staff_alert", "destination": "https://evil.example"]))
    }

    func testCoordinatorDefersRegistrationUntilStaffSessionActivatesAndDisablesOnSignOut() async {
        let client = FakePushClient()
        let coordinator = StaffPushCoordinator(client: client)

        // Token arrives before staff session is confirmed -> cached, not sent yet.
        await coordinator.didReceiveDeviceToken(validToken.uppercased(), bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(client.sentPayloads.count, 0)

        // Staff session activates -> registers cached token as lowercase hex.
        await coordinator.activateStaffSession(bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(client.sentPayloads.count, 1)
        XCTAssertEqual(client.sentPayloads[0], StaffPushRegistrationPayload(
            apns_token: validToken,
            environment: .sandbox,
            bundle_id: bundleId,
            notifications_enabled: true
        ))
        XCTAssertEqual(coordinator.lastRegisteredToken, validToken)

        // Sign out -> sends notifications_enabled: false before clearing session state.
        await coordinator.disableOnSignOut(bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(client.sentPayloads.count, 2)
        XCTAssertEqual(client.sentPayloads[1].notifications_enabled, false)
        XCTAssertNil(coordinator.lastRegisteredToken)
    }

    func testValidISODateAcceptsRealDatesOnly() async {
        for good in ["2026-12-01", "2026-01-31", "2028-02-29", "2000-02-29", "2026-04-30", "2026-12-31"] {
            XCTAssertEqual(StaffPush.validISODate(good), good, good)
        }
        for bad in [
            "2026-02-31", "2026-02-29", "1900-02-29", "2026-04-31", "2026-06-31",
            "2026-13-01", "2026-00-10", "2026-12-00", "0000-01-01",
            "2026-1-01", "26-12-01", "2026/12/01", "2026-12-0a", "２０２６-12-01", "",
        ] {
            XCTAssertNil(StaffPush.validISODate(bad), bad)
        }
        XCTAssertNil(StaffPush.validISODate(nil))

        // An impossible date in a tap still opens Today, just on today's date.
        XCTAssertEqual(
            StaffPush.route(from: ["kind": "staff_alert", "destination": "today", "booking_date": "2026-02-31"]),
            .today(date: nil)
        )
    }

    func testSessionActionMapsEveryPhase() async {
        let card = AccountCard(name: "Sam Taylor", roleLabel: "Staff")
        XCTAssertEqual(StaffPush.sessionAction(for: .restoring), .none)
        XCTAssertEqual(StaffPush.sessionAction(for: .resolving), .none)
        XCTAssertEqual(StaffPush.sessionAction(for: .needsConfiguration), .none)
        XCTAssertEqual(StaffPush.sessionAction(for: .staff(card)), .none)
        XCTAssertEqual(StaffPush.sessionAction(for: .signedOut), .discardPending)
        XCTAssertEqual(StaffPush.sessionAction(for: .customer(card)), .discardPendingAndRevoke)
        XCTAssertEqual(
            StaffPush.sessionAction(for: .pending(PendingAccount(name: "Sam", showsName: true, hold: .waiting))),
            .discardPendingAndRevoke
        )
        XCTAssertEqual(StaffPush.sessionAction(for: .staffDenied(email: "a@example.com")), .discardPendingAndRevoke)
        XCTAssertEqual(StaffPush.sessionAction(for: .accountMissing), .discardPendingAndRevoke)
        XCTAssertEqual(StaffPush.sessionAction(for: .accountError("x")), .discardPendingAndRevoke)
    }

    func testSuccessfulRegistrationIsRememberedAndSignOutForgetsIt() async {
        let client = FakePushClient()
        let store = InMemoryStaffPushTokenStore()
        let coordinator = StaffPushCoordinator(client: client, store: store)

        await coordinator.activateStaffSession(bundleId: bundleId, environment: .sandbox)
        await coordinator.didReceiveDeviceToken(validToken, bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(store.lastStaffToken, validToken)

        await coordinator.disableOnSignOut(bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(client.sentPayloads.last?.notifications_enabled, false)
        XCTAssertNil(store.lastStaffToken)
    }

    func testSignOutDisablesATokenRememberedFromAnEarlierLaunch() async {
        // This launch never received a token (e.g. permission turned off in Settings).
        let client = FakePushClient()
        let store = InMemoryStaffPushTokenStore(lastStaffToken: validToken)
        let coordinator = StaffPushCoordinator(client: client, store: store)

        await coordinator.activateStaffSession(bundleId: bundleId, environment: .production)
        XCTAssertTrue(client.sentPayloads.isEmpty)

        await coordinator.disableOnSignOut(bundleId: bundleId, environment: .production)
        XCTAssertEqual(client.sentPayloads, [StaffPushRegistrationPayload(
            apns_token: validToken,
            environment: .production,
            bundle_id: bundleId,
            notifications_enabled: false
        )])
        XCTAssertNil(store.lastStaffToken)
    }

    func testSignOutStillDisablesWhenThisLaunchsRegistrationFailed() async {
        let client = FakePushClient()
        client.failNext = true
        let store = InMemoryStaffPushTokenStore(lastStaffToken: validToken)
        let coordinator = StaffPushCoordinator(client: client, store: store)

        await coordinator.activateStaffSession(bundleId: bundleId, environment: .sandbox)
        await coordinator.didReceiveDeviceToken(validToken, bundleId: bundleId, environment: .sandbox)
        XCTAssertNil(coordinator.lastRegisteredToken)
        XCTAssertNotNil(coordinator.registrationError)

        await coordinator.disableOnSignOut(bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(client.sentPayloads.last?.notifications_enabled, false)
        XCTAssertNil(store.lastStaffToken)
    }

    func testFailedSignOutIsRetriedByTheNextNonStaffSignIn() async {
        let client = FakePushClient()
        let store = InMemoryStaffPushTokenStore()
        let coordinator = StaffPushCoordinator(client: client, store: store)
        await coordinator.activateStaffSession(bundleId: bundleId, environment: .sandbox)
        await coordinator.didReceiveDeviceToken(validToken, bundleId: bundleId, environment: .sandbox)

        client.failNext = true
        await coordinator.disableOnSignOut(bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(store.lastStaffToken, validToken, "a failed switch-off keeps the token for a retry")

        // Signed out: no session to retry with, so nothing is sent.
        let sentBeforeSignedOut = client.sentPayloads.count
        await coordinator.settle(on: .signedOut, bundleId: bundleId, environment: .sandbox)
        XCTAssertEqual(client.sentPayloads.count, sentBeforeSignedOut)

        // A customer signs in on the same phone: the staff token is switched off.
        await coordinator.settle(
            on: .customer(AccountCard(name: "Sam Taylor", roleLabel: "Customer")),
            bundleId: bundleId,
            environment: .sandbox
        )
        XCTAssertEqual(client.sentPayloads.last?.apns_token, validToken)
        XCTAssertEqual(client.sentPayloads.last?.notifications_enabled, false)
        XCTAssertNil(store.lastStaffToken)
    }

    func testStaffPhaseAndLoadingPhasesChangeNothing() async {
        let client = FakePushClient()
        let store = InMemoryStaffPushTokenStore(lastStaffToken: validToken)
        let coordinator = StaffPushCoordinator(client: client, store: store)
        coordinator.handleNotificationTap(userInfo: ["kind": "staff_alert", "destination": "today"])

        for phase: SessionPhase in [.restoring, .resolving, .staff(AccountCard(name: "Sam", roleLabel: "Staff"))] {
            await coordinator.settle(on: phase, bundleId: bundleId, environment: .sandbox)
        }
        XCTAssertTrue(client.sentPayloads.isEmpty)
        XCTAssertEqual(store.lastStaffToken, validToken)
        XCTAssertEqual(coordinator.consumePendingDestination(), .today(date: nil))
    }

    func testPendingTapIsDroppedOffTheStaffSideAndLateTapsIgnored() async {
        let coordinator = StaffPushCoordinator(client: FakePushClient())
        let tap = ["kind": "staff_alert", "destination": "today", "booking_date": "2026-12-02"]

        // Tapped while the app was still restoring, then it settles signed out.
        coordinator.handleNotificationTap(userInfo: tap)
        await coordinator.settle(on: .signedOut, bundleId: bundleId, environment: .sandbox)
        XCTAssertNil(coordinator.pendingDestination)

        // A tap arriving while already off the staff side is ignored.
        coordinator.handleNotificationTap(userInfo: tap)
        XCTAssertNil(coordinator.pendingDestination)

        // Once a staff session starts, taps are honoured again.
        await coordinator.activateStaffSession(bundleId: bundleId, environment: .sandbox)
        coordinator.handleNotificationTap(userInfo: tap)
        XCTAssertEqual(coordinator.consumePendingDestination(), .today(date: "2026-12-02"))
    }

    func testCoordinatorStoresAndConsumesNotificationTapDestinationOnce() async {
        let client = FakePushClient()
        let coordinator = StaffPushCoordinator(client: client)

        coordinator.handleNotificationTap(userInfo: [
            "kind": "staff_alert",
            "event_type": "reschedule",
            "destination": "today",
            "booking_date": "2026-12-02",
        ])
        XCTAssertEqual(coordinator.consumePendingDestination(), .today(date: "2026-12-02"))
        XCTAssertNil(coordinator.consumePendingDestination())
    }
}

private final class FakePushClient: StaffPushRegistrationClient, @unchecked Sendable {
    private let lock = NSLock()
    private(set) var sentPayloads: [StaffPushRegistrationPayload] = []
    /// When true, the next call is recorded and then throws, like a network failure.
    var failNext = false

    struct Failure: Error {}

    func registerDevice(_ payload: StaffPushRegistrationPayload) async throws {
        let shouldFail = lock.withLock {
            sentPayloads.append(payload)
            defer { failNext = false }
            return failNext
        }
        if shouldFail { throw Failure() }
    }
}
