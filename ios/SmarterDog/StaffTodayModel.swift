import Foundation
import Observation

/// What the staff Today screen asks the salon. The app uses Supabase
/// (`SupabaseStaffDayClient`); tests and Debug sample mode use stand-ins.
protocol StaffDayClient: Sendable {
    func loadDay(_ date: String) async throws -> StaffDayRead
    /// Whether status moves are enabled on this client.
    var supportsWrites: Bool { get }
    var requiresTerminalPaymentCheck: Bool { get }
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
    var supportsWrites: Bool { false }
    var requiresTerminalPaymentCheck: Bool { false }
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
    /// The counter card Terminal, when this screen may use it. Nil keeps "Card" a manual record.
    let terminal: StaffTerminalClient?
    /// True once the server says the Terminal is switched on and paired.
    private(set) var terminalEnabled = false
    /// One warning for each duplicate charge, independent of booking visibility.
    private(set) var terminalRefunds: [StaffTerminalRefund] = []
    private var terminalRefreshID = UUID()
    private(set) var terminalAttempts: [String: StaffTerminalAttempt] = [:]
    private(set) var paymentChecks: [String: StaffPaymentCheck] = [:]
    private var paymentCheckGeneration: [String: UUID] = [:]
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
        self.terminal = terminal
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
            let read = try await client.loadDay(wanted)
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

        let plan = StaffCheckout.checkoutPlan(for: booking, method: method, amountTaken: amountTaken)
        busyBookingIDs.insert(bookingId)
        defer { busyBookingIDs.remove(bookingId) }

        // A fresh exact check is mandatory on all live checkout entry points.
        let paymentCheck = await checkPayment(bookingId: bookingId)
        guard paymentCheck == .clear || (paymentCheck == .paid && method == nil && row.amountDue <= 0) else {
            showError("Payment status is unresolved. Check the Terminal before taking another payment.", retry: nil)
            return false
        }

        do {
            let outcome = try await client.updateBooking(plan.request)
            switch outcome {
            case .updated(let persisted):
                applyPersistedRow(persisted)
                let undo = StaffCheckout.undoAction(
                    before: booking,
                    persisted: persisted,
                    takingPayment: plan.takingPayment
                )
                banner = StaffBanner(message: plan.successMessage, tone: .success, undo: undo)
                lastFeedback = StaffFeedbackEvent(kind: .success, announcement: plan.successMessage)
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
            if plan.takingPayment { await refreshTerminal() }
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

    // MARK: - Temporary Terminal payment containment

    var requiresPaymentCheck: Bool { terminal != nil || client?.requiresTerminalPaymentCheck == true }
    var usesTerminal: Bool { false }

    func terminalAttempt(for bookingId: String) -> StaffTerminalAttempt? { terminalAttempts[bookingId] }

    func paymentCheck(for bookingId: String) -> StaffPaymentCheck {
        requiresPaymentCheck ? (paymentChecks[bookingId] ?? .checking) : .clear
    }

    func checkTerminal() async {
        terminalEnabled = false
        await refreshTerminal()
    }

    @discardableResult
    func checkPayment(bookingId: String) async -> StaffPaymentCheck {
        guard requiresPaymentCheck else { return .clear }
        let token = UUID()
        paymentCheckGeneration[bookingId] = token
        paymentChecks[bookingId] = .checking
        guard let terminal, canWrite else {
            paymentChecks[bookingId] = .unknown
            return .unknown
        }
        let found = await terminal.containmentLookup(bookingId: bookingId)
        guard !Task.isCancelled, paymentCheckGeneration[bookingId] == token else { return .unknown }
        let result: StaffPaymentCheck
        switch found {
        case .clear:
            // Disappearance of an already known attempt is not clearance.
            result = terminalAttempts[bookingId] == nil ? .clear : .unknown
        case .held(let reply, let canCancel, let recovery):
            await adoptContainment(reply, bookingId: bookingId, canCancel: canCancel, recovery: recovery)
            result = .held
        case .paid(let reply):
            await adoptContainment(reply, bookingId: bookingId)
            result = .paid
        case .unknown: result = .unknown
        }
        guard !Task.isCancelled, paymentCheckGeneration[bookingId] == token else { return .unknown }
        paymentChecks[bookingId] = result
        return result
    }

    private func adoptContainment(_ reply: StaffTerminalReply, bookingId: String, canCancel: Bool = false, recovery: TerminalRecovery? = nil) async {
        guard case let .attempt(checkoutId, status, outcome, amountPence, _, _, _, _) = reply else { return }
        if let known = terminalAttempts[bookingId], known.checkoutId == checkoutId,
           known.phase == .paidTwice || (known.phase == .paid && status != "COMPLETED") { return }
        let previous = terminalAttempts[bookingId]
        if previous?.phase == .paidTwice && status == "COMPLETED" && outcome != "already_paid" { return }
        var context = recovery ?? previous?.recovery ?? .init()
        context.refundRequired = context.refundRequired || previous?.recovery.refundRequired == true ||
            previous?.phase == .paidTwice || outcome == "already_paid"
        if previous?.checkoutId != checkoutId {
            terminalAttempts[bookingId] = StaffTerminalAttempt(checkoutId: checkoutId, bookingId: bookingId,
                amount: Double(amountPence ?? 0) / 100, phase: .waiting, taken: nil)
        }
        await absorb(reply, bookingId: bookingId, canCancel: canCancel, recovery: context)
    }

    func sendToTerminal(_ row: StaffDayRow, amount: Double) async {
        // New automatic starts are disabled during containment.
        await checkPayment(bookingId: row.id)
    }

    func cancelTerminal(bookingId: String) async {
        guard terminalAttempts[bookingId]?.canCancel == true else { return }
        await recheckTerminal(bookingId: bookingId, cancel: true)
    }
    func checkTerminalAgain(bookingId: String) async { await recheckTerminal(bookingId: bookingId, cancel: false) }

    private func recheckTerminal(bookingId: String, cancel: Bool) async {
        if let terminal, let attempt = terminalAttempts[bookingId], let id = attempt.checkoutId {
            let found = await terminal.containmentStatus(checkoutId: id, bookingId: bookingId, cancel: cancel)
            if terminalAttempts[bookingId]?.checkoutId == id {
                switch found {
                case .held(let reply, let canCancel, _): await adoptContainment(reply, bookingId: bookingId, canCancel: canCancel)
                case .paid(let reply): await adoptContainment(reply, bookingId: bookingId)
                default: break
                }
            }
            // Only the primary checkout may be cancelled. Reconcile historical
            // bound attempts by status and then reload the booking snapshot.
            for other in attempt.recovery.otherCheckoutIds {
                let result = await terminal.containmentStatus(checkoutId: other, bookingId: bookingId, cancel: false)
                if case .paid(.attempt(let checkoutId, _, "already_paid", _, _, _, _, _)) = result,
                   checkoutId == other, var current = terminalAttempts[bookingId], !current.recovery.refundRequired {
                    current.recovery.refundRequired = true
                    terminalAttempts[bookingId] = current
                    showError(current.headline, retry: nil)
                }
            }
        }
        await checkPayment(bookingId: bookingId)
    }

    func confirmTerminalChecked(bookingId: String) async { await checkTerminalAgain(bookingId: bookingId) }

    private func replaceRefunds(_ next: [StaffTerminalRefund]) {
        let outstanding = Set(next.map(\.bookingId))
        let remaining = Set(next.map(\.checkoutId))
        for prior in terminalRefunds where !remaining.contains(prior.checkoutId) {
            guard var current = terminalAttempts[prior.bookingId] else { continue }
            if current.phase == .paidTwice {
                guard current.checkoutId == prior.checkoutId else { continue }
                current.phase = .paid
            }
            current.recovery.refundRequired = outstanding.contains(prior.bookingId)
            terminalAttempts[prior.bookingId] = current
        }
        terminalRefunds = next
    }

    func confirmRefund(_ refund: StaffTerminalRefund) async {
        guard let terminal, canWrite, terminalRefunds.contains(refund) else { return }
        guard await terminal.confirmRefund(checkoutId: refund.checkoutId) else {
            showError("Could not record the refund confirmation. Check again.", retry: nil)
            return
        }
        terminalRefreshID = UUID()
        replaceRefunds(terminalRefunds.filter { $0.id != refund.id })
    }

    func refreshTerminal() async {
        guard let terminal, canWrite else { return }
        let token = UUID()
        terminalRefreshID = token
        guard let snapshot = await terminal.containmentOpen(), terminalRefreshID == token else { return }
        if let refunds = snapshot.refunds { replaceRefunds(refunds) }
        for item in snapshot.holds {
            let bookingId = item.bookingId
            guard case let .attempt(checkoutId, _, _, _, _, _, _, _) = item.reply else { continue }
            let known = terminalAttempts[bookingId]
            if known?.checkoutId == checkoutId && (known?.phase == .paid || known?.phase == .paidTwice) { continue }
            await adoptContainment(item.reply, bookingId: bookingId, canCancel: item.canCancel, recovery: item.recovery)
            paymentChecks[bookingId] = .held
        }
    }

    // Neither staff acknowledgement nor a local dismiss releases an uncertain payment.
    func dismissTerminal(bookingId: String) {}

    private func absorb(
        _ reply: StaffTerminalReply,
        bookingId: String,
        canCancel: Bool = false,
        recovery: TerminalRecovery,
        fold: ((StaffTerminalReply, StaffTerminalAttempt) -> StaffTerminalAttempt)? = nil
    ) async {
        guard let current = terminalAttempts[bookingId] else { return }
        var next = fold?(reply, current) ?? StaffTerminal.apply(reply, to: current, now: clock())
        next.recovery = recovery
        next.canCancel = next.isOpen && canCancel
        terminalAttempts[bookingId] = next
        if recovery.refundRequired && next.phase != .paidTwice {
            if !current.recovery.refundRequired { showError(next.headline, retry: nil) }
            return
        }
        guard current.phase != next.phase else { return }
        switch next.phase {
        case .paid:
            banner = StaffBanner(message: next.headline, tone: .success)
            lastFeedback = StaffFeedbackEvent(kind: .success, announcement: next.headline)
            await refreshQuietly()
        case .paidTwice:
            showError(next.headline, retry: nil)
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

        do {
            let outcome = try await client.updateBooking(undo.request)
            switch outcome {
            case .updated(let persisted):
                applyPersistedRow(persisted)
                banner = StaffBanner(message: undo.successMessage, tone: .success)
                lastFeedback = StaffFeedbackEvent(kind: .success, announcement: undo.successMessage)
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

    private func applyPersistedRow(_ persisted: StaffBookingRow) {
        onPersisted?(persisted)
        guard var current = lastRead else { return }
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
