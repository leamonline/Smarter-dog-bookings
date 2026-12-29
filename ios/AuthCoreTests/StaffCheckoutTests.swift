import XCTest
@testable import AuthCore

@MainActor
final class StaffCheckoutTests: XCTestCase {
    private let day = "2026-11-24"
    private let clock: @Sendable () -> Date = {
        ISO8601DateFormatter().date(from: "2026-11-24T14:00:00Z")!
    }

    // MARK: - Price line

    func testEditedAmountRejectsCommaInsteadOfChangingTheAmount() async {
        XCTAssertNil(StaffCheckout.parseAmount("4,25"))
        XCTAssertNil(StaffCheckout.parseAmount("£4,250.00"))
        XCTAssertEqual(StaffCheckout.parseAmount("4.25"), 4.25)
    }

    func testPriceSummaryShowsUsualPriceAndDeposit() async {
        XCTAssertEqual(StaffCheckout.priceSummary(usualPrice: 42, depositPaid: 0), "Usual price £42")
        XCTAssertEqual(StaffCheckout.priceSummary(usualPrice: 56, depositPaid: 10), "Usual price £56 · £10 deposit paid")
        XCTAssertNil(StaffCheckout.priceSummary(usualPrice: 0, depositPaid: 0))
    }

    func testCheckoutWritesTheEditedAmount() async {
        let booking = makeBooking(id: "tip", slot: "09:00", status: StaffDayStack.ready, service: "full-groom", size: "small")
        let take = StaffCheckout.takeAmount(amountDue: 42, amount: StaffCheckout.parseAmount("47"))
        let plan = StaffCheckout.checkoutPlan(for: booking, method: .card, amountTaken: take)
        XCTAssertTrue(plan.takingPayment)
        XCTAssertEqual(plan.request.patch.paidAmount, .value(47))
        XCTAssertEqual(plan.request.patch.paymentMethod, .value("card"))
    }

    // MARK: - Website parity

    func testCheckoutRulesMatchWebsiteParityFixture() async throws {
        let url = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()
            .appendingPathComponent("staff-day-parity.json")
        let data = try Data(contentsOf: url)
        let fixture = try JSONDecoder().decode(ParityRoot.self, from: data)
        let checkout = fixture.checkout

        for item in checkout.money {
            XCTAssertEqual(StaffCheckout.money(item.amount), item.text, "money(\(item.amount))")
        }

        XCTAssertEqual(StaffCheckout.amountSteps, checkout.amountSteps)

        for item in checkout.chains {
            let step = StaffCheckoutStep(rawValue: item.step)!
            let actual = StaffCheckout.chain(step: step, amountDue: item.amountDue, amount: item.amount)
            let context = "chain \(item.step)/\(String(describing: item.amountDue))/\(String(describing: item.amount))"
            XCTAssertEqual(actual.count, item.buttons.count, context)
            for (got, want) in zip(actual, item.buttons) {
                XCTAssertEqual(got.id.rawValue, want.id, context)
                XCTAssertEqual(got.label, want.label, context)
                XCTAssertEqual(got.method?.rawValue, want.method, context)
                XCTAssertEqual(got.disabled, want.disabled, context)
            }
        }

        for item in checkout.transitions {
            let button = StaffCheckoutButton.ButtonID(rawValue: item.buttonId)!
            let actualStr: String
            switch StaffCheckout.nextStep(buttonId: button) {
            case .done: actualStr = "done"
            case .step(let s): actualStr = s.rawValue
            }
            XCTAssertEqual(actualStr, item.next, "transition \(item.buttonId)")
        }

        for item in checkout.amounts {
            XCTAssertEqual(StaffCheckout.takeAmount(amountDue: item.amountDue, amount: item.amount), item.take, "take \(item)")
            XCTAssertEqual(StaffCheckout.amountNote(amountDue: item.amountDue, amount: item.amount), item.note, "note \(item)")
        }

        for item in checkout.adjusts {
            XCTAssertEqual(StaffCheckout.adjust(item.current, by: item.delta), item.result, "adjust \(item)")
        }

        for item in checkout.parses {
            XCTAssertEqual(StaffCheckout.parseAmount(item.text), item.result, "parse '\(item.text)'")
        }

        for item in checkout.pricing {
            let booking = StaffBooking(
                id: item.id, date: item.bookingDate, slot: "09:00", service: item.service,
                status: StaffDayStack.ready, cancelReason: nil,
                checkedInAt: nil, readyAt: nil, completedAt: nil,
                reminderState: "none", confirmationChannel: nil,
                dogName: "Biscuit", breed: "Cockapoo", ownerName: "Sam Taylor",
                safetyFacts: [], notes: "", groupId: nil,
                size: item.size, addons: item.addons, payment: item.payment,
                priceOverride: item.priceOverride, depositAmount: item.depositAmount,
                customPrice: item.customPrice
            )
            let got = StaffCheckout.computePricing(for: booking)
            XCTAssertEqual(got.basePrice, item.basePrice, accuracy: 0.001, item.id)
            XCTAssertEqual(got.addonsTotal, item.addonsTotal, accuracy: 0.001, item.id)
            XCTAssertEqual(got.subtotal, item.subtotal, accuracy: 0.001, item.id)
            XCTAssertEqual(got.depositPaid, item.depositPaid, accuracy: 0.001, item.id)
            XCTAssertEqual(got.amountDue, item.amountDue, accuracy: 0.001, item.id)
            XCTAssertEqual(got.isPaidInFull, item.isPaidInFull, item.id)
            XCTAssertEqual(got.isDepositPaid, item.isDepositPaid, item.id)
        }

        let collectedBookings = [
            makeBooking(id: "c-paid-card", slot: "08:30", status: StaffDayStack.completed, service: "full-groom", size: "medium", completedAt: "2026-11-24T10:00:00.000Z", payment: "Paid in Full", paymentMethod: "card", paidAmount: 46),
            makeBooking(id: "c-paid-cash", slot: "09:00", status: StaffDayStack.completed, service: "bath-and-brush", size: "small", completedAt: "2026-11-24T11:30:00.000Z", payment: "Paid in Full", paymentMethod: "cash", paidAmount: 38),
            makeBooking(id: "c-unpaid", slot: "09:30", status: StaffDayStack.completed, service: "full-groom", size: "small", completedAt: "2026-11-24T12:15:00.000Z", payment: "Due at Pick-up"),
            makeBooking(id: "c-cancelled-paid", slot: "10:00", status: StaffDayStack.cancelled, service: "full-groom", size: "small", payment: "Paid in Full", paymentMethod: "card", paidAmount: 42),
        ]
        let receipts = [
            StaffCheckoutReceipt(bookingId: "c-paid-card", day: day, kind: .balance, amount: 46, method: "card", evidence: .recorded),
            StaffCheckoutReceipt(bookingId: "c-paid-cash", day: day, kind: .balance, amount: 38, method: "cash", evidence: .recorded),
        ]
        let takings = StaffCheckout.buildTakings(receipts: receipts, date: day)
        XCTAssertEqual(takings.total, checkout.takingsTotal, accuracy: 0.001)
        let collectedRows = StaffCheckout.collectedRows(bookings: collectedBookings, date: day)
        XCTAssertEqual(collectedRows.count, checkout.collectedRows.count)
        for (got, want) in zip(collectedRows, checkout.collectedRows) {
            XCTAssertEqual(got.id, want.id)
            XCTAssertEqual(try XCTUnwrap(got.amount), want.amount, accuracy: 0.001)
            XCTAssertEqual(got.label, want.label)
            XCTAssertEqual(got.settled, want.settled)
        }
    }

    // MARK: - Single-write checkout & Undo (asserting persisted row)

    func testBalanceOnlyCheckoutPreservesDepositThroughCollectionAndUndo() async throws {
        for method in StaffPaymentMethod.allCases {
            var initial = makeRow(id: "visit", status: StaffDayStack.ready, payment: "Deposit Paid")
            initial.price_override = 60
            initial.deposit_amount = 15
            initial.deposit_method = "bank_transfer"
            initial.deposit_received_at = "2026-11-20T16:00:00Z"
            let client = FakeCheckoutClient(rows: [initial])
            let model = StaffTodayModel(client: client, clock: clock)
            await model.load()
            let row = try XCTUnwrap(model.row(id: "visit"))
            XCTAssertEqual(row.usualPrice, 60)
            XCTAssertEqual(row.depositPaid, 15)
            XCTAssertEqual(row.amountDue, 45)
            let taken = StaffCheckout.takeAmount(amountDue: row.amountDue, amount: nil)
            let saved = await model.performCheckout(on: row, method: method, amountTaken: taken)
            XCTAssertTrue(saved)
            let persisted = try XCTUnwrap(client.row(id: "visit"))
            XCTAssertEqual(persisted.paid_amount, 45)
            XCTAssertEqual(persisted.payment_method, method.rawValue)
            XCTAssertEqual(persisted.deposit_amount, 15)
            XCTAssertEqual(persisted.deposit_method, "bank_transfer")
            XCTAssertEqual(persisted.deposit_received_at, initial.deposit_received_at)
            guard case .loaded(let snapshot) = model.state else { return XCTFail("Expected loaded") }
            XCTAssertEqual(snapshot.takingsTotal, 45)
            let collected = try XCTUnwrap(snapshot.collectedRows.first)
            XCTAssertEqual(collected.price, 60)
            XCTAssertEqual(collected.deposit, 15)
            XCTAssertEqual(collected.amount, 45)
            XCTAssertEqual(collected.booking.paidAt, persisted.paid_at)
            let week = StaffDiaryWeekRead(monday: "2026-11-23", bookings: [persisted], dogs: [], humans: [], settings: [])
            let diary = StaffDiarySelector.day(week: week, date: day, now: clock())
            let diaryRow = try XCTUnwrap(diary.items.first?.row)
            let facts = Dictionary(uniqueKeysWithValues: StaffDiarySelector.cardFacts(diaryRow).map { ($0.label, $0.value) })
            XCTAssertEqual(facts["Price"], "£60")
            XCTAssertEqual(facts["Deposit taken"], "£15")
            XCTAssertEqual(facts["Deposit record"], "Bank transfer · 2026-11-20")
            XCTAssertEqual(facts["Balance payment"], "£45")
            XCTAssertEqual(facts["Payment record"], "\(method.label) · 2026-11-24")
            XCTAssertEqual(facts["Still to pay"], "£0")
            let undo = try XCTUnwrap(model.banner?.undo)
            let undone = await model.performUndo(undo)
            XCTAssertTrue(undone)
            let reverted = try XCTUnwrap(client.row(id: "visit"))
            XCTAssertEqual(reverted.payment, "Deposit Paid")
            XCTAssertEqual(reverted.deposit_amount, 15)
            XCTAssertEqual(reverted.deposit_method, "bank_transfer")
            XCTAssertNil(reverted.paid_amount)
            guard case .loaded(let afterUndo) = model.state else { return XCTFail("Expected loaded") }
            XCTAssertEqual(afterUndo.takingsTotal, 0)
            XCTAssertEqual(afterUndo.rows.first?.amountDue, 45)
        }
    }

    func testDepositCoversWholeVisitWithoutAnotherReceiptOrTender() async throws {
        var initial = makeRow(id: "covered", status: StaffDayStack.ready, payment: "Deposit Paid")
        initial.price_override = 60
        initial.deposit_amount = 60
        initial.deposit_received_at = "2026-11-20T11:00:00Z"
        let client = FakeCheckoutClient(rows: [initial])
        let model = StaffTodayModel(client: client, clock: clock)
        await model.load()
        let row = try XCTUnwrap(model.row(id: "covered"))
        XCTAssertEqual(row.amountDue, 0)
        XCTAssertEqual(StaffCheckout.chain(step: .pay, amountDue: row.amountDue).map(\.id), [.collect])
        let charge = await model.performCheckout(on: row, method: .cash, amountTaken: 60)
        XCTAssertFalse(charge)
        let collected = await model.performCheckout(on: row, method: nil, amountTaken: nil)
        XCTAssertTrue(collected)
        let persisted = try XCTUnwrap(client.row(id: "covered"))
        XCTAssertEqual(persisted.status, StaffDayStack.completed)
        XCTAssertEqual(persisted.deposit_amount, 60)
        XCTAssertNil(persisted.paid_amount)
        XCTAssertNil(persisted.payment_method)
        XCTAssertEqual(client.lastEncodedPatchKeys, ["status"])
        guard case .loaded(let snapshot) = model.state else { return XCTFail("Expected loaded") }
        XCTAssertEqual(snapshot.takingsTotal, 0)
        XCTAssertEqual(snapshot.collectedRows.first?.summary, "£0 · Covered by deposit")
        XCTAssertEqual(snapshot.collectedRows.first?.settled, true)
    }

    func testMissingDepositRequiresReviewAndNeverFallsBackToTheGuideDeposit() async throws {
        let initial = makeRow(id: "unknown", status: StaffDayStack.ready, payment: "Deposit Paid")
        let client = FakeCheckoutClient(rows: [initial])
        let model = StaffTodayModel(client: client, clock: clock)
        await model.load()
        let row = try XCTUnwrap(model.row(id: "unknown"))
        XCTAssertEqual(row.balanceText, "Check deposit")
        XCTAssertTrue(StaffDaySelector.accessibilityLabel(row).contains("Check deposit"))
        let saved = await model.performCheckout(on: row, method: .cash, amountTaken: 32)
        XCTAssertFalse(saved)
        XCTAssertEqual(client.writeCount, 0)
    }

    func testLegacySettlementAndUnavailableReceiptsKeepCollectedAppointment() async throws {
        var legacy = makeRow(id: "legacy", status: StaffDayStack.completed, payment: "Paid in Full")
        // A transition directly to Paid in Full can stamp both dates.
        legacy.deposit_received_at = "2026-11-22T14:20:00Z"
        let read = StaffDayRead(bookings: [legacy], dogs: [], humans: [], setting: nil)
        let snapshot = StaffDaySelector.snapshot(read: read, date: day, now: clock())
        let item = try XCTUnwrap(snapshot.collectedRows.first)
        XCTAssertNil(item.amount)
        XCTAssertTrue(item.settled)
        XCTAssertEqual(item.summary, "Amount not recorded")
        XCTAssertEqual(item.deposit, 0)
        XCTAssertNil(snapshot.takingsTotal)
        XCTAssertEqual(StaffTodayLayout.summary(snapshot).takingsText, "Unavailable")
    }

    func testReceiptsUseTheirLondonDayAndTenderEvenOnAClosedDay() async throws {
        let json = """
        [
          {"bookingId":"later","day":"2026-11-24","kind":"deposit","amount":15,"method":"bank_transfer","evidence":"recorded"},
          {"bookingId":"later","day":"2026-11-25","kind":"balance","amount":45,"method":"cash","evidence":"recorded"},
          {"bookingId":"other","day":"2026-11-24","kind":"balance","amount":45,"method":"card","evidence":"verified"},
          {"bookingId":"unknown","day":"2026-11-24","kind":"balance","amount":5,"method":null,"evidence":"recorded"},
          {"bookingId":"conflict","day":"2026-11-24","kind":"balance","amount":60,"method":"card","evidence":"review"},
          {"bookingId":"undated","day":null,"kind":"deposit","amount":10,"method":"cash","evidence":"review"},
          {"bookingId":"missing","day":"2026-11-24","kind":"balance","amount":null,"method":null,"evidence":"review"}
        ]
        """
        let receipts = try JSONDecoder().decode([StaffCheckoutReceipt].self, from: Data(json.utf8))
        let read = StaffDayRead(bookings: [], dogs: [], humans: [],
                                setting: StaffDaySettingRow(setting_date: day, is_open: false), receipts: receipts)
        let snapshot = StaffDaySelector.snapshot(read: read, date: day, now: clock())
        XCTAssertFalse(snapshot.isOpen)
        XCTAssertTrue(snapshot.collectedRows.isEmpty)
        let summary = try XCTUnwrap(snapshot.takings)
        XCTAssertEqual(summary.total, 65)
        XCTAssertEqual(summary.reviewCount, 3)
        XCTAssertEqual(summary.byMethod, ["bank_transfer": 15, "card": 45, "unrecorded": 5])
        XCTAssertEqual(summary.breakdown, "Card £45 · Bank transfer £15 · Not recorded £5 · 3 for review (excluded)")
        XCTAssertEqual(StaffCheckout.recordedDetails(method: "cash", timestamp: "2026-07-02T23:30:00Z"), "Cash · 2026-07-03")
        XCTAssertEqual(StaffCheckout.recordedDetails(method: "card", timestamp: "2026-11-02T23:30:00Z"), "Card · 2026-11-02")
        XCTAssertEqual(StaffCheckout.recordedDetails(method: nil, timestamp: nil), "Method not recorded · Date not recorded")
    }

    func testPaidCheckoutWritesOneAtomicPatchAndUndoRevertsPaymentAndStatus() async throws {
        let initial = makeRow(id: "b1", status: StaffDayStack.ready, payment: "Due at Pick-up", revision: 3)
        let client = FakeCheckoutClient(rows: [initial])
        let model = StaffTodayModel(client: client, clock: clock)
        await model.load()

        guard case .loaded(let snapBefore) = model.state, let row = snapBefore.rows.first else {
            return XCTFail("Expected ready row")
        }
        XCTAssertEqual(row.amountDue, 42)

        let ok = await model.performCheckout(on: row, method: .card, amountTaken: 42)
        XCTAssertTrue(ok)
        XCTAssertEqual(client.writeCount, 1)

        // Assert the persisted row, not just the outgoing request.
        let persisted = try XCTUnwrap(client.row(id: "b1"))
        XCTAssertEqual(persisted.status, StaffDayStack.completed)
        XCTAssertEqual(persisted.payment, StaffCheckout.paidInFull)
        XCTAssertEqual(persisted.payment_method, "card")
        XCTAssertEqual(persisted.paid_amount, 42)
        XCTAssertEqual(persisted.staff_revision, 4)

        // Snapshot updates takings and shows collected row.
        guard case .loaded(let snapAfter) = model.state else { return XCTFail("Expected loaded") }
        XCTAssertEqual(snapAfter.rows.count, 0)
        XCTAssertEqual(snapAfter.goneHome, 1)
        XCTAssertEqual(snapAfter.takingsTotal, 42)
        XCTAssertEqual(snapAfter.collectedRows.first?.settled, true)
        XCTAssertEqual(snapAfter.collectedRows.first?.label, "Card")

        // Undo reverts status AND payment, guarded by saved revision 4.
        let undo = try XCTUnwrap(model.banner?.undo)
        XCTAssertEqual(undo.request.guardCondition.expectedRevision, 4)
        let undone = await model.performUndo(undo)
        XCTAssertTrue(undone)

        let reverted = try XCTUnwrap(client.row(id: "b1"))
        XCTAssertEqual(reverted.status, StaffDayStack.ready)
        XCTAssertEqual(reverted.payment, "Due at Pick-up")
        XCTAssertNil(reverted.payment_method)
        XCTAssertNil(reverted.paid_amount)
        XCTAssertEqual(reverted.staff_revision, 5)
    }

    func testBareHandoverWhenAlreadyPaidOmitsPaymentColumnsAndUndoPreservesPayment() async throws {
        let initial = makeRow(
            id: "b2",
            status: StaffDayStack.ready,
            payment: "Paid in Full",
            paymentMethod: "card",
            paidAmount: 42,
            revision: 2
        )
        let client = FakeCheckoutClient(rows: [initial])
        let model = StaffTodayModel(client: client, clock: clock)
        await model.load()

        guard case .loaded(let snapBefore) = model.state, let row = snapBefore.rows.first else {
            return XCTFail("Expected ready row")
        }
        XCTAssertEqual(row.amountDue, 0)

        let ok = await model.performCheckout(on: row, method: nil, amountTaken: nil)
        XCTAssertTrue(ok)

        // Verify the JSON PATCH omitted every payment column (#878).
        let encoded = try XCTUnwrap(client.lastEncodedPatchKeys)
        XCTAssertEqual(encoded, ["status"])

        // Persisted row keeps its earlier payment intact.
        let persisted = try XCTUnwrap(client.row(id: "b2"))
        XCTAssertEqual(persisted.status, StaffDayStack.completed)
        XCTAssertEqual(persisted.payment, "Paid in Full")
        XCTAssertEqual(persisted.payment_method, "card")
        XCTAssertEqual(persisted.paid_amount, 42)

        // Undo returns the dog to Ready WITHOUT wiping the earlier payment.
        let undo = try XCTUnwrap(model.banner?.undo)
        let undone = await model.performUndo(undo)
        XCTAssertTrue(undone)

        let reverted = try XCTUnwrap(client.row(id: "b2"))
        XCTAssertEqual(reverted.status, StaffDayStack.ready)
        XCTAssertEqual(reverted.payment, "Paid in Full")
        XCTAssertEqual(reverted.payment_method, "card")
        XCTAssertEqual(reverted.paid_amount, 42)
    }

    func testRevisionConflictOnCheckoutAndUndoFailsClosedAndPreservesPersistedRow() async throws {
        let initial = makeRow(id: "b3", status: StaffDayStack.ready, payment: "Due at Pick-up", revision: 1)
        let client = FakeCheckoutClient(rows: [initial])
        let model = StaffTodayModel(client: client, clock: clock)
        await model.load()

        guard case .loaded(let snap) = model.state, let row = snap.rows.first else {
            return XCTFail("Expected row")
        }

        // Simulate another till bumping staff_revision before checkout lands.
        client.bumpRevision(id: "b3", newPayment: "Paid in Full", newMethod: "cash", newAmount: 42)

        let ok = await model.performCheckout(on: row, method: .card, amountTaken: 42)
        XCTAssertFalse(ok)
        XCTAssertEqual(model.banner?.tone, .info)
        XCTAssertEqual(model.banner?.message, StaffCheckout.conflictMessage)

        // Persisted row was NOT overwritten by the stale checkout.
        let persisted = try XCTUnwrap(client.row(id: "b3"))
        XCTAssertEqual(persisted.payment_method, "cash")
        XCTAssertEqual(persisted.status, StaffDayStack.ready)
    }

    func testGroupedBookingCheckoutUpdatesOnlySelectedDog() async throws {
        let dog1 = makeRow(id: "g1", status: StaffDayStack.ready, payment: "Due at Pick-up", groupId: "grp-9", revision: 1)
        let dog2 = makeRow(id: "g2", status: StaffDayStack.ready, payment: "Due at Pick-up", groupId: "grp-9", revision: 1)
        let client = FakeCheckoutClient(rows: [dog1, dog2])
        let model = StaffTodayModel(client: client, clock: clock)
        await model.load()

        guard case .loaded(let snap) = model.state, let first = snap.rows.first(where: { $0.id == "g1" }) else {
            return XCTFail("Expected g1")
        }
        let ok = await model.performCheckout(on: first, method: .cash, amountTaken: 42)
        XCTAssertTrue(ok)

        XCTAssertEqual(client.row(id: "g1")?.status, StaffDayStack.completed)
        XCTAssertEqual(client.row(id: "g1")?.payment_method, "cash")
        XCTAssertEqual(client.row(id: "g2")?.status, StaffDayStack.ready)
        XCTAssertEqual(client.row(id: "g2")?.payment, "Due at Pick-up")
        XCTAssertNil(client.row(id: "g2")?.paid_amount)
    }

    // MARK: - Helpers

    private func makeRow(
        id: String,
        status: String,
        payment: String? = "Due at Pick-up",
        paymentMethod: String? = nil,
        paidAmount: Double? = nil,
        groupId: String? = nil,
        revision: Int = 0
    ) -> StaffBookingRow {
        StaffBookingRow(
            id: id, booking_date: day, slot: "09:00", service: "full-groom",
            status: status, cancel_reason: nil, dog_id: "d1",
            checked_in_at: "2026-11-24T09:00:00Z", ready_at: "2026-11-24T10:30:00Z",
            completed_at: nil, reminder_confirmed_at: nil, confirmation_channel: nil,
            notes: nil, dog_name_snapshot: "Biscuit", breed_snapshot: "Cockapoo",
            owner_name_snapshot: "Sam Taylor", group_id: groupId,
            size: "small", addons: [], payment: payment,
            payment_method: paymentMethod, paid_amount: paidAmount,
            price_override: nil, deposit_amount: nil, staff_revision: revision,
            notification_log: nil
        )
    }

    private func makeBooking(
        id: String,
        slot: String,
        status: String,
        service: String,
        size: String,
        completedAt: String? = nil,
        payment: String? = nil,
        paymentMethod: String? = nil,
        paidAmount: Double? = nil
    ) -> StaffBooking {
        StaffBooking(
            id: id, date: day, slot: slot, service: service, status: status,
            cancelReason: nil, checkedInAt: nil, readyAt: nil, completedAt: completedAt,
            reminderState: "none", confirmationChannel: nil, dogName: "Biscuit",
            breed: "Cockapoo", ownerName: "Sam Taylor", safetyFacts: [], notes: "",
            groupId: nil, size: size, addons: [], payment: payment,
            paymentMethod: paymentMethod, paidAmount: paidAmount
        )
    }
}

private final class FakeCheckoutClient: StaffDayClient, @unchecked Sendable {
    let supportsWrites = true
    let supportsMessaging = false
    private let lock = NSLock()
    private var rows: [StaffBookingRow]
    private(set) var writeCount = 0
    private(set) var lastEncodedPatchKeys: Set<String>?

    init(rows: [StaffBookingRow]) {
        self.rows = rows
    }

    func row(id: String) -> StaffBookingRow? {
        lock.withLock { rows.first(where: { $0.id == id }) }
    }

    func bumpRevision(id: String, newPayment: String, newMethod: String, newAmount: Double) {
        lock.withLock {
            guard let idx = rows.firstIndex(where: { $0.id == id }) else { return }
            rows[idx].payment = newPayment
            rows[idx].payment_method = newMethod
            rows[idx].paid_amount = newAmount
            rows[idx].staff_revision = (rows[idx].staff_revision ?? 0) + 1
        }
    }

    func loadDay(_ date: String) async throws -> StaffDayRead {
        let snapshot = lock.withLock { rows }
        return StaffDayRead(bookings: snapshot, dogs: [], humans: [], setting: StaffDaySettingRow(setting_date: date, is_open: true))
    }

    func loadReceipts(_ date: String) async -> [StaffCheckoutReceipt]? {
        lock.withLock {
            rows.compactMap { row in
                guard let stamp = row.paid_at.flatMap(StaffDayStack.parseTimestamp),
                      StaffDayStack.londonDate(stamp) == date else { return nil }
                return StaffCheckoutReceipt(bookingId: row.id, day: date, kind: .balance,
                                            amount: row.paid_amount, method: row.payment_method, evidence: .recorded)
            }
        }
    }

    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        let encodedData = try JSONEncoder().encode(request.patch)
        let jsonObject = (try JSONSerialization.jsonObject(with: encodedData) as? [String: Any]) ?? [:]
        return lock.withLock {
            writeCount += 1
            lastEncodedPatchKeys = Set(jsonObject.keys)
            guard let idx = rows.firstIndex(where: { $0.id == request.bookingId }) else { return .notMatched }
            var current = rows[idx]
            if let expectedRev = request.guardCondition.expectedRevision,
               (current.staff_revision ?? 0) != expectedRev {
                return .notMatched
            }
            if case .value(let s) = request.patch.status {
                current.status = s
                if s == StaffDayStack.completed { current.completed_at = "2026-11-24T14:00:00Z" }
                if s == StaffDayStack.ready { current.completed_at = nil }
            }
            switch request.patch.payment {
            case .unchanged: break
            case .null: current.payment = nil
            case .value(let v): current.payment = v
            }
            switch request.patch.paymentMethod {
            case .unchanged: break
            case .null: current.payment_method = nil
            case .value(let v): current.payment_method = v
            }
            switch request.patch.paidAmount {
            case .unchanged: break
            case .null: current.paid_amount = nil
            case .value(let v): current.paid_amount = v
            }
            if request.patch.payment.isChanged {
                current.paid_at = current.payment == "Paid in Full" ? "2026-11-24T14:00:00Z" : nil
            }
            current.staff_revision = (current.staff_revision ?? 0) + 1
            rows[idx] = current
            return .updated(current)
        }
    }
}

private struct ParityRoot: Decodable {
    let checkout: CheckoutParity
}

private struct CheckoutParity: Decodable {
    struct MoneyCase: Decodable { let amount: Double; let text: String }
    struct ChainButton: Decodable { let id: String; let label: String; let kind: String; let method: String?; let disabled: Bool }
    struct ChainCase: Decodable { let step: String; let amountDue: Double?; let amount: Double?; let buttons: [ChainButton] }
    struct TransitionCase: Decodable { let buttonId: String; let next: String }
    struct AmountCase: Decodable { let amountDue: Double; let amount: Double?; let take: Double?; let note: String? }
    struct AdjustCase: Decodable { let current: Double; let delta: Double; let result: Double }
    struct ParseCase: Decodable { let text: String; let result: Double? }
    struct PricingCase: Decodable {
        let id: String; let bookingDate: String; let service: String; let size: String; let addons: [String]
        let payment: String?; let depositAmount: Double?; let priceOverride: Double?; let customPrice: Double?
        let basePrice: Double; let addonsTotal: Double; let subtotal: Double
        let depositPaid: Double; let amountDue: Double; let isPaidInFull: Bool; let isDepositPaid: Bool
    }
    struct CollectedRowCase: Decodable { let id: String; let amount: Double; let label: String; let settled: Bool }

    let money: [MoneyCase]
    let chains: [ChainCase]
    let transitions: [TransitionCase]
    let amounts: [AmountCase]
    let adjusts: [AdjustCase]
    let parses: [ParseCase]
    let amountSteps: [Double]
    let pricing: [PricingCase]
    let takingsTotal: Double
    let collectedRows: [CollectedRowCase]
}
