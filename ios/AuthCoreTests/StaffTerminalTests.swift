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
        guard case .attempt(_, let status, _, _, _) = StaffTerminal.reply(status: 502, body: body) else {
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

        XCTAssertEqual(StaffTerminal.apply(.unknown, to: waiting).phase, .unknown)
        XCTAssertEqual(waiting.headline, "Waiting for card on the Terminal… £47")
        XCTAssertEqual(StaffTerminal.pence(47.5), 4750)
    }

    // MARK: - The screen's model

    func testCardGoesToTheTerminalAndTheServerSettlesIt() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: ["IN_PROGRESS", "COMPLETED"])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        XCTAssertTrue(model.usesTerminal)

        let row = try XCTUnwrap(model.row(id: "b1"))
        await model.sendToTerminal(row, amount: 47)

        XCTAssertEqual(terminal.started, [4700])
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
        XCTAssertEqual(model.banner?.tone, .success)
        // The phone never writes the booking itself: the server did.
        XCTAssertEqual(day.writeCount, 0)
    }

    func testSwitchedOffTerminalLeavesCardAsAManualRecord() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: [], enabled: false)
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        XCTAssertFalse(model.usesTerminal)

        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 42)
        XCTAssertEqual(terminal.started, [])
        XCTAssertNil(model.terminalAttempt(for: "b1"))
    }

    func testCancelTakesItOffTheTerminal() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: ["PENDING"], cancelScript: ["CANCEL_REQUESTED", "CANCELED"], pollForever: false)
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 42)
        await model.cancelTerminal(bookingId: "b1")

        XCTAssertEqual(terminal.cancelled, 1)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .notTaken("Cancelled. Nothing was taken."))
        model.dismissTerminal(bookingId: "b1")
        XCTAssertNil(model.terminalAttempt(for: "b1"))
    }

    func testWaitingTooLongAsksStaffToCheckTheTerminal() async throws {
        let day = FakeDayClient(row: makeRow())
        let terminal = FakeTerminal(script: [], pollForever: true)
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 42)

        XCTAssertEqual(terminal.statusReads, StaffTerminal.maxPolls)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .unknown)
        XCTAssertTrue(model.terminalAttempt(for: "b1")?.isOpen == true)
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
    }

    func testOnlyAConfirmedCancelCountsAsCancelled() async {
        let cancelling = StaffTerminalAttempt(checkoutId: "c1", bookingId: "b1", amount: 47, phase: .cancelling, taken: nil)
        func after(_ status: String) -> StaffTerminalAttempt.Phase {
            StaffTerminal.applyCancel(.attempt(checkoutId: "c1", status: status, outcome: "settled", amountPence: 4700, takenPence: nil), to: cancelling).phase
        }
        XCTAssertEqual(after("CANCELED"), .notTaken("Cancelled. Nothing was taken."))
        XCTAssertEqual(after("CANCEL_REQUESTED"), .cancelling)
        XCTAssertEqual(after("COMPLETED"), .paid)
        XCTAssertEqual(after("PENDING"), .unknown)
        XCTAssertEqual(StaffTerminal.applyCancel(.unknown, to: cancelling).phase, .unknown)
        XCTAssertEqual(StaffTerminal.applyCancel(.refused("Sign in again."), to: cancelling).phase, .unknown)
    }

    func testOpeningTheScreenShowsAPaymentAnotherScreenSent() async throws {
        let terminal = FakeTerminal(script: ["COMPLETED"], open: ["PENDING"])
        let model = try await readyModel(terminal)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.amount, 47)
        // And follows it to the end, like the screen that sent it.
        await eventually { model.terminalAttempt(for: "b1")?.phase == .paid }
        XCTAssertEqual(terminal.started, [])
    }

    func testCardJoinsTheWaitWhenAnotherScreenAlreadySentIt() async throws {
        let terminal = FakeTerminal(script: ["COMPLETED"], startReply: .inProgress, find: [.found(FakeTerminal.reply("PENDING"))])
        let model = try await readyModel(terminal)
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 52)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.amount, 47)
    }

    func testALostAnswerIsLookedUp() async throws {
        let paid = FakeTerminal(script: [], startReply: .unknown, find: [.found(FakeTerminal.reply("COMPLETED"))])
        let model = try await readyModel(paid)
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 47)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)

        let never = FakeTerminal(script: [], startReply: .unknown, find: [.neverSent])
        let other = try await readyModel(never)
        await other.sendToTerminal(try XCTUnwrap(other.row(id: "b1")), amount: 47)
        XCTAssertEqual(other.terminalAttempt(for: "b1")?.phase, .notTaken("It didn't reach the Terminal. Nothing was taken."))
    }

    func testCancelNeverClaimsNothingWasTakenWhenItCannotFindOut() async throws {
        let terminal = FakeTerminal(script: [], startReply: .unknown, find: [.unknown])
        let model = try await readyModel(terminal)
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 47)
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .unknown)
        XCTAssertEqual(terminal.cancelled, 0)

        // Staff who have looked at the Terminal can still take the money another way.
        model.dismissTerminal(bookingId: "b1")
        XCTAssertNil(model.terminalAttempt(for: "b1"))
    }

    func testCancelAfterALostAnswerFindsThePaymentAndTakesItOff() async throws {
        let terminal = FakeTerminal(
            script: [], cancelScript: ["CANCELED"], startReply: .unknown,
            find: [.unknown, .found(FakeTerminal.reply("PENDING"))]
        )
        let model = try await readyModel(terminal)
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 47)
        await model.cancelTerminal(bookingId: "b1")
        XCTAssertEqual(terminal.cancelled, 1)
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .notTaken("Cancelled. Nothing was taken."))
    }

    func testCheckAgainWorksWithoutAPaymentId() async throws {
        let terminal = FakeTerminal(script: [], startReply: .unknown, find: [.unknown, .found(FakeTerminal.reply("COMPLETED"))])
        let model = try await readyModel(terminal)
        await model.sendToTerminal(try XCTUnwrap(model.row(id: "b1")), amount: 47)
        await model.checkTerminalAgain(bookingId: "b1")
        XCTAssertEqual(model.terminalAttempt(for: "b1")?.phase, .paid)
    }

    func testARefusedCashPaymentShowsTheCardThatIsHoldingIt() async throws {
        let day = FakeDayClient(row: makeRow(), refusal: "A card payment for this booking is still on the Terminal. Cancel it first. If it will not cancel, try again ten minutes after it was sent.")
        // Nothing open when the screen loads; another till sends it afterwards.
        let terminal = FakeTerminal(script: ["COMPLETED"])
        let model = StaffTodayModel(client: day, terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        XCTAssertNil(model.terminalAttempt(for: "b1"))
        terminal.setOpen(["PENDING"])

        let saved = await model.performCheckout(on: try XCTUnwrap(model.row(id: "b1")), method: .cash, amountTaken: 42)
        XCTAssertFalse(saved)
        XCTAssertNotNil(model.terminalAttempt(for: "b1"))
        XCTAssertEqual(
            StaffDayActions.friendlyError(raw: "A card payment for this booking is still on the Terminal. Cancel it first.", fallback: "No."),
            "A card payment for this booking is still on the Terminal. Cancel it first. If it won't cancel, try again ten minutes after it was sent."
        )
    }

    // MARK: - Helpers

    private func readyModel(_ terminal: FakeTerminal) async throws -> StaffTodayModel {
        let model = StaffTodayModel(client: FakeDayClient(row: makeRow()), terminal: terminal, clock: clock, sleep: noSleep)
        await model.load()
        await model.checkTerminal()
        return model
    }

    private func eventually(_ condition: () -> Bool, file: StaticString = #filePath, line: UInt = #line) async {
        for _ in 0..<1_000 where !condition() { await Task.yield() }
        XCTAssertTrue(condition(), file: file, line: line)
    }

    private func makeRow() -> StaffBookingRow {
        StaffBookingRow(
            id: "b1", booking_date: day, slot: "09:00", service: "full-groom",
            status: StaffDayStack.ready, cancel_reason: nil, dog_id: "d1",
            checked_in_at: "2026-11-24T09:00:00Z", ready_at: "2026-11-24T10:30:00Z",
            completed_at: nil, reminder_confirmed_at: nil, confirmation_channel: nil,
            notes: nil, dog_name_snapshot: "Biscuit", breed_snapshot: "Cockapoo",
            owner_name_snapshot: "Sam Taylor", group_id: nil,
            size: "small", addons: [], payment: "Due at Pick-up",
            payment_method: nil, paid_amount: nil,
            price_override: nil, deposit_amount: nil, staff_revision: 1,
            notification_log: nil
        )
    }
}

private final class FakeDayClient: StaffDayClient, @unchecked Sendable {
    let supportsWrites = true
    private let row: StaffBookingRow
    private(set) var writeCount = 0

    private let refusal: String?

    init(row: StaffBookingRow, refusal: String? = nil) {
        self.row = row
        self.refusal = refusal
    }

    func loadDay(_ date: String) async throws -> StaffDayRead {
        StaffDayRead(bookings: [row], dogs: [], humans: [], setting: StaffDaySettingRow(setting_date: date, is_open: true))
    }

    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        writeCount += 1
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

    private let startReply: StaffTerminalReply?
    private var findScript: [StaffTerminalLookup]
    private var open: [String]

    init(
        script: [String], cancelScript: [String] = [], enabled: Bool = true, pollForever: Bool = false,
        startReply: StaffTerminalReply? = nil, find: [StaffTerminalLookup] = [], open: [String] = []
    ) {
        self.startReply = startReply
        self.findScript = find
        self.open = open
        self.script = script
        self.cancelScript = cancelScript
        self.enabled = enabled
        self.pollForever = pollForever
    }

    func setOpen(_ statuses: [String]) { lock.withLock { open = statuses } }

    func find(bookingId: String) async -> StaffTerminalLookup {
        lock.withLock { findScript.isEmpty ? .unknown : findScript.removeFirst() }
    }

    func openPayments() async -> [StaffOpenTerminalPayment] {
        lock.withLock { open.map { StaffOpenTerminalPayment(bookingId: "b1", reply: Self.reply($0)) } }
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
