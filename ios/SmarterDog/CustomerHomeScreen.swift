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
            ScreenPairReader { paired in
                UpperPaneReader { separated in
                    VStack(spacing: V2Space.section) {
                        if !separated {
                            header
                                .padding(.horizontal, V2Space.side)
                                // As wide as the two columns under it.
                                .frame(maxWidth: paired ? V2Space.column * 2 + 16 : V2Space.column)
                        }
                        content(paired: paired)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                }
            }
        }
        // Half folded, the greeting takes the upper half. Without it that half stayed empty and
        // "Book a groom" was pushed under the tab bar.
        .adaptiveScreen(paired: true) {
            ViewThatFits(in: .vertical) {
                upperHeader.frame(maxHeight: .infinity, alignment: .bottomLeading)
                ReadingScroll { upperHeader }
            }
        }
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

    @ViewBuilder private func content(paired: Bool) -> some View {
        switch state {
        case .loading:
            ProgressView().tint(V2Color.ink).accessibilityLabel("Loading your bookings")
        case .failed:
            single {
                Text("We couldn't load your bookings. Check your connection and try again.")
                    .font(V2Font.body)
                    .foregroundStyle(V2Color.ink)
                V2PrimaryButton(title: "Try again", action: onRetry)
            }
        case .loaded(let snapshot):
            if snapshot.upcoming.isEmpty && snapshot.dogs.isEmpty && snapshot.past.isEmpty {
                single { empty }
            } else {
                // What happens next on the left, the rest of the customer's world beside it.
                AdaptivePair(spacing: V2Space.section, firstMovesUp: false) {
                    VStack(alignment: .leading, spacing: V2Space.section) {
                        nextVisit(snapshot)
                    }
                    .padding(.horizontal, V2Space.side)
                    .readingColumn(paired ? .trailing : .center)
                } second: {
                    VStack(alignment: .leading, spacing: V2Space.section) {
                        if snapshot.upcoming.count > 1 {
                            LaterVisitsCard(visits: Array(snapshot.upcoming.dropFirst()))
                        }
                        if !snapshot.dogs.isEmpty {
                            YourDogsCard(dogs: snapshot.dogs, onOpen: onAddDog)
                        }
                        if !snapshot.past.isEmpty { PastVisitsCard(visits: snapshot.past) }
                    }
                    .padding(.horizontal, V2Space.side)
                    .readingColumn(paired ? .leading : .center)
                }
            }
        }
    }

    @ViewBuilder private func nextVisit(_ snapshot: HomeSnapshot) -> some View {
        if let next = snapshot.upcoming.first {
            nextCard(next)
            if internalTools, let target = next.cancelTarget {
                Button("Cancel groom", role: .destructive) { onCancel(target) }
                    .frame(minHeight: 44)
            }
        } else {
            Text("Nothing booked yet.")
                .font(V2Font.cardTitle)
                .foregroundStyle(V2Color.ink)
        }
        V2PrimaryButton(title: "Book a groom", action: onBook)
    }

    private func single<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: V2Space.section, content: content)
            .padding(.horizontal, V2Space.side)
            .readingColumn()
    }

    private var upperHeader: some View {
        header
            .padding(.horizontal, V2Space.side)
            .padding(.vertical, 16)
            .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func nextCard(_ groom: UpcomingGroom) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    V2Label(text: "NEXT VISIT")
                    Spacer()
                    StatusPill(word: pillWord(groom.statusText), kind: StatusPill.kind(for: groom.statusText))
                }
                HStack(alignment: .center, spacing: 12) {
                    DogPhotoView(path: groom.photoPath, initial: String(groom.dogName.prefix(1)), size: 64)
                        .clipShape(Circle())
                        .accessibilityHidden(true)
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
            }
            .accessibilityElement(children: .combine)
            .accessibilityRemoveTraits(.isHeader)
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
        .accessibilityElement(children: .contain)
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

struct PastVisitsCard: View {
    let visits: [PastVisit]
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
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
                            // At very large text the pill goes under, so the words keep their width.
                            if typeSize.isAccessibilitySize {
                                StatusPill(word: "Collected", kind: .collected)
                            }
                        }
                        Spacer(minLength: 8)
                        if !typeSize.isAccessibilitySize {
                            StatusPill(word: "Collected", kind: .collected)
                        }
                    }
                    .frame(minHeight: 68)
                    .accessibilityElement(children: .combine)
                    if index < min(visits.count, 8) - 1 {
                        Rectangle().fill(V2Color.paperLine).frame(height: 1)
                    }
                }
            }
            .v2Card()
        }
    }
}

/// Visits booked after the next one.
struct LaterVisitsCard: View {
    let visits: [UpcomingGroom]

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            V2Label(text: "ALSO COMING UP")
            VStack(alignment: .leading, spacing: 14) {
                ForEach(visits) { visit in
                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(visit.dateText), \(visit.slot)")
                            .font(V2Font.cardTitle)
                            .foregroundStyle(V2Color.ink)
                        Text("\(visit.dogName) · \(visit.service)")
                            .font(V2Font.meta)
                            .foregroundStyle(V2Color.inkSoft)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .accessibilityElement(children: .combine)
                }
            }
            .v2Card()
        }
    }
}

/// The customer's dogs, each a way into the Dogs tab.
struct YourDogsCard: View {
    let dogs: [DogSummary]
    let onOpen: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            V2Label(text: "YOUR DOGS")
            VStack(spacing: 0) {
                ForEach(dogs) { dog in
                    Button(action: onOpen) {
                        HStack(spacing: 12) {
                            DogPhotoView(path: dog.photoPath, initial: String(dog.name.prefix(1)), size: 48)
                                .clipShape(Circle())
                                .accessibilityHidden(true)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(dog.name)
                                    .font(V2Font.cardTitle)
                                    .foregroundStyle(V2Color.ink)
                                if !dog.breed.isEmpty {
                                    Text(dog.breed)
                                        .font(V2Font.meta)
                                        .foregroundStyle(V2Color.inkSoft)
                                }
                            }
                            Spacer(minLength: 8)
                            Image(systemName: "chevron.right")
                                .foregroundStyle(V2Color.inkSoft)
                                .accessibilityHidden(true)
                        }
                        .frame(minHeight: 64)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityHint("Opens your dogs")
                }
            }
            .v2Card()
        }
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
