import XCTest
@testable import AuthCore

/// What a screen reader is told about each booking choice.
final class SpokenChoiceTests: XCTestCase {
    func testADayIsSpokenInFullWithWhyItCannotBePicked() {
        XCTAssertEqual(DateOption(date: "2026-12-30", state: .open).spoken, "Wednesday 30 December")
        XCTAssertEqual(DateOption(date: "2026-12-31", state: .closed).spoken, "Thursday 31 December, Closed")
        XCTAssertEqual(DateOption(date: "2027-01-06", state: .full).spoken, "Wednesday 6 January, Fully booked")
    }

    func testAServiceNamesItsDogWhenSeveralAreChosen() {
        XCTAssertEqual(BookingSpeech.service("Full Groom", price: "£46", from: true, dogName: nil),
                       "Full Groom, from £46")
        XCTAssertEqual(BookingSpeech.service("Full Groom", price: "£46", from: true, dogName: "Rex"),
                       "Full Groom for Rex, from £46")
        XCTAssertEqual(BookingSpeech.service("Puppy Groom", price: "£38", from: false, dogName: "Rex"),
                       "Puppy Groom for Rex, £38")
    }

    func testAGreyedDogSaysWhy() {
        XCTAssertEqual(BookingSpeech.unavailableDog(blocker: .pregnant, atLimit: false), "Needs a quick chat first")
        XCTAssertEqual(BookingSpeech.unavailableDog(blocker: .sizeUnconfirmed, atLimit: false),
                       "The salon needs to confirm their size")
        XCTAssertEqual(BookingSpeech.unavailableDog(blocker: nil, atLimit: true),
                       "You have chosen as many dogs as one visit allows")
        XCTAssertNil(BookingSpeech.unavailableDog(blocker: nil, atLimit: false))
    }
}
