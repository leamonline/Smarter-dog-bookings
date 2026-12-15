import XCTest
@testable import AuthCore

/// Runs the Swift capacity engine against `capacity-parity.json`: every shared scenario
/// from the website's governed list, with the answers the REAL website engine gives.
/// `src/engine/capacityParityFixtures.ios.test.ts` fails if that file is out of date.
final class CapacityParityTests: XCTestCase {
    private struct Placed: Decodable {
        var slot: String
        var size: DogSize
    }

    private struct Verdict: Decodable {
        var allowed: Bool
        var reason: String?
        var needsApproval: Bool
    }

    private struct Scenario: Decodable {
        var id: String
        var kind: String
        var activeSlots: [String]
        var dailyCap: Int
        var existing: [Placed]
        var overrides: [String: [String: SeatOverride]]
        var offers: [String: [String]]
        var candidate: Placed?
        var verdict: Verdict?
        var dogs: [DogSize]?
        var allocations: [SlotAllocation]?
        /// The website's seat layout for every slot (`getSeatStatesForSlot`), as words.
        var seatStates: [String: [String]]

        var bookings: [EngineBooking] { existing.map { EngineBooking(slot: $0.slot, size: $0.size) } }

        /// `{"09:00": {"0": "blocked"}}` becomes `["09:00": [0: .blocked]]`.
        var seatOverrides: [String: [Int: SeatOverride]] {
            overrides.mapValues { Dictionary(uniqueKeysWithValues: $0.compactMap { key, value in Int(key).map { ($0, value) } }) }
        }
    }

    private struct File: Decodable {
        var scenarios: [Scenario]
    }

    private func load() throws -> [Scenario] {
        let url = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()
            .appendingPathComponent("capacity-parity.json")
        return try JSONDecoder().decode(File.self, from: Data(contentsOf: url)).scenarios
    }

    func testTheFileIsReadAndHasEveryKindOfScenario() throws {
        let scenarios = try load()
        XCTAssertGreaterThan(scenarios.count, 50)
        let singles = scenarios.filter { $0.kind == "single" }
        XCTAssertGreaterThan(singles.count, 30)
        XCTAssertTrue(singles.contains { $0.verdict?.allowed == true })
        XCTAssertTrue(singles.contains { $0.verdict?.allowed == false })
        XCTAssertEqual(Set(scenarios.map(\.id)).count, scenarios.count, "ids are unique")
        // The one-dog daily-cap edge (the three iPhone-only scenarios) is in the file.
        XCTAssertEqual(scenarios.filter { $0.id.hasPrefix("ios-one-dog") }.count, 3)
        XCTAssertEqual(scenarios.filter { $0.id.hasPrefix("ios-221") }.count, 2)
        XCTAssertEqual(scenarios.filter { $0.id.hasPrefix("ios-diary") }.count, 3)
    }

    /// The staff Diary's seat layout: every seat of every slot on every scenario's day is
    /// laid out exactly as the website lays it out, opened and blocked seats included.
    func testEverySeatOfEverySlotIsLaidOutLikeTheWebsite() throws {
        var kinds = Set<String>()
        for scenario in try load() {
            for slot in scenario.activeSlots {
                let expected = try XCTUnwrap(scenario.seatStates[slot], "\(scenario.id) \(slot)")
                let actual = CapacityEngine.seatStates(
                    scenario.bookings,
                    slot: slot,
                    activeSlots: scenario.activeSlots,
                    overrides: scenario.seatOverrides[slot] ?? [:]
                ).map(Self.word)
                XCTAssertEqual(actual, expected, "\(scenario.id) \(slot)")
                expected.forEach { kinds.insert($0.split(separator: ":").first.map(String.init) ?? $0) }
            }
        }
        XCTAssertEqual(kinds, ["booking", "reserved", "available", "blocked"], "the file exercises every kind of seat")
    }

    private static func word(_ seat: CapacityEngine.SeatState) -> String {
        switch seat {
        case .booking(let index): "booking:\(index)"
        case .reserved(let index): "reserved:\(index)"
        case .available(let opened): opened ? "available:open" : "available"
        case .blocked(let staff, let early): staff ? "blocked:staff" : (early ? "blocked:early" : "blocked")
        }
    }

    /// The verdict for one candidate dog, word for word including the reason.
    func testEverySingleScenarioGetsTheWebsitesVerdict() throws {
        for scenario in try load() where scenario.kind == "single" {
            let candidate = try XCTUnwrap(scenario.candidate, scenario.id)
            let expected = try XCTUnwrap(scenario.verdict, scenario.id)
            let actual = CapacityEngine.canBookSlot(
                scenario.bookings,
                slot: candidate.slot,
                size: candidate.size,
                activeSlots: scenario.activeSlots,
                overrides: scenario.seatOverrides[candidate.slot] ?? [:]
            )
            XCTAssertEqual(actual.allowed, expected.allowed, "\(scenario.id): allowed")
            XCTAssertEqual(actual.reason, expected.reason, "\(scenario.id): reason")
            XCTAssertEqual(actual.needsApproval, expected.needsApproval, "\(scenario.id): needsApproval")
        }
    }

    /// The slots the app would offer one dog of each size on every scenario's day.
    /// Compared with what the website's grouped search offers one dog, so this also
    /// proves "offer every slot canBookSlot allows, after the daily cap" is the same thing.
    func testTheTimesOfferedToOneDogMatchTheWebsiteForEverySize() throws {
        var checked = 0
        for scenario in try load() {
            for (name, expected) in scenario.offers {
                let size = try XCTUnwrap(DogSize(rawValue: name), name)
                let actual = CapacityEngine.offeredSlots(
                    size: size,
                    bookings: scenario.bookings,
                    activeSlots: scenario.activeSlots,
                    overrides: scenario.seatOverrides,
                    dailyCap: scenario.dailyCap
                )
                XCTAssertEqual(actual, expected, "\(scenario.id) / \(name)")
                checked += 1
            }
        }
        XCTAssertGreaterThan(checked, 150)
    }

    /// The website's whole grouped answer for every group scenario: the same drop-off times in
    /// the same order, and for each one the same dog in the same slot.
    func testEveryGroupGetsTheWebsitesArrangementDogByDog() throws {
        var groups = 0, split = 0
        for scenario in try load() where scenario.kind == "group" {
            let sizes = try XCTUnwrap(scenario.dogs, scenario.id)
            let expected = try XCTUnwrap(scenario.allocations, scenario.id)
            let dogs = sizes.enumerated().map { GroupDog(id: "dog-\($0.offset)", size: $0.element) }
            let actual = CapacityEngine.groupedAllocations(
                dogs: dogs,
                bookings: scenario.bookings,
                activeSlots: scenario.activeSlots,
                overrides: scenario.seatOverrides,
                dailyCap: scenario.dailyCap
            )
            XCTAssertEqual(actual.map(\.dropOffTime), expected.map(\.dropOffTime), "\(scenario.id): drop-off times")
            XCTAssertEqual(actual, expected, "\(scenario.id): which dog goes where")
            groups += 1
            split += expected.filter { Set($0.assignments.map(\.slot)).count > 1 }.count
        }
        XCTAssertGreaterThan(groups, 20)
        XCTAssertGreaterThan(split, 30, "the file includes groups split across two slots")
    }

    /// One dog through the grouped search gives the same times as `offeredSlots`, so the
    /// one-dog flow and the several-dog flow cannot disagree.
    func testOneDogThroughTheGroupedSearchMatchesTheOneDogOffer() throws {
        for scenario in try load() {
            for size in [DogSize.small, .medium, .large] {
                let grouped = CapacityEngine.groupedAllocations(
                    dogs: [GroupDog(id: "only", size: size)], bookings: scenario.bookings,
                    activeSlots: scenario.activeSlots, overrides: scenario.seatOverrides, dailyCap: scenario.dailyCap
                )
                let single = CapacityEngine.offeredSlots(
                    size: size, bookings: scenario.bookings, activeSlots: scenario.activeSlots,
                    overrides: scenario.seatOverrides, dailyCap: scenario.dailyCap
                )
                XCTAssertEqual(grouped.map(\.dropOffTime), single, "\(scenario.id) / \(size)")
            }
        }
    }

    func testNoDogsOrMoreThanFourOfferNothing() {
        XCTAssertEqual(CapacityEngine.groupedAllocations(dogs: [], bookings: [], activeSlots: BookingSlots.canonical), [])
        let five = (0..<5).map { GroupDog(id: "d\($0)", size: .small) }
        XCTAssertEqual(CapacityEngine.groupedAllocations(dogs: five, bookings: [], activeSlots: BookingSlots.canonical), [])
    }

    func testTheOrderTheDogsArePickedInDoesNotChangeTheArrangement() {
        // The search sorts the dogs itself (largest first, then id), as the website does.
        let a = GroupDog(id: "11111111-1111-4111-8111-111111111111", size: .small)
        let b = GroupDog(id: "22222222-2222-4222-8222-222222222222", size: .large)
        let c = GroupDog(id: "33333333-3333-4333-8333-333333333333", size: .small)
        let one = CapacityEngine.groupedAllocations(dogs: [a, b, c], bookings: [], activeSlots: BookingSlots.canonical)
        let two = CapacityEngine.groupedAllocations(dogs: [c, a, b], bookings: [], activeSlots: BookingSlots.canonical)
        XCTAssertFalse(one.isEmpty)
        XCTAssertEqual(one, two)
    }

    // MARK: spot checks that do not depend on the file

    func testAnEmptyDayOffersTheWholeGridToASmallDog() {
        XCTAssertEqual(
            CapacityEngine.offeredSlots(size: .small, bookings: [], activeSlots: BookingSlots.canonical),
            BookingSlots.canonical
        )
    }

    func testALargeDogIsOnlyOfferedTheTimesTheSalonAllows() {
        let offered = CapacityEngine.offeredSlots(size: .large, bookings: [], activeSlots: BookingSlots.canonical)
        // Not 09:30 to 11:30, which need a manager's approval.
        XCTAssertEqual(offered, ["08:30", "09:00", "12:00", "12:30", "13:00"])
        let midMorning = CapacityEngine.canBookSlot([], slot: "10:00", size: .large, activeSlots: BookingSlots.canonical)
        XCTAssertFalse(midMorning.allowed)
        XCTAssertTrue(midMorning.needsApproval)
    }

    func testALargeDogAtNoonClosesTheLastSlotForEveryone() {
        let day = [EngineBooking(slot: "12:00", size: .large)]
        XCTAssertFalse(CapacityEngine.offeredSlots(size: .small, bookings: day, activeSlots: BookingSlots.canonical).contains("13:00"))
        XCTAssertFalse(CapacityEngine.canBookSlot(day, slot: "13:00", size: .small, activeSlots: BookingSlots.canonical).allowed)
    }

    func testTheDailyCapStopsEveryOffer() {
        let full = (0..<14).map { _ in EngineBooking(slot: "09:00", size: .small) }
        XCTAssertEqual(CapacityEngine.offeredSlots(size: .small, bookings: full, activeSlots: BookingSlots.canonical), [])
        let oneLeft = Array(full.dropLast())
        XCTAssertFalse(
            CapacityEngine.offeredSlots(size: .small, bookings: oneLeft, activeSlots: BookingSlots.canonical).isEmpty,
            "13 of 14 dogs booked: one place is still offered"
        )
        XCTAssertEqual(CapacityEngine.dailyDogCap, 14)
    }
}
