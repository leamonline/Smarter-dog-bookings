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
    /// The whole screen's height, which the line round the folded screen is drawn to.
    @State private var screenHeight: CGFloat = 0
    /// Whether the drag under way began with the last row already in view.
    @State private var pullBeganAtEnd = false
    @State private var showingCalendar = false
    @State private var showingReleased = false
    /// What a tap on the grid or under the month brought up.
    @State private var daySheet: StaffDaySheet?
    @State private var pendingDidntShow: StaffDayRow?
    /// The date the list last scrolled itself for, so it only does so once per day shown.
    @State private var scrolledFor: String?
    /// True while the screen is split into two columns, with the open booking on the right.
    @State private var isPaired = false
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.openStaffDay) private var openStaffDay
    /// The month the half-open calendar was turned to; nil follows the chosen day.
    @State private var monthShown: String?
    /// The day whose history is slid up over its column.
    @State private var historyDay: String?
    /// True where the upright layout puts the date along the top strip.
    @State private var hasDateBar = false
    /// True on the folded screen, where one line runs round the whole day.
    @State private var hasCameraFrame = false
    @Environment(\.colorScheme) private var scheme
    @GestureState(resetTransaction: Transaction(animation: .spring(duration: 0.3))) private var pull: StaffDiaryPull?
    @State private var gridHeight: CGFloat = 0
    @Environment(\.screenSafeArea) private var safeArea
    @Environment(\.openStaffTab) private var openStaffTab
    @Environment(\.hasStaffMessages) private var hasStaffMessages
    @ScaledMetric(relativeTo: .title2) private var dateBadge: CGFloat = 46
    @Environment(\.dynamicTypeSize) private var gridTypeSize

    /// `clock` is the real time in the app. Debug sample mode pins it.
    init(
        client: StaffDiaryClient? = SupabaseStaffDayClient.shared,
        clock: @escaping @Sendable () -> Date = { Date() }
    ) {
        _model = State(initialValue: StaffDiaryModel(client: client, clock: clock))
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

    // MARK: - Three days

    /// The space between one row's boxes and the next, with the guide line in its middle.
    /// The top half of an upright screen holds the whole day, so its rows sit closer.
    private var rowGap: CGFloat { hasDateBar ? 3 : 5 }
    /// Room under the last line for each day's closing rule.
    private let footRoom: CGFloat = 16

    /// Every box on the wide grid is one height: what lets the day fit the screen, never less
    /// than a booked box's lines need at the chosen text size.
    @ScaledMetric(relativeTo: .footnote) private var roomyBox: CGFloat = 56

    /// At larger text the breed may run to two lines.
    private var detailLines: Int { gridTypeSize > .xLarge ? 2 : 1 }

    private var bookedBoxNeeds: CGFloat {
        let traits = UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(gridTypeSize))
        let line = UIFont.preferredFont(forTextStyle: .footnote, compatibleWith: traits).lineHeight
        // The name, then the breed, which may wrap, with a little air.
        return (CGFloat(1 + detailLines) * line).rounded(.up) + (hasDateBar ? 0 : 6)
    }

    private func boxHeight(_ space: CGFloat, rows: Int) -> CGFloat {
        let each = space / CGFloat(max(rows, 1)) - rowGap
        let needs = bookedBoxNeeds
        return min(max(roomyBox, needs), max(needs, each.rounded(.down)))
    }

    /// One layout for the flat and half-open screen. The day and the card are the same views
    /// in both, so folding or opening keeps the booking and anything typed into its check-out.
    private func wideView(fitsThree: Bool, fold: StaffDiaryFold?) -> some View {
        SideRail(showsRail: fitsThree) {
            GeometryReader { space in
                let open = openRow
                // Both wide layouts have the times down the left of the days, like the margin
                // the clock and menu keep on the right.
                let times = fitsThree
                    ? StaffDiarySelector.timeColumnWidth(leadingSafeArea: safeArea.leading)
                    : StaffDiarySelector.timeColumnWidth(leadingSafeArea: .infinity)
                let panes = StaffDiarySelector.panes(
                    total: space.size.width, fold: fold, cardOpen: open != nil, timeColumn: times)
                HStack(alignment: .top, spacing: panes.spacing) {
                    if let width = panes.calendar {
                        monthPane
                            .frame(width: width)
                            .transition(reduceMotion ? .opacity : .move(edge: .leading).combined(with: .opacity))
                    }
                    daysPane(fitsThree: fitsThree, cardOpen: open != nil, timeColumn: times)
                        .frame(width: panes.days)
                    if let open, let width = panes.card {
                        StaffRowDetail(row: open, model: model.actions, detentHeight: nil, presentation: .card) {
                            selectedID = nil
                        }
                        .id(open.id)
                        .padding(AppSpace.s1)
                        .frame(width: width)
                        .transition(reduceMotion ? .opacity : .move(edge: .trailing).combined(with: .opacity))
                    }
                }
                .padding(.leading, panes.leading)
                .animation(reduceMotion ? nil : .easeInOut(duration: 0.3), value: panes)
            }
        } rail: {
            dayRail
        }
    }

    // MARK: - Upright screens

    /// The times down the left of an upright grid. Narrower than on the wide screen, where
    /// they mirror the margin under the clock.
    private let uprightTimes: CGFloat = 64
    /// The gap each side of the day and its notes where they share a screen. The status
    /// circle's centre is 48 points in from the right edge, so it sits central in this.
    private let halvesGap: CGFloat = 96
    /// Where the folded screen keeps its camera and clock, measured from the top corner: the
    /// camera hole's centre is 48 points in and down and 37 across, and the clock's centre
    /// is 93 down. The date circle mirrors the camera and the first time sits level with
    /// the clock.
    private let cameraInset = CameraFrame.inset
    private let cameraSize = CameraFrame.size
    private let clockCentre = CameraFrame.clockCentre
    /// The folded screen's rows: 08:30 to 12:00, under an empty one level with the clock.
    private let foldedRows = 8
    /// The clock's own lettering, so the times down an upright day match it.
    private let clockLettering = CameraFrame.clockLettering
    private let clockWidth = CameraFrame.clockWidth
    /// The clear space between the clock and the line round the screen. The times keep it from
    /// the left edge, the seats keep it from the times, and the seats stop it short of the clock.
    private let clockGap: CGFloat = 8
    /// The clock's lettering is this wide for a time, so the seats start a gap after it.
    private let timesWidth: CGFloat = 43

    /// A screen held upright. Narrow, it is one day. With room, the day is in the top half
    /// and its two notes are below; half folded, the top half is on the other side of the
    /// hinge and only the notes are drawn here. The calendar and arrows are a pill just
    /// above the system's own, lying the same way.
    private func uprightView(
        _ layout: StaffDiaryUpright, separated: Bool, margin: CGFloat, below: CGFloat
    ) -> some View {
        // The folded screen keeps a margin under its camera and clock, where the system's
        // tab pill stands upright. With no margin the tab bar lies along the foot.
        let inMargin = margin >= 56
        // Folded, this screen draws both menus itself, mirroring the camera hole.
        let ownMenus = inMargin && layout == .dayOnly
        return SideRail(showsRail: inMargin && !ownMenus, railBottom: max(8, StaffDiarySelector.tabPillReach - below)) {
            GeometryReader { space in
                VStack(spacing: AppSpace.half) {
                    if layout == .dayOnly {
                        dayOnlyPane(besideCamera: inMargin)
                    } else {
                        if !separated {
                            // Half of everything, so the divide sits where the fold would.
                            dayCalendar(showsPill: !inMargin)
                                .frame(height: (space.size.height / 2).rounded())
                        }
                        lowerHalf
                    }
                    // With the day in the top half, its pill stands beside it instead.
                    if !inMargin && layout == .dayOnly {
                        footRail.padding(.bottom, AppSpace.s1)
                    }
                }
            }
            // Folded, the rows run down to the line round the screen, past the foot's inset.
            .ignoresSafeArea(.container, edges: ownMenus ? .bottom : [])
            .padding(.top, inMargin && layout == .dayOnly ? 0 : AppSpace.s1)
            // Off the screen's edge, where no side margin does that already.
            .padding(.trailing, inMargin || layout == .halves ? 0 : AppSpace.s1)
            // Out to a gap short of the clock.
            .padding(
                .trailing,
                ownMenus ? min(0, cameraInset + clockWidth / 2 + clockGap - AppSpace.half - margin) : 0)
        } rail: {
            dayRail
        }
        .environment(\.screenSafeArea, EdgeInsets(top: 0, leading: 0, bottom: 0, trailing: margin))
    }

    /// The one narrow day. An opened booking takes the whole of it, over the grid so that
    /// the day keeps its place underneath.
    private func dayOnlyPane(besideCamera: Bool) -> some View {
        ZStack {
            ZStack(alignment: .top) {
                daysPane(
                    fitsThree: true, cardOpen: false,
                    timeColumn: besideCamera ? clockGap * 2 + timesWidth : uprightTimes,
                    datedAbove: besideCamera, framed: true, besideClock: besideCamera)
                    .simultaneousGesture(uprightSwipe)
            }
            .accessibilityHidden(openRow != nil)
            if let open = openRow {
                bookingCard(open)
                    .background(AppColor.surface)
                    .transition(reduceMotion ? .opacity : .move(edge: .trailing).combined(with: .opacity))
            }
        }
        .animation(reduceMotion ? nil : .easeInOut(duration: 0.3), value: openRow?.id)
    }

    /// The top half: the chosen day, its date over the times down the side. It opens on the
    /// half hour holding now, and has no history under it, as the notes are already below.
    /// The calendar and arrows stand beside it, in a margin as wide as the times' one.
    private func dayCalendar(showsPill: Bool) -> some View {
        HStack(spacing: 0) {
            daysPane(
                fitsThree: true, cardOpen: false, timeColumn: halvesGap,
                opensAtNow: true, swipesToHistory: false, datedAbove: true, framed: true)
                .simultaneousGesture(uprightSwipe)
            if showsPill {
                // The grid's own edge spacing makes up the rest of the gap; the nudge puts
                // the pill on the gap's centre line.
                dayRail
                    .frame(width: halvesGap - AppSpace.half)
                    .offset(x: -AppSpace.half / 2)
            }
        }
    }

    /// The bottom half: the day's two notes side by side, or the booking staff have open.
    @ViewBuilder
    private var lowerHalf: some View {
        if let open = openRow {
            bookingCard(open)
        } else if case .loaded(let day) = model.state {
            VStack(spacing: AppSpace.half) {
                HStack(alignment: .top, spacing: AppSpace.s2) {
                    notePane { dayNotesNote(day, minHeight: $0, scrolls: true) }
                    notePane { historyNote(day, minHeight: $0, scrolls: true) }
                }
                HStack(spacing: AppSpace.s1_5) {
                    dayControlButton(.settings, compact: true)
                    dayControlButton(.availability, compact: true)
                }
                .padding(.bottom, AppSpace.s1_5)
            }
            .padding(.horizontal, halvesGap)
        } else if model.state == .failed {
            unloaded("\(StaffDaySelector.dateText(model.date))'s notes couldn't be loaded.")
        } else {
            ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    /// One note filling its share of the half. The paper always fits; more than it holds
    /// scrolls on it.
    private func notePane<Note: View>(@ViewBuilder _ note: @escaping (_ height: CGFloat) -> Note) -> some View {
        GeometryReader { space in
            note(max(0, space.size.height - AppSpace.s1_5 * 2))
                .padding(.vertical, AppSpace.s1_5)
        }
    }

    private func bookingCard(_ row: StaffDayRow) -> some View {
        StaffRowDetail(row: row, model: model.actions, detentHeight: nil, presentation: .card) {
            selectedID = nil
        }
        .id(row.id)
        .padding(AppSpace.s1)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    /// The calendar and arrows as a flat pill, the size and lettering of the tab bar under it.
    private var footRail: some View {
        HStack(spacing: 0) {
            footButton("calendar", word: "Dates", label: "Choose a date") { showingCalendar = true }
            footButton("chevron.left", word: "Back", label: "Back one day") { turn(forward: false) }
            footButton("chevron.right", word: "Forward", label: "Forward one day") { turn(forward: true) }
        }
        .padding(4)
        .modifier(BarPill())
        .accessibilityElement(children: .contain)
    }

    private func footButton(_ systemName: String, word: String, label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 3) {
                Image(systemName: systemName)
                    .font(.system(size: 20, weight: .semibold))
                    .frame(height: 24)
                Text(word)
                    .font(.system(size: 10, weight: .semibold))
            }
            .foregroundStyle(Color.primary)
            .frame(width: 88, height: 54)
            .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
    }

    private func turn(forward: Bool) {
        selectedID = nil
        historyDay = nil
        Task { await model.turnDays(forward: forward) }
    }

    /// A sideways swipe on the upright grid moves it on by one day.
    private var uprightSwipe: some Gesture {
        DragGesture(minimumDistance: 24)
            .onEnded { value in
                guard let direction = Self.swipeDirection(value) else { return }
                turn(forward: direction < 0)
            }
    }

    /// The month on its card, with the chosen day's controls under it.
    private var monthPane: some View {
        ViewThatFits(in: .vertical) {
            monthColumn
            ReadingScroll { monthColumn }
        }
        .frame(maxHeight: .infinity, alignment: .top)
    }

    private var monthColumn: some View {
        VStack(spacing: AppSpace.s1_5) {
            monthGrid
                .background(V2Color.card, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                .v2Shadow()
            ForEach([StaffDayControl.settings, .availability]) { control in
                dayControlButton(control)
            }
        }
        .padding(AppSpace.s1_5)
    }

    /// `compact` is for narrow room under the notes: one line, with the date left to the
    /// day's heading above and to the spoken label.
    private func dayControlButton(_ control: StaffDayControl, compact: Bool = false) -> some View {
        Button {
            daySheet = StaffDaySheet(control: control, date: model.date)
        } label: {
            HStack(spacing: AppSpace.s1_5) {
                Image(systemName: control.symbol)
                    .font(.body.weight(.semibold))
                    .foregroundStyle(AppColor.accentBlueDeep)
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text(control.title)
                        .font(.body.weight(.semibold))
                        .foregroundStyle(AppColor.textPrimary)
                        .lineLimit(compact ? 1 : 2)
                        .minimumScaleFactor(compact ? 0.7 : 1)
                    if !compact {
                        Text(StaffDaySelector.dateText(model.date))
                            .font(.footnote)
                            .foregroundStyle(AppColor.textSecondary)
                    }
                }
                Spacer(minLength: compact ? 0 : AppSpace.s1)
                if !compact {
                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(AppColor.textSecondary)
                        .accessibilityHidden(true)
                }
            }
            .multilineTextAlignment(.leading)
            .frame(minHeight: 44)
            .padding(.horizontal, compact ? AppSpace.s1_5 : AppSpace.s2)
            .padding(.vertical, AppSpace.s1)
            .background(V2Color.card, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .v2Shadow()
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(control.title), \(StaffDaySelector.dateText(model.date))")
    }

    private var monthGrid: some View {
        StaffMonthGrid(
            month: monthShown ?? model.date,
            selected: model.date,
            today: model.today,
            onTurn: { monthShown = StaffDiarySelector.monthStart(monthShown ?? model.date, shiftedBy: $0) },
            onPick: { date in
                monthShown = nil
                Task { await model.show(date) }
            }
        )
        .padding(AppSpace.s2)
    }

    /// The days the grid draws: three on the flat screen, otherwise the chosen one. Only
    /// read days are ever drawn; nil while what was asked for is loading or unknown.
    private func gridContent(fitsThree: Bool, cardOpen: Bool) -> (all: [StaffDiaryDay], focus: String?)? {
        var chosen: StaffDiaryDay?
        if case .loaded(let day) = model.state, day.date == model.date { chosen = day }
        var three: [StaffDiaryDay]?
        if fitsThree, case .loaded(let days) = model.range { three = days }
        if cardOpen {
            // The card's day stays beside it even if a neighbour couldn't be read.
            guard let chosen else { return nil }
            return (three ?? [chosen], chosen.date)
        }
        if fitsThree { return three.map { ($0, nil) } }
        return chosen.map { ([$0], nil) }
    }

    private func daysPane(
        fitsThree: Bool, cardOpen: Bool, timeColumn: CGFloat, opensAtNow: Bool = false,
        swipesToHistory: Bool = true, datedAbove: Bool = false, framed: Bool = false,
        besideClock: Bool = false
    ) -> some View {
        let content = gridContent(fitsThree: fitsThree, cardOpen: cardOpen)
        let failed = fitsThree && !cardOpen ? model.range == .failed : model.state == .failed
        let name = fitsThree && !cardOpen && model.span > 1 ? "These days" : StaffDaySelector.dateText(model.date)
        return VStack(spacing: 0) {
            if let content {
                if model.isStale || (fitsThree && model.isRangeStale) {
                    staleNote.padding(.horizontal, AppSpace.s2)
                }
                timeGrid(content.all, only: content.focus, timeColumn: timeColumn, opensAtNow: opensAtNow,
                    swipesToHistory: swipesToHistory, datedAbove: datedAbove, framed: framed, besideClock: besideClock)
            } else if failed {
                unloaded("\(name) couldn't be loaded, so nothing is shown as free.")
            } else {
                ProgressView("Loading \(name)")
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
    }

    /// The wide screen's own controls, in a pill above the tab bar's.
    private var dayRail: some View {
        VStack(spacing: 0) {
            railButton("calendar", label: "Choose a date") { showingCalendar = true }
            railButton("chevron.left", label: "Back one day") {
                selectedID = nil
                historyDay = nil
                Task { await model.turnDays(forward: false) }
            }
            railButton("chevron.right", label: "Forward one day") {
                selectedID = nil
                historyDay = nil
                Task { await model.turnDays(forward: true) }
            }
        }
        .padding(.horizontal, 2)
        .padding(.vertical, 4)
        .modifier(BarPill())
        .accessibilityElement(children: .contain)
        .accessibilitySortPriority(1)
    }

    private func railButton(
        _ systemName: String, label: String, selected: Bool = false, action: @escaping () -> Void
    ) -> some View {
        RailButton(systemName: systemName, label: label, selected: selected, action: action)
    }

    /// The folded screen's buttons: a pill, and "More" in a black circle the camera hole's
    /// size, as far in from its corner as the hole is.
    private var cameraMenus: some View {
        GeometryReader { screen in
            Color.clear
                .allowsHitTesting(false)
                .onChange(of: screen.size.height, initial: true) { _, height in screenHeight = height }

            let right = screen.size.width - cameraInset
            let foot = screen.size.height - cameraInset
            CameraStatus(width: screen.size.width)
            if historyDay == nil && openRow == nil {
                SalonBanner(camera: right)
                // Level with the clock, which ends the line, and starting where the cards do.
                let start = clockGap * 2 + timesWidth
                let width = SalonBanner.dogEdge(camera: right) - clockGap - start
                clockLine
                    .frame(width: width)
                    .position(x: start + width / 2, y: clockCentre)
            }

            menuPill
                // Sat just above "More".
                .position(x: right, y: foot - cameraSize / 2 - AppSpace.s1 - menuPillHeight / 2)
            CameraCornerButton(systemName: "ellipsis", label: "More") { openStaffTab?(.more) }
                .position(x: right, y: foot)
        }
    }

    /// The day, written as the status clock is.
    private var clockLine: some View {
        Text(StaffDaySelector.dateText(model.date))
            .font(.system(size: clockLettering, weight: .bold, design: .rounded))
            .textCase(.uppercase)
            .foregroundStyle(Color.primary)
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }

    /// The same glass pill as the open screen's, holding this day's controls and the screens.
    private var menuPill: some View {
        VStack(spacing: 0) {
            railButton("calendar", label: "Choose a date") { showingCalendar = true }
            railButton("chevron.left", label: "Back one day") {
                selectedID = nil
                historyDay = nil
                Task { await model.turnDays(forward: false) }
            }
            railButton("chevron.right", label: "Forward one day") {
                selectedID = nil
                historyDay = nil
                Task { await model.turnDays(forward: true) }
            }
            railButton("list.bullet.rectangle.portrait.fill", label: "Today") { openStaffTab?(.today) }
            railButton("book.fill", label: "Diary", selected: true) {}
                .accessibilityValue(
                    StaffDaySelector.headerDateText(model.date, isToday: model.isShowingToday))
                .accessibilityAction(named: "Show history and notes") { historyDay = model.date }
            if hasStaffMessages {
                railButton("message.fill", label: "Messages") { openStaffTab?(.messages) }
            }
        }
        .padding(.horizontal, 2)
        .padding(.vertical, 4)
        .modifier(BarPill())
        .accessibilityElement(children: .contain)
    }

    private var menuPillHeight: CGFloat { (hasStaffMessages ? 6 : 5) * RailButton.height + 8 }

    private func unloaded(_ message: String) -> some View {
        VStack(spacing: AppSpace.s2) {
            Text(message)
                .font(.headline)
                .foregroundStyle(AppColor.textPrimary)
                .multilineTextAlignment(.center)
            Button("Try again") { Task { await model.load() } }
                .font(.body.weight(.semibold))
                .foregroundStyle(AppColor.accentBlueDeep)
                .frame(minWidth: 44, minHeight: 44)
        }
        .padding(AppSpace.s3)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    /// The three days share one set of time rows and one scroll, so a time is always level
    /// across them. Anything that differs from day to day sits above or below the rows.
    private func timeGrid(
        _ all: [StaffDiaryDay], only focus: String?, timeColumn: CGFloat, opensAtNow: Bool = false,
        swipesToHistory: Bool = true, datedAbove: Bool = false, framed: Bool = false,
        besideClock: Bool = false
    ) -> some View {
        // The rows come from all three days, so none moves when one day is shown alone.
        // A framed day lists every time added to it too, scrolling to them between its lines.
        let times = framed ? StaffDiarySelector.sharedTimes(all) : StaffDiarySelector.gridTimes(all)
        let days = focus.map { date in all.filter { $0.date == date } } ?? all
        return VStack(spacing: 0) {
            gridRow(days, timeColumn: timeColumn, slides: false, ruled: true) { day in
                if datedAbove {
                    headingNotices(day, shown: times)
                } else {
                    dayHeading(day, shown: times, beside: days.count > 1, underlined: !framed)
                        // Swiping the date down also puts the day back.
                        .simultaneousGesture(
                            historyDrag(day.date),
                            including: swipesToHistory && historyDay == day.date ? .all : .subviews)
                }
            }
            .padding(.top, datedAbove ? 0 : 4)
            .padding(.bottom, datedAbove ? 0 : 3)
            // Opens at the top of the day, never part way down it.
            GeometryReader { space in
                // Framed, the two lines stand still with exactly the usual day between them.
                let usual = framed ? max(1, times.filter { BookingSlots.canonical.contains($0) }.count) : times.count
                let room = space.size.height - (framed ? 2 * edgeRuleHeight : 0)
                // Beside the status strip the folded rows fill from just under the date to the
                // line round the screen, which lies where the next row's box would start.
                let paneTop = space.frame(in: .global).minY
                let lineTop = (screenHeight > 0 ? screenHeight : space.frame(in: .global).maxY)
                    - ScreenEdgeLine.inset - edgeRuleHeight / 2
                let rowsTop = clockCentre + clockLettering - rowGap / 2
                let pitch = (lineTop - rowGap / 2 - rowsTop) / CGFloat(foldedRows)
                let height = besideClock
                    ? max(bookedBoxNeeds, pitch - rowGap)
                    : boxHeight(room - (framed ? 0 : footRoom), rows: usual)
                let lead = besideClock ? max(0, rowsTop - paneTop) : 0
                let window = besideClock
                    ? CGFloat(foldedRows) * (height + rowGap)
                    : framed ? min(room, CGFloat(usual) * (height + rowGap)) : space.size.height
                let whole = CGFloat(times.count) * (height + rowGap) + (framed ? 0 : footRoom)
                let usualFits = CGFloat(usual) * (height + rowGap) <= room + 2
                // Where the day fits, a swipe up is free to mean history. Where it has to
                // scroll, a handle at the end of the day opens it instead.
                let fits = whole <= window + 2 && !days.contains { !$0.otherTimes.isEmpty }
                ScrollViewReader { proxy in
                VStack(spacing: 0) {
                if lead > 0 { Color.clear.frame(height: lead) }
                if framed && !besideClock { edgeRule(days) }
                ReadingScroll {
                    VStack(spacing: 0) {
                        ForEach(times, id: \.self) { time in
                            gridRow(
                                days, timeColumn: timeColumn, time: time, clock: framed,
                                flush: besideClock
                            ) { day in
                                // Times are in the boxes only where no column shows them.
                                timeCell(day, time: time, shown: times, height: height, showsTime: timeColumn == 0)
                                    .contentShape(Rectangle())
                                    .simultaneousGesture(historyDrag(day.date), including: swipesToHistory && fits ? .all : .subviews)
                            }
                            .padding(.vertical, rowGap / 2)
                            .background(alignment: .top) {
                                // The fixed line stands where the first row's rule would.
                                if !framed || time != times.first { guideLine(timeColumn: timeColumn) }
                            }
                            .id(time)
                        }
                        if !framed {
                            guideLine(timeColumn: timeColumn)
                            footLines(days, timeColumn: timeColumn)
                                .padding(.top, 9)
                        }
                        if days.contains(where: { !$0.otherTimes.isEmpty }) {
                            gridRow(days, timeColumn: timeColumn) { dayExtras($0) }
                        }
                        // The folded screen shows no arrow: a pull past its end does the same.
                        if swipesToHistory && !fits && !besideClock {
                            gridRow(days, timeColumn: timeColumn) { historyHandle($0) }
                        }
                    }
                }
                // Hung just under a shut day's date, moving with its sheet.
                .overlay(alignment: .top) {
                    if days.contains(where: StaffDiarySelector.isShut) {
                        gridRow(days, timeColumn: timeColumn, slides: true) { day in
                            if StaffDiarySelector.isShut(day) {
                                StaffClosedSign(date: day.date)
                                    .padding(.top, 8)
                                    .frame(maxWidth: .infinity)
                            } else {
                                Color.clear.frame(height: 1)
                            }
                        }
                        .allowsHitTesting(false)
                    }
                }
                .scrollDisabled(pull != nil)
                .scrollIndicators(besideClock ? .hidden : .automatic)
                // A second pull, begun at the last row, brings up the day's history and notes.
                .onScrollPhaseChange { old, _, context in
                    let shown = context.geometry
                    let past = shown.contentOffset.y + shown.containerSize.height
                        - max(shown.contentSize.height, shown.containerSize.height)
                    // A first swipe only brings the later times, however hard it is.
                    if old == .idle { pullBeganAtEnd = past > -20 }
                    if besideClock && swipesToHistory && old == .interacting && pullBeganAtEnd && past > 40 {
                        historyDay = days.first?.date
                    }
                }
                // A grid too short for its times opens on the half hour holding now, once per
                // day shown. Where they all fit it opens at the first, whatever follows them.
                .task(id: days.map(\.date)) {
                    // The folded screen always opens at 08:30.
                    guard opensAtNow, !besideClock, !usualFits, let now = days.compactMap(\.nowSlot).first else { return }
                    proxy.scrollTo(now, anchor: .top)
                }
                .frame(height: framed ? max(0, window) : nil)
                // Nothing of a later row shows under the rule.
                .clipped()
                if framed {
                    // The rule under the last row in view, as between any two rows.
                    if besideClock { guideLine(timeColumn: timeColumn) } else { edgeRule(days) }
                    Spacer(minLength: 0)
                }
                }
                }
            }
            .refreshable { await model.load() }
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { gridHeight = $0 }
            // The history lies under the date, never over it.
            .overlay {
                gridRow(days, timeColumn: timeColumn, slides: false) { day in
                    historyLayer(day)
                }
            }
            .clipped()
        }
        // Behind everything and never moving: the silhouette low in a shut day's column.
        .background {
            gridRow(days, timeColumn: timeColumn, slides: false) { day in
                if StaffDiarySelector.isShut(day) { shutMark } else { Color.clear }
            }
        }
        .clipped()
        .animation(reduceMotion ? .easeOut(duration: 0.2) : .spring(duration: 0.35), value: historyDay)
    }

    /// The thin rule between one half hour and the next, across the days but not the times.
    private func guideLine(timeColumn: CGFloat) -> some View {
        Rectangle()
            .fill(AppColor.separator)
            .frame(height: 1)
            .padding(.leading, max(0, timeColumn - AppSpace.half))
            .accessibilityHidden(true)
    }

    private let edgeRuleHeight: CGFloat = 3

    /// The line above the first time and below the last of a framed day, from the left edge
    /// of the screen to the end of the seats. Yellow today, blue on other days.
    private func edgeRule(_ days: [StaffDiaryDay]) -> some View {
        Rectangle()
            .fill(Color(hex: days.first?.isToday == true ? StaffDiaryPalette.footYellow : StaffDiaryPalette.footBlue))
            .frame(height: edgeRuleHeight)
            .padding(.trailing, AppSpace.half)
            // The line round the folded screen stands in for these, which keep their room.
            .opacity(hasCameraFrame ? 0 : 1)
            .accessibilityHidden(true)
    }

    /// One line closing the foot of each day, in its heading's colour.
    private func footLines(_ days: [StaffDiaryDay], timeColumn: CGFloat) -> some View {
        gridRow(days, timeColumn: timeColumn) { day in
            Capsule()
                .fill(Color(hex: day.isToday ? StaffDiaryPalette.footYellow : StaffDiaryPalette.footBlue))
                .frame(height: 3)
                .padding(.horizontal, AppSpace.s1_5)
                .accessibilityHidden(true)
        }
    }

    private func gridRow<Cell: View>(
        _ days: [StaffDiaryDay], timeColumn: CGFloat, time: String? = nil, slides: Bool = true, fills: Bool = false,
        ruled: Bool? = nil, clock: Bool = false, flush: Bool = false,
        @ViewBuilder cell: @escaping (StaffDiaryDay) -> Cell
    ) -> some View {
        HStack(alignment: .top, spacing: AppSpace.s1_5) {
            // Every row of the grid starts with the same column, so the times scroll with
            // their boxes. The boxes already say the time aloud, so this one is silent.
            if timeColumn > 0 {
                Group {
                    if let time {
                        // On an upright day these are the clock's own letters: rounded, at its
                        // size and solid.
                        Text(time)
                            .font(.system(size: clock ? clockLettering : 17,
                                weight: clock ? .bold : .semibold, design: clock ? .rounded : .default))
                            .lineLimit(1)
                            .fixedSize()
                            .foregroundStyle(
                                days.contains { $0.nowSlot == time }
                                    ? AppColor.destructive : clock ? Color.primary : AppColor.textPrimary)
                    } else {
                        // No height of its own, or a row with nothing in it still takes ten points.
                        Color.clear.frame(height: 0)
                    }
                }
                .frame(width: timeColumn - AppSpace.s1_5 - AppSpace.half, alignment: flush ? .leading : .center)
                // Flush times start a gap in from the screen's edge.
                .offset(x: flush ? clockGap - AppSpace.half : 0)
                .frame(maxHeight: .infinity)
                .allowsHitTesting(false)
                .accessibilityHidden(true)
            }
            ForEach(days, id: \.date) { day in
                cell(day)
                    // Everything of one date moves together, like a single sheet.
                    .offset(y: slides && !reduceMotion ? -lift(day.date) : 0)
                    .accessibilityHidden(slides && historyDay == day.date)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    // A rule down the gap marks where one date ends and the next begins.
                    .overlay(alignment: .leading) {
                        Rectangle()
                            .fill(AppColor.separator)
                            .frame(width: 1)
                            .padding(.vertical, -rowGap)
                            .offset(x: -AppSpace.s1_5 / 2)
                            .opacity(!(ruled ?? slides) || day.date == days.first?.date ? 0 : 1)
                    }
            }
        }
        // The layers behind and over the day fill the grid. Every row of content, the fixed
        // date row among them, is as tall as what it holds.
        .fixedSize(horizontal: false, vertical: (ruled ?? slides) && !fills)
        .padding(.horizontal, AppSpace.half)
    }

    /// The date in a round badge, the weekday over the month beside it, and "Today" on today.
    /// `beside` is true with other days showing, where the chosen one needs marking out.
    private func dayHeading(
        _ day: StaffDiaryDay, shown: [String], beside: Bool, underlined: Bool = true
    ) -> some View {
        let parts = StaffDaySelector.dateText(day.date).split(separator: " ").map(String.init)
        let (weekday, number, month) = parts.count == 3 ? (parts[0], parts[1], parts[2]) : ("", day.date, "")
        let extra = StaffDiarySelector.unshownOpenTimes(day, shown: shown)
        let ink = Color(hex: StaffDiaryPalette.ink)
        let chosen = beside && !day.isToday && day.date == model.date
        let shape = RoundedRectangle(cornerRadius: 10, style: .continuous)
        return VStack(spacing: 2) {
            Button {
                openStaffDay?(day.date)
            } label: {
                HStack(spacing: AppSpace.s1) {
                    Text(number)
                        .font(.title.weight(.bold))
                        .monospacedDigit()
                        .frame(width: dateBadge, height: dateBadge)
                        .background(
                            Color(hex: day.isToday ? StaffDiaryPalette.circleYellow : StaffDiaryPalette.circleBlue),
                            in: Circle())
                    VStack(alignment: .leading, spacing: -1) {
                        Text(weekday).font(.title3.weight(.bold))
                        Text(month).font(.title3)
                    }
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                    Spacer(minLength: 0)
                    // Where there is no room for the word, the yellow still says it.
                    if day.isToday {
                        ViewThatFits(in: .horizontal) {
                            Text("Today")
                                .font(.subheadline.weight(.bold))
                                .foregroundStyle(.white)
                                .fixedSize()
                                .padding(.horizontal, 10)
                                .padding(.vertical, 4)
                                .background(Color(hex: StaffDiaryPalette.todayPill), in: Capsule())
                            Color.clear.frame(width: 0, height: 0)
                        }
                    }
                }
                .foregroundStyle(ink)
                .padding(.horizontal, AppSpace.s1_5)
                .padding(.vertical, 4)
                .frame(maxWidth: .infinity, minHeight: 56)
                .background(
                    Color(hex: day.isToday ? StaffDiaryPalette.headerYellow : StaffDiaryPalette.headerBlue),
                    in: shape)
                .overlay(shape.strokeBorder(AppColor.accentBlueDeep, lineWidth: chosen ? 2 : 0))
                .overlay(alignment: .bottom) {
                    if day.isToday && underlined {
                        Capsule()
                            .fill(Color(hex: StaffDiaryPalette.todayRule))
                            .frame(height: 3)
                            .padding(.horizontal, 4)
                    }
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(StaffDaySelector.headerDateText(day.date, isToday: day.isToday))
            .accessibilityHint("Opens this day in Today")
            .accessibilityAddTraits(chosen ? [.isButton, .isHeader, .isSelected] : [.isButton, .isHeader])
            .accessibilityAction { openStaffDay?(day.date) }
            .accessibilityAction(named: "Show history and notes") { historyDay = day.date }
            headingNotices(day, shown: shown)
        }
        .fixedSize(horizontal: false, vertical: true)
    }

    /// What has to be said about a day under its date, whichever way the date is drawn.
    private func headingNotices(_ day: StaffDiaryDay, shown: [String]) -> some View {
        let extra = StaffDiarySelector.unshownOpenTimes(day, shown: shown)
        return VStack(spacing: 2) {
            // No counts here: Today gives those, and the seats below speak for themselves.
            Group {
                if !day.isOpen && !day.hasBookings && day.settingsUnreadable {
                    Text("Salon closed")
                }
                // A closure is written in its own closed space; only one with none is named here.
                ForEach(Array(StaffDiarySelector.closureNotes(day, times: shown).elsewhere.enumerated()), id: \.offset) { _, closure in
                    Text(StaffDiarySelector.closureText(closure))
                }
                if !extra.isEmpty {
                    Text("Extra time open: \(extra.joined(separator: ", "))")
                }
                if !day.isOpen && day.hasBookings {
                    Text("Salon closed, but these bookings are still on it.")
                }
                if day.settingsUnreadable {
                    Text("Some settings couldn't be read, so a blocked seat may show as free.")
                }
            }
            .font(.caption.weight(.semibold))
            .foregroundStyle(AppColor.textPrimary)
        }
        .fixedSize(horizontal: false, vertical: true)
    }

    // MARK: - The date along the top

    /// The date across the top strip of an upright screen: its circle as big as the status
    /// circle and as far in, but from the left. Today is yellow and other days blue.
    private var dateBar: some View {
        let parts = StaffDaySelector.dateText(model.date).split(separator: " ").map(String.init)
        let (weekday, number, month) = parts.count == 3 ? (parts[0], parts[1], parts[2]) : ("", model.date, "")
        let today = model.isShowingToday
        let dark = scheme == .dark
        let ink = dark ? AppColor.textPrimary : Color(hex: StaffDiaryPalette.ink)
        return Button {
            openStaffDay?(model.date)
        } label: {
            HStack(spacing: AppSpace.s1) {
                Text(number)
                    .font(.system(size: 19, weight: .bold).monospacedDigit())
                    .foregroundStyle(Color(hex: StaffDiaryPalette.ink))
                    .frame(width: 40, height: 40)
                    .background(
                        Color(hex: today ? StaffDiaryPalette.circleYellow : StaffDiaryPalette.circleBlue),
                        in: Circle())
                VStack(alignment: .leading, spacing: -1) {
                    Text(weekday).font(.system(size: 17, weight: .bold))
                    Text(month).font(.system(size: 15))
                }
                .foregroundStyle(ink)
                .lineLimit(1)
                Spacer(minLength: 0)
                if today {
                    Text("Today")
                        .font(.system(size: 15, weight: .bold))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .background(Color(hex: StaffDiaryPalette.todayPill), in: Capsule())
                }
            }
            .frame(height: 40)
            // The circle's centre is 48 points in and down, as the status circle's is.
            .padding(.leading, 28)
            // Clear of the clock and status circle.
            .padding(.trailing, 140)
            .padding(.top, 28)
            .padding(.bottom, 12)
            .frame(maxWidth: .infinity)
            .background(
                Color(hex: today ? StaffDiaryPalette.headerYellow : StaffDiaryPalette.headerBlue)
                    .opacity(dark ? 0.3 : 1))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(StaffDaySelector.headerDateText(model.date, isToday: today))
        .accessibilityHint("Opens this day in Today")
        .accessibilityAddTraits([.isButton, .isHeader])
        .accessibilityAction { openStaffDay?(model.date) }
        .accessibilitySortPriority(2)
    }

    @ViewBuilder
    private func timeCell(
        _ day: StaffDiaryDay, time: String, shown: [String], height: CGFloat, showsTime: Bool
    ) -> some View {
        // A shut day with nobody on it offers no seats, whatever its grid says.
        if StaffDiarySelector.isClosedRow(day, time: time) {
            // One word written across the whole closed stretch, hung from its first row.
            Color.clear
                .frame(maxWidth: .infinity)
                .frame(height: height)
                .overlay(alignment: .top) {
                    if let run = StaffDiarySelector.closedRun(day, times: shown, from: time) {
                        closedWriting(day, times: shown, from: time, rows: run, height: height)
                    }
                }
        } else if let slot = day.slots.first(where: { $0.time == time }), day.isOpen || day.hasBookings {
            let spoken = "\(StaffDaySelector.dateText(day.date)), \(time)"
            let cells = StaffDiarySelector.cells(slot.seats)
            VStack(spacing: 3) {
                // Two seats to a line; an over-full slot takes another line.
                ForEach(Array(seatLines(cells).enumerated()), id: \.offset) { _, line in
                    HStack(spacing: 3) {
                        ForEach(Array(line.enumerated()), id: \.offset) { _, cell in
                            gridSeat(cell, day: day, slot: slot, spoken: spoken, showsTime: showsTime)
                                .frame(maxWidth: .infinity)
                                // Every box is one size, booked or free, so rows always line up.
                                .frame(height: height)
                        }
                    }
                }
            }
        } else if StaffDiarySelector.isShut(day) {
            // Left clear: the sign over the column says why.
            Color.clear
                .frame(maxWidth: .infinity)
                .frame(height: height)
                .accessibilityHidden(true)
        } else {
            Text(showsTime ? "\(time)\n—" : "—")
                .multilineTextAlignment(.center)
                .font(.footnote)
                .foregroundStyle(AppColor.textSecondary)
                .frame(maxWidth: .infinity)
                .frame(height: height)
                .accessibilityLabel("\(StaffDaySelector.dateText(day.date)), \(time), no seats")
        }
    }

    private func seatLines(_ cells: [StaffDiaryCell]) -> [[StaffDiaryCell]] {
        var lines: [[StaffDiaryCell]] = []
        for cell in cells {
            if let last = lines.last, last.reduce(0, { $0 + $1.width }) + cell.width <= 2 {
                lines[lines.count - 1].append(cell)
            } else {
                lines.append([cell])
            }
        }
        return lines
    }

    @ViewBuilder
    private func gridSeat(
        _ cell: StaffDiaryCell, day: StaffDiaryDay, slot: StaffDiarySlot, spoken: String, showsTime: Bool
    ) -> some View {
        let spoken = slot.isNow ? "\(spoken), now" : spoken
        if case .booking(let item) = cell.seat {
            bookingButton(item, spoken: "\(spoken). \(cell.width == 2 ? "Takes both seats. " : "")") {
                StaffDiarySeatCard(
                    item: item, time: slot.time, isNow: slot.isNow,
                    busy: model.actions.isBusy(item.row.id), showsTime: showsTime, tight: hasDateBar
                )
            }
        } else {
            gridEmptySeat(cell.seat, day: day, slot: slot, spoken: spoken, showsTime: showsTime)
        }
    }

    /// A free space is a plus that opens the booking step; a shut one is a padlock. Neither
    /// carries words on screen, and the reason is spoken and shown on tap.
    @ViewBuilder
    private func gridEmptySeat(
        _ seat: StaffDiarySeat, day: StaffDiaryDay, slot: StaffDiarySlot, spoken: String, showsTime: Bool
    ) -> some View {
        let shape = RoundedRectangle(cornerRadius: 8, style: .continuous)
        let dark = scheme == .dark
        let time = showsTime ? slot.time : nil
        switch seat {
        case .free(let opened):
            // Beside the camera a free space is only outlined, so bookings stand out.
            let quiet = hasCameraFrame
            let ink = dark ? AppColor.success : Color(hex: StaffDiaryPalette.plus)
            let fill = quiet
                ? Color.clear
                : Color(hex: StaffDiaryPalette.openSeat).opacity(slot.isPast ? 0.45 : dark ? 0.22 : 1)
            let offers = model.canWrite && StaffDiarySelector.offersBooking(day, slot: slot)
            let face = VStack(spacing: 0) {
                if let time { Text(time).font(.caption.weight(.semibold).monospacedDigit()) }
                if offers {
                    Image(systemName: "plus")
                        .font(.system(size: quiet ? 13 : 17, weight: .semibold))
                        .opacity(quiet ? 0.7 : 1)
                }
            }
            .foregroundStyle(ink)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(fill, in: shape)
            .overlay {
                if quiet { shape.strokeBorder(ink.opacity(slot.isPast ? 0.12 : 0.25), lineWidth: 1) }
            }
            .contentShape(Rectangle())
            if offers {
                Button {
                    daySheet = StaffDaySheet(control: .booking, date: day.date, time: slot.time)
                } label: { face }
                .buttonStyle(StaffDiaryPressStyle())
                .accessibilityLabel("\(spoken), Free\(opened ? ", opened by staff" : "")")
                .accessibilityHint("Starts a booking for this time")
            } else {
                face.accessibilityElement(children: .ignore)
                    .accessibilityLabel("\(spoken), \(slot.isPast ? "Free, past" : "Free")")
            }
        default:
            let said = StaffDiarySelector.seatText(seat)
            Button {
                daySheet = StaffDaySheet(
                    control: .settings, date: day.date, time: slot.time, reason: said)
            } label: {
                VStack(spacing: 0) {
                    if let time { Text(time).font(.caption.weight(.semibold).monospacedDigit()) }
                    if case .blocked(.closed) = seat {
                        Text("Closed")
                            .font(.custom("Sacramento-Regular", size: 26, relativeTo: .body))
                            .foregroundStyle(Color(hex: StaffDiaryPalette.closedInk))
                    } else {
                        Image(systemName: "lock.fill")
                            .font(.system(size: 18, weight: .semibold))
                    }
                }
                .foregroundStyle(dark ? AppColor.textSecondary : Color(hex: StaffDiaryPalette.lock))
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background {
                    if case .blocked(.closed) = seat { Color.clear } else {
                        shape.fill(Color(hex: StaffDiaryPalette.lockedSeat).opacity(dark ? 0.18 : 1))
                    }
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(StaffDiaryPressStyle())
            .accessibilityLabel("\(spoken), \(said)")
            .accessibilityHint("Shows why")
        }
    }

    /// "Closed" as if written across the page in red pen. The reason and times are spoken,
    /// and a tap shows them.
    private func closedWriting(
        _ day: StaffDiaryDay, times: [String], from time: String, rows: Int, height: CGFloat
    ) -> some View {
        let start = times.firstIndex(of: time) ?? 0
        let covered = times[start..<min(start + rows, times.count)]
        let notes = day.closures.filter { closure in covered.contains { closure.covers($0) } }
            .map(StaffDiarySelector.closureText)
        let reason = notes.isEmpty ? "Closed" : notes.joined(separator: ". ")
        let tall = CGFloat(rows) * (height + rowGap) - rowGap
        return Button {
            daySheet = StaffDaySheet(control: .settings, date: day.date, time: time, reason: reason)
        } label: {
            Text("Closed")
                .font(.custom("Sacramento-Regular", size: 51, relativeTo: .body))
                .foregroundStyle(Color(hex: StaffDiaryPalette.closedInk))
                // The face is finer than the design's pen, so the ink is laid down twice.
                .shadow(color: Color(hex: StaffDiaryPalette.closedInk), radius: 0, x: 0.7, y: 0.2)
                // Its swashes may run a little past the row, as handwriting does.
                .fixedSize()
                .rotationEffect(.degrees(-9))
                .frame(maxWidth: .infinity, minHeight: tall, maxHeight: tall)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(StaffDaySelector.dateText(day.date)), \(time). \(reason)")
        .accessibilityHint("Shows the day's settings")
    }

    private func dayExtras(_ day: StaffDiaryDay) -> some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            if !day.otherTimes.isEmpty {
                SectionLabel(text: "Other times")
                ForEach(day.otherTimes) { item in
                    card(item)
                }
            }
        }
    }

    private var shutMark: some View {
        let mark = StaffDiarySelector.shutDayMark
        return GeometryReader { space in
            Image("DogMark")
                .renderingMode(.template)
                .resizable()
                .scaledToFit()
                .foregroundStyle(AppColor.textPrimary)
                .opacity(0.06)
                .frame(width: space.size.width * mark.width)
                .position(x: space.size.width * mark.x, y: space.size.height * mark.y)
        }
        .clipped()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private func lift(_ date: String) -> CGFloat {
        StaffDiarySelector.historyLift(
            open: historyDay == date, drag: pull?.date == date ? pull?.offset ?? 0 : 0, height: gridHeight)
    }

    private func historyDrag(_ date: String) -> some Gesture {
        DragGesture(minimumDistance: 20)
            .updating($pull) { drag, pull, _ in
                let move = drag.translation
                let onward = historyDay == date ? move.height > 0 : move.height < 0
                if onward && abs(move.height) > abs(move.width) * 1.5 {
                    pull = StaffDiaryPull(date: date, offset: move.height)
                }
            }
            .onEnded { drag in
                let was = historyDay == date
                let now = StaffDiarySelector.historyOpen(afterDrag: drag.translation, from: was)
                if now != was { historyDay = now ? date : nil }
            }
    }

    /// The history lies under the day, and shows only where the day's sheet has moved off it.
    private func historyLayer(_ day: StaffDiaryDay) -> some View {
        let open = historyDay == day.date
        return historyPanel(day)
            .mask(alignment: .bottom) {
                Rectangle().frame(height: reduceMotion ? nil : lift(day.date))
            }
            .opacity(!reduceMotion || open ? 1 : 0)
            .allowsHitTesting(open)
            .accessibilityHidden(!open)
    }

    private func historyHandle(_ day: StaffDiaryDay) -> some View {
        Button { historyDay = day.date } label: {
            Image(systemName: "chevron.compact.up")
                .font(.title3.weight(.bold))
                .foregroundStyle(AppColor.textSecondary)
                .frame(maxWidth: .infinity, minHeight: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Show history and notes, \(StaffDaySelector.dateText(day.date))")
    }

    private func historyPanel(_ day: StaffDiaryDay) -> some View {
        VStack(spacing: AppSpace.half) {
            GeometryReader { space in
                // Two notes share the column, and grow and scroll if there is more to read.
                let half = max(0, (space.size.height - AppSpace.s2 * 3) / 2)
                ScrollView {
                    VStack(spacing: AppSpace.s2) {
                        dayNotesNote(day, minHeight: half)
                        historyNote(day, minHeight: half)
                    }
                    .padding(.horizontal, AppSpace.s1)
                    .padding(.vertical, AppSpace.s1_5)
                }
                .scrollIndicators(hasCameraFrame ? .hidden : .automatic)
            }
            Button { historyDay = nil } label: {
                Image(systemName: "xmark")
                    .font(.system(size: 17, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(width: 36, height: 36)
                    .background(Color(hex: "#C62B30"), in: Circle())
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Back to day, \(StaffDaySelector.dateText(day.date))")
        }
        .padding(AppSpace.half)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        // Flat and a shade darker than the page: underneath it, not a card on top.
        .background {
            ZStack {
                AppColor.surface
                AppColor.separator.opacity(0.2)
            }
        }
        // Folded, the notes stay inside the line round the screen.
        .padding(.vertical, hasCameraFrame ? ScreenEdgeLine.inset + edgeRuleHeight : 0)
        .accessibilityAction(.escape) { historyDay = nil }
    }

    private func dayNotesNote(_ day: StaffDiaryDay, minHeight: CGFloat, scrolls: Bool = false) -> some View {
        let noted = day.items.map(\.row).filter {
            $0.stage != .collected && !$0.booking.notes.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
        return stickyNote("Day notes", colour: "#FFF0A3", tilt: -1.5, minHeight: minHeight, scrolls: scrolls) {
            Text("Day notes can't be saved yet, so none can be added here.")
                .font(.footnote)
            if !noted.isEmpty {
                noteHeading("Notes on bookings")
                ForEach(noted) { row in historyRow(row, in: day) }
            }
        }
    }

    private func historyNote(_ day: StaffDiaryDay, minHeight: CGFloat, scrolls: Bool = false) -> some View {
        let sections = StaffDiarySelector.history(day)
        return stickyNote("History", colour: "#C9E4FF", tilt: 1.5, minHeight: minHeight, scrolls: scrolls) {
            if sections.isEmpty {
                Text("No dogs gone home, cancellations or no-shows on this day.")
                    .font(.footnote)
            }
            ForEach(sections, id: \.title) { section in
                noteHeading(section.title)
                ForEach(section.rows) { row in historyRow(row, in: day) }
            }
        }
    }

    /// A square of coloured paper, a little askew. Its ink is dark in light and dark alike.
    private func stickyNote<Content: View>(
        _ title: String, colour: String, tilt: Double, minHeight: CGFloat, scrolls: Bool = false,
        @ViewBuilder content: () -> Content
    ) -> some View {
        let lines = content()
        return VStack(alignment: .leading, spacing: AppSpace.s1) {
            Text(title)
                .appHeading(.headline)
                .accessibilityAddTraits(.isHeader)
            if scrolls {
                ReadingScroll {
                    VStack(alignment: .leading, spacing: AppSpace.s1) { lines }
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            } else {
                lines
            }
        }
        // A scrolling note is exactly its share; otherwise the paper grows with the writing.
        .fixedSize(horizontal: false, vertical: !scrolls)
        .foregroundStyle(Color(hex: "#1F1A14"))
        .padding(AppSpace.s1_5)
        .frame(maxWidth: .infinity, minHeight: minHeight, maxHeight: scrolls ? minHeight : nil, alignment: .topLeading)
        .background {
            RoundedRectangle(cornerRadius: 3)
                .fill(Color(hex: colour))
                .shadow(color: .black.opacity(0.22), radius: 4, x: 1, y: 4)
        }
        .rotationEffect(.degrees(tilt))
    }

    private func noteHeading(_ title: String) -> some View {
        Text(title)
            .font(.caption.weight(.heavy))
            .textCase(.uppercase)
            .accessibilityAddTraits(.isHeader)
    }

    private func historyRow(_ row: StaffDayRow, in day: StaffDiaryDay) -> some View {
        let name = StaffDaySelector.dogName(row.booking)
        let time = StaffDaySelector.timeText(row.time)
        let word = row.stage == .noShow || row.stage == .collected
            ? row.tone.label : day.released.contains { $0.id == row.id } ? "Cancelled" : row.tone.label
        let detail = [row.booking.breed, StaffDayStack.serviceLabel(row.booking.service), row.booking.cancelReason ?? ""]
            .filter { !$0.isEmpty }.joined(separator: " · ")
        let notes = row.booking.notes.trimmingCharacters(in: .whitespacesAndNewlines)
        return Button {
            historyDay = nil
            open(row)
        } label: {
            VStack(alignment: .leading, spacing: 2) {
                Text([time, name].compactMap { $0 }.joined(separator: " "))
                    .font(.subheadline.weight(.bold))
                if !detail.isEmpty {
                    Text(detail)
                        .font(.caption)
                }
                if !notes.isEmpty {
                    Text(notes)
                        .font(.caption)
                }
                Text(word)
                    .font(.caption.weight(.heavy))
            }
            .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            .padding(.vertical, AppSpace.half)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel([StaffDaySelector.dateText(day.date), time, name, detail, notes, word].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: ", "))
        .accessibilityHint("Shows the details")
        .accessibilityAddTraits(.isButton)
    }

    /// The day as last read, from whichever of the two reads holds it.
    private func readDay(_ date: String) -> StaffDiaryDay? {
        if case .loaded(let day) = model.state, day.date == date { return day }
        if case .loaded(let days) = model.range { return days.first { $0.date == date } }
        return nil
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
            ThreeColumnReader { fitsThree, fold in
                UpperPaneReader { separated in
                GeometryReader { space in
                        let upright = fitsThree || fold != nil ? nil : StaffDiarySelector.uprightLayout(
                            width: space.size.width, height: space.size.height, upperPane: separated,
                            accessibilityText: gridTypeSize.isAccessibilitySize)
                        // The card is drawn in the layout itself, never as a sheet.
                        let inPlace = paired || upright != nil
                        // Three days where they fit, month and day either side of a fold, or one or
                        // two days upright. The largest text keeps the list.
                        Group {
                            if fitsThree || fold != nil {
                                wideView(fitsThree: fitsThree, fold: fold)
                            } else if let upright {
                                uprightView(
                                    upright, separated: separated, margin: space.safeAreaInsets.trailing,
                                    below: space.safeAreaInsets.bottom)
                            } else {
                                MasterDetailPair {
                                    VStack(spacing: 0) {
                                        if !separated { dateControls }
                                        dayList
                                    }
                                } detail: {
                                    detailPane
                                }
                            }
                        }
                        .onChange(of: upright == .halves, initial: true) { _, now in hasDateBar = now }
                        .onChange(
                            of: upright == .dayOnly && space.safeAreaInsets.trailing >= 56, initial: true
                        ) { _, now in hasCameraFrame = now }
                        .onChange(of: inPlace, initial: true) { _, now in isPaired = now }
                        .onChange(of: upright == nil ? 3 : 1, initial: true) { _, count in
                            // Nothing slid up on another layout stays up on this one.
                            historyDay = nil
                            guard model.span != count else { return }
                            model.span = count
                            Task { await model.refreshQuietly() }
                        }
                        // Opening flat reads whatever the three days need.
                        .onChange(of: fitsThree) { _, flat in
                            if flat { Task { await model.refreshQuietly() } }
                        }
                        // Folding the screen half shut brings up today, unless a dog is open.
                        .onChange(of: fold != nil) { _, folded in
                            guard folded, openRow == nil else { return }
                            selectedID = nil
                            monthShown = nil
                            Task { await model.showToday() }
                        }
                        // One column: the open booking is a sheet. Two columns: it is the right pane.
                        .sheet(
                            isPresented: Binding(
                                get: { openRow != nil && !inPlace },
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
                }
            }
        }
        .adaptiveScreen(paired: true) {
            if gridTypeSize.isAccessibilitySize {
                ReadingScroll { dateControls }
            } else {
                dayCalendar(showsPill: true)
            }
        }
        .background(AppColor.surface.ignoresSafeArea())
        .overlay {
            if hasCameraFrame {
                ScreenEdgeLine()
                    .stroke(
                        Color(hex: model.isShowingToday ? StaffDiaryPalette.footYellow : StaffDiaryPalette.footBlue),
                        lineWidth: edgeRuleHeight)
                    .ignoresSafeArea()
                    .allowsHitTesting(false)
                    .accessibilityHidden(true)
            }
        }
        .overlay {
            if hasCameraFrame {
                cameraMenus
                    .ignoresSafeArea()
            }
        }
        .toolbar(hasCameraFrame ? .hidden : .automatic, for: .tabBar)
        // The system lays a shade behind its status strip, which greyed the logo there, so
        // the strip is hidden and this screen writes the time itself.
        .statusBarHidden(hasCameraFrame)
        // Over the status strip, outside the safe area the screen is laid out in.
        .overlay {
            if hasDateBar {
                dateBar
                    .frame(maxHeight: .infinity, alignment: .top)
                    .ignoresSafeArea()
            }
        }
        .sheet(item: $presentedPrompt, onDismiss: presentQueuedCollectionPromptIfReady) { prompt in
            StaffCollectionNoticeSheet(prompt: prompt, client: model.actions.client, attempts: model.actions.collectionAttempts)
        }
        .sheet(item: $daySheet) { sheet in
            StaffDayControlSheet(
                sheet: sheet, dateText: StaffDaySelector.dateText(sheet.date), day: readDay(sheet.date))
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
        .task { await model.listenForRealtimeUpdates() }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { Task { await model.refreshQuietly() } }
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
        bookingButton(item) {
            StaffDiaryCard(item: item, busy: model.actions.isBusy(item.row.id))
        }
    }

    private func bookingButton<Face: View>(
        _ item: StaffDiaryItem, spoken: String = "", @ViewBuilder face: () -> Face
    ) -> some View {
        let row = item.row
        let actions = model.canWrite ? StaffDayActions.legalActions(for: row) : []
        return Button {
            open(row)
        } label: {
            face()
                .overlay {
                    if isPaired && selectedID == row.id {
                        RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
                            .strokeBorder(AppColor.accentBlueDeep, lineWidth: 3)
                    }
                }
        }
        .buttonStyle(StaffDiaryPressStyle())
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
        .accessibilityLabel(spoken + StaffDiaryCard.accessibilityLabel(item))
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
                        open(row)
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

    private func open(_ row: StaffDayRow) {
        historyDay = nil
        model.holdDays()
        onDay(of: row) { selectedID = row.id }
    }

    /// The shared actions work on the browsed day, so a booking in another column browses
    /// to its day first. That day is in the week already read.
    private func onDay(of row: StaffDayRow, then action: @escaping @MainActor () -> Void) {
        if row.booking.date == model.date {
            model.prepareActions()
            action()
        } else {
            Task {
                await model.show(row.booking.date)
                model.prepareActions()
                action()
            }
        }
    }

    /// A card's menu or VoiceOver action. "Didn't show" asks first; the rest run at once.
    private func request(_ action: StaffBookingAction, on row: StaffDayRow) {
        onDay(of: row) {
            if action.id == .didntShow {
                pendingDidntShow = row
            } else {
                Task { await model.actions.perform(action.id, on: row) }
            }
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
        if StaffDiarySelector.warningLevel(item.row.booking.safetyFacts) == .critical {
            parts.append("Behaviour warning")
        }
        if item.row.booking.awaitingDeposit { parts.append("Deposit due") }
        if let size = sizeText(item.row.booking.size) { parts.append("\(size) dog") }
        if item.row.stage == .collected && item.row.amountDue > 0 {
            parts.append("\(StaffCheckout.money(item.row.amountDue)) unpaid")
        }
        if let group = StaffDiarySelector.groupText(item) { parts.append("Dog \(group) in this visit") }
        return parts.joined(separator: ". ")
    }
}

/// One dog in a narrow side-by-side seat: name, status, service and the one urgent fact.
extension EnvironmentValues {
    /// Opens a date in the Today tab. Set by the staff tabs.
    @Entry var openStaffDay: (@MainActor (String) -> Void)? = nil
}

/// The system bar's glass capsule, for the wide Diary's own pill.
/// The salon's name across the top with the dog between the words, sized so the round of
/// the last "g" is the camera hole. It starts as far in from the left as the times do.
struct SalonBanner: View {
    let camera: CGFloat

    /// Where the dog's left edge falls. It hangs down to the clock's line, so anything written
    /// there stops short of it.
    @MainActor static func dogEdge(camera: CGFloat) -> CGFloat {
        let mark = SalonWordmark.drawn
        let bowl = mark.bowl(camera: camera)
        return camera - (bowl.x - mark.dog.minX) * mark.scale(camera: camera)
    }

    var body: some View {
        let mark = SalonWordmark.drawn
        let scale = mark.scale(camera: camera)
        let bowl = mark.bowl(camera: camera)
        let left = camera - bowl.x * scale
        let top = CameraFrame.inset - bowl.y * scale
        return ZStack(alignment: .topLeading) {
            mark.letters
                .applying(CGAffineTransform(a: scale, b: 0, c: 0, d: scale, tx: left, ty: top))
                .fill(Color.primary)
            // The "g" is drawn here rather than taken from the font: its round is the camera.
            CameraG(centre: CGPoint(x: camera, y: CameraFrame.inset), stem: mark.stem * scale)
            Image("SalonDog")
                .resizable()
                .frame(width: mark.dog.width * scale, height: mark.dog.height * scale)
                .foregroundStyle(Color.primary)
                .offset(x: left + mark.dog.minX * scale, y: top + mark.dog.minY * scale)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .allowsHitTesting(false)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Smarter Dog")
    }
}

/// The battery as the status strip drew it, a ring open at the foot. The strip is hidden on
/// this screen; Wi-Fi strength is not something an app can read, so the figure is the charge.
struct BatteryRing: View {
    @State private var level: Float = -1

    var body: some View {
        ZStack {
            arc(1).opacity(0.18)
            if level >= 0 {
                arc(CGFloat(level))
                Text("\(Int((level * 100).rounded()))")
                    .font(.system(size: level >= 1 ? 12 : 14, weight: .bold, design: .rounded))
            } else {
                Image(systemName: "bolt.slash.fill").font(.system(size: 13, weight: .bold))
            }
        }
        .foregroundStyle(Color.primary)
        .frame(width: 37.7, height: 37.7)
        .onAppear {
            UIDevice.current.isBatteryMonitoringEnabled = true
            level = UIDevice.current.batteryLevel
            #if targetEnvironment(simulator)
            // A simulator has no battery, so this stands in to show the ring.
            if level < 0 { level = 0.8 }
            #endif
        }
        .onReceive(NotificationCenter.default.publisher(for: UIDevice.batteryLevelDidChangeNotification)) { _ in
            level = UIDevice.current.batteryLevel
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Battery")
        .accessibilityValue(level >= 0 ? "\(Int((level * 100).rounded())) per cent" : "Unknown")
    }

    private func arc(_ part: CGFloat) -> some View {
        Circle()
            .trim(from: 0, to: part * 260 / 360)
            .stroke(style: StrokeStyle(lineWidth: 3.3, lineCap: .round))
            .rotationEffect(.degrees(140))
    }
}

/// The last "g": a solid round a shade wider than the camera hole, with a stem and tail as
/// thick as the "d"'s.
private struct CameraG: View {
    static let radius = CameraFrame.size / 2 + 0.75

    let centre: CGPoint
    let stem: CGFloat

    var body: some View {
        let r = Self.radius
        // The stem stands a little proud of the round, and the tail hangs clear below it.
        let x = centre.x + r - stem / 2 + 2
        let foot = centre.y + r + stem / 2 + 3.5
        ZStack {
            Path(ellipseIn: CGRect(x: centre.x - r, y: centre.y - r, width: r * 2, height: r * 2))
                .fill(Color.primary)
            Path { path in
                path.move(to: CGPoint(x: x, y: centre.y - r + stem / 2))
                path.addLine(to: CGPoint(x: x, y: centre.y + r * 0.7))
                path.addCurve(
                    to: CGPoint(x: centre.x, y: foot),
                    control1: CGPoint(x: x, y: foot - 2), control2: CGPoint(x: centre.x + r * 0.6, y: foot))
                path.addQuadCurve(
                    to: CGPoint(x: centre.x - r * 0.55, y: foot - 1.5),
                    control: CGPoint(x: centre.x - r * 0.3, y: foot))
            }
            .stroke(Color.primary, style: StrokeStyle(lineWidth: stem, lineCap: .round, lineJoin: .round))
        }
    }
}

/// "Smarter" and "do" in the rounded face the clock uses, drawn as shapes so the round
/// letters can be filled in. `CameraG` finishes the second word.
private struct SalonWordmark {
    /// The letters, on a baseline at 155 with capitals 114 high.
    let letters: Path
    /// Where the dog stands between them.
    let dog: CGRect
    /// The thickness of an upright stroke.
    let stem: CGFloat
    /// The right of the "o" and the middle of the small letters' height.
    private let end: CGFloat
    private let middle: CGFloat

    @MainActor static let drawn = SalonWordmark()

    /// The size the drawing is shown at, so that the "g"'s round lands on a camera hole
    /// this far across.
    func scale(camera: CGFloat) -> CGFloat {
        (camera - CameraFrame.gap) / bowl(camera: camera).x
    }

    /// The middle of the "g"'s round in the drawing, a letter space after the "o".
    func bowl(camera: CGFloat) -> CGPoint {
        CGPoint(x: (end + 10) / (1 - CameraG.radius / (camera - CameraFrame.gap)), y: middle)
    }

    private init() {
        let plain = UIFont.systemFont(ofSize: 100, weight: .heavy)
        let rounded = plain.fontDescriptor.withDesign(.rounded) ?? plain.fontDescriptor
        // The one-storey "a", as the salon's own logo has.
        let descriptor = rounded.addingAttributes([
            .featureSettings: [[UIFontDescriptor.FeatureKey.type: 35, .selector: 14]]
        ])
        let size = 100 * 114 / UIFont(descriptor: descriptor, size: 100).capHeight
        let font = UIFont(descriptor: descriptor, size: size)

        let smarter = Self.word("Smarter", font: font, from: 0)
        // The dog tucks under the "r" and the "d" tucks over its tail, as in the logo.
        dog = CGRect(x: smarter.boundingBoxOfPath.maxX - 12, y: 0, width: 210.4, height: 230.1)
        let start = Self.word("do", font: font, from: dog.minX + 157)
        letters = Path(smarter).union(Path(start))
        stem = size * 0.17
        end = start.boundingBoxOfPath.maxX
        middle = 155 - font.xHeight / 2
    }

    /// One word's outlines with its first ink at `left`. The holes of "d" and "o" are
    /// left out.
    private static func word(_ text: String, font: UIFont, from left: CGFloat) -> CGPath {
        let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [.font: font]))
        let path = CGMutablePath()
        let characters = Array(text)
        for run in CTLineGetGlyphRuns(line) as? [CTRun] ?? [] {
            let count = CTRunGetGlyphCount(run)
            var glyphs = [CGGlyph](repeating: 0, count: count)
            var positions = [CGPoint](repeating: .zero, count: count)
            var indices = [CFIndex](repeating: 0, count: count)
            CTRunGetGlyphs(run, CFRange(), &glyphs)
            CTRunGetPositions(run, CFRange(), &positions)
            CTRunGetStringIndices(run, CFRange(), &indices)
            for i in 0..<count {
                let place = CGAffineTransform(a: 1, b: 0, c: 0, d: -1, tx: positions[i].x, ty: 155)
                guard let glyph = CTFontCreatePathForGlyph(font as CTFont, glyphs[i], nil) else { continue }
                let filled = "do".contains(characters[indices[i]])
                let contours = contours(of: glyph)
                for contour in contours {
                    let box = contour.boundingBoxOfPath
                    let inside = contours.contains { $0 !== contour && $0.boundingBoxOfPath.contains(box) }
                    if !(inside && filled) { path.addPath(contour, transform: place) }
                }
            }
        }
        var shift = CGAffineTransform(translationX: left - path.boundingBoxOfPath.minX, y: 0)
        return path.copy(using: &shift) ?? path
    }

    private static func contours(of path: CGPath) -> [CGMutablePath] {
        var all: [CGMutablePath] = []
        var current = CGMutablePath()
        path.applyWithBlock { element in
            let p = element.pointee.points
            switch element.pointee.type {
            case .moveToPoint:
                current = CGMutablePath()
                current.move(to: p[0])
            case .addLineToPoint: current.addLine(to: p[0])
            case .addQuadCurveToPoint: current.addQuadCurve(to: p[1], control: p[0])
            case .addCurveToPoint: current.addCurve(to: p[2], control1: p[0], control2: p[1])
            case .closeSubpath:
                current.closeSubpath()
                all.append(current)
            @unknown default: break
            }
        }
        return all
    }
}

struct BarPill: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOS 26.0, *) {
            content.glassEffect(.regular.interactive(), in: .capsule)
        } else {
            content.background(.regularMaterial, in: Capsule())
        }
    }
}

/// A month with each week in a row; any date can be chosen. It says nothing about how full
/// a day is, because most of the month has not been read.
struct StaffMonthGrid: View {
    let month: String
    let selected: String
    let today: String
    let onTurn: (Int) -> Void
    let onPick: (String) -> Void

    private var title: String {
        let first = StaffDiarySelector.monthStart(month)
        let name = StaffDaySelector.dateText(first).split(separator: " ").last.map(String.init) ?? ""
        return "\(name) \(first.prefix(4))"
    }

    var body: some View {
        VStack(spacing: AppSpace.half) {
            HStack {
                arrow("chevron.left", label: "Previous month") { onTurn(-1) }
                Text(title)
                    .appHeading(.title2)
                    .foregroundStyle(AppColor.textPrimary)
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                    .frame(maxWidth: .infinity)
                    .accessibilityAddTraits(.isHeader)
                arrow("chevron.right", label: "Next month") { onTurn(1) }
            }
            BrandStripe(height: 4)
            HStack(spacing: AppSpace.half) {
                ForEach(Array(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].enumerated()), id: \.offset) { _, name in
                    Text(name)
                        .font(.caption.weight(.bold))
                        .foregroundStyle(AppColor.textSecondary)
                        .lineLimit(1)
                        .minimumScaleFactor(0.6)
                        .frame(maxWidth: .infinity)
                }
            }
            .accessibilityHidden(true)
            ForEach(StaffDiarySelector.monthWeeks(month), id: \.first) { week in
                HStack(spacing: AppSpace.half) {
                    ForEach(week, id: \.self) { date in
                        cell(date)
                    }
                }
            }
            if selected != today {
                Button("Go to today") { onPick(today) }
                    .font(.body.weight(.semibold))
                    .foregroundStyle(AppColor.accentBlueDeep)
                    .frame(minWidth: 44, minHeight: 44)
            }
        }
    }

    private func arrow(_ systemName: String, label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: systemName)
                .font(.title3.weight(.semibold))
                .foregroundStyle(AppColor.accentBlueDeep)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
    }

    private func cell(_ date: String) -> some View {
        let inMonth = date.prefix(7) == StaffDiarySelector.monthStart(month).prefix(7)
        let isToday = date == today
        let shape = RoundedRectangle(cornerRadius: AppRadius.control, style: .continuous)
        return Button {
            onPick(date)
        } label: {
            Text(String(Int(date.suffix(2)) ?? 0))
                .font(.body.weight(isToday || date == selected ? .bold : .regular).monospacedDigit())
                .foregroundStyle(isToday ? AppColor.onAction : inMonth ? AppColor.textPrimary : AppColor.textSecondary)
                .frame(maxWidth: .infinity, minHeight: 48)
                .background(isToday ? AppColor.actionYellow : AppColor.accentBlue.opacity(inMonth ? 0.14 : 0.04), in: shape)
                .overlay(shape.strokeBorder(date == selected ? AppColor.accentBlueDeep : .clear, lineWidth: 3))
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel("\(StaffDaySelector.headerDateText(date, isToday: isToday)) \(date.prefix(4))")
        .accessibilityAddTraits(date == selected ? .isSelected : [])
    }
}

enum StaffDayControl: String, Identifiable {
    case settings, availability, booking

    var id: String { rawValue }
    var title: String {
        switch self {
        case .settings: "Day settings"
        case .availability: "Manage availability"
        case .booking: "New booking"
        }
    }
    var symbol: String {
        switch self {
        case .settings: "slider.horizontal.3"
        case .availability: "clock.badge.checkmark"
        case .booking: "plus"
        }
    }
}

/// One day's sheet, and the half hour and reason where a box on the grid opened it.
struct StaffDaySheet: Identifiable {
    let control: StaffDayControl
    let date: String
    var time: String? = nil
    var reason: String? = nil

    var id: String { "\(control.rawValue) \(date) \(time ?? "")" }
}

/// The chosen day's settings or free times, read from what the Diary already holds. The app
/// writes neither: changing what can be booked stays on the staff website.
struct StaffDayControlSheet: View {
    let sheet: StaffDaySheet
    let dateText: String
    let day: StaffDiaryDay?
    @Environment(\.dismiss) private var dismiss

    private var control: StaffDayControl { sheet.control }

    var body: some View {
        ReadingScroll {
            VStack(alignment: .leading, spacing: AppSpace.s2) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: AppSpace.half) {
                        Text(control.title)
                            .appHeading(.title2)
                            .foregroundStyle(AppColor.textPrimary)
                            .accessibilityAddTraits(.isHeader)
                        Text(dateText)
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(AppColor.textSecondary)
                    }
                    Spacer(minLength: AppSpace.s1)
                    Button("Done") { dismiss() }
                        .font(.body.weight(.semibold))
                        .frame(minWidth: 44, minHeight: 44)
                }
                VStack(alignment: .leading, spacing: AppSpace.s1) {
                    ForEach(lines, id: \.self) { line in
                        Text(line)
                            .font(.body)
                            .foregroundStyle(AppColor.textPrimary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
                .cardSurface()
                website
            }
            .padding(AppSpace.s2)
        }
        .background(AppColor.surface.ignoresSafeArea())
        .presentationDetents([.medium, .large])
    }

    private var lines: [String] {
        if control == .booking {
            return [sheet.time ?? "", "Booking from the app isn't built yet, so nothing has been booked or held."]
        }
        let tapped = sheet.reason.map { ["\(sheet.time ?? "") · \($0)"] } ?? []
        // The tapped closure is already in the day's own lines, so it is written once.
        return tapped + dayLines.filter { $0 != sheet.reason }
    }

    private var dayLines: [String] {
        guard let day else { return ["This day hasn't loaded yet."] }
        if day.settingsUnreadable { return ["We couldn't read this day's settings, so check the website."] }
        switch control {
        case .settings:
            let set = StaffDiarySelector.settingLines(day)
            return [day.isOpen ? "Open" : "Closed"] + (set.isEmpty ? ["No blocks, closures or extra times."] : set)
        case .booking:
            return []
        case .availability:
            if !day.isOpen { return ["The salon is closed, so there are no times to offer."] }
            let open = StaffDiarySelector.openTimes(day)
            return open.isEmpty ? ["No free seats left."] : open
        }
    }

    @ViewBuilder
    private var website: some View {
        Text(control == .booking ? "To book it, use the staff website." : "To change these, use the staff website.")
            .font(.subheadline)
            .foregroundStyle(AppColor.textSecondary)
            .fixedSize(horizontal: false, vertical: true)
        // A sample screen has no way out to the live website.
        if !OfflineSample.isActive {
            Link("Open the staff website", destination: StaffLinks.calendar)
                .font(.body.weight(.semibold))
                .frame(minHeight: 44)
        }
    }
}

struct StaffDiarySeatCard: View {
    let item: StaffDiaryItem
    /// The half hour it is booked into, shown where no time column does.
    let time: String
    var isNow = false
    var busy = false
    var showsTime = true
    /// The two lines sit close, for a box that has to be short.
    var tight = false

    private var row: StaffDayRow { item.row }

    /// The writing and the badge grow with the chosen text size.
    @ScaledMetric(relativeTo: .footnote) private var textSize = 14.5

    var body: some View {
        let style = StaffDiarySelector.cardStyle(service: row.booking.service)
        let shape = RoundedRectangle(cornerRadius: 8, style: .continuous)
        let done = row.stage == .collected
        StaffDiaryCardFace(
            dog: StaffDaySelector.dogName(row.booking),
            surname: StaffDiarySelector.surname(of: row.booking.ownerName),
            breed: row.booking.breed.trimmingCharacters(in: .whitespaces),
            symbol: style.symbol, badge: Color(hex: style.badge),
            warning: StaffDiarySelector.warningLevel(row.booking.safetyFacts),
            done: done, depositDue: row.booking.awaitingDeposit,
            time: showsTime ? time : nil,
            timeInk: isNow ? AppColor.destructive : Color(hex: StaffDiaryPalette.ink),
            textSize: textSize, tight: tight
        )
        // Saving is the one other thing that shows on top, and only while it lasts.
        .overlay(alignment: .trailing) {
            if busy {
                ProgressView().controlSize(.mini).tint(Color(hex: StaffDiaryPalette.ink))
                    .padding(4)
            }
        }
        // A finished booking is softened; its writing and signs stay as strong.
        .background {
            ZStack {
                shape.fill(.white)
                shape.fill(Color(hex: style.face).opacity(done ? 0.7 : 1))
            }
        }
        .contentShape(Rectangle())
    }
}

/// The line round the folded screen: the same distance in from the glass all the way, along
/// the top, down past the camera and the buttons, and back along the foot.
struct ScreenEdgeLine: Shape {
    /// From the screen's edge to the middle of the line. Much the same as the room between
    /// the line and the camera hole.
    static let inset: CGFloat = 13.5

    /// The folded screen's rounded right-hand corners, measured from its own screen mask:
    /// how far they run along each edge, and how square they are.
    private let corner: CGFloat = 66.7
    private let squareness: CGFloat = 2.355

    func path(in rect: CGRect) -> Path {
        // The top right corner's points, from along the top round to down the side, each
        // brought straight in from the glass.
        let turn = (0...48).map { step -> CGPoint in
            let angle = CGFloat(48 - step) / 48 * .pi / 2
            let u = corner * pow(max(0, cos(angle)), 2 / squareness)
            let v = corner * pow(max(0, sin(angle)), 2 / squareness)
            let nx = pow(u / corner, squareness - 1)
            let ny = pow(v / corner, squareness - 1)
            let length = max((nx * nx + ny * ny).squareRoot(), 0.0001)
            return CGPoint(
                x: rect.maxX - corner + u - Self.inset * nx / length,
                y: rect.minY + corner - v + Self.inset * ny / length)
        }
        // The foot's corner is the same one upside down.
        let foot = turn.reversed().map { CGPoint(x: $0.x, y: rect.maxY - ($0.y - rect.minY)) }
        var path = Path()
        path.move(to: CGPoint(x: rect.minX, y: rect.minY + Self.inset))
        path.addLines([CGPoint(x: rect.minX, y: rect.minY + Self.inset)] + turn + foot
            + [CGPoint(x: rect.minX, y: rect.maxY - Self.inset)])
        return path
    }
}

/// The writing on a booking box: the dog's name in bold with the owner's surname, and the
/// groom's badge with the breed beneath. A warning sign or a tick sits top right and money
/// owed bottom right, each with its own room so none covers a word. The surname gives way
/// before the dog's name does. The groom and status in words and the warnings themselves are
/// on the opened card and in the spoken label.
struct StaffDiaryCardFace: View {
    let dog: String
    let surname: String?
    let breed: String
    let symbol: String
    let badge: Color
    let warning: StaffDiaryWarning?
    var done = false
    var depositDue = false
    var time: String? = nil
    var timeInk: Color = .primary
    let textSize: CGFloat
    var tight = false
    @Environment(\.dynamicTypeSize) private var typeSize

    /// Larger text has taller boxes, where a long breed takes a second line.
    private var largeText: Bool { typeSize > .xLarge }

    private var mark: CGFloat { textSize * 1.05 }
    private var signs: CGFloat { CGFloat((warning == nil ? 0 : 1) + (done ? 1 : 0)) }

    var body: some View {
        let ink = Color(hex: StaffDiaryPalette.ink)
        let soft = Color(hex: StaffDiaryPalette.softInk)
        VStack(alignment: .leading, spacing: tight ? 0 : 3) {
            HStack(spacing: 4) {
                if let time {
                    Text(time)
                        .font(.system(size: textSize * 0.8).monospacedDigit())
                        .foregroundStyle(timeInk)
                        .fixedSize()
                }
                Text("\(Text(dog).bold())\(Text(surname.map { " \($0)" } ?? "").foregroundStyle(soft))")
                    .font(.system(size: textSize))
            }
            .padding(.trailing, signs * textSize * 1.1)
            HStack(spacing: 5) {
                Image(systemName: symbol)
                    .font(.system(size: textSize * 0.56, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(width: mark, height: mark)
                    .background(badge, in: Circle())
                Text(breed)
                    .font(.system(size: textSize * 0.9))
                    .foregroundStyle(soft)
                    .lineLimit(largeText ? 2 : 1)
                    .minimumScaleFactor(largeText ? 0.7 : 0.85)
            }
            .padding(.trailing, depositDue ? textSize * 2.55 : 0)
        }
        .lineLimit(1)
        .minimumScaleFactor(0.85)
        .foregroundStyle(ink)
        .padding(.leading, 9)
        .padding(.trailing, 4)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .overlay(alignment: .topTrailing) {
            HStack(spacing: 2) {
                if done {
                    Image(systemName: "checkmark")
                        .font(.system(size: textSize * 0.85, weight: .heavy))
                        .foregroundStyle(Color(hex: StaffDiaryPalette.tick))
                }
                if let warning {
                    Image(systemName: "exclamationmark.triangle.fill")
                        .symbolRenderingMode(.palette)
                        .foregroundStyle(.white, Color(hex: warning == .critical
                            ? StaffDiaryPalette.criticalSign : StaffDiaryPalette.cautionSign))
                        .font(.system(size: textSize))
                }
            }
            .padding(.top, 4)
            .padding(.trailing, 4)
        }
        .overlay(alignment: .bottomTrailing) {
            if depositDue {
                Text("£ Due")
                    .font(.system(size: textSize * 0.76, weight: .bold))
                    .foregroundStyle(ink)
                    .fixedSize()
                    .padding(.horizontal, 3)
                    .padding(.vertical, 1)
                    .background(
                        Color(hex: StaffDiaryPalette.depositBadge),
                        in: RoundedRectangle(cornerRadius: 5, style: .continuous))
                    .padding(.trailing, 2)
                    .padding(.bottom, 2)
            }
        }
    }
}

/// A little red shop-door sign hanging from its nail, for a day the salon is shut.
private struct StaffClosedSign: View {
    let date: String

    /// The same red in light and dark, so the white writing always stands out.
    private let red = Color(.sRGB, red: 0.78, green: 0.16, blue: 0.19)

    var body: some View {
        VStack(spacing: 0) {
            ZStack(alignment: .top) {
                // The two strings up to the nail.
                Path { path in
                    path.move(to: CGPoint(x: 9, y: 18))
                    path.addLine(to: CGPoint(x: 36, y: 3))
                    path.addLine(to: CGPoint(x: 63, y: 18))
                }
                .stroke(AppColor.textSecondary, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
                Circle()
                    .fill(AppColor.textSecondary)
                    .frame(width: 6, height: 6)
            }
            .frame(width: 72, height: 18)
            VStack(spacing: 1) {
                Image(systemName: "pawprint.fill")
                    .font(.system(size: 9))
                Text("Closed")
                    .font(.system(size: 15, weight: .heavy, design: .rounded))
            }
            .foregroundStyle(.white)
            .frame(width: 72, height: 40)
            .background {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(red)
                    .appCardShadow()
            }
            // A dashed white stitch just inside the edge.
            .overlay(
                RoundedRectangle(cornerRadius: 9, style: .continuous)
                    .strokeBorder(.white.opacity(0.8), style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
                    .padding(3)
            )
        }
        .rotationEffect(.degrees(-4))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Salon closed, \(StaffDaySelector.dateText(date))")
    }
}

/// A booking gives a little under the finger, so it reads as something to tap.
private struct StaffDiaryPressStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.95 : 1)
            .opacity(configuration.isPressed ? 0.85 : 1)
            .animation(.spring(duration: 0.2), value: configuration.isPressed)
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
