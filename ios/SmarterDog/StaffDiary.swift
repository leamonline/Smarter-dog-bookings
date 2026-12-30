import Foundation

// The staff Diary: one week read, turned into a day by slot and seat, and a strip of
// the week's days. Pure Foundation, so Linux CI tests it. Read only: nothing here
// writes, and nothing here decides what may be booked.
//
// The seat layout is the website's (`getSeatStatesForSlot`), ported as
// `CapacityEngine.seatStates` and checked against the website's own answers in
// `capacity-parity.json`. The booking rows are Today's (`StaffDayStack`), so a dog
// reads the same on both tabs. PostgreSQL stays the authority on capacity.

/// One staff closure of part of a day (`day_settings.closures`): from inclusive, to
/// exclusive, in half-hour steps. Display only; the seat blocks it wrote enforce it.
struct StaffDiaryClosure: Decodable, Equatable, Sendable {
    var id: String?
    var from: String?
    var to: String?
    var reason: String?

    /// Whether `slot` ("09:30") falls inside the closure.
    func covers(_ slot: String) -> Bool {
        guard let from = from.map({ String($0.prefix(5)) }), let to = to.map({ String($0.prefix(5)) }) else { return false }
        let time = String(slot.prefix(5))
        return time >= from && time < to
    }
}

/// One row of `day_settings` as the Diary reads it. Every column is read leniently: a
/// malformed one is recorded, never fatal, so one bad row cannot blank the week.
struct StaffDiaryDaySettingRow: Decodable, Equatable, Sendable {
    var setting_date: String
    var is_open: Bool?
    /// `{"09:00": {"0": "blocked", "1": "open"}}`.
    var overrides: [String: [String: String]] = [:]
    var extra_slots: [String] = []
    var closures: [StaffDiaryClosure] = []
    /// A column could not be read, so the seat layout may be missing a block.
    var unreadable = false

    static let select = "setting_date,is_open,overrides,extra_slots,closures"

    init(
        setting_date: String,
        is_open: Bool? = nil,
        overrides: [String: [String: String]] = [:],
        extra_slots: [String] = [],
        closures: [StaffDiaryClosure] = []
    ) {
        self.setting_date = setting_date
        self.is_open = is_open
        self.overrides = overrides
        self.extra_slots = extra_slots
        self.closures = closures
    }

    private enum CodingKeys: String, CodingKey {
        case setting_date, is_open, overrides, extra_slots, closures
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        setting_date = try container.decode(String.self, forKey: .setting_date)
        is_open = try? container.decodeIfPresent(Bool.self, forKey: .is_open)
        var unreadable = false
        if container.contains(.overrides), (try? container.decodeNil(forKey: .overrides)) != true {
            if let raw = try? container.decode([String: [String: String?]?].self, forKey: .overrides) {
                overrides = raw.compactMapValues { seats in seats?.compactMapValues { $0 } }
            } else {
                unreadable = true
            }
        }
        if container.contains(.extra_slots), (try? container.decodeNil(forKey: .extra_slots)) != true {
            if let raw = try? container.decode([String].self, forKey: .extra_slots) {
                extra_slots = raw
            } else {
                unreadable = true
            }
        }
        if container.contains(.closures), (try? container.decodeNil(forKey: .closures)) != true {
            if let raw = try? container.decode([StaffDiaryClosure].self, forKey: .closures) {
                closures = raw
            } else {
                unreadable = true
            }
        }
        self.unreadable = unreadable
    }

    /// The staff seat decisions for one slot, as the capacity engine takes them.
    func seatOverrides(for slot: String) -> [Int: SeatOverride] {
        guard let seats = overrides[String(slot.prefix(5))] else { return [:] }
        var result: [Int: SeatOverride] = [:]
        for (key, value) in seats {
            if let index = Int(key), let override = SeatOverride(rawValue: value) {
                result[index] = override
            }
        }
        return result
    }
}

/// How urgent a dog's recorded warnings are.
enum StaffDiaryWarning: Equatable, Sendable {
    case caution, critical
}

/// The approved design's colours, in one place. All fixed, the same in light and dark.
enum StaffDiaryPalette {
    static let fullGroom = "#FEF2CB"
    static let bathBrush = "#FEE2E5"
    static let deShed = "#D6EAFC"
    static let puppy = "#E1F7E0"
    static let otherGroom = "#EDEDEF"
    static let ink = "#111111"
    static let softInk = "#2B2B2B"
    static let headerBlue = "#D4DFEA"
    static let circleBlue = "#9EC3F6"
    static let headerYellow = "#FDEFCB"
    static let circleYellow = "#FFD463"
    static let todayPill = "#A66F00"
    static let todayRule = "#FFCB0C"
    static let footBlue = "#0B78F4"
    static let footYellow = "#FBB80A"
    static let openSeat = "#E0F7E0"
    static let plus = "#375C45"
    static let lockedSeat = "#E7E2DD"
    static let lock = "#3E3E3D"
    static let depositBadge = "#EDAB06"
    static let cautionSign = "#FAA503"
    static let criticalSign = "#D50B0E"
    static let tick = "#2E9E12"
    static let closedInk = "#E00000"
}

/// Everything one week of the Diary needs, as read: Monday to Sunday.
struct StaffDiaryWeekRead: Equatable, Sendable {
    /// The Monday, `yyyy-MM-dd`.
    var monday: String
    var bookings: [StaffBookingRow]
    var dogs: [StaffDogRow]
    var humans: [StaffHumanRow]
    var settings: [StaffDiaryDaySettingRow]
    var configPricing: StaffPricingConfig? = nil

    func setting(for date: String) -> StaffDiaryDaySettingRow? {
        settings.first { $0.setting_date == date }
    }

    /// One day of the week in the shape Today reads, so the actions Today already has
    /// (check in, ready, check-out, Undo) run on it unchanged.
    func dayRead(for date: String) -> StaffDayRead {
        StaffDayRead(
            bookings: bookings.filter { $0.booking_date == date },
            dogs: dogs,
            humans: humans,
            setting: setting(for: date).map { StaffDaySettingRow(setting_date: $0.setting_date, is_open: $0.is_open) },
            configPricing: configPricing
        )
    }

    /// The same week with one row replaced by what the server saved.
    func applying(_ persisted: StaffBookingRow) -> StaffDiaryWeekRead {
        var copy = self
        var updated = persisted
        if let index = copy.bookings.firstIndex(where: { $0.id == persisted.id }) {
            if updated.notification_log == nil {
                updated.notification_log = copy.bookings[index].notification_log
            }
            copy.bookings[index] = updated
        } else if StaffDiarySelector.weekDates(monday).contains(persisted.booking_date) {
            copy.bookings.append(updated)
        }
        return copy
    }
}

/// Why a seat cannot be booked.
enum StaffDiaryBlock: Equatable, Sendable {
    /// Staff blocked it.
    case staff
    /// Staff closed this part of the day (the reason, when one was given).
    case closed(String?)
    /// Past the slot's limit: the 2-2-1 rule or a large dog.
    case limit
    /// A large dog at 12:00 closes 13:00.
    case earlyClose
}

/// One seat of one slot, ready to draw.
enum StaffDiarySeat: Equatable, Sendable {
    case booking(StaffDiaryItem)
    /// The second seat a large dog takes up.
    case reserved(bookingId: String, dogName: String)
    case free(staffOpened: Bool)
    case blocked(StaffDiaryBlock)
}

/// A booking as the Diary shows it: Today's row, plus its place in a visit.
struct StaffDiaryItem: Identifiable, Equatable, Sendable {
    let row: StaffDayRow
    /// Dogs in the same visit (`group_id`) on the day, this one included; 1 when alone.
    let groupSize: Int
    /// This dog's place in the visit, from 1, in appointment order.
    let groupPosition: Int

    var id: String { row.id }
}

struct StaffDiarySlot: Identifiable, Equatable, Sendable {
    /// "09:00".
    let time: String
    let seats: [StaffDiarySeat]
    /// Added by staff for this date only (`extra_slots`).
    let isExtra: Bool
    /// Over: an earlier day, or today after the half hour ends.
    let isPast: Bool
    /// Today, and now is inside this half hour.
    let isNow: Bool
    let closure: StaffDiaryClosure?
    let freeSeats: Int

    var id: String { time }

    var items: [StaffDiaryItem] {
        seats.compactMap { if case .booking(let item) = $0 { item } else { nil } }
    }

    /// The slot in one word or two: "2 free", "1 free", "Full", "No seats", "Closed".
    var seatWord: String {
        if closure != nil && items.isEmpty { return "Closed" }
        if freeSeats > 0 { return "\(freeSeats) free" }
        return items.isEmpty ? "No seats" : "Full"
    }
}

/// One day of the Diary, ready to draw.
struct StaffDiaryDay: Equatable, Sendable {
    let date: String
    let isToday: Bool
    /// Before today in London.
    let isPast: Bool
    let isOpen: Bool
    let slots: [StaffDiarySlot]
    /// Bookings whose time is not on the day's grid, so none is ever hidden.
    let otherTimes: [StaffDiaryItem]
    /// Cancelled bookings and no-shows: they hold no seat, but staff can open them.
    let released: [StaffDayRow]
    /// Dogs booked: not cancelled and not a no-show, gone home included.
    let dogCount: Int
    let goneHome: Int
    let closures: [StaffDiaryClosure]
    /// A `day_settings` column could not be read, so a seat block may be missing.
    let settingsUnreadable: Bool

    var items: [StaffDiaryItem] { slots.flatMap(\.items) + otherTimes }
    var hasBookings: Bool { !items.isEmpty }
    /// The time of the slot holding now, for scrolling there on open.
    var nowSlot: String? { slots.first(where: \.isNow)?.time }
}

/// A seat as drawn side by side: a dog taking both seats, or both seats shut the same way,
/// is one cell two seats wide.
/// The two sides of a half-open screen and the fold between them.
struct StaffDiaryFold: Equatable, Sendable {
    let left: CGFloat
    let right: CGFloat
    let gap: CGFloat
}

/// One day filling an upright screen, or the day over its two notes.
enum StaffDiaryUpright: Equatable, Sendable {
    case dayOnly, halves
}

struct StaffDiaryPanes: Equatable, Sendable {
    /// Space before the first pane, so that the fold stays between the two.
    let leading: CGFloat
    let calendar: CGFloat?
    let days: CGFloat
    let card: CGFloat?
    let spacing: CGFloat
}

/// A finger part way through sliding one day's sheet.
struct StaffDiaryPull: Equatable, Sendable {
    let date: String
    let offset: CGFloat
}

struct StaffDiaryCell: Equatable, Sendable {
    let seat: StaffDiarySeat
    let width: Int
}

/// One day on the week strip.
struct StaffDiaryStripDay: Identifiable, Equatable, Sendable {
    let date: String
    /// "MON".
    let weekday: String
    /// "15".
    let dayNumber: String
    let isToday: Bool
    let isOpen: Bool
    /// Dogs booked; nil until the week has been read.
    let dogCount: Int?

    var id: String { date }

    /// Under the date: "3", "–" for an open day with nobody, "Shut", or "" before the read.
    var countText: String {
        guard let dogCount else { return "" }
        if dogCount > 0 { return "\(dogCount)" }
        return isOpen ? "–" : "Shut"
    }

    var accessibilityLabel: String {
        var parts = [StaffDaySelector.dateText(date)]
        if isToday { parts.insert("Today", at: 0) }
        if let dogCount {
            if !isOpen && dogCount == 0 {
                parts.append("closed")
            } else {
                parts.append(dogCount == 1 ? "1 dog" : "\(dogCount) dogs")
                if !isOpen { parts.append("closed") }
            }
        }
        return parts.joined(separator: ", ")
    }
}

enum StaffDiarySelector {
    // MARK: - Dates

    /// The Monday of the week holding `iso`.
    static func monday(of iso: String) -> String {
        DatePlanner.weekStart(iso)
    }

    /// Monday to Sunday of the week starting `monday`.
    static func weekDates(_ monday: String) -> [String] {
        (0..<7).map { StaffDaySelector.shift(monday, days: $0) }
    }

    /// "15 – 21 December", or "29 December – 4 January" across a month.
    static func weekTitle(_ monday: String) -> String {
        let sunday = StaffDaySelector.shift(monday, days: 6)
        let first = StaffDaySelector.dateText(monday)
        let last = StaffDaySelector.dateText(sunday)
        let firstParts = first.split(separator: " ")
        let lastParts = last.split(separator: " ")
        guard firstParts.count == 3, lastParts.count == 3 else { return "\(monday) – \(sunday)" }
        if firstParts[2] == lastParts[2] {
            return "\(firstParts[1]) – \(lastParts[1]) \(lastParts[2])"
        }
        return "\(firstParts[1]) \(firstParts[2]) – \(lastParts[1]) \(lastParts[2])"
    }

    // MARK: - The week strip

    static func strip(monday: String, week: StaffDiaryWeekRead?, now: Date) -> [StaffDiaryStripDay] {
        let today = StaffDayStack.londonDate(now)
        let usable = week?.monday == monday ? week : nil
        let bookings = usable.map { StaffDaySelector.bookings(from: StaffDayRead(bookings: $0.bookings, dogs: [], humans: [], setting: nil)) } ?? []
        return weekDates(monday).map { date in
            let parts = StaffDaySelector.tileParts(date)
            let setting = usable?.setting(for: date)
            return StaffDiaryStripDay(
                date: date,
                weekday: parts?.weekday ?? "",
                dayNumber: parts?.day ?? "",
                isToday: date == today,
                isOpen: StaffDaySelector.isOpen(
                    date: date,
                    setting: setting.map { StaffDaySettingRow(setting_date: $0.setting_date, is_open: $0.is_open) }
                ),
                dogCount: usable.map { _ in bookings.filter { $0.date == date && StaffDayStack.isCountable($0) }.count }
            )
        }
    }

    /// Three days in a row holding the chosen one, so no date is ever stepped over, closed
    /// or not. Monday to Wednesday share a view; a later day in the week comes last of three.
    static func threeDays(selected: String) -> [String] {
        daysShown(selected: selected, count: 3)
    }

    /// `count` days in a row holding the chosen one: three across the flat screen, two on the
    /// open screen held upright, one on a narrow screen. The same rule for each.
    static func daysShown(selected: String, count: Int) -> [String] {
        let monday = monday(of: selected)
        let offset = weekDates(monday).firstIndex(of: selected) ?? 0
        let start = StaffDaySelector.shift(monday, days: max(0, offset - (count - 1)))
        return (0..<count).map { StaffDaySelector.shift(start, days: $0) }
    }

    // MARK: - Upright screens

    /// From the foot of an upright Duo screen to just above the system's tab pill, which
    /// floats at the bottom right. Measured from a screenshot of the folded screen.
    static let tabPillReach: CGFloat = 196

    /// How a screen held upright is laid out, or nil where the grid isn't used: at the
    /// largest text, which needs the list, and on a screen wider than tall. With room, the
    /// day takes the top half and its two notes the bottom, as when half folded.
    static func uprightLayout(
        width: CGFloat, height: CGFloat, upperPane: Bool, accessibilityText: Bool
    ) -> StaffDiaryUpright? {
        guard !accessibilityText, width >= 300 else { return nil }
        if upperPane { return .halves }
        guard height > width else { return nil }
        return width >= 600 ? .halves : .dayOnly
    }

    // MARK: - Sharing the wide screen

    /// Which wide layout the screen's two columns can carry: three days across a flat screen,
    /// one thing each side of a fold, or neither (the list view), as at the largest text.
    static func wideLayout(
        left: CGFloat, right: CGFloat, gap: CGFloat, divided: Bool, accessibilityText: Bool
    ) -> (fitsThree: Bool, fold: StaffDiaryFold?) {
        guard !accessibilityText, left > 0, right > 0 else { return (false, nil) }
        if divided { return (false, StaffDiaryFold(left: left, right: right, gap: gap)) }
        return (left + gap + right >= 780, nil)
    }

    /// How wide the calendar, the day or days and the card are. Flat, the days have it all
    /// until a card takes two thirds. Half open, the two sides are the same width, the
    /// narrower side's, and meet at the fold: month and day, or day and card.
    static func panes(
        total: CGFloat, fold: StaffDiaryFold?, cardOpen: Bool, timeColumn: CGFloat = 0
    ) -> StaffDiaryPanes {
        if let fold {
            let side = min(fold.left, fold.right)
            return StaffDiaryPanes(
                leading: fold.left - side, calendar: cardOpen ? nil : side, days: side,
                card: cardOpen ? side : nil, spacing: fold.gap)
        }
        guard cardOpen else { return StaffDiaryPanes(leading: 0, calendar: nil, days: total, card: nil, spacing: 0) }
        // The day keeps the times beside it, so it takes them and a third of the rest.
        let third = timeColumn + ((total - timeColumn) / 3).rounded()
        return StaffDiaryPanes(leading: 0, calendar: nil, days: third, card: total - third, spacing: 0)
    }

    /// Shut all day with nobody on it, and known to be. A part closure, a day still holding
    /// bookings, or one whose settings couldn't be read is not this.
    static func isShut(_ day: StaffDiaryDay) -> Bool {
        !day.isOpen && !day.hasBookings && !day.settingsUnreadable
    }

    // MARK: - The silhouette in a shut day's column

    /// Where it sits, as shares of the column: how wide, and where its middle is.
    static let shutDayMark: (width: Double, x: Double, y: Double) = (0.9, 0.45, 0.74)

    // MARK: - Sliding a day up off its history

    /// How far up the day's sheet sits: following the finger, never past the top or below rest.
    static func historyLift(open: Bool, drag: CGFloat, height: CGFloat) -> CGFloat {
        min(max((open ? height : 0) - drag, 0), height)
    }

    /// Where the sheet settles when let go. A short or sideways movement changes nothing.
    static func historyOpen(afterDrag drag: CGSize, from open: Bool) -> Bool {
        guard abs(drag.height) > abs(drag.width) * 1.5, abs(drag.height) > 60 else { return open }
        return drag.height < 0
    }

    // MARK: - A day's history

    /// What has already happened to a day's bookings: dogs gone home, cancellations and
    /// no-shows. Only the gone-home dogs still hold their seats on the grid.
    static func history(_ day: StaffDiaryDay) -> [(title: String, rows: [StaffDayRow])] {
        let sections: [(String, [StaffDayRow])] = [
            ("Gone home", day.items.map(\.row).filter { $0.stage == .collected }),
            ("Cancelled", day.released.filter { $0.stage != .noShow }),
            ("Didn't show", day.released.filter { $0.stage == .noShow }),
        ]
        return sections.filter { !$0.1.isEmpty }.map { (title: $0.0, rows: $0.1) }
    }

    // MARK: - The times down the left

    /// The room the clock and menu pills keep at the right of a wide screen, mirrored on
    /// the left for the times. Never narrower than a time needs.
    static func timeColumnWidth(leadingSafeArea: CGFloat) -> CGFloat {
        max(56, 76 - leadingSafeArea)
    }

    // MARK: - The month beside the day

    /// The first of the month `months` away from the month holding `iso`.
    static func monthStart(_ iso: String, shiftedBy months: Int = 0) -> String {
        let parts = iso.split(separator: "-").compactMap { Int($0) }
        guard parts.count >= 2 else { return iso }
        let index = parts[0] * 12 + parts[1] - 1 + months
        return String(format: "%04d-%02d-01", index / 12, index % 12 + 1)
    }

    /// Every week, Monday to Sunday, that holds a day of the month holding `iso`.
    static func monthWeeks(_ iso: String) -> [[String]] {
        let first = monthStart(iso)
        let next = monthStart(iso, shiftedBy: 1)
        var start = monday(of: first)
        var weeks: [[String]] = []
        while start < next && weeks.count < 6 {
            weeks.append(weekDates(start))
            start = StaffDaySelector.shift(start, days: 7)
        }
        return weeks
    }

    // MARK: - The dog's card

    /// The labelled facts on the wide screen's card. Anything not recorded is left off.
    static func cardFacts(_ row: StaffDayRow) -> [(label: String, value: String)] {
        let booking = row.booking
        let service = StaffDayStack.serviceLabel(booking.service)
        var facts: [(String, String?)] = [
            ("Date", StaffDaySelector.dateText(booking.date)),
            ("Time", StaffDaySelector.timeText(row.time)),
            ("Breed", booking.breed),
            ("Size", booking.size.prefix(1).uppercased() + booking.size.dropFirst()),
            ("Groom", service.isEmpty ? booking.service : service),
            ("Add-ons", booking.addons.joined(separator: ", ")),
            ("Timing", row.timing.map { $0.prefix(1).uppercased() + $0.dropFirst() }),
            ("Price", row.usualPrice > 0 ? StaffCheckout.money(row.usualPrice) : nil),
            ("Deposit taken", row.depositPaid > 0 ? StaffCheckout.money(row.depositPaid) : nil),
            ("Still to pay", row.amountDue > 0 ? StaffCheckout.money(row.amountDue) : nil),
            ("Payment", booking.payment),
            ("Paid by", booking.paymentMethod),
        ]
        if row.stage == .noShow { facts.append(("Cancelled because", booking.cancelReason)) }
        return facts.compactMap { label, value in
            guard let value = value?.trimmingCharacters(in: .whitespacesAndNewlines), !value.isEmpty else { return nil }
            return (label, value)
        }
    }

    // MARK: - The wide grid's day

    /// The badge and card colour a booking box takes from its groom. Fixed hex values from
    /// the approved design, the same in light and dark. An unrecognised service is grey.
    static func cardStyle(service: String) -> (symbol: String, badge: String, face: String) {
        switch StaffDayStack.serviceLabel(service) {
        case "Full Groom": return ("scissors", "#FFAE00", StaffDiaryPalette.fullGroom)
        case "Bath & Brush": return ("bubbles.and.sparkles", "#FD2D3A", StaffDiaryPalette.bathBrush)
        case "Bath & De-shed": return ("wind", "#0977FB", StaffDiaryPalette.deShed)
        case "Puppy Groom": return ("pawprint.fill", "#129646", StaffDiaryPalette.puppy)
        default: return ("questionmark", "#76767C", StaffDiaryPalette.otherGroom)
        }
    }

    /// Red for the alerts the website lists as behaviour (`ALERT_OPTIONS`), amber for any
    /// other recorded warning, nothing where none is recorded. Breed never counts.
    static func warningLevel(_ facts: [String]) -> StaffDiaryWarning? {
        guard !facts.isEmpty else { return nil }
        let behaviour = ["Bites / Nips", "Reactive to dogs", "Kennel aggressive"]
        return facts.contains(where: behaviour.contains) ? .critical : .caution
    }

    /// The owner's surname, where a first name and a surname are both known.
    static func surname(of owner: String) -> String? {
        let words = owner.split(separator: " ")
        return words.count > 1 ? words.last.map(String.init) : nil
    }

    /// A half hour with nobody in it and every seat shut by a closure.
    static func isClosedRow(_ day: StaffDiaryDay, time: String) -> Bool {
        guard day.isOpen || day.hasBookings, let slot = day.slots.first(where: { $0.time == time }),
              !slot.seats.isEmpty else { return false }
        return slot.seats.allSatisfy { if case .blocked(.closed) = $0 { true } else { false } }
    }

    /// How many closed half hours run on from `time`, so one word covers them all. Nil
    /// where `time` is not the first of a run.
    static func closedRun(_ day: StaffDiaryDay, times: [String], from time: String) -> Int? {
        guard let start = times.firstIndex(of: time), isClosedRow(day, time: time) else { return nil }
        if start > 0 && isClosedRow(day, time: times[start - 1]) { return nil }
        return times[start...].prefix { isClosedRow(day, time: $0) }.count
    }

    /// Whether a free seat may be offered for booking. PostgreSQL still decides.
    static func offersBooking(_ day: StaffDiaryDay, slot: StaffDiarySlot) -> Bool {
        day.isOpen && !slot.isPast && !day.settingsUnreadable
    }

    /// The wide screen's rows: the salon's own day, 08:30 to 13:00, plus any other time that
    /// has a booking on one of the days showing, so no booking is ever left out.
    static func gridTimes(_ days: [StaffDiaryDay]) -> [String] {
        let booked = Set(days.flatMap { $0.slots.filter { !$0.items.isEmpty }.map(\.time) })
        return sharedTimes(days).filter { BookingSlots.canonical.contains($0) || booked.contains($0) }
    }

    /// Times staff added to a day that have room but no row, so the heading can name them.
    static func unshownOpenTimes(_ day: StaffDiaryDay, shown: [String]) -> [String] {
        day.isOpen ? day.slots.filter { !shown.contains($0.time) && $0.freeSeats > 0 && !$0.isPast }.map(\.time) : []
    }

    /// Where each closure's details are written: in its first closed seat on the grid. One
    /// with no closed seat showing is returned apart, to be written under the date instead.
    static func closureNotes(
        _ day: StaffDiaryDay, times: [String]
    ) -> (inGrid: [String: StaffDiaryClosure], elsewhere: [StaffDiaryClosure]) {
        var inGrid: [String: StaffDiaryClosure] = [:]
        var elsewhere: [StaffDiaryClosure] = []
        for closure in day.closures {
            let first = times.first { time in
                guard day.isOpen || day.hasBookings, closure.covers(time),
                      let slot = day.slots.first(where: { $0.time == time }) else { return false }
                return slot.seats.contains { if case .blocked(.closed) = $0 { true } else { false } }
            }
            if let first { inGrid[first] = closure } else { elsewhere.append(closure) }
        }
        return (inGrid, elsewhere)
    }

    // MARK: - Side by side

    /// A slot's seats as cells, joined only where the seating rules already say one thing
    /// fills both. No seat is ever dropped, so an over-full slot keeps every dog.
    static func cells(_ seats: [StaffDiarySeat]) -> [StaffDiaryCell] {
        var cells: [StaffDiaryCell] = []
        for seat in seats {
            if let last = cells.last, last.width == 1 {
                let joins = switch (last.seat, seat) {
                case (.booking(let item), .reserved(let id, _)): item.id == id
                case (.blocked(let first), .blocked(let second)): first == second
                default: false
                }
                if joins {
                    cells[cells.count - 1] = StaffDiaryCell(seat: last.seat, width: 2)
                    continue
                }
            }
            cells.append(StaffDiaryCell(seat: seat, width: 1))
        }
        return cells
    }

    /// Every time on any of the days, so one row means one time all the way across.
    static func sharedTimes(_ days: [StaffDiaryDay]) -> [String] {
        Set(days.flatMap { $0.slots.map(\.time) }).sorted {
            (StaffDayStack.slotMinutes($0) ?? Int.max) < (StaffDayStack.slotMinutes($1) ?? Int.max)
        }
    }

    // MARK: - One day

    static func day(week: StaffDiaryWeekRead, date: String, now: Date) -> StaffDiaryDay {
        let read = week.dayRead(for: date)
        let setting = week.setting(for: date)
        let bookings = StaffDaySelector.bookings(from: read).filter { $0.date == date }
        let clock = StaffDayStack.londonClock(now)
        let isToday = date == clock.date

        // Today's rows, so a dog reads the same on both tabs, plus the dogs gone home,
        // which Today moves off its stack but the Diary keeps in their seat.
        var rows: [String: StaffDayRow] = [:]
        for row in StaffDayStack.build(bookings: bookings, date: date, now: now) {
            rows[row.id] = row
        }
        for booking in bookings where booking.status == StaffDayStack.completed {
            rows[booking.id] = plainRow(booking)
        }
        for id in rows.keys {
            guard var row = rows[id] else { continue }
            let pricing = StaffCheckout.computePricing(for: row.booking, configPricing: read.configPricing)
            row.amountDue = pricing.amountDue
            row.usualPrice = pricing.subtotal
            row.depositPaid = pricing.depositPaid
            rows[id] = row
        }

        let seated = bookings.filter(StaffDayStack.isCountable)
        let groups = groupPlaces(seated)
        func item(_ booking: StaffBooking) -> StaffDiaryItem? {
            guard let row = rows[booking.id] else { return nil }
            let place = groups[booking.id] ?? (1, 1)
            return StaffDiaryItem(row: row, groupSize: place.size, groupPosition: place.position)
        }

        let grid = BookingSlots.grid(extras: setting?.extra_slots ?? [])
        let gridSet = Set(grid)
        let engineBookings = seated.map { EngineBooking(slot: String($0.slot.prefix(5)), size: DogSize(rawValue: $0.size.lowercased()) ?? .small) }
        let closures = setting?.closures ?? []

        let slots = grid.map { time -> StaffDiarySlot in
            let closure = closures.first { $0.covers(time) }
            let states = CapacityEngine.seatStates(
                engineBookings,
                slot: time,
                activeSlots: grid,
                overrides: setting?.seatOverrides(for: time) ?? [:]
            )
            let seats: [StaffDiarySeat] = states.compactMap { state in
                switch state {
                case .booking(let index):
                    return item(seated[index]).map(StaffDiarySeat.booking)
                case .reserved(let index):
                    return .reserved(bookingId: seated[index].id, dogName: StaffDaySelector.dogName(seated[index]))
                case .available(let opened):
                    return .free(staffOpened: opened)
                case .blocked(let staff, let early):
                    if staff { return .blocked(closure.map { .closed(nonEmpty($0.reason)) } ?? .staff) }
                    return .blocked(early ? .earlyClose : .limit)
                }
            }
            let start = StaffDayStack.slotMinutes(time) ?? 0
            return StaffDiarySlot(
                time: time,
                seats: seats,
                isExtra: !BookingSlots.canonical.contains(time),
                isPast: date < clock.date || (isToday && clock.minutesOfDay >= start + slotLength),
                isNow: isToday && clock.minutesOfDay >= start && clock.minutesOfDay < start + slotLength,
                closure: closure,
                freeSeats: seats.filter { if case .free = $0 { true } else { false } }.count
            )
        }

        let otherTimes = seated
            .enumerated()
            .filter { !gridSet.contains(String($0.element.slot.prefix(5))) }
            .sorted { lhs, rhs in
                let a = StaffDayStack.slotMinutes(lhs.element.slot) ?? Int.max
                let b = StaffDayStack.slotMinutes(rhs.element.slot) ?? Int.max
                return a != b ? a < b : lhs.offset < rhs.offset
            }
            .compactMap { item($0.element) }

        let noShows = bookings.filter(StaffDayStack.isConfirmedNoShow).map { rows[$0.id] ?? plainRow($0) }
        let released = (StaffDayStack.cancelledRows(bookings: bookings, date: date) + noShows)
            .enumerated()
            .sorted { lhs, rhs in
                let a = StaffDayStack.slotMinutes(lhs.element.booking.slot) ?? Int.max
                let b = StaffDayStack.slotMinutes(rhs.element.booking.slot) ?? Int.max
                return a != b ? a < b : lhs.offset < rhs.offset
            }
            .map(\.element)

        return StaffDiaryDay(
            date: date,
            isToday: isToday,
            isPast: date < clock.date,
            isOpen: StaffDaySelector.isOpen(date: date, setting: read.setting),
            slots: slots,
            otherTimes: otherTimes,
            released: released,
            dogCount: seated.count,
            goneHome: seated.filter { $0.status == StaffDayStack.completed }.count,
            closures: closures,
            settingsUnreadable: setting?.unreadable == true
        )
    }

    /// A half hour, the length of one slot.
    static let slotLength = 30

    // MARK: - Words on screen

    /// "6 dogs · 3 free seats", "1 dog · 2 gone home", "No dogs booked", "Closed".
    static func summary(_ day: StaffDiaryDay) -> String {
        if !day.isOpen && !day.hasBookings { return "Salon closed" }
        var parts = [day.dogCount == 0 ? "No dogs booked" : (day.dogCount == 1 ? "1 dog" : "\(day.dogCount) dogs")]
        if day.goneHome > 0 { parts.append("\(day.goneHome) gone home") }
        if day.isOpen && !day.isPast {
            let free = day.slots.filter { !$0.isPast }.reduce(0) { $0 + $1.freeSeats }
            parts.append(free == 1 ? "1 free seat" : "\(free) free seats")
        }
        if !day.isOpen { parts.append("salon closed") }
        return parts.joined(separator: " · ")
    }

    /// "Closed 12:00 to 13:00 · Vet run".
    static func closureText(_ closure: StaffDiaryClosure) -> String {
        let from = closure.from.map { String($0.prefix(5)) } ?? "?"
        let to = closure.to.map { String($0.prefix(5)) } ?? "?"
        let base = "Closed \(from) to \(to)"
        guard let reason = nonEmpty(closure.reason) else { return base }
        return "\(base) · \(reason)"
    }

    // MARK: - The selected day's controls

    /// What staff have set for one day, as lines to read. Empty when nothing is set.
    static func settingLines(_ day: StaffDiaryDay) -> [String] {
        var lines = day.closures.map(closureText)
        for slot in day.slots {
            let blocked = slot.seats.filter { $0 == .blocked(.staff) && slot.closure == nil }.count
            if blocked > 0 { lines.append("\(slot.time) · \(blocked == 1 ? "1 seat" : "\(blocked) seats") blocked") }
        }
        let extra = day.slots.filter(\.isExtra).map(\.time)
        if !extra.isEmpty { lines.append("Extra times: \(extra.joined(separator: ", "))") }
        return lines
    }

    /// The times still to come that have a free seat. None on a shut day.
    static func openTimes(_ day: StaffDiaryDay) -> [String] {
        guard day.isOpen else { return [] }
        return day.slots.filter { !$0.isPast && $0.freeSeats > 0 }.map {
            "\($0.time) · \($0.freeSeats == 1 ? "1 seat" : "\($0.freeSeats) seats") free"
        }
    }

    /// What a closed box says: that it is closed and why. When is where it sits on the grid,
    /// and `closureText` says it aloud.
    static func closedBoxText(_ closure: StaffDiaryClosure?) -> String {
        guard let reason = closure.flatMap({ nonEmpty($0.reason) }) else { return "Closed" }
        return "Closed · \(reason)"
    }

    /// The words for a seat that holds no dog.
    static func seatText(_ seat: StaffDiarySeat) -> String {
        switch seat {
        case .booking(let item): StaffDaySelector.dogName(item.row.booking)
        case .reserved(_, let dogName): "\(dogName) (large)"
        case .free(let opened): opened ? "Free (opened)" : "Free"
        case .blocked(let block):
            switch block {
            case .staff: "Blocked"
            case .closed: "Closed"
            case .limit: "No seat (2-2-1)"
            case .earlyClose: "No seat (early close)"
            }
        }
    }

    /// "Visit 1 of 2" for a dog that came with others; nil when alone.
    static func groupText(_ item: StaffDiaryItem) -> String? {
        item.groupSize > 1 ? "\(item.groupPosition) of \(item.groupSize)" : nil
    }

    /// Everything a slot says, for VoiceOver: time, how full, then each seat.
    static func accessibilityLabel(_ slot: StaffDiarySlot) -> String {
        var parts = [slot.time, slot.seatWord]
        if slot.isNow { parts.append("now") }
        if let closure = slot.closure { parts.append(closureText(closure)) }
        return parts.joined(separator: ", ")
    }

    // MARK: - Helpers

    /// A booking's place in its visit: dogs sharing a `group_id`, in appointment order.
    private static func groupPlaces(_ bookings: [StaffBooking]) -> [String: (size: Int, position: Int)] {
        var byGroup: [String: [StaffBooking]] = [:]
        for booking in bookings {
            guard let group = booking.groupId else { continue }
            byGroup[group, default: []].append(booking)
        }
        var places: [String: (size: Int, position: Int)] = [:]
        for members in byGroup.values where members.count > 1 {
            let ordered = members.enumerated().sorted { lhs, rhs in
                let a = StaffDayStack.slotMinutes(lhs.element.slot) ?? Int.max
                let b = StaffDayStack.slotMinutes(rhs.element.slot) ?? Int.max
                return a != b ? a < b : lhs.offset < rhs.offset
            }
            for (position, entry) in ordered.enumerated() {
                places[entry.element.id] = (members.count, position + 1)
            }
        }
        return places
    }

    /// A row with no timing line: a dog gone home, or a no-show on another day.
    private static func plainRow(_ booking: StaffBooking) -> StaffDayRow {
        StaffDayRow(
            id: booking.id,
            booking: booking,
            stage: StaffDayStack.stage(of: booking),
            time: booking.slot.isEmpty ? nil : booking.slot,
            subtitle: StaffDayStack.subtitle(breed: booking.breed, service: booking.service),
            timing: nil,
            urgent: false,
            readyOverdue: false,
            countdown: false,
            tone: StaffDayStack.tone(for: booking),
            safety: StaffDayStack.orderSafetyFacts(booking.safetyFacts)
        )
    }

    private static func nonEmpty(_ value: String?) -> String? {
        guard let value, !value.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return nil }
        return value
    }
}
