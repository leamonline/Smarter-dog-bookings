import Foundation
import Supabase

/// Reads for the customer Home screen. Row Level Security returns only this
/// customer's dogs and bookings, so there is no human id to send. Reads only:
/// nothing here inserts or updates a booking.
final class SupabaseHomeClient: SalonHomeClient, Sendable {
    private let supabase: SupabaseClient

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    static let shared: SupabaseHomeClient? = SalonClient.shared.map(SupabaseHomeClient.init)

    func loadHome() async throws -> (bookings: [BookingRow], dogs: [DogRow]) {
        // The salon's own date, so a visit this evening is still "today".
        let today = HomeSelector.londonDate(Date())
        let earliest = Self.daysBefore(today, days: 180)
        async let dogs: [DogRow] = supabase
            .from("customer_dogs")
            .select("id,name,breed,size,photo_path")
            .execute()
            .value
        async let bookings: [BookingRow] = supabase
            .from("customer_bookings")
            .select("id,booking_date,slot,service,status,dog_id,group_id")
            .gte("booking_date", value: earliest)
            .order("booking_date")
            .order("slot")
            .execute()
            .value
        return try await (bookings: bookings, dogs: dogs)
    }

    func loadPickupOffsetMinutes() async -> Int? {
        struct Row: Decodable { var default_pickup_offset: Int? }
        do {
            let rows: [Row] = try await supabase
                .from("salon_config")
                .select("default_pickup_offset")
                .limit(1)
                .execute()
                .value
            return rows.first?.default_pickup_offset
        } catch {
            return nil
        }
    }

    /// `yyyy-MM-dd`, that many London days before `iso`.
    private static func daysBefore(_ iso: String, days: Int) -> String {
        let pieces = iso.split(separator: "-").compactMap { Int($0) }
        guard pieces.count == 3 else { return iso }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        guard let date = calendar.date(from: DateComponents(year: pieces[0], month: pieces[1], day: pieces[2])),
              let earlier = calendar.date(byAdding: .day, value: -days, to: date) else { return iso }
        return HomeSelector.isoDate(earlier, in: calendar)
    }
}
