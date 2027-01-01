import XCTest
@testable import AuthCore

@MainActor
final class StaffTerminalTests: XCTestCase {
    private let day = "2026-11-24"
    private let clock: @Sendable () -> Date = {
        ISO8601DateFormatter().date(from: "2026-11-24T14:00:00Z")!
    }
    private let noSleep: @Sendable (Duration) async -> Void = { _ in }

    // MARK: - Reading the server's answer

    func testReplyReadsARecordedAttempt() async {
        let body = Data(#"{"ok":true,"checkoutId":"c1","status":"PENDING","amountPence":4700}"#.utf8)
        XCTAssertEqual(
            StaffTerminal.reply(status: 200, body: body),
            .attempt(checkoutId: "c1", status: "PENDING", outcome: nil, amountPence: 4700, takenPence: nil)
        )
    }

    func testReplyReadsARefusalAndAnUnknown() async {
        let paid = Data(#"{"ok":false,"reason":"this booking is already paid"}"#.utf8)
        XCTAssertEqual(StaffTerminal.reply(status: 409, body: paid), .refused("This booking is already paid."))
        let off = Data(#"{"ok":false,"reason":"the card Terminal is switched off"}"#.utf8)
        XCTAssertEqual(StaffTerminal.reply(status: 403, body: off), .refused("The card Terminal isn't set up. Take the card another way."))
        XCTAssertEqual(StaffTerminal.reply(status: 500, body: Data()), .unknown)
    }

    func testASquareRefusalStillCarriesTheRecordedAttempt() async {
        let body = Data(#"{"ok":false,"checkoutId":"c1","status":"FAILED","reason":"the Terminal refused the payment"}"#.utf8)
        guard case .attempt(_, let status, _, _, _, _, _, _) = StaffTerminal.reply(status: 502, body: body) else {
            return XCTFail("Expected the attempt")
        }
        XCTAssertEqual(status, "FAILED")
    }

    func testApplyMapsSquareStatusesToWhatStaffSee() async {
        let waiting = StaffTerminalAttempt(checkoutId: "c1", bookingId: "b1", amount: 47, phase: .waiting, taken: nil)
        let paid = StaffTerminal.apply(.attempt(checkoutId: "c1", status: "COMPLETED", outcome: "settled", amountPence: 4700, takenPence: 4700), to: waiting)
        XCTAssertEqual(paid.phase, .paid)
        XCTAssertEqual(paid.headline, "Paid £47 by card on the Terminal")

        let twice = StaffTerminal.apply(.attempt(checkoutId: "c1", status: "COMPLETED", outcome: "already_paid", amountPence: 4700, takenPence: 4700), to: waiting)
        XCTAssertEqual(twice.phase, .paidTwice)

        let cancelled = StaffTerminal.apply(.attempt(checkoutId: "c1", status: "CANCELED", outcome: nil, amountPence: 4700, takenPence: nil), to: waiting)
        XCTAssertEqual(cancelled.phase, .notTaken("Cancelled. Nothing was taken."))
        XCTAssertFalse(cancelled.isOpen)

        let buyer = StaffTerminal.apply(.attempt(checkoutId: "c1", status: "CANCELED", outcome: nil, amountPence: 4700, takenPence: nil, cancelReason: "BUYER_CANCELED"), to: waiting)
        XCTAssertEqual(buyer.phase, .notTaken("Cancelled. Nothing was taken."))

        let seller = StaffTerminal.apply(.attempt(checkoutId: "c1", status: "CANCELED", outcome: nil, amountPence: 4700, takenPence: nil, cancelReason: "SELLER_CANCELED"), to: waiting)
        XCTAssertEqual(seller.phase, .notTaken("Cancelled. Nothing was taken."))

        let declined = StaffTerminal.apply(.attempt(checkoutId: "c1", status: "FAILED", outcome: nil, amountPence: 4700, takenPence: nil, expired: false), to: waiting)
        XCTAssertEqual(declined.phase, .notTaken("The Terminal didn't take the card. Nothing was taken."))

        let expires = "2026-11-24T14:10:00.123Z"
        let timedOut = StaffTerminal.apply(
            .attempt(checkoutId: "c1", status: "CANCELED", outcome: nil, amountPence: 4700, takenPence: nil, cancelReason: "timed_out", holdExpiresAt: expires),
            to: waiting
        )
        XCTAssertEqual(timedOut.phase, .timedOut(holdExpiresAt: expires, expired: false))
        XCTAssertTrue(timedOut.isOpen)
        XCTAssertFalse(timedOut.headline.localizedCaseInsensitiveContains("Nothing was taken"))
        XCTAssertEqual(StaffTerminal.apply(.unknown, to: timedOut).phase, timedOut.phase)
        XCTAssertEqual(
            StaffTerminal.apply(.attempt(checkoutId: "c1", status: "COMPLETED", outcome: "settled", amountPence: 4700, takenPence: 4700), to: timedOut).phase,
            .paid
        )

        let expired = StaffTerminal.apply(
            .attempt(checkoutId: "c1", status: "FAILED", outcome: nil, amountPence: 4700, takenPence: nil, expired: true, holdExpiresAt: expires),
            to: waiting
        )
        XCTAssertEqual(expired.phase, .timedOut(holdExpiresAt: expires, expired: true))
        XCTAssertFalse(expired.headline.localizedCaseInsensitiveContains("Nothing was taken"))

        // Aged IN_PROGRESS past holdExpiresAt stops polling instead of staying in .waiting.
        let past = "2026-11-24T13:59:00Z"
        let aged = StaffTerminal.apply(
            .attempt(checkoutId: "c1", status: "IN_PROGRESS", outcome: nil, amountPence: 4700, takenPence: nil, holdExpiresAt: past),
            to: waiting,
            now: clock()
        )
        XCTAssertEqual(aged.phase, .timedOut(holdExpiresAt: past, expired: true))
        XCTAssertFalse(aged.headline.localizedCaseInsensitiveContains("Nothing was taken"))

        XCTAssertEqual(StaffTerminal.canConfirmChecked(holdExpiresAt: expires, expired: false, now: clock()), false)
        XCTAssertEqual(StaffTerminal.canConfirmChecked(holdExpiresAt: past, expired: false, now: clock()), true)
        XCTAssertEqual(StaffTerminal.canConfirmChecked(holdExpiresAt: expires, expired: true, now: clock()), true)
        XCTAssertEqual(StaffTerminal.apply(.unknown, to: waiting).phase, .unknown)
        XCTAssertEqual(waiting.headline, "Waiting for card on the Terminal… £47")
        XCTAssertEqual(StaffTerminal.pence(47.5), 4750)
    }

    // MARK: - The screen's containment model

    func testAutomaticCardStartIsDisabledEvenWhenOldConfigWasEnabled() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: [], containment: [.clear, .clear])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        let row = try XCTUnwrap(model.row(id: "b1"))
        XCTAssertFalse(model.usesTerminal)
        await model.sendToTerminal(row, amount: 47)
        await model.sendToTerminal(row, amount: 52)
        XCTAssertTrue(terminal.started.isEmpty)
        XCTAssertEqual(terminal.statusReads, 0)
        XCTAssertEqual(day.writeCount, 0)
    }

    func testSwitchedOffTerminalLeavesCardAsAManualRecordAfterCheck() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: [], enabled: false, containment: [.clear, .clear])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        XCTAssertFalse(model.usesTerminal)
        let row = try XCTUnwrap(model.row(id: "b1"))
        await model.sendToTerminal(row, amount: 42)
        XCTAssertNil(model.terminalAttempt(for: "b1"))
        _ = await model.performCheckout(on: row, method: .card, amountTaken: 42)
        XCTAssertEqual(day.writeCount, 1)
        XCTAssertTrue(terminal.started.isEmpty)
    }

    func testCancelExistingBoundPaymentDoesNotReleaseTheHold() async throws {
        let held = heldReply
        let terminal = FakeTerminal(script: [], containment: [.held(held)], statusScript: [.held(held)],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: held, canCancel: true)])
        let model = try await readyModel(terminal)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.canCancel == true)
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertEqual(terminal.cancelled, 1)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
        XCTAssertFalse(model.terminalAttempt(for: "b1")?.canCancel == true)
        model.dismissTerminal(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
    }

    func testAgedHoldDoesNotPollOrExpireIntoClearance() async throws {
        let terminal = FakeTerminal(script: [], containment: [.held(heldReply)],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = try await readyModel(terminal)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .timedOut(holdExpiresAt: nil, expired: true))
        XCTAssertEqual(terminal.statusReads, 0)
        let check = await model.checkPayment(bookingId: "b1")
        XCTAssertEqual(check, .held)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
        XCTAssertEqual(terminal.statusReads, 0)
    }

    // MARK: - Payments this phone did not send, and lost answers

    func testLookupTellsFoundNeverSentAndUnknownApart() async {
        let row = #"{"ok":true,"checkoutId":"c1","bookingId":"b1","status":"PENDING","amountPence":4700}"#
        let pending = StaffTerminalReply.attempt(checkoutId: "c1", status: "PENDING", outcome: nil, amountPence: 4700, takenPence: nil)
        XCTAssertEqual(StaffTerminal.lookup(status: 200, body: Data("{\"ok\":true,\"attempt\":\(row)}".utf8)), .found(pending))
        XCTAssertEqual(StaffTerminal.lookup(status: 200, body: Data(#"{"ok":true,"attempt":null}"#.utf8)), .neverSent)
        // An older server, a refusal or no answer must never read as "never sent".
        XCTAssertEqual(StaffTerminal.lookup(status: 200, body: Data(#"{"ok":true}"#.utf8)), .unknown)
        XCTAssertEqual(StaffTerminal.lookup(status: 400, body: Data(#"{"ok":false,"reason":"x"}"#.utf8)), .unknown)
        XCTAssertEqual(StaffTerminal.lookup(status: 500, body: Data()), .unknown)

        let open = Data("{\"ok\":true,\"attempts\":[\(row)]}".utf8)
        XCTAssertEqual(StaffTerminal.openPayments(status: 200, body: open), [StaffOpenTerminalPayment(bookingId: "b1", reply: pending)])
        XCTAssertEqual(StaffTerminal.openPayments(status: 400, body: open), [])

        let timedOutJson = Data(#"{"ok":true,"checkoutId":"c1","status":"CANCELED","cancelReason":" timed_out ","expired":false,"holdExpiresAt":"2026-11-24T14:10:00.000Z"}"#.utf8)
        XCTAssertEqual(
            StaffTerminal.reply(status: 200, body: timedOutJson),
            .attempt(checkoutId: "c1", status: "CANCELED", outcome: nil, amountPence: nil, takenPence: nil, cancelReason: "TIMED_OUT", expired: false, holdExpiresAt: "2026-11-24T14:10:00.000Z")
        )
    }

    func testOnlyAConfirmedCancelCountsAsCancelled() async {
        let cancelling = StaffTerminalAttempt(checkoutId: "c1", bookingId: "b1", amount: 47, phase: .cancelling, taken: nil)
        func after(_ status: String, cancelReason: String? = nil) -> StaffTerminalAttempt.Phase {
            StaffTerminal.applyCancel(
                .attempt(checkoutId: "c1", status: status, outcome: "settled", amountPence: 4700, takenPence: nil, cancelReason: cancelReason),
                to: cancelling
            ).phase
        }
        XCTAssertEqual(after("CANCELED"), .notTaken("Cancelled. Nothing was taken."))
        XCTAssertEqual(after("CANCELED", cancelReason: "TIMED_OUT"), .timedOut(holdExpiresAt: nil, expired: false))
        XCTAssertEqual(after("CANCEL_REQUESTED"), .cancelling)
        XCTAssertEqual(after("COMPLETED"), .paid)
        XCTAssertEqual(after("PENDING"), .unknown)
        XCTAssertEqual(StaffTerminal.applyCancel(.unknown, to: cancelling).phase, .unknown)
        XCTAssertEqual(StaffTerminal.applyCancel(.refused("Sign in again."), to: cancelling).phase, .unknown)
    }

    func testOpeningTheScreenShowsAPaymentAnotherScreenSent() async throws {
        let terminal = FakeTerminal(script: [], containment: [.paid(paidReply)], statusScript: [.paid(paidReply)],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = try await readyModel(terminal)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.amount, 47)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
        await model.checkTerminalAgain(bookingId: "b1")
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.taken, 48)
        XCTAssertEqual(model.banner?.tone, .success)
        XCTAssertTrue(terminal.started.isEmpty)
    }

    func testCardFindsAnExistingPaymentAnotherScreenSentNotASecondStart() async throws {
        let terminal = FakeTerminal(script: [], containment: [.held(heldReply)])
        let model = try await readyModel(terminal)
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 52)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .timedOut(holdExpiresAt: nil, expired: true))
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.amount, 47)
        XCTAssertTrue(terminal.started.isEmpty)
    }

    func testALostAnswerIsLookedUpWithoutAutomaticDispatch() async throws {
        let terminal = FakeTerminal(script: [], containment: [.unknown, .paid(paidReply)])
        let model = try await readyModel(terminal)
        let first = await model.checkPayment(bookingId: "b1")
        XCTAssertEqual(first, .unknown)
        await model.checkTerminalAgain(bookingId: "b1")
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
        XCTAssertTrue(terminal.started.isEmpty)

        let never = FakeTerminal(script: [], containment: [.clear])
        let other = try await readyModel(never)
        let clear = await other.checkPayment(bookingId: "b1")
        XCTAssertEqual(clear, .clear)
        XCTAssertNil(other.terminalAttempt(for: "b1"))
    }

    func testCancelNeverClaimsNothingWasTakenWhenItCannotFindOut() async throws {
        let terminal = FakeTerminal(script: [], containment: [.unknown],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = try await readyModel(terminal)
        await model.checkTerminalAgain(bookingId: "b1")
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
        XCTAssertEqual(terminal.cancelled, 0)
        model.dismissTerminal(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
    }

    func testCancelAfterLostAnswerRequiresAnExactBoundLookupFirst() async throws {
        let terminal = FakeTerminal(script: [], containment: [.unknown, .held(heldReply, canCancel: true), .held(heldReply)],
            statusScript: [.held(heldReply)])
        let model = try await readyModel(terminal)
        let initial = await model.checkPayment(bookingId: "b1")
        XCTAssertEqual(initial, .unknown)
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertEqual(terminal.cancelled, 0)
        await model.checkTerminalAgain(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.canCancel == true)
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertEqual(terminal.cancelled, 1)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
    }

    func testCheckAgainWorksWithoutAPaymentId() async throws {
        let terminal = FakeTerminal(script: [], containment: [.unknown, .paid(paidReply)])
        let model = try await readyModel(terminal)
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 47)
        await model.checkTerminalAgain(bookingId: "b1")
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
        XCTAssertEqual(terminal.statusReads, 0)
    }

    func testTimedOutOpenPaymentHoldsWithoutPollingAndRecoversLateCompletion() async throws {
        let terminal = FakeTerminal(script: [], containment: [.paid(paidReply)], statusScript: [.paid(paidReply)],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = try await readyModel(terminal)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .timedOut(holdExpiresAt: nil, expired: true))
        XCTAssertEqual(terminal.statusReads, 0)
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertEqual(terminal.cancelled, 0)
        await model.checkTerminalAgain(bookingId: "b1")
        XCTAssertEqual(terminal.statusReads, 1)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
    }

    func testARefusedCashPaymentShowsTheCardThatIsHoldingIt() async throws {
        let day = FakeDayClient(row: makeRow(), refusal: "A Terminal payment is unresolved. Do not take another payment until the provider confirms the outcome.")
        let terminal = FakeTerminal(script: [], containment: [.clear])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        XCTAssertNil(model.terminalAttempt(for: "b1"))
        terminal.setContainmentOpen([StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let saved = await model.performCheckout(on: try XCTUnwrap(model.row(id: "b1")), method: .cash, amountTaken: 42)
        XCTAssertFalse(saved)
        XCTAssertEqual(day.writeCount, 1)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)

        let message = "This Terminal payment is unresolved. Do not take another payment until the provider confirms what happened."
        XCTAssertEqual(StaffDayActions.friendlyError(raw: "A card payment for this booking is still on the Terminal. Cancel it first.", fallback: "No."), message)
        XCTAssertEqual(StaffDayActions.friendlyError(raw: "A card payment for this booking timed out on the Terminal and may still go through.", fallback: "No."), message)
    }

    // MARK: - Staff confirm they checked the Terminal

    func testCheckAnswersAreClearedOnlyWhenTheServerSaysSo() async {
        XCTAssertEqual(StaffTerminal.check(status: 200, body: Data(#"{"ok":true,"cleared":true,"checkoutId":"c1","status":"PENDING"}"#.utf8)), .cleared)
        XCTAssertEqual(
            StaffTerminal.check(status: 200, body: Data(#"{"ok":true,"checkoutId":"c1","status":"COMPLETED","outcome":"settled","amountPence":4700,"takenPence":4700}"#.utf8)),
            .answered(FakeTerminal.reply("COMPLETED"))
        )
        XCTAssertEqual(StaffTerminal.check(status: 200, body: Data(#"{"ok":true}"#.utf8)), .failed)
        XCTAssertEqual(StaffTerminal.check(status: 409, body: Data(#"{"ok":false,"cleared":true}"#.utf8)), .failed)
        XCTAssertEqual(StaffTerminal.check(status: 500, body: Data()), .failed)
    }

    func testPayButtonsNeverReturnFromStaffAcknowledgementOrMissingKnownCheckout() async throws {
        let terminal = FakeTerminal(script: [], containment: [.clear, .clear], statusScript: [.unknown, .unknown],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = try await readyModel(terminal)
        await model.confirmTerminalChecked(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
        XCTAssertEqual(model.paymentCheck(for: "b1"), .unknown)
        await model.confirmTerminalChecked(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
        XCTAssertEqual(terminal.legacyChecked, 0)
    }

    func testACheckSquareAnswersWithAPaymentShowsThePayment() async throws {
        let terminal = FakeTerminal(script: [], containment: [.paid(paidReply)], statusScript: [.paid(paidReply)],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = try await readyModel(terminal)
        await model.confirmTerminalChecked(bookingId: "b1")
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
        XCTAssertEqual(terminal.legacyChecked, 0)
    }

    func testARefusedPaymentRemainsHeldWithTerminalSwitchedOff() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: [], enabled: false, containment: [.held(heldReply), .unknown],
            statusScript: [.unknown], containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        let saved = await model.performCheckout(on: try XCTUnwrap(model.row(id: "b1")), method: .cash, amountTaken: 42)
        XCTAssertFalse(saved)
        XCTAssertEqual(day.writeCount, 0)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
        await model.confirmTerminalChecked(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
    }

    func testCompletedDuplicatesOnReopenAndRefreshWithoutHolds() async throws {
        let data = Data(#"{"ok":true,"attempts":[],"refunds":[{"checkoutId":"c1","bookingId":"b1","takenPence":4800,"paymentId":"sq1","createdAt":"2026-12-26T11:00:00Z"}]}"#.utf8)
        let snapshot = try XCTUnwrap(StaffTerminal.containmentOpen(status: 200, body: data))
        XCTAssertTrue(snapshot.holds.isEmpty)
        let refund = try XCTUnwrap(snapshot.refunds?.first)
        let terminal = FakeTerminal(script: [])
        terminal.refunds = [refund]
        let first = try await readyModel(terminal)
        XCTAssertEqual(first.terminalRefunds, [refund])
        let reopened = try await readyModel(terminal)
        XCTAssertTrue(reopened.terminalRefunds.first?.details.contains("sq1") == true)
        XCTAssertNil(reopened.terminalAttempt(for: "b1"))
        let second = StaffTerminalRefund(checkoutId: "c2", bookingId: "b1", paymentId: "sq2",
                                         takenPence: 4800, createdAt: refund.createdAt)
        terminal.refunds = [refund, second]
        await reopened.refreshTerminal()
        await reopened.confirmRefund(refund)
        XCTAssertEqual(reopened.terminalRefunds, [refund, second])
        terminal.confirmationSucceeds = true
        await reopened.confirmRefund(refund)
        XCTAssertEqual(reopened.terminalRefunds, [second])
        await first.refreshTerminal()
        XCTAssertEqual(first.terminalRefunds, [second])
    }

    func testRefundWarningSurvivesOtherSettlementAndLiveReplacement() async throws {
        let twice: StaffTerminalReply = .attempt(checkoutId: "older", status: "COMPLETED", outcome: "already_paid",
            amountPence: 4700, takenPence: 4700)
        let recovery = TerminalRecovery(otherCheckoutIds: ["historical"], refundRequired: true)
        let terminal = FakeTerminal(script: [], containment: [.paid(twice), .paid(paidReply),
            .held(heldReply, canCancel: true, recovery: recovery)])
        let model = try await readyModel(terminal)
        await model.checkPayment(bookingId: "b1")
        await model.checkPayment(bookingId: "b1")
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paidTwice)
        await model.checkPayment(bookingId: "b1")
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.headline.contains("Refund one") == true)
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertEqual(terminal.cancelled, 1)
        XCTAssertEqual(terminal.statusReads, 1)
    }

    func testStaleOpenReadDoesNotEraseVerifiedDoublePaymentWarning() async throws {
        let twice: StaffTerminalReply = .attempt(checkoutId: "c1", status: "COMPLETED", outcome: "already_paid",
            amountPence: 4700, takenPence: 4800)
        let terminal = FakeTerminal(script: [], containment: [.paid(twice)],
            containmentOpenRows: [StaffOpenTerminalPayment(bookingId: "b1", reply: heldReply)])
        let model = try await readyModel(terminal)
        let result = await model.checkPayment(bookingId: "b1")
        XCTAssertEqual(result, .paid)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paidTwice)
        await model.refreshTerminal()
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paidTwice)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.headline.contains("Refund one") == true)
    }

    // MARK: - Temporary payment containment
    func testContainmentLookupRejectsLegacyAndWrongBooking() async {
        let booking = "11111111-1111-4111-8111-111111111111"
        let legacy = Data(#"{"ok":true,"attempt":null}"#.utf8)
        XCTAssertEqual(StaffTerminal.containmentLookup(status: 200, body: legacy, bookingId: booking), .unknown)
        let clear = Data(#"{"ok":true,"bookingId":"11111111-1111-4111-8111-111111111111","containment":true,"attempt":null}"#.utf8)
        XCTAssertEqual(StaffTerminal.containmentLookup(status: 200, body: clear, bookingId: booking), .clear)
        XCTAssertEqual(StaffTerminal.containmentLookup(status: 200, body: clear, bookingId: "other"), .unknown)
    }

    func testContainmentStatusRequiresExactBindingAndVerifiedTotal() async {
        let booking = "11111111-1111-4111-8111-111111111111"
        let checkout = "22222222-2222-4222-8222-222222222222"
        let body = Data(#"{"ok":true,"bookingId":"11111111-1111-4111-8111-111111111111","checkoutId":"22222222-2222-4222-8222-222222222222","status":"COMPLETED","holding":false,"paid":true,"finished":true,"amountPence":4700,"takenPence":4800,"outcome":"settled"}"#.utf8)
        guard case .paid = StaffTerminal.containmentStatus(status: 200, body: body, bookingId: booking, checkoutId: checkout) else {
            return XCTFail("Expected exact verified payment")
        }
        XCTAssertEqual(StaffTerminal.containmentStatus(status: 200, body: body, bookingId: booking, checkoutId: "other"), .unknown)
        let missing = Data(#"{"ok":true,"bookingId":"11111111-1111-4111-8111-111111111111","checkoutId":"22222222-2222-4222-8222-222222222222","status":"COMPLETED","holding":false,"paid":true,"finished":true,"amountPence":4700,"outcome":"settled"}"#.utf8)
        XCTAssertEqual(StaffTerminal.containmentStatus(status: 200, body: missing, bookingId: booking, checkoutId: checkout), .unknown)
    }

    func testContainmentCancellationRequiresBoundOpenProviderState() async {
        let booking = "11111111-1111-4111-8111-111111111111"
        let checkout = "22222222-2222-4222-8222-222222222222"
        let open = Data(#"{"ok":true,"bookingId":"11111111-1111-4111-8111-111111111111","checkoutId":"22222222-2222-4222-8222-222222222222","status":"UNRESOLVED","providerStatus":"IN_PROGRESS","canCancel":true,"refundRequired":true,"otherCheckoutIds":["33333333-3333-4333-8333-333333333333"],"holding":true,"paid":false,"finished":false,"expired":true,"amountPence":4700}"#.utf8)
        guard case .held(_, let canCancel, let recovery) = StaffTerminal.containmentStatus(status: 200, body: open, bookingId: booking, checkoutId: checkout) else {
            return XCTFail("Expected existing unresolved payment")
        }
        XCTAssertTrue(canCancel)
        XCTAssertTrue(recovery.refundRequired)
        XCTAssertEqual(recovery.otherCheckoutIds, ["33333333-3333-4333-8333-333333333333"])
        let closed = Data(#"{"ok":true,"bookingId":"11111111-1111-4111-8111-111111111111","checkoutId":"22222222-2222-4222-8222-222222222222","status":"UNRESOLVED","providerStatus":"CANCELED","canCancel":true,"holding":true,"paid":false,"finished":false,"expired":true,"amountPence":4700}"#.utf8)
        guard case .held(_, let closedCanCancel, _) = StaffTerminal.containmentStatus(status: 200, body: closed, bookingId: booking, checkoutId: checkout) else {
            return XCTFail("Cancellation does not release the hold")
        }
        XCTAssertFalse(closedCanCancel)
    }

    func testContainmentRechecksBeforeManualTenderAndCannotDismissHold() async throws {
        let held: StaffTerminalReply = .attempt(checkoutId: "c1", status: "UNRESOLVED", outcome: nil,
            amountPence: 4700, takenPence: nil, expired: true)
        let terminal = FakeTerminal(script: [], enabled: false, containment: [.clear, .held(held)])
        let day = FakeDayClient(row: makeRow())
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        let row = try XCTUnwrap(model.row(id: "b1"))
        let initial = await model.checkPayment(bookingId: row.id)
        XCTAssertEqual(initial, .clear)
        let saved = await model.performCheckout(on: row, method: .cash, amountTaken: 47)
        XCTAssertFalse(saved)
        XCTAssertEqual(day.writeCount, 0)
        model.dismissTerminal(bookingId: row.id)
        XCTAssertTrue(model.terminalAttempt(for: row.id)?.isOpen == true)
        XCTAssertFalse(model.usesTerminal)
        await model.sendToTerminal(row, amount: 47)
        XCTAssertTrue(terminal.started.isEmpty)
    }

    func testContainmentUnrelatedBookingAllowsManualWriteWithSwitchOff() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: [], enabled: false, containment: [.clear])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        let row = try XCTUnwrap(model.row(id: "b1"))
        _ = await model.performCheckout(on: row, method: .cash, amountTaken: 47)
        XCTAssertEqual(day.writeCount, 1) // fake returns notMatched after recording the requested write
    }

    func testVerifiedPaidBookingAllowsNoMoneyHandoverButNotAnotherTender() async throws {
        let day = FakeDayClient(row: makeRow(payment: "Paid in Full", paidAmount: 48))
        let terminal = FakeTerminal(script: [], containment: [.paid(paidReply), .paid(paidReply)])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        let row = try XCTUnwrap(model.row(id: "b1"))
        XCTAssertEqual(row.amountDue, 0)
        let another = await model.performCheckout(on: row, method: .cash, amountTaken: 47)
        XCTAssertFalse(another)
        XCTAssertEqual(day.writeCount, 0)
        _ = await model.performCheckout(on: row, method: nil, amountTaken: 0)
        XCTAssertEqual(day.writeCount, 1)
        let handover = try XCTUnwrap(day.lastRequest)
        XCTAssertEqual(handover.patch.status, .value("Completed"))
        XCTAssertEqual(handover.patch.payment, .unchanged)
        XCTAssertEqual(handover.patch.paymentMethod, .unchanged)
        XCTAssertEqual(handover.patch.paidAmount, .unchanged)
    }

    func testContainmentMissingTerminalOnLiveClientFailsClosed() async throws {
        let day = FakeDayClient(row: makeRow(), requiresTerminalPaymentCheck: true)
        let model = StaffTodayModel(client: day, clock: clock, sleep: noSleep)
        await model.load()
        let row = try XCTUnwrap(model.row(id: "b1"))
        let saved = await model.performCheckout(on: row, method: .card, amountTaken: 47)
        XCTAssertFalse(saved)
        XCTAssertEqual(day.writeCount, 0)
    }

    // MARK: - Helpers

    private var heldReply: StaffTerminalReply {
        .attempt(checkoutId: "c1", status: "UNRESOLVED", outcome: nil, amountPence: 4700, takenPence: nil, expired: true)
    }
    private var paidReply: StaffTerminalReply {
        .attempt(checkoutId: "c1", status: "COMPLETED", outcome: "settled", amountPence: 4700, takenPence: 4800)
    }

    private func readyModel(_ terminal: FakeTerminal) async throws -> StaffTodayModel {
        let model = StaffTodayModel(client: FakeDayClient(row: makeRow()), terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        return model
    }

    private func makeRow(payment: String = "Due at Pick-up", paidAmount: Double? = nil) -> StaffBookingRow {
        StaffBookingRow(
            id: "b1", booking_date: day, slot: "09:00", service: "full-groom",
            status: StaffDayStack.ready, cancel_reason: nil, dog_id: "d1",
            checked_in_at: "2026-11-24T09:00:00Z", ready_at: "2026-11-24T10:30:00Z",
            completed_at: nil, reminder_confirmed_at: nil, confirmation_channel: nil,
            notes: nil, dog_name_snapshot: "Biscuit", breed_snapshot: "Cockapoo",
            owner_name_snapshot: "Sam Taylor", group_id: nil,
            size: "small", addons: [], payment: payment,
            payment_method: paidAmount == nil ? nil : "card", paid_amount: paidAmount,
            price_override: nil, deposit_amount: nil, staff_revision: 1,
            notification_log: nil
        )
    }
}

private final class FakeDayClient: StaffDayClient, @unchecked Sendable {
    let supportsWrites = true
    let requiresTerminalPaymentCheck: Bool
    private let row: StaffBookingRow
    private(set) var writeCount = 0
    private(set) var lastRequest: StaffBookingWriteRequest?

    private let refusal: String?

    init(row: StaffBookingRow, refusal: String? = nil, requiresTerminalPaymentCheck: Bool = false) {
        self.requiresTerminalPaymentCheck = requiresTerminalPaymentCheck
        self.row = row
        self.refusal = refusal
    }

    func loadDay(_ date: String) async throws -> StaffDayRead {
        StaffDayRead(bookings: [row], dogs: [], humans: [], setting: StaffDaySettingRow(setting_date: date, is_open: true))
    }

    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        writeCount += 1
        lastRequest = request
        if let refusal { throw Refused(errorDescription: refusal) }
        return .notMatched
    }
}

private struct Refused: LocalizedError { let errorDescription: String? }

/// Answers each start/status read from a script of Square statuses.
private final class FakeTerminal: StaffTerminalClient, @unchecked Sendable {
    private let lock = NSLock()
    private var script: [String]
    private var cancelScript: [String]
    private let enabled: Bool
    private let pollForever: Bool
    private(set) var started: [Int] = []
    private(set) var cancelled = 0
    private(set) var statusReads = 0
    private(set) var legacyChecked = 0

    private let startReply: StaffTerminalReply?
    private var findScript: [StaffTerminalLookup]
    private var open: [String]
    private var openReplies: [StaffTerminalReply]
    private var checks: [StaffTerminalCheck]
    private var containment: [StaffTerminalContainment]
    private var statusScript: [StaffTerminalContainment]
    private var containmentOpenRows: [StaffOpenTerminalPayment]

    init(
        script: [String], cancelScript: [String] = [], enabled: Bool = true, pollForever: Bool = false,
        startReply: StaffTerminalReply? = nil, find: [StaffTerminalLookup] = [], open: [String] = [],
        openReplies: [StaffTerminalReply] = [], checks: [StaffTerminalCheck] = [], containment: [StaffTerminalContainment] = [],
        statusScript: [StaffTerminalContainment] = [], containmentOpenRows: [StaffOpenTerminalPayment] = []
    ) {
        self.statusScript = statusScript
        self.containmentOpenRows = containmentOpenRows
        self.checks = checks
        self.containment = containment
        self.startReply = startReply
        self.findScript = find
        self.open = open
        self.openReplies = openReplies
        self.script = script
        self.cancelScript = cancelScript
        self.enabled = enabled
        self.pollForever = pollForever
    }

    func containmentLookup(bookingId: String) async -> StaffTerminalContainment {
        lock.withLock { containment.isEmpty ? .unknown : containment.removeFirst() }
    }

    func containmentStatus(checkoutId: String, bookingId: String, cancel: Bool) async -> StaffTerminalContainment {
        lock.withLock {
            if cancel { cancelled += 1 } else { statusReads += 1 }
            return statusScript.isEmpty ? .unknown : statusScript.removeFirst()
        }
    }

    var refunds: [StaffTerminalRefund]?
    var confirmationSucceeds = false
    func confirmRefund(checkoutId: String) async -> Bool {
        lock.withLock {
            guard confirmationSucceeds else { return false }
            refunds?.removeAll { $0.id == checkoutId }
            return true
        }
    }
    func containmentOpen() async -> StaffTerminalSnapshot? {
        lock.withLock { StaffTerminalSnapshot(holds: containmentOpenRows, refunds: refunds) }
    }

    func setContainmentOpen(_ rows: [StaffOpenTerminalPayment]) {
        lock.withLock { containmentOpenRows = rows }
    }

    func confirmChecked(checkoutId: String) async -> StaffTerminalCheck {
        lock.withLock { legacyChecked += 1; return checks.isEmpty ? .failed : checks.removeFirst() }
    }

    func find(bookingId: String) async -> StaffTerminalLookup {
        lock.withLock { findScript.isEmpty ? .unknown : findScript.removeFirst() }
    }

    func openPayments() async -> [StaffOpenTerminalPayment] {
        lock.withLock {
            if !openReplies.isEmpty {
                return openReplies.map { StaffOpenTerminalPayment(bookingId: "b1", reply: $0) }
            }
            return open.map { StaffOpenTerminalPayment(bookingId: "b1", reply: Self.reply($0)) }
        }
    }

    private func next(_ queue: inout [String], fallback: String) -> StaffTerminalReply {
        Self.reply(queue.isEmpty ? fallback : queue.removeFirst())
    }

    static func reply(_ status: String) -> StaffTerminalReply {
        .attempt(
            checkoutId: "c1", status: status,
            outcome: status == "COMPLETED" ? "settled" : nil,
            amountPence: 4700, takenPence: status == "COMPLETED" ? 4700 : nil
        )
    }

    func isEnabled() async -> Bool { enabled }

    func start(bookingId: String, amountPence: Int) async -> StaffTerminalReply {
        lock.withLock {
            started.append(amountPence)
            return startReply ?? .attempt(checkoutId: "c1", status: "PENDING", outcome: nil, amountPence: amountPence, takenPence: nil)
        }
    }

    func status(checkoutId: String) async -> StaffTerminalReply {
        lock.withLock {
            statusReads += 1
            if !cancelScript.isEmpty && cancelled > 0 { return next(&cancelScript, fallback: "CANCELED") }
            if script.isEmpty && !pollForever && cancelled == 0 { return next(&script, fallback: "PENDING") }
            return next(&script, fallback: pollForever ? "IN_PROGRESS" : "PENDING")
        }
    }

    func cancel(checkoutId: String) async -> StaffTerminalReply {
        lock.withLock {
            cancelled += 1
            return next(&cancelScript, fallback: "CANCEL_REQUESTED")
        }
    }
}
