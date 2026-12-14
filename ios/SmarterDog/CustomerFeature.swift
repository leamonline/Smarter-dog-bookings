import Foundation

/// Customer-only switches. Nail trims are walk-in only, so that switch stays off
/// in every build, including previews.
enum CustomerFeature {
    /// Owner decision, 1 December 2026. The compact add-on row remains in the
    /// code for a future add-on. Nothing in the app sets this to true.
    static var nailTrimIsBookable: Bool { false }

    /// The booked-screen reminder control. Off in Release until `IOS_PUSH_ENABLED`
    /// is turned on and testers have checked a registered token. The app does not
    /// change that secret, and it does not send the WhatsApp or SMS fallback.
    static var showsVisitReminder: Bool {
        #if DEBUG
        true
        #else
        false
        #endif
    }

    /// Booking several dogs on one visit from the booking screen. Debug builds only until the
    /// live two-dog staging test has passed. Release keeps the one-dog choice.
    static var booksSeveralDogs: Bool {
        #if DEBUG
        true
        #else
        false
        #endif
    }

    /// The Reschedule button on a coming-up groom. Debug builds only: reschedule is not part of
    /// the in-app booking rollout, so the server switch alone never shows it in Release.
    static var reschedulesInApp: Bool {
        #if DEBUG
        true
        #else
        false
        #endif
    }

    /// `dogs.customer_groom_preferences` and `set_customer_dog_groom_preferences` are not
    /// in the database yet. Off in every build, including previews of the live screen.
    /// A SwiftUI preview may still pass sample text so the editor can be looked at.
    static var groomPreferencesEnabled: Bool { false }

    /// True for a nail trim under any of the names the salon has used.
    static func isNailTrim(_ raw: String?) -> Bool {
        guard let raw else { return false }
        let letters = raw.lowercased().filter(\.isLetter)
        return letters.contains("nail")
    }

    /// The four grooms a customer can book. A nail trim on a services list is dropped.
    static func bookable(_ services: [BookingService]) -> [BookingService] {
        services.filter { !isNailTrim($0.rawValue) && !isNailTrim($0.webId) }
    }
}
