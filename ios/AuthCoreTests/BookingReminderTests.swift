import XCTest
@testable import AuthCore

final class BookingReminderTests: XCTestCase {
    private let bookingId = "11111111-2222-4333-8444-555555555555"

    func testATopLevelBookingIdOnTheReminderCategoryIsAccepted() {
        let payload: [AnyHashable: Any] = [
            "aps": ["category": BookingReminder.categoryIdentifier, "alert": "Bramble tomorrow"],
            "booking_id": bookingId,
        ]
        XCTAssertEqual(BookingReminder.bookingId(in: payload), bookingId)
    }

    func testAMissingBookingIdIsIgnored() {
        let payload: [AnyHashable: Any] = [
            "aps": ["category": BookingReminder.categoryIdentifier],
        ]
        XCTAssertNil(BookingReminder.bookingId(in: payload))
    }

    func testAnInvalidBookingIdIsIgnored() {
        let payload: [AnyHashable: Any] = [
            "aps": ["category": BookingReminder.categoryIdentifier],
            "booking_id": "not-a-uuid",
        ]
        XCTAssertNil(BookingReminder.bookingId(in: payload))
    }

    func testABookingIdInsideApsIsIgnored() {
        let payload: [AnyHashable: Any] = [
            "aps": [
                "category": BookingReminder.categoryIdentifier,
                "booking_id": bookingId,
            ],
        ]
        XCTAssertNil(BookingReminder.bookingId(in: payload))
    }

    func testAnotherCategoryIsIgnored() {
        let payload: [AnyHashable: Any] = [
            "aps": ["category": "SOMETHING_ELSE"],
            "booking_id": bookingId,
        ]
        XCTAssertNil(BookingReminder.bookingId(in: payload))
    }

    func testTheAgreedNamesStayInOnePlace() {
        XCTAssertEqual(BookingReminder.categoryIdentifier, "BOOKING_REMINDER")
        XCTAssertEqual(BookingReminder.confirmActionIdentifier, "CONFIRM_BOOKING")
        XCTAssertEqual(BookingReminder.rpcName, "confirm_customer_booking")
        XCTAssertEqual(BookingReminder.couldNotConfirm, "Couldn't confirm, open the app")
        XCTAssertTrue(BookingReminder.isQuietFailure("SDK01"))
        XCTAssertTrue(BookingReminder.isQuietFailure("SDK02"))
        XCTAssertFalse(BookingReminder.isQuietFailure("P0001"))
    }
}

final class RescheduleFailureTests: XCTestCase {
    func testTheKnownRefusalCodesUsePlainWords() {
        XCTAssertTrue(RescheduleFailure.customerMessage(code: "SDC02", serverMessage: nil).contains("24 hours"))
        XCTAssertTrue(RescheduleFailure.customerMessage(code: "SDC03", serverMessage: nil).contains("current status"))
        XCTAssertTrue(RescheduleFailure.customerMessage(code: "SDR01", serverMessage: "staff override").contains("message them on WhatsApp"))
    }

    func testAnUnknownRefusalKeepsTheServerSentence() {
        XCTAssertEqual(
            RescheduleFailure.customerMessage(code: "P0001", serverMessage: "That day is closed."),
            "That day is closed."
        )
    }
}
