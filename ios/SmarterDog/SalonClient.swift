import Foundation
import Supabase

/// One Supabase client for the app. The signed-in session is stored in the
/// Keychain by the library's default storage, and it is refreshed while the
/// app is open, so someone stays signed in until they choose Sign out.
enum SalonClient {
    /// The single shared Supabase client for the app. Lazily initialised once
    /// so every screen and auth listener shares one Keychain session and
    /// refresh-token coordinator.
    static let shared: SupabaseClient? = {
        guard !OfflineSample.isActive, !SupabaseConfig.isPlaceholder, let url = URL(string: SupabaseConfig.urlString) else {
            return nil
        }
        return SupabaseClient(
            supabaseURL: url,
            supabaseKey: SupabaseConfig.publishableKey,
            options: SupabaseClientOptions(
                auth: .init(emitLocalSessionAsInitialSession: true)
            )
        )
    }()
}
