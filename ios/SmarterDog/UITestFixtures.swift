#if DEBUG
import SwiftUI

// Stand-ins for the UI tests in `ios/SmarterDogUITests`. This whole file is left out of Release
// builds. Both launch arguments start `-sample`, so `OfflineSample` is active and `SalonClient`
// never creates a Supabase client. Every name, number and message here is made up.

enum UITestMode {
    static var isSignIn: Bool {
        OfflineSample.isActive && CommandLine.arguments.contains("-sampleSignIn")
    }

    /// Offline builds have no security check, which would leave sign-in switched off.
    /// Only the made-up session client below ever receives this.
    static let captchaToken = "ui-test-only-captcha-token"
}

/// Accepts one made-up customer: 07700 900123 (an Ofcom drama number) and one password.
actor UITestSessionClient: SalonSessionClient {
    static let password = "test-only-password"
    private static let phone = PhoneNumber.normaliseUKMobile("07700900123")

    nonisolated let events: AsyncStream<SalonAuthEvent>
    private let continuation: AsyncStream<SalonAuthEvent>.Continuation

    init() {
        (events, continuation) = AsyncStream.makeStream(of: SalonAuthEvent.self)
        continuation.yield(.session(nil))
    }

    func phoneOnFile(_ e164: String) async throws -> PhoneOnFile {
        PhoneOnFile(onFile: e164 == Self.phone, hasPassword: true)
    }

    func signIn(phone: String, password: String, captchaToken: String) async throws {
        guard phone == Self.phone, password == Self.password, captchaToken == UITestMode.captchaToken else {
            throw SalonClientError.invalidCredentials
        }
        continuation.yield(.session(SalonAccount(id: "ui-test-customer", email: nil, phone: phone)))
    }

    func signIn(email: String, password: String, captchaToken: String) async throws {
        throw SalonClientError.invalidCredentials
    }

    func sendCode(phone: String, captchaToken: String) async throws {
        throw SalonClientError.smsFailed
    }

    func verifyCode(phone: String, code: String) async throws -> Bool { false }

    func signOut() async { continuation.yield(.signedOut) }

    func staffProfile(userId: String) async throws -> StaffProfile? { nil }

    func linkHuman() async throws -> LinkedPerson? {
        LinkedPerson(id: "ui-test-human", name: "Sample", surname: "Person")
    }

    func signupState(humanId: String) async throws -> SignupState? {
        SignupState(approvedAt: "2026-01-01T00:00:00Z", submittedAt: nil, claimsExisting: false)
    }
}

/// An in-memory message thread. A message containing "fail" is refused, to reach the error state.
actor UITestMessengerClient: SalonMessengerClient {
    private var thread = [
        AppThreadMessage(
            id: "ui-test-1", sender: "staff", body: "Sample reply from the salon",
            createdAt: Date(timeIntervalSince1970: 1_800_000_000)
        )
    ]

    func loadThread() async throws -> [AppThreadMessage] { thread }

    func send(_ body: String) async throws {
        if body.localizedCaseInsensitiveContains("fail") { throw URLError(.notConnectedToInternet) }
        thread.append(AppThreadMessage(
            id: "ui-test-\(thread.count + 1)", sender: "customer", body: body,
            createdAt: Date(timeIntervalSince1970: 1_800_000_060)
        ))
    }

    nonisolated func changes() -> AsyncStream<Void> {
        AsyncStream { $0.finish() }
    }
}

/// The real sign-in routing over the made-up session client.
struct UITestSignInView: View {
    @State private var auth = AuthService(client: UITestSessionClient())

    var body: some View { RootView(auth: auth) }
}

struct UITestMessagesView: View {
    @State private var client = UITestMessengerClient()

    var body: some View { MessagesView(client: client) }
}
#endif
