import Foundation
import Observation

// The server-side switch for booking in the app (`customer_app_booking_enabled`, migration
// 20261214090000). The owner turns it on for named customers, then everyone, and off again in
// minutes, without a new build. It decides only what the app shows: with it off, the confirm step
// shows the website link. The booking write and its database gates are unchanged.

/// Asks the salon whether this signed-in customer may book in the app.
protocol AppBookingSwitchClient: Sendable {
    /// True or false from the server. Nil when the question could not be asked or answered.
    func appBookingEnabled() async -> Bool?
    var sessionFingerprint: String? { get }
}

extension AppBookingSwitchClient {
    var sessionFingerprint: String? { nil }
}

/// The switch as the customer screens read it. Starts off, and stays off until the server says on.
@MainActor
@Observable
final class AppBookingSwitch {
    /// Whether the confirm step is on for this customer.
    private(set) var isOn = false

    private(set) var internalTools = false
    private let tester: String?
    @ObservationIgnored private var generation = 0
    @ObservationIgnored private let client: AppBookingSwitchClient?

    init(client: AppBookingSwitchClient?, tester: String? = nil) {
        self.tester = tester
        self.client = client
    }

    /// Ask again, on sign-in and whenever the app comes back to the front. A failed read keeps the
    /// last answer: booking needs the network anyway, and a passing blip should not hide the button
    /// mid-booking. The first answer is always off until the server has said otherwise.
    func refresh() async {
        guard let client else { return }
        generation += 1
        let request = generation
        let session = client.sessionFingerprint
        let result = await client.appBookingEnabled()
        guard request == generation else { return }
        guard session == client.sessionFingerprint else {
            internalTools = false
            isOn = false
            return
        }
        // Ordinary booking keeps its last result on failure. Beta tools require a fresh yes.
        internalTools = result == true && tester?.utf8.count == 64 && tester == session
        guard let answer = result else { return }
        isOn = answer
    }
}
