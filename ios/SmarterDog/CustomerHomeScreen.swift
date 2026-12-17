import SwiftUI

struct CustomerHomeScreen: View {
    let firstName: String?
    let state: HomeModel.State
    var pickupOffsetMinutes: Int?
    var onRetry: () -> Void
    var onBook: () -> Void
    var onAddDog: () -> Void
    var canBook = false
    var internalTools = false
    var onCancel: (CancelTarget) -> Void = { _ in }
    var onReschedule: (UpcomingGroom) -> Void = { _ in }

    var body: some View {
        ReadingScroll {
            AdaptivePair(spacing: V2Space.section) {
                VStack(alignment: .leading, spacing: V2Space.section) {
                    header
                }
                .padding(.horizontal, V2Space.side)
            } second: {
                VStack(alignment: .leading, spacing: V2Space.section) {
                    content
                }
                .padding(.horizontal, V2Space.side)
            }

            .padding(.vertical, 16)
        }
        .adaptiveScreen(paired: true)
        .background(V2Color.paper.ignoresSafeArea())
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .center) {
                PageTitle(text: firstName.map { "Hello, \($0)" } ?? "Hello")
                Spacer(minLength: 12)
                BrandLogo(size: 44)
            }
            if case .loaded(let snapshot) = state, let next = snapshot.upcoming.first {
                let day = next.dateText.split(separator: " ").first.map(String.init) ?? next.dateText
                Text("\(next.dogName)'s next groom is on \(day).")
                    .font(V2Font.body)
                    .foregroundStyle(V2Color.inkSoft)
            }
        }
    }

    @ViewBuilder private var content: some View {
        switch state {
        case .loading:
            ProgressView().tint(V2Color.ink).accessibilityLabel("Loading your bookings")
        case .failed:
            Text("We couldn't load your bookings. Check your connection and try again.")
                .font(V2Font.body)
                .foregroundStyle(V2Color.ink)
            V2PrimaryButton(title: "Try again", action: onRetry)
        case .loaded(let snapshot):
            if let next = snapshot.upcoming.first {
                nextCard(next)
                if internalTools, let target = next.cancelTarget {
                    Button("Cancel groom", role: .destructive) { onCancel(target) }
                }
                V2PrimaryButton(title: "Book a groom", action: onBook)
                if !snapshot.past.isEmpty { pastCard(snapshot.past) }
            } else if snapshot.dogs.isEmpty && snapshot.past.isEmpty {
                empty
            } else {
                Text("Nothing booked yet.")
                    .font(V2Font.cardTitle)
                    .foregroundStyle(V2Color.ink)
                V2PrimaryButton(title: "Book a groom", action: onBook)
                if !snapshot.past.isEmpty { pastCard(snapshot.past) }
            }
        }
    }

    private func nextCard(_ groom: UpcomingGroom) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                V2Label(text: "NEXT VISIT")
                Spacer()
                StatusPill(word: pillWord(groom.statusText), kind: StatusPill.kind(for: groom.statusText))
            }
            HStack(alignment: .center, spacing: 12) {
                DogPhotoView(path: groom.photoPath, initial: String(groom.dogName.prefix(1)), size: 64)
                    .clipShape(Circle())
                VStack(alignment: .leading, spacing: 2) {
                    Text(groom.slot)
                        .font(V2Font.bigTime)
                        .tracking(-0.68)
                        .foregroundStyle(V2Color.ink)
                    Text(groom.dateText)
                        .font(V2Font.cardTitle)
                        .foregroundStyle(V2Color.ink)
                    Text(detailLine(groom))
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                }
            }
            if let ready = VisitTiming.readyClock(slot: groom.slot, offsetMinutes: pickupOffsetMinutes) {
                HStack(spacing: 8) {
                    Image(systemName: "clock")
                        .foregroundStyle(V2Color.brandBlue)
                        .accessibilityHidden(true)
                    Text("Ready around \(ready)")
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.ink)
                }
                .padding(12)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(V2Color.paperDeep, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            }
            HStack(spacing: 16) {
                if canBook, internalTools || CustomerFeature.reschedulesInApp, groom.rescheduleTarget() != nil {
                    Button("Reschedule") { onReschedule(groom) }
                        .font(V2Font.link)
                        .foregroundStyle(V2Color.brandBlue)
                        .frame(minHeight: 44)
                }
                AddToCalendarLink(
                    title: "Add to Calendar",
                    eventTitle: "\(groom.dogName) · \(groom.service)",
                    dateISO: groom.bookingDateISO,
                    slot: groom.slot,
                    offsetMinutes: pickupOffsetMinutes,
                    notes: "Drop off at \(SalonPlace.name)."
                )
            }
        }
        .v2Card()
        .accessibilityElement(children: .combine)
    }

    private func pastCard(_ visits: [PastVisit]) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            V2Label(text: "PAST VISITS")
                .padding(.bottom, 8)
            VStack(spacing: 0) {
                ForEach(Array(visits.prefix(8).enumerated()), id: \.element.id) { index, visit in
                    HStack(spacing: 12) {
                        if let mascot = visit.mascot {
                            MascotBadge(name: mascot, size: 42, ring: 2)
                        }
                        VStack(alignment: .leading, spacing: 2) {
                            Text(visit.service)
                                .font(V2Font.cardTitle)
                                .foregroundStyle(V2Color.ink)
                            Text("\(visit.dogName) · \(visit.dateText)")
                                .font(V2Font.meta)
                                .foregroundStyle(V2Color.inkSoft)
                        }
                        Spacer(minLength: 8)
                        StatusPill(word: "Collected", kind: .collected)
                    }
                    .frame(minHeight: 68)
                    if index < min(visits.count, 8) - 1 {
                        Rectangle().fill(V2Color.paperLine).frame(height: 1)
                    }
                }
            }
            .v2Card()
        }
    }

    private var empty: some View {
        VStack(alignment: .leading, spacing: 16) {
            MascotBadge(name: "MascotHello", size: 112)
                .frame(maxWidth: .infinity)
            Text("Who's coming in?")
                .font(Font.custom("Poppins-Black", size: 36, relativeTo: .largeTitle))
                .tracking(-1.26)
                .foregroundStyle(V2Color.ink)
                .accessibilityAddTraits(.isHeader)
            Text("Add your dog and book their first groom.")
                .font(V2Font.body)
                .foregroundStyle(V2Color.inkSoft)
            V2PrimaryButton(title: "Add a dog", action: onAddDog)
        }
    }

    private func detailLine(_ groom: UpcomingGroom) -> String {
        if let price = HomeSelector.guidePrice(service: groom.service, sizeLetter: groom.sizeLetter) {
            return "\(groom.service) · \(groom.dogName) · \(price)"
        }
        return "\(groom.service) · \(groom.dogName)"
    }

    private func pillWord(_ status: String) -> String {
        status == "Ready for collection" ? "Ready" : status
    }
}

#Preview("Home") {
    let groom = UpcomingGroom(
        id: "b",
        dogId: "dog-bramble",
        dogName: "Bramble",
        service: "Full Groom",
        dateText: "Tuesday 24 November",
        timeText: "Drop off 10:00",
        statusText: "Reconfirmed",
        isToday: false,
        bookingDateISO: "2026-11-24",
        slot: "10:00",
        sizeLetter: "M",
        photoPath: nil
    )
    CustomerHomeScreen(
        firstName: "Alex",
        state: .loaded(HomeSnapshot(upcoming: [groom], dogs: [], past: [])),
        pickupOffsetMinutes: 150,
        onRetry: {},
        onBook: {},
        onAddDog: {}
    )
}
