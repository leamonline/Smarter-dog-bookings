import XCTest
@testable import AuthCore

// Every test here is `async`: Swift 6.0 on Linux cannot list a synchronous test from a main-actor class.
@MainActor
final class AppBookingSwitchTests: XCTestCase {

    private final class FakeClient: AppBookingSwitchClient, @unchecked Sendable {
        var answers: [Bool?]
        var sessionFingerprint: String?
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

    func testInternalToolsNeedBothTheArchiveAndTheCurrentCustomer() async {
        let tester = String(repeating: "a", count: 64)
        let client = FakeClient([true, true, true, true, nil, true, false])
        client.sessionFingerprint = tester
        let ordinary = AppBookingSwitch(client: client)
        await ordinary.refresh()
        XCTAssertTrue(ordinary.isOn)
        XCTAssertFalse(ordinary.internalTools)

        let gate = AppBookingSwitch(client: client, tester: tester)
        XCTAssertFalse(gate.internalTools)
        client.sessionFingerprint = nil
        await gate.refresh()
        XCTAssertFalse(gate.internalTools)
        client.sessionFingerprint = String(repeating: "b", count: 64)
        await gate.refresh()
        XCTAssertFalse(gate.internalTools)
        client.sessionFingerprint = tester
        await gate.refresh()
        XCTAssertTrue(gate.internalTools)
        await gate.refresh()
        XCTAssertFalse(gate.internalTools)
        XCTAssertTrue(gate.isOn)
        await gate.refresh()
        XCTAssertTrue(gate.internalTools)
        await gate.refresh()
        XCTAssertFalse(gate.internalTools)
        XCTAssertFalse(gate.isOn)
    }
}
