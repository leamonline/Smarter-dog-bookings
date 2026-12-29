import XCTest
@testable import AuthCore

/// Synthetic data only. Calls can be held and released to put answers out of order.
@MainActor
private final class Client: SalonBookingDataClient, @unchecked Sendable {
    var rows = [BookingDogRow(id: "1", name: "Biscuit", breed: "Cockapoo", size: "medium", is_pregnant: false)]
    var fails = false
    var holdDogs = false
    var heldDogs: [CheckedContinuation<Bool, Never>] = []
    var rulesJSON: Data? = Data(#"{"bookingHorizonDays":60}"#.utf8)
    var calendarFor: (String, String) -> SalonCalendar = { _, _ in .empty }
    var holdCalendar = false
    var heldCalendar: [CheckedContinuation<Void, Never>] = []

    var sends = 0
    func createBooking(_ request: BookingRequest) async -> BookingSendResult { sends += 1; return .unknown }
    func loadDogs() async throws -> [BookingDogRow] {
        var failNow = fails
        if holdDogs { failNow = await withCheckedContinuation { heldDogs.append($0) } }
        if failNow { throw URLError(.notConnectedToInternet) }
        return rows
    }
    func loadRules() async -> Data? { rulesJSON }
    func loadLastMinuteSlots() async -> [ImmediateSlotRow] { [] }
    func loadCalendar(from: String, to: String) async -> SalonCalendar {
        let answer = calendarFor(from, to)
        if holdCalendar { await withCheckedContinuation { heldCalendar.append($0) } }
        return answer
    }
}

private let now: @Sendable () -> Date = { Date(timeIntervalSince1970: 1_795_435_200) } // Mon 23 Nov 2026
private let unreadable = SalonCalendar(openRows: [], occupancyRows: nil, blockedRows: [])

@MainActor
private func until(_ condition: () -> Bool) async {
    for _ in 0..<10_000 where !condition() { await Task.yield() }
    XCTAssertTrue(condition(), "the held call never arrived")
}

@MainActor
final class BookingRetryOrderTests: XCTestCase {
    private func ready(canBook: Bool = false) async -> (BookingFlowModel, Client) {
        let client = Client()
        let model = BookingFlowModel(client: client, now: now, canBook: canBook)
        await model.loadDogs()
        await model.loadDateStep()
        model.select(dog: model.dogs[0])
        model.select(service: .fullGroom)
        return (model, client)
    }

    /// Two taps on "Try again": the second answers first, then the first fails.
    func testALateDogFailureDoesNotReplaceALaterSuccess() async {
        let client = Client(); client.holdDogs = true
        let model = BookingFlowModel(client: client, now: now)
        let first = Task { await model.loadDogs() }
        await until { client.heldDogs.count == 1 }
        let second = Task { await model.loadDogs() }
        await until { client.heldDogs.count == 2 }
        client.heldDogs[1].resume(returning: false); await second.value
        client.heldDogs[0].resume(returning: true); await first.value
        XCTAssertEqual(model.dogs.map(\.name), ["Biscuit"], "state is \(model.dogsState)")
    }

    /// While page 2 is still loading, the answer for page 1 must not make its days pickable.
    func testDaysOnAPageStillLoadingAreNotOffered() async {
        let (model, client) = await ready()
        client.holdCalendar = true
        let paging = Task { await model.showDatePage(1) }
        await until { client.heldCalendar.count == 1 }
        XCTAssertEqual(model.calendarState, .loading)
        let open = model.dateWeeks.flatMap(\.days).filter(\.isSelectable).map(\.date)
        client.heldCalendar[0].resume(); await paging.value
        XCTAssertEqual(open, [], "selectable before page 2 was read")
    }

    func testARetryKeepsTheFailureOnScreenAndSaysItIsLoading() async {
        let client = Client(); client.fails = true
        let model = BookingFlowModel(client: client, now: now)
        await model.loadDogs()
        XCTAssertFalse(model.isLoadingDogs)
        client.holdDogs = true
        let retry = Task { await model.loadDogs() }
        await until { client.heldDogs.count == 1 }
        XCTAssertTrue(model.isLoadingDogs)
        XCTAssertEqual(model.dogsState, .failed)
        client.heldDogs[0].resume(returning: false); await retry.value
        XCTAssertFalse(model.isLoadingDogs)
        XCTAssertEqual(model.dogs.map(\.name), ["Biscuit"])
    }

    func testASupersededReadDoesNotEndTheLoadingState() async {
        let client = Client(); client.holdDogs = true
        let model = BookingFlowModel(client: client, now: now)
        let first = Task { await model.loadDogs() }
        await until { client.heldDogs.count == 1 }
        let second = Task { await model.loadDogs() }
        await until { client.heldDogs.count == 2 }
        client.heldDogs[0].resume(returning: false); await first.value
        XCTAssertTrue(model.isLoadingDogs)
        client.heldDogs[1].resume(returning: false); await second.value
        XCTAssertFalse(model.isLoadingDogs)
    }

    /// The same calls the Book button makes. It stays enabled after a failed re-read, as a retry.
    func testBookSendsNothingWhileTheDayCannotBeReadThenSendsOnce() async {
        let (model, client) = await ready(canBook: true)
        model.select(date: "2026-11-24")
        await model.loadTimes()
        model.select(time: "09:30")
        client.calendarFor = { _, _ in unreadable }
        await model.advanceToSummary()
        await model.confirm()
        XCTAssertEqual(model.timesState, .failed)
        XCTAssertEqual(model.step, .time)
        XCTAssertEqual(client.sends, 0)
        client.calendarFor = { _, _ in .empty }
        await model.advanceToSummary()
        await model.confirm()
        XCTAssertEqual(client.sends, 1)
    }
}
