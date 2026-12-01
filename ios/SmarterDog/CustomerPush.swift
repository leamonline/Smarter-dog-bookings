import Foundation
import Observation

/// Whether iOS will show a customer reminder. The visit-reminder toggle asks
/// for this. Nothing here runs at launch.
enum CustomerPushPermission: Equatable, Sendable {
    case notDetermined
    case authorized
    case denied
    case unavailable
}

/// The next thing the phone should do. The screen performs it; this type only decides.
enum CustomerPushStep: Equatable, Sendable {
    case none
    case requestPermission
    case registerWithApple
    case upload(enabled: Bool)
}

/// The visit-reminder toggle and the `register-device-token` call it causes.
/// Permission is asked only from the toggle. While a customer is signed in, every
/// launch and return to the foreground uploads the token again, with
/// `notifications_enabled` matching the iOS setting and this toggle.
struct CustomerPushMachine: Equatable, Sendable {
    var wantsReminders = false
    var permission: CustomerPushPermission = .notDetermined
    var token: String?
    /// The last upload that succeeded. Nil until one has.
    var registeredEnabled: Bool?
    var message: String?

    /// On only when the customer asked, iOS allowed it, and the token was registered as enabled.
    var toggleIsOn: Bool {
        wantsReminders && permission == .authorized && registeredEnabled == true
    }

    mutating func turnOn() -> CustomerPushStep {
        message = nil
        switch permission {
        case .denied, .unavailable:
            wantsReminders = false
            message = "Notifications are off for Smarter Dog. You can turn them on in Settings."
            return .none
        case .notDetermined:
            wantsReminders = true
            return .requestPermission
        case .authorized:
            wantsReminders = true
            return stepAfterPermission()
        }
    }

    mutating func turnOff() -> CustomerPushStep {
        wantsReminders = false
        message = nil
        guard token != nil, registeredEnabled == true else { return .none }
        return .upload(enabled: false)
    }

    mutating func permissionBecame(_ next: CustomerPushPermission) -> CustomerPushStep {
        permission = next
        guard wantsReminders else { return .none }
        switch next {
        case .authorized:
            return stepAfterPermission()
        case .denied, .unavailable:
            wantsReminders = false
            message = "Notifications are off for Smarter Dog. You can turn them on in Settings."
            return .none
        case .notDetermined:
            return .none
        }
    }

    /// Called on launch and whenever the app comes back to the foreground, for a signed-in customer.
    /// It does not ask for permission. It uploads again even when the last upload succeeded.
    mutating func refresh(permission next: CustomerPushPermission) -> CustomerPushStep {
        permission = next
        switch next {
        case .authorized:
            guard token != nil else { return .registerWithApple }
            return .upload(enabled: wantsReminders)
        case .denied, .unavailable, .notDetermined:
            guard token != nil else { return .none }
            return .upload(enabled: false)
        }
    }

    /// Apple handed over a device token. Upload it again so `last_seen_at` stays fresh.
    /// `notifications_enabled` is true only when the customer asked and iOS allows alerts.
    mutating func tokenArrived(_ raw: String, sessionActive: Bool = true) -> CustomerPushStep {
        let cleaned = raw.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard cleaned.count >= 64, cleaned.allSatisfy(Self.isHexDigit) else { return .none }
        token = cleaned
        if permission == .notDetermined { permission = .authorized }
        guard sessionActive else { return .none }
        return .upload(enabled: wantsReminders && permission == .authorized)
    }

    mutating func uploadFinished(enabled: Bool, succeeded: Bool) {
        if succeeded {
            registeredEnabled = enabled
            message = nil
            if !enabled { wantsReminders = false }
            return
        }
        if enabled {
            wantsReminders = false
            message = "We couldn't save the reminder on this iPhone. Try again."
        }
    }

    /// Call while the customer is still signed in, so the token can be switched off.
    mutating func signOut() -> CustomerPushStep {
        wantsReminders = false
        message = nil
        guard token != nil, registeredEnabled == true else { return .none }
        return .upload(enabled: false)
    }

    private mutating func stepAfterPermission() -> CustomerPushStep {
        guard token != nil else { return .registerWithApple }
        return .upload(enabled: true)
    }

    private static func isHexDigit(_ character: Character) -> Bool {
        ("0"..."9").contains(character) || ("a"..."f").contains(character)
    }
}

/// Sends the customer's decision to `register-device-token`. The role is chosen
/// on the server from the signed-in session.
@MainActor
@Observable
final class CustomerPushCoordinator {
    private(set) var machine = CustomerPushMachine()
    private(set) var sessionActive = false
    private let client: (any StaffPushRegistrationClient)?
    private let bundleId: String
    private let environment: StaffPushEnvironment
    private let defaults: UserDefaults
    private static let wantsKey = "customerPush.wantsReminders"

    init(
        client: (any StaffPushRegistrationClient)?,
        bundleId: String,
        environment: StaffPushEnvironment,
        defaults: UserDefaults = .standard
    ) {
        self.client = client
        self.bundleId = bundleId
        self.environment = environment
        self.defaults = defaults
        machine.wantsReminders = defaults.bool(forKey: Self.wantsKey)
    }

    var toggleIsOn: Bool { machine.toggleIsOn }
    var message: String? { machine.message }

    func setSessionActive(_ active: Bool) {
        sessionActive = active
    }

    func setWanted(
        _ on: Bool,
        requestPermission: () async -> CustomerPushPermission,
        registerWithApple: () -> Void
    ) async {
        await run(on ? machine.turnOn() : machine.turnOff(), requestPermission: requestPermission, registerWithApple: registerWithApple)
        remember()
    }

    func didReceiveDeviceToken(_ hex: String) async {
        await uploadIfNeeded(machine.tokenArrived(hex, sessionActive: sessionActive))
    }

    /// Launch and foreground. Does not ask for permission.
    func refresh(permission: CustomerPushPermission, registerWithApple: () -> Void) async {
        let step = machine.refresh(permission: permission)
        switch step {
        case .none:
            break
        case .requestPermission:
            break
        case .registerWithApple:
            registerWithApple()
        case .upload(let enabled):
            await upload(enabled)
            if permission == .authorized { registerWithApple() }
        }
    }

    func signOut() async {
        await uploadIfNeeded(machine.signOut())
        remember()
    }

    private func remember() {
        defaults.set(machine.wantsReminders, forKey: Self.wantsKey)
    }

    private func run(
        _ step: CustomerPushStep,
        requestPermission: () async -> CustomerPushPermission,
        registerWithApple: () -> Void
    ) async {
        switch step {
        case .none:
            break
        case .requestPermission:
            let permission = await requestPermission()
            await run(machine.permissionBecame(permission), requestPermission: requestPermission, registerWithApple: registerWithApple)
        case .registerWithApple:
            registerWithApple()
        case .upload(let enabled):
            await upload(enabled)
        }
    }

    private func uploadIfNeeded(_ step: CustomerPushStep) async {
        if case .upload(let enabled) = step {
            await upload(enabled)
        }
    }

    private func upload(_ enabled: Bool) async {
        guard let client, let token = machine.token else {
            machine.uploadFinished(enabled: enabled, succeeded: false)
            return
        }
        let payload = StaffPushRegistrationPayload(
            apns_token: token,
            environment: environment,
            bundle_id: bundleId,
            notifications_enabled: enabled
        )
        do {
            try await client.registerDevice(payload)
            machine.uploadFinished(enabled: enabled, succeeded: true)
        } catch {
            machine.uploadFinished(enabled: enabled, succeeded: false)
        }
    }
}
