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
        UNUserNotificationCenter.current().delegate = self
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
        let userInfo = Self.stringValues(from: response.notification.request.content.userInfo)
        await MainActor.run {
            coordinator.handleNotificationTap(userInfo: userInfo)
        }
    }

    /// Refresh authorization status from iOS Settings and register for APNs when authorised.
    func syncAuthorizationAndRegisterIfAllowed() async {
        let status = await Self.currentAuthorizationStatus()
        let mapped = Self.mapAuthorization(status)
        coordinator.updateAuthorizationState(mapped)
        if mapped == .authorized {
            UIApplication.shared.registerForRemoteNotifications()
        }
    }

    /// Request user notification permission from the More tab opt-in button.
    func requestPermissionAndRegister() async {
        let granted = await Self.requestAlertAuthorization()
        let status = await Self.currentAuthorizationStatus()
        let mapped = Self.mapAuthorization(status)
        coordinator.updateAuthorizationState(mapped)
        if granted || mapped == .authorized {
            UIApplication.shared.registerForRemoteNotifications()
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
