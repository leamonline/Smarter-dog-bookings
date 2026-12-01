import Foundation

/// Customer-only switches. Nail trims are walk-in only, so that switch stays off
/// in every build, including previews.
enum CustomerFeature {
    /// Owner decision, 1 December 2026. The compact add-on row remains in the
    /// code for a future add-on. Nothing in the app sets this to true.
    static var nailTrimIsBookable: Bool { false }

    /// The booked-screen reminder control. Customer reminders are not sent while
    /// `IOS_PUSH_ENABLED` is off, and this app does not register a customer token.
    static var showsVisitReminder: Bool {
        #if DEBUG
        true
        #else
        false
        #endif
    }

    /// An in-app reschedule control. The website calls `reschedule_customer_booking`.
    /// This app does not, and booking writes stay off in Release.
    static var showsReschedule: Bool {
        #if DEBUG
        true
        #else
        false
        #endif
    }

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
