import SwiftUI

/// "You're booked." Shown after a booking is saved. Motion plays once, and is
/// skipped when Reduce Motion is on.
struct BookedView: View {
    let booked: BookedSummary
    var pickupOffsetMinutes: Int? = nil
    var reminders: CustomerPushCoordinator? = nil
    let onDone: () -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var swash: CGFloat = 0
    @State private var settled = false
    @State private var bounced = false
    @State private var heroHeight: CGFloat = 0
    @State private var scrollHeight: CGFloat = 0
    /// The booking whose deposit sheet is open. Only ever set in a Debug sandbox build.
    @State private var depositBookingId: String?
    private var depositProvider: CardTokenProvider? { makeDepositCardTokenProvider() }

    var body: some View {
        VStack(spacing: 0) {
            FlyerStripe(thick: true)
                .padding(.horizontal, 16)
                .padding(.top, 8)
            HStack {
                Spacer()
                V2IconButton(systemName: "xmark", label: "Close", action: onDone)
            }
            .padding(.horizontal, V2Space.side)
            ReadingScroll {
                AdaptivePair(spacing: V2Space.section) {
                    VStack(alignment: .center, spacing: V2Space.section) {
                        hero.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { heroHeight = $0 }
                    }
                    .padding(.horizontal, V2Space.side)
                    // The pictures and sign-off are decoration, so the column is its heading.
                    // It is read first though the facts beside it sit higher on the screen.
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel("You're booked.")
                    .accessibilityAddTraits(.isHeader)
                    .accessibilitySortPriority(1)
                } second: {
                    VStack(alignment: .center, spacing: V2Space.section) {
                        facts
                        if CustomerFeature.showsVisitReminder, reminders != nil { reminderCard }
                        AddToCalendarLink(
                            title: "Add to Calendar",
                            eventTitle: booked.eventTitle,
                            dateISO: booked.bookingDateISO ?? "",
                            slot: booked.dropOffSlot ?? "",
                            offsetMinutes: pickupOffsetMinutes,
                            notes: SalonPlace.address
                        )
                        if let note = booked.deposit.text {
                            Text(note)
                                .font(V2Font.body)
                                .foregroundStyle(V2Color.ink)
                                .v2Card()
                            if offersDeposit {
                                ForEach(Array(booked.bookingIds.enumerated()), id: \.element) { index, id in
                                    V2PrimaryButton(
                                        title: booked.bookingIds.count == 1
                                            ? "Pay £10 deposit"
                                            : "Pay £10 deposit (booking \(index + 1))"
                                    ) { depositBookingId = id }
                                }
                            }
                        }
                    }
                    .padding(.horizontal, V2Space.side)
                    .accessibilityElement(children: .contain)
                }

                .padding(.bottom, 24)
            }
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { scrollHeight = $0 }
            ActionPane { V2PrimaryButton(title: "Done", action: onDone) }
                .padding(.horizontal, V2Space.side)
                .padding(.bottom, 28)
        }
        .adaptiveScreen(paired: true)
        .background(V2Color.paper.ignoresSafeArea())
        .task { await play() }
        .sheet(item: Binding(
            get: { depositBookingId.map(DepositSheetItem.init) },
            set: { depositBookingId = $0?.id }
        )) { item in
            if let depositProvider {
                DepositPaymentView(bookingId: item.id, provider: depositProvider) { depositBookingId = nil }
            }
        }
    }

    /// Only a Debug build started with `-sandboxDeposits`, with a deposit due on a real booking.
    private var offersDeposit: Bool {
        guard depositProvider != nil, case .due = booked.deposit, !booked.bookingIds.isEmpty else { return false }
        #if DEBUG
        return DepositPaymentFeature.isOffered(isDebugBuild: true, arguments: CommandLine.arguments)
        #else
        return false
        #endif
    }

    private enum HeroPart { case picture, heading, signOff }

    private var hero: some View {
        let leads = ScreenSpace.leadsWithHeading(heroHeight: heroHeight, available: scrollHeight)
        let parts: [HeroPart] = leads ? [.heading, .picture, .signOff] : [.picture, .heading, .signOff]
        return VStack(spacing: 8) {
            ForEach(parts, id: \.self) { part in
                switch part {
                case .picture: picture
                case .heading: heading
                case .signOff: signOff
                }
            }
        }
    }

    private var picture: some View {
        ZStack(alignment: .bottomTrailing) {
            TapedPolaroid(
                path: booked.photoPath,
                initial: String(booked.dogName.prefix(1)),
                mount: 190,
                caption: "",
                settled: settled,
                reduceMotion: reduceMotion
            )
            MascotBadge(name: "MascotHello", size: 84)
                .rotationEffect(.degrees(6))
                .offset(x: 24, y: bounced || reduceMotion ? 16 : 32)
        }
    }

    private var heading: some View {
        Text("You're booked.")
            .font(V2Font.heroTitle)
            .tracking(-1.54)
            .multilineTextAlignment(.center)
            .foregroundStyle(V2Color.ink)
            .background(alignment: .center) {
                Highlighter(progress: swash)
                    .frame(height: 28)
                    .padding(.horizontal, -6)
            }
            .accessibilityAddTraits(.isHeader)
    }

    private var signOff: some View {
        Text("See you soon!")
            .font(V2Font.script)
            .foregroundStyle(V2Color.brandBlue)
            .rotationEffect(.degrees(-3))
            .accessibilityHidden(true)
    }

    private var facts: some View {
        VStack(alignment: .leading, spacing: 8) {
            ForEach(Array(booked.dogLines.enumerated()), id: \.offset) { _, line in
                Text(line)
                    .font(V2Font.cardTitle)
                    .foregroundStyle(V2Color.ink)
            }
            Text(booked.whenText)
                .font(V2Font.meta)
                .foregroundStyle(V2Color.inkSoft)
            Text(SalonPlace.address)
                .font(V2Font.meta)
                .foregroundStyle(V2Color.inkSoft)
            if let slot = booked.dropOffSlot, let ready = VisitTiming.readyClock(slot: slot, offsetMinutes: pickupOffsetMinutes) {
                HStack(spacing: 8) {
                    Image(systemName: "clock")
                        .foregroundStyle(V2Color.brandBlue)
                        .accessibilityHidden(true)
                    Text("Ready around \(ready). We'll message when they're ready.")
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.ink)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .v2Card()
    }

    private var reminderCard: some View {
        VStack(alignment: .leading, spacing: 8) {
            Toggle(isOn: Binding(
                get: { reminders?.toggleIsOn ?? false },
                set: { wanted in
                    guard let reminders else { return }
                    Task {
                        await reminders.setWanted(wanted, requestPermission: {
                            await AppPushDelegate.requestCustomerPermission()
                        }, registerWithApple: {
                            AppPushDelegate.registerWithApple()
                        })
                    }
                }
            )) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Visit reminder")
                        .font(V2Font.cardTitle)
                    Text("A notification the day before, around 3pm.")
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                }
            }
            .tint(V2Color.brandBlue)
            if let message = reminders?.message {
                Text(message)
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.inkSoft)
            }
        }
        .padding(16)
        .background(V2Color.card, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .v2Shadow()
    }

    private func play() async {
        AccessibilityNotification.Announcement("You're booked.").post()
        if reduceMotion {
            swash = 1
            settled = true
            bounced = true
            return
        }
        withAnimation(.timingCurve(0.2, 0.9, 0.3, 1.25, duration: 0.52)) { settled = true }
        withAnimation(.timingCurve(0.3, 0.7, 0.4, 1, duration: 0.42)) { swash = 1 }
        try? await Task.sleep(for: .milliseconds(260))
        withAnimation(.timingCurve(0.3, 0.6, 0.3, 1, duration: 0.6)) { bounced = true }
    }
}

#Preview("Booked, with a deposit") {
    BookedView(
        booked: BookedSummary(
            dogName: "Biscuit", service: "Full Groom",
            whenText: "Tuesday 1 December 2026 at 9:30am",
            deposit: .due(amountPence: 1000), bookingIds: ["preview"],
            bookingDateISO: "2026-12-01", dropOffSlot: "09:30"
        ),
        pickupOffsetMinutes: 150,
        onDone: {}
    )
}

#Preview("Booked, two dogs") {
    BookedView(
        booked: BookedSummary(
            dogName: "Biscuit and Rex", service: "Full Groom",
            whenText: "Tuesday 1 December 2026 at 9:30am",
            deposit: .due(amountPence: 2000), bookingIds: ["preview-1", "preview-2"],
            bookingDateISO: "2026-12-01", dropOffSlot: "09:30",
            dogs: [BookedDog(name: "Biscuit", service: "Full Groom"), BookedDog(name: "Rex", service: "Bath & Brush")]
        ),
        pickupOffsetMinutes: 150,
        onDone: {}
    )
}

#Preview("Booked, no deposit") {
    BookedView(
        booked: BookedSummary(
            dogName: "Moose", service: "Bath & Brush",
            whenText: "Wednesday 2 December 2026 at 12:00pm",
            deposit: .none, bookingIds: ["preview"]
        ),
        onDone: {}
    )
}

private struct DepositSheetItem: Identifiable {
    let id: String
}
