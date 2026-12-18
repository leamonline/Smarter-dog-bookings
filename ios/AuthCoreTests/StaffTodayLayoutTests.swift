import XCTest
@testable import AuthCore

/// The staff Today screen's summary cards, title and row circles: the decisions
/// behind the Health-style summary and the Reminders-style list.
final class StaffTodayLayoutTests: XCTestCase {
    private let tuesday10am = StaffDayStack.parseTimestamp("2026-11-24T10:00:00Z")!

    private func row(_ id: String, dog: String, status: String, slot: String = "09:00") -> StaffBookingRow {
        StaffBookingRow(
            id: id, booking_date: "2026-11-24", slot: slot, service: "full-groom", status: status,
            cancel_reason: status == "No-show" ? "No-show" : nil, dog_id: dog,
            checked_in_at: nil, ready_at: nil, completed_at: nil,
            reminder_confirmed_at: nil, reminder_confirmed_source: nil, confirmation_channel: nil,
            notes: nil, dog_name_snapshot: nil, breed_snapshot: nil, owner_name_snapshot: nil,
            group_id: nil, notification_log: nil
        )
    }

    private func snapshot(_ bookings: [StaffBookingRow]) -> StaffDaySnapshot {
        let dogs = bookings.compactMap(\.dog_id).map {
            StaffDogRow(id: $0, name: $0.capitalized, breed: "Cockapoo", human_id: "h1", alerts: nil, is_pregnant: false)
        }
        let read = StaffDayRead(
            bookings: bookings,
            dogs: dogs,
            humans: [StaffHumanRow(id: "h1", name: "Sam", surname: "Taylor", phone: "07700 900123")],
            setting: StaffDaySettingRow(setting_date: "2026-11-24", is_open: true)
        )
        return StaffDaySelector.snapshot(read: read, date: "2026-11-24", now: tuesday10am)
    }

    private func mixedDay() -> StaffDaySnapshot {
        snapshot([
            row("b1", dog: "biscuit", status: "Ready for collection", slot: "08:30"),
            row("b2", dog: "luna", status: "Arrived"),
            row("b3", dog: "ziggy", status: "Arrived"),
            row("b4", dog: "pepper", status: "Booked", slot: "10:30"),
            row("b5", dog: "teddy", status: "Completed", slot: "08:30"),
            row("b6", dog: "max", status: "Cancelled", slot: "11:30"),
            row("b7", dog: "rolo", status: "No-show", slot: "09:30"),
        ])
    }

    // MARK: - Summary cards

    func testTheSummaryCountsEachStageOnce() {
        let day = mixedDay()
        let summary = StaffTodayLayout.summary(day)
        XCTAssertEqual(summary.inSalon, 2)
        XCTAssertEqual(summary.ready, 1)
        XCTAssertEqual(summary.goneHome, 1)
        XCTAssertEqual(summary.dogs, day.dogCount, "the Dogs card is the day's own count, not a recount")
    }

    func testToGoLeavesOutNoShowsAndFinishedDogs() {
        // Biscuit, Luna, Ziggy and Pepper are still to finish; Rolo didn't show.
        XCTAssertEqual(StaffTodayLayout.toGo(mixedDay()), 4)
    }

    // MARK: - Title

    func testTodaySaysTodayWithTheDateAbove() {
        let title = StaffTodayLayout.title("2026-12-02", isToday: true)
        XCTAssertEqual(title.title, "Today")
        XCTAssertEqual(title.subtitle, "Wednesday 2 December")
    }

    func testAnotherDaySaysItsWeekdaySoItIsNeverMistakenForToday() {
        let title = StaffTodayLayout.title("2026-12-02", isToday: false)
        XCTAssertEqual(title.title, "Wednesday")
        XCTAssertEqual(title.subtitle, "2 December")
    }

    // MARK: - The circle

    func testTheCircleDoesTheOneNextStep() throws {
        let day = mixedDay()
        func action(_ id: String) -> StaffTodayLayout.CircleAction? {
            day.rows.first { $0.id == id }.flatMap { StaffTodayLayout.circleAction(for: $0, canWrite: true) }
        }
        XCTAssertEqual(action("b4"), .move(.checkIn), "not here yet: Check in")
        XCTAssertEqual(action("b2"), .move(.ready), "in the salon: Mark ready")
        XCTAssertEqual(action("b1"), .openCheckout, "ready: check-out takes a payment, so it opens the dog")
        XCTAssertNil(action("b7"), "a no-show is only restored from the sheet, on purpose")
    }

    func testTheCircleIsOnlyAPictureWithoutWriteAccess() throws {
        let pepper = try XCTUnwrap(mixedDay().rows.first { $0.id == "b4" })
        XCTAssertNil(StaffTodayLayout.circleAction(for: pepper, canWrite: false))
    }

    func testTheCircleSaysWhatItDoes() {
        XCTAssertEqual(StaffTodayLayout.circleLabel(.move(.checkIn), dogName: "Pepper"), "Check in Pepper")
        XCTAssertEqual(StaffTodayLayout.circleLabel(.move(.ready), dogName: "Luna"), "Mark Luna ready")
        XCTAssertEqual(StaffTodayLayout.circleLabel(.openCheckout, dogName: "Biscuit"), "Check out Biscuit")
    }

    func testEachStageHasItsOwnMark() {
        XCTAssertEqual(StaffTodayLayout.mark(for: .booked), .notHere)
        XCTAssertEqual(StaffTodayLayout.mark(for: .inSalon), .inSalon)
        XCTAssertEqual(StaffTodayLayout.mark(for: .ready), .ready)
        XCTAssertEqual(StaffTodayLayout.mark(for: .collected), .collected)
        XCTAssertEqual(StaffTodayLayout.mark(for: .noShow), .off)
    }
}
