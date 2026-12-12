import XCTest
@testable import AuthCore

/// Several dogs in one visit (step 2 of the several-dogs plan). The website is the reference:
/// up to 4 dogs, a service each, an arrangement for the time, and one row per dog in pick order.
final class BookingWizardGroupTests: XCTestCase {
    private func dog(_ id: String, _ name: String, size: DogSize? = .medium, pregnant: Bool = false) -> BookingDog {
        BookingDog(id: id, name: name, breed: "Cockapoo", confirmedSize: size, isPregnant: pregnant)
    }

    private let window = ["2026-12-01", "2026-12-02"]
    private let date = "2026-12-01"

    private func calendar(bookings: [OccupancyRow] = [], blocked: [BlockedSeatRow] = []) -> SalonCalendar {
        SalonCalendar(
            openRows: [OpenDayRow(setting_date: date, is_open: true)],
            occupancyRows: bookings,
            blockedRows: blocked
        )
    }

    /// Luna (medium) then Moose (large), both serviced, on the date.
    private func pair() throws -> BookingWizardState {
        var state = BookingWizardState()
        try state.toggle(dog: dog("luna", "Luna"))
        try state.toggle(dog: dog("moose", "Moose", size: .large))
        try state.choose(service: .fullGroom, for: "luna")
        try state.choose(service: .bathAndBrush, for: "moose")
        try state.choose(date: date, window: window)
        return state
    }

    // MARK: dogs

    func testUpToFourDogsAndAFifthIsRefused() throws {
        var state = BookingWizardState()
        for n in 1...4 { try state.toggle(dog: dog("d\(n)", "Dog \(n)")) }
        XCTAssertEqual(state.dogs.map(\.id), ["d1", "d2", "d3", "d4"])
        XCTAssertThrowsError(try state.toggle(dog: dog("d5", "Dog 5"))) {
            XCTAssertEqual($0 as? BookingWizardError, .tooManyDogs)
        }
        XCTAssertEqual(state.dogs.count, 4)
    }

    func testABlockedDogCannotJoinTheGroup() {
        var state = BookingWizardState()
        XCTAssertThrowsError(try state.toggle(dog: dog("p", "Pip", pregnant: true)))
        XCTAssertThrowsError(try state.toggle(dog: dog("u", "Unsized", size: nil)))
        XCTAssertTrue(state.dogs.isEmpty)
    }

    func testTogglingADogAgainTakesItOutWithItsService() throws {
        var state = try pair()
        try state.toggle(dog: dog("luna", "Luna"))
        XCTAssertEqual(state.dogs.map(\.id), ["moose"])
        XCTAssertNil(state.services["luna"])
        XCTAssertEqual(state.services["moose"], .bathAndBrush, "the other dog keeps its service")
        XCTAssertEqual(state.date, date, "the date stays")
    }

    func testAddingOrRemovingADogClearsTheTime() throws {
        var state = try pair()
        let offered = TimePlanner.arrangements(date: date, dogs: state.groupDogs, calendar: calendar(), lastMinuteRows: [], isLastMinute: false)
        try state.choose(allocation: XCTUnwrap(offered.first), offered: offered)
        XCTAssertNotNil(state.time)
        try state.toggle(dog: dog("rex", "Rex"))
        XCTAssertNil(state.time, "the arrangement was for two dogs, not three")

        let two = TimePlanner.arrangements(date: date, dogs: state.groupDogs, calendar: calendar(), lastMinuteRows: [], isLastMinute: false)
        try state.choose(allocation: XCTUnwrap(two.first), offered: two)
        state.remove(dogId: "rex")
        XCTAssertNil(state.time)
    }

    func testTheOneDogPickerStillReplacesTheGroup() throws {
        var state = try pair()
        try state.choose(dog: dog("rex", "Rex"))
        XCTAssertEqual(state.dogs.map(\.id), ["rex"])
        XCTAssertEqual(state.service, .fullGroom, "the first dog's service moves to the new dog")
    }

    // MARK: services

    func testEveryDogNeedsAServiceBeforeTheStepIsDone() throws {
        var state = BookingWizardState()
        try state.toggle(dog: dog("luna", "Luna"))
        try state.toggle(dog: dog("moose", "Moose", size: .large))
        XCTAssertTrue(state.next())
        XCTAssertEqual(state.step, .service)
        try state.choose(service: .fullGroom, for: "luna")
        XCTAssertFalse(state.canContinue, "Moose has no service yet")
        try state.choose(service: .bathAndBrush, for: "moose")
        XCTAssertTrue(state.canContinue)
    }

    func testPuppyGroomIsRefusedForTheLargeDogOnly() throws {
        var state = BookingWizardState()
        try state.toggle(dog: dog("pip", "Pip", size: .small))
        try state.toggle(dog: dog("moose", "Moose", size: .large))
        XCTAssertNoThrow(try state.choose(service: .puppyGroom, for: "pip"))
        XCTAssertThrowsError(try state.choose(service: .puppyGroom, for: "moose")) {
            XCTAssertEqual($0 as? BookingWizardError, .serviceNotOffered)
        }
        XCTAssertThrowsError(try state.choose(service: .fullGroom, for: "not-picked"))
    }

    // MARK: times

    func testTheArrangementMustBeOneOfferedAndPlaceEveryDog() throws {
        var state = try pair()
        let offered = TimePlanner.arrangements(date: date, dogs: state.groupDogs, calendar: calendar(), lastMinuteRows: [], isLastMinute: false)
        let stranger = SlotAllocation(dropOffTime: "09:00", assignments: [
            SlotAssignment(dogId: "luna", slot: "09:00"), SlotAssignment(dogId: "rex", slot: "09:00"),
        ])
        XCTAssertThrowsError(try state.choose(allocation: stranger, offered: offered + [stranger]), "Rex is not in the group")
        let notOffered = SlotAllocation(dropOffTime: "07:00", assignments: [
            SlotAssignment(dogId: "luna", slot: "07:00"), SlotAssignment(dogId: "moose", slot: "07:00"),
        ])
        XCTAssertThrowsError(try state.choose(allocation: notOffered, offered: offered))
        XCTAssertThrowsError(try state.choose(time: "09:00", offered: ["09:00"]), "two dogs need an arrangement, not a time")
    }

    func testArrangementsAreTheWebsitesInTimeOrder() throws {
        let state = try pair()
        let bookings = calendar().bookings(on: date) ?? []
        let engine = CapacityEngine.groupedAllocations(dogs: state.groupDogs, bookings: bookings, activeSlots: BookingSlots.canonical)
        let offered = TimePlanner.arrangements(date: date, dogs: state.groupDogs, calendar: calendar(), lastMinuteRows: [], isLastMinute: false)
        XCTAssertEqual(Set(offered.map(\.dropOffTime)), Set(engine.map(\.dropOffTime)))
        XCTAssertEqual(offered.map(\.dropOffTime), offered.map(\.dropOffTime).sorted())
        for allocation in offered {
            XCTAssertEqual(engine.first { $0.dropOffTime == allocation.dropOffTime }, allocation, "the same dogs in the same slots")
        }
    }

    func testAClosedOrUnreadDayOffersNoArrangements() throws {
        let dogs = try pair().groupDogs
        let closed = SalonCalendar(openRows: [OpenDayRow(setting_date: date, is_open: false)], occupancyRows: [], blockedRows: [])
        XCTAssertTrue(TimePlanner.arrangements(date: date, dogs: dogs, calendar: closed, lastMinuteRows: [], isLastMinute: false).isEmpty)
        XCTAssertTrue(TimePlanner.arrangements(date: date, dogs: dogs, calendar: SalonCalendar(openRows: nil, occupancyRows: nil, blockedRows: nil), lastMinuteRows: [], isLastMinute: false).isEmpty,
                      "no bookings read means no times, not guesses")
    }

    func testLastMinuteNeedsEverySlotOfTheArrangementFlagged() throws {
        // Three dogs never fit one slot, so the third spills into the next one.
        let dogs = [GroupDog(id: "a", size: .medium), GroupDog(id: "b", size: .medium), GroupDog(id: "c", size: .medium)]
        let onlyOne = [ImmediateSlotRow(setting_date: date, slot: "08:30")]
        XCTAssertTrue(
            TimePlanner.arrangements(date: date, dogs: dogs, calendar: calendar(), lastMinuteRows: onlyOne, isLastMinute: true).isEmpty,
            "the second dog would spill into an unflagged slot"
        )
        let both = onlyOne + [ImmediateSlotRow(setting_date: date, slot: "09:00")]
        let offered = TimePlanner.arrangements(date: date, dogs: dogs, calendar: calendar(), lastMinuteRows: both, isLastMinute: true)
        XCTAssertEqual(offered.map(\.dropOffTime), ["08:30"], "09:00 would spill into an unflagged 09:30")
        XCTAssertEqual(offered.first?.assignments.map(\.slot), ["08:30", "08:30", "09:00"])
        XCTAssertTrue(
            TimePlanner.arrangements(date: date, dogs: dogs, calendar: calendar(), lastMinuteRows: [], isLastMinute: true).isEmpty,
            "no flags read means no last-minute times"
        )
        XCTAssertNil(DatePlanner.lastMinute(rows: onlyOne, dogs: dogs, calendar: calendar()))
        XCTAssertEqual(DatePlanner.lastMinute(rows: both, dogs: dogs, calendar: calendar()),
                       LastMinuteOffer(date: date, slots: ["08:30"]))
    }

    func testADayIsFullWhenNoArrangementFitsTheWholeGroup() {
        let three = [GroupDog(id: "a", size: .large), GroupDog(id: "b", size: .large), GroupDog(id: "c", size: .large)]
        // Thirteen dogs already in: one more fits the 14 cap, three do not.
        let busy = (0..<13).map { n in OccupancyRow(booking_date: date, slot: BookingSlots.canonical[n % 10], size: "small") }
        let cal = calendar(bookings: busy)
        XCTAssertEqual(DatePlanner.state(of: date, dogs: three, calendar: cal), .full)
        XCTAssertEqual(DatePlanner.state(of: date, dogs: [], calendar: calendar()), .full, "no dogs, nothing to offer")
        XCTAssertEqual(DatePlanner.state(of: date, dogs: [GroupDog(id: "a", size: .small)], calendar: calendar()), .open)
    }

    func testOneDogThroughTheGroupPathMatchesTheOneDogPath() throws {
        let cal = calendar(bookings: [OccupancyRow(booking_date: date, slot: "12:30", size: "small")])
        for size in [DogSize.small, .medium, .large] {
            let single = TimePlanner.offered(date: date, size: size, calendar: cal, lastMinuteRows: [], isLastMinute: false)
            let group = TimePlanner.arrangements(date: date, dogs: [GroupDog(id: "x", size: size)], calendar: cal, lastMinuteRows: [], isLastMinute: false)
            XCTAssertEqual(group.map(\.dropOffTime), single, "\(size)")
        }
    }

    // MARK: summary and request

    func testTheRequestSendsOneRowPerDogInPickOrderWithItsOwnSlot() throws {
        var state = try pair()
        // A split arrangement: each dog keeps the slot it was given.
        let split = SlotAllocation(dropOffTime: "12:00", assignments: [
            SlotAssignment(dogId: "luna", slot: "12:00"), SlotAssignment(dogId: "moose", slot: "12:30"),
        ])
        try state.choose(allocation: split, offered: [split])
        let request = try state.request()
        XCTAssertEqual(request.p_booking_date, date)
        XCTAssertEqual(request.p_bookings.map(\.dog_id), ["luna", "moose"], "the order the dogs were picked")
        XCTAssertEqual(request.p_bookings.map(\.slot), ["12:00", "12:30"])
        XCTAssertEqual(request.p_bookings.map(\.service), [BookingService.fullGroom.webId, BookingService.bathAndBrush.webId])
    }

    func testPickOrderWinsEvenWhenTheArrangementListsDogsByIdOrSlot() throws {
        var state = BookingWizardState()
        try state.toggle(dog: dog("zed", "Zed"))
        try state.toggle(dog: dog("abe", "Abe"))
        try state.choose(service: .fullGroom, for: "zed")
        try state.choose(service: .fullGroom, for: "abe")
        try state.choose(date: date, window: window)
        let allocation = SlotAllocation(dropOffTime: "09:00", assignments: [
            SlotAssignment(dogId: "abe", slot: "09:00"), SlotAssignment(dogId: "zed", slot: "09:30"),
        ])
        try state.choose(allocation: allocation, offered: [allocation])
        let rows = try state.request().p_bookings
        XCTAssertEqual(rows.map(\.dog_id), ["zed", "abe"])
        XCTAssertEqual(rows.map(\.slot), ["09:30", "09:00"])
    }

    func testTheSummaryNamesEveryDogAndAddsUpTheGuidePrices() throws {
        var state = try pair()
        let together = SlotAllocation(dropOffTime: "08:30", assignments: [
            SlotAssignment(dogId: "luna", slot: "08:30"), SlotAssignment(dogId: "moose", slot: "09:00"),
        ])
        try state.choose(allocation: together, offered: [together])
        let summary = try XCTUnwrap(state.summary)
        XCTAssertEqual(summary.dogName, "Luna and Moose")
        XCTAssertEqual(summary.dogs.map(\.name), ["Luna", "Moose"])
        XCTAssertEqual(summary.dogs.map(\.slot), ["08:30", "09:00"])
        XCTAssertEqual(summary.dogs.map(\.service), ["Full Groom", "Bath & Brush"])
        XCTAssertEqual(summary.timeLabel, "8:30am", "the drop-off is the earliest slot")
        let luna = try XCTUnwrap(BookingService.fullGroom.pricePence(for: .medium))
        let moose = try XCTUnwrap(BookingService.bathAndBrush.pricePence(for: .large))
        XCTAssertEqual(summary.totalText, "From " + BookingService.formatPounds(luna + moose))
    }

    func testNamesReadLikeASentence() {
        XCTAssertEqual(BookingWizardState.names(["Luna"]), "Luna")
        XCTAssertEqual(BookingWizardState.names(["Luna", "Rex"]), "Luna and Rex")
        XCTAssertEqual(BookingWizardState.names(["Luna", "Rex", "Moose"]), "Luna, Rex and Moose")
    }

    func testEachDogKeepsItsOwnAddOns() throws {
        var state = try pair()
        try state.setAddOn("Flea Bath", on: true, for: "moose")
        try state.setAddOn("Anal Glands", on: true, for: "luna")
        let allocation = SlotAllocation(dropOffTime: "08:30", assignments: [
            SlotAssignment(dogId: "luna", slot: "08:30"), SlotAssignment(dogId: "moose", slot: "09:00"),
        ])
        try state.choose(allocation: allocation, offered: [allocation])
        XCTAssertEqual(try state.request().p_bookings.map(\.addons), [["Anal Glands"], ["Flea Bath"]])
    }
}
