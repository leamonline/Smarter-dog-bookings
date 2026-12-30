import Foundation
import Observation

/// A request for Today to show a date. The id makes each request distinct, so asking
/// for the same date again still counts.
struct StaffDateJump: Equatable, Sendable {
    let id = UUID()
    let date: String?
}

/// How the Diary asks the staff tabs to open a date in Today. It is an object, not a
/// closure, so SwiftUI can tell it is unchanged when the tabs update.
@MainActor
@Observable
final class StaffDayOpener {
    private(set) var request: StaffDateJump?

    func callAsFunction(_ date: String) {
        request = StaffDateJump(date: date)
    }
}

/// What the staff Diary asks the salon: one week at a time, plus everything Today's
/// client already does, because the Diary's appointment sheet runs Today's actions.
protocol StaffDiaryClient: StaffDayClient {
    /// Monday to Sunday of the week starting `monday` (`yyyy-MM-dd`): bookings, the
    /// dogs and owners on them, the week's `day_settings` and the salon's prices.
    func loadWeek(_ monday: String) async throws -> StaffDiaryWeekRead
}

/// The staff Diary's state: which London date is showing, the weeks already read, and
/// whether what is on screen is fresh. Lives here rather than in the view so Linux CI
/// can test every transition.
///
/// Status moves are not done here: `actions` is a `StaffTodayModel`, the same code the
/// Today tab runs, given the Diary's read of the day so it needs no second read.
@MainActor
@Observable
final class StaffDiaryModel {
    enum State: Equatable {
        case loading
        case loaded(StaffDiaryDay)
        /// The real answer is unknown. Never shown as an empty day.
        case failed
    }

    private(set) var state: State = .loading
    /// The browsed London date, `yyyy-MM-dd`.
    private(set) var date: String
    /// Bumped whenever the cached week is redrawn, so a view showing other days of it redraws.
    private(set) var revision = 0
    /// The week strip for the browsed date's week.
    private(set) var strip: [StaffDiaryStripDay] = []
    /// A refresh failed while an older read is on screen, so it may be out of date.
    private(set) var isStale = false
    /// When the week on screen was read.
    private(set) var readAt: Date?

    /// The three days held on the wide screen, once an arrow or a booking has set them.
    private(set) var heldDays: [String]?
    /// Weeks whose read failed with nothing older to show.
    private var failedWeeks: Set<String> = []
    /// Weeks whose refresh failed, so what is shown of them may be out of date.
    private var staleWeeks: Set<String> = []

    let client: StaffDiaryClient?
    let actions: StaffTodayModel
    private let clock: @Sendable () -> Date
    /// Weeks already read, by Monday, so moving back to one is instant.
    @ObservationIgnored private var weeks: [String: StaffDiaryWeekRead] = [:]
    @ObservationIgnored private var readTimes: [String: Date] = [:]
    /// Most recently used Mondays first, to keep the cache small.
    @ObservationIgnored private var recent: [String] = []
    /// Bumped on every load, so a slow reply for a week staff have left is dropped.
    @ObservationIgnored private var generation = 0

    /// How many weeks stay cached.
    static let cachedWeeks = 6

    init(client: StaffDiaryClient?, clock: @escaping @Sendable () -> Date = { Date() }) {
        self.client = client
        self.clock = clock
        self.actions = StaffTodayModel(client: client, clock: clock)
        self.date = StaffDayStack.londonDate(clock())
        self.strip = StaffDiarySelector.strip(monday: StaffDiarySelector.monday(of: date), week: nil, now: clock())
        actions.onPersisted = { [weak self] row in self?.apply(row) }
        actions.onDayRead = { [weak self] day, read in self?.apply(read, for: day) }
    }

    var today: String { StaffDayStack.londonDate(clock()) }
    var isShowingToday: Bool { date == today }
    var monday: String { StaffDiarySelector.monday(of: date) }
    var canWrite: Bool { client?.supportsWrites == true }

    /// The latest row for a booking on the browsed day, so an open sheet stays fresh.
    func row(id: String) -> StaffDayRow? {
        guard case .loaded(let day) = state else { return nil }
        return day.items.first(where: { $0.id == id })?.row ?? day.released.first(where: { $0.id == id })
    }

    /// Any day whose week has been read. Nil until then, never an empty day.
    func day(on date: String) -> StaffDiaryDay? {
        _ = revision
        return weeks[StaffDiarySelector.monday(of: date)].map {
            StaffDiarySelector.day(week: $0, date: date, now: clock())
        }
    }

    // MARK: - The three days

    enum Range: Equatable {
        case loading
        case loaded([StaffDiaryDay])
        /// Part of the range is unknown, so none of it is offered as free.
        case failed
    }

    /// The days the wide screen shows. They are held once set; choosing a date outside
    /// them shows the three days in a row around it.
    var shownDates: [String] {
        if let heldDays, heldDays.contains(date) { return heldDays }
        return StaffDiarySelector.threeDays(selected: date)
    }

    /// Keep these days where they are, so opening a booking on one can't move the others.
    func holdDays() {
        heldDays = shownDates
    }

    var range: Range {
        let dates = shownDates
        let days = dates.compactMap { day(on: $0) }
        if days.count == dates.count { return .loaded(days) }
        let failed = dates.contains { day(on: $0) == nil && failedWeeks.contains(StaffDiarySelector.monday(of: $0)) }
        return failed ? .failed : .loading
    }

    var isRangeStale: Bool {
        shownDates.contains { staleWeeks.contains(StaffDiarySelector.monday(of: $0)) }
    }

    /// The browsed week first, then any other week the three days reach into.
    private var wantedMondays: [String] {
        var mondays = [monday]
        for other in shownDates.map({ StaffDiarySelector.monday(of: $0) }) where !mondays.contains(other) {
            mondays.append(other)
        }
        return mondays
    }

    /// Ready the shared actions for a booking on the browsed day, from the week already
    /// read. Call before showing its sheet.
    func prepareActions() {
        guard let week = weeks[monday] else { return }
        actions.adopt(week.dayRead(for: date), for: date)
    }

    // MARK: - Loading

    /// Show the browsed date. A cached week shows at once and refreshes behind it; an
    /// unread week shows the loading state.
    func load() async {
        await performLoad(quiet: false)
    }

    /// A refresh after Realtime or a return to the app: never replaces what is on
    /// screen with a spinner or a failure.
    func refreshQuietly() async {
        await performLoad(quiet: true)
    }

    private func performLoad(quiet: Bool) async {
        generation += 1
        let mine = generation
        // Draw first: which days show, and so which weeks, follows the browsed week's strip.
        render()
        let wanted = wantedMondays
        failedWeeks.subtract(wanted)
        guard let client else {
            failedWeeks.formUnion(wanted.filter { weeks[$0] == nil })
            if weeks[monday] == nil { state = .failed }
            return
        }
        if weeks[monday] == nil {
            state = .loading
        }
        for wantedMonday in wanted {
            do {
                let week = try await client.loadWeek(wantedMonday)
                guard mine == generation else { return }
                store(week, at: clock())
                staleWeeks.remove(wantedMonday)
                if wantedMonday == monday { isStale = false }
                render()
            } catch {
                guard mine == generation else { return }
                if weeks[wantedMonday] == nil {
                    failedWeeks.insert(wantedMonday)
                    if wantedMonday == monday { state = .failed }
                } else {
                    staleWeeks.insert(wantedMonday)
                    if wantedMonday == monday { isStale = true }
                }
            }
        }
    }

    /// Re-word the day against the current minute (now line, past slots, timings).
    func tick() {
        render()
    }

    // MARK: - Moving around

    func showPreviousDay() async { await show(StaffDaySelector.shift(date, days: -1)) }
    func showNextDay() async { await show(StaffDaySelector.shift(date, days: 1)) }
    func showPreviousWeek() async { await show(StaffDaySelector.shift(date, days: -7)) }
    func showNextWeek() async { await show(StaffDaySelector.shift(date, days: 7)) }
    func showToday() async { await show(today) }
    /// The wide screen's arrows move the three days along by one day. The move is made
    /// before anything is read, so quick presses add up.
    func turnDays(forward: Bool) async {
        let before = shownDates
        guard let first = before.first else { return }
        let start = StaffDaySelector.shift(first, days: forward ? 1 : -1)
        let weeksBefore = Set(before.map { StaffDiarySelector.monday(of: $0) })
        heldDays = (0..<3).map { StaffDaySelector.shift(start, days: $0) }
        date = start
        isStale = staleWeeks.contains(monday)
        let weeksNow = Set(shownDates.map { StaffDiarySelector.monday(of: $0) })
        if weeksNow == weeksBefore && weeksNow.allSatisfy({ weeks[$0] != nil }) {
            render()
        } else {
            await load()
        }
    }

    /// Jump to a date (`yyyy-MM-dd`). The same week needs no read.
    func show(_ newDate: String) async {
        guard newDate != date else {
            await load()
            return
        }
        let sameWeek = StaffDiarySelector.monday(of: newDate) == monday
        date = newDate
        if sameWeek, weeks[monday] != nil {
            render()
            return
        }
        isStale = false
        await load()
    }

    /// Observe live `bookings` changes until the enclosing task is cancelled. Bursts
    /// within `coalesceWindow` become one trailing refresh, as on Today.
    func listenForRealtimeUpdates(coalesceWindow: Duration = .milliseconds(250)) async {
        guard let client else { return }
        var lastRefreshAt: ContinuousClock.Instant?
        var trailingTask: Task<Void, Never>?
        defer { trailingTask?.cancel() }

        for await _ in client.observeBookings() {
            if Task.isCancelled { break }
            let now = ContinuousClock.now
            if let previous = lastRefreshAt, now - previous < coalesceWindow {
                if trailingTask == nil {
                    trailingTask = Task { [weak self] in
                        try? await Task.sleep(for: coalesceWindow)
                        guard !Task.isCancelled else { return }
                        await self?.refreshQuietly()
                    }
                }
                continue
            }
            trailingTask?.cancel()
            trailingTask = nil
            await refreshQuietly()
            lastRefreshAt = ContinuousClock.now
        }
    }

    // MARK: - Keeping the cache true

    /// A row the server saved through the shared actions: patch the week holding it.
    private func apply(_ persisted: StaffBookingRow) {
        let key = StaffDiarySelector.monday(of: persisted.booking_date)
        guard let week = weeks[key] else { return }
        weeks[key] = week.applying(persisted)
        // A row can move week (a later reschedule); drop it from any other cached week.
        for (otherKey, other) in weeks where otherKey != key && other.bookings.contains(where: { $0.id == persisted.id }) {
            var copy = other
            copy.bookings.removeAll { $0.id == persisted.id }
            weeks[otherKey] = copy
        }
        render()
    }

    /// A fresh read of one day by the shared actions: replace that day's bookings.
    private func apply(_ read: StaffDayRead, for day: String) {
        let key = StaffDiarySelector.monday(of: day)
        guard var week = weeks[key] else { return }
        week.bookings.removeAll { $0.booking_date == day }
        week.bookings.append(contentsOf: read.bookings.filter { $0.booking_date == day })
        week.dogs = merged(week.dogs, read.dogs, id: \.id)
        week.humans = merged(week.humans, read.humans, id: \.id)
        if read.configPricing != nil { week.configPricing = read.configPricing }
        weeks[key] = week
        render()
    }

    private func merged<T>(_ old: [T], _ new: [T], id: KeyPath<T, String>) -> [T] {
        let newIDs = Set(new.map { $0[keyPath: id] })
        return old.filter { !newIDs.contains($0[keyPath: id]) } + new
    }

    private func store(_ week: StaffDiaryWeekRead, at time: Date) {
        weeks[week.monday] = week
        readTimes[week.monday] = time
        recent.removeAll { $0 == week.monday }
        recent.insert(week.monday, at: 0)
        while recent.count > Self.cachedWeeks {
            let dropped = recent.removeLast()
            weeks[dropped] = nil
            readTimes[dropped] = nil
        }
    }

    /// Draw the browsed date from the cache, when its week has been read.
    private func render() {
        let week = weeks[monday]
        strip = StaffDiarySelector.strip(monday: monday, week: week, now: clock())
        readAt = readTimes[monday]
        if let week {
            revision += 1
            state = .loaded(StaffDiarySelector.day(week: week, date: date, now: clock()))
        }
    }
}
