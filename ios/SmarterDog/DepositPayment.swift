import Foundation
import Observation

// Paying the £10 deposit in the app, with no screens and no network. The server decides everything
// that matters (amount, who may pay, what a cancellation does with the money). This file only
// turns what the server said into words and decides when a tap may send another request.
// Contract: docs/ios-deposits.md, function `square-deposit-charge`.
//
// Rules this file keeps:
//  - One tap is one request, and a second tap while one is in flight does nothing.
//  - The amount is never sent. The app cannot choose it.
//  - A reply that never arrived is "unknown", not "failed". Retrying then re-sends the SAME card
//    token, because the server recognises the earlier attempt and replays it instead of charging
//    again. A declined card is different: nothing was taken, so the next try asks for a new token.
//  - A card number is never held here. Only the single-use token Square gives back.

/// What the server said about one deposit attempt.
enum DepositOutcome: Equatable, Sendable {
    /// Square confirmed the £10.
    case paid
    /// Square has the payment but has not confirmed it yet. The booking page will update.
    case processing
    /// The card was declined. Nothing was taken.
    case declined
    /// The deposit for this booking is already paid.
    case alreadyPaid
    /// Staff waived it, or this booking needs none.
    case notNeeded
    /// The booking cannot take a deposit now (cancelled, past, or not this customer's).
    case notPayable
    /// Card deposits are switched off on the server.
    case unavailable
    /// The sign-in has run out.
    case signedOut
    /// The request was refused as malformed, so the card token was not usable.
    case badToken
    /// The reply never arrived or could not be read. The payment may or may not have happened.
    case unknown

    /// Whether nothing more needs doing.
    var isSettled: Bool {
        switch self {
        case .paid, .processing, .alreadyPaid, .notNeeded: return true
        default: return false
        }
    }

    /// Whether the same card token must be kept for the next tap.
    var keepsToken: Bool { self == .unknown }

    /// The line to show, in the salon's voice. Nil when nothing needs saying.
    var message: String {
        switch self {
        case .paid:
            return "Your £10 deposit is paid. Thank you."
        case .processing:
            return "Your payment is on its way. We'll show it as paid as soon as it is confirmed. You don't need to pay again."
        case .declined:
            return "That card was declined, so nothing was taken. You can try a different card."
        case .alreadyPaid:
            return "This deposit is already paid."
        case .notNeeded:
            return "No deposit is needed for this booking."
        case .notPayable:
            return "This booking can't take a deposit now. The salon will be in touch if anything is due."
        case .unavailable:
            return "Paying by card in the app isn't available yet. The salon will be in touch about paying."
        case .signedOut:
            return "Please sign in again, then try once more."
        case .badToken:
            return "That card couldn't be used. Please try again."
        case .unknown:
            return "We couldn't confirm whether the payment went through. Check again in a moment before paying a second time."
        }
    }
}

/// The server's JSON answer from `square-deposit-charge`.
struct DepositChargeReply: Decodable, Equatable, Sendable {
    var ok: Bool?
    var status: String?
    var depositPaymentId: String?
    var reason: String?
}

/// Turns an HTTP status and body into an outcome. Tested in Linux CI against recorded shapes of
/// the function's answers (see `handler.ts`).
enum DepositWire {
    static func outcome(status: Int, body: Data) -> DepositOutcome {
        let reply = try? JSONDecoder().decode(DepositChargeReply.self, from: body)
        switch status {
        case 200...299:
            guard let reply, reply.ok == true else { return .unknown }
            switch reply.status {
            case "completed": return .paid
            case "pending": return .processing
            default: return .unknown
            }
        case 400:
            return .badToken
        case 401:
            return .signedOut
        case 402:
            return .declined
        case 403:
            return .unavailable
        case 404:
            return .notPayable
        case 409:
            // Either a refusal with a reason, or an attempt that is already under way.
            switch reply?.reason {
            case "deposit_already_paid": return .alreadyPaid
            case "deposit_waived", "deposit_not_required": return .notNeeded
            case "booking_not_payable", "booking_not_found": return .notPayable
            default: break
            }
            switch reply?.status {
            case "completed": return .paid
            case "pending": return .processing
            default: return .notPayable
            }
        case 500...599:
            // The server may have reached Square before failing, so this is not a clean "no".
            return .unknown
        default:
            return .unknown
        }
    }
}

/// What the app asks the salon for. The app sends through Supabase; tests use a stand-in.
protocol DepositChargeClient: Sendable {
    /// Send `square-deposit-charge`. Never throws: a reply that cannot be read is `.unknown`.
    func charge(bookingId: String, sourceId: String) async -> DepositOutcome
}

/// What a card form gave back.
enum CardTokenResult: Equatable, Sendable {
    /// A single-use token for the card or Apple Pay payment. Never a card number.
    case token(String)
    /// The customer closed the card form.
    case cancelled
    /// The card form could not be shown or the card could not be read.
    case failed
}

/// Something that collects a card and returns a single-use token. The Square In-App Payments
/// card form is one; the Debug sandbox provider is another; tests use a stand-in.
@MainActor
protocol CardTokenProvider {
    func collectToken() async -> CardTokenResult
}

/// Whether the app offers the deposit screen at all.
///
/// Today only a Debug build started with `-sandboxDeposits` does. A customer build never shows
/// it, so shipping this changes nothing for customers until a real card form exists and the
/// owner switches it on (docs/ios-deposits.md).
enum DepositPaymentFeature {
    static let sandboxArgument = "-sandboxDeposits"

    static func isOffered(isDebugBuild: Bool, arguments: [String]) -> Bool {
        isDebugBuild && arguments.contains(sandboxArgument)
    }

    /// The amount the screen names, in pence. Display only: the server charges its own £10.
    static let displayPence = 1000
}

@MainActor
@Observable
final class DepositPaymentModel {
    enum State: Equatable {
        case ready
        case collecting
        case charging
        case done(DepositOutcome)
        /// The customer closed the card form. Nothing was sent.
        case cancelled
        /// The card form failed. Nothing was sent.
        case formFailed
    }

    let bookingId: String
    private(set) var state: State = .ready
    /// Held only while a reply is unknown, so a retry sends the same token.
    private var heldToken: String?

    private let client: DepositChargeClient?
    private let provider: CardTokenProvider

    init(bookingId: String, client: DepositChargeClient?, provider: CardTokenProvider) {
        self.bookingId = bookingId
        self.client = client
        self.provider = provider
    }

    var isBusy: Bool { state == .collecting || state == .charging }

    /// Nothing more to do: paid, processing, already paid or not needed.
    var isSettled: Bool {
        if case .done(let outcome) = state { return outcome.isSettled }
        return false
    }

    /// Whether the pay button can be pressed.
    var canPay: Bool { client != nil && !isBusy && !isSettled }

    /// What the button says.
    var buttonTitle: String {
        if case .done(.unknown) = state { return "Check again" }
        return "Pay \(BookingService.formatPounds(DepositPaymentFeature.displayPence)) deposit"
    }

    /// The words under the button, or nil.
    var message: String? {
        switch state {
        case .ready, .collecting, .charging: return client == nil ? "The app isn't connected to the salon." : nil
        case .done(let outcome): return outcome.message
        case .cancelled: return nil
        case .formFailed: return "The card form couldn't open. Please try again."
        }
    }

    /// One tap. Does nothing while a request is under way or once the deposit is settled.
    func pay() async {
        guard canPay, let client else { return }
        let token: String
        if let held = heldToken {
            token = held
        } else {
            state = .collecting
            switch await provider.collectToken() {
            case .token(let value):
                token = value
            case .cancelled:
                state = .cancelled
                return
            case .failed:
                state = .formFailed
                return
            }
        }
        state = .charging
        let outcome = await client.charge(bookingId: bookingId, sourceId: token)
        heldToken = outcome.keepsToken ? token : nil
        state = .done(outcome)
    }
}
