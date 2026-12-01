import SwiftUI

/// One screen for a groom: dog, service, date and time, then a confirm button
/// only when booking is switched on. Nail trims are never offered.
struct BookGroomView: View {
    @State private var model: BookingFlowModel
    @State private var moveNote: String?
    @Environment(\.dismiss) private var dismiss
    @Environment(\.dynamicTypeSize) private var typeSize
    var pickupOffsetMinutes: Int?
    var reschedule: RescheduleTarget?
    var reminders: CustomerPushCoordinator?

    init(
        client: SalonBookingDataClient? = SupabaseBookingClient.shared,
        canBook: Bool = false,
        pickupOffsetMinutes: Int? = nil,
        reschedule: RescheduleTarget? = nil,
        reminders: CustomerPushCoordinator? = nil
    ) {
        _model = State(initialValue: BookingFlowModel(client: client, canBook: canBook))
        self.pickupOffsetMinutes = pickupOffsetMinutes
        self.reschedule = reschedule
        self.reminders = reminders
    }

    var body: some View {
        Group {
            if let booked = model.bookedSummary {
                BookedView(booked: booked, pickupOffsetMinutes: pickupOffsetMinutes, reminders: reminders) {
                    model.startAnother()
                    dismiss()
                }
            } else {
                flow
            }
        }
    }

    private var flow: some View {
        VStack(spacing: 0) {
            FlyerStripe()
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 8)
            ScrollView {
                VStack(alignment: .leading, spacing: V2Space.section) {
                    header
                    if reschedule == nil {
                        dogs
                        services
                    } else if let reschedule {
                        Text("Moving \(reschedule.dogName)'s \(reschedule.service.rawValue).")
                            .font(V2Font.body)
                            .foregroundStyle(V2Color.inkSoft)
                    }
                    dates
                    times
                    if let banner = takenBanner {
                        Text(banner)
                            .font(V2Font.meta)
                            .foregroundStyle(V2Color.ink)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
                .padding(.horizontal, V2Space.side)
                .padding(.bottom, 24)
            }
            bar
        }
        .background(V2Color.paper.ignoresSafeArea())
        .task {
            await model.loadDogs()
            if let reschedule, let dog = model.dogs.first(where: { $0.id == reschedule.dogId }) {
                model.select(dog: dog)
                model.select(service: reschedule.service)
            }
            await model.loadDateStep()
        }
        .task(id: "\(model.selectedDogId ?? "")|\(model.selectedDate ?? "")") {
            guard model.selectedDate != nil else { return }
            await model.loadTimes()
        }
    }

    private var header: some View {
        HStack(alignment: .top) {
            StepTitle(text: reschedule == nil ? "Book a groom" : "Move this groom")
            Spacer(minLength: 12)
            V2IconButton(systemName: "xmark", label: "Close") { dismiss() }
        }
    }

    private var dogs: some View {
        VStack(alignment: .leading, spacing: 10) {
            V2Label(text: "WHO'S COMING?")
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(model.dogs) { dog in
                        DogChip(
                            name: dog.name,
                            initial: String(dog.name.prefix(1)).uppercased(),
                            selected: model.selectedDogId == dog.id
                        ) {
                            guard dog.isBookable else { return }
                            model.select(dog: dog)
                        }
                        .disabled(!dog.isBookable)
                        .opacity(dog.isBookable ? 1 : 0.45)
                    }
                }
            }
            if model.hasPregnantDog {
                Text("Pregnant dogs need a quick chat first.")
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.inkSoft)
            }
        }
    }

    private var services: some View {
        let columns = typeSize >= .accessibility1
            ? [GridItem(.flexible(), spacing: 14)]
            : [GridItem(.flexible(), spacing: 14), GridItem(.flexible(), spacing: 14)]
        let offered = CustomerFeature.bookable(
            model.selectedDogId == nil ? Array(BookingService.allCases) : model.offeredServices
        )
        return VStack(alignment: .leading, spacing: 10) {
            V2Label(text: "SERVICE")
            LazyVGrid(columns: columns, spacing: 14) {
                ForEach(offered, id: \.self) { service in
                    let price = tilePrice(service)
                    ServiceTile(
                        name: service.rawValue,
                        mascot: ServiceMascot.assetName(forService: service.rawValue) ?? "MascotFullGroom",
                        price: price.amount,
                        from: price.from,
                        selected: model.selectedService == service,
                        compact: false
                    ) {
                        model.select(service: service)
                    }
                }
            }
            // Kept for a future add-on. Nail trims are walk-in only, so this stays hidden,
            // including in previews.
            if CustomerFeature.nailTrimIsBookable {
                ServiceTile(
                    name: "Nail Trim",
                    mascot: "MascotNailTrim",
                    price: "£10",
                    from: false,
                    selected: false,
                    compact: true,
                    detail: "Just the nails"
                ) {}
            }
        }
    }

    private var dates: some View {
        let days = model.dateWeeks.flatMap(\.days)
        return VStack(alignment: .leading, spacing: 10) {
            V2Label(text: "DATE")
            if model.calendarState == .loading && days.isEmpty {
                ProgressView().tint(V2Color.ink).accessibilityLabel("Loading days")
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(days) { day in
                            let parts = Self.tile(day.date)
                            DateTile(
                                weekday: parts.weekday,
                                day: parts.number,
                                selected: model.selectedDate == day.date,
                                enabled: day.isSelectable
                            ) {
                                model.select(date: day.date)
                            }
                        }
                    }
                }
            }
        }
    }

    private var times: some View {
        VStack(alignment: .leading, spacing: 10) {
            if model.selectedDate != nil {
                V2Label(text: "DROP-OFF TIME")
                if model.timesState == .loading {
                    ProgressView().tint(V2Color.ink).accessibilityLabel("Loading times")
                } else if model.timesState == .failed {
                    Text("We couldn't load the times. Check your connection and try again.")
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                } else if model.timesState == .closed {
                    Text("The salon is closed that day. Pick another date.")
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                } else if model.timesState == .loaded {
                    let columns = Array(repeating: GridItem(.flexible(), spacing: 8), count: typeSize >= .accessibility1 ? 2 : 4)
                    LazyVGrid(columns: columns, spacing: 8) {
                        ForEach(slots, id: \.self) { slot in
                            let available = model.offeredTimes.contains(slot)
                            TimeCapsule(time: slot, selected: model.selectedTime == slot, available: available) {
                                model.select(time: slot)
                            }
                        }
                    }
                }
            }
        }
    }

    private var slots: [String] {
        Array(Set(BookingSlots.canonical + model.offeredTimes)).sorted()
    }

    private var bar: some View {
        VStack(spacing: 8) {
            if let summary = model.summary {
                Text(summaryLine(summary))
                    .font(V2Font.metaSemi)
                    .foregroundStyle(V2Color.inkSoft)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            if let moveNote {
                Text(moveNote)
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.ink)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            if model.canBook {
                V2PrimaryButton(
                    title: reschedule == nil ? bookTitle : moveTitle,
                    enabled: model.summary != nil && !model.isConfirming
                ) {
                    Task { await send() }
                }
            } else if reschedule == nil {
                Text("Booking in the app isn't switched on yet.")
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.inkSoft)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Link("Book on the website", destination: SalonLinks.book)
                    .font(V2Font.link)
                    .foregroundStyle(V2Color.brandBlue)
                    .frame(minHeight: 44, alignment: .leading)
            }
        }
        .padding(.horizontal, V2Space.side)
        .padding(.top, 12)
        .padding(.bottom, 28)
        .frame(maxWidth: .infinity)
        .background(V2Color.paper)
    }

    private func send() async {
        await model.advanceToSummary()
        if let reschedule {
            moveNote = await model.move(reschedule)
        } else {
            await model.confirm()
        }
    }

    private var moveTitle: String {
        guard let summary = model.summary else { return "Move" }
        let day = summary.dateText.split(separator: " ").first.map(String.init) ?? "the day"
        return "Move to \(day), \(summary.timeText)"
    }

    private var bookTitle: String {
        guard let summary = model.summary else { return "Book" }
        let day = summary.dateText.split(separator: " ").first.map(String.init) ?? "the day"
        let price = summary.totalText?
            .replacingOccurrences(of: "From ", with: "")
            .replacingOccurrences(of: "+", with: "") ?? ""
        return "Book \(day), \(summary.timeText) · \(price)"
    }

    private func summaryLine(_ summary: BookingSummary) -> String {
        let size = summary.sizeLabel.isEmpty ? "" : " (\(summary.sizeLabel.lowercased()))"
        var line = "\(summary.dogName) · \(summary.service)\(size)"
        if let ready = VisitTiming.readyClock(slot: summary.timeText, offsetMinutes: pickupOffsetMinutes) {
            line += " · ready around \(ready)"
        }
        return line
    }

    private func tilePrice(_ service: BookingService) -> (amount: String, from: Bool) {
        if let size = model.dogs.first(where: { $0.id == model.selectedDogId })?.confirmedSize,
           let pence = service.pricePence(for: size) {
            return (BookingService.formatPounds(pence), BookingService.fromPriced.contains(service.webId))
        }
        let lowest = BookingService.guidePricePence[service.webId]?.values.min()
        let from = BookingService.fromPriced.contains(service.webId)
        return (lowest.map(BookingService.formatPounds) ?? "", from)
    }

    private var takenBanner: String? {
        if case .done(.slotTaken) = model.confirmState {
            let time = model.selectedTime ?? "that time"
            return "Someone booked \(time) while you were choosing. Pick another time."
        }
        if case .done(.refused(_, let message)) = model.confirmState { return message }
        if case .done(.notSent) = model.confirmState { return BookingConfirm.notSentMessage }
        return nil
    }

    private static func tile(_ iso: String) -> (weekday: String, number: String) {
        let pieces = iso.split(separator: "-").compactMap { Int($0) }
        guard pieces.count == 3 else { return ("", iso) }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        guard let date = calendar.date(from: DateComponents(year: pieces[0], month: pieces[1], day: pieces[2], hour: 12)) else {
            return ("", "\(pieces[2])")
        }
        let weekday = DateFormatter()
        weekday.locale = Locale(identifier: "en_GB")
        weekday.timeZone = TimeZone(secondsFromGMT: 0)
        weekday.dateFormat = "EEE"
        return (weekday.string(from: date).uppercased(), "\(pieces[2])")
    }
}

#if DEBUG
#Preview("Book a groom") {
    BookGroomView(client: SampleBookingClient(), canBook: true, pickupOffsetMinutes: 150)
}
#endif
