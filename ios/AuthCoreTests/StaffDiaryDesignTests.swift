import XCTest
@testable import AuthCore

/// The presentation rules behind the wide Diary: warning urgency, money owed, the closed
/// stretch written once, and when a free seat may be offered.
final class StaffDiaryDesignTests: XCTestCase {
    /// 10:05 in London on 29 December 2026.
    private let morning = Date(timeIntervalSince1970: 1_798_538_700)

    private func row(required: Bool?, received: String? = nil, payment: String? = nil,
                     status: String = "Booked") -> StaffBookingRow {
        StaffBookingRow(
            id: "b", booking_date: "2026-12-29", slot: "09:00", service: "puppy-groom", status: status,
            cancel_reason: nil, dog_id: "d", checked_in_at: nil, ready_at: nil, completed_at: nil,
            reminder_confirmed_at: nil, confirmation_channel: nil, notes: nil, dog_name_snapshot: "Pip",
            breed_snapshot: "Shih Tzu", owner_name_snapshot: "Ellie Brooks", group_id: nil,
            payment: payment, deposit_required: required, deposit_received_at: received,
            notification_log: [])
    }

    private func due(_ row: StaffBookingRow) throws -> Bool {
        let read = StaffDayRead(bookings: [row], dogs: [], humans: [], setting: nil)
        return try XCTUnwrap(StaffDaySelector.bookings(from: read).first).awaitingDeposit
    }

    func testMoneyIsOnlyDueWhereTheDatabaseSaysADepositIsRequiredAndUnsettled() throws {
        XCTAssertTrue(try due(row(required: true)))
        XCTAssertTrue(try due(row(required: true, payment: "Due at Pick-up")))
        XCTAssertFalse(try due(row(required: nil)))
        XCTAssertFalse(try due(row(required: false)))
        XCTAssertFalse(try due(row(required: true, received: "2026-12-01T10:00:00Z")))
        XCTAssertFalse(try due(row(required: true, payment: "Deposit Paid")))
        XCTAssertFalse(try due(row(required: true, payment: "Paid in Full")))
        XCTAssertFalse(try due(row(required: true, status: "Cancelled")))
    }

    func testBehaviourAlertsAreRedAndOtherRecordedWarningsAmber() {
        XCTAssertNil(StaffDiarySelector.warningLevel([]))
        XCTAssertEqual(StaffDiarySelector.warningLevel(["Sensitive paws"]), .caution)
        XCTAssertEqual(StaffDiarySelector.warningLevel(["Pregnant"]), .caution)
        XCTAssertEqual(StaffDiarySelector.warningLevel(["Sensitive paws", "Kennel aggressive"]), .critical)
        XCTAssertEqual(StaffDiarySelector.warningLevel(["Bites / Nips"]), .critical)
        XCTAssertEqual(StaffDiarySelector.warningLevel(["Reactive to dogs"]), .critical)
    }

    private func closedDay(_ setting: StaffDiaryDaySettingRow) -> StaffDiaryDay {
        let read = StaffDiaryWeekRead(
            monday: "2026-12-28", bookings: [], dogs: [], humans: [], settings: [setting])
        return StaffDiarySelector.day(week: read, date: "2026-12-29", now: morning)
    }

    func testAClosedStretchIsWrittenOnceFromItsFirstHalfHour() {
        let both = ["0": "blocked", "1": "blocked"]
        let day = closedDay(StaffDiaryDaySettingRow(
            setting_date: "2026-12-29", is_open: true, overrides: ["12:00": both, "12:30": both],
            closures: [StaffDiaryClosure(id: "c", from: "12:00", to: "13:00", reason: "Van")]))
        let times = StaffDiarySelector.gridTimes([day])
        XCTAssertEqual(StaffDiarySelector.closedRun(day, times: times, from: "12:00"), 2)
        XCTAssertNil(StaffDiarySelector.closedRun(day, times: times, from: "12:30"))
        XCTAssertTrue(StaffDiarySelector.isClosedRow(day, time: "12:30"))
        XCTAssertFalse(StaffDiarySelector.isClosedRow(day, time: "11:30"))
    }

    func testAManualBlockIsAPadlockNotAClosure() {
        let day = closedDay(StaffDiaryDaySettingRow(
            setting_date: "2026-12-29", is_open: true, overrides: ["12:00": ["0": "blocked", "1": "blocked"]]))
        XCTAssertFalse(StaffDiarySelector.isClosedRow(day, time: "12:00"))
    }

    func testOnlyALiveOpenDayOffersItsFreeSeats() throws {
        let open = closedDay(StaffDiaryDaySettingRow(setting_date: "2026-12-29", is_open: true))
        let past = try XCTUnwrap(open.slots.first { $0.time == "09:00" })
        let later = try XCTUnwrap(open.slots.first { $0.time == "10:30" })
        XCTAssertFalse(StaffDiarySelector.offersBooking(open, slot: past))
        XCTAssertTrue(StaffDiarySelector.offersBooking(open, slot: later))
        let shut = closedDay(StaffDiaryDaySettingRow(setting_date: "2026-12-29", is_open: false))
        XCTAssertFalse(StaffDiarySelector.offersBooking(shut, slot: later))
    }

    func testUprightScreensSplitWhereThereIsRoomAndTheLargestTextKeepsTheList() {
        func layout(
            _ width: CGFloat, _ height: CGFloat, upper: Bool = false, large: Bool = false
        ) -> StaffDiaryUpright? {
            StaffDiarySelector.uprightLayout(
                width: width, height: height, upperPane: upper, accessibilityText: large)
        }
        XCTAssertEqual(layout(386, 650), .dayOnly)
        XCTAssertEqual(layout(669, 850), .halves)
        XCTAssertEqual(layout(669, 420, upper: true), .halves)
        XCTAssertNil(layout(594, 340))
        XCTAssertNil(layout(870, 560))
        XCTAssertNil(layout(669, 850, large: true))
    }

    func testTheDaysShownAlwaysHoldTheChosenOne() {
        XCTAssertEqual(StaffDiarySelector.daysShown(selected: "2026-12-29", count: 1), ["2026-12-29"])
        XCTAssertEqual(
            StaffDiarySelector.daysShown(selected: "2026-12-28", count: 2), ["2026-12-28", "2026-12-29"])
        XCTAssertEqual(
            StaffDiarySelector.daysShown(selected: "2026-12-30", count: 2), ["2026-12-29", "2026-12-30"])
    }
}
