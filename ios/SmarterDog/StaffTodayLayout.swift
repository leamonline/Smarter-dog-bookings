import Foundation

// The decisions behind the staff Today screen's layout: the summary cards on top, the
// title, and what each row's circle does. Pure Foundation, so Linux CI tests it.
// `StaffTodayView` draws them; nothing here reads or writes the salon's data.

enum StaffTodayLayout {
    /// The headline numbers above the list.
    struct Summary: Equatable, Sendable {
        /// Dogs booked on the day, gone home included (not cancelled, not no-shows).
        let dogs: Int
        /// Checked in and still being groomed.
        let inSalon: Int
        /// Ready and waiting to be collected.
        let ready: Int
        /// Collected and gone home.
        let goneHome: Int
        /// Receipts for this London date, including deposits for other appointments.
        let takings: StaffTakingsSummary?
        var takingsText: String { takings.map { StaffCheckout.money($0.total) } ?? "Unavailable" }
    }

    static func summary(_ snapshot: StaffDaySnapshot) -> Summary {
        Summary(
            dogs: snapshot.dogCount,
            inSalon: snapshot.rows.filter { $0.stage == .inSalon }.count,
            ready: snapshot.rows.filter { $0.stage == .ready }.count,
            goneHome: snapshot.goneHome,
            takings: snapshot.takings
        )
    }

    /// Dogs still to finish: not yet here, in the salon, or ready. No-shows are not counted.
    static func toGo(_ snapshot: StaffDaySnapshot) -> Int {
        snapshot.rows.filter { [.booked, .inSalon, .ready].contains($0.stage) }.count
    }

    /// The large title and the line above it. "Today" on today; the weekday otherwise,
    /// so staff browsing another day can never mistake it for today.
    static func title(_ iso: String, isToday: Bool) -> (title: String, subtitle: String) {
        let full = StaffDaySelector.headerDateText(iso, isToday: false)
        if isToday { return ("Today", full) }
        let parts = full.split(separator: " ", maxSplits: 1).map(String.init)
        guard parts.count == 2 else { return (full, "") }
        return (parts[0], parts[1])
    }

    /// What a row's circle shows.
    enum Mark: Equatable, Sendable {
        /// Not here yet: an empty ring.
        case notHere
        /// In the salon: a filled circle with a dot.
        case inSalon
        /// Ready: a filled circle with a tick.
        case ready
        /// Collected: a grey tick.
        case collected
        /// Didn't show or cancelled: a cross.
        case off
    }

    static func mark(for stage: StaffStage) -> Mark {
        switch stage {
        case .booked: .notHere
        case .inSalon: .inSalon
        case .ready: .ready
        case .collected: .collected
        case .noShow: .off
        }
    }

    /// What tapping a row's circle does: the dog's one next step, as on the
    /// Reminders checklist. Check-out takes a payment, so Ready opens the dog
    /// rather than moving it. Nil means the circle is a picture, not a button.
    enum CircleAction: Equatable, Sendable {
        case move(StaffBookingActionKind)
        case openCheckout
    }

    static func circleAction(for row: StaffDayRow, canWrite: Bool) -> CircleAction? {
        guard canWrite else { return nil }
        if row.stage == .ready { return .openCheckout }
        // Only the primary legal move: Check in, Mark ready. "They turned up" (undoing
        // a no-show) stays in the sheet, where it is a deliberate choice.
        guard row.stage == .booked || row.stage == .inSalon else { return nil }
        let primary = StaffDayActions.legalActions(for: row).first { $0.emphasis == .primary }
        return primary.map { .move($0.id) }
    }

    /// The circle's spoken name, so VoiceOver says what the tap does.
    static func circleLabel(_ action: CircleAction, dogName: String) -> String {
        switch action {
        case .openCheckout:
            return "Check out \(dogName)"
        case .move(let kind):
            switch kind {
            case .checkIn: return "Check in \(dogName)"
            case .ready: return "Mark \(dogName) ready"
            default: return dogName
            }
        }
    }

    /// The short line under the dog's details: the timing and any money owed.
    static func statusLine(_ row: StaffDayRow) -> String? {
        var parts: [String] = []
        if let timing = row.timing, !timing.isEmpty { parts.append(timing) }
        if let balance = row.balanceText { parts.append(balance) }
        guard !parts.isEmpty else { return nil }
        let line = parts.joined(separator: " · ")
        return line.prefix(1).uppercased() + line.dropFirst()
    }
}
