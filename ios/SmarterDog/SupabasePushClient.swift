import Foundation
import Supabase

/// Registers the device's APNs token via `register-device-token` using the
/// single shared `SupabaseClient` session.
final class SupabasePushClient: StaffPushRegistrationClient, Sendable {
    private let supabase: SupabaseClient

    static let shared: SupabasePushClient? = SalonClient.shared.map(SupabasePushClient.init)

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    func registerDevice(_ payload: StaffPushRegistrationPayload) async throws {
        try await supabase.functions.invoke(
            "register-device-token",
            options: FunctionInvokeOptions(body: payload)
        )
    }
}
