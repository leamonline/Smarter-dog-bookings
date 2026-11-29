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
        let coordinator = StaffPushCoordinator(client: client, tokenStore: InMemoryStaffPushTokenStore())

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

    func testCoordinatorStoresAndConsumesNotificationTapDestinationOnce() async {
        let client = FakePushClient()
        let coordinator = StaffPushCoordinator(client: client, tokenStore: InMemoryStaffPushTokenStore())

        coordinator.handleNotificationTap(userInfo: [
            "kind": "staff_alert",
            "event_type": "reschedule",
            "destination": "today",
            "booking_date": "2026-12-02",
        ])
        XCTAssertEqual(coordinator.consumePendingDestination(), .today(date: "2026-12-02"))
        XCTAssertNil(coordinator.consumePendingDestination())
    }

    func testColdLaunchCoordinatorDisablesPersistedTokenOnSignOutBeforeNewApnsTokenArrives() async {
        let store = InMemoryStaffPushTokenStore()
        let firstClient = FakePushClient()
        let firstSession = StaffPushCoordinator(client: firstClient, tokenStore: store)
        await firstSession.didReceiveDeviceToken(validToken, bundleId: bundleId, environment: .production)
        await firstSession.activateStaffSession(bundleId: bundleId, environment: .production)
        XCTAssertEqual(store.loadRegisteredToken(), validToken)

        // Simulate app restart before APNs re-delivers a device token.
        let secondClient = FakePushClient()
        let relaunched = StaffPushCoordinator(client: secondClient, tokenStore: store)
        await relaunched.disableOnSignOut(bundleId: bundleId, environment: .production)

        XCTAssertEqual(secondClient.sentPayloads.count, 1)
        XCTAssertEqual(secondClient.sentPayloads[0], StaffPushRegistrationPayload(
            apns_token: validToken,
            environment: .production,
            bundle_id: bundleId,
            notifications_enabled: false
        ))
        XCTAssertNil(store.loadRegisteredToken())
    }
}

private final class FakePushClient: StaffPushRegistrationClient, @unchecked Sendable {
    private let lock = NSLock()
    private(set) var sentPayloads: [StaffPushRegistrationPayload] = []

    func registerDevice(_ payload: StaffPushRegistrationPayload) async throws {
        lock.withLock {
            sentPayloads.append(payload)
        }
    }
}
