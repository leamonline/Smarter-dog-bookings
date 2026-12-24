import SwiftUI
import UIKit

/// The staff Diary: one day by slot and seat, a strip of the week's days, and the
/// appointment sheet Today already has. See `docs/plans/active/2026-12-15-iphone-staff-diary.md`.
///
/// Every word and number on screen comes from `StaffDiarySelector`; every status move is
/// Today's (`StaffTodayModel`), so the two tabs can never disagree about what a tap does.
/// Nothing here decides what may be booked: PostgreSQL does.
struct StaffDiaryView: View {
    @State private var model: StaffDiaryModel
    @State private var selectedID: String?
    @State private var presentedPrompt: StaffCollectionPrompt?
    @State private var showingCalendar = false
    @State private var showingReleased = false
    @State private var pendingDidntShow: StaffDayRow?
    /// The date the list last scrolled itself for, so it only does so once per day shown.
    @State private var scrolledFor: String?
    /// True while the screen is split into two columns, with the open booking on the right.
    @State private var isPaired = false
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// `clock` is the real time in the app. Debug sample mode pins it.
    init(
        client: StaffDiaryClient? = SupabaseStaffDayClient.shared,
        terminal: StaffTerminalClient? = nil,
        clock: @escaping @Sendable () -> Date = { Date() }
    ) {
        _model = State(initialValue: StaffDiaryModel(client: client, terminal: terminal ?? (client is SupabaseStaffDayClient ? SupabaseTerminalClient.shared : nil), clock: clock))
    }

    private var dateControls: some View {
        VStack(spacing: 0) {
            StaffBrandBar()
                .padding(.horizontal, AppSpace.s2)
                .padding(.top, AppSpace.s1)
            header
                .padding(.horizontal, AppSpace.s2)
                .padding(.top, AppSpace.s1_5)
                .frame(maxWidth: 560)
            weekStrip
                .padding(.horizontal, AppSpace.s2)
                .padding(.vertical, AppSpace.s1)
                .frame(maxWidth: 560)
            Divider().overlay(AppColor.separator)
        }
        .frame(maxWidth: .infinity)
    }

    private var dayList: some View {
        ScrollViewReader { proxy in
            ReadingScroll {
                LazyVStack(alignment: .leading, spacing: AppSpace.s1_5) {
                    content
                }
                .padding(.horizontal, AppSpace.s2)
                .padding(.vertical, AppSpace.s2)
                .frame(maxWidth: 560)
                .frame(maxWidth: .infinity)
            }
            .contentMargins(.bottom, isPaired ? 72 : 0, for: .scrollContent)
            .refreshable { await model.load() }
            .simultaneousGesture(daySwipe)
            .onChange(of: model.state) { _, _ in scrollToNowIfNeeded(proxy) }
            .onAppear { scrollToNowIfNeeded(proxy) }
        }
    }

    /// The booking staff have open, while it is still on the day.
    private var openRow: StaffDayRow? {
        selectedID.flatMap { model.row(id: $0) }
    }

    /// The right-hand pane: the open booking, or the day when none is open.
    @ViewBuilder
    private var detailPane: some View {
        if let row = openRow {
            StaffRowDetail(row: row, model: model.actions, detentHeight: nil, presentation: .pane) {
                selectedID = nil
            }
            .id(row.id)
        } else {
            StaffDiarySummaryPane(
                dateText: StaffDaySelector.dateText(model.date),
                day: { if case .loaded(let day) = model.state { day } else { nil } }()
            )
        }
    }

    var body: some View {
        ScreenPairReader { paired in
            MasterDetailPair {
                UpperPaneReader { separated in
                    VStack(spacing: 0) {
                        if !separated { dateControls }
                        dayList
                    }
                }
            } detail: {
                detailPane
            }
            .onChange(of: paired, initial: true) { _, now in isPaired = now }
            // One column: the open booking is a sheet. Two columns: it is the right pane.
            .sheet(
                isPresented: Binding(
                    get: { openRow != nil && !paired },
                    set: { if !$0 { selectedID = nil } }
                ),
                onDismiss: { presentQueuedCollectionPromptIfReady() }
            ) {
                if let row = openRow {
                    StaffRowDetail(row: row, model: model.actions, detentHeight: nil) {
                        selectedID = nil
                    }
                }
            }
        }
        .adaptiveScreen(paired: true) { ReadingScroll { dateControls } }
        .background(AppColor.surface.ignoresSafeArea())
        .sheet(item: $presentedPrompt, onDismiss: presentQueuedCollectionPromptIfReady) { prompt in
            StaffCollectionNoticeSheet(prompt: prompt, client: model.actions.client, attempts: model.actions.collectionAttempts)
        }
        .sheet(isPresented: $showingCalendar) {
            StaffCalendarSheet(
                selectedISO: model.date,
                onToday: { Task { await model.showToday() } },
                onPick: { iso in Task { await model.show(iso) } }
            )
        }
        .alert(
            "Mark \(pendingDidntShow.map { StaffDaySelector.dogName($0.booking) } ?? "this dog") as didn't show?",
            isPresented: Binding(
                get: { pendingDidntShow != nil },
                set: { if !$0 { pendingDidntShow = nil } }
            ),
            presenting: pendingDidntShow
        ) { row in
            Button("Didn't show", role: .destructive) {
                Task { await model.actions.perform(.didntShow, on: row) }
            }
            Button("Cancel", role: .cancel) {}
        } message: { _ in
            Text(StaffDidntShowWarning.message)
        }
        .safeAreaInset(edge: .bottom, spacing: 0) {
            if let banner = model.actions.banner {
                StaffBannerView(
                    banner: banner,
                    onUndo: { undo in Task { await model.actions.performUndo(undo) } },
                    onRetry: { retry in Task { await model.actions.retry(retry) } },
                    onDismiss: { model.actions.dismissBanner() }
                )
                .padding(.horizontal, AppSpace.s2)
                .padding(.bottom, AppSpace.s1)
                .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: model.actions.banner?.id)
        .task { await model.load() }
        .task { await model.actions.checkTerminal() }
        .task { await model.listenForRealtimeUpdates() }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { Task { await model.refreshQuietly(); await model.actions.refreshTerminal() } }
        }
        // The now line, past slots and timings move on with the clock without another read.
        .task(id: model.date) {
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(30))
                model.tick()
            }
        }
        .onChange(of: model.actions.collectionPrompt) { _, _ in
            presentQueuedCollectionPromptIfReady()
        }
        .onChange(of: model.actions.lastFeedback) { _, event in
            guard let event else { return }
            UIAccessibility.post(notification: .announcement, argument: event.announcement)
        }
        .sensoryFeedback(trigger: model.actions.lastFeedback) { _, event in
            guard let event else { return nil }
            switch event.kind {
            case .success: return .success
            case .warning: return .warning
            case .error: return .error
            }
        }
    }

    // MARK: - Header

    private var eyebrow: String {
        if model.isShowingToday { return "Diary · Today" }
        return model.date < model.today ? "Diary · Past day" : "Diary"
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: AppSpace.half) {
            HStack(alignment: .center, spacing: 0) {
                SectionLabel(text: eyebrow)
                Spacer(minLength: AppSpace.s1)
                if !model.isShowingToday {
                    Button("Today") { Task { await model.showToday() } }
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(AppColor.accentBlueDeep)
                        .frame(minWidth: 44, minHeight: 44)
                        .accessibilityHint("Goes back to today")
                }
                Button {
                    showingCalendar = true
                } label: {
                    Image(systemName: "calendar")
                        .font(.title3.weight(.semibold))
                        .foregroundStyle(AppColor.accentBlueDeep)
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("Choose a date")
            }
            HStack(spacing: AppSpace.half) {
                dayArrow("chevron.left", label: "Previous day") { await model.showPreviousDay() }
                Text(StaffDaySelector.dateText(model.date))
                    .appHeading(.title2)
                    .foregroundStyle(AppColor.textPrimary)
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                    .frame(maxWidth: .infinity)
                    .accessibilityAddTraits(.isHeader)
                    .accessibilityLabel(StaffDaySelector.headerDateText(model.date, isToday: model.isShowingToday))
                dayArrow("chevron.right", label: "Next day") { await model.showNextDay() }
            }
        }
    }

    private func dayArrow(_ systemName: String, label: String, action: @escaping @MainActor () async -> Void) -> some View {
        Button {
            Task { await action() }
        } label: {
            Image(systemName: systemName)
                .font(.body.weight(.semibold))
                .foregroundStyle(AppColor.accentBlueDeep)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
    }

    // MARK: - Week strip

    private var weekStrip: some View {
        VStack(spacing: AppSpace.half) {
            HStack(spacing: 0) {
                weekArrow("chevron.left", label: "Previous week") { await model.showPreviousWeek() }
                Text(StaffDiarySelector.weekTitle(model.monday))
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(AppColor.textSecondary)
                    .frame(maxWidth: .infinity)
                weekArrow("chevron.right", label: "Next week") { await model.showNextWeek() }
            }
            HStack(spacing: AppSpace.half) {
                ForEach(model.strip) { day in
                    stripButton(day)
                }
            }
        }
        .gesture(weekSwipe)
    }

    private func weekArrow(_ systemName: String, label: String, action: @escaping @MainActor () async -> Void) -> some View {
        Button {
            Task { await action() }
        } label: {
            Image(systemName: systemName)
                .font(.footnote.weight(.bold))
                .foregroundStyle(AppColor.textSecondary)
                .frame(width: 44, height: 32)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
    }

    private func stripButton(_ day: StaffDiaryStripDay) -> some View {
        let selected = day.date == model.date
        return Button {
            Task { await model.show(day.date) }
        } label: {
            VStack(spacing: 2) {
                Text(day.weekday)
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(day.isOpen ? AppColor.textSecondary : AppColor.textSecondary.opacity(0.8))
                Text(day.dayNumber)
                    .font(.headline.monospacedDigit())
                    .foregroundStyle(AppColor.textPrimary)
                Text(day.countText.isEmpty ? " " : day.countText)
                    .font(.caption2.weight(.semibold).monospacedDigit())
                    .foregroundStyle(AppColor.textSecondary)
            }
            .dynamicTypeSize(...DynamicTypeSize.accessibility1)
            .frame(maxWidth: .infinity, minHeight: 56)
            .background(
                RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)
                    .fill(selected ? AppColor.accentBlue.opacity(0.18) : (day.isOpen ? AppColor.surfaceRaised : Color.clear))
            )
            .overlay(
                RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)
                    .strokeBorder(selected ? AppColor.accentBlueDeep : AppColor.separator, lineWidth: selected ? 2 : 1)
            )
            .overlay(alignment: .bottom) {
                if day.isToday {
                    Capsule()
                        .fill(AppColor.actionYellow)
                        .frame(width: 18, height: 4)
                        .padding(.bottom, 3)
                        .accessibilityHidden(true)
                }
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(day.accessibilityLabel)
        .accessibilityAddTraits(.isButton)
        .accessibilityAddTraits(selected ? .isSelected : [])
    }

    // MARK: - Swipes

    /// Swipe the day left or right to move a day. VoiceOver and Switch Control use the
    /// arrows in the header instead.
    private var daySwipe: some Gesture {
        DragGesture(minimumDistance: 24)
            .onEnded { value in
                guard let direction = Self.swipeDirection(value) else { return }
                Task {
                    if direction > 0 { await model.showPreviousDay() } else { await model.showNextDay() }
                }
            }
    }

    private var weekSwipe: some Gesture {
        DragGesture(minimumDistance: 24)
            .onEnded { value in
                guard let direction = Self.swipeDirection(value) else { return }
                Task {
                    if direction > 0 { await model.showPreviousWeek() } else { await model.showNextWeek() }
                }
            }
    }

    /// +1 for a swipe to the right, -1 to the left, nil when it was mostly a scroll.
    private static func swipeDirection(_ value: DragGesture.Value) -> Int? {
        let width = value.translation.width
        let height = value.translation.height
        guard abs(width) > 70, abs(width) > abs(height) * 1.6 else { return nil }
        return width > 0 ? 1 : -1
    }

    // MARK: - Content

    @ViewBuilder
    private var content: some View {
        switch model.state {
        case .loading:
            ProgressView()
                .tint(AppColor.textPrimary)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.vertical, AppSpace.s2)
                .accessibilityLabel("Loading the week")
        case .failed:
            VStack(alignment: .leading, spacing: AppSpace.s1_5) {
                ErrorNote(message: "We couldn't load the diary. Check your connection and try again.")
                PrimaryButton(title: "Try again") {
                    Task { await model.load() }
                }
            }
        case .loaded(let day):
            loaded(day)
        }
    }

    @ViewBuilder
    private func loaded(_ day: StaffDiaryDay) -> some View {
        if model.isStale {
            staleNote
        }
        if day.settingsUnreadable {
            notice("Some of this day's settings couldn't be read, so a blocked seat may show as free. The website shows them.", tone: .warning)
        }
        if !day.isOpen && !day.hasBookings {
            VStack(alignment: .leading, spacing: AppSpace.s1) {
                HeroTitle(text: "Salon closed.")
                Text("No dogs booked.")
                    .font(.body)
                    .foregroundStyle(AppColor.textSecondary)
            }
            .padding(.top, AppSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
        } else {
            Text(StaffDiarySelector.summary(day))
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(AppColor.textSecondary)
                .frame(maxWidth: .infinity, alignment: .leading)
            if !day.isOpen {
                notice("The salon is closed on this day, but these bookings are still on it.", tone: .warning)
            }
            ForEach(Array(day.closures.enumerated()), id: \.offset) { _, closure in
                notice(StaffDiarySelector.closureText(closure), tone: .info)
            }
            ForEach(day.slots) { slot in
                if slot.isNow {
                    nowLine
                }
                slotRow(slot)
                    .id(slot.time)
            }
            if !day.otherTimes.isEmpty {
                SectionLabel(text: "Other times")
                    .padding(.top, AppSpace.s1)
                ForEach(day.otherTimes) { item in
                    card(item)
                }
            }
        }
        if !day.released.isEmpty {
            releasedSection(day.released)
        }
    }

    private var staleNote: some View {
        HStack(alignment: .firstTextBaseline, spacing: AppSpace.s1) {
            Text(staleText)
                .font(.subheadline)
                .foregroundStyle(AppColor.warning)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
            Button("Try again") { Task { await model.load() } }
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(AppColor.accentBlueDeep)
                .frame(minHeight: 44)
        }
        .padding(.horizontal, AppSpace.s1_5)
        .background(AppColor.warningSoft, in: RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous))
    }

    private var staleText: String {
        guard let readAt = model.readAt else { return "Couldn't refresh. This may be out of date." }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = StaffDayStack.london
        formatter.dateFormat = "HH:mm"
        return "Couldn't refresh. Showing the diary as it was at \(formatter.string(from: readAt))."
    }

    private enum NoticeTone { case info, warning }

    private func notice(_ text: String, tone: NoticeTone) -> some View {
        Text(text)
            .font(.subheadline)
            .foregroundStyle(tone == .warning ? AppColor.warning : AppColor.textPrimary)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(AppSpace.s1_5)
            .background(
                tone == .warning ? AppColor.warningSoft : AppColor.surfaceRaised,
                in: RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)
            )
            .overlay(
                RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)
                    .strokeBorder(AppColor.separator, lineWidth: 1)
            )
    }

    private var nowLine: some View {
        HStack(spacing: AppSpace.half) {
            Text("Now")
                .font(.caption2.weight(.bold))
                .foregroundStyle(AppColor.destructive)
            Rectangle()
                .fill(AppColor.destructive)
                .frame(height: 2)
        }
        .accessibilityHidden(true)
    }

    // MARK: - Slots and seats

    private func slotRow(_ slot: StaffDiarySlot) -> some View {
        HStack(alignment: .top, spacing: AppSpace.s1) {
            VStack(alignment: .leading, spacing: 2) {
                Text(slot.time)
                    .font(.subheadline.weight(.bold).monospacedDigit())
                    .foregroundStyle(slot.isPast ? AppColor.textSecondary : AppColor.textPrimary)
                Text(slot.seatWord)
                    .font(.caption2.weight(.semibold))
                    .foregroundStyle(AppColor.textSecondary)
                if slot.isExtra {
                    Text("Extra")
                        .font(.caption2.weight(.bold))
                        .foregroundStyle(AppColor.accentBlueDeep)
                }
            }
            .frame(width: 60, alignment: .leading)
            .padding(.top, AppSpace.s1)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(StaffDiarySelector.accessibilityLabel(slot))
            .accessibilityAddTraits(.isHeader)

            VStack(spacing: AppSpace.half) {
                ForEach(slot.items) { item in
                    card(item)
                }
                let others = slot.seats.filter { if case .booking = $0 { false } else { true } }
                if !others.isEmpty {
                    HStack(spacing: AppSpace.half) {
                        ForEach(Array(others.enumerated()), id: \.offset) { _, seat in
                            seatCell(seat, past: slot.isPast)
                        }
                    }
                }
            }
        }
        .padding(.vertical, AppSpace.half)
    }

    @ViewBuilder
    private func seatCell(_ seat: StaffDiarySeat, past: Bool) -> some View {
        let text = StaffDiarySelector.seatText(seat)
        switch seat {
        case .free:
            Text(text)
                .font(.footnote.weight(.semibold))
                .foregroundStyle(past ? AppColor.textSecondary : AppColor.success)
                .frame(maxWidth: .infinity, minHeight: 44)
                .overlay(
                    RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)
                        .strokeBorder(AppColor.separator, style: StrokeStyle(lineWidth: 1.5, dash: [5, 4]))
                )
                .accessibilityLabel(text)
        case .reserved:
            Text(text)
                .font(.footnote)
                .foregroundStyle(AppColor.textSecondary)
                .lineLimit(1)
                .frame(maxWidth: .infinity, minHeight: 44)
                .background(AppColor.separator.opacity(0.35), in: RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous))
                .accessibilityLabel("Second seat for \(text)")
        case .blocked:
            Text(text)
                .font(.footnote.weight(.semibold))
                .foregroundStyle(AppColor.textSecondary)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
                .frame(maxWidth: .infinity, minHeight: 44)
                .background(HatchedFill().clipShape(RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)))
                .overlay(
                    RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)
                        .strokeBorder(AppColor.separator, lineWidth: 1)
                )
                .accessibilityLabel(text)
        case .booking:
            EmptyView()
        }
    }

    private func card(_ item: StaffDiaryItem) -> some View {
        let row = item.row
        let actions = model.canWrite ? StaffDayActions.legalActions(for: row) : []
        return Button {
            open(row.id)
        } label: {
            StaffDiaryCard(item: item, busy: model.actions.isBusy(row.id))
                .overlay {
                    if isPaired && selectedID == row.id {
                        RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
                            .strokeBorder(AppColor.accentBlueDeep, lineWidth: 3)
                    }
                }
        }
        .buttonStyle(.plain)
        .contextMenu {
            ForEach(actions) { action in
                Button(role: action.id == .didntShow ? .destructive : nil) {
                    request(action, on: row)
                } label: {
                    Text(action.label)
                }
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(StaffDiaryCard.accessibilityLabel(item))
        .accessibilityHint(actions.isEmpty && row.stage != .ready ? "Shows the details" : "Shows details and actions")
        .accessibilityAddTraits(.isButton)
        .accessibilityActions {
            ForEach(actions) { action in
                Button(action.label) {
                    request(action, on: row)
                }
            }
        }
    }

    private func releasedSection(_ rows: [StaffDayRow]) -> some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            Button {
                showingReleased.toggle()
            } label: {
                HStack {
                    Text(showingReleased ? "Hide cancelled and no-shows" : "Show \(rows.count) cancelled or no-show")
                        .font(.subheadline.weight(.semibold))
                    Spacer()
                    Image(systemName: showingReleased ? "chevron.up" : "chevron.down")
                        .accessibilityHidden(true)
                }
                .foregroundStyle(AppColor.accentBlueDeep)
                .frame(minHeight: 44)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            if showingReleased {
                ForEach(rows) { row in
                    Button {
                        open(row.id)
                    } label: {
                        StaffDayRowView(row: row, busy: model.actions.isBusy(row.id))
                            .opacity(StaffStatusPalette.cancelledCardOpacity)
                    }
                    .buttonStyle(.plain)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(StaffDaySelector.accessibilityLabel(row))
                    .accessibilityHint("Shows the details")
                    .accessibilityAddTraits(.isButton)
                }
            }
        }
        .padding(.top, AppSpace.s1)
    }

    // MARK: - Actions

    private func open(_ id: String) {
        model.prepareActions()
        selectedID = id
    }

    /// A card's menu or VoiceOver action. "Didn't show" asks first; the rest run at once.
    private func request(_ action: StaffBookingAction, on row: StaffDayRow) {
        model.prepareActions()
        if action.id == .didntShow {
            pendingDidntShow = row
        } else {
            Task { await model.actions.perform(action.id, on: row) }
        }
    }

    private func presentQueuedCollectionPromptIfReady() {
        // With a pane there is no detail sheet to wait for.
        guard selectedID == nil || isPaired, presentedPrompt == nil else { return }
        presentedPrompt = model.actions.takeCollectionPrompt()
    }

    /// Opening on today: bring the slot holding now into view, once per day shown.
    private func scrollToNowIfNeeded(_ proxy: ScrollViewProxy) {
        guard case .loaded(let day) = model.state, scrolledFor != day.date else { return }
        scrolledFor = day.date
        guard let now = day.nowSlot else { return }
        withAnimation(reduceMotion ? nil : .easeInOut(duration: 0.25)) {
            proxy.scrollTo(now, anchor: .top)
        }
    }
}

// MARK: - The appointment card

/// One dog in its seat: status edge and word, name, size, breed and service, owner,
/// and the one money or timing fact that matters most.
struct StaffDiaryCard: View {
    let item: StaffDiaryItem
    var busy = false
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    private var row: StaffDayRow { item.row }

    var body: some View {
        let tone = row.tone
        HStack(spacing: 0) {
            Rectangle()
                .fill(Color(hex: tone.edge))
                .frame(width: row.readyOverdue ? 6 : 4)
            VStack(alignment: .leading, spacing: AppSpace.half) {
                let layout = dynamicTypeSize.isAccessibilitySize
                    ? AnyLayout(VStackLayout(alignment: .leading, spacing: AppSpace.half))
                    : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: AppSpace.s1))
                layout {
                    Text(StaffDaySelector.dogName(row.booking))
                        .font(.headline)
                        .foregroundStyle(Color(hex: tone.ink))
                        .lineLimit(dynamicTypeSize.isAccessibilitySize ? nil : 1)
                    if let size = Self.sizeText(row.booking.size) {
                        Text(size)
                            .font(.caption2.weight(.bold))
                            .foregroundStyle(size == "Large" ? Color.white : AppColor.textPrimary)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 2)
                            .background(
                                size == "Large" ? AppColor.dashNavy : AppColor.separator,
                                in: RoundedRectangle(cornerRadius: AppRadius.chip, style: .continuous)
                            )
                            .fixedSize()
                    }
                    if !dynamicTypeSize.isAccessibilitySize { Spacer(minLength: AppSpace.half) }
                    if busy {
                        ProgressView().tint(Color(hex: tone.ink))
                    } else {
                        StaffStatusPill(tone: tone)
                    }
                }
                HStack(spacing: AppSpace.s1) {
                    if !row.safety.isEmpty {
                        Image(systemName: "exclamationmark.triangle.fill")
                            .font(.footnote.weight(.bold))
                            .foregroundStyle(Color(hex: tone.ink))
                            .accessibilityHidden(true)
                    }
                    Text(StaffDaySelector.detailLine(row))
                        .font(.footnote)
                        .foregroundStyle(Color(hex: tone.meta))
                        .lineLimit(dynamicTypeSize.isAccessibilitySize ? nil : 1)
                    Spacer(minLength: 0)
                    if let fact = Self.trailingFact(item) {
                        Text(fact)
                            .font(.footnote.weight(.semibold).monospacedDigit())
                            .foregroundStyle(Color(hex: tone.ink))
                            .lineLimit(1)
                            .fixedSize()
                    }
                }
                if let group = StaffDiarySelector.groupText(item) {
                    Label("Dog \(group) in this visit", systemImage: "pawprint.fill")
                        .font(.caption)
                        .foregroundStyle(Color(hex: tone.meta))
                }
            }
            .padding(.vertical, AppSpace.s1)
            .padding(.horizontal, AppSpace.s1_5)
        }
        .frame(maxWidth: .infinity, minHeight: 60, alignment: .leading)
        .background(Color(hex: tone.tint))
        .clipShape(RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous).strokeBorder(AppColor.separator, lineWidth: 1))
        .contentShape(RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous))
    }

    /// "Large" and "Medium" get a chip; small is the norm and gets none.
    static func sizeText(_ size: String) -> String? {
        switch size.lowercased() {
        case "large": "Large"
        case "medium": "Medium"
        default: nil
        }
    }

    /// The timing line on today, else money: owed when ready, unpaid once gone home.
    static func trailingFact(_ item: StaffDiaryItem) -> String? {
        let row = item.row
        if let timing = row.timing { return timing }
        if row.amountDue > 0 {
            if row.stage == .ready { return "\(StaffCheckout.money(row.amountDue)) due" }
            if row.stage == .collected { return "\(StaffCheckout.money(row.amountDue)) unpaid" }
        }
        return nil
    }

    static func accessibilityLabel(_ item: StaffDiaryItem) -> String {
        var parts = [StaffDaySelector.accessibilityLabel(item.row)]
        if let size = sizeText(item.row.booking.size) { parts.append("\(size) dog") }
        if item.row.stage == .collected && item.row.amountDue > 0 {
            parts.append("\(StaffCheckout.money(item.row.amountDue)) unpaid")
        }
        if let group = StaffDiarySelector.groupText(item) { parts.append("Dog \(group) in this visit") }
        return parts.joined(separator: ". ")
    }
}

/// Diagonal hatching for a seat that cannot be booked, drawn in the separator colour.
private struct HatchedFill: View {
    var body: some View {
        Canvas { context, size in
            context.fill(Path(CGRect(origin: .zero, size: size)), with: .color(AppColor.separator.opacity(0.25)))
            var path = Path()
            var x: CGFloat = -size.height
            while x < size.width {
                path.move(to: CGPoint(x: x, y: size.height))
                path.addLine(to: CGPoint(x: x + size.height, y: 0))
                x += 8
            }
            context.stroke(path, with: .color(AppColor.separator), lineWidth: 1)
        }
        .accessibilityHidden(true)
    }
}

#Preview("Diary") {
    StaffDiaryView(client: nil)
}
