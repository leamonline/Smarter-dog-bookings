import XCTest
@testable import AuthCore

// Every test here is `async`: Swift 6.0 on Linux cannot list a synchronous test from a main-actor class.
@MainActor
final class AppBookingSwitchTests: XCTestCase {

    private final class FakeClient: AppBookingSwitchClient, @unchecked Sendable {
        var answers: [Bool?]
        var asked = 0
        init(_ answers: [Bool?]) { self.answers = answers }
        func appBookingEnabled() async -> Bool? {
            asked += 1
            return answers.isEmpty ? nil : answers.removeFirst()
        }
    }

    func testStartsOffBeforeTheServerAnswers() async {
        let gate = AppBookingSwitch(client: FakeClient([true]))
        XCTAssertFalse(gate.isOn)
    }

    func testFollowsTheServer() async {
        let gate = AppBookingSwitch(client: FakeClient([true, false]))
        await gate.refresh()
        XCTAssertTrue(gate.isOn)
        await gate.refresh()
        XCTAssertFalse(gate.isOn, "turning the switch off reaches the app on the next refresh")
    }

    func testAFailedFirstReadStaysOff() async {
        let gate = AppBookingSwitch(client: FakeClient([nil]))
        await gate.refresh()
        XCTAssertFalse(gate.isOn)
    }

    func testAFailedLaterReadKeepsTheLastAnswer() async {
        let gate = AppBookingSwitch(client: FakeClient([true, nil]))
        await gate.refresh()
        await gate.refresh()
        XCTAssertTrue(gate.isOn)
    }

    func testNoClientIsOff() async {
        let gate = AppBookingSwitch(client: nil)
        await gate.refresh()
        XCTAssertFalse(gate.isOn)
    }

    func testRescheduleIsNotPartOfThisRollout() async {
        #if DEBUG
        XCTAssertTrue(CustomerFeature.reschedulesInApp)
        #else
        XCTAssertFalse(CustomerFeature.reschedulesInApp)
        #endif
    }
}
