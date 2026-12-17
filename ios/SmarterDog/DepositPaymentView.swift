import SwiftUI

/// "Pay your £10 deposit." One booking, one button. All decisions live in `DepositPaymentModel`.
struct DepositPaymentView: View {
    @State private var model: DepositPaymentModel
    let onClose: () -> Void

    init(bookingId: String, provider: CardTokenProvider, onClose: @escaping () -> Void) {
        _model = State(initialValue: DepositPaymentModel(
            bookingId: bookingId, client: SupabaseDepositClient.shared, provider: provider))
        self.onClose = onClose
    }

    var body: some View {
        ReadingScroll {
            VStack(spacing: V2Space.section) {
                HStack {
                    Spacer()
                    V2IconButton(systemName: "xmark", label: "Close", action: onClose)
                }
                VStack(spacing: 8) {
                    Text(BookingService.formatPounds(DepositPaymentFeature.displayPence))
                        .font(V2Font.stepTitle)
                        .foregroundStyle(V2Color.ink)
                    Text("Deposit to hold your appointment")
                        .font(V2Font.body)
                        .foregroundStyle(V2Color.ink)
                    Text("Paid by card or Apple Pay through Square. It comes off your bill. If you cancel before the day of your appointment it is refunded.")
                        .font(V2Font.body)
                        .foregroundStyle(V2Color.ink.opacity(0.75))
                        .multilineTextAlignment(.center)
                }
                .v2Card()
                if let message = model.message {
                    Text(message)
                        .font(V2Font.body)
                        .foregroundStyle(V2Color.ink)
                        .multilineTextAlignment(.center)
                        .accessibilityAddTraits(.updatesFrequently)
                }
                Spacer(minLength: 0)
                if model.isSettled {
                    V2PrimaryButton(title: "Done", action: onClose)
                } else {
                    V2PrimaryButton(title: model.buttonTitle, enabled: model.canPay, busy: model.isBusy) {
                        Task { await model.pay() }
                    }
                }
            }
            .padding(.horizontal, V2Space.side)
            .padding(.bottom, 28)
            .padding(.top, 8)
        }
        .adaptiveScreen()
        .background(V2Color.paper.ignoresSafeArea())
    }
}
