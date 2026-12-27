import Foundation
import Observation

enum SalonLinks {
    static let book = URL(string: "https://smarterdog.co.uk/book")!
    static let whatsApp = URL(string: "https://wa.me/447873329440")!
    static let privacy = URL(string: "https://smarterdog.co.uk/privacy")!
}

/// Account deletion has to start inside the app (App Review guideline 5.1.1(v)). The salon finishes
/// it by hand, so the app sends the request down the customer's own message thread.
enum AccountDeletion {
    static let requestMessage =
        "Please delete my account and the personal details you hold about me. "
        + "I sent this with Delete my account in the app."
}

@MainActor @Observable
final class AccountDeletionModel {
    enum State: Equatable { case idle, sending, sent, failed }

    private(set) var state = State.idle

    /// A second tap while sending, or after it has gone, does nothing.
    var canRequest: Bool { state == .idle || state == .failed }

    /// `send` is nil when the app has no server to talk to, which counts as a failure.
    func request(using send: (@Sendable (String) async throws -> Void)?) async {
        guard canRequest else { return }
        guard let send else {
            state = .failed
            return
        }
        state = .sending
        do {
            try await send(AccountDeletion.requestMessage)
            state = .sent
        } catch {
            state = .failed
        }
    }
}

struct SignInFailure: Error {
    let message: String
}

enum PhoneNext: Equatable {
    case password(display: String)
    case textCode(display: String)
    case unknown(display: String)
}

struct AccountCard: Equatable {
    var name: String
    var roleLabel: String
}

enum ApprovalHold: Equatable {
    /// Submitted Join the Pack and waiting for the salon.
    case waiting
    /// The name matched someone already on the books.
    case claimsExisting
    /// Phone is verified but the Join the Pack questions are still on the website.
    case finishOnTheWebsite
}

struct PendingAccount: Equatable {
    var name: String
    var showsName: Bool
    var hold: ApprovalHold
}

enum SessionPhase: Equatable {
    case restoring
    case needsConfiguration
    case signedOut
    case resolving
    case customer(AccountCard)
    case staff(AccountCard)
    case pending(PendingAccount)
    case staffDenied(email: String)
    case accountMissing
    case accountError(String)
}

enum PersonName {
    static func joined(name: String?, surname: String?, fallback: String) -> String {
        let parts = [name, surname]
            .compactMap { $0?.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }
        return parts.isEmpty ? fallback : parts.joined(separator: " ")
    }

    static func hasRealName(name: String?, surname: String?) -> Bool {
        let joined = joined(name: name, surname: surname, fallback: "")
        return !joined.isEmpty
    }
}
