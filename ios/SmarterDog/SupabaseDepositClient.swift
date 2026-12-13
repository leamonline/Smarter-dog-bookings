import Foundation
import Supabase

/// Sends the £10 deposit to `square-deposit-charge` through the shared `SupabaseClient`, so the
/// customer's own sign-in goes with it. The body is only the booking and the single-use card
/// token. The amount is not sent: the server charges its own £10.
final class SupabaseDepositClient: DepositChargeClient, Sendable {
    private let supabase: SupabaseClient

    static let shared: SupabaseDepositClient? = SalonClient.shared.map(SupabaseDepositClient.init)

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    private struct Body: Encodable {
        let bookingId: String
        let sourceId: String
    }

    func charge(bookingId: String, sourceId: String) async -> DepositOutcome {
        do {
            let data: Data = try await supabase.functions.invoke(
                "square-deposit-charge",
                options: FunctionInvokeOptions(body: Body(bookingId: bookingId, sourceId: sourceId))
            )
            return DepositWire.outcome(status: 200, body: data)
        } catch FunctionsError.httpError(let status, let data) {
            return DepositWire.outcome(status: status, body: data)
        } catch {
            // Offline, timed out or cut off. The request may or may not have arrived.
            return .unknown
        }
    }
}
