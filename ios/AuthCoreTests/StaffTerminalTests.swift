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

    // MARK: - Helpers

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

    init(row: StaffBookingRow) { self.row = row }

    func loadDay(_ date: String) async throws -> StaffDayRead {
        StaffDayRead(bookings: [row], dogs: [], humans: [], setting: StaffDaySettingRow(setting_date: date, is_open: true))
    }

    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        writeCount += 1
        return .notMatched
    }
}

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

    init(script: [String], cancelScript: [String] = [], enabled: Bool = true, pollForever: Bool = false) {
        self.script = script
        self.cancelScript = cancelScript
        self.enabled = enabled
        self.pollForever = pollForever
    }

    private func next(_ queue: inout [String], fallback: String) -> StaffTerminalReply {
        let status = queue.isEmpty ? fallback : queue.removeFirst()
        return .attempt(
            checkoutId: "c1", status: status,
            outcome: status == "COMPLETED" ? "settled" : nil,
            amountPence: 4700, takenPence: status == "COMPLETED" ? 4700 : nil
        )
    }

    func isEnabled() async -> Bool { enabled }

    func start(bookingId: String, amountPence: Int) async -> StaffTerminalReply {
        lock.withLock {
            started.append(amountPence)
            return .attempt(checkoutId: "c1", status: "PENDING", outcome: nil, amountPence: amountPence, takenPence: nil)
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
