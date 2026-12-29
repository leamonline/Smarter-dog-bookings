import Foundation
import UIKit
import UserNotifications

/// Bridges `UIApplicationDelegate` APNs token callbacks and
/// `UNUserNotificationCenterDelegate` tap handling into `StaffPushCoordinator`.
@MainActor
final class AppPushDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    let coordinator = StaffPushCoordinator(
        client: SupabasePushClient.shared,
        store: UserDefaultsStaffPushTokenStore()
    )
    let customerPush = CustomerPushCoordinator(
        client: SupabasePushClient.shared,
        bundleId: Bundle.main.bundleIdentifier ?? "uk.co.smarterdog.app",
        environment: AppPushDelegate.currentEnvironment
    )

    static var currentEnvironment: StaffPushEnvironment {
        #if DEBUG
        .sandbox
        #else
        .production
        #endif
    }

    static var bundleIdentifier: String {
        Bundle.main.bundleIdentifier ?? "uk.co.smarterdog.app"
    }

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        let center = UNUserNotificationCenter.current()
        center.delegate = self
        if CustomerFeature.showsVisitReminder {
            registerReminderCategory(on: center)
        }
        return true
    }

    func application(
        _ application: UIApplication,
        didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
    ) {
        let hex = StaffPush.hexToken(from: deviceToken)
        let bundleId = Self.bundleIdentifier
        let environment = Self.currentEnvironment
        Task { @MainActor in
            await coordinator.didReceiveDeviceToken(hex, bundleId: bundleId, environment: environment)
            await customerPush.didReceiveDeviceToken(hex)
        }
    }

    func application(
        _ application: UIApplication,
        didFailToRegisterForRemoteNotificationsWithError error: any Error
    ) {
        // Simulator builds and devices without APNs support fail registration quietly;
        // Staff Today continues working normally without push.
    }

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse
    ) async {
        let raw = response.notification.request.content.userInfo
        if response.actionIdentifier == BookingReminder.confirmActionIdentifier {
            let bookingId = BookingReminder.bookingId(in: raw)
            await handleReminderConfirm(bookingId)
            return
        }
        let userInfo = Self.stringValues(from: raw)
        await MainActor.run {
            coordinator.handleNotificationTap(userInfo: userInfo)
        }
    }

    /// Reads the iOS notification setting and uploads the token again.
    /// It does not ask for permission. That stays on the visit-reminder toggle.
    func refreshCustomerPush() async {
        guard CustomerFeature.showsVisitReminder else { return }
        customerPush.setSessionActive(true)
        let status = await Self.currentAuthorizationStatus()
        await customerPush.refresh(permission: Self.customerPermission(status)) {
            Self.registerWithApple()
        }
    }

    func endCustomerPushSession() {
        customerPush.setSessionActive(false)
    }

    /// Call while the customer is still signed in.
    func disableCustomerPush() async {
        guard CustomerFeature.showsVisitReminder else { return }
        await customerPush.signOut()
        customerPush.setSessionActive(false)
    }

    static func requestCustomerPermission() async -> CustomerPushPermission {
        _ = try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])
        return customerPermission(await currentAuthorizationStatus())
    }

    /// The one place the app asks Apple for a push token.
    static func registerWithApple() {
        guard !OfflineSample.isActive else { return }
        UIApplication.shared.registerForRemoteNotifications()
    }

    private func registerReminderCategory(on center: UNUserNotificationCenter) {
        let confirm = UNNotificationAction(
            identifier: BookingReminder.confirmActionIdentifier,
            title: "Confirm",
            options: [.authenticationRequired]
        )
        let category = UNNotificationCategory(
            identifier: BookingReminder.categoryIdentifier,
            actions: [confirm],
            intentIdentifiers: [],
            options: []
        )
        center.setNotificationCategories([category])
    }

    private func handleReminderConfirm(_ id: String?) async {
        guard CustomerFeature.showsVisitReminder else { return }
        guard let id, let client = SupabaseBookingClient.shared else {
            await postCouldNotConfirm()
            return
        }
        switch await client.confirmBooking(id: id) {
        case .confirmed:
            break
        case .quietFailure, .failed:
            await postCouldNotConfirm()
        }
    }

    private func postCouldNotConfirm() async {
        let content = UNMutableNotificationContent()
        content.title = "Smarter Dog"
        content.body = BookingReminder.couldNotConfirm
        let request = UNNotificationRequest(
            identifier: "confirm-failed-\(UUID().uuidString)",
            content: content,
            trigger: nil
        )
        try? await UNUserNotificationCenter.current().add(request)
    }

    private nonisolated static func customerPermission(_ status: UNAuthorizationStatus) -> CustomerPushPermission {
        switch status {
        case .authorized, .provisional, .ephemeral: .authorized
        case .denied: .denied
        case .notDetermined: .notDetermined
        @unknown default: .unavailable
        }
    }

    /// Refresh authorization status from iOS Settings and register for APNs when authorised.
    func syncAuthorizationAndRegisterIfAllowed() async {
        let status = await Self.currentAuthorizationStatus()
        let mapped = Self.mapAuthorization(status)
        coordinator.updateAuthorizationState(mapped)
        if mapped == .authorized {
            Self.registerWithApple()
        }
    }

    /// Request user notification permission from the More tab opt-in button.
    func requestPermissionAndRegister() async {
        let granted = await Self.requestAlertAuthorization()
        let status = await Self.currentAuthorizationStatus()
        let mapped = Self.mapAuthorization(status)
        coordinator.updateAuthorizationState(mapped)
        if granted || mapped == .authorized {
            Self.registerWithApple()
        }
    }

    private nonisolated static func currentAuthorizationStatus() async -> UNAuthorizationStatus {
        await UNUserNotificationCenter.current().notificationSettings().authorizationStatus
    }

    private nonisolated static func requestAlertAuthorization() async -> Bool {
        (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }

    private nonisolated static func mapAuthorization(_ status: UNAuthorizationStatus) -> StaffPushAuthorizationState {
        switch status {
        case .authorized, .provisional, .ephemeral:
            return .authorized
        case .denied:
            return .denied
        case .notDetermined:
            return .notDetermined
        @unknown default:
            return .unavailable
        }
    }

    private nonisolated static func stringValues(from userInfo: [AnyHashable: Any]) -> [String: String] {
        var result: [String: String] = [:]
        for (key, value) in userInfo {
            guard let k = key as? String, let v = value as? String else { continue }
            result[k] = v
        }
        return result
    }
}
