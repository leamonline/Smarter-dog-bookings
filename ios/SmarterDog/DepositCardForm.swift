import SwiftUI

/// The card form for the deposit.
///
/// The real form is Square's In-App Payments card entry and Apple Pay sheet. It is not added
/// yet: it needs the SDK in the Xcode project, a Square application id and an Apple Pay
/// merchant id (docs/ios-deposits.md, "What is still to do"). Until then:
///  - a customer build has no provider, so the deposit screen is never offered;
///  - a Debug build started with `-sandboxDeposits` uses `SandboxCardTokenProvider`.
#if DEBUG
/// Square's sandbox accepts stand-in tokens, so no card is typed and none is charged. The
/// server must be pointed at the Square sandbox (`SQUARE_ENVIRONMENT=sandbox`); against live
/// Square these tokens are simply refused. Pass `-sandboxDeclined` as well to get a decline.
@MainActor
struct SandboxCardTokenProvider: CardTokenProvider {
    static let accepted = "cnon:card-nonce-ok"
    static let declined = "cnon:card-nonce-declined"

    func collectToken() async -> CardTokenResult {
        .token(CommandLine.arguments.contains("-sandboxDeclined") ? Self.declined : Self.accepted)
    }
}
#endif

/// The provider this build offers, or nil when none exists.
@MainActor
func makeDepositCardTokenProvider() -> CardTokenProvider? {
    #if DEBUG
    return SandboxCardTokenProvider()
    #else
    return nil
    #endif
}
