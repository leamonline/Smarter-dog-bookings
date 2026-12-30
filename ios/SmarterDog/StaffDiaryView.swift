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
    @Environment(\.colorScheme) private var scheme
    @GestureState(resetTransaction: Transaction(animation: .spring(duration: 0.3))) private var pull: StaffDiaryPull?
    @State private var gridHeight: CGFloat = 0
    @Environment(\.screenSafeArea) private var safeArea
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
    private let rowGap: CGFloat = 5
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
        return (CGFloat(1 + detailLines) * line).rounded(.up) + 6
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

    private func dayControlButton(_ control: StaffDayControl) -> some View {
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
                    Text(StaffDaySelector.dateText(model.date))
                        .font(.footnote)
                        .foregroundStyle(AppColor.textSecondary)
                }
                Spacer(minLength: AppSpace.s1)
                Image(systemName: "chevron.right")
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(AppColor.textSecondary)
                    .accessibilityHidden(true)
            }
            .multilineTextAlignment(.leading)
            .frame(minHeight: 44)
            .padding(.horizontal, AppSpace.s2)
            .padding(.vertical, AppSpace.s1)
            .background(V2Color.card, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .v2Shadow()
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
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

    private func daysPane(fitsThree: Bool, cardOpen: Bool, timeColumn: CGFloat) -> some View {
        let content = gridContent(fitsThree: fitsThree, cardOpen: cardOpen)
        let failed = fitsThree && !cardOpen ? model.range == .failed : model.state == .failed
        let name = fitsThree && !cardOpen ? "These days" : StaffDaySelector.dateText(model.date)
        return VStack(spacing: 0) {
            if let content {
                if model.isStale || (fitsThree && model.isRangeStale) {
                    staleNote.padding(.horizontal, AppSpace.s2)
                }
                timeGrid(content.all, only: content.focus, timeColumn: timeColumn)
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

    private func railButton(_ systemName: String, label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: systemName)
                // A fixed size, as the tab bar's icons are.
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(Color.primary)
                .frame(width: 44, height: 52)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
    }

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
    private func timeGrid(_ all: [StaffDiaryDay], only focus: String?, timeColumn: CGFloat) -> some View {
        // The rows come from all three days, so none moves when one day is shown alone.
        let times = StaffDiarySelector.gridTimes(all)
        let days = focus.map { date in all.filter { $0.date == date } } ?? all
        return VStack(spacing: 0) {
            gridRow(days, timeColumn: timeColumn, slides: false, ruled: true) { day in
                dayHeading(day, shown: times, beside: days.count > 1)
                    // Swiping the date down also puts the day back.
                    .simultaneousGesture(historyDrag(day.date), including: historyDay == day.date ? .all : .subviews)
            }
            .padding(.top, 4)
            .padding(.bottom, 3)
            // Opens at the top of the day, never part way down it.
            GeometryReader { space in
                let height = boxHeight(space.size.height - footRoom, rows: times.count)
                let whole = CGFloat(times.count) * (height + rowGap) + footRoom
                // Where the day fits, a swipe up is free to mean history. Where it has to
                // scroll, a handle at the end of the day opens it instead.
                let fits = whole <= space.size.height + 2 && !days.contains { !$0.otherTimes.isEmpty }
                ReadingScroll {
                    VStack(spacing: 0) {
                        ForEach(times, id: \.self) { time in
                            gridRow(days, timeColumn: timeColumn, time: time) { day in
                                // Times are in the boxes only where no column shows them.
                                timeCell(day, time: time, shown: times, height: height, showsTime: timeColumn == 0)
                                    .contentShape(Rectangle())
                                    .simultaneousGesture(historyDrag(day.date), including: fits ? .all : .subviews)
                            }
                            .padding(.vertical, rowGap / 2)
                            .background(alignment: .top) { guideLine(timeColumn: timeColumn) }
                        }
                        guideLine(timeColumn: timeColumn)
                        footLines(days, timeColumn: timeColumn)
                            .padding(.top, 9)
                        if days.contains(where: { !$0.otherTimes.isEmpty }) {
                            gridRow(days, timeColumn: timeColumn) { dayExtras($0) }
                        }
                        if !fits {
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
        ruled: Bool? = nil, @ViewBuilder cell: @escaping (StaffDiaryDay) -> Cell
    ) -> some View {
        HStack(alignment: .top, spacing: AppSpace.s1_5) {
            // Every row of the grid starts with the same column, so the times scroll with
            // their boxes. The boxes already say the time aloud, so this one is silent.
            if timeColumn > 0 {
                Group {
                    if let time {
                        // The clock's own lettering: the system font, 17pt semibold.
                        Text(time)
                            .font(.system(size: 17, weight: .semibold))
                            .lineLimit(1)
                            .fixedSize()
                            .foregroundStyle(
                                days.contains { $0.nowSlot == time } ? AppColor.destructive : AppColor.textPrimary)
                    } else {
                        Color.clear
                    }
                }
                .frame(width: timeColumn - AppSpace.s1_5 - AppSpace.half)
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
    private func dayHeading(_ day: StaffDiaryDay, shown: [String], beside: Bool) -> some View {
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
                    if day.isToday {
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
            let item = displayItem(item)
            bookingButton(item, spoken: "\(spoken). \(cell.width == 2 ? "Takes both seats. " : "")") {
                StaffDiarySeatCard(
                    item: item, time: slot.time, isNow: slot.isNow,
                    busy: model.actions.isBusy(item.row.id), showsTime: showsTime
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
            let fill = Color(hex: StaffDiaryPalette.openSeat)
                .opacity(slot.isPast ? 0.45 : dark ? 0.22 : 1)
            let offers = model.canWrite && StaffDiarySelector.offersBooking(day, slot: slot)
            let face = VStack(spacing: 0) {
                if let time { Text(time).font(.caption.weight(.semibold).monospacedDigit()) }
                if offers {
                    Image(systemName: "plus")
                        .font(.system(size: 17, weight: .semibold))
                }
            }
            .foregroundStyle(dark ? AppColor.success : Color(hex: StaffDiaryPalette.plus))
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(fill, in: shape)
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
        let sections = StaffDiarySelector.history(day)
        let noted = day.items.map(\.row).filter {
            $0.stage != .collected && !$0.booking.notes.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
        return VStack(spacing: AppSpace.half) {
            GeometryReader { space in
                // Two notes share the column, and grow and scroll if there is more to read.
                let half = max(0, (space.size.height - AppSpace.s2 * 3) / 2)
                ScrollView {
                    VStack(spacing: AppSpace.s2) {
                        stickyNote("Day notes", colour: "#FFF0A3", tilt: -1.5, minHeight: half) {
                            Text("Day notes can't be saved yet, so none can be added here.")
                                .font(.footnote)
                            if !noted.isEmpty {
                                noteHeading("Notes on bookings")
                                ForEach(noted) { row in historyRow(row, in: day) }
                            }
                        }
                        stickyNote("History", colour: "#C9E4FF", tilt: 1.5, minHeight: half) {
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
                    .padding(.horizontal, AppSpace.s1)
                    .padding(.vertical, AppSpace.s1_5)
                }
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
        .accessibilityAction(.escape) { historyDay = nil }
    }

    /// A square of coloured paper, a little askew. Its ink is dark in light and dark alike.
    private func stickyNote<Content: View>(
        _ title: String, colour: String, tilt: Double, minHeight: CGFloat,
        @ViewBuilder content: () -> Content
    ) -> some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            Text(title)
                .appHeading(.headline)
                .accessibilityAddTraits(.isHeader)
            content()
        }
        .fixedSize(horizontal: false, vertical: true)
        .foregroundStyle(Color(hex: "#1F1A14"))
        .padding(AppSpace.s1_5)
        .frame(maxWidth: .infinity, minHeight: minHeight, alignment: .topLeading)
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
                // Three days where they fit, or month and day either side of a fold.
                Group {
                    if fitsThree || fold != nil {
                        wideView(fitsThree: fitsThree, fold: fold)
                    } else {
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
                    }
                }
                .onChange(of: paired, initial: true) { _, now in isPaired = now }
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
        }
        .adaptiveScreen(paired: true) { ReadingScroll { dateControls } }
        .background(AppColor.surface.ignoresSafeArea())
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
        // A card can arrive after cash without changing the appointment row.
        .task(id: model.date) {
            await model.actions.refreshReviews()
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(30))
                guard !Task.isCancelled else { return }
                model.tick()
                if scenePhase == .active { await model.actions.refreshReviews() }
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

    private func displayItem(_ item: StaffDiaryItem) -> StaffDiaryItem {
        StaffDiaryItem(row: model.actions.displayRow(item.row), groupSize: item.groupSize, groupPosition: item.groupPosition)
    }

    private func card(_ item: StaffDiaryItem) -> some View {
        let item = displayItem(item)
        return bookingButton(item) {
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
        if let notice = row.terminalNotice { return notice }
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
        if item.row.terminalNotice == nil && item.row.stage == .collected && item.row.amountDue > 0 {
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
private struct BarPill: ViewModifier {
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
            textSize: textSize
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
    @Environment(\.dynamicTypeSize) private var typeSize

    /// Larger text has taller boxes, where a long breed takes a second line.
    private var largeText: Bool { typeSize > .xLarge }

    private var mark: CGFloat { textSize * 1.05 }
    private var signs: CGFloat { CGFloat((warning == nil ? 0 : 1) + (done ? 1 : 0)) }

    var body: some View {
        let ink = Color(hex: StaffDiaryPalette.ink)
        let soft = Color(hex: StaffDiaryPalette.softInk)
        VStack(alignment: .leading, spacing: 3) {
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
