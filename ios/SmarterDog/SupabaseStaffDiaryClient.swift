import Foundation
import Supabase

/// The staff Diary's week read. The same tables, columns and Row Level Security
/// (`is_staff()`) as the Today read and the staff website's calendar, over seven days
/// instead of one: four reads in two rounds, never one per booking.
extension SupabaseStaffDayClient: StaffDiaryClient {
    func loadWeek(_ monday: String) async throws -> StaffDiaryWeekRead {
        let sunday = StaffDaySelector.shift(monday, days: 6)
        async let bookingRows: [StaffBookingRow] = supabase
            .from("bookings")
            .select(StaffBookingRow.select)
            .gte("booking_date", value: monday)
            .lte("booking_date", value: sunday)
            .order("booking_date")
            .order("slot")
            .execute()
            .value
        async let settingRows: [StaffDiaryDaySettingRow] = supabase
            .from("day_settings")
            .select(StaffDiaryDaySettingRow.select)
            .gte("setting_date", value: monday)
            .lte("setting_date", value: sunday)
            .execute()
            .value
        async let configRows: [StaffSalonConfigRow]? = try? supabase
            .from("salon_config")
            .select("pricing")
            .limit(1)
            .execute()
            .value

        let bookings = try await bookingRows
        let dogIDs = Array(Set(bookings.compactMap(\.dog_id))).sorted()
        let dogs: [StaffDogRow] = dogIDs.isEmpty ? [] : try await supabase
            .from("dogs")
            .select(StaffDogRow.select)
            .in("id", values: dogIDs)
            .execute()
            .value
        let humanIDs = Array(Set(dogs.compactMap(\.human_id))).sorted()
        let humans: [StaffHumanRow] = humanIDs.isEmpty ? [] : try await supabase
            .from("humans")
            .select(StaffHumanRow.select)
            .in("id", values: humanIDs)
            .execute()
            .value
        return StaffDiaryWeekRead(
            monday: monday,
            bookings: bookings,
            dogs: dogs,
            humans: humans,
            settings: try await settingRows,
            configPricing: await configRows?.first?.pricing
        )
    }
}
