import Foundation

/// The reminder push and its Confirm action. The names are agreed.
/// `confirm_customer_booking` is not in the database yet, so the category is
/// registered only while the visit-reminder switch is on.
enum BookingReminder {
    static let categoryIdentifier = "BOOKING_REMINDER"
    static let confirmActionIdentifier = "CONFIRM_BOOKING"
    static let rpcName = "confirm_customer_booking"
    static let couldNotConfirm = "Couldn't confirm, open the app"

    static let notConfirmable = "SDK01"
    static let notTheCallersBooking = "SDK02"

    /// `booking_id` is a top-level uuid string. A value only inside `aps`, or a
    /// value that is not a uuid, is ignored.
    static func bookingId(in userInfo: [AnyHashable: Any]) -> String? {
        guard category(in: userInfo) == categoryIdentifier else { return nil }
        guard let raw = userInfo["booking_id"] as? String else { return nil }
        return uuid(raw)
    }

    static func isQuietFailure(_ code: String?) -> Bool {
        code == notConfirmable || code == notTheCallersBooking
    }

    private static func category(in userInfo: [AnyHashable: Any]) -> String? {
        if let aps = userInfo["aps"] as? [AnyHashable: Any], let category = aps["category"] as? String {
            return category
        }
        if let aps = userInfo["aps"] as? [String: Any], let category = aps["category"] as? String {
            return category
        }
        return nil
    }

    /// Canonical 8-4-4-4-12 hex, the shape `p_booking_id uuid` accepts.
    private static func uuid(_ raw: String) -> String? {
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        let parts = text.split(separator: "-", omittingEmptySubsequences: false)
        let lengths = [8, 4, 4, 4, 12]
        guard parts.count == lengths.count else { return nil }
        for (part, length) in zip(parts, lengths) {
            guard part.count == length, part.allSatisfy(isHex) else { return nil }
        }
        return text
    }

    private static func isHex(_ character: Character) -> Bool {
        ("0"..."9").contains(character) || ("a"..."f").contains(character)
    }
}

enum RescheduleFailure {
    static let tooLate = "SDC02"
    static let notReschedulable = "SDC03"
    static let bookedByStaff = "SDR01"

    /// Plain words for the customer. An unknown code keeps the server sentence when there is one.
    static func customerMessage(code: String?, serverMessage: String?) -> String {
        let blob = [code, serverMessage].compactMap { $0 }.joined(separator: " ")
        if blob.contains(tooLate) {
            return "It's too late to move this groom in the app. There's less than 24 hours to go, so please message the salon on WhatsApp."
        }
        if blob.contains(notReschedulable) {
            return "This booking can't be moved in the app from its current status."
        }
        if blob.contains(bookedByStaff) {
            return "The salon booked this one, so please message them on WhatsApp to move it."
        }
        let trimmed = serverMessage?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        return trimmed.isEmpty ? "That move couldn't be saved. Please try again." : trimmed
    }
}
