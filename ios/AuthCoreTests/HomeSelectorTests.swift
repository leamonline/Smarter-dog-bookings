import XCTest
@testable import AuthCore

final class HomeSelectorTests: XCTestCase {
    // 22 Nov 2026 12:00 UTC is 12:00 in London (GMT).
    private let now = ISO8601DateFormatter().date(from: "2026-11-22T12:00:00Z")!

    private let dogs = [
        DogRow(id: "d1", name: "Luna", breed: "Cockapoo", size: "medium", photo_path: nil),
        DogRow(id: "d2", name: "  ", breed: nil, size: "large", photo_path: "d2/photo.jpg"),
        DogRow(id: "d3", name: "Bella", breed: "Poodle", size: nil, photo_path: ""),
    ]

    private func booking(_ id: String, _ date: String, _ slot: String, _ status: String, dog: String = "d1") -> BookingRow {
        BookingRow(id: id, booking_date: date, slot: slot, service: "Full Groom", status: status, dog_id: dog)
    }

    func testOnlyLiveVisitsFromTodayAreUpcoming() {
        let rows = [
            booking("past", "2026-11-16", "09:00", "Completed"),
            booking("yesterday", "2026-11-21", "09:00", "Booked"),
            booking("cancelled", "2026-12-01", "09:00", "Cancelled"),
            booking("noshow", "2026-12-01", "10:00", "No-show"),
            booking("done", "2026-11-23", "10:00", "Completed"),
            booking("ok", "2026-12-01", "09:30", "Booked"),
        ]
        let result = HomeSelector.upcoming(from: rows, dogs: dogs, now: now)
        XCTAssertEqual(result.map(\.id), ["ok"])
    }

    func testSoonestFirstByDateThenSlot() {
        let rows = [
            booking("c", "2026-12-07", "08:30", "Booked"),
            booking("b", "2026-11-23", "12:00", "Reconfirmed"),
            booking("a", "2026-11-23", "08:30:00", "Booked"),
        ]
        XCTAssertEqual(HomeSelector.upcoming(from: rows, dogs: dogs, now: now).map(\.id), ["a", "b", "c"])
    }

    func testTodayCountsAndIsFlaggedAndInProgressStaysVisible() {
        let rows = [booking("t", "2026-11-22", "09:00", "Arrived")]
        let result = HomeSelector.upcoming(from: rows, dogs: dogs, now: now)
        XCTAssertEqual(result.count, 1)
        XCTAssertTrue(result[0].isToday)
        XCTAssertEqual(result[0].statusText, "Arrived")
    }

    func testTodayIsTheLondonDayNotTheUTCDay() {
        // 00:30 on 1 July 2026 in London (BST) is still 30 June 23:30 UTC.
        let justAfterMidnight = ISO8601DateFormatter().date(from: "2026-06-30T23:30:00Z")!
        XCTAssertEqual(HomeSelector.londonDate(justAfterMidnight), "2026-07-01")
        let winter = ISO8601DateFormatter().date(from: "2026-12-01T00:10:00Z")!
        XCTAssertEqual(HomeSelector.londonDate(winter), "2026-12-01")
    }

    func testDisplayText() {
        let rows = [
            booking("x", "2026-12-01", "09:30:00", "Booked"),
            BookingRow(id: "y", booking_date: "2026-12-02", slot: "10:00:00", service: "bath-and-brush", status: "Booked", dog_id: "d1"),
            BookingRow(id: "z", booking_date: "2026-12-03", slot: "10:30:00", service: "bath-and-deshed", status: "Booked", dog_id: "d1"),
            BookingRow(id: "p", booking_date: "2026-12-04", slot: "11:00:00", service: "puppy-groom", status: "Booked", dog_id: "d1"),
            BookingRow(id: "f", booking_date: "2026-12-05", slot: "11:30:00", service: "full-groom", status: "Booked", dog_id: "d1"),
        ]
        let items = HomeSelector.upcoming(from: rows, dogs: dogs, now: now)
        let item = items[0]
        XCTAssertEqual(item.dateText, "Tuesday 1 December")
        XCTAssertEqual(item.timeText, "Drop off 09:30")
        XCTAssertEqual(item.dogName, "Luna")
        XCTAssertEqual(item.service, "Full Groom")
        XCTAssertFalse(item.isToday)
        XCTAssertEqual(items[1].service, "Bath & Brush")
        XCTAssertEqual(items[2].service, "Bath & De-shed")
        XCTAssertEqual(items[3].service, "Puppy Groom")
        XCTAssertEqual(items[4].service, "Full Groom")
    }

    func testMissingDogOrServiceNeverShowsAnIdOrBlank() {
        let row = BookingRow(id: "x", booking_date: "2026-12-01", slot: "09:30", service: nil, status: "Booked", dog_id: "nope")
        let item = HomeSelector.upcoming(from: [row], dogs: dogs, now: now)[0]
        XCTAssertEqual(item.dogName, "Your dog")
        XCTAssertEqual(item.service, "Grooming")
    }

    func testUnreadableDateIsReturnedAsGivenRatherThanCrashing() {
        XCTAssertEqual(HomeSelector.dateText("soon"), "soon")
    }

    func testDogsAreSortedAndTidied() {
        let result = HomeSelector.dogs(from: dogs)
        XCTAssertEqual(result.map(\.name), ["Bella", "Luna", "Your dog"])
        XCTAssertEqual(result.first { $0.id == "d2" }?.sizeLetter, "L")
        XCTAssertEqual(result.first { $0.id == "d1" }?.sizeLetter, "M")
        XCTAssertNil(result.first { $0.id == "d3" }?.sizeLetter)
        XCTAssertNil(result.first { $0.id == "d3" }?.photoPath)
        XCTAssertEqual(result.first { $0.id == "d2" }?.photoPath, "d2/photo.jpg")
    }

    func testRowsDecodeFromTheDatabaseShape() throws {
        let json = """
        [{"id":"b1","booking_date":"2026-12-01","slot":"09:30:00","service":"Full Groom",
          "status":"Booked","dog_id":"d1","extra":"ignored"}]
        """
        let rows = try JSONDecoder().decode([BookingRow].self, from: Data(json.utf8))
        XCTAssertEqual(rows.first?.slot, "09:30:00")
        let dogJSON = #"[{"id":"d1","name":"Luna","breed":null,"size":"small","photo_path":null}]"#
        let dogRows = try JSONDecoder().decode([DogRow].self, from: Data(dogJSON.utf8))
        XCTAssertEqual(dogRows.first?.size, "small")
    }

    func testEachBookableServiceHasOneMascotAndWalkInsHaveNone() {
        XCTAssertEqual(ServiceMascot.assetName(forService: "full-groom"), "MascotFullGroom")
        XCTAssertEqual(ServiceMascot.assetName(forService: "bath-and-brush"), "MascotBathBrush")
        XCTAssertEqual(ServiceMascot.assetName(forService: "bath-and-deshed"), "MascotBathDeshed")
        XCTAssertEqual(ServiceMascot.assetName(forService: " puppy-groom "), "MascotPuppyGroom")
        XCTAssertEqual(ServiceMascot.assetName(forService: "Full Groom"), "MascotFullGroom")
        XCTAssertEqual(ServiceMascot.assetName(forService: "Bath & Brush"), "MascotBathBrush")
        XCTAssertEqual(ServiceMascot.assetName(forService: "Bath & De-shed"), "MascotBathDeshed")
        XCTAssertEqual(ServiceMascot.assetName(forService: " Puppy Groom "), "MascotPuppyGroom")
        // Walk-in services are not booked, so they never get a mascot on a booking card.
        XCTAssertNil(ServiceMascot.assetName(forService: "Nail clip"))
        XCTAssertNil(ServiceMascot.assetName(forService: "Grooming"))
        XCTAssertNil(ServiceMascot.assetName(forService: ""))
    }

    func testNailTrimsAreLeftOutOfTheCustomerLists() {
        let nail = BookingRow(id: "n", booking_date: "2026-12-01", slot: "10:00", service: "Nail Trim", status: "Booked", dog_id: "d1")
        let past = BookingRow(id: "p", booking_date: "2026-11-01", slot: "10:00", service: "nail-clip", status: "Completed", dog_id: "d1")
        let keep = booking("ok", "2026-12-01", "09:30", "Booked")
        XCTAssertTrue(CustomerFeature.isNailTrim("Nail Trim"))
        XCTAssertTrue(CustomerFeature.isNailTrim("Nail clip"))
        XCTAssertFalse(CustomerFeature.isNailTrim("Full Groom"))
        XCTAssertFalse(CustomerFeature.nailTrimIsBookable)
        XCTAssertEqual(HomeSelector.upcoming(from: [nail, keep], dogs: dogs, now: now).map(\.id), ["ok"])
        XCTAssertTrue(HomeSelector.pastVisits(from: [past], dogs: dogs, now: now).isEmpty)
        XCTAssertEqual(CustomerFeature.bookable(BookingService.allCases).map(\.rawValue), [
            "Full Groom", "Bath & Brush", "Bath & De-shed", "Puppy Groom",
        ])
    }

    func testAGroomFinishedTodayStaysOnThePastList() {
        let doneToday = booking("today", "2026-11-22", "09:30", "Completed")
        XCTAssertTrue(HomeSelector.upcoming(from: [doneToday], dogs: dogs, now: now).isEmpty)
        XCTAssertEqual(HomeSelector.pastVisits(from: [doneToday], dogs: dogs, now: now).map(\.id), ["today"])
    }

    func testReadyClockUsesTheSalonOffset() {
        XCTAssertEqual(VisitTiming.readyClock(slot: "10:00", offsetMinutes: 150), "12:30")
        XCTAssertNil(VisitTiming.readyClock(slot: "10:00", offsetMinutes: nil))
        XCTAssertEqual(HomeSelector.dayMonth("2026-11-11"), "11 November")
    }

    func testAMissingStatusIsBookedNotHidden() {
        let nullStatus = BookingRow(id: "n", booking_date: "2026-12-01", slot: "09:30", service: "Full Groom", status: nil, dog_id: "d1")
        let blankStatus = BookingRow(id: "b", booking_date: "2026-12-02", slot: "09:30", service: "Full Groom", status: "  ", dog_id: "d1")
        let cancelled = booking("c", "2026-12-03", "09:30", "Cancelled")
        let result = HomeSelector.upcoming(from: [nullStatus, blankStatus, cancelled], dogs: dogs, now: now)
        XCTAssertEqual(result.map(\.id), ["n", "b"])
        XCTAssertEqual(result.map(\.statusText), ["Booked", "Booked"])
    }
}
