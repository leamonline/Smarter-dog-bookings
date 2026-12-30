import Foundation
import Observation

/// What the staff Today screen asks the salon. The app uses Supabase
/// (`SupabaseStaffDayClient`); tests and Debug sample mode use stand-ins.
protocol StaffDayClient: Sendable {
    func loadDay(_ date: String) async throws -> StaffDayRead
    func loadReceipts(_ date: String) async -> [StaffCheckoutReceipt]?
    /// Recovery remains available on Diary and when automatic starts are disabled.
    var terminalRecovery: StaffTerminalClient? { get }
    func terminalExceptions(bookingId: String?) async -> [StaffTerminalException]?
    func resolveTerminal(_ item: StaffTerminalException, reason: String) async -> StaffTerminalException?
    /// Whether status moves are enabled on this client.
    var supportsWrites: Bool { get }
    /// Whether live collection-notice messaging (`whatsapp-send` / `sms-send`) is enabled.
    var supportsMessaging: Bool { get }
    /// Update only the columns named in `request.patch` on `public.bookings`.
    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome
    /// Load owner and trusted contact cards for the collection notice sheet.
    func loadCollectionRecipients(ownerId: String) async throws -> [StaffCollectionRecipient]
    /// Send one ready-for-collection template message (WhatsApp or SMS).
    func sendCollectionNotice(_ request: StaffCollectionSendRequest) async -> StaffCollectionSendOutcome
    /// Stream of server-side `bookings` change notifications (Realtime).
    func observeBookings() -> AsyncStream<Void>
}

enum StaffDayClientError: LocalizedError, Equatable, Sendable {
    case unsupported
    case server(String)

    var errorDescription: String? {
        switch self {
        case .unsupported: "This action isn't available here."
        case .server(let message): message
        }
    }
}

extension StaffDayClient {
    var terminalRecovery: StaffTerminalClient? { nil }
    func terminalExceptions(bookingId: String?) async -> [StaffTerminalException]? { [] }
    func resolveTerminal(_ item: StaffTerminalException, reason: String) async -> StaffTerminalException? { nil }
    func loadReceipts(_ date: String) async -> [StaffCheckoutReceipt]? { nil }

    var supportsWrites: Bool { false }
    var supportsMessaging: Bool { false }

    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        throw StaffDayClientError.unsupported
    }

    func loadCollectionRecipients(ownerId: String) async throws -> [StaffCollectionRecipient] {
        throw StaffDayClientError.unsupported
    }

    func sendCollectionNotice(_ request: StaffCollectionSendRequest) async -> StaffCollectionSendOutcome {
        .notSent("Collection messaging isn't available here.")
    }

    func observeBookings() -> AsyncStream<Void> {
        AsyncStream { $0.finish() }
    }
}

/// Retries a single failed status move with its exact minimal field patch.
struct StaffRetryAction: Equatable, Sendable {
    let plan: StaffMovePlan
    let before: StaffBooking
}

/// Single toast/banner shown at the bottom of staff Today (replaces the previous
/// one, matching `#1001`, so Undo always belongs to the most recent action).
struct StaffBanner: Identifiable, Equatable, Sendable {
    enum Tone: Equatable, Sendable {
        case success
        case info
        case error
    }

    let id: UUID
    let message: String
    let tone: Tone
    let undo: StaffUndoAction?
    let retry: StaffRetryAction?

    init(
        id: UUID = UUID(),
        message: String,
        tone: Tone,
        undo: StaffUndoAction? = nil,
        retry: StaffRetryAction? = nil
    ) {
        self.id = id
        self.message = message
        self.tone = tone
        self.undo = undo
        self.retry = retry
    }
}

/// Discrete feedback events for native haptics and VoiceOver announcements.
struct StaffFeedbackEvent: Equatable, Sendable {
    enum Kind: Equatable, Sendable {
        case success
        case warning
        case error
    }

    let id: UUID
    let kind: Kind
    let announcement: String

    init(id: UUID = UUID(), kind: Kind, announcement: String) {
        self.id = id
        self.kind = kind
        self.announcement = announcement
    }
}

/// The staff Today screen's state: which London date is showing, what it holds,
/// in-flight status moves, one-tap Undo and the opt-in collection notice prompt.
/// Lives here rather than in the view so Linux CI can test every state transition.
@MainActor
@Observable
final class StaffTodayModel {
    enum State: Equatable {
        case loading
        case loaded(StaffDaySnapshot)
        /// The real answer is unknown. Never shown as an empty day.
        case failed
    }

    private(set) var state: State = .loading
    /// The browsed London date, `yyyy-MM-dd`.
    private(set) var date: String
    /// Bookings currently saving a move. Second taps on these are ignored.
    private(set) var busyBookingIDs: Set<String> = []
    /// Most recent outcome banner (success with optional Undo, info, or error with Retry).
    private(set) var banner: StaffBanner?
    /// Non-nil when Mark ready (or a released sibling hold) asks staff whether to message.
    private(set) var collectionPrompt: StaffCollectionPrompt?
    /// Latest feedback event for native haptics and VoiceOver announcements.
    private(set) var lastFeedback: StaffFeedbackEvent?

    let client: StaffDayClient?
    /// Recovery alone must never switch a manual Card button into a charge.
    private let permitsTerminalStarts: Bool
    let terminal: StaffTerminalClient?
    /// True once the server says the Terminal is switched on and paired.
    private(set) var terminalEnabled = false
    private(set) var pendingReviews: [StaffTerminalException] = []
    private(set) var reviewListUnavailable = false
    private(set) var terminalHistory: [String: [StaffTerminalException]] = [:]
    private(set) var historyUnavailable: Set<String> = []
    private var historyReads: [String: UUID] = [:]
    @ObservationIgnored private var reviewRead = UUID()
    /// Card payments sent to the Terminal, by booking id.
    private(set) var terminalAttempts: [String: StaffTerminalAttempt] = [:]
    /// Starts still waiting for their answer, and attempts already being polled.
    private var startingTerminal: [String: Task<Void, Never>] = [:]
    private var pollingTerminal: Set<String> = []
    private var confirmingTerminal: Set<String> = []
    let collectionAttempts = StaffCollectionAttempts()
    private let clock: @Sendable () -> Date
    @ObservationIgnored private let sleep: @Sendable (Duration) async -> Void
    /// The last successful read, so timing lines tick and persisted rows patch in place.
    @ObservationIgnored private var lastRead: (date: String, read: StaffDayRead)?
    /// Bumped on every load, so a slow reply for a day staff have left is dropped.
    @ObservationIgnored private var generation = 0
    /// Told about every row the server saved, so another screen showing the same booking
    /// (the Diary) can patch its own copy without a second read.
    @ObservationIgnored var onPersisted: ((StaffBookingRow) -> Void)?
    /// Told about every fresh read of a day, for the same reason.
    @ObservationIgnored var onDayRead: ((String, StaffDayRead) -> Void)?

    init(
        client: StaffDayClient?,
        terminal: StaffTerminalClient? = nil,
        clock: @escaping @Sendable () -> Date = { Date() },
        sleep: @escaping @Sendable (Duration) async -> Void = { try? await Task.sleep(for: $0) }
    ) {
        self.client = client
        self.permitsTerminalStarts = terminal != nil
        self.terminal = terminal ?? client?.terminalRecovery
        self.clock = clock
        self.sleep = sleep
        self.date = StaffDayStack.londonDate(clock())
    }

    var today: String { StaffDayStack.londonDate(clock()) }
    var isShowingToday: Bool { date == today }
    var canWrite: Bool { client?.supportsWrites == true }

    func isBusy(_ bookingId: String) -> Bool {
        busyBookingIDs.contains(bookingId)
    }

    /// Look up the latest row on screen by id (keeps an open detail sheet fresh).
    func row(id: String) -> StaffDayRow? {
        guard case .loaded(let snapshot) = state else { return nil }
        return snapshot.rows.first(where: { $0.id == id })
            ?? snapshot.cancelled.first(where: { $0.id == id })
    }

    /// Load the browsed date. Content already on screen for the same date stays up
    /// while it refreshes; a different date shows the loading state.
    func load() async {
        await performLoad(quiet: false)
    }

    /// Background refresh triggered by Supabase Realtime. Never replaces an already
    /// loaded screen with a spinner or failure banner on a transient hiccup.
    func refreshQuietly() async {
        await performLoad(quiet: true)
    }

    private func performLoad(quiet: Bool) async {
        generation += 1
        let mine = generation
        let wanted = date
        guard let client else {
            if !quiet { state = .failed }
            return
        }
        let alreadyShowingWanted: Bool
        if case .loaded(let snapshot) = state, snapshot.date == wanted {
            alreadyShowingWanted = true
        } else {
            alreadyShowingWanted = false
            if !quiet { state = .loading }
        }
        do {
            async let reviews: Void = refreshReviews()
            async let receipts = client.loadReceipts(wanted)
            var read = try await client.loadDay(wanted)
            read.receipts = await receipts
            await reviews
            guard mine == generation, wanted == date else { return }
            lastRead = (wanted, read)
            state = .loaded(StaffDaySelector.snapshot(read: read, date: wanted, now: clock()))
            onDayRead?(wanted, read)
        } catch {
            guard mine == generation, wanted == date else { return }
            if !quiet || !alreadyShowingWanted {
                state = .failed
            }
        }
    }

    /// Show `date` from a read another screen already holds, with no network call, so the
    /// actions here run on it. Leaving for another date clears the banner and prompt, as
    /// moving between days does.
    func adopt(_ read: StaffDayRead, for newDate: String) {
        generation += 1
        if newDate != date {
            date = newDate
            collectionPrompt = nil
            banner = nil
        }
        lastRead = (newDate, read)
        state = .loaded(StaffDaySelector.snapshot(read: read, date: newDate, now: clock()))
    }

    /// Re-word the timing lines against the current minute, from the last read.
    func tick() {
        guard let lastRead, lastRead.date == date, case .loaded = state else { return }
        state = .loaded(StaffDaySelector.snapshot(read: lastRead.read, date: lastRead.date, now: clock()))
    }

    func showPreviousDay() async { await show(StaffDaySelector.shift(date, days: -1)) }
    func showNextDay() async { await show(StaffDaySelector.shift(date, days: 1)) }
    func showToday() async { await show(today) }
    /// Jump to a date picked on the calendar sheet (`yyyy-MM-dd`).
    func showDate(_ iso: String) async { await show(iso) }

    func takeCollectionPrompt() -> StaffCollectionPrompt? {
        defer { collectionPrompt = nil }
        return collectionPrompt
    }

    func dismissBanner() {
        banner = nil
    }

    /// Run one legal S2 status/confirmation move on `row`.
    /// Returns `true` when the server accepted and saved the change.
    @discardableResult
    func perform(_ action: StaffBookingActionKind, on row: StaffDayRow) async -> Bool {
        let plan = StaffDayActions.plan(action: action, for: row.booking, now: clock())
        return await execute(plan: plan, before: row.booking)
    }

    /// Retry a previously failed move using its exact minimal field patch.
    @discardableResult
    func retry(_ retryAction: StaffRetryAction) async -> Bool {
        await execute(plan: retryAction.plan, before: retryAction.before)
    }

    /// Phase S3 check-out: take payment (when owed) and mark Completed in ONE write,
    /// guarded by `staff_revision` (#1194). Never writes payment columns on a bare handover.
    @discardableResult
    func performCheckout(
        on row: StaffDayRow,
        method: StaffPaymentMethod?,
        amountTaken: Double?
    ) async -> Bool {
        guard let client, client.supportsWrites else {
            showError("Changes aren't enabled in this view.", retry: nil)
            return false
        }
        let booking = row.booking
        let bookingId = booking.id
        guard !busyBookingIDs.contains(bookingId) else { return false }

        guard !booking.needsDepositReview,
              method == nil ? row.amountDue == 0 : (row.amountDue > 0 && StaffCheckout.isTakeable(amountTaken)) else {
            showError("Check the payment record before collecting.", retry: nil)
            return false
        }
        let plan = StaffCheckout.checkoutPlan(for: booking, method: method, amountTaken: amountTaken)
        busyBookingIDs.insert(bookingId)
        defer { busyBookingIDs.remove(bookingId) }
        guard await checkoutAllowed(bookingId, takingPayment: plan.takingPayment) else { return false }

        do {
            let outcome = try await client.updateBooking(plan.request)
            switch outcome {
            case .updated(let persisted):
                applyPersistedRow(persisted, invalidateReceipts: plan.takingPayment)
                let undo = StaffCheckout.undoAction(
                    before: booking,
                    persisted: persisted,
                    takingPayment: plan.takingPayment
                )
                banner = StaffBanner(message: plan.successMessage, tone: .success, undo: undo)
                lastFeedback = StaffFeedbackEvent(kind: .success, announcement: plan.successMessage)
                if plan.takingPayment { await reloadReceipts() }
                return true

            case .notMatched:
                banner = StaffBanner(message: plan.conflictMessage, tone: .info)
                lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: plan.conflictMessage)
                await refreshQuietly()
                return false
            }
        } catch {
            let friendly = StaffDayActions.friendlyError(raw: error.localizedDescription, fallback: plan.failureMessage)
            showError(friendly, retry: nil)
            // The database refuses a second payment while the card is on the Terminal.
            // Another screen may have sent it, so look, and show the wait here too.
            if plan.takingPayment {
                await refreshTerminal()
                await refreshReviews()
            }
            return false
        }
    }

    private func execute(plan: StaffMovePlan, before: StaffBooking) async -> Bool {
        guard let client, client.supportsWrites else {
            showError("Changes aren't enabled in this view.", retry: nil)
            return false
        }
        let bookingId = before.id
        guard !busyBookingIDs.contains(bookingId) else { return false }

        busyBookingIDs.insert(bookingId)
        defer { busyBookingIDs.remove(bookingId) }

        do {
            let outcome = try await client.updateBooking(plan.request)
            switch outcome {
            case .updated(let persisted):
                applyPersistedRow(persisted)
                let undo = StaffDayActions.undoAction(for: plan.action, before: before, persisted: persisted)
                banner = StaffBanner(message: plan.successMessage, tone: .success, undo: undo)
                lastFeedback = StaffFeedbackEvent(kind: .success, announcement: plan.successMessage)

                let persistedStatus = persisted.status ?? StaffDayStack.booked
                let releasesHold = StaffCollectionNotice.releasesHeldNotice(beforeStatus: before.status, afterStatus: persistedStatus)
                if plan.opensCollectionPrompt || releasesHold {
                    await checkCollectionReadiness(for: before, releasedHold: releasesHold)
                }
                return true

            case .notMatched:
                let message = plan.notMatchedMessage ?? plan.failureMessage
                banner = StaffBanner(message: message, tone: .info)
                lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: message)
                await refreshQuietly()
                return false
            }
        } catch {
            let friendly = StaffDayActions.friendlyError(raw: error.localizedDescription, fallback: plan.failureMessage)
            let retryAction = StaffRetryAction(plan: plan, before: before)
            showError(friendly, retry: retryAction)
            return false
        }
    }

    // MARK: - Card Terminal

    /// A late charge may arrive after a visit has left the active day list.
    /// Keep known cases visible on read failure. A stale read cannot undo a resolution.
    func refreshReviews() async {
        guard let client, canWrite else { return }
        let token = UUID()
        reviewRead = token
        let cases = await client.terminalExceptions(bookingId: nil)
        guard reviewRead == token else { return }
        reviewListUnavailable = cases == nil
        guard let cases else { return }
        let previous = pendingReviews
        pendingReviews = cases.filter { !$0.reviewed }
        for item in pendingReviews { updateHistory(item) }
        guard previous != pendingReviews else { return }
        // A late card may not touch the booking or emit a bookings update.
        let remaining = Set(pendingReviews.map(\.id))
        for item in previous where !remaining.contains(item.id) {
            await readTerminalHistory(item.bookingId, checkAttempt: false)
        }
        await reloadReceipts()
    }

    private func updateHistory(_ item: StaffTerminalException) {
        var rows = terminalHistory[item.bookingId] ?? []
        rows.removeAll { $0.id == item.id }
        terminalHistory[item.bookingId] = [item] + rows
    }

    /// Both Diary and Today use this before showing or saving a tender, even
    /// with automatic starts off. Never auto-start a payment to recover its ID.
    @discardableResult
    func readTerminalHistory(_ id: String, checkAttempt: Bool) async -> Bool {
        guard let client, canWrite else { return false }
        let token = UUID()
        historyReads[id] = token
        defer { if historyReads[id] == token { historyReads[id] = nil } }
        let rows = await client.terminalExceptions(bookingId: id)
        guard token == historyReads[id] else { return false }
        guard let rows, rows.allSatisfy({ $0.bookingId == id }) else {
            historyUnavailable.insert(id)
            return false
        }
        terminalHistory[id] = rows
        pendingReviews.removeAll { $0.bookingId == id }
        pendingReviews.append(contentsOf: rows.filter { !$0.reviewed })
        if rows.isEmpty, checkAttempt, let recovery = client.terminalRecovery {
            let lookup = await recovery.find(bookingId: id)
            guard token == historyReads[id] else { return false }
            switch lookup {
            case .unknown:
                historyUnavailable.insert(id)
                return false
            case .found(let reply):
                let previous = terminalAttempts[id] ?? StaffTerminalAttempt(
                    checkoutId: nil, bookingId: id, amount: 0, phase: .unknown, taken: nil
                )
                let attempt = StaffTerminal.apply(reply, to: previous, now: clock())
                terminalAttempts[id] = attempt
                if attempt.phase == .waiting || attempt.phase == .cancelling {
                    Task { [weak self] in await self?.pollTerminal(id) }
                }
            case .neverSent: break
            }
        }
        historyUnavailable.remove(id)
        historyReads[id] = nil
        return canOfferPayment(id)
    }

    /// The staff list and its VoiceOver label must not suggest collecting a
    /// second tender while the receipt in the detail pane needs review.
    func displayRow(_ row: StaffDayRow) -> StaffDayRow {
        var copy = row
        if let item = pendingReviews.first(where: { $0.bookingId == row.id }) {
            copy.terminalNotice = item.kind == .alreadyPaid ? "Urgent · Two payments" : "Review card · \(item.taken) taken"
        } else if row.stage == .ready && (reviewListUnavailable || historyUnavailable.contains(row.id)
                   || terminalAttempts[row.id]?.preventsPayment == true) {
            copy.terminalNotice = "Check Terminal"
        }
        return copy
    }

    func handoverAllowed(_ id: String) -> Bool {
        historyReads[id] == nil && !historyUnavailable.contains(id)
            && terminalHistory[id]?.allSatisfy(\.reviewed) == true
    }

    func canOfferPayment(_ id: String) -> Bool {
        handoverAllowed(id) && terminalHistory[id]?.isEmpty == true
            && terminalAttempts[id]?.preventsPayment != true
    }

    private func checkoutAllowed(_ id: String, takingPayment: Bool) async -> Bool {
        let allowed = await readTerminalHistory(id, checkAttempt: takingPayment)
        if allowed { return true }
        // A handover without payment cannot erase a completed charge.
        if !takingPayment, handoverAllowed(id) { return true }
        showError("Check the Terminal payment before checkout. Do not take another payment.", retry: nil)
        return false
    }

    @discardableResult
    func resolveReview(_ item: StaffTerminalException, note: String) async -> Bool {
        guard let client, canWrite, !item.reviewed, let reason = StaffTerminalException.validNote(note),
              busyBookingIDs.insert(item.bookingId).inserted else { return false }
        defer { busyBookingIDs.remove(item.bookingId) }
        let result = await client.resolveTerminal(item, reason: reason)
        reviewRead = UUID()
        historyReads[item.bookingId] = nil
        if let result, result.id == item.id, result.bookingId == item.bookingId,
           result.reviewed, result.outcome == item.resolution {
            updateHistory(result)
            pendingReviews.removeAll { $0.id == result.id }
            terminalAttempts[item.bookingId] = nil
            banner = StaffBanner(message: "Terminal review recorded.", tone: .success)
            await refreshQuietly()
            return true
        }
        // Network loss and a competing reviewer both require a fresh read.
        // Never infer a failure to charge, refund, or replay the tender.
        await readTerminalHistory(item.bookingId, checkAttempt: false)
        await refreshQuietly()
        showError("Could not confirm your review. Check the saved receipt before trying again.", retry: nil)
        return false
    }

    /// Whether "Card" sends the amount to the counter Terminal on this screen.
    var usesTerminal: Bool { canWrite && terminal != nil && terminalEnabled }

    func terminalAttempt(for bookingId: String) -> StaffTerminalAttempt? {
        terminalAttempts[bookingId]
    }

    /// Ask the server once whether the Terminal is switched on and paired, and what is on it.
    func checkTerminal() async {
        guard let terminal, canWrite else {
            terminalEnabled = false
            return
        }
        if permitsTerminalStarts { terminalEnabled = await terminal.isEnabled() }
        await refreshTerminal()
    }

    /// Send `amount` to the Terminal for this ready dog, then wait for the card.
    /// The server settles the booking; this only shows the wait and the result.
    func sendToTerminal(_ row: StaffDayRow, amount: Double) async {
        guard let terminal, usesTerminal else { return }
        let bookingId = row.booking.id
        guard !busyBookingIDs.contains(bookingId), terminalAttempts[bookingId]?.preventsPayment != true else { return }
        guard !row.booking.needsDepositReview, row.amountDue > 0, StaffCheckout.isTakeable(amount) else { return }

        busyBookingIDs.insert(bookingId)
        guard await checkoutAllowed(bookingId, takingPayment: true) else {
            busyBookingIDs.remove(bookingId)
            return
        }
        terminalAttempts[bookingId] = StaffTerminalAttempt(
            checkoutId: nil, bookingId: bookingId, amount: amount, phase: .waiting, taken: nil
        )
        let sending = Task {
            var reply = await terminal.start(bookingId: bookingId, amountPence: StaffTerminal.pence(amount))
            if reply == .unknown {
                // Give a request whose answer was lost time to land before asking.
                await sleep(StaffTerminal.pollInterval)
                reply = await lookUpTerminal(bookingId, with: terminal)
            } else if reply == .inProgress {
                reply = await lookUpTerminal(bookingId, with: terminal)
            }
            busyBookingIDs.remove(bookingId)
            await absorb(reply, bookingId: bookingId)
        }
        startingTerminal[bookingId] = sending
        await sending.value
        startingTerminal[bookingId] = nil
        await pollTerminal(bookingId)
    }

    /// Ask the server which payment, if any, it holds for this booking.
    private func lookUpTerminal(_ bookingId: String, with terminal: StaffTerminalClient) async -> StaffTerminalReply {
        switch await terminal.find(bookingId: bookingId) {
        case .found(let reply): reply
        // An empty lookup after a lost start may race a late server write.
        case .neverSent: .unknown
        case .unknown: .unknown
        }
    }

    /// Take the amount off the Terminal. Square may answer that the card already went through.
    /// Only says "nothing was taken" when the server says so.
    func cancelTerminal(bookingId: String) async {
        guard let terminal, let pressed = terminalAttempts[bookingId], pressed.isOpen else { return }
        if case .timedOut = pressed.phase { return }
        terminalAttempts[bookingId]?.phase = .cancelling
        // Until a start has its answer, "the server has no payment" proves nothing.
        await startingTerminal[bookingId]?.value
        if let attempt = terminalAttempts[bookingId], attempt.checkoutId == nil {
            let reply = await lookUpTerminal(bookingId, with: terminal)
            await absorb(reply, bookingId: bookingId, fold: reply == .unknown ? StaffTerminal.applyCancel : StaffTerminal.apply(_:to:))
        }
        guard let attempt = terminalAttempts[bookingId], attempt.isOpen, let checkoutId = attempt.checkoutId else { return }
        await absorb(await terminal.cancel(checkoutId: checkoutId), bookingId: bookingId, fold: StaffTerminal.applyCancel)
        await pollTerminal(bookingId)
    }

    /// Ask again after an answer we could not read.
    func checkTerminalAgain(bookingId: String) async {
        guard let terminal, let attempt = terminalAttempts[bookingId] else { return }
        if let checkoutId = attempt.checkoutId {
            await absorb(StaffTerminal.followUp(await terminal.status(checkoutId: checkoutId)), bookingId: bookingId)
        } else {
            await absorb(await lookUpTerminal(bookingId, with: terminal), bookingId: bookingId)
        }
        await pollTerminal(bookingId)
    }

    /// Staff looked at the Terminal and the card was not charged, so the pay
    /// buttons return on every screen. Until it is saved the wait stays.
    func confirmTerminalChecked(bookingId: String) async {
        guard let terminal, let checkoutId = terminalAttempts[bookingId]?.checkoutId,
              confirmingTerminal.insert(bookingId).inserted else { return }
        defer { confirmingTerminal.remove(bookingId) }
        switch await terminal.confirmChecked(checkoutId: checkoutId) {
        case .cleared:
            terminalAttempts[bookingId]?.phase = .notTaken(StaffTerminal.checkedText)
        case .answered(let reply):
            await absorb(reply, bookingId: bookingId)
        case .failed:
            showError("That wasn't saved. Try again.", retry: nil)
        }
    }

    /// Look for payments another screen sent, or this phone before it restarted,
    /// so their dogs show the wait here too instead of the pay buttons.
    /// Works with the Terminal switched off: after a refused payment staff must
    /// be able to see and clear what holds the booking.
    func refreshTerminal() async {
        guard let terminal, canWrite else { return }
        for payment in await terminal.openPayments() {
            let bookingId = payment.bookingId
            guard case let .attempt(checkoutId, _, _, amountPence, _, _, _, _) = payment.reply else { continue }
            let known = terminalAttempts[bookingId]
            // Already being followed here, or this answer is older than what we know.
            if known?.phase == .waiting || known?.phase == .cancelling { continue }
            if let known, known.phase != .unknown, known.checkoutId == checkoutId { continue }
            if known?.phase != .unknown {
                terminalAttempts[bookingId] = StaffTerminalAttempt(
                    checkoutId: checkoutId, bookingId: bookingId,
                    amount: Double(amountPence ?? 0) / 100, phase: .waiting, taken: nil
                )
            }
            await absorb(payment.reply, bookingId: bookingId)
            Task { [weak self] in await self?.pollTerminal(bookingId) }
        }
    }

    /// Dismissing an error must never clear an uncertain payment.
    func dismissTerminal(bookingId: String) {
        guard let attempt = terminalAttempts[bookingId],
              !attempt.preventsPayment || attempt.phase == .paid else { return }
        terminalAttempts[bookingId] = nil
    }

    private func pollTerminal(_ bookingId: String) async {
        guard let terminal, pollingTerminal.insert(bookingId).inserted else { return }
        defer { pollingTerminal.remove(bookingId) }
        var polls = 0
        while polls < StaffTerminal.maxPolls, !Task.isCancelled,
              let attempt = terminalAttempts[bookingId],
              attempt.phase == .waiting || attempt.phase == .cancelling,
              let checkoutId = attempt.checkoutId {
            polls += 1
            await sleep(StaffTerminal.pollInterval)
            guard !Task.isCancelled else { return }
            await absorb(StaffTerminal.followUp(await terminal.status(checkoutId: checkoutId)), bookingId: bookingId)
        }
        if polls >= StaffTerminal.maxPolls, terminalAttempts[bookingId]?.isOpen == true {
            terminalAttempts[bookingId]?.phase = .unknown
        }
    }

    private func absorb(
        _ reply: StaffTerminalReply,
        bookingId: String,
        fold: ((StaffTerminalReply, StaffTerminalAttempt) -> StaffTerminalAttempt)? = nil
    ) async {
        guard let current = terminalAttempts[bookingId] else { return }
        let next = fold?(reply, current) ?? StaffTerminal.apply(reply, to: current, now: clock())
        terminalAttempts[bookingId] = next
        guard current.phase != next.phase else { return }
        switch next.phase {
        case .paid:
            banner = StaffBanner(message: next.headline, tone: .success)
            lastFeedback = StaffFeedbackEvent(kind: .success, announcement: next.headline)
            await refreshQuietly()
        case .paidTwice, .amountMismatch:
            showError(next.headline, retry: nil)
            await readTerminalHistory(bookingId, checkAttempt: false)
            await refreshQuietly()
        case .timedOut:
            lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: next.headline)
        case .notTaken:
            lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: next.headline)
        case .unknown:
            lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: next.headline)
        case .waiting, .cancelling:
            break
        }
    }

    /// Revert a reversible move using the minimal undo patch computed at save time.
    @discardableResult
    func performUndo(_ undo: StaffUndoAction) async -> Bool {
        guard let client, client.supportsWrites else { return false }
        guard !busyBookingIDs.contains(undo.bookingId) else { return false }

        busyBookingIDs.insert(undo.bookingId)
        defer { busyBookingIDs.remove(undo.bookingId) }

        if undo.request.patch.payment.isChanged,
           !(await checkoutAllowed(undo.bookingId, takingPayment: true)) { return false }

        do {
            let outcome = try await client.updateBooking(undo.request)
            switch outcome {
            case .updated(let persisted):
                let paymentChanged = undo.request.patch.payment.isChanged
                applyPersistedRow(persisted, invalidateReceipts: paymentChanged)
                banner = StaffBanner(message: undo.successMessage, tone: .success)
                lastFeedback = StaffFeedbackEvent(kind: .success, announcement: undo.successMessage)
                if paymentChanged { await reloadReceipts() }
                return true
            case .notMatched:
                let message = undo.notMatchedMessage ?? undo.failureMessage
                banner = StaffBanner(message: message, tone: .info)
                lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: message)
                await refreshQuietly()
                return false
            }
        } catch {
            let friendly = StaffDayActions.friendlyError(raw: error.localizedDescription, fallback: undo.failureMessage)
            showError(friendly, retry: nil)
            return false
        }
    }

    /// Observe live `bookings` changes until the enclosing task is cancelled.
    /// Leading-edge refreshes happen immediately; rapid bursts within 250ms
    /// coalesce into a single trailing refresh so batch writes do not flood the API.
    func listenForRealtimeUpdates(coalesceWindow: Duration = .milliseconds(250)) async {
        guard let client else { return }
        var lastRefreshAt: ContinuousClock.Instant?
        var trailingTask: Task<Void, Never>?
        defer { trailingTask?.cancel() }

        for await _ in client.observeBookings() {
            if Task.isCancelled { break }
            let now = ContinuousClock.now
            if let prev = lastRefreshAt, now - prev < coalesceWindow {
                if trailingTask == nil {
                    trailingTask = Task { [weak self] in
                        try? await Task.sleep(for: coalesceWindow)
                        guard !Task.isCancelled else { return }
                        await self?.refreshQuietly()
                    }
                }
                continue
            }
            trailingTask?.cancel()
            trailingTask = nil
            await refreshQuietly()
            lastRefreshAt = ContinuousClock.now
        }
    }

    // MARK: - Navigation

    func show(_ newDate: String) async {
        guard newDate != date else {
            await load()
            return
        }
        date = newDate
        collectionPrompt = nil
        banner = nil
        await load()
    }

    private func showError(_ message: String, retry: StaffRetryAction?) {
        banner = StaffBanner(message: message, tone: .error, retry: retry)
        lastFeedback = StaffFeedbackEvent(kind: .error, announcement: message)
    }

    /// The appointment patch cannot tell us the new daily total. Keep the
    /// saved appointment and show receipts as unavailable if the RPC fails.
    private func reloadReceipts() async {
        let wanted = date
        let mine = generation
        guard lastRead?.date == wanted else { return }
        let receipts = await client?.loadReceipts(wanted)
        guard generation == mine, date == wanted, lastRead?.date == wanted else { return }
        lastRead?.read.receipts = receipts
        tick()
    }

    private func applyPersistedRow(_ persisted: StaffBookingRow, invalidateReceipts: Bool = false) {
        onPersisted?(persisted)
        guard var current = lastRead else { return }
        if invalidateReceipts && current.date == date {
            // Discard any slower pre-payment load, but never cancel navigation to another day.
            generation += 1
            current.read.receipts = nil
        }
        var updated = persisted
        if let index = current.read.bookings.firstIndex(where: { $0.id == persisted.id }) {
            // Preserve the embedded notification log when a minimal update response omits it.
            if updated.notification_log == nil {
                updated.notification_log = current.read.bookings[index].notification_log
            }
            current.read.bookings[index] = updated
        } else if persisted.booking_date == current.date {
            current.read.bookings.append(updated)
        }
        lastRead = current
        if current.date == date {
            state = .loaded(StaffDaySelector.snapshot(read: current.read, date: current.date, now: clock()))
        }
    }

    private func checkCollectionReadiness(for booking: StaffBooking, releasedHold: Bool) async {
        guard let client, date == booking.date else { return }
        let moveBanner = banner
        let read: StaffDayRead
        do {
            read = try await client.loadDay(booking.date)
        } catch {
            guard date == booking.date, banner?.id == moveBanner?.id else { return }
            let message = "Booking updated. We couldn't check whether the dogs are ready for collection."
            banner = StaffBanner(message: message, tone: .info, undo: moveBanner?.undo)
            lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: message)
            return
        }
        guard date == booking.date else { return }

        let bookings = StaffDaySelector.bookings(from: read).filter { $0.date == booking.date }
        let readyBooking: StaffBooking?
        if releasedHold {
            guard let ownerId = booking.ownerId, !ownerId.isEmpty else { return }
            readyBooking = bookings.first {
                $0.id != booking.id && $0.ownerId == ownerId && $0.status == StaffDayStack.ready
            }
        } else {
            readyBooking = bookings.first { $0.id == booking.id && $0.status == StaffDayStack.ready }
        }
        guard let readyBooking else { return }
        let readiness = StaffCollectionNotice.readiness(
            bookings: bookings,
            ownerId: readyBooking.ownerId,
            currentBookingId: readyBooking.id
        )
        let names = readiness.readyDogNames.isEmpty ? [StaffDaySelector.dogName(readyBooking)] : readiness.readyDogNames
        if !readiness.waitingDogNames.isEmpty {
            guard !releasedHold, banner?.id == moveBanner?.id else { return }
            let message = StaffCollectionNotice.heldMessage(readyDogNames: names, waitingDogNames: readiness.waitingDogNames)
            banner = StaffBanner(message: message, tone: .info, undo: moveBanner?.undo)
            lastFeedback = StaffFeedbackEvent(kind: .warning, announcement: message)
            return
        }
        collectionPrompt = StaffCollectionPrompt(
            bookingId: readyBooking.id,
            date: readyBooking.date,
            ownerId: readyBooking.ownerId,
            readyDogNames: names
        )
    }
}
