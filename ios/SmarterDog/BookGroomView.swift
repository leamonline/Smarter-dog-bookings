import SwiftUI

/// One screen for a groom: dog, service, date and time, then a confirm button
/// only when booking is switched on. Nail trims are never offered.
struct BookGroomView: View {
    @State private var model: BookingFlowModel
    @State private var moveNote: String?
    @State private var checkedAgain = false
    @State private var flowHeight: CGFloat = 0
    @State private var barHeight: CGFloat = 0
    @Environment(\.dismiss) private var dismiss
    @Environment(\.dynamicTypeSize) private var typeSize
    var pickupOffsetMinutes: Int?
    var reschedule: RescheduleTarget?
    private var allowsSeveralDogs = CustomerFeature.booksSeveralDogs
    var reminders: CustomerPushCoordinator?
    #if DEBUG
    /// Debug only: choices made for the sample screenshots, and where to scroll to.
    private var preset: SampleBookingPreset?
    @State private var scrollTarget: String?
    #endif

    init(
        client: SalonBookingDataClient? = SupabaseBookingClient.shared,
        canBook: Bool = false,
        internalTools: Bool = false,
        pickupOffsetMinutes: Int? = nil,
        reschedule: RescheduleTarget? = nil,
        reminders: CustomerPushCoordinator? = nil
    ) {
        _model = State(initialValue: BookingFlowModel(client: client, canBook: canBook))
        allowsSeveralDogs = CustomerFeature.booksSeveralDogs || (canBook && internalTools)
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
            } else if reschedule == nil, case .done(.unsure) = model.confirmState {
                ReadingScroll {
                    VStack(spacing: 20) {
                        Text("We couldn't confirm your booking").font(.headline)
                            .accessibilityAddTraits(.isHeader)
                        Text("Check your appointments before booking again. If you're unsure, contact the salon.")
                        if checkedAgain && !model.checkingOutcome {
                            Text("We still couldn't verify the whole appointment.")
                        }
                        V2PrimaryButton(title: model.checkingOutcome ? "Checking…" : "Check appointments",
                                        enabled: !model.checkingOutcome) {
                            Task {
                                await model.checkOutcome()
                                checkedAgain = true
                            }
                        }
                        Button("Close") { dismiss() }
                    }
                    .padding()
                }
                .adaptiveScreen()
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
            ScrollViewReader { proxy in
                ReadingScroll {
                    VStack(spacing: 0) {
                        AdaptivePair(spacing: V2Space.section) {
                            choices
                        } second: {
                            VStack(alignment: .leading, spacing: V2Space.section) {
                                dates
                                    .id("dates")
                                times
                                    .id("times")
                                if let banner = takenBanner {
                                    Text(banner)
                                        .font(V2Font.meta)
                                        .foregroundStyle(V2Color.ink)
                                        .fixedSize(horizontal: false, vertical: true)
                                }
                            }
                            .padding(.horizontal, V2Space.side)
                            .accessibilityElement(children: .contain)
                        }
                        .padding(.bottom, 24)
                        if !pinsBar { actionBar }
                    }
                }
                #if DEBUG
                .onChange(of: scrollTarget) { _, target in
                    guard let target else { return }
                    // The bottom of the times, so the chosen chip sits just above the bar.
                    proxy.scrollTo(target, anchor: target == "times" ? .bottom : .top)
                }
                #endif
            }
            if pinsBar { actionBar }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { flowHeight = $0 }
        // Half folded, the dog and service sit in the upper half, with the date, time and
        // button below. The choices live in the model, so folding keeps them.
        .adaptiveScreen(paired: true) {
            ReadingScroll { choices.padding(.vertical, 16) }
        }
        .background(V2Color.paper.ignoresSafeArea())
        // A refusal or a note appears away from where the screen reader is, so say it.
        .onChange(of: takenBanner ?? moveNote) { _, note in
            guard let note else { return }
            AccessibilityNotification.Announcement(note).post()
        }
        .task {
            await loadDogsStep()
            await model.loadDateStep()
            #if DEBUG
            if let preset {
                await preset.apply(to: model)
                // A preset with a time scrolls once that time is picked and the bar has grown.
                if preset.time == nil { scrollTarget = preset.scrollTo }
            }
            #endif
        }
        .task(id: "\(model.selectedDogIds.joined(separator: ","))|\(model.selectedDate ?? "")") {
            guard model.selectedDate != nil else { return }
            await model.loadTimes()
            #if DEBUG
            // The preset's time is picked once the day's times have loaded here, since this task
            // re-reads the day whenever the date changes.
            if let time = preset?.time, model.selectedTime == nil, model.offeredTimes.contains(time) {
                model.select(time: time)
                // Let the bar take its new height before scrolling.
                try? await Task.sleep(for: .milliseconds(300))
                scrollTarget = preset?.scrollTo
            }
            #endif
        }
    }

    private func loadDogsStep() async {
        await model.loadDogs()
        if let reschedule, let dog = model.dogs.first(where: { $0.id == reschedule.dogId }) {
            model.select(dog: dog)
            model.select(service: reschedule.service)
            if model.selectedDate != nil { await model.loadTimes() }
        }
    }

    /// A failed read, said plainly, with a way to ask again.
    private func retry(_ message: String, _ again: @escaping () async -> Void) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(message)
                .font(V2Font.meta)
                .foregroundStyle(V2Color.ink)
                .fixedSize(horizontal: false, vertical: true)
            Button("Try again") { Task { await again() } }
                .font(V2Font.link)
                .foregroundStyle(V2Color.brandBlue)
                .frame(minHeight: 44)
        }
    }

    /// Who and what: the first column, or the upper half when the phone is half folded.
    private var choices: some View {
        VStack(alignment: .leading, spacing: V2Space.section) {
            header
            if model.dogsState == .failed {
                retry("We couldn't load your dogs. Check your connection and try again.") {
                    await loadDogsStep()
                }
            }
            if reschedule == nil {
                if model.dogsState != .failed {
                    dogs
                    services
                }
            } else if let reschedule {
                Text("Moving \(reschedule.dogName)'s \(reschedule.service.rawValue).")
                    .font(V2Font.body)
                    .foregroundStyle(V2Color.inkSoft)
            }
        }
        .padding(.horizontal, V2Space.side)
        // Read this column, then the date and time, so a service stays with its dog's heading.
        .accessibilityElement(children: .contain)
    }

    private var pinsBar: Bool {
        ScreenSpace.pinsActionBar(barHeight: barHeight, available: flowHeight)
    }

    private var actionBar: some View {
        ActionPane {
            bar.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { barHeight = $0 }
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
            if model.dogsState == .loading {
                ProgressView().tint(V2Color.ink).accessibilityLabel("Loading your dogs")
            } else if model.dogs.isEmpty {
                Text("You haven't added a dog yet. Add one in the Dogs tab, then come back to book.")
                    .font(V2Font.body)
                    .foregroundStyle(V2Color.ink)
                    .fixedSize(horizontal: false, vertical: true)
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(model.dogs) { dog in
                        let several = allowsSeveralDogs
                        let selected = model.selectedDogIds.contains(dog.id)
                        // As on the website: a fifth dog cannot be added, and a blocked dog never.
                        let enabled = dog.isBookable && (selected || !several || model.canAddDog)
                        DogChip(
                            name: dog.name,
                            initial: String(dog.name.prefix(1)).uppercased(),
                            selected: selected,
                            unavailableReason: enabled ? nil : BookingSpeech.unavailableDog(
                                blocker: dog.blocker, atLimit: several && !selected && !model.canAddDog)
                        ) {
                            guard enabled else { return }
                            if several { model.toggle(dog: dog) } else { model.select(dog: dog) }
                        }
                        .disabled(!enabled)
                        .opacity(enabled ? 1 : 0.45)
                    }
                }
            }
            if allowsSeveralDogs, model.dogs.filter(\.isBookable).count > 1 {
                Text("Select up to 4 pups to book for this visit.")
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.inkSoft)
            }
            if model.hasPregnantDog {
                Text("Pregnant dogs need a quick chat first.")
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.inkSoft)
            }
        }
    }

    private var services: some View {
        VStack(alignment: .leading, spacing: V2Space.section) {
            let chosen = model.selectedDogs
            if chosen.isEmpty {
                serviceGrid(label: "SERVICE", dog: nil)
            } else if chosen.count == 1, let dog = chosen.first {
                serviceGrid(label: "SERVICE", dog: dog)
            } else {
                // One row of services per dog, each priced for that dog's size.
                ForEach(chosen) { dog in
                    serviceGrid(label: "SERVICE FOR \(dog.name.uppercased())", dog: dog)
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

    /// The service tiles for one dog. With no dog chosen yet, every service at its lowest guide
    /// price, and a tap does nothing.
    private func serviceGrid(label: String, dog: BookingDog?) -> some View {
        let columns = typeSize >= .accessibility1
            ? [GridItem(.flexible(), spacing: 14)]
            : [GridItem(.flexible(), spacing: 14), GridItem(.flexible(), spacing: 14)]
        let offered = CustomerFeature.bookable(
            dog.map { model.offeredServices(for: $0.id) } ?? Array(BookingService.allCases)
        )
        return VStack(alignment: .leading, spacing: 10) {
            V2Label(text: label)
            LazyVGrid(columns: columns, spacing: 14) {
                ForEach(offered, id: \.self) { service in
                    let price = tilePrice(service, dog: dog)
                    ServiceTile(
                        name: service.rawValue,
                        mascot: ServiceMascot.assetName(forService: service.rawValue) ?? "MascotFullGroom",
                        price: price.amount,
                        from: price.from,
                        selected: dog.map { model.selectedService(for: $0.id) == service } ?? false,
                        compact: false,
                        spokenDogName: model.selectedDogs.count > 1 ? dog?.name : nil
                    ) {
                        guard let dog else { return }
                        model.select(service: service, for: dog.id)
                    }
                }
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
                if model.calendarIsIncomplete {
                    retry("We couldn't check every day, so one may turn out to be full when you pick a time.") {
                        await model.showDatePage(model.datePage)
                    }
                }
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(days) { day in
                            let parts = Self.tile(day.date)
                            DateTile(
                                weekday: parts.weekday,
                                day: parts.number,
                                selected: model.selectedDate == day.date,
                                enabled: day.isSelectable,
                                spoken: day.spoken
                            ) {
                                model.select(date: day.date)
                            }
                        }
                    }
                }
                if model.canShowEarlierDates || model.canShowLaterDates {
                    HStack(spacing: 16) {
                        if model.canShowEarlierDates {
                            Button("Earlier dates") { Task { await model.showDatePage(model.datePage - 1) } }
                        }
                        if model.canShowLaterDates {
                            Button("Later dates") { Task { await model.showDatePage(model.datePage + 1) } }
                        }
                    }
                    .font(V2Font.link)
                    .foregroundStyle(V2Color.brandBlue)
                    .frame(minHeight: 44)
                }
            }
        }
    }

    private var times: some View {
        VStack(alignment: .leading, spacing: 10) {
            if model.selectedDate != nil {
                V2Label(text: "DROP-OFF TIME")
                if model.isGroup {
                    Text("Drop all pups together")
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                }
                if model.timesState == .loading {
                    ProgressView().tint(V2Color.ink).accessibilityLabel("Loading times")
                } else if model.timesState == .failed {
                    retry("We couldn't load the times. Check your connection and try again.") {
                        await model.loadTimes()
                    }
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
                // The button names only the weekday, and two weeks can be on screen.
                Text(summary.whenText)
                    .font(V2Font.metaSemi)
                    .foregroundStyle(V2Color.ink)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Text(summaryLine(summary))
                    .font(V2Font.metaSemi)
                    .foregroundStyle(V2Color.inkSoft)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            // In the bar, not under the times, so it stays by the button when a split time is picked.
            if let split = model.splitNote {
                Text("Drop-off times: \(split).")
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.ink)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .fixedSize(horizontal: false, vertical: true)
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
        // Never squeezed: text is not truncated, and the height the pin rule reads is the real
        // one, so a bar too tall to stay pinned joins the page instead.
        .fixedSize(horizontal: false, vertical: true)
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
        var line: String
        if summary.dogs.count > 1 {
            line = summary.dogs.map { "\($0.name) · \($0.service)" }.joined(separator: ", ")
        } else {
            let size = summary.sizeLabel.isEmpty ? "" : " (\(summary.sizeLabel.lowercased()))"
            line = "\(summary.dogName) · \(summary.service)\(size)"
        }
        if let ready = VisitTiming.readyClock(slot: summary.timeText, offsetMinutes: pickupOffsetMinutes) {
            line += " · ready around \(ready)"
        }
        return line
    }

    private func tilePrice(_ service: BookingService, dog: BookingDog?) -> (amount: String, from: Bool) {
        if let size = dog?.confirmedSize,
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
extension BookGroomView {
    /// Debug only: start the screen with these choices already made.
    func samplePreset(_ preset: SampleBookingPreset?) -> BookGroomView {
        var copy = self
        copy.preset = preset
        return copy
    }
}

/// Debug only: choices for the sample screenshots, made through the model as a tap would.
struct SampleBookingPreset {
    var dogs: [String]
    var services: [String: BookingService]
    /// Which open day to pick: 0 is the first open day in the list.
    var openDay: Int = 0
    var time: String?
    var scrollTo: String?

    @MainActor
    func apply(to model: BookingFlowModel) async {
        for name in dogs {
            if let dog = model.dogs.first(where: { $0.name == name }) { model.toggle(dog: dog) }
        }
        for dog in model.selectedDogs {
            if let service = services[dog.name] { model.select(service: service, for: dog.id) }
        }
        let open = model.dateWeeks.flatMap(\.days).filter(\.isSelectable)
        guard open.indices.contains(openDay) else { return }
        model.select(date: open[openDay].date)
        // The time is picked by the screen once it has loaded the day's times.
    }

    /// `-samplePreset pick`: two dogs with a service each. `-samplePreset times`: the same, on
    /// the first open day at 8:30am, which splits them across two slots, scrolled to the times.
    static func named(_ name: String?) -> SampleBookingPreset? {
        let services: [String: BookingService] = ["Biscuit": .fullGroom, "Rex": .bathAndBrush]
        switch name {
        case "pick": return SampleBookingPreset(dogs: ["Biscuit", "Rex"], services: services)
        case "times": return SampleBookingPreset(dogs: ["Biscuit", "Rex"], services: services, time: "08:30", scrollTo: "times")
        case "together": return SampleBookingPreset(dogs: ["Biscuit", "Rex"], services: services, time: "09:30", scrollTo: "times")
        default: return nil
        }
    }
}

#Preview("Book a groom") {
    BookGroomView(client: SampleBookingClient(), canBook: true, pickupOffsetMinutes: 150)
}
#endif

#if DEBUG
#Preview("Two dogs, split across two slots") {
    BookGroomView(client: SampleGroupBookingClient(), canBook: true, pickupOffsetMinutes: 150)
        .samplePreset(SampleBookingPreset.named("times"))
}
#endif
