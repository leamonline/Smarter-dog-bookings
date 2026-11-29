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

/// Remembers the last APNs token this phone registered for a staff member, across
/// launches, so it can still be switched off when this launch never received a
/// token (permission off, registration failed) or the staff session ended without
/// the More tab's Sign out.
@MainActor
protocol StaffPushTokenStore: AnyObject {
    var lastStaffToken: String? { get set }
}

@MainActor
final class InMemoryStaffPushTokenStore: StaffPushTokenStore {
    var lastStaffToken: String?
    init(lastStaffToken: String? = nil) { self.lastStaffToken = lastStaffToken }
}

@MainActor
final class UserDefaultsStaffPushTokenStore: StaffPushTokenStore {
    private static let key = "staffPush.lastStaffToken"
    private let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
    }

    var lastStaffToken: String? {
        get { defaults.string(forKey: Self.key) }
        set {
            if let newValue { defaults.set(newValue, forKey: Self.key) }
            else { defaults.removeObject(forKey: Self.key) }
        }
    }
}

/// What the push coordinator must do when the app settles on a session phase.
enum StaffPushSessionAction: Equatable, Sendable {
    /// Still loading, or on the staff side: change nothing.
    case none
    /// Signed out: drop any pending tap. There is no session to switch a token off with.
    case discardPending
    /// Signed in as someone who is not staff: drop any pending tap and switch off a
    /// staff token left on this phone, using the new person's session.
    case discardPendingAndRevoke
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

    static func sessionAction(for phase: SessionPhase) -> StaffPushSessionAction {
        switch phase {
        case .restoring, .resolving, .needsConfiguration, .staff:
            return .none
        case .signedOut:
            return .discardPending
        case .customer, .pending, .staffDenied, .accountMissing, .accountError:
            return .discardPendingAndRevoke
        }
    }

    /// A real calendar date in `yyyy-MM-dd` form, or nil. Rejects impossible
    /// dates such as 31 February, which would otherwise make Today fail to load.
    /// Plain arithmetic, so no time zone or locale can change the answer.
    static func validISODate(_ raw: String?) -> String? {
        guard let raw, raw.count == 10 else { return nil }
        let parts = raw.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 3,
              parts[0].count == 4, parts[1].count == 2, parts[2].count == 2,
              parts.allSatisfy({ $0.allSatisfy { $0.isASCII && $0.isNumber } }),
              let year = Int(parts[0]), year >= 1,
              let month = Int(parts[1]), (1...12).contains(month),
              let day = Int(parts[2]), (1...daysIn(month: month, year: year)).contains(day) else {
            return nil
        }
        return raw
    }

    private static func daysIn(month: Int, year: Int) -> Int {
        switch month {
        case 2:
            let leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
            return leap ? 29 : 28
        case 4, 6, 9, 11:
            return 30
        default:
            return 31
        }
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
    private let store: any StaffPushTokenStore
    private var isStaffSessionActive = false
    /// True once the app has settled on a non-staff screen, so a late notification
    /// tap is dropped instead of waiting for the next staff sign-in.
    private var isKnownNonStaff = false
    private var cachedToken: String?

    init(
        client: (any StaffPushRegistrationClient)?,
        store: any StaffPushTokenStore = InMemoryStaffPushTokenStore()
    ) {
        self.client = client
        self.store = store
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
        await register(cleaned, bundleId: bundleId, environment: environment, enabled: true)
    }

    /// Mark the signed-in session as staff and register any cached APNs token
    /// (also refreshing `last_seen_at` within the 14-day window).
    func activateStaffSession(bundleId: String, environment: StaffPushEnvironment) async {
        isStaffSessionActive = true
        isKnownNonStaff = false
        guard let token = cachedToken else { return }
        await register(token, bundleId: bundleId, environment: environment, enabled: true)
    }

    /// Disable remote push delivery for this phone's staff token before clearing
    /// the Supabase session on Sign out, so another user on the phone isn't
    /// notified for staff. Uses this launch's token, or the one remembered from
    /// an earlier launch when this launch never received one.
    func disableOnSignOut(bundleId: String, environment: StaffPushEnvironment) async {
        if let token = cachedToken ?? store.lastStaffToken {
            await register(token, bundleId: bundleId, environment: environment, enabled: false)
        }
        resetSessionState()
    }

    /// Call whenever the app settles on a session phase. Off the staff side it
    /// drops any pending tap and, when someone non-staff is signed in, switches
    /// off a staff token still remembered on this phone (left behind by an
    /// expired session or a failed Sign out) using that person's session.
    func settle(on phase: SessionPhase, bundleId: String, environment: StaffPushEnvironment) async {
        let action = StaffPush.sessionAction(for: phase)
        guard action != .none else { return }
        isKnownNonStaff = true
        resetSessionState()
        guard action == .discardPendingAndRevoke, let token = store.lastStaffToken else { return }
        await register(token, bundleId: bundleId, environment: environment, enabled: false)
    }

    func handleNotificationTap(userInfo: [String: String]) {
        guard !isKnownNonStaff, let destination = StaffPush.route(from: userInfo) else { return }
        pendingDestination = destination
    }

    func consumePendingDestination() -> StaffPushDestination? {
        defer { pendingDestination = nil }
        return pendingDestination
    }

    private func resetSessionState() {
        isStaffSessionActive = false
        lastRegisteredToken = nil
        pendingDestination = nil
        registrationError = nil
    }

    private func register(
        _ token: String,
        bundleId: String,
        environment: StaffPushEnvironment,
        enabled: Bool
    ) async {
        guard let client else { return }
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
            if enabled {
                lastRegisteredToken = token
                store.lastStaffToken = token
            } else {
                lastRegisteredToken = nil
                // Keep a newer token another call may have stored meanwhile.
                if store.lastStaffToken == token { store.lastStaffToken = nil }
            }
        } catch {
            // A failed switch-off keeps the remembered token, so the next
            // non-staff sign-in on this phone tries again.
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
