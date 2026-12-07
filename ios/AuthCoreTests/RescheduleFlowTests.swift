import XCTest
@testable import AuthCore

final class RescheduleFlowTests: XCTestCase {
    private let target = RescheduleTarget(
        bookingId: "11111111-1111-1111-1111-111111111111",
        dogId: "22222222-2222-2222-2222-222222222222",
        dogName: "Bramble",
        service: .fullGroom,
        size: .medium,
        currentDateISO: "2026-11-24",
        currentSlot: "10:00"
    )

    func testAMoveIsNotSentWhileBookingIsOff() {
        let result = RescheduleFlow.call(
            target: target, dateISO: "2026-12-01", slot: "11:00", canBook: false
        )
        XCTAssertEqual(result, .failure(.bookingOff))
    }

    func testTheSameTimeIsNotSent() {
        let result = RescheduleFlow.call(
            target: target, dateISO: "2026-11-24", slot: "10:00", canBook: true
        )
        XCTAssertEqual(result, .failure(.sameTime))
    }

    func testANewTimeUsesTheBookingRowShapeAndNamesTheMove() throws {
        let call = try XCTUnwrap(RescheduleFlow.call(
            target: target, dateISO: "2026-12-01", slot: "11:30", canBook: true
        ).get())
        XCTAssertEqual(call.bookingId, target.bookingId)
        XCTAssertEqual(call.bookingDate, "2026-12-01")
        XCTAssertEqual(call.reason, "Rescheduled to Tuesday 1 December at 11:30")
        XCTAssertEqual(call.row.dog_id, target.dogId)
        XCTAssertEqual(call.row.slot, "11:30")
        XCTAssertEqual(call.row.service, "full-groom")
        XCTAssertEqual(call.row.payment, BookingRequest.defaultPayment)
        XCTAssertEqual(call.row.addons, [])
    }

    func testASlotOffTheGridIsRefusedBeforeItIsSent() {
        let result = RescheduleFlow.call(
            target: target, dateISO: "2026-12-01", slot: "07:15", canBook: true
        )
        XCTAssertEqual(result, .failure(.notBookable(.slotNotOnTheGrid("07:15"))))
    }

    func testABadDateIsRefusedBeforeItIsSent() {
        let result = RescheduleFlow.call(
            target: target, dateISO: "2026-02-31", slot: "10:00", canBook: true
        )
        XCTAssertEqual(result, .failure(.notBookable(.badDate)))
    }
}
