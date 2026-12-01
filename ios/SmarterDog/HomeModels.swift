import Foundation

// What the customer Home screen shows: upcoming grooms and their dogs.
// Pure Foundation, no UI and no Supabase, so Linux CI can test it.
// Reads only. Booking writes are not part of this file.

/// One row of `dogs`, as Row Level Security returns it for this customer.
struct DogRow: Decodable, Equatable, Sendable {
    var id: String
    var name: String?
    var breed: String?
    var size: String?
    var photo_path: String?
}

/// One row of `bookings`, as Row Level Security returns it for this customer.
struct BookingRow: Decodable, Equatable, Sendable {
    var id: String
    var booking_date: String
    var slot: String
    var service: String?
    var status: String?
    var dog_id: String?
    /// Shared by the dogs booked together for one visit. Cancelling one cancels them all.
    var group_id: String? = nil
}

struct DogSummary: Identifiable, Equatable, Sendable {
    let id: String
    let name: String
    let breed: String
    /// "S", "M" or "L". Only Large is styled differently on screen. Nil until staff confirm it.
    let sizeLetter: String?
    /// Path in the private `dog-photos` bucket, or nil.
    let photoPath: String?
}

struct UpcomingGroom: Identifiable, Equatable, Sendable {
    let id: String
    /// The dog this visit is for, when the booking names one.
    let dogId: String?
    let dogName: String
    let service: String
    /// For example "Tuesday 1 December".
    let dateText: String
    /// For example "Drop off 09:30".
    let timeText: String
    /// Plain words for the customer. The same words the dashboard uses.
    let statusText: String
    let isToday: Bool
    /// `yyyy-MM-dd`, for the calendar event.
    let bookingDateISO: String
    /// "09:30".
    let slot: String
    let sizeLetter: String?
    let photoPath: String?
    /// Set when this visit can be cancelled online. The Cancel button is shown only where the app
    /// is allowed to send (`CustomerHomeView`'s cancel client), never from this alone.
    var cancelTarget: CancelTarget? = nil
}

struct PastVisit: Identifiable, Equatable, Sendable {
    let id: String
    let dogName: String
    let service: String
    /// For example "11 November".
    let dateText: String
    let mascot: String?
    /// Guide price for the dog's confirmed size, or nil when the size is unknown.
    let priceText: String?
}

struct HomeSnapshot: Equatable, Sendable {
    var upcoming: [UpcomingGroom]
    var dogs: [DogSummary]
    var past: [PastVisit] = []
}

/// The salon's own booking states. Values mirror the database check constraint.
enum BookingStatusName {
    static let booked = "Booked"
    static let reconfirmed = "Reconfirmed"
    static let arrived = "Arrived"
    static let ready = "Ready for collection"
    static let completed = "Completed"
    static let cancelled = "Cancelled"
    static let noShow = "No-show"

    /// A visit still ahead of the customer, or happening now.
    static let live: Set<String> = [booked, reconfirmed, arrived, ready]
}

/// Which mascot belongs to which bookable service. Walk-in services are not
/// booked, so they have no entry. Names are the asset catalogue image sets.
enum ServiceMascot {
    static func assetName(forService service: String) -> String? {
        switch BookingService.fromDatabase(service) {
        case .fullGroom: "MascotFullGroom"
        case .bathAndBrush: "MascotBathBrush"
        case .bathAndDeshed: "MascotBathDeshed"
        case .puppyGroom: "MascotPuppyGroom"
        case nil: nil
        }
    }
}

enum HomeSelector {
    static let london = TimeZone(identifier: "Europe/London")!

    /// Today's date in Europe/London as `yyyy-MM-dd`. The salon's day, not the phone's.
    static func londonDate(_ now: Date) -> String {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = london
        let parts = calendar.dateComponents([.year, .month, .day], from: now)
        return String(format: "%04d-%02d-%02d", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0)
    }

    /// A date as `yyyy-MM-dd` in the given calendar.
    static func isoDate(_ date: Date, in calendar: Calendar) -> String {
        let parts = calendar.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0)
    }

    /// "2026-12-01" becomes "Tuesday 1 December". Anything unreadable is returned as given.
    static func dateText(_ iso: String, withYear: Bool = false) -> String {
        let pieces = iso.split(separator: "-").compactMap { Int($0) }
        guard pieces.count == 3 else { return iso }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        guard let date = calendar.date(from: DateComponents(
            year: pieces[0], month: pieces[1], day: pieces[2], hour: 12
        )) else { return iso }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = TimeZone(secondsFromGMT: 0)
        formatter.dateFormat = withYear ? "EEEE d MMMM yyyy" : "EEEE d MMMM"
        return formatter.string(from: date)
    }

    /// Slots are stored as "09:30" or "09:30:00". Show "09:30".
    static func timeText(_ slot: String) -> String {
        String(slot.prefix(5))
    }

    static func sizeLetter(_ size: String?) -> String? {
        switch size?.lowercased() {
        case "small": "S"
        case "medium": "M"
        case "large": "L"
        default: nil
        }
    }

    static func dogs(from rows: [DogRow]) -> [DogSummary] {
        rows
            .map { row in
                DogSummary(
                    id: row.id,
                    name: nonEmpty(row.name) ?? "Your dog",
                    breed: nonEmpty(row.breed) ?? "",
                    sizeLetter: sizeLetter(row.size),
                    photoPath: nonEmpty(row.photo_path)
                )
            }
            .sorted { $0.name.localizedCaseInsensitiveCompare($1.name) == .orderedAscending }
    }

    /// Visits from today onwards that are still live, soonest first.
    /// Cancelled, completed and no-show visits are not "upcoming".
    static func upcoming(from bookings: [BookingRow], dogs: [DogRow], now: Date) -> [UpcomingGroom] {
        let today = londonDate(now)
        let names = Dictionary(uniqueKeysWithValues: dogs.map { ($0.id, nonEmpty($0.name) ?? "Your dog") })
        return bookings
            .filter { $0.booking_date >= today && BookingStatusName.live.contains(effectiveStatus($0.status)) }
            .filter { !CustomerFeature.isNailTrim($0.service) }
            .sorted { ($0.booking_date, $0.slot) < ($1.booking_date, $1.slot) }
            .map { row in
                let dog = row.dog_id.flatMap { id in dogs.first { $0.id == id } }
                return UpcomingGroom(
                    id: row.id,
                    dogId: row.dog_id,
                    dogName: row.dog_id.flatMap { names[$0] } ?? "Your dog",
                    service: BookingService.displayName(for: row.service),
                    dateText: dateText(row.booking_date),
                    timeText: "Drop off \(timeText(row.slot))",
                    statusText: effectiveStatus(row.status),
                    isToday: row.booking_date == today,
                    bookingDateISO: row.booking_date,
                    slot: timeText(row.slot),
                    sizeLetter: sizeLetter(dog?.size),
                    photoPath: storedPath(dog?.photo_path),
                    cancelTarget: cancelTarget(for: row, in: bookings, names: names, now: now)
                )
            }
    }

    /// Completed visits up to and including today, newest first. A groom finished
    /// today is no longer upcoming, so it stays on the past list the same day.
    /// Nail trims are walk-in only and are left out.
    static func pastVisits(from bookings: [BookingRow], dogs: [DogRow], now: Date) -> [PastVisit] {
        let today = londonDate(now)
        let names = Dictionary(uniqueKeysWithValues: dogs.map { ($0.id, nonEmpty($0.name) ?? "Your dog") })
        return bookings
            .filter { $0.booking_date <= today && effectiveStatus($0.status) == BookingStatusName.completed }
            .filter { !CustomerFeature.isNailTrim($0.service) }
            .sorted { ($0.booking_date, $0.slot) > ($1.booking_date, $1.slot) }
            .map { row in
                let dog = row.dog_id.flatMap { id in dogs.first { $0.id == id } }
                let letter = sizeLetter(dog?.size)
                return PastVisit(
                    id: row.id,
                    dogName: row.dog_id.flatMap { names[$0] } ?? "Your dog",
                    service: BookingService.displayName(for: row.service),
                    dateText: dayMonth(row.booking_date),
                    mascot: ServiceMascot.assetName(forService: row.service ?? ""),
                    priceText: guidePrice(service: row.service, sizeLetter: letter)
                )
            }
    }

    /// "11 November".
    static func dayMonth(_ iso: String) -> String {
        let pieces = iso.split(separator: "-").compactMap { Int($0) }
        guard pieces.count == 3 else { return iso }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        guard let date = calendar.date(from: DateComponents(
            year: pieces[0], month: pieces[1], day: pieces[2], hour: 12
        )) else { return iso }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = TimeZone(secondsFromGMT: 0)
        formatter.dateFormat = "d MMMM"
        return formatter.string(from: date)
    }

    /// Guide price for a confirmed size, with no "from". Nil when the size or service is unknown.
    static func guidePrice(service: String?, sizeLetter letter: String?) -> String? {
        guard let service = BookingService.fromDatabase(service),
              let size = dogSize(letter),
              let pence = service.pricePence(for: size) else { return nil }
        return BookingService.formatPounds(pence)
    }

    static func dogSize(_ letter: String?) -> DogSize? {
        switch letter {
        case "S": .small
        case "M": .medium
        case "L": .large
        default: nil
        }
    }

    /// The visit this row belongs to, when it can be cancelled online. Whether the salon allows
    /// online cancellation is not read here: the server refuses with `SDC01` if it does not, and
    /// the sheet then shows the website's words for that.
    static func cancelTarget(for row: BookingRow, in bookings: [BookingRow], names: [String: String], now: Date) -> CancelTarget? {
        let visit = BookingCancel.visit(of: row, in: bookings)
        guard BookingCancel.canCancel(visit: visit, allowCancellations: nil, now: now) else { return nil }
        let earliest = visit.map { timeText($0.slot) }.min() ?? timeText(row.slot)
        return CancelTarget(
            id: row.id,
            dogNames: visit.map { $0.dog_id.flatMap { names[$0] } ?? "Your dog" },
            whenText: "\(dateText(row.booking_date)) at \(earliest)"
        )
    }

    /// The database treats a missing status as Booked (`booking_occupies_seat` does
    /// `coalesce(status, 'Booked')`) and so does the website. A blank one is the same.
    static func effectiveStatus(_ status: String?) -> String {
        guard let trimmed = status?.trimmingCharacters(in: .whitespacesAndNewlines), !trimmed.isEmpty else {
            return BookingStatusName.booked
        }
        return trimmed
    }

    static func snapshot(bookings: [BookingRow], dogs: [DogRow], now: Date) -> HomeSnapshot {
        HomeSnapshot(
            upcoming: upcoming(from: bookings, dogs: dogs, now: now),
            dogs: Self.dogs(from: dogs),
            past: pastVisits(from: bookings, dogs: dogs, now: now)
        )
    }

    private static func nonEmpty(_ text: String?) -> String? {
        guard let trimmed = text?.trimmingCharacters(in: .whitespacesAndNewlines), !trimmed.isEmpty else {
            return nil
        }
        return trimmed
    }

    private static func storedPath(_ text: String?) -> String? {
        nonEmpty(text)
    }
}

/// What the Home screen asks the salon. The iPhone app uses Supabase. Tests use a stand-in.
protocol SalonHomeClient: Sendable {
    func loadHome() async throws -> (bookings: [BookingRow], dogs: [DogRow])
    /// `salon_config.default_pickup_offset`, in minutes. Nil when it cannot be read.
    func loadPickupOffsetMinutes() async -> Int?
}

extension SalonHomeClient {
    func loadPickupOffsetMinutes() async -> Int? { nil }
}

enum VisitTiming {
    /// "12:30" when the drop-off plus the salon's pickup offset is known.
    static func readyClock(slot: String, offsetMinutes: Int?) -> String? {
        guard let offsetMinutes, offsetMinutes > 0 else { return nil }
        let parts = slot.prefix(5).split(separator: ":").compactMap { Int($0) }
        guard parts.count == 2 else { return nil }
        let total = parts[0] * 60 + parts[1] + offsetMinutes
        return String(format: "%02d:%02d", (total / 60) % 24, total % 60)
    }

    /// Drop-off and collection in Europe/London. The end is the pickup offset, or 60 minutes
    /// when the salon offset has not been read, so the calendar event has an end.
    static func interval(dateISO: String, slot: String, offsetMinutes: Int?) -> (start: Date, end: Date)? {
        let day = dateISO.split(separator: "-").compactMap { Int($0) }
        let time = slot.prefix(5).split(separator: ":").compactMap { Int($0) }
        guard day.count == 3, time.count == 2 else { return nil }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Europe/London") ?? .current
        guard let start = calendar.date(from: DateComponents(
            year: day[0], month: day[1], day: day[2], hour: time[0], minute: time[1]
        )) else { return nil }
        let minutes = (offsetMinutes ?? 0) > 0 ? offsetMinutes! : 60
        guard let end = calendar.date(byAdding: .minute, value: minutes, to: start) else { return nil }
        return (start, end)
    }
}

enum SalonPlace {
    static let name = "Smarter Dog Grooming"
    static let address = "183 Kings Road, Ashton-under-Lyne"
}
