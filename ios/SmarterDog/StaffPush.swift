import Foundation
import Observation

// Staff Phase S4: native APNs token registration, sign-out deactivation, and
// safe deep-link routing from generic staff lock-screen notifications.
// Pure Foundation + Observation so Linux CI (`AuthCoreTests`) verifies every
// decision without UIKit or UserNotifications.

enum StaffPushEnvironment: String, Equatable, Encodable, Sendable {
    case sandbox
    case production
}

enum StaffPushAuthorizationState: Equatable, Sendable {
    case notDetermined
    case authorized
    case denied
    case unavailable
}

struct StaffPushRegistrationPayload: Equatable, Encodable, Sendable {
    let apns_token: String
    let environment: StaffPushEnvironment
    let bundle_id: String
    let notifications_enabled: Bool
}

enum StaffPushDestination: Equatable, Sendable {
    /// Open Staff Today on a specific London date (`yyyy-MM-dd`), or today when nil.
    case today(date: String?)
    /// Open the matching staff website page in the browser.
    case webLink(URL)
}

protocol StaffPushRegistrationClient: Sendable {
    func registerDevice(_ payload: StaffPushRegistrationPayload) async throws
}

/// Persists the last APNs token registered for a staff session so sign-out can
/// still disable push delivery after a cold launch before APNs re-delivers a token.
protocol StaffPushTokenStore: Sendable {
    func loadRegisteredToken() -> String?
    func saveRegisteredToken(_ token: String?)
}

final class UserDefaultsStaffPushTokenStore: StaffPushTokenStore, @unchecked Sendable {
    private let key = "uk.co.smarterdog.staffPush.lastRegisteredToken"

    func loadRegisteredToken() -> String? {
        UserDefaults.standard.string(forKey: key)
    }

    func saveRegisteredToken(_ token: String?) {
        if let token {
            UserDefaults.standard.set(token, forKey: key)
        } else {
            UserDefaults.standard.removeObject(forKey: key)
        }
    }
}

final class InMemoryStaffPushTokenStore: StaffPushTokenStore, @unchecked Sendable {
    private let lock = NSLock()
    private var token: String?

    init(token: String? = nil) {
        self.token = token
    }

    func loadRegisteredToken() -> String? {
        lock.withLock { token }
    }

    func saveRegisteredToken(_ token: String?) {
        lock.withLock { self.token = token }
    }
}

enum StaffPush {
    /// Format raw APNs device token bytes as lowercase hexadecimal.
    static func hexToken(from data: Data) -> String {
        data.map { String(format: "%02x", $0) }.joined()
    }

    /// Derive a safe in-app or allow-listed website destination from an APNs
    /// notification's `userInfo` keys. Never parses arbitrary URLs from a payload.
    static func route(from userInfo: [String: String]) -> StaffPushDestination? {
        guard userInfo["kind"] == "staff_alert" else { return nil }
        let target = nonEmpty(userInfo["destination"]) ?? nonEmpty(userInfo["event_type"])
        switch target {
        case "today", "new_booking", "cancellation", "reschedule":
            return .today(date: validISODate(userInfo["booking_date"]))
        case "inbox", "message":
            return .webLink(StaffLinks.inbox)
        case "customers", "new_client":
            return .webLink(StaffLinks.customers)
        case "calendar", "waitlist":
            return .webLink(StaffLinks.calendar)
        default:
            return nil
        }
    }

    static func validISODate(_ raw: String?) -> String? {
        guard let raw, raw.count == 10 else { return nil }
        let parts = raw.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 3,
              parts[0].count == 4, parts[1].count == 2, parts[2].count == 2,
              parts.allSatisfy({ $0.allSatisfy(\.isNumber) }),
              let month = Int(parts[1]), (1...12).contains(month),
              let day = Int(parts[2]), (1...31).contains(day) else {
            return nil
        }
        return raw
    }

    private static func nonEmpty(_ value: String?) -> String? {
        guard let value else { return nil }
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? nil : trimmed
    }
}

/// Coordinates staff APNs registration, sign-out disabling, and notification tap
/// deep links across app launch and foreground transitions.
@MainActor
@Observable
final class StaffPushCoordinator {
    private(set) var authorizationState: StaffPushAuthorizationState = .notDetermined
    private(set) var pendingDestination: StaffPushDestination?
    private(set) var lastRegisteredToken: String?
    private(set) var registrationError: String?
    private(set) var isBusy = false

    private let client: (any StaffPushRegistrationClient)?
    private let tokenStore: any StaffPushTokenStore
    private var isStaffSessionActive = false
    private var cachedToken: String?

    init(
        client: (any StaffPushRegistrationClient)?,
        tokenStore: any StaffPushTokenStore = UserDefaultsStaffPushTokenStore()
    ) {
        self.client = client
        self.tokenStore = tokenStore
        let persisted = tokenStore.loadRegisteredToken()
        self.lastRegisteredToken = persisted
        self.cachedToken = persisted
    }

    func updateAuthorizationState(_ state: StaffPushAuthorizationState) {
        authorizationState = state
    }

    /// Record a freshly issued APNs hex token and register it immediately if a
    /// staff session is active.
    func didReceiveDeviceToken(
        _ hex: String,
        bundleId: String,
        environment: StaffPushEnvironment
    ) async {
        let cleaned = hex.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard cleaned.count >= 64, cleaned.allSatisfy(\.isHexDigit) else { return }
        cachedToken = cleaned
        guard isStaffSessionActive else { return }
        await registerCurrentToken(bundleId: bundleId, environment: environment, enabled: true)
    }

    /// Mark the signed-in session as staff and register any cached APNs token
    /// (also refreshing `last_seen_at` within the 14-day window).
    func activateStaffSession(bundleId: String, environment: StaffPushEnvironment) async {
        isStaffSessionActive = true
        guard cachedToken != nil else { return }
        await registerCurrentToken(bundleId: bundleId, environment: environment, enabled: true)
    }

    /// Disable remote push delivery for this token before clearing the Supabase
    /// session on Sign out so another user on the phone isn't notified for staff.
    func disableOnSignOut(bundleId: String, environment: StaffPushEnvironment) async {
        if cachedToken == nil, let lastRegisteredToken {
            cachedToken = lastRegisteredToken
        }
        if cachedToken != nil && lastRegisteredToken != nil {
            await registerCurrentToken(bundleId: bundleId, environment: environment, enabled: false)
        }
        isStaffSessionActive = false
        lastRegisteredToken = nil
        tokenStore.saveRegisteredToken(nil)
        pendingDestination = nil
        registrationError = nil
    }

    func handleNotificationTap(userInfo: [String: String]) {
        guard let destination = StaffPush.route(from: userInfo) else { return }
        pendingDestination = destination
    }

    func consumePendingDestination() -> StaffPushDestination? {
        defer { pendingDestination = nil }
        return pendingDestination
    }

    private func registerCurrentToken(
        bundleId: String,
        environment: StaffPushEnvironment,
        enabled: Bool
    ) async {
        guard let client, let token = cachedToken else { return }
        isBusy = true
        defer { isBusy = false }
        let payload = StaffPushRegistrationPayload(
            apns_token: token,
            environment: environment,
            bundle_id: bundleId,
            notifications_enabled: enabled
        )
        do {
            try await client.registerDevice(payload)
            registrationError = nil
            let registered = enabled ? token : nil
            lastRegisteredToken = registered
            tokenStore.saveRegisteredToken(registered)
        } catch {
            if enabled {
                registrationError = "Could not register this iPhone for notifications yet."
            }
        }
    }
}

private extension Character {
    var isHexDigit: Bool {
        ("0"..."9").contains(self) || ("a"..."f").contains(self) || ("A"..."F").contains(self)
    }
}
