import XCTest
@testable import AuthCore

// Every test here is `async`: Swift 6.0 on Linux cannot list a synchronous test from a main-actor class.
private let bookingId = "11111111-1111-4111-8111-111111111111"

private func body(_ json: String) -> Data { Data(json.utf8) }

final class DepositWireTests: XCTestCase {
    func testPaidAndPendingAreReadFromTheServersWords() async {
        XCTAssertEqual(DepositWire.outcome(status: 200, body: body(#"{"ok":true,"status":"completed","depositPaymentId":"p1"}"#)), .paid)
        XCTAssertEqual(DepositWire.outcome(status: 200, body: body(#"{"ok":true,"status":"pending","depositPaymentId":"p1"}"#)), .processing)
    }

    func testASuccessThatSaysNothingUsefulIsUnknownNotPaid() async {
        XCTAssertEqual(DepositWire.outcome(status: 200, body: body("{}")), .unknown)
        XCTAssertEqual(DepositWire.outcome(status: 200, body: body(#"{"ok":false,"status":"completed"}"#)), .unknown)
        XCTAssertEqual(DepositWire.outcome(status: 200, body: body(#"{"ok":true,"status":"failed"}"#)), .unknown)
        XCTAssertEqual(DepositWire.outcome(status: 200, body: Data()), .unknown)
    }

    func testRefusalsMapToTheirOwnOutcome() async {
        XCTAssertEqual(DepositWire.outcome(status: 400, body: body(#"{"ok":false,"reason":"missing payment nonce"}"#)), .badToken)
        XCTAssertEqual(DepositWire.outcome(status: 401, body: body(#"{"ok":false,"reason":"invalid token"}"#)), .signedOut)
        XCTAssertEqual(DepositWire.outcome(status: 402, body: body(#"{"ok":false,"status":"failed","reason":"declined"}"#)), .declined)
        XCTAssertEqual(DepositWire.outcome(status: 403, body: body(#"{"ok":false,"reason":"card deposits are switched off"}"#)), .unavailable)
        XCTAssertEqual(DepositWire.outcome(status: 404, body: body(#"{"ok":false,"reason":"booking not found"}"#)), .notPayable)
    }

    func testConflictsAreReadByReasonThenByStatus() async {
        XCTAssertEqual(DepositWire.outcome(status: 409, body: body(#"{"ok":false,"reason":"deposit_already_paid"}"#)), .alreadyPaid)
        XCTAssertEqual(DepositWire.outcome(status: 409, body: body(#"{"ok":false,"reason":"deposit_waived"}"#)), .notNeeded)
        XCTAssertEqual(DepositWire.outcome(status: 409, body: body(#"{"ok":false,"reason":"deposit_not_required"}"#)), .notNeeded)
        XCTAssertEqual(DepositWire.outcome(status: 409, body: body(#"{"ok":false,"reason":"booking_not_payable"}"#)), .notPayable)
        // An attempt already under way comes back as a 409 carrying its status, not a reason.
        XCTAssertEqual(DepositWire.outcome(status: 409, body: body(#"{"ok":false,"status":"pending","depositPaymentId":"p1"}"#)), .processing)
        XCTAssertEqual(DepositWire.outcome(status: 409, body: body(#"{"ok":false,"status":"completed"}"#)), .paid)
        XCTAssertEqual(DepositWire.outcome(status: 409, body: Data()), .notPayable)
    }

    func testServerErrorsAreUnknownBecauseMoneyMayHaveMoved() async {
        XCTAssertEqual(DepositWire.outcome(status: 500, body: body(#"{"ok":false,"reason":"the payment could not be recorded"}"#)), .unknown)
        XCTAssertEqual(DepositWire.outcome(status: 502, body: Data()), .unknown)
        XCTAssertEqual(DepositWire.outcome(status: 0, body: Data()), .unknown)
    }

    func testOnlyUnknownKeepsTheToken() async {
        XCTAssertTrue(DepositOutcome.unknown.keepsToken)
        for outcome in [DepositOutcome.paid, .processing, .declined, .alreadyPaid, .notNeeded, .notPayable, .unavailable, .signedOut, .badToken] {
            XCTAssertFalse(outcome.keepsToken, "\(outcome)")
        }
    }

    func testNothingSaysMoneyWasTakenUnlessItWas() async {
        for outcome in [DepositOutcome.declined, .unknown, .badToken, .unavailable] {
            XCTAssertFalse(outcome.isSettled, "\(outcome)")
        }
        XCTAssertTrue(DepositOutcome.declined.message.contains("nothing was taken"))
        XCTAssertTrue(DepositOutcome.unknown.message.contains("before paying a second time"))
    }
}

final class DepositFeatureTests: XCTestCase {
    func testOfferedOnlyInADebugBuildStartedForTheSandbox() async {
        XCTAssertTrue(DepositPaymentFeature.isOffered(isDebugBuild: true, arguments: ["app", "-sandboxDeposits"]))
        XCTAssertFalse(DepositPaymentFeature.isOffered(isDebugBuild: true, arguments: ["app"]))
        XCTAssertFalse(DepositPaymentFeature.isOffered(isDebugBuild: false, arguments: ["app", "-sandboxDeposits"]))
    }

    func testTheScreenNamesTenPounds() async {
        XCTAssertEqual(BookingService.formatPounds(DepositPaymentFeature.displayPence), "£10")
    }
}

@MainActor
final class DepositPaymentModelTests: XCTestCase {
    private final class FakeClient: DepositChargeClient, @unchecked Sendable {
        var outcomes: [DepositOutcome] = [.paid]
        var sent: [(bookingId: String, sourceId: String)] = []
        var hold = false
        var waiting: CheckedContinuation<Void, Never>?

        func charge(bookingId: String, sourceId: String) async -> DepositOutcome {
            sent.append((bookingId, sourceId))
            if hold { await withCheckedContinuation { waiting = $0 } }
            return outcomes.count > 1 ? outcomes.removeFirst() : outcomes[0]
        }
    }

    @MainActor private final class FakeProvider: CardTokenProvider {
        var results: [CardTokenResult] = [.token("tok-1")]
        var asked = 0

        func collectToken() async -> CardTokenResult {
            asked += 1
            return results.count > 1 ? results.removeFirst() : results[0]
        }
    }

    private func model(_ client: FakeClient?, _ provider: FakeProvider) -> DepositPaymentModel {
        DepositPaymentModel(bookingId: bookingId, client: client, provider: provider)
    }

    func testAPaymentSendsTheBookingAndTheTokenAndNothingElse() async {
        let client = FakeClient(), provider = FakeProvider()
        let m = model(client, provider)
        await m.pay()
        XCTAssertEqual(client.sent.count, 1)
        XCTAssertEqual(client.sent[0].bookingId, bookingId)
        XCTAssertEqual(client.sent[0].sourceId, "tok-1")
        XCTAssertEqual(m.state, .done(.paid))
        XCTAssertTrue(m.isSettled)
        XCTAssertFalse(m.canPay)
    }

    func testASettledDepositCannotBePaidTwice() async {
        let client = FakeClient(), provider = FakeProvider()
        let m = model(client, provider)
        await m.pay()
        await m.pay()
        XCTAssertEqual(client.sent.count, 1)
        XCTAssertEqual(provider.asked, 1)
    }

    func testProcessingIsSettledToo() async {
        let client = FakeClient(); client.outcomes = [.processing]
        let m = model(client, FakeProvider())
        await m.pay()
        XCTAssertTrue(m.isSettled)
        XCTAssertEqual(m.buttonTitle, "Pay £10 deposit")
    }

    func testADeclineAsksForANewTokenOnTheNextTry() async {
        let client = FakeClient(); client.outcomes = [.declined, .paid]
        let provider = FakeProvider(); provider.results = [.token("tok-1"), .token("tok-2")]
        let m = model(client, provider)
        await m.pay()
        XCTAssertEqual(m.state, .done(.declined))
        XCTAssertTrue(m.canPay)
        await m.pay()
        XCTAssertEqual(client.sent.map { $0.sourceId }, ["tok-1", "tok-2"])
        XCTAssertEqual(provider.asked, 2)
        XCTAssertEqual(m.state, .done(.paid))
    }

    func testAnUnknownReplyRetriesWithTheSameTokenAndDoesNotAskForAnotherCard() async {
        let client = FakeClient(); client.outcomes = [.unknown, .paid]
        let provider = FakeProvider(); provider.results = [.token("tok-1"), .token("tok-2")]
        let m = model(client, provider)
        await m.pay()
        XCTAssertEqual(m.state, .done(.unknown))
        XCTAssertEqual(m.buttonTitle, "Check again")
        XCTAssertTrue(m.canPay)
        await m.pay()
        XCTAssertEqual(client.sent.map { $0.sourceId }, ["tok-1", "tok-1"])
        XCTAssertEqual(provider.asked, 1)
        XCTAssertEqual(m.state, .done(.paid))
    }

    func testClosingTheCardFormSendsNothing() async {
        let client = FakeClient(); let provider = FakeProvider(); provider.results = [.cancelled]
        let m = model(client, provider)
        await m.pay()
        XCTAssertTrue(client.sent.isEmpty)
        XCTAssertEqual(m.state, .cancelled)
        XCTAssertTrue(m.canPay)
        XCTAssertNil(m.message)
    }

    func testACardFormFailureSendsNothingAndSaysSo() async {
        let client = FakeClient(); let provider = FakeProvider(); provider.results = [.failed]
        let m = model(client, provider)
        await m.pay()
        XCTAssertTrue(client.sent.isEmpty)
        XCTAssertEqual(m.state, .formFailed)
        XCTAssertNotNil(m.message)
    }

    func testWithoutAConnectionNothingCanBePaid() async {
        let provider = FakeProvider()
        let m = model(nil, provider)
        XCTAssertFalse(m.canPay)
        await m.pay()
        XCTAssertEqual(provider.asked, 0)
        XCTAssertEqual(m.state, .ready)
        XCTAssertEqual(m.message, "The app isn't connected to the salon.")
    }

    func testASecondTapWhileARequestIsInFlightDoesNothing() async {
        let client = FakeClient(); client.hold = true
        let provider = FakeProvider()
        let m = model(client, provider)
        let first = Task { await m.pay() }
        while client.waiting == nil { await Task.yield() }
        XCTAssertEqual(m.state, .charging)
        XCTAssertFalse(m.canPay)
        await m.pay()
        XCTAssertEqual(client.sent.count, 1)
        client.waiting?.resume()
        await first.value
        XCTAssertEqual(m.state, .done(.paid))
    }
}
