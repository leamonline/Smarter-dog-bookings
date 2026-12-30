import SwiftUI
import UIKit

struct StaffDateJump: Equatable, Sendable {
    let id = UUID()
    let date: String?
}

private struct StaffDateJumpKey: EnvironmentKey {
    static let defaultValue: StaffDateJump? = nil
}

extension EnvironmentValues {
    var staffDateJump: StaffDateJump? {
        get { self[StaffDateJumpKey.self] }
        set { self[StaffDateJumpKey.self] = newValue }
    }
}

/// Staff Today: the day's dogs in appointment order, with legal salon-floor status
/// moves, one-tap Undo, opt-in Ready-for-collection messaging and live Realtime
/// updates. Mirrors the staff website's Today stack (`StaffDayStack` + `StaffDayActions`).
struct StaffTodayView: View {
    @State private var model: StaffTodayModel
    @State private var selectedID: String?
    @State private var presentedPrompt: StaffCollectionPrompt?
    @State private var showingCalendar = false
    @State private var handledJump: UUID?
    @State private var selectedCollectedID: String?
    /// True while the screen is split into two columns, with the open booking on the right.
    @State private var isPaired = false
    /// Set when staff ask for "Didn't show" from a card's menu or VoiceOver action.
    /// The move waits for the alert, because Undo cannot switch a deposit tag back off.
    @State private var pendingDidntShow: StaffDayRow?
    /// What the detail sheets need to open to just under the calendar button: where the
    /// scroll view starts on screen and how tall the calendar row is. Neither moves when
    /// the list scrolls, so the sheet opens the same way wherever staff have scrolled to.
    @State private var availableHeight: CGFloat = 0
    @State private var calendarRowHeight: CGFloat = 0
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.staffDateJump) private var dateJump
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    /// `clock` is the real time in the app. Debug sample mode pins it so the made-up
    /// day reads like a working morning whenever it is opened.
    init(
        client: StaffDayClient? = SupabaseStaffDayClient.shared,
        terminal: StaffTerminalClient? = nil,
        clock: @escaping @Sendable () -> Date = { Date() }
    ) {
        _model = State(initialValue: StaffTodayModel(client: client, terminal: terminal, clock: clock))
    }

    var body: some View {
        VStack(spacing: 0) {
            StaffBrandBar()
                .padding(.horizontal, AppSpace.s2)
                .padding(.top, AppSpace.s1)
            ScreenPairReader { paired in
                MasterDetailPair {
                    UpperPaneReader { separated in
                    ReadingScroll {
                        VStack(alignment: .leading, spacing: AppSpace.s1_5) {
                            if !separated {
                                header
                                    .padding(.horizontal, AppSpace.s2)
                            }
                            LazyVStack(alignment: .leading, spacing: AppSpace.s1_5) {
                                content
                            }
                            .padding(.horizontal, AppSpace.s2)
                        }
                        .padding(.vertical, AppSpace.s2)
                    }
                    // The floating tab bar sits over the bottom of a split screen.
                    .contentMargins(.bottom, paired ? 72 : 0, for: .scrollContent)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { availableHeight = $0 }
                    .refreshable { await model.load() }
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
                        StaffRowDetail(row: row, model: model, detentHeight: sheetDetentHeight) {
                            selectedID = nil
                        }
                    }
                }
            }
        }
        .background(AppColor.surface.ignoresSafeArea())
        .safeAreaInset(edge: .bottom, spacing: 0) {
            if let banner = model.banner {
                ActionPane { StaffBannerView(
                    banner: banner,
                    onUndo: { undo in Task { await model.performUndo(undo) } },
                    onRetry: { retry in Task { await model.retry(retry) } },
                    onDismiss: { model.dismissBanner() }
                ) }
                .padding(.horizontal, AppSpace.s2)
                .padding(.bottom, AppSpace.s1)
                .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.2), value: model.banner?.id)
        .adaptiveScreen(paired: true) {
            ReadingScroll {
                header
                    .padding(.horizontal, AppSpace.s2)
                    .padding(.vertical, AppSpace.s2)
            }
        }
        .sheet(item: $presentedPrompt, onDismiss: presentQueuedCollectionPromptIfReady) { prompt in
            StaffCollectionNoticeSheet(prompt: prompt, client: model.client, attempts: model.collectionAttempts)
        }
        .sheet(isPresented: Binding(
            get: { selectedCollectedID != nil },
            set: { if !$0 { selectedCollectedID = nil } }
        )) {
            if case .loaded(let snapshot) = model.state,
               let id = selectedCollectedID,
               let item = snapshot.collectedRows.first(where: { $0.id == id }) {
                StaffCollectedDetail(item: item, model: model, detentHeight: sheetDetentHeight) {
                    selectedCollectedID = nil
                }
            }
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
                Task { await model.perform(.didntShow, on: row) }
            }
            Button("Cancel", role: .cancel) {}
        } message: { _ in
            Text(StaffDidntShowWarning.message)
        }
        .task {
            if dateJump == nil || dateJump?.id == handledJump {
                await model.load()
            }
        }
        .task(id: dateJump?.id) {
            // Each jump is made once; coming back to the tab keeps the day staff moved to.
            guard let jump = dateJump, jump.id != handledJump else { return }
            handledJump = jump.id
            if let date = jump.date {
                await model.show(date)
            } else {
                await model.showToday()
            }
        }
        // ST-10: a colleague's change on another till appears without manual refresh.
        .task { await model.listenForRealtimeUpdates() }
        // Is the counter card Terminal switched on? Until it answers, Card is a manual record.
        .task { await model.checkTerminal() }
        // Coming back to the app: the salon may have moved on.
        .onChange(of: scenePhase) { _, phase in
            if phase == .active {
                Task { await model.load() }
                Task { await model.refreshTerminal() }
            }
        }
        // A late card or mismatch may leave the booking untouched. A bookings
        // subscription alone cannot surface those changes.
        .task(id: model.date) {
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(30))
                guard !Task.isCancelled else { return }
                model.tick()
                if scenePhase == .active { await model.refreshReviews() }
            }
        }
        // Present the collection prompt immediately when no detail sheet is up;
        // otherwise `onDismiss` of the detail sheet presents it without conflict.
        .onChange(of: model.collectionPrompt) { _, _ in
            presentQueuedCollectionPromptIfReady()
        }
        // Announce outcomes to VoiceOver and trigger subtle native haptics.
        .onChange(of: model.lastFeedback) { _, event in
            guard let event else { return }
            UIAccessibility.post(notification: .announcement, argument: event.announcement)
        }
        .sensoryFeedback(trigger: model.lastFeedback) { _, event in
            guard let event else { return nil }
            switch event.kind {
            case .success: return .success
            case .warning: return .warning
            case .error: return .error
            }
        }
    }

    // Measure this scene's viewport, including Split View changes.
    private var sheetDetentHeight: CGFloat? {
        let available = availableHeight - AppSpace.s2 - calendarRowHeight - AppSpace.s1 - Self.floatingSheetInset
        guard calendarRowHeight > 0, available >= 320 else { return nil }
        return available
    }

    /// Floating sheets stop about this far above the bottom of the window, so the detent
    /// is shortened by it to keep the top edge clear of the calendar tile.
    private static let floatingSheetInset: CGFloat = 10

    /// A card's menu or VoiceOver action. "Didn't show" asks first; the rest run at once.
    private func request(_ action: StaffBookingAction, on row: StaffDayRow) {
        if action.id == .didntShow {
            pendingDidntShow = row
        } else {
            Task { await model.perform(action.id, on: row) }
        }
    }

    /// The booking staff have open, while it is still on the day's stack.
    private var openRow: StaffDayRow? {
        selectedID.flatMap { model.row(id: $0) }
    }

    /// The right-hand pane: the open booking, or the day when none is open.
    @ViewBuilder
    private var detailPane: some View {
        if let row = openRow {
            StaffRowDetail(row: row, model: model, detentHeight: nil, presentation: .pane) {
                selectedID = nil
            }
            .id(row.id)
        } else {
            StaffDaySummaryPane(
                title: StaffTodayLayout.title(model.date, isToday: model.isShowingToday),
                snapshot: loadedSnapshot
            )
        }
    }

    private var loadedSnapshot: StaffDaySnapshot? {
        if case .loaded(let snapshot) = model.state { snapshot } else { nil }
    }

    private func presentQueuedCollectionPromptIfReady() {
        // With a pane there is no detail sheet to wait for.
        guard selectedID == nil || isPaired, presentedPrompt == nil else { return }
        presentedPrompt = model.takeCollectionPrompt()
    }

    // MARK: - Header

    /// A large title on the left ("Today", or the weekday on another day, with the date
    /// above it) and the day controls grouped on the right: back, a calendar, forward.
    /// Under it, the Health-style summary cards, once there is something to count.
    private var header: some View {
        let title = StaffTodayLayout.title(model.date, isToday: model.isShowingToday)
        let titleRow = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: AppSpace.s1))
            : AnyLayout(HStackLayout(alignment: .bottom, spacing: AppSpace.s1_5))
        return VStack(alignment: .leading, spacing: AppSpace.s2) {
            titleRow {
                VStack(alignment: .leading, spacing: 0) {
                    if !title.subtitle.isEmpty {
                        Text(title.subtitle)
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(AppColor.textSecondary)
                    }
                    Text(title.title)
                        .appHeading(.largeTitle)
                        .foregroundStyle(AppColor.textPrimary)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(StaffDaySelector.headerDateText(model.date, isToday: model.isShowingToday))
                .accessibilityAddTraits(.isHeader)
                dayControls
            }
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { calendarRowHeight = $0 }

            if case .loaded(let snapshot) = model.state {
                if !snapshot.isOpen {
                    Text("Salon closed")
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(AppColor.textSecondary)
                        .padding(.horizontal, AppSpace.s1)
                        .padding(.vertical, 2)
                        .background(AppColor.separator.opacity(0.5), in: Capsule())
                }
                summaryCards(snapshot)
                if let breakdown = snapshot.takings?.breakdown, !breakdown.isEmpty {
                    Text(breakdown)
                        .font(.footnote.monospacedDigit())
                        .foregroundStyle(AppColor.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .sheet(isPresented: $showingCalendar) {
            StaffCalendarSheet(
                selectedISO: model.date,
                onToday: { Task { await model.showToday() } },
                onPick: { iso in Task { await model.showDate(iso) } }
            )
        }
    }

    /// Back, calendar, forward: one rounded group, so it reads as one control.
    private var dayControls: some View {
        HStack(spacing: 0) {
            Button {
                Task { await model.showPreviousDay() }
            } label: {
                dayControlIcon("chevron.left", tint: AppColor.textPrimary)
            }
            .accessibilityLabel("Previous day")
            Divider().frame(height: 24).overlay(AppColor.separator)
            Button {
                showingCalendar = true
            } label: {
                dayControlIcon("calendar", tint: AppColor.accentBlueDeep)
            }
            .accessibilityLabel("Choose a date")
            .accessibilityHint("Opens a calendar with a Today button")
            Divider().frame(height: 24).overlay(AppColor.separator)
            Button {
                Task { await model.showNextDay() }
            } label: {
                dayControlIcon("chevron.right", tint: AppColor.textPrimary)
            }
            .accessibilityLabel("Next day")
        }
        .buttonStyle(.plain)
        .background(AppColor.surfaceRaised, in: Capsule())
        .overlay(Capsule().strokeBorder(AppColor.separator, lineWidth: 1))
        .fixedSize()
    }

    private func dayControlIcon(_ systemName: String, tint: Color) -> some View {
        Image(systemName: systemName)
            .font(.body.weight(.semibold))
            .foregroundStyle(tint)
            .frame(width: 44, height: 44)
            .contentShape(Rectangle())
    }

    /// Headline numbers, Health style. They are not buttons, so they carry no chevron
    /// and no shadow: only what can be tapped looks tappable.
    private func summaryCards(_ snapshot: StaffDaySnapshot) -> some View {
        let summary = StaffTodayLayout.summary(snapshot)
        let columns = dynamicTypeSize.isAccessibilitySize
            ? [GridItem(.flexible())]
            : [GridItem(.flexible(), spacing: AppSpace.s1), GridItem(.flexible(), spacing: AppSpace.s1)]
        let arrived = StaffStatusPalette.tones["arrived"]?.meta ?? ""
        let ready = StaffStatusPalette.tones["ready"]?.meta ?? ""
        return LazyVGrid(columns: columns, alignment: .leading, spacing: AppSpace.s1) {
            StaffSummaryCard(label: summary.goneHome > 0 ? "Dogs · \(summary.goneHome) gone home" : "Dogs booked", value: "\(summary.dogs)", tint: AppColor.textSecondary)
            StaffSummaryCard(label: "In the salon", value: "\(summary.inSalon)", tint: Color(hex: arrived))
            StaffSummaryCard(label: "Ready to collect", value: "\(summary.ready)", tint: Color(hex: ready))
            StaffSummaryCard(label: "Receipts · London day", value: summary.takingsText, tint: AppColor.textSecondary)
        }
    }

    // MARK: - Content

    @ViewBuilder
    private var content: some View {
        if model.reviewListUnavailable {
            ErrorNote(message: "Terminal reviews unavailable. Refresh before taking payment.")
        }
        if !model.pendingReviews.isEmpty {
            SectionLabel(text: "Needs attention · All dates")
            ForEach(model.pendingReviews) { item in
                StaffReviewCard(item: item, model: model)
            }
        }
        switch model.state {
        case .loading:
            ProgressView()
                .tint(AppColor.textPrimary)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.vertical, AppSpace.s2)
                .accessibilityLabel("Loading the day")
        case .failed:
            VStack(alignment: .leading, spacing: AppSpace.s1_5) {
                ErrorNote(message: "We couldn't load this day. Check your connection and try again.")
                PrimaryButton(title: "Try again") {
                    Task { await model.load() }
                }
            }
        case .loaded(let snapshot):
            if snapshot.rows.isEmpty {
                emptyDay(snapshot)
            } else {
                // One list, Reminders style: every dog in appointment order, one row each.
                StaffListSection(title: "Dogs", trailing: toGoText(snapshot)) {
                    ForEach(Array(snapshot.rows.enumerated()), id: \.element.id) { index, row in
                        if index > 0 { StaffListDivider() }
                        dogRow(model.displayRow(row))
                    }
                }
            }
            if !snapshot.collectedRows.isEmpty {
                // Finished work: the same rows, ticked and quieter. A tap opens a receipt.
                StaffListSection(title: "Collected", trailing: "By appointment", quiet: true) {
                    ForEach(Array(snapshot.collectedRows.enumerated()), id: \.element.id) { index, item in
                        if index > 0 { StaffListDivider() }
                        Button {
                            selectedCollectedID = item.id
                        } label: {
                            StaffCollectedRowView(item: item)
                        }
                        .buttonStyle(StaffRowPressStyle())
                        .accessibilityHint("Shows the receipt")
                    }
                }
            }
            if !snapshot.cancelled.isEmpty {
                // Nothing is waiting on these, so they are quiet. The word still says Cancelled.
                StaffListSection(title: "Cancelled", trailing: nil, quiet: true) {
                    ForEach(Array(snapshot.cancelled.enumerated()), id: \.element.id) { index, row in
                        if index > 0 { StaffListDivider() }
                        dogRow(row, quiet: true)
                    }
                }
            }
        }
    }

    private func toGoText(_ snapshot: StaffDaySnapshot) -> String? {
        let toGo = StaffTodayLayout.toGo(snapshot)
        return toGo > 0 ? "\(toGo) to go" : nil
    }

    /// One dog. The circle does the next step (Check in, Mark ready, or opens check-out);
    /// the rest of the row, with its chevron, opens the dog. A long press still lists
    /// every legal move, and VoiceOver offers them as actions.
    private func dogRow(_ row: StaffDayRow, quiet: Bool = false) -> some View {
        let actions = model.canWrite ? StaffDayActions.legalActions(for: row) : []
        let circle = quiet ? nil : StaffTodayLayout.circleAction(for: row, canWrite: model.canWrite)
        let name = StaffDaySelector.dogName(row.booking)
        return HStack(spacing: 0) {
            StaffRowCircle(
                // Cancelled rows carry the Booked stage, so the quiet list marks them itself.
                mark: quiet ? .off : StaffTodayLayout.mark(for: row.stage),
                tone: row.tone,
                busy: model.isBusy(row.id),
                label: circle.map { StaffTodayLayout.circleLabel($0, dogName: name) },
                action: circle.map { action -> () -> Void in { runCircle(action, on: row) } }
            )
            Button {
                selectedID = row.id
            } label: {
                StaffTodayRowView(row: row, quiet: quiet)
                    .overlay {
                        if isPaired && selectedID == row.id {
                            RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
                                .strokeBorder(AppColor.accentBlueDeep, lineWidth: 3)
                        }
                    }
            }
            .buttonStyle(StaffRowPressStyle())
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
            .accessibilityLabel(StaffDaySelector.accessibilityLabel(row))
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
    }

    private func runCircle(_ action: StaffTodayLayout.CircleAction, on row: StaffDayRow) {
        switch action {
        case .openCheckout:
            selectedID = row.id
        case .move(let kind):
            Task { await model.perform(kind, on: row) }
        }
    }

    /// A confirmed empty day only. A failed read never lands here.
    @ViewBuilder
    private func emptyDay(_ snapshot: StaffDaySnapshot) -> some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            if snapshot.goneHome > 0 {
                HeroTitle(text: "All groomed.")
                Text(snapshot.goneHome == 1 ? "1 dog has gone home." : "\(snapshot.goneHome) dogs have gone home.")
                    .font(.body)
                    .foregroundStyle(AppColor.textSecondary)
            } else if !snapshot.isOpen {
                HeroTitle(text: "Salon closed.")
                Text("No dogs booked.")
                    .font(.body)
                    .foregroundStyle(AppColor.textSecondary)
            } else {
                HeroTitle(text: "Nothing booked.")
                HandwrittenLine(text: "Blue skies.")
            }
        }
        .padding(.top, AppSpace.s2)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// MARK: - Month sheet

/// A month view for jumping to any date. The big Today button is first, so the way
/// home is one tap from anywhere. Choosing a day jumps there and closes the sheet.
struct StaffCalendarSheet: View {
    let selectedISO: String
    let onToday: () -> Void
    let onPick: (String) -> Void

    @State private var selection: Date
    @Environment(\.dismiss) private var dismiss

    init(selectedISO: String, onToday: @escaping () -> Void, onPick: @escaping (String) -> Void) {
        self.selectedISO = selectedISO
        self.onToday = onToday
        self.onPick = onPick
        _selection = State(initialValue: StaffDaySelector.pickerDate(selectedISO))
    }

    /// The picker works in UTC and en_GB (weeks start on Monday) so the day the
    /// salon sees is the day it shows, whatever the phone's time zone is.
    private var pickerCalendar: Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        calendar.locale = Locale(identifier: "en_GB")
        calendar.firstWeekday = 2
        return calendar
    }

    var body: some View {
        ReadingScroll {
            VStack(spacing: AppSpace.s2) {
                PrimaryButton(title: "Today") {
                    onToday()
                    dismiss()
                }
                DatePicker("Choose a date", selection: $selection, displayedComponents: .date)
                    .datePickerStyle(.graphical)
                    .labelsHidden()
                    .tint(AppColor.accentBlueDeep)
                    .environment(\.calendar, pickerCalendar)
                    .environment(\.timeZone, TimeZone(secondsFromGMT: 0)!)
                    .environment(\.locale, Locale(identifier: "en_GB"))
                Button("Close") { dismiss() }
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(AppColor.accentBlueDeep)
                    .frame(minHeight: 44)
            }
            .padding(AppSpace.s2)
            .frame(maxWidth: 560)
            .frame(maxWidth: .infinity)
        }
        .adaptiveScreen()
        .background(AppColor.surface.ignoresSafeArea())
        .onChange(of: selection) { _, picked in
            let iso = StaffDaySelector.iso(fromPickerDate: picked)
            guard iso != selectedISO else { return }
            onPick(iso)
            dismiss()
        }
        .presentationDetents([.fraction(0.64), .large])
        .presentationDragIndicator(.visible)
    }
}

// MARK: - Outcome / Undo banner

struct StaffBannerView: View {
    let banner: StaffBanner
    let onUndo: (StaffUndoAction) -> Void
    let onRetry: (StaffRetryAction) -> Void
    let onDismiss: () -> Void

    var body: some View {
        HStack(spacing: AppSpace.s1) {
            Text(banner.message)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(foreground)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)

            if let undo = banner.undo {
                Button("Undo") { onUndo(undo) }
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(AppColor.accentBlueDeep)
                    .frame(minWidth: 44, minHeight: 44)
            } else if let retry = banner.retry {
                Button("Retry") { onRetry(retry) }
                    .font(.subheadline.weight(.bold))
                    .foregroundStyle(AppColor.destructive)
                    .frame(minWidth: 44, minHeight: 44)
            }

            Button {
                onDismiss()
            } label: {
                Image(systemName: "xmark")
                    .font(.footnote.weight(.bold))
                    .foregroundStyle(foreground)
                    .frame(width: 44, height: 44)
            }
            .accessibilityLabel("Dismiss message")
        }
        .padding(.leading, AppSpace.s2)
        .padding(.trailing, AppSpace.half)
        .padding(.vertical, AppSpace.half)
        .background(background, in: RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
                .strokeBorder(AppColor.separator, lineWidth: 1)
        )
        .appCardShadow()
    }

    private var foreground: Color {
        switch banner.tone {
        case .success: AppColor.success
        case .info: AppColor.textPrimary
        case .error: AppColor.destructive
        }
    }

    private var background: Color {
        switch banner.tone {
        case .success: AppColor.successSoft
        case .info: AppColor.surfaceRaised
        case .error: AppColor.destructiveSoft
        }
    }
}

// MARK: - The Today list

/// One headline number, Health style. Not a button, so it has no chevron or shadow.
private struct StaffSummaryCard: View {
    let label: String
    let value: String
    let tint: Color

    var body: some View {
        VStack(alignment: .leading, spacing: AppSpace.half) {
            Text(label)
                .font(.footnote.weight(.semibold))
                .foregroundStyle(tint)
                .fixedSize(horizontal: false, vertical: true)
            Text(value)
                .appHeading(.title2)
                .foregroundStyle(AppColor.textPrimary)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(AppSpace.s1_5)
        .background(AppColor.surfaceRaised, in: RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
                .strokeBorder(AppColor.separator, lineWidth: 1)
        )
        .accessibilityElement(children: .combine)
    }
}

/// A titled, grouped list in one white card, as in Reminders.
private struct StaffListSection<Content: View>: View {
    let title: String
    let trailing: String?
    let quiet: Bool
    let content: Content

    init(title: String, trailing: String?, quiet: Bool = false, @ViewBuilder content: () -> Content) {
        self.title = title
        self.trailing = trailing
        self.quiet = quiet
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            HStack(alignment: .firstTextBaseline, spacing: AppSpace.s1) {
                Text(title)
                    .appHeading(.title3)
                    .foregroundStyle(quiet ? AppColor.textSecondary : AppColor.textPrimary)
                    .accessibilityAddTraits(.isHeader)
                Spacer(minLength: AppSpace.s1)
                if let trailing {
                    Text(trailing)
                        .font(.footnote)
                        .foregroundStyle(AppColor.textSecondary)
                }
            }
            .padding(.horizontal, AppSpace.half)
            VStack(spacing: 0) {
                content
            }
            .background(AppColor.surfaceRaised)
            .clipShape(RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
                    .strokeBorder(AppColor.separator, lineWidth: 1)
            )
        }
        .padding(.top, AppSpace.s1)
    }
}

/// The hairline between two rows, starting after the circle column.
private struct StaffListDivider: View {
    var body: some View {
        Divider()
            .overlay(AppColor.separator)
            .padding(.leading, StaffRowCircle.column)
    }
}

/// A row that darkens while it is pressed, so a tap visibly lands.
private struct StaffRowPressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(configuration.isPressed ? AppColor.separator.opacity(0.45) : Color.clear)
    }
}

private struct StaffCirclePressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.88 : 1)
    }
}

/// The circle at the start of a row, Reminders style. It shows where the dog is (empty:
/// not here yet; filled with a dot: in the salon; ticked: ready or collected; crossed:
/// didn't show or cancelled). With an action it is a button that does the next step;
/// without one it is only a picture, and VoiceOver skips it because the row says it all.
struct StaffRowCircle: View {
    /// The width of the circle's column, which is also its tap target.
    static let column: CGFloat = 52

    let mark: StaffTodayLayout.Mark
    let tone: StaffStatusTone
    var busy: Bool = false
    let label: String?
    let action: (() -> Void)?

    @ScaledMetric(relativeTo: .body) private var size: CGFloat = 26

    var body: some View {
        if let action, let label {
            Button(action: action) {
                face
            }
            .buttonStyle(StaffCirclePressStyle())
            .disabled(busy)
            .accessibilityLabel(label)
        } else {
            face
                .accessibilityHidden(true)
        }
    }

    private var face: some View {
        ZStack {
            if busy {
                ProgressView()
                    .tint(Color(hex: tone.ink))
            } else {
                switch mark {
                case .notHere:
                    // The meta colour, not the pale edge, so the ring clears 3:1 on white.
                    Circle()
                        .strokeBorder(Color(hex: tone.meta), lineWidth: 2)
                case .inSalon:
                    Circle()
                        .fill(Color(hex: tone.edge))
                    Circle()
                        .fill(AppColor.surfaceRaised)
                        .frame(width: size * 0.36, height: size * 0.36)
                case .ready, .collected:
                    Circle()
                        .fill(Color(hex: tone.edge))
                    Image(systemName: "checkmark")
                        .font(.system(size: size * 0.5, weight: .bold))
                        .foregroundStyle(AppColor.surfaceRaised)
                case .off:
                    Circle()
                        .strokeBorder(Color(hex: tone.edge), lineWidth: 2)
                    Image(systemName: "xmark")
                        .font(.system(size: size * 0.42, weight: .bold))
                        .foregroundStyle(Color(hex: tone.ink))
                }
            }
        }
        .frame(width: size, height: size)
        .frame(width: Self.column)
        .frame(minHeight: Self.column)
        .contentShape(Rectangle())
    }
}

/// One dog in the Today list: the name and its details on the left, the time and the
/// status word on the right, then a chevron, because the row opens the dog. The status
/// colour appears once, in the word (and the circle), not as a tinted card.
struct StaffTodayRowView: View {
    let row: StaffDayRow
    var quiet: Bool = false
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        let large = dynamicTypeSize.isAccessibilitySize
        let tone = row.tone
        let primary = quiet ? AppColor.textSecondary : AppColor.textPrimary
        let detail = StaffDaySelector.detailLine(row)
        let layout = large
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: AppSpace.half))
            : AnyLayout(HStackLayout(alignment: .center, spacing: AppSpace.s1))
        HStack(spacing: AppSpace.s1) {
            layout {
                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: AppSpace.half) {
                        Text(StaffDaySelector.dogName(row.booking))
                            .font(.headline)
                            .foregroundStyle(primary)
                            .lineLimit(large ? nil : 1)
                        if !row.safety.isEmpty {
                            // Owner's call (24 November 2026): the triangle only; the words
                            // are in the sheet and in the row's VoiceOver label.
                            Image(systemName: "exclamationmark.triangle.fill")
                                .font(.footnote.weight(.bold))
                                .foregroundStyle(AppColor.destructive)
                                .accessibilityHidden(true)
                        }
                    }
                    if !detail.isEmpty {
                        Text(detail)
                            .font(.footnote)
                            .foregroundStyle(AppColor.textSecondary)
                            .lineLimit(large ? nil : 2)
                    }
                    if !quiet, let status = StaffTodayLayout.statusLine(row) {
                        HStack(spacing: 2) {
                            if row.readyOverdue {
                                Image(systemName: "clock.fill")
                                    .accessibilityHidden(true)
                            }
                            Text(status)
                        }
                        .font(.footnote.weight(row.urgent ? .bold : .semibold))
                        .foregroundStyle(Color(hex: tone.ink))
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                VStack(alignment: large ? .leading : .trailing, spacing: 2) {
                    if let time = StaffDaySelector.timeText(row.time) {
                        Text(time)
                            .font(.subheadline.weight(.semibold).monospacedDigit())
                            .foregroundStyle(primary)
                    }
                    Text(tone.label)
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(Color(hex: tone.ink))
                }
                .fixedSize(horizontal: !large, vertical: false)
            }
            Image(systemName: "chevron.right")
                .font(.footnote.weight(.semibold))
                .foregroundStyle(AppColor.textSecondary.opacity(0.7))
                .accessibilityHidden(true)
        }
        .padding(.vertical, AppSpace.s1_5)
        .padding(.trailing, AppSpace.s1_5)
        .frame(maxWidth: .infinity, minHeight: 60, alignment: .leading)
        .contentShape(Rectangle())
    }
}

// MARK: - A row

/// One dog: the strip from the website's stack. Line 1 is time, name and status;
/// line 2 the safety note, breed · service · surname and the timing.
struct StaffDayRowView: View {
    let row: StaffDayRow
    var busy: Bool = false
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        let tone = row.tone
        HStack(spacing: 0) {
            Rectangle()
                .fill(Color(hex: tone.edge))
                .frame(width: row.readyOverdue ? 6 : 4)
            VStack(alignment: .leading, spacing: AppSpace.half) {
                if dynamicTypeSize.isAccessibilitySize {
                    VStack(alignment: .leading, spacing: AppSpace.half) {
                        HStack(alignment: .center, spacing: AppSpace.s1) {
                            if let time = StaffDaySelector.timeText(row.time) {
                                Text(time)
                                    .font(.headline.monospacedDigit())
                                    .foregroundStyle(Color(hex: tone.ink))
                                    .fixedSize()
                            }
                            Spacer(minLength: AppSpace.s1)
                            statusAccessory(tone)
                        }
                        Text(StaffDaySelector.dogName(row.booking))
                            .font(.headline)
                            .foregroundStyle(Color(hex: tone.ink))
                            .fixedSize(horizontal: false, vertical: true)
                        if let balance = row.balanceText {
                            Text(balance)
                                .font(.caption.weight(.bold).monospacedDigit())
                                .foregroundStyle(Color(hex: tone.ink))
                                .fixedSize()
                        }
                    }
                } else {
                    HStack(alignment: .firstTextBaseline, spacing: AppSpace.s1) {
                        if let time = StaffDaySelector.timeText(row.time) {
                            Text(time)
                                .font(.headline.monospacedDigit())
                                .foregroundStyle(Color(hex: tone.ink))
                                .fixedSize()
                        }
                        Text(StaffDaySelector.dogName(row.booking))
                            .font(.headline)
                            .foregroundStyle(Color(hex: tone.ink))
                            .lineLimit(1)
                        Spacer(minLength: AppSpace.s1)
                        if let balance = row.balanceText {
                            Text(balance)
                                .font(.caption.weight(.bold).monospacedDigit())
                                .foregroundStyle(Color(hex: tone.ink))
                                .fixedSize()
                        }
                        statusAccessory(tone)
                    }
                }
                secondLine(tone)
            }
            .padding(.vertical, AppSpace.s1_5)
            .padding(.horizontal, AppSpace.s1_5)
        }
        .frame(maxWidth: .infinity, minHeight: 72, alignment: .leading)
        .background(Color(hex: tone.tint))
        .clipShape(RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous).strokeBorder(AppColor.separator, lineWidth: 1))
        .contentShape(RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous))
    }

    @ViewBuilder
    private func statusAccessory(_ tone: StaffStatusTone) -> some View {
        if busy {
            ProgressView()
                .tint(Color(hex: tone.ink))
        } else {
            StaffStatusPill(tone: tone)
        }
    }

    @ViewBuilder
    private func secondLine(_ tone: StaffStatusTone) -> some View {
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: AppSpace.half))
            : AnyLayout(HStackLayout(spacing: AppSpace.s1))
        layout {
            if !row.safety.isEmpty {
                // Owner's call (24 November 2026): only the triangle on the card, so breed,
                // service and owner fit. The wording is in the detail sheet, and VoiceOver
                // reads every warning from the row's label.
                Image(systemName: "exclamationmark.triangle.fill")
                    .font(.footnote.weight(.bold))
                    .foregroundStyle(Color(hex: tone.ink))
                    .accessibilityHidden(true)
                    .layoutPriority(2)
            }
            Text(StaffDaySelector.detailLine(row))
                .font(.footnote)
                .foregroundStyle(Color(hex: tone.meta))
                .lineLimit(dynamicTypeSize.isAccessibilitySize ? nil : 1)
                .fixedSize(horizontal: false, vertical: dynamicTypeSize.isAccessibilitySize)
                .truncationMode(.tail)
            if !dynamicTypeSize.isAccessibilitySize { Spacer(minLength: 0) }
            if let timing = row.timing {
                HStack(spacing: 2) {
                    if row.readyOverdue {
                        Image(systemName: "clock.fill")
                            .accessibilityHidden(true)
                    }
                    Text(timing)
                }
                .font(.footnote.weight(row.urgent ? .bold : .regular))
                .foregroundStyle(Color(hex: tone.meta))
                .lineLimit(dynamicTypeSize.isAccessibilitySize ? nil : 1)
                .fixedSize(horizontal: false, vertical: dynamicTypeSize.isAccessibilitySize)
                .layoutPriority(1)
            }
        }
    }
}

/// The status word on a white pill, edged in the status colour.
struct StaffStatusPill: View {
    let tone: StaffStatusTone

    var body: some View {
        Text(tone.label)
            .font(.caption.weight(.bold))
            .foregroundStyle(Color(hex: tone.ink))
            .padding(.horizontal, AppSpace.s1)
            .padding(.vertical, 3)
            .background(AppColor.surfaceRaised, in: Capsule())
            .overlay(Capsule().strokeBorder(Color(hex: tone.edge), lineWidth: 1.5))
            .fixedSize()
    }
}

// MARK: - The details and legal moves

/// A sheet closes itself once a move is saved. A pane stays on the same booking, so staff
/// see its next step and can undo.
enum StaffDetailPresentation: Equatable {
    case sheet, pane, card
}

/// One dog's visit details and its legal Phase S2/S3 status and check-out moves.
struct StaffRowDetail: View {
    let row: StaffDayRow
    var model: StaffTodayModel
    /// Puts the sheet's top edge just under the calendar button; nil falls back to half height.
    let detentHeight: CGFloat?
    var presentation: StaffDetailPresentation = .sheet
    let onClose: () -> Void

    @State private var checkoutStep: StaffCheckoutStep = .pay
    /// What staff typed into "Change amount"; read only while the editor is open.
    @State private var amountText: String = ""
    @State private var confirmingDidntShow = false
    @State private var confirmingLeave = false
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    private func requestClose() {
        if hasUnsavedCheckout {
            confirmingLeave = true
        } else {
            onClose()
        }
    }

    private var actions: [StaffBookingAction] {
        model.canWrite ? StaffDayActions.legalActions(for: row) : []
    }

    private var showsCheckout: Bool {
        model.canWrite && row.stage == .ready
    }

    /// Part-way through check-out with nothing saved yet: the amount editor is
    /// open, or a card is on the Terminal. Closing then asks first, so a stray
    /// swipe cannot throw away the figure staff set. Every other move saves at
    /// once and offers Undo, so it needs no such check.
    var hasUnsavedCheckout: Bool {
        checkoutStep == .adjust || terminalAttempt?.isOpen == true
    }

    /// A card payment sent to the counter Terminal for this dog, if any.
    private var terminalAttempt: StaffTerminalAttempt? {
        model.terminalAttempt(for: row.id)
    }

    /// The figure typed into the editor, or nil when the editor is closed.
    private var editedAmount: Double? {
        checkoutStep == .adjust ? StaffCheckout.parseAmount(amountText) : nil
    }

    private var isBusy: Bool {
        model.isBusy(row.id)
    }

    var body: some View {
        switch presentation {
        case .sheet:
            NavigationStack {
                detailScroll
                    .adaptiveScreen()
                    .background(AppColor.surface.ignoresSafeArea())
                    // Close lives in the sheet's own top row, so there is no bar (and no second copy
                    // of the dog's name) taking height from the visit's details.
                    .toolbar(.hidden, for: .navigationBar)
                    .didntShowAlert(for: row, isPresented: $confirmingDidntShow) { run(.didntShow) }
            }
            // A swipe down closes the sheet, unless check-out is part-way: then the swipe
            // stops and the same question as the close button appears.
            .interactiveDismissDisabled(hasUnsavedCheckout)
            .background(StaffDismissAttempt(isBlocked: hasUnsavedCheckout) { confirmingLeave = true })
            .leaveCheckoutAlert(for: row, isPresented: $confirmingLeave, leave: onClose)
            .presentationDetents(staffSheetDetents(detentHeight))
            .presentationDragIndicator(.visible)
        case .pane:
            detailScroll
                .background(AppColor.surface)
                .didntShowAlert(for: row, isPresented: $confirmingDidntShow) { run(.didntShow) }
                .leaveCheckoutAlert(for: row, isPresented: $confirmingLeave, leave: onClose)
        case .card:
            cardScroll
                .didntShowAlert(for: row, isPresented: $confirmingDidntShow) { run(.didntShow) }
                .leaveCheckoutAlert(for: row, isPresented: $confirmingLeave, leave: onClose)
                .accessibilityAction(.escape) { requestClose() }
        }
    }

    /// The wide Diary's card: everything the pane holds, laid out across the room two days
    /// leave free, in the booking's own colour.
    private var cardScroll: some View {
        let tone = row.tone
        let shape = RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
        return ReadingScroll {
            VStack(alignment: .leading, spacing: AppSpace.s2) {
                HStack(alignment: .top, spacing: AppSpace.s1) {
                    VStack(alignment: .leading, spacing: AppSpace.half) {
                        Text(StaffDaySelector.dogName(row.booking))
                            .appHeading(.largeTitle)
                            .foregroundStyle(Color(hex: tone.ink))
                            .accessibilityAddTraits(.isHeader)
                        if !row.subtitle.isEmpty {
                            Text(row.subtitle)
                                .font(.title3)
                                .foregroundStyle(Color(hex: tone.meta))
                        }
                        StaffStatusPill(tone: tone)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    StaffSheetCloseButton(action: requestClose)
                }
                .padding(AppSpace.s2)
                .background {
                    ZStack(alignment: .leading) {
                        Color(hex: tone.tint)
                        LinearGradient(
                            colors: [.clear, Color(hex: tone.edge).opacity(0.28)],
                            startPoint: .topLeading, endPoint: .bottomTrailing)
                        Rectangle().fill(Color(hex: tone.edge)).frame(width: 8)
                    }
                    .clipShape(shape)
                    .appCardShadow()
                }

                if !row.safety.isEmpty {
                    cardPanel("Take care", AppColor.warningSoft) {
                        ForEach(row.safety, id: \.self) { fact in
                            Label(fact, systemImage: "exclamationmark.triangle.fill")
                                .font(.body.weight(.semibold))
                        }
                    }
                }

                cardPanel("Notes", AppColor.actionYellow.opacity(0.18)) {
                    let notes = row.booking.notes.trimmingCharacters(in: .whitespacesAndNewlines)
                    Text(notes.isEmpty ? "No notes on this booking." : notes)
                        .font(.body)
                        .fixedSize(horizontal: false, vertical: true)
                }

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: AppSpace.s1)], spacing: AppSpace.s1) {
                    ForEach(StaffDiarySelector.cardFacts(row), id: \.label) { fact in
                        VStack(alignment: .leading, spacing: 2) {
                            Text(fact.label)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(AppColor.textSecondary)
                            Text(fact.value)
                                .font(.body.weight(.semibold))
                                .foregroundStyle(AppColor.textPrimary)
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                        .padding(AppSpace.s1)
                        .background { raised(AppColor.accentBlue.opacity(0.14), radius: AppRadius.control) }
                        .accessibilityElement(children: .combine)
                    }
                }

                if !row.booking.ownerName.isEmpty {
                    cardPanel("Owner", AppColor.successSoft) {
                        Text(row.booking.ownerName)
                            .font(.title3.weight(.semibold))
                        if let call = StaffDaySelector.callURL(row.booking.ownerPhone) {
                            Link(destination: call) {
                                Label("Call \(row.booking.ownerPhone)", systemImage: "phone.fill")
                                    .font(.body.weight(.semibold))
                                    .frame(minHeight: 44)
                            }
                            .accessibilityLabel("Call \(row.booking.ownerName)")
                            .accessibilityHint("Opens the phone")
                        } else {
                            Text("No phone number on file")
                                .font(.footnote)
                        }
                    }
                }

                actionsSection

                if row.tone.key == "unconfirmed" {
                    Text("The owner may have replied in WhatsApp. Check the inbox before chasing.")
                        .font(.subheadline)
                        .foregroundStyle(AppColor.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                }

                StaffWebsiteLink()
            }
            .padding(AppSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(AppColor.surface)
        .clipShape(shape)
        .overlay(shape.strokeBorder(Color(hex: tone.edge), lineWidth: 2))
        .background { shape.fill(AppColor.surface).appCardShadow() }
    }

    private func cardPanel<Body: View>(
        _ title: String, _ fill: Color, @ViewBuilder content: () -> Body
    ) -> some View {
        VStack(alignment: .leading, spacing: AppSpace.half) {
            SectionLabel(text: title)
            content()
        }
        .foregroundStyle(AppColor.textPrimary)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(AppSpace.s2)
        .background { raised(fill, radius: AppRadius.card) }
    }

    /// A tinted panel lifted off the card: an opaque base carries the warm shadow, so the
    /// tint never muddies it, and a top-lit edge gives it a little thickness.
    private func raised(_ fill: Color, radius: CGFloat) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        return ZStack {
            shape.fill(AppColor.surfaceRaised).appCardShadow()
            shape.fill(fill)
            shape.strokeBorder(
                LinearGradient(colors: [.white.opacity(0.5), AppColor.separator], startPoint: .top, endPoint: .bottom),
                lineWidth: 1)
        }
    }

    private var detailScroll: some View {
            ReadingScroll {
                VStack(alignment: .leading, spacing: AppSpace.s2) {
                    // The dog first, with the round close button beside it. Swiping the
                    // sheet down closes it too.
                    HStack(alignment: .top, spacing: AppSpace.s1) {
                        VStack(alignment: .leading, spacing: AppSpace.half) {
                            Text(StaffDaySelector.dogName(row.booking))
                                .appHeading(.title)
                                .foregroundStyle(AppColor.textPrimary)
                                .accessibilityAddTraits(.isHeader)
                            if !row.subtitle.isEmpty {
                                Text(row.subtitle)
                                    .font(.body)
                                    .foregroundStyle(AppColor.textSecondary)
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        StaffSheetCloseButton(action: requestClose)
                    }

                    // Time, status and timing. At the largest text sizes they stack, so
                    // the timing is never cut off.
                    let statusRow = dynamicTypeSize.isAccessibilitySize
                        ? AnyLayout(VStackLayout(alignment: .leading, spacing: AppSpace.half))
                        : AnyLayout(HStackLayout(spacing: AppSpace.s1))
                    statusRow {
                        if let time = StaffDaySelector.timeText(row.time) {
                            Text(time)
                                .font(.headline.monospacedDigit())
                                .foregroundStyle(AppColor.textPrimary)
                        }
                        StaffStatusPill(tone: row.tone)
                        if let timing = row.timing {
                            Text(timing.prefix(1).uppercased() + timing.dropFirst())
                                .font(.subheadline.weight(row.urgent ? .bold : .regular))
                                .foregroundStyle(AppColor.textSecondary)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                    }

                    if !row.safety.isEmpty {
                        VStack(alignment: .leading, spacing: AppSpace.s1) {
                            ForEach(row.safety, id: \.self) { fact in
                                Label(fact, systemImage: "exclamationmark.triangle.fill")
                                    .font(.body.weight(.semibold))
                                    .foregroundStyle(AppColor.textPrimary)
                            }
                        }
                        .cardSurface()
                    }

                    actionsSection

                    if row.stage == .collected {
                        VStack(alignment: .leading, spacing: AppSpace.half) {
                            SectionLabel(text: "Appointment · \(row.booking.date)")
                            ForEach(StaffDiarySelector.paymentFacts(row), id: \.label) { fact in
                                Text("\(fact.label) · \(fact.value)")
                                    .font(.subheadline.monospacedDigit())
                                    .foregroundStyle(AppColor.textPrimary)
                            }
                        }
                    }

                    if !row.booking.ownerName.isEmpty {
                        VStack(alignment: .leading, spacing: AppSpace.half) {
                            SectionLabel(text: "Owner")
                            Text(row.booking.ownerName)
                                .font(.body)
                                .foregroundStyle(AppColor.textPrimary)
                            if let call = StaffDaySelector.callURL(row.booking.ownerPhone) {
                                Link(destination: call) {
                                    Label("Call \(row.booking.ownerPhone)", systemImage: "phone.fill")
                                        .font(.body.weight(.semibold))
                                        .foregroundStyle(AppColor.textPrimary)
                                        .frame(maxWidth: .infinity, minHeight: 44)
                                        .background(AppColor.surfaceRaised, in: Capsule())
                                        .overlay(Capsule().strokeBorder(AppColor.separator, lineWidth: 1))
                                }
                                .padding(.top, AppSpace.half)
                                .accessibilityLabel("Call \(row.booking.ownerName)")
                                .accessibilityHint("Opens the phone")
                            } else {
                                // Say so, rather than leave staff wondering where Call went.
                                Text("No phone number on file")
                                    .font(.footnote)
                                    .foregroundStyle(AppColor.textSecondary)
                            }
                        }
                    }

                    if !row.booking.notes.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                        VStack(alignment: .leading, spacing: AppSpace.half) {
                            SectionLabel(text: "Notes")
                            Text(row.booking.notes)
                                .font(.body)
                                .foregroundStyle(AppColor.textPrimary)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                    }

                    if row.tone.key == "unconfirmed" {
                        // The website also counts a typed "yes" in the inbox as a
                        // confirmation. This screen does not read the inbox yet.
                        Text("The owner may have replied in WhatsApp. Check the inbox before chasing.")
                            .font(.subheadline)
                            .foregroundStyle(AppColor.textSecondary)
                            .fixedSize(horizontal: false, vertical: true)
                    }

                    StaffWebsiteLink()
                }
                .padding(AppSpace.s2)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            // Keep the last line of a sheet clear of the screen edge when half-folded.
            .contentMargins(.bottom, presentation == .sheet ? 32 : 0, for: .scrollContent)
    }

    @ViewBuilder
    private var actionsSection: some View {
        if model.canWrite && (row.stage == .ready || row.stage == .collected) {
            StaffTerminalHistory(bookingId: row.id, checkAttempt: showsCheckout && row.amountDue > 0, model: model)
        }
        if showsCheckout {
            if model.canOfferPayment(row.id) || (row.amountDue == 0 && model.handoverAllowed(row.id)) {
                checkoutSection
            } else if let attempt = terminalAttempt, model.terminalHistory[row.id]?.isEmpty == true {
                terminalPanel(attempt)
            }
        } else if !actions.isEmpty {
            VStack(alignment: .leading, spacing: AppSpace.s1) {
                SectionLabel(text: "Next step")
                ForEach(actions) { action in
                    actionButton(action)
                }
            }
        } else if row.stage == .noShow && row.booking.groupId != nil {
            Text("This dog is part of a grouped booking. Restore it from the calendar on the website.")
                .font(.subheadline)
                .foregroundStyle(AppColor.textSecondary)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private func terminalPanel(_ attempt: StaffTerminalAttempt) -> some View {
        StaffTerminalPanel(
            attempt: attempt,
            onCancel: { Task { await model.cancelTerminal(bookingId: row.id) } },
            onCheckAgain: { Task { await model.checkTerminalAgain(bookingId: row.id) } },
            onConfirmNotPaid: { Task { await model.confirmTerminalChecked(bookingId: row.id) } }
        )
    }

    private var checkoutSection: some View {
        // An unreadable figure is passed as NaN so the buttons disable rather than
        // silently fall back to the usual price.
        let buttons = row.booking.needsDepositReview ? [] : StaffCheckout.chain(
            step: checkoutStep,
            amountDue: row.amountDue,
            amount: checkoutStep == .adjust ? (editedAmount ?? .nan) : nil
        )
        return VStack(alignment: .leading, spacing: AppSpace.s1) {
            SectionLabel(text: "Check out")
            if let summary = StaffCheckout.priceSummary(
                usualPrice: row.usualPrice,
                depositPaid: row.depositPaid
            ) {
                Text(summary)
                    .font(.subheadline.monospacedDigit())
                    .foregroundStyle(AppColor.textSecondary)
            }
            if row.depositPaid > 0 {
                Text(StaffCheckout.recordedDetails(method: row.booking.depositMethod, timestamp: row.booking.depositReceivedAt))
                    .font(.footnote)
                    .foregroundStyle(AppColor.textSecondary)
            }
            if row.booking.payment == StaffCheckout.paidInFull {
                Text("Balance payment · \(row.booking.paidAmount.map(StaffCheckout.money) ?? "Amount not recorded")")
                    .font(.subheadline.monospacedDigit())
                Text(StaffCheckout.recordedDetails(method: row.booking.paymentMethod, timestamp: row.booking.paidAt))
                    .font(.footnote)
                    .foregroundStyle(AppColor.textSecondary)
            }
            if row.booking.needsDepositReview {
                Text("Check deposit on the website before taking payment. The amount is missing or invalid.")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(AppColor.warning)
            } else if row.amountDue > 0 {
                Text("\(StaffCheckout.money(row.amountDue)) to pay")
                    .font(.title3.weight(.semibold).monospacedDigit())
                    .foregroundStyle(AppColor.textPrimary)
            } else {
                Text("£0 to pay")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(AppColor.success)
            }
            if let attempt = terminalAttempt { terminalPanel(attempt) }
            if terminalAttempt?.isOpen != true, checkoutStep == .adjust, row.amountDue > 0 {
                StaffCheckoutAmountEditor(
                    text: $amountText,
                    amountDue: row.amountDue,
                    busy: isBusy
                )
            }
            let pay: [StaffCheckoutButton] = terminalAttempt?.isOpen == true ? [] : buttons.filter { $0.emphasis == .primary }
            if pay.count == 2 {
                // Side by side when they fit; stacked at large text sizes.
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: AppSpace.s1) {
                        ForEach(pay) { button in
                            checkoutButton(button)
                        }
                    }
                    VStack(spacing: AppSpace.s1) {
                        ForEach(pay) { button in
                            checkoutButton(button)
                        }
                    }
                }
            } else {
                ForEach(pay) { button in
                    checkoutButton(button)
                }
            }
            if terminalAttempt?.isOpen != true {
                ForEach(buttons.filter { $0.emphasis != .primary }) { button in
                    checkoutButton(button)
                }
                if model.usesTerminal, case .notTaken(_)? = terminalAttempt?.phase, row.amountDue > 0 {
                    // The Terminal is out of action: record a card taken on another reader.
                    Button {
                        recordCardByHand()
                    } label: {
                        Text("Card taken another way")
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(AppColor.accentBlueDeep)
                            .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                    }
                    .buttonStyle(.plain)
                    .disabled(isBusy)
                    .accessibilityHint("Records a card payment without the Terminal and marks the dog as collected")
                }
            }
        }
    }

    private func recordCardByHand() {
        let amount = StaffCheckout.takeAmount(
            amountDue: row.amountDue,
            amount: checkoutStep == .adjust ? (editedAmount ?? .nan) : nil
        )
        guard let amount else { return }
        Task {
            let saved = await model.performCheckout(on: row, method: .card, amountTaken: amount)
            if saved {
                model.dismissTerminal(bookingId: row.id)
                checkoutStep = .pay
                if presentation == .sheet { onClose() }
            }
        }
    }

    @ViewBuilder
    private func checkoutButton(_ button: StaffCheckoutButton) -> some View {
        switch button.emphasis {
        case .primary:
            PrimaryButton(title: button.label, busy: isBusy, busyTitle: "Saving…") {
                handleCheckoutTap(button)
            }
            .disabled(button.disabled)
            .opacity(button.disabled ? 0.5 : 1)
            .accessibilityHint(button.method == nil
                ? "Marks the dog as collected"
                : button.method == .card && model.usesTerminal
                    ? "Sends the amount to the card Terminal"
                    : "Records the payment and marks the dog as collected")
        case .secondary:
            Button {
                handleCheckoutTap(button)
            } label: {
                Text(button.label)
                    .font(.body.weight(.semibold))
                    .foregroundStyle(AppColor.textPrimary)
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .background(AppColor.surfaceRaised, in: Capsule())
                    .overlay(Capsule().strokeBorder(AppColor.separator, lineWidth: 1))
            }
            .buttonStyle(.plain)
            .disabled(isBusy)
            .opacity(isBusy ? 0.6 : 1)
        case .quiet:
            Button {
                handleCheckoutTap(button)
            } label: {
                Text(button.label)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(AppColor.accentBlueDeep)
                    .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            }
            .buttonStyle(.plain)
            .disabled(isBusy)
            .opacity(isBusy ? 0.6 : 1)
        }
    }

    private func handleCheckoutTap(_ button: StaffCheckoutButton) {
        guard !button.disabled else { return }
        switch StaffCheckout.nextStep(buttonId: button.id) {
        case .step(let next):
            if next == .adjust {
                amountText = StaffCheckoutAmountEditor.fieldText(row.amountDue)
            }
            checkoutStep = next
        case .done:
            let method = button.method
            let amount: Double? = method == nil
                ? nil
                : StaffCheckout.takeAmount(
                    amountDue: row.amountDue,
                    amount: checkoutStep == .adjust ? (editedAmount ?? .nan) : nil
                )
            // A pay press with no figure to take never writes (the button is disabled anyway).
            if method != nil && amount == nil { return }
            if method == .card, model.usesTerminal, let amount {
                // The server settles the booking once Square confirms the card.
                model.dismissTerminal(bookingId: row.id)
                Task {
                    await model.sendToTerminal(row, amount: amount)
                    if model.terminalAttempt(for: row.id)?.phase == .paid {
                        model.dismissTerminal(bookingId: row.id)
                        checkoutStep = .pay
                        if presentation == .sheet { onClose() }
                    }
                }
                return
            }
            Task {
                let saved = await model.performCheckout(on: row, method: method, amountTaken: amount)
                if saved {
                    checkoutStep = .pay
                    if presentation == .sheet { onClose() }
                }
            }
        }
    }

    @ViewBuilder
    private func actionButton(_ action: StaffBookingAction) -> some View {
        switch action.emphasis {
        case .primary:
            PrimaryButton(title: action.label, busy: isBusy, busyTitle: "Saving…") {
                run(action.id)
            }
        case .secondary:
            Button {
                run(action.id)
            } label: {
                Text(action.label)
                    .font(.body.weight(.semibold))
                    .foregroundStyle(AppColor.textPrimary)
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .background(AppColor.surfaceRaised, in: Capsule())
                    .overlay(Capsule().strokeBorder(AppColor.separator, lineWidth: 1))
            }
            .buttonStyle(.plain)
            .disabled(isBusy)
            .opacity(isBusy ? 0.6 : 1)
        case .quiet:
            Button {
                // "Didn't show" can put an owner on deposit and Undo cannot take that back,
                // so it asks first. Every other move runs at once and offers Undo.
                if action.id == .didntShow {
                    confirmingDidntShow = true
                } else {
                    run(action.id)
                }
            } label: {
                Text(action.label)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(action.id == .didntShow ? AppColor.destructive : AppColor.accentBlueDeep)
                    .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            }
            .buttonStyle(.plain)
            .disabled(isBusy)
            .opacity(isBusy ? 0.6 : 1)
        }
    }

    private func run(_ kind: StaffBookingActionKind) {
        Task {
            let saved = await model.perform(kind, on: row)
            if saved && presentation == .sheet {
                onClose()
            }
        }
    }
}

/// The detail pane is shared by Today and Diary. Require a fresh read when
/// opening a booking, including a collected visit or a cached Diary week.
private struct StaffTerminalHistory: View {
    let bookingId: String
    let checkAttempt: Bool
    let model: StaffTodayModel

    var body: some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            if model.historyUnavailable.contains(bookingId) {
                ErrorNote(message: "Cannot check the Terminal. Do not take another payment.")
                Button("Check again") {
                    Task { await model.readTerminalHistory(bookingId, checkAttempt: checkAttempt) }
                }
            } else if model.terminalHistory[bookingId] == nil {
                ProgressView("Checking Terminal receipts…")
            }
            ForEach(model.terminalHistory[bookingId] ?? []) { item in
                StaffReviewCard(item: item, model: model)
            }
        }
        .task(id: bookingId) {
            await model.readTerminalHistory(bookingId, checkAttempt: checkAttempt)
        }
    }
}

private struct StaffReviewCard: View {
    let item: StaffTerminalException
    let model: StaffTodayModel
    @State private var note = ""
    @State private var confirming = false
    @State private var unconfirmed = false

    private var title: String {
        if item.reviewed { return item.kind == .alreadyPaid ? "Receipts reconciled" : "Actual amount accepted" }
        return item.kind == .alreadyPaid ? "Urgent · Two payments" : "Review card payment"
    }

    private func londonTime(_ value: String) -> String {
        guard let date = StaffTerminal.parseISO8601(value) else { return "Time unknown" }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = StaffDayStack.london
        formatter.dateFormat = "d MMM yyyy, HH:mm"
        return formatter.string(from: date)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            Text(title)
                .font(.headline)
                .foregroundStyle(item.reviewed ? AppColor.textPrimary : AppColor.destructive)
            Text("Appointment · \(item.bookingDate) · \(item.slot) · \(item.bookingId.prefix(8))")
                .font(.footnote)
            Text("Requested \(item.requested) · Card taken \(item.taken)")
                .font(.subheadline.weight(.semibold).monospacedDigit())
            Text("Terminal · \(londonTime(item.receivedAt))").font(.footnote)
            if item.kind == .alreadyPaid {
                Text("Other receipt · \(item.other)").font(.subheadline.monospacedDigit())
            }
            if let reviewedAt = item.reviewedAt, item.reviewed {
                Text("\(item.reviewedByName ?? "Staff") · \(londonTime(reviewedAt))").font(.footnote)
                if let reason = item.reason { Text(reason).font(.subheadline) }
            } else {
                Text(item.kind == .alreadyPaid
                     ? "Check both receipts and agree the outcome with Sam or Leam. No refund is issued here."
                     : "Check Square and agree the difference before accepting this amount. Do not charge again.")
                    .font(.subheadline)
                TextField("What did you check? Omit personal and card details.", text: $note, axis: .vertical)
                    .textFieldStyle(.roundedBorder)
                if unconfirmed { ErrorNote(message: "Review unconfirmed. Check the receipt before trying again.") }
                Button(item.action) { confirming = true }
                    .disabled(StaffTerminalException.validNote(note) == nil || model.isBusy(item.bookingId))
                    .frame(minHeight: 44)
                    .confirmationDialog(item.action, isPresented: $confirming, titleVisibility: .visible) {
                        Button("Confirm review") {
                            Task {
                                unconfirmed = !(await model.resolveReview(item, note: note))
                            }
                        }
                        Button("Cancel", role: .cancel) {}
                    } message: {
                        Text("This records your decision and note. No charge or refund will be made.")
                    }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .cardSurface()
    }
}

/// What staff see while a card payment is on the counter Terminal, and how it ended.
private struct StaffTerminalPanel: View {
    let attempt: StaffTerminalAttempt
    let onCancel: () -> Void
    let onCheckAgain: () -> Void
    let onConfirmNotPaid: () -> Void
    @State private var elapsedFor: String?

    private var tint: Color {
        switch attempt.phase {
        case .paid: AppColor.success
        case .paidTwice, .amountMismatch: AppColor.destructive
        default: AppColor.textPrimary
        }
    }

    private var timedOutKey: String? {
        if case .timedOut(let holdExpiresAt, false) = attempt.phase { return holdExpiresAt }
        return nil
    }

    private func canConfirm(holdExpiresAt: String?, expired: Bool) -> Bool {
        expired ||
            (holdExpiresAt != nil && elapsedFor == holdExpiresAt) ||
            StaffTerminal.canConfirmChecked(holdExpiresAt: holdExpiresAt, expired: expired)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            HStack(alignment: .firstTextBaseline, spacing: AppSpace.s1) {
                if attempt.phase == .waiting || attempt.phase == .cancelling {
                    ProgressView()
                        .accessibilityHidden(true)
                }
                Text(attempt.headline)
                    .font(.subheadline.weight(.semibold).monospacedDigit())
                    .foregroundStyle(tint)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .accessibilityElement(children: .combine)
            switch attempt.phase {
            case .waiting:
                Text("Ask the customer to tap, insert or swipe their card on the Terminal.")
                    .font(.footnote)
                    .foregroundStyle(AppColor.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
                quietButton("Cancel card payment", action: onCancel)
            case .timedOut(let holdExpiresAt, let expired):
                let ready = canConfirm(holdExpiresAt: holdExpiresAt, expired: expired)
                Text(
                    ready
                        ? "Look for \(StaffCheckout.money(attempt.amount)) on the Terminal. If it went through, press Check again. If it didn't, press Not paid on the Terminal to bring the pay buttons back."
                        : "Check the Terminal before taking another payment. 10 minutes after it was sent, you can confirm what it shows."
                )
                .font(.footnote)
                .foregroundStyle(AppColor.textSecondary)
                .fixedSize(horizontal: false, vertical: true)
                quietButton("Check again", action: onCheckAgain)
                if ready {
                    quietButton("Not paid on the Terminal", action: onConfirmNotPaid)
                }
            case .unknown:
                quietButton("Check again", action: onCheckAgain)
                quietButton("Cancel card payment", action: onCancel)
            default:
                EmptyView()
            }
        }
        .padding(AppSpace.s1_5)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(AppColor.surfaceRaised, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .task(id: timedOutKey) {
            guard let expires = timedOutKey,
                  let date = StaffTerminal.parseISO8601(expires) else { return }
            let remaining = date.timeIntervalSinceNow
            guard remaining > 0 else {
                elapsedFor = expires
                return
            }
            try? await Task.sleep(for: .seconds(remaining))
            if !Task.isCancelled {
                elapsedFor = expires
            }
        }
    }

    private func quietButton(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(AppColor.accentBlueDeep)
                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
        }
        .buttonStyle(.plain)
    }
}

private extension View {
    func didntShowAlert(for row: StaffDayRow, isPresented: Binding<Bool>, confirm: @escaping () -> Void) -> some View {
        alert(
            "Mark \(StaffDaySelector.dogName(row.booking)) as didn't show?",
            isPresented: isPresented
        ) {
            Button("Didn't show", role: .destructive, action: confirm)
            Button("Cancel", role: .cancel) {}
        } message: {
            Text(StaffDidntShowWarning.message)
        }
    }

    func leaveCheckoutAlert(for row: StaffDayRow, isPresented: Binding<Bool>, leave: @escaping () -> Void) -> some View {
        alert("Leave check-out?", isPresented: isPresented) {
            Button("Keep checking out", role: .cancel) {}
            Button("Leave", role: .destructive, action: leave)
        } message: {
            Text("You haven't taken payment for \(StaffDaySelector.dogName(row.booking)) yet. Nothing has been saved.")
        }
    }
}

/// "Change amount": a figure field and three nudges. The pay buttons above
/// follow whatever is here; a tip is simply added to the total (owner's call,
/// Dec 2026), so there is no separate tip field.
private struct StaffCheckoutAmountEditor: View {
    @Binding var text: String
    let amountDue: Double
    let busy: Bool
    @FocusState private var focused: Bool

    /// Plain text for the field: 42 → "42", 42.5 → "42.50".
    static func fieldText(_ amount: Double) -> String {
        let rounded = StaffCheckout.toPence(amount)
        return rounded.truncatingRemainder(dividingBy: 1) == 0
            ? String(Int(rounded))
            : String(format: "%.2f", rounded)
    }

    private static func nudgeLabel(_ delta: Double) -> String {
        "\(delta < 0 ? "−" : "+")\(StaffCheckout.money(abs(delta)))"
    }

    private var current: Double {
        StaffCheckout.parseAmount(text) ?? amountDue
    }

    var body: some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            HStack(spacing: AppSpace.s1) {
                HStack(spacing: AppSpace.half) {
                    Text("£")
                        .font(.title3.weight(.semibold))
                        .foregroundStyle(AppColor.textPrimary)
                    TextField("Amount", text: $text)
                        .keyboardType(.decimalPad)
                        .font(.title3.weight(.semibold).monospacedDigit())
                        .foregroundStyle(AppColor.textPrimary)
                        .focused($focused)
                        .accessibilityLabel("Amount to take, in pounds")
                }
                .padding(.horizontal, AppSpace.s1)
                .frame(minHeight: 44)
                .background(AppColor.surfaceRaised, in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(AppColor.separator, lineWidth: 1))

                ForEach(StaffCheckout.amountSteps, id: \.self) { delta in
                    Button {
                        text = Self.fieldText(StaffCheckout.adjust(current, by: delta))
                    } label: {
                        Text(Self.nudgeLabel(delta))
                            .font(.body.weight(.semibold).monospacedDigit())
                            .foregroundStyle(AppColor.textPrimary)
                            .frame(minWidth: 52, minHeight: 44)
                            .background(AppColor.surfaceRaised, in: Capsule())
                            .overlay(Capsule().strokeBorder(AppColor.separator, lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                    .disabled(busy)
                    .accessibilityLabel(delta < 0
                        ? "Take \(StaffCheckout.money(abs(delta))) off"
                        : "Add \(StaffCheckout.money(delta))")
                }
            }
            if text.contains(",") {
                Text("Use a full stop for pence, for example 4.25.")
                    .font(.footnote)
                    .foregroundStyle(AppColor.destructive)
            } else if let note = StaffCheckout.amountNote(amountDue: amountDue, amount: StaffCheckout.parseAmount(text)) {
                Text(note)
                    .font(.footnote)
                    .foregroundStyle(AppColor.textSecondary)
            } else if StaffCheckout.takeAmount(amountDue: amountDue, amount: StaffCheckout.parseAmount(text) ?? .nan) == nil {
                Text("Enter an amount between £0.01 and \(StaffCheckout.money(StaffCheckout.maxAmount)).")
                    .font(.footnote)
                    .foregroundStyle(AppColor.destructive)
            }
        }
        .toolbar {
            ToolbarItemGroup(placement: .keyboard) {
                Spacer()
                Button("Done") { focused = false }
            }
        }
    }
}

private struct StaffCollectedRowView: View {
    let item: StaffCollectedRow

    private static let tone = StaffStatusPalette.tones["collected"] ?? StaffStatusPalette.unknown("Completed")

    var body: some View {
        let subtitle = StaffDayStack.subtitle(breed: item.booking.breed, service: item.booking.service)
        HStack(spacing: 0) {
            StaffRowCircle(mark: .collected, tone: Self.tone, label: nil, action: nil)
            HStack(spacing: AppSpace.s1) {
                VStack(alignment: .leading, spacing: 2) {
                    // Settled work recedes. Money still owed keeps its warning colour.
                    Text(StaffDaySelector.dogName(item.booking))
                        .font(.headline)
                        .foregroundStyle(AppColor.textSecondary)
                    if !subtitle.isEmpty {
                        Text(subtitle)
                            .font(.footnote)
                            .foregroundStyle(AppColor.textSecondary)
                            .lineLimit(1)
                    }
                    if let price = StaffCheckout.priceSummary(usualPrice: item.price, depositPaid: item.deposit) {
                        Text(price)
                            .font(.footnote.monospacedDigit())
                            .foregroundStyle(AppColor.textSecondary)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                VStack(alignment: .trailing, spacing: 2) {
                    Text(item.summary)
                        .font(.subheadline.weight(.semibold).monospacedDigit())
                        .foregroundStyle(item.settled && item.amount != nil ? AppColor.textPrimary : AppColor.warning)
                    if let time = StaffDaySelector.timeText(item.booking.slot) {
                        Text(time)
                            .font(.footnote.monospacedDigit())
                            .foregroundStyle(AppColor.textSecondary)
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
                Image(systemName: "chevron.right")
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(AppColor.textSecondary.opacity(0.7))
                    .accessibilityHidden(true)
            }
            .padding(.vertical, AppSpace.s1_5)
            .padding(.trailing, AppSpace.s1_5)
        }
        .frame(maxWidth: .infinity, minHeight: 60, alignment: .leading)
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
    }
}

/// A finished visit, read-only: what was done and what was taken. Completed visits have
/// no status moves in this app, so there is nothing to undo here; changing a payment
/// or reopening a visit happens on the website.
private struct StaffCollectedDetail: View {
    let item: StaffCollectedRow
    let model: StaffTodayModel
    let detentHeight: CGFloat?
    let onClose: () -> Void

    private var subtitle: String {
        StaffDayStack.subtitle(breed: item.booking.breed, service: item.booking.service)
    }

    var body: some View {
        ReadingScroll {
            VStack(alignment: .leading, spacing: AppSpace.s2) {
                HStack(spacing: AppSpace.s1) {
                    if let time = StaffDaySelector.timeText(item.booking.slot) {
                        Text(time)
                            .font(.headline.monospacedDigit())
                            .foregroundStyle(AppColor.textPrimary)
                    }
                    Text("Collected")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(AppColor.textPrimary)
                        .padding(.horizontal, AppSpace.s1)
                        .padding(.vertical, 3)
                        .background(AppColor.surfaceRaised, in: Capsule())
                        .overlay(Capsule().strokeBorder(AppColor.separator, lineWidth: 1.5))
                    Spacer(minLength: AppSpace.s1)
                    StaffSheetCloseButton(action: onClose)
                }

                VStack(alignment: .leading, spacing: AppSpace.half) {
                    Text(StaffDaySelector.dogName(item.booking))
                        .appHeading(.title2)
                        .foregroundStyle(AppColor.textPrimary)
                        .accessibilityAddTraits(.isHeader)
                    if !subtitle.isEmpty {
                        Text(subtitle)
                            .font(.body)
                            .foregroundStyle(AppColor.textSecondary)
                    }
                }

                VStack(alignment: .leading, spacing: AppSpace.half) {
                    SectionLabel(text: "Appointment · \(item.booking.date)")
                    Text(item.price > 0 ? "Price \(StaffCheckout.money(item.price))" : "Price unavailable")
                        .font(.headline.monospacedDigit())
                    if item.deposit > 0 {
                        Text("Deposit \(StaffCheckout.money(item.deposit))")
                            .font(.headline.monospacedDigit())
                        Text(StaffCheckout.recordedDetails(method: item.booking.depositMethod, timestamp: item.booking.depositReceivedAt))
                            .font(.footnote)
                            .foregroundStyle(AppColor.textSecondary)
                    }
                    SectionLabel(text: item.settled ? "Recorded balance payment" : "Still owed")
                    Text(item.booking.payment == StaffCheckout.paidInFull ? item.amount.map(StaffCheckout.money) ?? item.label : item.summary)
                        .font(.title3.weight(.semibold).monospacedDigit())
                        .foregroundStyle(item.settled && item.amount != nil ? AppColor.textPrimary : AppColor.warning)
                    if item.booking.payment == StaffCheckout.paidInFull {
                        Text(StaffCheckout.recordedDetails(method: item.booking.paymentMethod, timestamp: item.booking.paidAt))
                            .font(.footnote)
                            .foregroundStyle(AppColor.textSecondary)
                    }
                }

                if model.canWrite {
                    StaffTerminalHistory(bookingId: item.id, checkAttempt: false, model: model)
                }

                if !item.booking.ownerName.isEmpty {
                    VStack(alignment: .leading, spacing: AppSpace.half) {
                        SectionLabel(text: "Owner")
                        Text(item.booking.ownerName)
                            .font(.body)
                            .foregroundStyle(AppColor.textPrimary)
                    }
                }

                if !item.booking.notes.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    VStack(alignment: .leading, spacing: AppSpace.half) {
                        SectionLabel(text: "Notes")
                        Text(item.booking.notes)
                            .font(.body)
                            .foregroundStyle(AppColor.textPrimary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }

                Text("To change a payment or reopen this visit, use Today on the website.")
                    .font(.footnote)
                    .foregroundStyle(AppColor.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
                StaffWebsiteLink()
            }
            .padding(AppSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .adaptiveScreen()
        .background(AppColor.surface.ignoresSafeArea())
        .presentationDetents(staffSheetDetents(detentHeight))
        .presentationDragIndicator(.visible)
    }
}

/// The sheet height staff asked for: top edge just under the calendar button, with
/// full height one drag away. Half height until the header has been measured.
func staffSheetDetents(_ height: CGFloat?) -> Set<PresentationDetent> {
    if let height { return [.height(height), .large] }
    return [.medium, .large]
}

/// The escape hatch to the website, as a quiet footer with an arrow so it reads as
/// leaving the app, not as part of the visit.
private struct StaffWebsiteLink: View {
    var body: some View {
        Link(destination: StaffLinks.today) {
            Label("Open Today on the website", systemImage: "arrow.up.right.square")
                .font(.footnote.weight(.semibold))
                .foregroundStyle(AppColor.accentBlueDeep)
                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
        }
    }
}

/// Close, in the sheet's own top row: a round X, the way iOS sheets close, at 44pt.
/// Swiping the sheet down does the same.
struct StaffSheetCloseButton: View {
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: "xmark")
                .font(.footnote.weight(.bold))
                .foregroundStyle(AppColor.textSecondary)
                .frame(width: 32, height: 32)
                .background(AppColor.separator.opacity(0.6), in: Circle())
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Close")
    }
}

/// Tells the sheet's view when someone tries to swipe it away while
/// `interactiveDismissDisabled` holds it, so it can ask "Leave check-out?".
/// SwiftUI has no callback for that attempt, so this listens on the sheet's UIKit
/// presentation controller and hands every other delegate call on to SwiftUI's own
/// delegate untouched, so SwiftUI still learns when the sheet closes.
private struct StaffDismissAttempt: UIViewControllerRepresentable {
    let isBlocked: Bool
    let onAttempt: () -> Void

    func makeUIViewController(context: Context) -> Controller {
        Controller()
    }

    func updateUIViewController(_ controller: Controller, context: Context) {
        controller.relay.isBlocked = isBlocked
        controller.relay.onAttempt = onAttempt
        controller.attach()
    }

    final class Controller: UIViewController {
        let relay = Relay()

        override func viewWillAppear(_ animated: Bool) {
            super.viewWillAppear(animated)
            attach()
        }

        func attach() {
            guard let presentation = parent?.presentationController ?? presentationController,
                  presentation.delegate !== relay else { return }
            relay.original = presentation.delegate
            presentation.delegate = relay
        }
    }

    @MainActor
    final class Relay: NSObject, UIAdaptivePresentationControllerDelegate {
        /// SwiftUI's own delegate. Read from `responds(to:)`, which UIKit calls on the
        /// main thread like every other delegate call.
        nonisolated(unsafe) weak var original: (any UIAdaptivePresentationControllerDelegate)?
        var isBlocked = false
        var onAttempt: () -> Void = {}

        func presentationControllerShouldDismiss(_ presentationController: UIPresentationController) -> Bool {
            if isBlocked { return false }
            return original?.presentationControllerShouldDismiss?(presentationController) ?? true
        }

        func presentationControllerDidAttemptToDismiss(_ presentationController: UIPresentationController) {
            original?.presentationControllerDidAttemptToDismiss?(presentationController)
            onAttempt()
        }

        func presentationControllerWillDismiss(_ presentationController: UIPresentationController) {
            original?.presentationControllerWillDismiss?(presentationController)
        }

        func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
            original?.presentationControllerDidDismiss?(presentationController)
        }

        // Anything else SwiftUI's delegate answers (adaptive styles and the like) goes to it.
        nonisolated override func responds(to aSelector: Selector!) -> Bool {
            super.responds(to: aSelector) || (original?.responds(to: aSelector) ?? false)
        }

        nonisolated override func forwardingTarget(for aSelector: Selector!) -> Any? {
            if let original, original.responds(to: aSelector) { return original }
            return super.forwardingTarget(for: aSelector)
        }
    }
}

extension Color {
    /// A status colour from `StaffStatusPalette`. Falls back to the app's primary text colour.
    init(hex: String) {
        if let rgb = StaffStatusPalette.rgb(hex) {
            self.init(.sRGB, red: rgb.red, green: rgb.green, blue: rgb.blue, opacity: 1)
        } else {
            self = AppColor.textPrimary
        }
    }
}

#Preview("Today") {
    StaffTodayView(client: nil)
}
