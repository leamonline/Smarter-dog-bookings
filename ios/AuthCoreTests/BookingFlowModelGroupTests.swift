import XCTest
@testable import AuthCore

// The booking screen with several dogs: the group is picked, each dog gets a service, the
// times are the group's arrangements, and the confirm and booked screens cover every dog.
// Every test is `async` for the same Linux reason as `BookingFlowModelTests`.
@MainActor
final class BookingFlowModelGroupTests: XCTestCase {
    private final class FakeClient: SalonBookingDataClient, @unchecked Sendable {
        var rows: [BookingDogRow] = []
        var calendarFor: (String, String) -> SalonCalendar = { _, _ in .empty }
        var flagged: [ImmediateSlotRow] = []
        var sendResult: BookingSendResult = .created(ids: ["b1", "b2"])
        var readBack: [BookedRow]? = [
            BookedRow(id: "b1", deposit_required: false),
            BookedRow(id: "b2", deposit_required: false),
        ]
        var foundByDog: [String: [BookedRow]] = [:]
        var sentRequests: [BookingRequest] = []

        func loadDogs() async throws -> [BookingDogRow] { rows }
        func loadRules() async -> Data? { Data(#"{"bookingHorizonDays":28}"#.utf8) }
        func loadCalendar(from: String, to: String) async -> SalonCalendar { calendarFor(from, to) }
        func loadLastMinuteSlots() async -> [ImmediateSlotRow] { flagged }
        func createBooking(_ request: BookingRequest) async -> BookingSendResult {
            sentRequests.append(request)
            return sendResult
        }
        func loadBookings(ids: [String]) async -> [BookedRow]? { readBack }
        func findBookings(date: String) async -> [BookedRow]? { foundByDog.values.flatMap { $0 } }
    }

    // Monday 23 November 2026, 12:00 London. Tomorrow, Tuesday 24 November, is open.
    private let now: @Sendable () -> Date = { Date(timeIntervalSince1970: 1_795_435_200) }
    private let tuesday = "2026-11-24"

    private func row(_ id: String, _ name: String, size: String? = "medium", photo: String? = nil, pregnant: Bool = false) -> BookingDogRow {
        BookingDogRow(id: id, name: name, breed: "Cockapoo", size: size, is_pregnant: pregnant, photo_path: photo)
    }

    private var household: [BookingDogRow] {
        [row("1", "Biscuit"), row("2", "Rex", photo: "rex.jpg"), row("3", "Moose", size: "large"),
         row("4", "Pip", size: "small"), row("5", "Tilly", size: "small"), row("6", "Bella", pregnant: true)]
    }

    private func dog(_ model: BookingFlowModel, _ name: String) -> BookingDog {
        model.dogs.first { $0.name == name }!
    }

    private func loaded(canBook: Bool = false, configure: (FakeClient) -> Void = { _ in }) async -> (BookingFlowModel, FakeClient) {
        let client = FakeClient()
        client.rows = household
        configure(client)
        let model = BookingFlowModel(client: client, now: now, canBook: canBook)
        await model.loadDogs()
        return (model, client)
    }

    /// Biscuit and Rex picked, each with a service, on Tuesday's time step with the times read.
    private func timeStep(canBook: Bool = false, configure: (FakeClient) -> Void = { _ in }) async -> (BookingFlowModel, FakeClient) {
        let (model, client) = await loaded(canBook: canBook, configure: configure)
        model.toggle(dog: dog(model, "Biscuit"))
        model.toggle(dog: dog(model, "Rex"))
        model.select(service: .fullGroom, for: "1")
        model.select(service: .bathAndBrush, for: "2")
        await model.loadDateStep()
        model.select(date: tuesday)
        await model.advanceToSummary()
        await model.loadTimes()
        return (model, client)
    }

    private func summaryStep(configure: (FakeClient) -> Void = { _ in }) async -> (BookingFlowModel, FakeClient) {
        let (model, client) = await timeStep(canBook: true, configure: configure)
        model.select(time: "09:30")
        await model.advanceToSummary()
        XCTAssertEqual(model.step, .summary)
        return (model, client)
    }

    // MARK: picking the group

    func testDogsAreAddedAndTakenOutInPickOrderAndAFifthIsIgnored() async {
        let (model, _) = await loaded()
        for name in ["Rex", "Biscuit", "Moose", "Pip"] { model.toggle(dog: dog(model, name)) }
        XCTAssertEqual(model.selectedDogs.map(\.name), ["Rex", "Biscuit", "Moose", "Pip"])
        XCTAssertFalse(model.canAddDog)
        XCTAssertTrue(model.isGroup)

        model.toggle(dog: dog(model, "Tilly"))
        XCTAssertEqual(model.selectedDogIds.count, 4, "four is the most, as on the website")

        model.toggle(dog: dog(model, "Biscuit"))
        XCTAssertEqual(model.selectedDogs.map(\.name), ["Rex", "Moose", "Pip"])
        XCTAssertTrue(model.canAddDog)
    }

    func testABlockedDogCannotJoinTheGroup() async {
        let (model, _) = await loaded()
        model.toggle(dog: dog(model, "Bella"))
        XCTAssertTrue(model.selectedDogIds.isEmpty)
    }

    func testEveryDogNeedsAServiceAndEachIsOfferedForItsOwnSize() async {
        let (model, _) = await loaded()
        model.toggle(dog: dog(model, "Biscuit"))
        model.toggle(dog: dog(model, "Moose"))
        XCTAssertTrue(model.offeredServices(for: "1").contains(.puppyGroom))
        XCTAssertTrue(model.offeredServices(for: "3").contains(.puppyGroom), "a large dog can have Puppy Groom")
        XCTAssertTrue(model.offeredServices(for: "4").isEmpty, "Pip is not in the group")

        model.select(service: .puppyGroom, for: "4")
        XCTAssertNil(model.selectedService(for: "4"), "a dog outside the group cannot have a service")
        model.select(service: .fullGroom, for: "1")
        model.next()
        model.next()
        XCTAssertEqual(model.step, .service, "Moose has no service yet")
        model.select(service: .bathAndBrush, for: "3")
        model.next()
        XCTAssertEqual(model.step, .date)
        XCTAssertNotEqual(model.priceLine(for: .fullGroom, dogId: "1"), model.priceLine(for: .fullGroom, dogId: "3"))
    }

    // MARK: the date step

    func testADayWithRoomForOneDogButNotTwoIsFullForTheGroup() async {
        // Thirteen dogs already booked: one more fits under the daily cap of 14, two do not.
        let slots = BookingSlots.canonical
        let (model, _) = await loaded { client in
            let rows = (0..<13).map { OccupancyRow(booking_date: "2026-11-24", slot: slots[$0 % 10], size: "small") }
            client.calendarFor = { _, _ in SalonCalendar(openRows: [], occupancyRows: rows, blockedRows: []) }
        }
        model.toggle(dog: dog(model, "Biscuit"))
        await model.loadDateStep()
        XCTAssertEqual(model.dateWeeks.first?.days.first?.state, .open, "one dog fits")

        model.toggle(dog: dog(model, "Rex"))
        XCTAssertEqual(model.dateWeeks.first?.days.first?.state, .full, "two do not")
        model.select(date: tuesday)
        XCTAssertNil(model.selectedDate)
    }

    func testAddingADogThatNoLongerFitsTheChosenDayDropsTheDate() async {
        let slots = BookingSlots.canonical
        let (model, _) = await loaded { client in
            let rows = (0..<13).map { OccupancyRow(booking_date: "2026-11-24", slot: slots[$0 % 10], size: "small") }
            client.calendarFor = { _, _ in SalonCalendar(openRows: [], occupancyRows: rows, blockedRows: []) }
        }
        model.toggle(dog: dog(model, "Biscuit"))
        await model.loadDateStep()
        model.select(date: tuesday)
        XCTAssertEqual(model.selectedDate, tuesday)
        model.toggle(dog: dog(model, "Rex"))
        XCTAssertNil(model.selectedDate)
    }

    // MARK: the time step

    func testTheTimesAreTheGroupsArrangementsAndPickingOneTakesTheWholeArrangement() async {
        let (model, _) = await timeStep()
        XCTAssertEqual(model.step, .time)
        XCTAssertEqual(model.timesState, .loaded)
        XCTAssertEqual(model.offeredTimes, BookingSlots.canonical, "two medium dogs fit together in any slot of an empty day")
        model.select(time: "09:30")
        XCTAssertEqual(model.selectedTime, "09:30")
        XCTAssertEqual(Set(model.wizard.allocation?.assignments.map(\.slot) ?? []), ["09:30"])
        XCTAssertEqual(Set(model.wizard.allocation?.assignments.map(\.dogId) ?? []), ["1", "2"])
        XCTAssertNil(model.splitNote, "both dogs in the same slot")
        XCTAssertTrue(model.canContinue)
    }

    func testAGroupSplitAcrossTwoSlotsSaysWhichDogGoesWhen() async {
        // One seat left at 08:30: the 08:30 drop-off puts one dog there and the other at 09:00.
        let (model, _) = await timeStep { client in
            client.calendarFor = { _, _ in
                SalonCalendar(openRows: [], occupancyRows: [OccupancyRow(booking_date: "2026-11-24", slot: "08:30", size: "small")], blockedRows: [])
            }
        }
        model.select(time: "08:30")
        let slots = model.wizard.allocation?.assignments.map(\.slot).sorted()
        XCTAssertEqual(slots, ["08:30", "09:00"])
        let note = try? XCTUnwrap(model.splitNote)
        XCTAssertTrue(note?.hasPrefix("Biscuit ") == true, note ?? "nil")
        XCTAssertTrue(note?.contains("Rex ") == true, note ?? "nil")
        XCTAssertTrue(note?.contains("8:30am") == true && note?.contains("9:00am") == true, note ?? "nil")
    }

    func testChangingTheGroupDropsTheTimesAndTheChosenTime() async {
        let (model, _) = await timeStep()
        model.select(time: "09:30")
        model.toggle(dog: dog(model, "Pip"))
        XCTAssertTrue(model.offeredTimes.isEmpty, "times were for two dogs, not three")
        XCTAssertEqual(model.timesState, .idle)
        XCTAssertNil(model.selectedTime)
    }

    func testARereadKeepsTheDropOffTimeWithTheArrangementTheDayNowAllows() async {
        let (model, client) = await timeStep()
        model.select(time: "08:30")
        XCTAssertEqual(model.wizard.allocation?.assignments.map(\.slot), ["08:30", "08:30"])
        client.calendarFor = { _, _ in
            SalonCalendar(openRows: [], occupancyRows: [OccupancyRow(booking_date: "2026-11-24", slot: "08:30", size: "small")], blockedRows: [])
        }
        await model.loadTimes()
        XCTAssertEqual(model.selectedTime, "08:30")
        XCTAssertEqual(model.wizard.allocation?.assignments.map(\.slot).sorted(), ["08:30", "09:00"])
    }

    // MARK: confirming

    func testTheSummaryListsEveryDogAndTheRequestHasOneRowPerDogInPickOrder() async throws {
        let (model, client) = await summaryStep()
        let summary = try XCTUnwrap(model.summary)
        XCTAssertEqual(summary.dogName, "Biscuit and Rex")
        XCTAssertEqual(summary.dogs.map(\.name), ["Biscuit", "Rex"])
        XCTAssertEqual(summary.dogs.map(\.service), ["Full Groom", "Bath & Brush"])
        XCTAssertNotNil(summary.totalText)

        await model.confirm()
        XCTAssertEqual(client.sentRequests.count, 1)
        XCTAssertEqual(client.sentRequests.first?.p_bookings.map(\.dog_id), ["1", "2"])
        XCTAssertEqual(client.sentRequests.first?.p_bookings.map(\.slot), ["09:30", "09:30"])
        guard case .done(.booked(let booked)) = model.confirmState else { return XCTFail("\(model.confirmState)") }
        XCTAssertEqual(booked.dogLines, ["Biscuit · Full Groom", "Rex · Bath & Brush"])
        XCTAssertEqual(booked.bookingIds, ["b1", "b2"])
        XCTAssertEqual(booked.photoPath, "rex.jpg", "the first chosen dog with a photo, as on the website")
        XCTAssertEqual(booked.eventTitle, "Biscuit and Rex · Groom")
        XCTAssertEqual(booked.deposit, .none)
    }

    func testTheDepositIsTheSumOfEveryDogsRow() async {
        let (model, _) = await summaryStep { client in
            client.readBack = [
                BookedRow(id: "b1", deposit_required: true, deposit_amount: 10),
                BookedRow(id: "b2", deposit_required: true, deposit_amount: 10),
            ]
        }
        await model.confirm()
        guard case .done(.booked(let booked)) = model.confirmState else { return XCTFail("\(model.confirmState)") }
        XCTAssertEqual(booked.deposit, .due(amountPence: 2000))
    }

    func testIfOneDogsRowCannotBeReadBackNothingIsSaidAboutTheDeposit() async {
        let (model, _) = await summaryStep { client in
            client.readBack = [BookedRow(id: "b1", deposit_required: true, deposit_amount: 10)]
        }
        await model.confirm()
        guard case .done(.booked(let booked)) = model.confirmState else { return XCTFail("\(model.confirmState)") }
        XCTAssertEqual(booked.deposit, .unknown)
    }

    func testAGroupTimeTakenSinceItWasShownIsCaughtBeforeAnythingIsSent() async {
        let (model, client) = await summaryStep()
        // One seat left at 09:30 and both neighbours full: the pair can no longer drop off at 09:30.
        client.calendarFor = { _, _ in
            SalonCalendar(openRows: [], occupancyRows: [
                OccupancyRow(booking_date: "2026-11-24", slot: "09:30", size: "small"),
                OccupancyRow(booking_date: "2026-11-24", slot: "10:00", size: "small"),
                OccupancyRow(booking_date: "2026-11-24", slot: "10:00", size: "small"),
            ], blockedRows: [])
        }
        await model.confirm()
        XCTAssertTrue(client.sentRequests.isEmpty)
        XCTAssertEqual(model.confirmState, .done(.slotTaken))
        XCTAssertFalse(model.offeredTimes.contains("09:30"))
    }

    func testAnUnknownReplyLooksUpEveryDogAtItsOwnSlot() async {
        let (model, client) = await summaryStep { client in
            client.sendResult = .unknown
            client.foundByDog = [
                "1": [BookedRow(id: "b1", dog_id: "1", group_id: "group", created_at: "2026-11-23T12:00:01Z", booking_date: "2026-11-24", slot: "09:30:00", service: "full-groom", status: "Booked", deposit_required: false)],
                "2": [BookedRow(id: "b2", dog_id: "2", group_id: "group", created_at: "2026-11-23T12:00:01Z", booking_date: "2026-11-24", slot: "09:30:00", service: "bath-and-brush", status: "Booked", deposit_required: false)],
            ]
        }
        await model.confirm()
        XCTAssertEqual(client.sentRequests.count, 1, "never sent again by itself")
        guard case .done(.booked(let booked)) = model.confirmState else { return XCTFail("\(model.confirmState)") }
        XCTAssertEqual(booked.bookingIds, ["b1", "b2"])
        XCTAssertEqual(booked.deposit, .none)
    }

    func testUncertainGroupRejectsStaleSplitAndDuplicateRowsWithoutResending() async {
        let (model, client) = await summaryStep { $0.sendResult = .created(ids: ["b1"]) }
        await model.confirm()
        XCTAssertEqual(model.confirmState, .done(.unsure))
        let first = BookedRow(id: "b1", dog_id: "1", group_id: "g", created_at: "2026-11-23T12:00:01.123+00:00",
                              booking_date: "2026-11-24", slot: "09:30", service: "full-groom", status: "Booked")
        var second = BookedRow(id: "b2", dog_id: "2", group_id: "g", created_at: "2026-11-23T11:59:59Z",
                               booking_date: "2026-11-24", slot: "09:30", service: "bath-and-brush", status: "Booked")
        client.foundByDog = ["1": [first], "2": [second]]
        await model.checkOutcome()
        XCTAssertEqual(model.confirmState, .done(.unsure))
        second.created_at = first.created_at
        second.group_id = "other"
        client.foundByDog["2"] = [second]
        await model.checkOutcome()
        XCTAssertEqual(model.confirmState, .done(.unsure))
        second.group_id = "g"
        client.foundByDog["2"] = [second, second]
        await model.checkOutcome()
        XCTAssertEqual(model.confirmState, .done(.unsure))
        client.foundByDog["2"] = [second]
        await model.checkOutcome()
        XCTAssertEqual(model.bookedSummary?.bookingIds, ["b1", "b2"])
        XCTAssertEqual(client.sentRequests.count, 1)
    }

    func testPartialGroupStaysUnsure() async {
        let (model, _) = await summaryStep { client in
            client.sendResult = .unknown
            client.foundByDog = ["1": [BookedRow(id: "b1", dog_id: "1", group_id: "group", created_at: "2026-11-23T12:00:01Z", booking_date: "2026-11-24", slot: "09:30", service: "full-groom", status: "Booked", deposit_required: false)]]
        }
        await model.confirm()
        XCTAssertEqual(model.confirmState, .done(.unsure))
    }

    // MARK: the deposit over several rows

    func testTheDepositOverSeveralRows() async {
        let none = BookedRow(id: "a", deposit_required: false)
        let ten = BookedRow(id: "b", deposit_required: true, deposit_amount: 10)
        let noAmount = BookedRow(id: "c", deposit_required: true)
        let unread = BookedRow(id: "d")
        XCTAssertEqual(DepositNote.from(rows: [none, none], expected: 2), DepositNote.none)
        XCTAssertEqual(DepositNote.from(rows: [none, ten], expected: 2), .due(amountPence: 1000))
        XCTAssertEqual(DepositNote.from(rows: [ten, noAmount], expected: 2), .due(amountPence: 2000), "a row with no amount counts the flat figure")
        XCTAssertEqual(DepositNote.from(rows: [noAmount, noAmount], expected: 2), .due(amountPence: 2000), "two dogs hold twice the figure")
        XCTAssertEqual(DepositNote.from(rows: [ten, unread], expected: 2), .unknown)
        XCTAssertEqual(DepositNote.from(rows: [ten], expected: 2), .unknown, "a missing row")
        XCTAssertEqual(DepositNote.from(rows: nil, expected: 1), .unknown)
        XCTAssertEqual(DepositNote.from(rows: [ten], expected: 1), DepositNote.from(ten), "one dog is as before")
    }
}
