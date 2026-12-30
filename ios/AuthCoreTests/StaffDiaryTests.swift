import XCTest
@testable import AuthCore

/// The staff Diary: reading `day_settings`, London weeks, the day by slot and seat,
/// the week strip, and the model's loading, caching and shared actions. The seat
/// layout itself is checked against the website in `CapacityParityTests`.
final class StaffDiaryTests: XCTestCase {
    // MARK: - Fixtures

    private func booking(
        _ id: String,
        date: String = "2026-12-15",
        slot: String? = "09:00",
        status: String? = "Booked",
        dog: String? = nil,
        size: String? = "small",
        group: String? = nil,
        cancelReason: String? = nil,
        revision: Int? = 1
    ) -> StaffBookingRow {
        StaffBookingRow(
            id: id, booking_date: date, slot: slot, service: "full-groom", status: status, cancel_reason: cancelReason,
            dog_id: dog ?? "dog-\(id)", checked_in_at: nil, ready_at: nil, completed_at: nil,
            reminder_confirmed_at: nil, confirmation_channel: nil, notes: nil,
            dog_name_snapshot: "Dog \(id)", breed_snapshot: "Cockapoo", owner_name_snapshot: "Sam Taylor",
            group_id: group, size: size, staff_revision: revision, notification_log: []
        )
    }

    private func week(
        _ monday: String = "2026-12-14",
        bookings: [StaffBookingRow],
        settings: [StaffDiaryDaySettingRow] = []
    ) -> StaffDiaryWeekRead {
        StaffDiaryWeekRead(monday: monday, bookings: bookings, dogs: [], humans: [], settings: settings)
    }

    /// 09:10 in London on 15 December 2026 (GMT).
    private let tuesdayMorning = Date(timeIntervalSince1970: 1_797_325_800)

    private func decode(_ json: String) throws -> StaffDiaryDaySettingRow {
        try JSONDecoder().decode(StaffDiaryDaySettingRow.self, from: Data(json.utf8))
    }

    private func seatWords(_ slot: StaffDiarySlot) -> [String] {
        slot.seats.map(StaffDiarySelector.seatText)
    }

    private func slot(_ day: StaffDiaryDay, _ time: String) throws -> StaffDiarySlot {
        try XCTUnwrap(day.slots.first { $0.time == time }, time)
    }

    func testTheFixedClockIsTuesdayTenPastNineInLondon() {
        let clock = StaffDayStack.londonClock(tuesdayMorning)
        XCTAssertEqual(clock.date, "2026-12-15")
        XCTAssertEqual(clock.minutesOfDay, 9 * 60 + 10)
    }

    // MARK: - Reading day_settings

    func testEveryDiaryColumnIsRead() throws {
        let row = try decode("""
        {"setting_date":"2026-12-15","is_open":true,
         "overrides":{"09:00":{"0":"blocked"},"10:00":{"1":"open"}},
         "extra_slots":["13:30"],
         "closures":[{"id":"c1","from":"12:00","to":"13:00","reason":"Vet run"}]}
        """)
        XCTAssertEqual(row.seatOverrides(for: "09:00"), [0: .blocked])
        XCTAssertEqual(row.seatOverrides(for: "10:00:00"), [1: .open])
        XCTAssertEqual(row.extra_slots, ["13:30"])
        XCTAssertEqual(row.closures.first?.reason, "Vet run")
        XCTAssertFalse(row.unreadable)
        XCTAssertEqual(StaffDiaryDaySettingRow.select, "setting_date,is_open,overrides,extra_slots,closures")
    }

    func testNullAndMissingColumnsAreEmptyNotErrors() throws {
        let row = try decode(#"{"setting_date":"2026-12-15","is_open":null,"overrides":null,"closures":null}"#)
        XCTAssertNil(row.is_open)
        XCTAssertEqual(row.overrides, [:])
        XCTAssertEqual(row.extra_slots, [])
        XCTAssertFalse(row.unreadable)
    }

    func testJunkSeatValuesAreIgnoredButABrokenColumnIsFlagged() throws {
        let junk = try decode(#"{"setting_date":"2026-12-15","overrides":{"09:00":{"0":"blocked","x":"open","1":"maybe","2":null}}}"#)
        XCTAssertEqual(junk.seatOverrides(for: "09:00"), [0: .blocked])
        XCTAssertFalse(junk.unreadable)

        let broken = try decode(#"{"setting_date":"2026-12-15","overrides":"nonsense","extra_slots":[1,2]}"#)
        XCTAssertTrue(broken.unreadable, "a column that cannot be read is said, never silently dropped")
        XCTAssertEqual(broken.overrides, [:])
    }

    func testAClosureCoversFromInclusiveToExclusive() {
        let closure = StaffDiaryClosure(id: "c", from: "12:00", to: "13:00", reason: nil)
        XCTAssertFalse(closure.covers("11:30"))
        XCTAssertTrue(closure.covers("12:00"))
        XCTAssertTrue(closure.covers("12:30:00"))
        XCTAssertFalse(closure.covers("13:00"))
        XCTAssertEqual(StaffDiarySelector.closureText(closure), "Closed 12:00 to 13:00")
        XCTAssertEqual(
            StaffDiarySelector.closureText(StaffDiaryClosure(id: nil, from: "08:30", to: "10:00", reason: "Late start")),
            "Closed 08:30 to 10:00 · Late start"
        )
    }

    // MARK: - London weeks

    func testWeeksStartOnMondayAcrossTheClockChanges() {
        // Clocks go back on Sunday 25 October 2026 and forward on Sunday 29 March 2026.
        XCTAssertEqual(StaffDiarySelector.monday(of: "2026-10-25"), "2026-10-19")
        XCTAssertEqual(StaffDiarySelector.monday(of: "2026-10-26"), "2026-10-26")
        XCTAssertEqual(StaffDiarySelector.monday(of: "2026-03-29"), "2026-03-23")
        XCTAssertEqual(StaffDiarySelector.weekDates("2026-10-19").last, "2026-10-25")
        XCTAssertEqual(StaffDiarySelector.weekDates("2026-12-28"), [
            "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03",
        ])
    }

    func testWeekTitlesInUKWords() {
        XCTAssertEqual(StaffDiarySelector.weekTitle("2026-12-14"), "14 – 20 December")
        XCTAssertEqual(StaffDiarySelector.weekTitle("2026-12-28"), "28 December – 3 January")
    }

    func testTheNowLineUsesLondonTimeInSummerAndWinter() throws {
        // 08:10 UTC on 15 June 2026 is 09:10 BST.
        let summer = Date(timeIntervalSince1970: 1_781_511_000)
        XCTAssertEqual(StaffDayStack.londonClock(summer).minutesOfDay, 9 * 60 + 10)
        let june = StaffDiarySelector.day(week: week("2026-06-15", bookings: []), date: "2026-06-15", now: summer)
        XCTAssertEqual(june.nowSlot, "09:00")
        XCTAssertTrue(try slot(june, "08:30").isPast)
        XCTAssertFalse(try slot(june, "09:00").isPast)

        let december = StaffDiarySelector.day(week: week(bookings: []), date: "2026-12-15", now: tuesdayMorning)
        XCTAssertEqual(december.nowSlot, "09:00")
        XCTAssertTrue(december.isToday)
        XCTAssertFalse(december.isPast)
    }

    func testPastAndFutureDaysAreTold() throws {
        let past = StaffDiarySelector.day(week: week(bookings: []), date: "2026-12-14", now: tuesdayMorning)
        XCTAssertTrue(past.isPast)
        XCTAssertNil(past.nowSlot)
        XCTAssertTrue(past.slots.allSatisfy(\.isPast))
        let future = StaffDiarySelector.day(week: week(bookings: []), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertFalse(future.isPast)
        XCTAssertTrue(future.slots.allSatisfy { !$0.isPast })
    }

    // MARK: - The day by slot and seat

    func testAnEmptyOpenDayHasTenSlotsOfTwoFreeSeats() {
        let day = StaffDiarySelector.day(week: week(bookings: []), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertEqual(day.slots.map(\.time), BookingSlots.canonical)
        XCTAssertTrue(day.slots.allSatisfy { $0.seatWord == "2 free" })
        XCTAssertTrue(day.isOpen)
        XCTAssertFalse(day.hasBookings)
        XCTAssertEqual(StaffDiarySelector.summary(day), "No dogs booked · 20 free seats")
    }

    func testTheDayControlsReadWhatIsSetOnTheChosenDay() {
        let set = StaffDiaryDaySettingRow(
            setting_date: "2026-12-16", is_open: true,
            overrides: ["09:00": ["0": "blocked", "1": "blocked"], "10:00": ["1": "blocked"]],
            extra_slots: ["13:30"])
        let day = StaffDiarySelector.day(
            week: week(bookings: [], settings: [set]), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertEqual(StaffDiarySelector.settingLines(day), [
            "09:00 · 2 seats blocked", "10:00 · 1 seat blocked", "Extra times: 13:30",
        ])
        let open = StaffDiarySelector.openTimes(day)
        XCTAssertFalse(open.contains { $0.hasPrefix("09:00") })
        XCTAssertTrue(open.contains("10:00 · 1 seat free"))
        XCTAssertTrue(open.contains("08:30 · 2 seats free"))
    }

    func testAShutDayOffersNoTimes() {
        let shut = StaffDiaryDaySettingRow(setting_date: "2026-12-16", is_open: false)
        let day = StaffDiarySelector.day(
            week: week(bookings: [], settings: [shut]), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertEqual(StaffDiarySelector.openTimes(day), [])
    }

    func testTwoDogsAtOneTimeFillTheSlot() throws {
        let day = StaffDiarySelector.day(
            week: week(bookings: [booking("a"), booking("b", size: "medium")]),
            date: "2026-12-15",
            now: tuesdayMorning
        )
        let nine = try slot(day, "09:00")
        XCTAssertEqual(seatWords(nine), ["Dog a", "Dog b"])
        XCTAssertEqual(nine.seatWord, "Full")
        XCTAssertEqual(day.dogCount, 2)
    }

    func testThreeDoublesInARowLeaveTheThirdWithOneSeat() throws {
        let rows = ["09:00", "09:00", "09:30", "09:30"].enumerated().map { booking("d\($0.offset)", date: "2026-12-16", slot: $0.element) }
        let day = StaffDiarySelector.day(week: week(bookings: rows), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertEqual(seatWords(try slot(day, "10:00")), ["Free", "No seat (2-2-1)"])
        XCTAssertEqual(try slot(day, "10:00").seatWord, "1 free")
        XCTAssertEqual(seatWords(try slot(day, "08:30")), ["Free", "No seat (2-2-1)"])
    }

    func testALargeDogAtHalfTwelveTakesBothSeatsAndAtNoonClosesOne() throws {
        let late = StaffDiarySelector.day(
            week: week(bookings: [booking("big", date: "2026-12-16", slot: "12:30", size: "large")]),
            date: "2026-12-16", now: tuesdayMorning
        )
        XCTAssertEqual(seatWords(try slot(late, "12:30")), ["Dog big", "Dog big (large)"])
        XCTAssertEqual(try slot(late, "12:30").seatWord, "Full")

        let noon = StaffDiarySelector.day(
            week: week(bookings: [booking("big", date: "2026-12-16", slot: "12:00", size: "large")]),
            date: "2026-12-16", now: tuesdayMorning
        )
        XCTAssertEqual(seatWords(try slot(noon, "12:00")), ["Dog big", "Free"])
        XCTAssertEqual(seatWords(try slot(noon, "13:00")), ["No seat (early close)", "No seat (early close)"])
        XCTAssertEqual(try slot(noon, "13:00").seatWord, "No seats")
    }

    func testStaffBlocksOpenedSeatsAndClosuresShow() throws {
        let setting = StaffDiaryDaySettingRow(
            setting_date: "2026-12-16",
            is_open: true,
            overrides: ["09:00": ["0": "blocked"], "12:00": ["0": "blocked", "1": "blocked"], "12:30": ["0": "blocked", "1": "blocked"]],
            closures: [StaffDiaryClosure(id: "c", from: "12:00", to: "13:00", reason: "Vet run")]
        )
        let day = StaffDiarySelector.day(week: week(bookings: [], settings: [setting]), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertEqual(seatWords(try slot(day, "09:00")), ["Blocked", "Free"])
        XCTAssertEqual(try slot(day, "12:00").seats, [.blocked(.closed("Vet run")), .blocked(.closed("Vet run"))])
        XCTAssertEqual(try slot(day, "12:30").seatWord, "Closed")
        XCTAssertEqual(try slot(day, "13:00").seatWord, "2 free")
        XCTAssertEqual(day.closures.count, 1)
    }

    func testABookingInsideAClosureIsKeptAndShown() throws {
        let setting = StaffDiaryDaySettingRow(
            setting_date: "2026-12-16",
            overrides: ["12:00": ["0": "blocked", "1": "blocked"]],
            closures: [StaffDiaryClosure(id: "c", from: "12:00", to: "12:30", reason: nil)]
        )
        let day = StaffDiarySelector.day(
            week: week(bookings: [booking("kept", date: "2026-12-16", slot: "12:00")], settings: [setting]),
            date: "2026-12-16", now: tuesdayMorning
        )
        let noon = try slot(day, "12:00")
        XCTAssertEqual(noon.items.map(\.id), ["kept"], "a closure never hides a booking already in it")
        XCTAssertEqual(noon.seats.count, 3, "the slot widens so the booking and both blocks show")
        XCTAssertEqual(noon.seatWord, "Full")
    }

    func testExtraSlotsAndOddTimesAreNeverHidden() throws {
        let setting = StaffDiaryDaySettingRow(setting_date: "2026-12-16", extra_slots: ["13:30", "25:00"])
        let day = StaffDiarySelector.day(
            week: week(bookings: [booking("late", date: "2026-12-16", slot: "13:30"), booking("odd", date: "2026-12-16", slot: "15:15:00"), booking("none", date: "2026-12-16", slot: nil)], settings: [setting]),
            date: "2026-12-16", now: tuesdayMorning
        )
        XCTAssertEqual(day.slots.last?.time, "13:30")
        XCTAssertTrue(try slot(day, "13:30").isExtra)
        XCTAssertFalse(try slot(day, "13:00").isExtra)
        XCTAssertFalse(day.slots.contains { $0.time == "25:00" })
        XCTAssertEqual(try slot(day, "13:30").items.map(\.id), ["late"])
        XCTAssertEqual(day.otherTimes.map(\.id), ["odd", "none"])
        XCTAssertEqual(day.dogCount, 3)
    }

    func testEveryStatusFindsItsPlace() throws {
        let rows = [
            booking("booked", slot: "08:30"),
            booking("reconfirmed", slot: "08:30", status: "Reconfirmed"),
            booking("arrived", slot: "09:00", status: "Arrived"),
            booking("ready", slot: "09:30", status: "Ready for collection"),
            booking("done", slot: "10:00", status: "Completed"),
            booking("cancelled", slot: "10:00", status: "Cancelled"),
            booking("noshow", slot: "10:30", status: "No-show"),
            booking("oldnoshow", slot: "11:00", status: "Cancelled", cancelReason: "no-show"),
            booking("nostatus", slot: "11:30", status: nil),
        ]
        let day = StaffDiarySelector.day(week: week(bookings: rows), date: "2026-12-15", now: tuesdayMorning)
        XCTAssertEqual(day.items.map(\.id), ["booked", "reconfirmed", "arrived", "ready", "done", "nostatus"])
        XCTAssertEqual(try slot(day, "10:00").items.map(\.row.stage), [.collected], "a dog gone home keeps its seat")
        XCTAssertEqual(try slot(day, "10:00").seatWord, "1 free", "a cancellation frees its seat")
        XCTAssertEqual(try slot(day, "10:30").seatWord, "2 free", "a no-show frees its seat")
        XCTAssertEqual(day.released.map(\.id), ["cancelled", "noshow", "oldnoshow"])
        XCTAssertEqual(day.released.map(\.stage), [.booked, .noShow, .noShow])
        XCTAssertEqual(day.dogCount, 6)
        XCTAssertEqual(day.goneHome, 1)
        XCTAssertEqual(try slot(day, "09:00").items.first?.row.tone.label, StaffDayStack.tone(for: StaffDaySelector.bookings(from: week(bookings: rows).dayRead(for: "2026-12-15"))[2]).label)
    }

    func testTodaysTimingLinesComeFromTheTodayStack() throws {
        var late = booking("late", slot: "08:30")
        late.notification_log = []
        let day = StaffDiarySelector.day(week: week(bookings: [late]), date: "2026-12-15", now: tuesdayMorning)
        XCTAssertEqual(try slot(day, "08:30").items.first?.row.timing, "40 min late")
        let tomorrow = StaffDiarySelector.day(week: week(bookings: [booking("t", date: "2026-12-16", slot: "08:30")]), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertNil(try slot(tomorrow, "08:30").items.first?.row.timing, "no timing on another day")
    }

    func testAVisitOfSeveralDogsIsNumberedInAppointmentOrder() throws {
        let rows = [
            booking("second", slot: "09:30", group: "g1"),
            booking("first", slot: "09:00", group: "g1"),
            booking("alone", slot: "09:00"),
            booking("gone", slot: "10:00", status: "Cancelled", group: "g1"),
        ]
        let day = StaffDiarySelector.day(week: week(bookings: rows), date: "2026-12-15", now: tuesdayMorning)
        let first = try XCTUnwrap(day.items.first { $0.id == "first" })
        let second = try XCTUnwrap(day.items.first { $0.id == "second" })
        XCTAssertEqual(StaffDiarySelector.groupText(first), "1 of 2")
        XCTAssertEqual(StaffDiarySelector.groupText(second), "2 of 2")
        XCTAssertNil(StaffDiarySelector.groupText(try XCTUnwrap(day.items.first { $0.id == "alone" })))
    }

    func testMoneyOwedIsWorkedOutTheTodayWay() throws {
        var paid = booking("paid", slot: "09:00", status: "Ready for collection")
        paid.payment = "Paid in Full"
        var deposit = booking("deposit", slot: "09:30", status: "Ready for collection")
        deposit.price_override = 50
        deposit.deposit_amount = 10
        deposit.payment = "Deposit Paid"
        let day = StaffDiarySelector.day(week: week(bookings: [paid, deposit]), date: "2026-12-15", now: tuesdayMorning)
        let read = week(bookings: [paid, deposit]).dayRead(for: "2026-12-15")
        let expected = StaffDaySelector.bookings(from: read).map { StaffCheckout.computePricing(for: $0, configPricing: nil).amountDue }
        XCTAssertEqual(day.items.map(\.row.amountDue), expected)
        XCTAssertEqual(day.items.first?.row.amountDue, 0, "paid in full owes nothing")
        XCTAssertGreaterThan(day.items.last?.row.amountDue ?? 0, 0)
    }

    func testClosedDaysByDefaultAndBySetting() {
        let thursday = StaffDiarySelector.day(week: week(bookings: []), date: "2026-12-17", now: tuesdayMorning)
        XCTAssertFalse(thursday.isOpen)
        XCTAssertEqual(StaffDiarySelector.summary(thursday), "Salon closed")

        let shut = StaffDiaryDaySettingRow(setting_date: "2026-12-16", is_open: false)
        let keptBooking = StaffDiarySelector.day(
            week: week(bookings: [booking("kept", date: "2026-12-16")], settings: [shut]),
            date: "2026-12-16", now: tuesdayMorning
        )
        XCTAssertFalse(keptBooking.isOpen)
        XCTAssertEqual(keptBooking.items.map(\.id), ["kept"], "a booking on a closed day still shows")
        XCTAssertEqual(StaffDiarySelector.summary(keptBooking), "1 dog · salon closed")

        let extraOpen = StaffDiaryDaySettingRow(setting_date: "2026-12-17", is_open: true)
        XCTAssertTrue(StaffDiarySelector.day(week: week(bookings: [], settings: [extraOpen]), date: "2026-12-17", now: tuesdayMorning).isOpen)
    }

    func testAnUnreadableSettingIsSaidOnTheDay() throws {
        var setting = try decode(#"{"setting_date":"2026-12-16","overrides":"nonsense"}"#)
        setting.is_open = true
        let day = StaffDiarySelector.day(week: week(bookings: [], settings: [setting]), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertTrue(day.settingsUnreadable)
    }

    func testTheSummaryCountsOnlyFreeSeatsStillToCome() {
        let day = StaffDiarySelector.day(week: week(bookings: [booking("a", slot: "12:00")]), date: "2026-12-15", now: tuesdayMorning)
        // At 09:10 only 08:30 is over: 9 slots of two seats to come, one seat taken.
        XCTAssertEqual(StaffDiarySelector.summary(day), "1 dog · 17 free seats")
    }

    // MARK: - The week strip

    func testTheStripCountsDogsAndSaysShut() {
        let rows = [booking("a", date: "2026-12-14"), booking("b", date: "2026-12-15"), booking("c", date: "2026-12-15", status: "Cancelled")]
        let strip = StaffDiarySelector.strip(monday: "2026-12-14", week: week(bookings: rows), now: tuesdayMorning)
        XCTAssertEqual(strip.map(\.date).first, "2026-12-14")
        XCTAssertEqual(strip.map(\.weekday), ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"])
        XCTAssertEqual(strip.map(\.countText), ["1", "1", "–", "Shut", "Shut", "Shut", "Shut"])
        XCTAssertEqual(strip.map(\.isToday), [false, true, false, false, false, false, false])
        XCTAssertEqual(strip[1].accessibilityLabel, "Today, Tuesday 15 December, 1 dog")
        XCTAssertEqual(strip[3].accessibilityLabel, "Thursday 17 December, closed")
    }

    func testTheWideScreenShowsThreeDaysInARowHoldingTheChosenOne() {
        let week = StaffDiarySelector.weekDates("2026-12-28")
        let firstOfThree = [0, 0, 0, 1, 2, 3, 4]
        for (day, first) in zip(week, firstOfThree) {
            XCTAssertEqual(StaffDiarySelector.threeDays(selected: day), Array(week[first..<first + 3]), day)
        }
    }

    func testALargeDogSpansBothSeatsOnlyWhereTheSeatingRulesGiveItBoth() {
        let day = StaffDiarySelector.day(
            week: week(bookings: [booking("big", slot: "13:00", size: "large"), booking("early", slot: "09:00", size: "large")]),
            date: "2026-12-15", now: tuesdayMorning)
        func cells(_ time: String) -> [StaffDiaryCell] {
            StaffDiarySelector.cells(day.slots.first { $0.time == time }!.seats)
        }
        XCTAssertEqual(cells("13:00").map(\.width), [2])
        XCTAssertEqual(cells("09:00").map(\.width), [1, 1], "one seat at 09:00, the other beside it")
        XCTAssertEqual(cells("10:00").map(\.width), [1, 1], "two free seats sit side by side")
    }

    /// The sample Diary's first slot: a small dog and a large one, both at 08:30.
    func testASmallAndALargeDogSharingHalfPastEightBothShow() {
        let day = StaffDiarySelector.day(
            week: week(bookings: [booking("small", slot: "08:30"), booking("big", slot: "08:30", size: "large")]),
            date: "2026-12-15", now: tuesdayMorning)
        let cells = StaffDiarySelector.cells(day.slots.first { $0.time == "08:30" }!.seats)
        XCTAssertEqual(cells.map(\.width), [1, 1])
        XCTAssertEqual(cells.map { StaffDiarySelector.seatText($0.seat) }, ["Dog small", "Dog big"])
    }

    func testSideBySideKeepsEveryDogAndEveryDifferentSeat() {
        let dogs = StaffDiarySelector.day(
            week: week(bookings: [booking("a", slot: "10:00"), booking("b", slot: "10:00"), booking("c", slot: "10:00")]),
            date: "2026-12-15", now: tuesdayMorning)
        let full = StaffDiarySelector.cells(dogs.slots.first { $0.time == "10:00" }!.seats)
        XCTAssertEqual(full.map(\.width), [1, 1, 1], "an over-full slot hides nobody")
        let shut = StaffDiarySeat.blocked(.closed("Vet run"))
        XCTAssertEqual(StaffDiarySelector.cells([shut, shut]), [StaffDiaryCell(seat: shut, width: 2)])
        XCTAssertEqual(StaffDiarySelector.cells([.blocked(.limit), shut]).map(\.width), [1, 1])
        XCTAssertEqual(StaffDiarySelector.cells([.free(staffOpened: false), shut]).map(\.width), [1, 1])
    }

    func testTheDaysShareOneListOfTimes() {
        let plain = StaffDiarySelector.day(week: week(bookings: []), date: "2026-12-14", now: tuesdayMorning)
        let extra = StaffDiarySelector.day(
            week: week(bookings: [], settings: [StaffDiaryDaySettingRow(setting_date: "2026-12-15", extra_slots: ["13:30"])]),
            date: "2026-12-15", now: tuesdayMorning)
        let times = StaffDiarySelector.sharedTimes([extra, plain])
        XCTAssertEqual(times, extra.slots.map(\.time))
        XCTAssertEqual(times.count, plain.slots.count + 1)
    }

    func testHistoryListsGoneHomeCancelledAndNoShowsWithoutTakingSeats() {
        let past = StaffDiarySelector.day(
            week: week(bookings: [
                booking("home", slot: "08:30", status: "Completed"),
                booking("off", slot: "09:00", status: "Cancelled"),
                booking("missed", slot: "09:30", status: "No-show"),
                booking("due", slot: "10:00"),
            ]), date: "2026-12-15", now: tuesdayMorning)
        let history = StaffDiarySelector.history(past)
        XCTAssertEqual(history.map(\.title), ["Gone home", "Cancelled", "Didn't show"])
        XCTAssertEqual(history.map { $0.rows.map(\.id) }, [["home"], ["off"], ["missed"]])
        XCTAssertEqual(past.slots.first { $0.time == "09:00" }?.freeSeats, 2, "a cancellation frees its seat")
        XCTAssertFalse(past.items.contains { $0.row.id == "off" || $0.row.id == "missed" })
        let empty = StaffDiarySelector.day(week: week(bookings: []), date: "2026-12-16", now: tuesdayMorning)
        XCTAssertTrue(StaffDiarySelector.history(empty).isEmpty)
    }

    func testLongValuesCutShortOnABoxAreWholeInTheDetailsAndSpokenLabel() {
        let breed = "Cavalier King Charles Spaniel cross Staffordshire Bull Terrier"
        let name = "Bartholomew-Montgomery the Third"
        let booked = StaffBookingRow(
            id: "long", booking_date: "2026-12-15", slot: "09:00", service: "full-groom", status: "Booked",
            cancel_reason: nil, dog_id: "d", checked_in_at: nil, ready_at: nil, completed_at: nil,
            reminder_confirmed_at: nil, confirmation_channel: nil, notes: nil,
            dog_name_snapshot: name, breed_snapshot: breed, owner_name_snapshot: nil,
            group_id: nil, size: nil, staff_revision: 1, notification_log: [])
        let row = StaffDiarySelector.day(week: week(bookings: [booked]), date: "2026-12-15", now: tuesdayMorning)
            .items[0].row
        let facts = StaffDiarySelector.cardFacts(row)
        XCTAssertEqual(facts.first { $0.label == "Breed" }?.value, breed)
        XCTAssertEqual(facts.first { $0.label == "Groom" }?.value, "Full Groom")
        let spoken = StaffDaySelector.accessibilityLabel(row)
        for whole in [name, breed, "Full Groom"] {
            XCTAssertTrue(spoken.contains(whole), whole)
        }
    }

    func testABoxNamesTheDogWithTheOwnersSurname() {
        XCTAssertEqual(StaffDiarySelector.surname(of: "Sam Jones"), "Jones")
        XCTAssertNil(StaffDiarySelector.surname(of: "Sam"))
        XCTAssertNil(StaffDiarySelector.surname(of: ""))
    }

    func testEachGroomHasItsOwnBadgeAndColour() {
        let services = ["full-groom", "bath-and-brush", "bath-and-deshed", "puppy-groom", "something-old"]
        let styles = services.map(StaffDiarySelector.cardStyle)
        XCTAssertEqual(Set(styles.map(\.symbol)).count, services.count)
        XCTAssertEqual(Set(styles.map(\.face)).count, services.count)
        XCTAssertEqual(styles[0].symbol, "scissors")
    }

    func testTheShutDaySilhouetteSitsLowAndInsideItsColumn() {
        let mark = StaffDiarySelector.shutDayMark
        XCTAssertGreaterThan(mark.y, 0.5)
        XCTAssertGreaterThanOrEqual(mark.x - mark.width / 2, 0)
        XCTAssertLessThanOrEqual(mark.x + mark.width / 2, 1)
    }

    func testAClosedBoxSaysWhyAndLeavesTheTimeToItsPlace() {
        let van = StaffDiaryClosure(id: "v", from: "13:00", to: "13:30", reason: "Van service")
        XCTAssertEqual(StaffDiarySelector.closedBoxText(van), "Closed · Van service")
        XCTAssertEqual(StaffDiarySelector.closureText(van), "Closed 13:00 to 13:30 · Van service", "said aloud in full")
        let bare = StaffDiaryClosure(id: "b", from: "09:00", to: "09:30", reason: " ")
        XCTAssertEqual(StaffDiarySelector.closedBoxText(bare), "Closed")
        XCTAssertEqual(StaffDiarySelector.closedBoxText(nil), "Closed")
    }

    func testOnlyAKnownEmptyShutDayGetsTheClosedSign() {
        let now = tuesdayMorning
        func day(_ date: String, _ read: StaffDiaryWeekRead) -> StaffDiaryDay {
            StaffDiarySelector.day(week: read, date: date, now: now)
        }
        XCTAssertTrue(StaffDiarySelector.isShut(day("2026-12-17", week(bookings: []))))
        XCTAssertFalse(StaffDiarySelector.isShut(day("2026-12-15", week(bookings: []))), "an open day")
        XCTAssertFalse(StaffDiarySelector.isShut(day("2026-12-14", week(bookings: []))), "a past, empty, open Monday")
        XCTAssertFalse(StaffDiarySelector.isShut(day("2026-12-17", week(bookings: [booking("a", date: "2026-12-17")]))),
                       "a shut day still holding a dog shows the dog")
        XCTAssertTrue(StaffDiarySelector.isShut(day(
            "2026-12-17", week(bookings: [booking("a", date: "2026-12-17", status: "Cancelled")]))),
            "a cancellation is history, not a dog in")
    }

    func testTheDaysSheetFollowsTheFingerAndSettlesEitherWay() {
        XCTAssertEqual(StaffDiarySelector.historyLift(open: false, drag: -120, height: 600), 120)
        XCTAssertEqual(StaffDiarySelector.historyLift(open: false, drag: 40, height: 600), 0, "never below rest")
        XCTAssertEqual(StaffDiarySelector.historyLift(open: false, drag: -900, height: 600), 600)
        XCTAssertEqual(StaffDiarySelector.historyLift(open: true, drag: 100, height: 600), 500)
        let up = CGSize(width: 5, height: -90), down = CGSize(width: 0, height: 90)
        XCTAssertTrue(StaffDiarySelector.historyOpen(afterDrag: up, from: false))
        XCTAssertFalse(StaffDiarySelector.historyOpen(afterDrag: down, from: true))
        XCTAssertTrue(StaffDiarySelector.historyOpen(afterDrag: down, from: false) == false)
        for small in [CGSize(width: 0, height: -30), CGSize(width: 200, height: -90)] {
            XCTAssertFalse(StaffDiarySelector.historyOpen(afterDrag: small, from: false))
            XCTAssertTrue(StaffDiarySelector.historyOpen(afterDrag: small, from: true))
        }
    }

    func testEveryEmptyBoxCarriesItsTime() {
        // Beside the time column the boxes leave the time out, and keep everything else.
        XCTAssertEqual(StaffDiarySelector.seatText(.blocked(.limit)), "No seat (2-2-1)", "what the screen reader is told")
        XCTAssertEqual(StaffDiarySelector.seatText(.free(staffOpened: false)), "Free", "what the screen reader is told")
    }

    func testTheWideDayRunsHalfEightToOneAndKeepsEveryLaterBooking() {
        let settings = [StaffDiaryDaySettingRow(setting_date: "2026-12-15", extra_slots: ["13:30", "14:00"])]
        let day = StaffDiarySelector.day(
            week: week(bookings: [booking("late", slot: "14:00")], settings: settings), date: "2026-12-15", now: tuesdayMorning)
        let times = StaffDiarySelector.gridTimes([day])
        XCTAssertEqual(times.first, "08:30")
        XCTAssertEqual(times.filter { $0 <= "13:00" }.last, "13:00")
        XCTAssertFalse(times.contains("13:30"), "an empty extra time takes no row")
        XCTAssertTrue(times.contains("14:00"), "a booked one is never left out")
        XCTAssertEqual(StaffDiarySelector.unshownOpenTimes(day, shown: times), ["13:30"])
    }

    func testAClosureIsWrittenInItsFirstClosedSpaceOrElseUnderTheDate() {
        let closures = [
            StaffDiaryClosure(id: "on", from: "12:30", to: "13:30", reason: "Van service"),
            StaffDiaryClosure(id: "off", from: "15:00", to: "16:00", reason: "Vet"),
        ]
        let both = ["0": "blocked", "1": "blocked"]
        let day = StaffDiarySelector.day(
            week: week(bookings: [], settings: [StaffDiaryDaySettingRow(
                setting_date: "2026-12-15", overrides: ["12:30": both, "13:00": both], closures: closures)]),
            date: "2026-12-15", now: tuesdayMorning)
        let notes = StaffDiarySelector.closureNotes(day, times: StaffDiarySelector.gridTimes([day]))
        XCTAssertEqual(notes.inGrid.keys.sorted(), ["12:30"])
        XCTAssertEqual(notes.inGrid["12:30"]?.id, "on")
        XCTAssertEqual(notes.elsewhere.map(\.id), ["off"])
    }

    func testTheStripSaysNothingBeforeTheWeekIsRead() {
        let strip = StaffDiarySelector.strip(monday: "2026-12-14", week: nil, now: tuesdayMorning)
        XCTAssertTrue(strip.allSatisfy { $0.dogCount == nil && $0.countText.isEmpty })
        let otherWeek = StaffDiarySelector.strip(monday: "2026-12-21", week: week(bookings: [booking("a")]), now: tuesdayMorning)
        XCTAssertTrue(otherWeek.allSatisfy { $0.dogCount == nil }, "another week's read is never shown as this week")
    }

    // MARK: - Patching the cache

    func testAPersistedRowReplacesItsOldCopyAndKeepsTheLog() {
        var row = booking("a")
        row.notification_log = [StaffNotificationRow(trigger_type: "reminder", status: "sent", sent_at: nil)]
        let base = week(bookings: [row])
        var saved = booking("a", status: "Arrived", revision: 2)
        saved.notification_log = nil
        let patched = base.applying(saved)
        XCTAssertEqual(patched.bookings.map(\.status), ["Arrived"])
        XCTAssertEqual(patched.bookings.first?.notification_log?.count, 1)
        XCTAssertEqual(base.applying(booking("new", date: "2026-12-20")).bookings.count, 2)
        XCTAssertEqual(base.applying(booking("elsewhere", date: "2027-01-05")).bookings.count, 1)
    }
}

// MARK: - The model

@MainActor
final class StaffDiaryModelTests: XCTestCase {
    private let tuesdayMorning = Date(timeIntervalSince1970: 1_797_325_800)

    private func booking(_ id: String, date: String, slot: String = "09:00", status: String = "Booked") -> StaffBookingRow {
        StaffBookingRow(
            id: id, booking_date: date, slot: slot, service: "full-groom", status: status, cancel_reason: nil,
            dog_id: "dog-\(id)", checked_in_at: nil, ready_at: nil, completed_at: nil,
            reminder_confirmed_at: nil, confirmation_channel: nil, notes: nil,
            dog_name_snapshot: "Dog \(id)", breed_snapshot: nil, owner_name_snapshot: nil,
            group_id: nil, size: "small", staff_revision: 1, notification_log: []
        )
    }

    private func model(_ client: StubDiaryClient) -> StaffDiaryModel {
        let now = tuesdayMorning
        return StaffDiaryModel(client: client, clock: { now })
    }

    private func loadedDay(_ model: StaffDiaryModel, file: StaticString = #filePath, line: UInt = #line) -> StaffDiaryDay? {
        guard case .loaded(let day) = model.state else {
            XCTFail("not loaded: \(model.state)", file: file, line: line)
            return nil
        }
        return day
    }

    func testItOpensOnTodayInLondonAndReadsTheWeekOnce() async {
        let client = StubDiaryClient(bookings: [booking("a", date: "2026-12-15"), booking("b", date: "2026-12-16")])
        let model = model(client)
        XCTAssertEqual(model.date, "2026-12-15")
        XCTAssertEqual(model.state, .loading)
        await model.load()
        XCTAssertEqual(client.weeksAsked, ["2026-12-14"])
        XCTAssertEqual(loadedDay(model)?.items.map(\.id), ["a"])
        XCTAssertEqual(model.strip.map(\.countText).prefix(3), ["–", "1", "1"])
        XCTAssertNotNil(model.readAt)

        await model.showNextDay()
        XCTAssertEqual(model.date, "2026-12-16")
        XCTAssertEqual(loadedDay(model)?.items.map(\.id), ["b"])
        XCTAssertEqual(client.weeksAsked, ["2026-12-14"], "the same week needs no second read")
    }

    func testAnotherWeekIsReadAndAWeekAlreadyReadShowsAtOnce() async {
        let client = StubDiaryClient(bookings: [booking("a", date: "2026-12-15"), booking("n", date: "2026-12-22")])
        let model = model(client)
        await model.load()
        await model.showNextWeek()
        XCTAssertEqual(model.date, "2026-12-22")
        XCTAssertEqual(loadedDay(model)?.items.map(\.id), ["n"])
        await model.showToday()
        XCTAssertEqual(model.date, "2026-12-15")
        XCTAssertEqual(client.weeksAsked, ["2026-12-14", "2026-12-21", "2026-12-14"], "a cached week still refreshes behind the screen")
        XCTAssertEqual(loadedDay(model)?.items.map(\.id), ["a"])
    }

    private func rangeDates(_ model: StaffDiaryModel) -> [String]? {
        if case .loaded(let days) = model.range { days.map(\.date) } else { nil }
    }

    private func until(_ condition: () -> Bool) async {
        for _ in 0..<10_000 where !condition() { await Task.yield() }
    }

    func testEachPostureGivesTheDayAndCardTheirPlaces() async {
        // The menu bar takes room on the right, so the columns arrive uneven.
        let fold = StaffDiaryFold(left: 460, right: 390, gap: 16)
        let flat = StaffDiarySelector.panes(total: 900, fold: nil, cardOpen: false)
        XCTAssertEqual(flat, StaffDiaryPanes(leading: 0, calendar: nil, days: 900, card: nil, spacing: 0))
        XCTAssertEqual(StaffDiarySelector.panes(total: 900, fold: nil, cardOpen: true),
                       StaffDiaryPanes(leading: 0, calendar: nil, days: 300, card: 600, spacing: 0),
                       "the day takes the first column")
        XCTAssertEqual(StaffDiarySelector.panes(total: 866, fold: fold, cardOpen: false),
                       StaffDiaryPanes(leading: 70, calendar: 390, days: 390, card: nil, spacing: 16),
                       "month and day the same width")
        XCTAssertEqual(StaffDiarySelector.panes(total: 866, fold: fold, cardOpen: true),
                       StaffDiaryPanes(leading: 70, calendar: nil, days: 390, card: 390, spacing: 16),
                       "day and card the same width")
        for sides in [(CGFloat(460), CGFloat(390)), (390, 460), (425, 425)] {
            let fold = StaffDiaryFold(left: sides.0, right: sides.1, gap: 16)
            for open in [false, true] {
                let panes = StaffDiarySelector.panes(total: sides.0 + sides.1 + 16, fold: fold, cardOpen: open)
                XCTAssertEqual(panes.calendar ?? panes.days, panes.card ?? panes.days)
                XCTAssertEqual(panes.leading + (panes.calendar ?? panes.days), sides.0, "the fold stays in the gap")
                XCTAssertLessThanOrEqual(panes.days, sides.1)
            }
        }
    }

    func testTheTimesColumnMirrorsTheRightMarginAndTheDayKeepsIt() async {
        XCTAssertEqual(StaffDiarySelector.timeColumnWidth(leadingSafeArea: 0), 76)
        XCTAssertEqual(StaffDiarySelector.timeColumnWidth(leadingSafeArea: 60), 56)
        XCTAssertEqual(StaffDiarySelector.panes(total: 901, fold: nil, cardOpen: true, timeColumn: 76),
                       StaffDiaryPanes(leading: 0, calendar: nil, days: 351, card: 550, spacing: 0),
                       "the times and one of three columns")
        XCTAssertEqual(StaffDiarySelector.panes(total: 901, fold: nil, cardOpen: false, timeColumn: 76).days, 901)
    }

    func testTextSizeAndShapeChooseTheLayout() async {
        func layout(divided: Bool, large: Bool, width: CGFloat = 425) -> (Bool, Bool) {
            let result = StaffDiarySelector.wideLayout(
                left: width, right: width, gap: 16, divided: divided, accessibilityText: large)
            return (result.fitsThree, result.fold != nil)
        }
        XCTAssertTrue(layout(divided: false, large: false) == (true, false))
        XCTAssertTrue(layout(divided: true, large: false) == (false, true))
        XCTAssertTrue(layout(divided: false, large: false, width: 340) == (false, false), "too narrow for three")
        XCTAssertTrue(layout(divided: false, large: true) == (false, false))
        XCTAssertTrue(layout(divided: true, large: true) == (false, false))
        XCTAssertTrue(layout(divided: true, large: false, width: 0) == (false, false), "closed")
    }

    /// Folding and opening change only the layout; the date, booking and days must hold.
    func testABookingOpenedHalfFoldedIsStillThereAcrossTheThreeDays() async {
        let model = model(StubDiaryClient(bookings: [booking("a", date: "2027-01-05")]))
        await model.load()
        await model.show("2027-01-05")
        model.holdDays()
        XCTAssertNotNil(model.row(id: "a"))
        await model.refreshQuietly()
        XCTAssertEqual(model.date, "2027-01-05")
        XCTAssertNotNil(model.row(id: "a"))
        XCTAssertTrue(rangeDates(model)?.contains("2027-01-05") == true)
    }

    /// Seen in the sample: picking Friday 15 showed 12, 13 and 15, with Thursday missing.
    func testPickingAClosedDayKeepsThreeDaysInARowWithTheirOwnBookings() async {
        let model = model(StubDiaryClient(bookings: [
            booking("wed", date: "2027-01-13"), booking("fri", date: "2027-01-15"),
        ]))
        await model.load()
        await model.show("2027-01-15")
        XCTAssertEqual(model.shownDates, ["2027-01-13", "2027-01-14", "2027-01-15"])
        guard case .loaded(let days) = model.range else { return XCTFail("not read") }
        XCTAssertEqual(days.map(\.date), model.shownDates)
        XCTAssertEqual(days.map { $0.items.map(\.row.id) }, [["wed"], [], ["fri"]])
    }

    func testTheMonthRunsInWholeWeeksAcrossTheYear() async {
        let weeks = StaffDiarySelector.monthWeeks("2026-12-29")
        XCTAssertEqual(weeks.count, 5)
        XCTAssertEqual(weeks.first?.first, "2026-11-30")
        XCTAssertEqual(weeks.last?.last, "2027-01-03")
        XCTAssertTrue(weeks.allSatisfy { $0.count == 7 })
        XCTAssertEqual(StaffDiarySelector.monthStart("2026-12-29", shiftedBy: 1), "2027-01-01")
        XCTAssertEqual(StaffDiarySelector.monthStart("2027-01-15", shiftedBy: -1), "2026-12-01")
        XCTAssertEqual(StaffDiarySelector.monthWeeks("2027-02-01").count, 4)
    }

    /// The half-open day column draws only `.loaded` for the chosen date.
    func testQuickDatePicksShowOnlyTheLastOne() async {
        let client = StubDiaryClient(bookings: [booking("jan", date: "2027-01-05")])
        let model = model(client)
        await model.load()
        client.heldWeeks = ["2027-01-04"]
        let late = Task { await model.show("2027-01-05") }
        await until { client.waitingCount == 1 }
        XCTAssertEqual(model.state, .loading)
        await model.show("2026-12-16")
        client.release()
        await late.value
        guard case .loaded(let day) = model.state else { return XCTFail("not loaded") }
        XCTAssertEqual(day.date, "2026-12-16")
        client.failingWeeks = ["2027-02-01"]
        await model.show("2027-02-02")
        XCTAssertEqual(model.state, .failed)
    }

    /// Four working days: without holding, opening Tuesday would move the three along.
    func testOpeningABookingKeepsTheSameThreeDays() async {
        let model = model(StubDiaryClient(bookings: [booking("sat", date: "2026-12-19")]))
        await model.show("2026-12-19")
        let shown = model.shownDates
        model.holdDays()
        for date in shown {
            await model.show(date)
            XCTAssertEqual(model.shownDates, shown, date)
        }
    }

    func testTheCardListsWhatIsRecordedAndNothingElse() async {
        let read = StaffDiaryWeekRead(
            monday: "2026-12-14", bookings: [booking("a", date: "2026-12-15")], dogs: [], humans: [], settings: [])
        let day = StaffDiarySelector.day(week: read, date: "2026-12-15", now: tuesdayMorning)
        let row = day.items[0].row
        let facts = StaffDiarySelector.cardFacts(row)
        XCTAssertEqual(facts.first { $0.label == "Time" }?.value, "09:00")
        XCTAssertEqual(facts.first { $0.label == "Groom" }?.value, "Full Groom")
        XCTAssertFalse(facts.contains { $0.value.isEmpty })
        XCTAssertNil(facts.first { $0.label == "Add-ons" })
        XCTAssertNil(facts.first { $0.label == "Breed" && row.booking.breed.isEmpty })
    }

    func testEachArrowMovesTheRangeOneDayAndTodayStaysWithItsDate() async {
        let model = model(StubDiaryClient(bookings: []))
        await model.load()
        XCTAssertEqual(rangeDates(model), ["2026-12-14", "2026-12-15", "2026-12-16"])
        await model.turnDays(forward: true)
        XCTAssertEqual(rangeDates(model), ["2026-12-15", "2026-12-16", "2026-12-17"])
        guard case .loaded(let days) = model.range else { return XCTFail("not loaded") }
        XCTAssertEqual(days.map(\.isToday), [true, false, false])
        await model.turnDays(forward: false)
        await model.turnDays(forward: false)
        XCTAssertEqual(rangeDates(model), ["2026-12-13", "2026-12-14", "2026-12-15"])
        guard case .loaded(let earlier) = model.range else { return XCTFail("not loaded") }
        XCTAssertEqual(earlier.map(\.isToday), [false, false, true])
    }

    /// 2 and 3 January 2027 end one week; 4 January starts the next.
    func testARangeAcrossAWeekAndYearBoundaryKeepsEachDaysOwnFacts() async {
        let client = StubDiaryClient(bookings: [booking("old", date: "2026-12-31"), booking("new", date: "2027-01-04")])
        client.settings = [StaffDiaryDaySettingRow(
            setting_date: "2027-01-04", overrides: ["13:00": ["0": "blocked", "1": "blocked"]],
            closures: [StaffDiaryClosure(id: "c", from: "13:00", to: "13:30", reason: "Van")])]
        let model = model(client)
        await model.show("2026-12-31")
        for _ in 0..<8 where model.shownDates.last != "2027-01-04" { await model.turnDays(forward: true) }
        guard case .loaded(let days) = model.range else { return XCTFail("not loaded") }
        XCTAssertEqual(days.map(\.date), ["2027-01-02", "2027-01-03", "2027-01-04"])
        XCTAssertEqual(days.map { $0.items.map(\.row.id) }, [[], [], ["new"]])
        XCTAssertEqual(days.map(\.closures.count), [0, 0, 1])
        XCTAssertEqual(days[2].slots.first { $0.time == "13:00" }?.freeSeats, 0)
        XCTAssertTrue(client.weeksAsked.contains("2026-12-28") && client.weeksAsked.contains("2027-01-04"))
    }

    func testAWeekThatFailsIsNeverShownAsFreeAndCanBeRetried() async {
        let client = StubDiaryClient(bookings: [])
        client.failingWeeks = ["2027-01-04"]
        let model = model(client)
        await model.show("2027-01-01")
        for _ in 0..<8 where model.shownDates.last != "2027-01-04" { await model.turnDays(forward: true) }
        XCTAssertEqual(model.range, .failed)
        await model.turnDays(forward: false)
        XCTAssertNotNil(rangeDates(model), "the days within one read week still show")
        client.failingWeeks = []
        await model.turnDays(forward: true)
        XCTAssertEqual(rangeDates(model)?.last, "2027-01-04")
    }

    func testAnUnreadWeekShowsLoadingAndALateReplyNeverReplacesAnotherRange() async {
        let client = StubDiaryClient(bookings: [])
        let model = model(client)
        await model.load()
        await model.show("2027-01-01")
        client.heldWeeks = ["2027-01-04"]
        while model.shownDates.last != "2027-01-03" { await model.turnDays(forward: true) }
        let late = Task { await model.turnDays(forward: true) }
        await until { client.waitingCount == 1 }
        XCTAssertEqual(model.range, .loading)
        await model.show("2026-12-15")
        client.release()
        await late.value
        XCTAssertEqual(rangeDates(model), ["2026-12-14", "2026-12-15", "2026-12-16"])
    }

    func testQuickPressesAddUp() async {
        let client = StubDiaryClient(bookings: [])
        let model = model(client)
        await model.show("2027-01-01")
        let start = model.shownDates[0]
        client.heldWeeks = ["2027-01-04"]
        let presses = (0..<6).map { _ in Task { await model.turnDays(forward: true) } }
        await until { client.waitingCount > 0 && model.shownDates[0] == StaffDaySelector.shift(start, days: 6) }
        client.release()
        for press in presses { await press.value }
        XCTAssertEqual(rangeDates(model)?.first, StaffDaySelector.shift(start, days: 6))
    }

    /// The arrows pass over nothing, and the calendar still reaches any date.
    func testAPickedDateIsAlwaysAmongTheThreeShown() async {
        let model = model(StubDiaryClient(bookings: []))
        await model.turnDays(forward: true)
        for date in StaffDiarySelector.weekDates("2026-12-14") + ["2027-03-07", "2026-01-01"] {
            await model.show(date)
            XCTAssertTrue(model.shownDates.contains(date), date)
        }
    }

    func testTodayCanBeOpenedOnADateInAnotherYear() async {
        let client = StubDiaryClient(bookings: [booking("new", date: "2027-01-04")])
        let today = StaffTodayModel(client: client, clock: { Date(timeIntervalSince1970: 1_797_325_800) })
        for date in ["2026-12-31", "2027-01-04"] {
            await today.showDate(date)
            XCTAssertEqual(today.date, date)
        }
    }

    /// Tapping the same header again, after going back to the Diary, must still open Today.
    func testAskingForTheSameDateAgainIsANewRequest() async {
        let opener = StaffDayOpener()
        XCTAssertNil(opener.request)

        opener("2026-12-16")
        let first = opener.request
        opener("2026-12-16")

        XCTAssertEqual(first?.date, "2026-12-16")
        XCTAssertEqual(opener.request?.date, "2026-12-16")
        XCTAssertNotEqual(opener.request, first)
    }

    /// The screens aren't built here, so their wiring is read from the source.
    func testADateHeaderSendsItsOwnDateToToday() async throws {
        let app = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
            .appendingPathComponent("SmarterDog")
        func source(_ name: String) throws -> String {
            try String(contentsOf: app.appendingPathComponent(name), encoding: .utf8)
        }
        XCTAssertTrue(try source("StaffDiaryView.swift").contains("openStaffDay?(day.date)"))
        let root = try source("StaffRootView.swift")
        XCTAssertTrue(root.contains(".environment(\\.openStaffDay, dayOpener)"))
        XCTAssertTrue(root.contains(".onChange(of: dayOpener.request)"))
        XCTAssertTrue(root.contains("dateJump = jump\n            selectedTab = .today"))
        XCTAssertTrue(try source("StaffTodayView.swift").contains("jump.id != handledJump"))
    }

    func testAFailedFirstReadIsAFailureNeverAnEmptyDay() async {
        let client = StubDiaryClient(bookings: [])
        client.fail = true
        let model = model(client)
        await model.load()
        XCTAssertEqual(model.state, .failed)
        client.fail = false
        await model.load()
        XCTAssertEqual(loadedDay(model)?.hasBookings, false)
    }

    func testAFailedRefreshKeepsTheDayAndSaysItMayBeOutOfDate() async {
        let client = StubDiaryClient(bookings: [booking("a", date: "2026-12-15")])
        let model = model(client)
        await model.load()
        client.fail = true
        await model.refreshQuietly()
        XCTAssertEqual(loadedDay(model)?.items.map(\.id), ["a"])
        XCTAssertTrue(model.isStale)
        client.fail = false
        await model.refreshQuietly()
        XCTAssertFalse(model.isStale)
    }

    func testWithNoClientItFails() async {
        let model = StaffDiaryModel(client: nil, clock: { Date(timeIntervalSince1970: 1_797_325_800) })
        await model.load()
        XCTAssertEqual(model.state, .failed)
        XCTAssertFalse(model.canWrite)
    }

    func testTodaysActionsRunOnTheDiaryDayAndPatchIt() async throws {
        let client = StubDiaryClient(bookings: [booking("a", date: "2026-12-16")])
        let model = model(client)
        await model.load()
        await model.showNextDay()
        model.prepareActions()
        XCTAssertEqual(model.actions.date, "2026-12-16")
        let row = try XCTUnwrap(model.row(id: "a"))
        let saved = await model.actions.perform(.checkIn, on: row)
        XCTAssertTrue(saved)
        XCTAssertEqual(client.writes.count, 1)
        XCTAssertEqual(client.writes.first?.bookingId, "a")
        XCTAssertEqual(model.row(id: "a")?.booking.status, "Arrived", "the diary shows what the server saved")
        XCTAssertEqual(client.weeksAsked, ["2026-12-14"], "no second read was needed")
        XCTAssertEqual(model.actions.banner?.tone, .success)
        XCTAssertNotNil(model.actions.banner?.undo)
    }

    func testAMoveTheServerRefusedRefreshesTheDiaryDay() async throws {
        let client = StubDiaryClient(bookings: [booking("a", date: "2026-12-15")])
        let model = model(client)
        await model.load()
        model.prepareActions()
        client.refuseWrites = true
        client.bookings = [booking("a", date: "2026-12-15", status: "Arrived")]
        let row = try XCTUnwrap(model.row(id: "a"))
        let saved = await model.actions.perform(.checkIn, on: row)
        XCTAssertFalse(saved)
        XCTAssertEqual(model.row(id: "a")?.booking.status, "Arrived", "someone else's change reaches the diary")
    }

    func testRealtimeRefreshesTheWeek() async {
        let client = StubDiaryClient(bookings: [])
        let model = model(client)
        await model.load()
        client.bookings = [booking("new", date: "2026-12-15")]
        let listening = Task { await model.listenForRealtimeUpdates(coalesceWindow: .milliseconds(1)) }
        client.emitChange()
        for _ in 0..<50 where loadedDay(model)?.items.isEmpty != false {
            try? await Task.sleep(for: .milliseconds(10))
        }
        XCTAssertEqual(loadedDay(model)?.items.map(\.id), ["new"])
        listening.cancel()
        client.finishChanges()
        _ = await listening.value
    }
}

private final class StubDiaryClient: StaffDiaryClient, @unchecked Sendable {
    private let lock = NSLock()
    private var _bookings: [StaffBookingRow]
    private var _fail = false
    private var _refuseWrites = false
    private var _weeksAsked: [String] = []
    private var _writes: [StaffBookingWriteRequest] = []
    private var continuation: AsyncStream<Void>.Continuation?
    private let stream: AsyncStream<Void>

    init(bookings: [StaffBookingRow]) {
        _bookings = bookings
        var captured: AsyncStream<Void>.Continuation?
        stream = AsyncStream { captured = $0 }
        continuation = captured
    }

    var bookings: [StaffBookingRow] {
        get { lock.withLock { _bookings } }
        set { lock.withLock { _bookings = newValue } }
    }
    var fail: Bool {
        get { lock.withLock { _fail } }
        set { lock.withLock { _fail = newValue } }
    }
    var refuseWrites: Bool {
        get { lock.withLock { _refuseWrites } }
        set { lock.withLock { _refuseWrites = newValue } }
    }
    var weeksAsked: [String] { lock.withLock { _weeksAsked } }
    var writes: [StaffBookingWriteRequest] { lock.withLock { _writes } }

    var supportsWrites: Bool { true }

    var settings: [StaffDiaryDaySettingRow] = []
    var failingWeeks: Set<String> = []
    var heldWeeks: Set<String> = []
    private var waiting: [CheckedContinuation<Void, Never>] = []
    var waitingCount: Int { lock.withLock { waiting.count } }

    func release() {
        heldWeeks = []
        let resumed = lock.withLock { () -> [CheckedContinuation<Void, Never>] in
            defer { waiting = [] }
            return waiting
        }
        resumed.forEach { $0.resume() }
    }

    func loadWeek(_ monday: String) async throws -> StaffDiaryWeekRead {
        if heldWeeks.contains(monday) {
            await withCheckedContinuation { continuation in lock.withLock { waiting.append(continuation) } }
        }
        if failingWeeks.contains(monday) { throw StaffDayClientError.server("offline") }
        let (rows, fail) = lock.withLock { () -> ([StaffBookingRow], Bool) in
            _weeksAsked.append(monday)
            return (_bookings, _fail)
        }
        if fail { throw StaffDayClientError.server("offline") }
        let dates = Set(StaffDiarySelector.weekDates(monday))
        return StaffDiaryWeekRead(monday: monday, bookings: rows.filter { dates.contains($0.booking_date) }, dogs: [], humans: [], settings: settings.filter { dates.contains($0.setting_date) })
    }

    func loadDay(_ date: String) async throws -> StaffDayRead {
        StaffDayRead(bookings: bookings.filter { $0.booking_date == date }, dogs: [], humans: [], setting: nil)
    }

    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        let refused = lock.withLock { () -> Bool in
            _writes.append(request)
            return _refuseWrites
        }
        if refused { return .notMatched }
        guard var row = bookings.first(where: { $0.id == request.bookingId }) else { return .notMatched }
        if case .value(let status) = request.patch.status { row.status = status }
        row.staff_revision = (row.staff_revision ?? 0) + 1
        let saved = row
        lock.withLock { _bookings = _bookings.map { $0.id == saved.id ? saved : $0 } }
        return .updated(saved)
    }

    func observeBookings() -> AsyncStream<Void> { stream }
    func emitChange() { continuation?.yield() }
    func finishChanges() { continuation?.finish() }
}
