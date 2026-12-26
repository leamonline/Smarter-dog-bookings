import Foundation

// Staff card payment on the counter Square Terminal (Dec 2026, sandbox first).
//
// When the Terminal is switched on, "Card £47" sends £47 to the Terminal via
// the `square-terminal` Edge Function instead of writing the booking from the
// phone. The server settles the booking (Paid in Full, card, the figure Square
// took, Ready -> Completed) in ONE write once Square says the card went
// through, whichever of the phone's status read or Square's webhook arrives
// first. The phone only shows the wait and reads the result.
//
// Pure Foundation so Linux CI tests every state; the Supabase call lives in
// SupabaseStaffDayClient.swift.

/// One card payment sent to the Terminal, as the phone shows it.
struct StaffTerminalAttempt: Equatable, Sendable {
    enum Phase: Equatable, Sendable {
        /// On the Terminal, waiting for the card. Cancel is offered.
        case waiting
        /// Asked Square to take it off the Terminal; waiting for it to confirm.
        case cancelling
        /// Square took the money and the booking is paid.
        case paid
        /// Square took the money, but the booking had already been paid another way.
        case paidTwice
        /// Timed out, or no answer for ten minutes; may still complete. Staff check the Terminal and confirm.
        case timedOut(holdExpiresAt: String?, expired: Bool)
        /// Not taken (cancelled, declined or refused). The pay buttons return.
        case notTaken(String)
        /// We could not find out. Staff check the Terminal and try "Check again".
        case unknown
    }

    let checkoutId: String?
    let bookingId: String
    /// What was sent, in pounds.
    let amount: Double
    var phase: Phase
    /// What Square took, in pounds, once paid.
    var taken: Double?
    /// A bound existing checkout is known open; cancelling never clears the hold.
    var canCancel: Bool = false
    var recovery = TerminalRecovery()

    var isOpen: Bool {
        switch phase {
        case .waiting, .cancelling, .timedOut, .unknown: true
        case .paid, .paidTwice, .notTaken: false
        }
    }

    /// The one line under the dog's name while this attempt is on screen.
    var headline: String {
        if recovery.refundRequired && phase != .paidTwice {
            return "Paid twice. Refund one payment in Square." + (isOpen ? " Another payment is unresolved." : "")
        }
        return switch phase {
        case .waiting: "Waiting for card on the Terminal… \(StaffCheckout.money(amount))"
        case .cancelling: "Taking it off the Terminal…"
        case .paid: "Paid \(StaffCheckout.money(taken ?? amount)) by card on the Terminal"
        case .paidTwice:
            "The Terminal took \(StaffCheckout.money(taken ?? amount)), but this booking was already paid. Refund one of them in Square."
        case .timedOut(_, let expired):
            expired
                ? "We still don't know if the card went through. Check the Terminal."
                : "The Terminal timed out — the payment may still go through."
        case .notTaken(let reason): reason
        case .unknown: "We can't tell whether the Terminal took the card. Check the Terminal, then check again."
        }
    }
}

/// What one call to `square-terminal` answered.
enum StaffTerminalReply: Equatable, Sendable {
    /// The attempt as the server now records it.
    case attempt(
        checkoutId: String,
        status: String,
        outcome: String?,
        amountPence: Int?,
        takenPence: Int?,
        cancelReason: String? = nil,
        expired: Bool = false,
        holdExpiresAt: String? = nil
    )
    /// Another screen (or this phone before it restarted) already sent this booking.
    case inProgress
    /// Refused before anything reached the Terminal (switched off, not ready, already paid…).
    case refused(String)
    /// Offline, timed out or the server failed: the Terminal may or may not have it.
    case unknown
}

/// What the server holds for one booking, when this phone does not know.
enum StaffTerminalLookup: Equatable, Sendable {
    case found(StaffTerminalReply)
    /// The server never opened a payment, so nothing can have been taken.
    case neverSent
    case unknown
}

/// What the server made of "Not paid on the Terminal".
enum StaffTerminalCheck: Equatable, Sendable {
    /// Saved: the pay buttons can come back on every screen.
    case cleared
    /// Square answered after all, so its answer is shown instead.
    case answered(StaffTerminalReply)
    /// Not saved, so the database still holds the booking.
    case failed
}

/// A payment still holding a booking, whichever screen sent it.
struct StaffOpenTerminalPayment: Equatable, Sendable {
    let bookingId: String
    let reply: StaffTerminalReply
    var canCancel: Bool = false
    var recovery = TerminalRecovery()
}

struct StaffTerminalRefund: Decodable, Equatable, Sendable, Identifiable {
    let checkoutId: String
    let bookingId: String
    let paymentId: String?
    let takenPence: Int
    let createdAt: String

    var id: String { checkoutId }
    var details: String {
        let date = StaffTerminal.parseISO8601(createdAt)?.formatted(date: .abbreviated, time: .shortened) ?? createdAt
        let reference = paymentId.map { "Square payment " + $0 } ?? "Checkout " + checkoutId
        return "\(StaffCheckout.money(Double(takenPence) / 100)) · \(date) · \(reference)"
    }
}

struct StaffTerminalSnapshot: Sendable {
    let holds: [StaffOpenTerminalPayment]
    let refunds: [StaffTerminalRefund]?
}

struct TerminalRecovery: Equatable, Sendable {
    var otherCheckoutIds: [String] = []
    var refundRequired = false
}

/// Temporary containment: only the exact new recovery contract can clear a payment.
enum StaffTerminalContainment: Equatable, Sendable {
    case clear
    case held(StaffTerminalReply, canCancel: Bool = false, recovery: TerminalRecovery = .init())
    case paid(StaffTerminalReply)
    case unknown
}

enum StaffPaymentCheck: Equatable, Sendable {
    case checking, clear, held, paid, unknown
}

/// What the staff Today screen asks the card Terminal. The app uses
/// `SupabaseTerminalClient`; tests use stand-ins.
protocol StaffTerminalClient: Sendable {
    /// Whether the Terminal is switched on and paired.
    func isEnabled() async -> Bool
    func start(bookingId: String, amountPence: Int) async -> StaffTerminalReply
    func status(checkoutId: String) async -> StaffTerminalReply
    func cancel(checkoutId: String) async -> StaffTerminalReply
    /// Staff looked at the Terminal and the card was not charged.
    func confirmChecked(checkoutId: String) async -> StaffTerminalCheck
    /// The latest payment the server holds for this booking.
    func find(bookingId: String) async -> StaffTerminalLookup
    /// Every payment still holding a booking.
    func openPayments() async -> [StaffOpenTerminalPayment]
    func containmentLookup(bookingId: String) async -> StaffTerminalContainment
    func containmentStatus(checkoutId: String, bookingId: String, cancel: Bool) async -> StaffTerminalContainment
    func containmentOpen() async -> StaffTerminalSnapshot?
    func confirmRefund(checkoutId: String) async -> Bool
}

extension StaffTerminalClient {
    func containmentLookup(bookingId: String) async -> StaffTerminalContainment { .unknown }
    func containmentStatus(checkoutId: String, bookingId: String, cancel: Bool) async -> StaffTerminalContainment { .unknown }
    func containmentOpen() async -> StaffTerminalSnapshot? { nil }
    func confirmRefund(checkoutId: String) async -> Bool { false }
}

enum StaffTerminal {
    /// How often the phone asks while the card is on the Terminal.
    static let pollInterval: Duration = .seconds(2)
    /// Square times a Terminal checkout out after five minutes; stop asking a little after.
    static let maxPolls = 160

    static let neverSentText = "It didn't reach the Terminal. Nothing was taken."
    static let checkedText = "Terminal checked. You can take the payment now."
    private static let alreadyWaiting = "this booking is already waiting on the Terminal"

    private struct Reply: Decodable {
        let ok: Bool?
        let checkoutId: String?
        let bookingId: String?
        let status: String?
        let outcome: String?
        let amountPence: Int?
        let takenPence: Int?
        let cancelReason: String?
        let expired: Bool?
        let holdExpiresAt: String?
        let reason: String?
        let holding: Bool?
        let paid: Bool?
        let finished: Bool?
        let canCancel: Bool?
        let providerStatus: String?
        let otherCheckoutIds: [String]?
        let refundRequired: Bool?
        var exactContainment: StaffTerminalContainment {
            guard ok == true, let checkoutId, UUID(uuidString: checkoutId) != nil,
                  let bookingId, UUID(uuidString: bookingId) != nil,
                  let amountPence, amountPence > 0,
                  let attempt else { return .unknown }
            if status == "UNRESOLVED", holding == true, paid == false, finished == false, expired == true {
                let others = (otherCheckoutIds ?? []).filter { $0 != checkoutId && UUID(uuidString: $0) != nil }
                return .held(attempt, canCancel: canCancel == true && ["PENDING", "IN_PROGRESS"].contains(providerStatus ?? ""),
                             recovery: TerminalRecovery(otherCheckoutIds: others, refundRequired: refundRequired == true))
            }
            if status == "COMPLETED", holding == false, paid == true, finished == true,
               let takenPence, takenPence > 0, let outcome,
               ["settled", "already_paid", "booking_gone"].contains(outcome) {
                return .paid(attempt)
            }
            return .unknown
        }

        var attempt: StaffTerminalReply? {
            guard let checkoutId, let status else { return nil }
            let trimmedReason = cancelReason?.trimmingCharacters(in: .whitespacesAndNewlines)
            let normalisedReason = trimmedReason.flatMap { $0.isEmpty ? nil : $0.uppercased() }
            return .attempt(
                checkoutId: checkoutId,
                status: status,
                outcome: outcome,
                amountPence: amountPence,
                takenPence: takenPence,
                cancelReason: normalisedReason,
                expired: expired ?? false,
                holdExpiresAt: holdExpiresAt
            )
        }
    }

    private struct LookupReply: Decodable {
        let ok: Bool?
        let attempt: Reply?
        /// `"attempt": null` means never sent; a missing key means an answer we do not know.
        let answered: Bool
        let bookingId: String?
        let containment: Bool?

        enum CodingKeys: String, CodingKey { case ok, attempt, bookingId, containment }

        init(from decoder: Decoder) throws {
            let values = try decoder.container(keyedBy: CodingKeys.self)
            ok = try values.decodeIfPresent(Bool.self, forKey: .ok)
            attempt = try values.decodeIfPresent(Reply.self, forKey: .attempt)
            answered = values.contains(.attempt)
            bookingId = try values.decodeIfPresent(String.self, forKey: .bookingId)
            containment = try values.decodeIfPresent(Bool.self, forKey: .containment)
        }
    }

    private struct OpenReply: Decodable {
        let ok: Bool?
        let attempts: [Reply]
        let refunds: [StaffTerminalRefund]?
    }
    private struct CheckReply: Decodable {
        let ok: Bool?
        let cleared: Bool?
    }

    /// Parse ISO-8601 timestamps emitted by Edge Functions (with or without fractional seconds).
    static func parseISO8601(_ value: String?) -> Date? {
        guard let value, !value.isEmpty else { return nil }
        let fractional = ISO8601DateFormatter()
        fractional.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let date = fractional.date(from: value) { return date }
        let plain = ISO8601DateFormatter()
        plain.formatOptions = [.withInternetDateTime]
        return plain.date(from: value)
    }

    /// Whether staff can now confirm they checked the Terminal (ten minutes after it was sent).
    static func canConfirmChecked(holdExpiresAt: String?, expired: Bool, now: Date = Date()) -> Bool {
        if expired { return true }
        guard let date = parseISO8601(holdExpiresAt) else { return true }
        return now >= date
    }

    private static func isPastHold(_ holdExpiresAt: String?, now: Date) -> Bool {
        guard let date = parseISO8601(holdExpiresAt) else { return false }
        return now >= date
    }

    /// Read one HTTP answer from `square-terminal`.
    static func reply(status: Int, body: Data) -> StaffTerminalReply {
        let decoded = try? JSONDecoder().decode(Reply.self, from: body)
        // 200, or 502 when Square refused: either way the server recorded it.
        if let attempt = decoded?.attempt { return attempt }
        if status == 409, decoded?.reason == alreadyWaiting { return .inProgress }
        switch status {
        case 400, 401, 403, 404, 409, 503:
            return .refused(refusalText(decoded?.reason, status: status))
        default:
            return .unknown
        }
    }

    /// Read the answer to `find`. A refusal to answer is unknown, never "never sent".
    static func lookup(status: Int, body: Data) -> StaffTerminalLookup {
        guard status == 200,
              let decoded = try? JSONDecoder().decode(LookupReply.self, from: body),
              decoded.ok == true, decoded.answered else { return .unknown }
        guard let row = decoded.attempt else { return .neverSent }
        return row.attempt.map(StaffTerminalLookup.found) ?? .unknown
    }

    static func containmentLookup(status: Int, body: Data, bookingId: String) -> StaffTerminalContainment {
        guard status == 200, let decoded = try? JSONDecoder().decode(LookupReply.self, from: body),
              decoded.ok == true, decoded.containment == true, decoded.bookingId == bookingId,
              decoded.answered else { return .unknown }
        guard let row = decoded.attempt else { return .clear }
        guard row.bookingId == bookingId else { return .unknown }
        return row.exactContainment
    }

    static func containmentStatus(status: Int, body: Data, bookingId: String, checkoutId: String) -> StaffTerminalContainment {
        guard status == 200, let row = try? JSONDecoder().decode(Reply.self, from: body),
              row.bookingId == bookingId, row.checkoutId == checkoutId else { return .unknown }
        return row.exactContainment
    }

    static func containmentOpen(status: Int, body: Data) -> StaffTerminalSnapshot? {
        guard status == 200, let decoded = try? JSONDecoder().decode(OpenReply.self, from: body),
              decoded.ok == true else { return nil }
        let holds = decoded.attempts.compactMap { row -> StaffOpenTerminalPayment? in
            guard let bookingId = row.bookingId, case .held(let reply, let canCancel, let recovery) = row.exactContainment else { return nil }
            return StaffOpenTerminalPayment(bookingId: bookingId, reply: reply, canCancel: canCancel, recovery: recovery)
        }
        return StaffTerminalSnapshot(holds: holds, refunds: decoded.refunds)
    }

    /// Read the answer to `checked`. Anything unclear is not saved, never cleared.
    static func check(status: Int, body: Data) -> StaffTerminalCheck {
        guard status == 200,
              let decoded = try? JSONDecoder().decode(CheckReply.self, from: body),
              decoded.ok == true else { return .failed }
        if decoded.cleared == true { return .cleared }
        let answer = reply(status: status, body: body)
        guard case .attempt = answer else { return .failed }
        return .answered(answer)
    }

    /// Read the answer to `open`: the payments still holding a booking.
    static func openPayments(status: Int, body: Data) -> [StaffOpenTerminalPayment] {
        guard status == 200, let decoded = try? JSONDecoder().decode(OpenReply.self, from: body) else { return [] }
        return decoded.attempts.compactMap { row in
            guard let bookingId = row.bookingId, let reply = row.attempt else { return nil }
            return StaffOpenTerminalPayment(bookingId: bookingId, reply: reply)
        }
    }

    /// A refusal to read or cancel a payment that was already sent says nothing
    /// about the card, so it is unknown. Only a refused `start` means not taken.
    static func followUp(_ reply: StaffTerminalReply) -> StaffTerminalReply {
        if case .refused = reply { return .unknown }
        return reply
    }

    /// Fold in the answer to `cancel`. Anything that does not say the payment is
    /// finished or being cancelled means it may still be live, so staff are told.
    static func applyCancel(_ reply: StaffTerminalReply, to attempt: StaffTerminalAttempt) -> StaffTerminalAttempt {
        var next = apply(followUp(reply), to: attempt)
        if next.phase == .cancelling {
            if case .attempt(_, "CANCEL_REQUESTED", _, _, _, _, _, _) = reply { return next }
            next.phase = .unknown
        }
        return next
    }

    static func refusalText(_ reason: String?, status: Int) -> String {
        switch reason {
        case "the card Terminal is switched off", "the card Terminal is not set up":
            return "The card Terminal isn't set up. Take the card another way."
        case "this booking is already paid":
            return "This booking is already paid."
        case "only a dog that is ready to go home can be checked out":
            return "Only a dog that's ready to go home can be checked out."
        case "that amount cannot be taken":
            return "That amount can't be taken."
        default:
            return status == 401 ? "Sign in again to take a card payment." : "The card Terminal couldn't take this payment."
        }
    }

    static func pence(_ pounds: Double) -> Int {
        Int((pounds * 100).rounded())
    }

    /// Fold a server reply into the attempt on screen.
    static func apply(_ reply: StaffTerminalReply, to attempt: StaffTerminalAttempt) -> StaffTerminalAttempt {
        apply(reply, to: attempt, now: Date())
    }

    /// Fold a server reply into the attempt on screen using an explicit clock.
    static func apply(_ reply: StaffTerminalReply, to attempt: StaffTerminalAttempt, now: Date) -> StaffTerminalAttempt {
        var next = attempt
        switch reply {
        case .refused(let message):
            next.phase = .notTaken(message)
        case .inProgress, .unknown:
            if case .cancelling = attempt.phase { break }
            if case .timedOut = attempt.phase { break }
            next.phase = .unknown
        case let .attempt(checkoutId, status, outcome, amountPence, takenPence, cancelReason, expired, holdExpiresAt):
            next = StaffTerminalAttempt(
                checkoutId: checkoutId,
                bookingId: attempt.bookingId,
                // Another screen may have sent a different figure: show the real one.
                amount: amountPence.map { Double($0) / 100 } ?? attempt.amount,
                phase: attempt.phase,
                taken: takenPence.map { Double($0) / 100 } ?? attempt.taken
            )
            switch status {
            case "COMPLETED":
                next.phase = outcome == "already_paid" ? .paidTwice : .paid
            case "CANCELED":
                if cancelReason?.trimmingCharacters(in: .whitespacesAndNewlines).uppercased() == "TIMED_OUT" {
                    next.phase = .timedOut(holdExpiresAt: holdExpiresAt, expired: false)
                } else {
                    next.phase = .notTaken("Cancelled. Nothing was taken.")
                }
            case "FAILED":
                if expired {
                    next.phase = .timedOut(holdExpiresAt: holdExpiresAt, expired: true)
                } else {
                    next.phase = .notTaken("The Terminal didn't take the card. Nothing was taken.")
                }
            case "CANCEL_REQUESTED":
                if expired || isPastHold(holdExpiresAt, now: now) {
                    next.phase = .timedOut(holdExpiresAt: holdExpiresAt, expired: true)
                } else {
                    next.phase = .cancelling
                }
            default:
                if expired || isPastHold(holdExpiresAt, now: now) {
                    next.phase = .timedOut(holdExpiresAt: holdExpiresAt, expired: true)
                } else if attempt.phase != .cancelling {
                    next.phase = .waiting
                }
            }
        }
        return next
    }
}
