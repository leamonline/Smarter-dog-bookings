import SwiftUI

@main
struct SmarterDogApp: App {
    @UIApplicationDelegateAdaptor(AppPushDelegate.self) private var pushDelegate

    init() {
        AppFont.registerBundledFonts()
    }

    var body: some Scene {
        WindowGroup {
            #if DEBUG
            if OfflineSample.isActive {
                // Links would open the live website or WhatsApp, so sample screens drop them.
                sampleOrDebugScreen
                    .environment(\.openURL, OpenURLAction { _ in .discarded })
            } else {
                sampleOrDebugScreen
            }
            #else
            ConnectedRootView(pushDelegate: pushDelegate)
            #endif
        }
    }

    #if DEBUG
    @ViewBuilder
    private var sampleOrDebugScreen: some View {
            if CommandLine.arguments.contains("-sampleHome") {
                // Debug only: the customer Home with made-up data, no sign-in and no network.
                let account = AccountCard(name: "Sam Taylor", roleLabel: "Customer")
                CustomerShell(
                    account: account,
                    auth: AuthService(previewPhase: .customer(account)),
                    homeClient: SampleHomeClient(),
                    dogsClient: SampleDogsClient()
                )
            } else if CommandLine.arguments.contains("-sampleBooking") {
                // Debug only: the booking screens with made-up dogs, no sign-in and no network.
                NavigationStack { BookingFlowView(client: SampleBookingClient()) }
            } else if CommandLine.arguments.contains("-sampleBookGroom") {
                // Debug only: the one-screen booking with several dogs to choose from. No sign-in,
                // no network; Confirm "books" in memory. `-samplePreset pick|times|together`
                // starts it with two dogs chosen, for screenshots.
                BookGroomView(client: SampleGroupBookingClient(), canBook: true, pickupOffsetMinutes: 150)
                    .samplePreset(SampleBookingPreset.named(Self.argument(after: "-samplePreset")))
            } else if CommandLine.arguments.contains("-sampleBookedGroup") {
                // Debug only: the booked screen for a two-dog visit. No network.
                BookedView(
                    booked: BookedSummary(
                        dogName: "Biscuit and Rex", service: "Full Groom",
                        whenText: "Tuesday 1 December 2026 at 9:30am",
                        deposit: .due(amountPence: 2000), bookingIds: ["sample-1", "sample-2"],
                        bookingDateISO: "2026-12-01", dropOffSlot: "09:30",
                        dogs: [BookedDog(name: "Biscuit", service: "Full Groom"), BookedDog(name: "Rex", service: "Bath & Brush")]
                    ),
                    pickupOffsetMinutes: 150,
                    onDone: {}
                )
            } else if CommandLine.arguments.contains("-sampleCancellation") {
                SampleCancellationView()
            } else if CommandLine.arguments.contains("-sampleBooked") {
                // Debug only: the booked screen with made-up data, to see the hero moment. No network.
                BookedView(
                    booked: BookedSummary(
                        dogName: "Biscuit", service: "Full Groom",
                        whenText: "Tuesday 1 December 2026 at 9:30am",
                        deposit: .due(amountPence: 1000), bookingIds: ["sample"]
                    ),
                    onDone: {}
                )
            } else if CommandLine.arguments.contains("-sampleStaffToday") {
                // Debug only: staff Today with made-up dogs at 10:05 this morning, no sign-in and
                // no network. Every status the day stack shows appears at least once.
                let account = AccountCard(name: "Alex Groomer", roleLabel: "Owner")
                let sample = SampleStaffDayClient()
                StaffRootView(
                    account: account,
                    auth: AuthService(previewPhase: .staff(account)),
                    today: { StaffTodayView(client: sample, clock: SampleStaffDayClient.clock) },
                    diary: { StaffDiaryView(client: sample, clock: SampleStaffDayClient.clock) },
                    directory: { StaffDirectoryView(client: SampleStaffDirectoryClient()) }
                )
            } else if CommandLine.arguments.contains("-sampleStaffDiary") {
                // Debug only: the staff Diary on the same made-up morning, opened on the Diary
                // tab. No sign-in, no network; status moves run in memory.
                let account = AccountCard(name: "Alex Groomer", roleLabel: "Owner")
                let sample = SampleStaffDayClient()
                StaffRootView(
                    account: account,
                    auth: AuthService(previewPhase: .staff(account)),
                    today: { StaffTodayView(client: sample, clock: SampleStaffDayClient.clock) },
                    diary: { StaffDiaryView(client: sample, clock: SampleStaffDayClient.clock) },
                    directory: { StaffDirectoryView(client: SampleStaffDirectoryClient()) },
                    startOnDiary: true
                )
            } else if CommandLine.arguments.contains("-liveStaffToday") {
                LiveStaffTodayDebugView()
            } else if CommandLine.arguments.contains("-liveBooking") {
                // Debug only: the real booking flow against the STAGING project, signed in as the
                // throwaway test customer. It refuses to run against any other project.
                LiveBookingDebugView()
            } else {
                ConnectedRootView(pushDelegate: pushDelegate)
            }
    }
    #endif
}

#if DEBUG
extension SmarterDogApp {
    /// The launch argument that follows `flag`, for example `pick` in `-samplePreset pick`.
    static func argument(after flag: String) -> String? {
        let arguments = CommandLine.arguments
        guard let index = arguments.firstIndex(of: flag), arguments.indices.contains(index + 1) else { return nil }
        return arguments[index + 1]
    }
}
#endif

private struct ConnectedRootView: View {
    @State private var auth = AuthService.connected()
    var pushDelegate: AppPushDelegate

    var body: some View { RootView(auth: auth, pushDelegate: pushDelegate) }
}

#if DEBUG
private struct SampleCancellationView: View {
    @State private var client = SampleCancellationClient()

    var body: some View {
        NavigationStack { DebugBookingsList(home: client, cancelClient: client) }
    }
}

/// Made-up bookings and dogs for screenshots. Compiled into Debug builds only.
struct SampleHomeClient: SalonHomeClient {
    func loadHome() async throws -> (bookings: [BookingRow], dogs: [DogRow]) {
        let today = HomeSelector.londonDate(Date())
        let later = HomeSelector.londonDate(Date().addingTimeInterval(8 * 86_400))
        let dogs = [
            DogRow(id: "d1", name: "Biscuit", breed: "Cockapoo", size: "medium", photo_path: nil),
            DogRow(id: "d2", name: "Moose", breed: "Newfoundland", size: "large", photo_path: nil),
        ]
        let bookings = [
            BookingRow(id: "b1", booking_date: today, slot: "09:30", service: "Full Groom", status: "Arrived", dog_id: "d1"),
            BookingRow(id: "b2", booking_date: later, slot: "12:00", service: "Bath & De-shed", status: "Booked", dog_id: "d2"),
        ]
        return (bookings, dogs)
    }
}

/// Made-up dogs for the Dogs tab. Saving changes nothing. Compiled into Debug builds only.
struct SampleDogsClient: SalonDogsClient {
    func loadDogs() async throws -> [DogDetailRow] {
        [
            DogDetailRow(id: "d1", name: "Biscuit", breed: "Cockapoo", size: "medium", reported_size: nil,
                         dob: "2022-03-01", human_id: "sample", sex: "female", last_groomed_date: "2026-11-11"),
            DogDetailRow(id: "d2", name: "Moose", breed: "Newfoundland", size: "large", reported_size: nil,
                         dob: nil, human_id: "sample", sex: "male"),
            DogDetailRow(id: "d3", name: "Pip", breed: "Border Terrier", size: nil, reported_size: "small",
                         dob: nil, human_id: "sample"),
        ]
    }
    func ownHumanId() async throws -> String? { "sample" }
    func addDog(_ draft: DogDraft, humanId: String) async throws {}
    func updateDog(id: String, _ draft: DogDraft) async throws {}
    func saveGroomPreferences(dogId: String, text: String) async throws -> String { text }
}

/// Made-up dogs for booking screenshots, covering every state of the dog step.
/// Compiled into Debug builds only.
struct SampleBookingClient: SalonBookingDataClient {
    /// One small dog already booked at 8:30am on the first open day, for the group screenshots.
    var firstDayOneSeatTaken = false

    func loadDogs() async throws -> [BookingDogRow] {
        [
            BookingDogRow(id: "d1", name: "Biscuit", breed: "Cockapoo", size: "medium", is_pregnant: false),
            BookingDogRow(id: "d2", name: "Moose", breed: "Newfoundland", size: "large", is_pregnant: false),
            BookingDogRow(id: "d3", name: "Pip", breed: "Cavapoo", size: nil, is_pregnant: false),
            BookingDogRow(id: "d4", name: "Bella", breed: "Poodle", size: "small", is_pregnant: true),
        ]
    }

    func loadRules() async -> Data? {
        Data(#"{"bookingHorizonDays":28}"#.utf8)
    }

    /// A calendar that shows every state: the second open weekday in the window is full,
    /// the third has been closed by staff, and the rest are quiet.
    func loadCalendar(from: String, to: String) async -> SalonCalendar {
        let open = BookingWindow.dates(now: Date(), horizonDays: 28).filter(DatePlanner.isOpenByDefault)
        var closed: [OpenDayRow] = []
        var bookings: [OccupancyRow] = []
        if open.count > 2 {
            closed = [OpenDayRow(setting_date: open[2], is_open: false)]
        }
        if open.count > 1 {
            bookings = (0..<14).map { OccupancyRow(booking_date: open[1], slot: BookingSlots.canonical[$0 % 10], size: "small") }
        }
        if firstDayOneSeatTaken, let first = open.first {
            bookings.append(OccupancyRow(booking_date: first, slot: "08:30", size: "small"))
        }
        return SalonCalendar(openRows: closed, occupancyRows: bookings, blockedRows: [])
    }

    func loadLastMinuteSlots() async -> [ImmediateSlotRow] {
        let today = HomeSelector.londonDate(Date())
        return ["10:00", "10:30"].map { ImmediateSlotRow(setting_date: today, slot: $0) }
    }
}

/// The sample dogs plus two more medium and small dogs, so a group can be picked, and a
/// first open day with one seat already taken at 8:30am, so a pair dropped off then is split
/// across 8:30 and 9:00. Confirm "books" in memory and reads back a £10 deposit per dog.
/// Compiled into Debug builds only.
struct SampleGroupBookingClient: SalonBookingDataClient {
    private let base = SampleBookingClient(firstDayOneSeatTaken: true)

    func loadDogs() async throws -> [BookingDogRow] {
        try await base.loadDogs() + [
            BookingDogRow(id: "d5", name: "Rex", breed: "Labradoodle", size: "medium", is_pregnant: false),
            BookingDogRow(id: "d6", name: "Luna", breed: "Bichon Frise", size: "small", is_pregnant: false),
        ]
    }

    func loadRules() async -> Data? { await base.loadRules() }

    func loadCalendar(from: String, to: String) async -> SalonCalendar {
        await base.loadCalendar(from: from, to: to)
    }

    func loadLastMinuteSlots() async -> [ImmediateSlotRow] { await base.loadLastMinuteSlots() }

    func createBooking(_ request: BookingRequest) async -> BookingSendResult {
        .created(ids: request.p_bookings.indices.map { "sample-\($0 + 1)" })
    }

    func loadBookings(ids: [String]) async -> [BookedRow]? {
        ids.map { BookedRow(id: $0, deposit_required: true, deposit_amount: 10) }
    }
}

/// Made-up dogs and owners for the Customers tab in Debug sample mode.
final class SampleStaffDirectoryClient: StaffDirectoryClient, @unchecked Sendable {
    private let owners = [
        StaffDirectoryCustomer(id: "h1", name: "Sam", surname: "Example", phone: "07700 900101"),
        StaffDirectoryCustomer(id: "h2", name: "Priya", surname: "Sample", phone: "07700 900102"),
    ]
    private let allDogs = [
        StaffDirectoryDog(id: "d1", name: "Biscuit", breed: "Cockapoo", size: "medium", alerts: ["Nervous of dryers"],
                          groom_notes: "Teddy face, short body.", human_id: "h1",
                          owner_name: "Sam", owner_surname: "Example", owner_phone: "07700 900101"),
        StaffDirectoryDog(id: "d2", name: "Waffle", breed: "Pug", size: "small", human_id: "h2",
                          owner_name: "Priya", owner_surname: "Sample", owner_phone: "07700 900102"),
    ]

    func searchDogs(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryDog> {
        let found = allDogs.filter { matches(term, [$0.name, $0.breed, $0.owner_name, $0.owner_surname, $0.owner_phone]) }
        return StaffDirectoryPage(rows: Array(found.dropFirst(offset).prefix(limit)), total: found.count)
    }

    func searchCustomers(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryCustomer> {
        let found = owners.filter { matches(term, [$0.name, $0.surname, $0.phone]) }
        return StaffDirectoryPage(rows: Array(found.dropFirst(offset).prefix(limit)), total: found.count)
    }

    func dogs(ownedBy ownerId: String) async throws -> [StaffDirectoryDog] {
        allDogs.filter { $0.human_id == ownerId }
    }

    private func matches(_ term: String, _ fields: [String?]) -> Bool {
        term.isEmpty || fields.contains { $0?.localizedCaseInsensitiveContains(term) == true }
    }
}

/// A made-up salon morning for staff Today screenshots and interactive simulator
/// checks. The clock is pinned to 10:05 London time on the real date, so lateness
/// and waiting times read the same whenever it is opened. Status moves and Undo
/// run in memory with zero network calls; collection messaging stays disabled so
/// sample mode never pretends to send a customer message. Compiled into Debug builds only.
final class SampleStaffDayClient: StaffDiaryClient, @unchecked Sendable {
    let supportsWrites = true
    let supportsMessaging = false

    private let lock = NSLock()
    private var bookingsByDate: [String: [StaffBookingRow]] = [:]

    /// Tuesday 29 December 2026 at 10:05 London time, so screenshots can be repeated.
    static let clock: @Sendable () -> Date = {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Europe/London") ?? .current
        var parts = DateComponents()
        parts.year = 2026
        parts.month = 12
        parts.day = 29
        parts.hour = 10
        parts.minute = 5
        return calendar.date(from: parts) ?? Date()
    }

    private static let sampleDogs: [StaffDogRow] = [
        StaffDogRow(id: "d1", name: "Biscuit", breed: "Cockapoo", human_id: "h1", alerts: nil, is_pregnant: false),
        StaffDogRow(id: "d2", name: "Moose", breed: "Newfoundland", human_id: "h2", alerts: ["Sensitive paws"], is_pregnant: false),
        StaffDogRow(id: "d3", name: "Luna", breed: "Husky", human_id: "h3", alerts: nil, is_pregnant: false),
        StaffDogRow(id: "d4", name: "Pip", breed: "Shih Tzu", human_id: "h4", alerts: nil, is_pregnant: false),
        StaffDogRow(id: "d5", name: "Bella", breed: "Poodle", human_id: "h5", alerts: nil, is_pregnant: true),
        StaffDogRow(id: "d6", name: "Ziggy", breed: "Cavapoo", human_id: "h1", alerts: ["Kennel aggressive"], is_pregnant: false),
        StaffDogRow(id: "d7", name: "Rolo", breed: "Dachshund", human_id: "h6", alerts: nil, is_pregnant: false),
        StaffDogRow(id: "d8", name: "Bramble", breed: "Springer Spaniel", human_id: "h7", alerts: nil, is_pregnant: false),
        StaffDogRow(id: "d9", name: "Teddy", breed: "Bichon Frise", human_id: "h8", alerts: nil, is_pregnant: false),
        StaffDogRow(id: "d10", name: "Archie", breed: "Border Terrier", human_id: "h4", alerts: nil, is_pregnant: false),
    ]

    private static let sampleHumans: [StaffHumanRow] = [
        StaffHumanRow(id: "h1", name: "Sam", surname: "Taylor", phone: "07700 900101"),
        StaffHumanRow(id: "h2", name: "Priya", surname: "Shah", phone: "07700 900102"),
        StaffHumanRow(id: "h3", name: "Tom", surname: "Hughes", phone: "07700 900103"),
        StaffHumanRow(id: "h4", name: "Ellie", surname: "Brooks", phone: "07700 900104"),
        StaffHumanRow(id: "h5", name: "Jo", surname: "Patel", phone: "07700 900105"),
        StaffHumanRow(id: "h6", name: "Mark", surname: "Evans", phone: "07700 900106"),
        StaffHumanRow(id: "h7", name: "Ruth", surname: "Green", phone: "07700 900107"),
        StaffHumanRow(id: "h8", name: "Dan", surname: "Morris", phone: "07700 900108"),
    ]

    func loadDay(_ date: String) async throws -> StaffDayRead {
        let now = Self.clock()
        guard date == StaffDayStack.londonDate(now) else {
            return StaffDayRead(bookings: [], dogs: [], humans: [], setting: nil)
        }
        let bookings = lock.withLock { () -> [StaffBookingRow] in
            if let existing = bookingsByDate[date] { return existing }
            let seeded = Self.seedBookings(date: date, now: now)
            bookingsByDate[date] = seeded
            return seeded
        }
        return StaffDayRead(
            bookings: bookings, dogs: Self.sampleDogs, humans: Self.sampleHumans,
            setting: StaffDaySettingRow(setting_date: date, is_open: true)
        )
    }

    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        let nowISO = StaffDayActions.isoTimestamp(Self.clock())
        return lock.withLock {
            for (date, var list) in bookingsByDate {
                guard let idx = list.firstIndex(where: { $0.id == request.bookingId }) else { continue }
                var row = list[idx]
                if request.guardCondition.requireStaffConfirmationSource && row.reminder_confirmed_source != "staff" {
                    return .notMatched
                }
                if let expectedRev = request.guardCondition.expectedRevision, (row.staff_revision ?? 0) != expectedRev {
                    return .notMatched
                }
                var patchToApply = request.patch
                if let requiredStatus = request.guardCondition.requireStatus, row.status != requiredStatus {
                    guard let fallback = request.guardCondition.fallbackPatchOnZeroRows else {
                        return .notMatched
                    }
                    patchToApply = fallback
                }
                if case .value(let status) = patchToApply.status {
                    row.status = status
                    if status == StaffDayStack.arrived && row.checked_in_at == nil { row.checked_in_at = nowISO }
                    if status == StaffDayStack.ready && row.ready_at == nil { row.ready_at = nowISO }
                    if status == StaffDayStack.completed && row.completed_at == nil { row.completed_at = nowISO }
                    if status == StaffDayStack.booked || status == StaffDayStack.reconfirmed {
                        row.checked_in_at = nil
                        row.ready_at = nil
                        row.completed_at = nil
                    } else if status == StaffDayStack.arrived {
                        row.ready_at = nil
                        row.completed_at = nil
                    } else if status == StaffDayStack.ready {
                        row.completed_at = nil
                    }
                }
                switch patchToApply.cancelReason {
                case .unchanged: break
                case .null: row.cancel_reason = nil
                case .value(let reason): row.cancel_reason = reason
                }
                switch patchToApply.reminderConfirmedAt {
                case .unchanged: break
                case .null: row.reminder_confirmed_at = nil
                case .value(let at): row.reminder_confirmed_at = at
                }
                switch patchToApply.reminderConfirmedSource {
                case .unchanged: break
                case .null: row.reminder_confirmed_source = nil
                case .value(let source): row.reminder_confirmed_source = source
                }
                switch patchToApply.payment {
                case .unchanged: break
                case .null: row.payment = nil
                case .value(let payment): row.payment = payment
                }
                switch patchToApply.paymentMethod {
                case .unchanged: break
                case .null: row.payment_method = nil
                case .value(let method): row.payment_method = method
                }
                switch patchToApply.paidAmount {
                case .unchanged: break
                case .null: row.paid_amount = nil
                case .value(let amount): row.paid_amount = amount
                }
                row.staff_revision = (row.staff_revision ?? 0) + 1
                list[idx] = row
                bookingsByDate[date] = list
                return .updated(row)
            }
            return .notMatched
        }
    }

    /// `-sampleStaffDiary`: the same made-up morning, in its week, with one blocked seat
    /// and a closure so every kind of seat shows. Other days of the week are empty.
    func loadWeek(_ monday: String) async throws -> StaffDiaryWeekRead {
        let today = StaffDayStack.londonDate(Self.clock())
        var bookings: [StaffBookingRow] = []
        var settings: [StaffDiaryDaySettingRow] = []
        if StaffDiarySelector.weekDates(monday).contains(today) {
            bookings = try await loadDay(today).bookings
            settings = [StaffDiaryDaySettingRow(
                setting_date: today,
                is_open: true,
                overrides: ["11:30": ["1": "blocked"], "13:00": ["0": "blocked", "1": "blocked"]],
                closures: [StaffDiaryClosure(id: "sample", from: "13:00", to: "13:30", reason: "Van service")]
            )]
            // An earlier Monday is marked shut, so the closed-day sign can be seen.
            if monday < today {
                settings.append(StaffDiaryDaySettingRow(setting_date: monday, is_open: false))
            }
        }
        return StaffDiaryWeekRead(
            monday: monday, bookings: bookings, dogs: Self.sampleDogs, humans: Self.sampleHumans, settings: settings
        )
    }

    private static func seedBookings(date: String, now: Date) -> [StaffBookingRow] {
        let iso = ISO8601DateFormatter()
        func ago(_ minutes: Double) -> String { iso.string(from: now.addingTimeInterval(-minutes * 60)) }
        func booking(
            _ id: String, _ slot: String, _ service: String, _ status: String, dog: String,
            checkedIn: Double? = nil, ready: Double? = nil, completed: Double? = nil,
            reminder: String? = nil, confirmedVia: String? = nil, notes: String? = nil, cancelReason: String? = nil,
            size: String? = nil, depositRequired: Bool? = nil
        ) -> StaffBookingRow {
            StaffBookingRow(
                id: id, booking_date: date, slot: slot, service: service, status: status,
                cancel_reason: cancelReason, dog_id: dog,
                checked_in_at: checkedIn.map(ago), ready_at: ready.map(ago), completed_at: completed.map(ago),
                reminder_confirmed_at: confirmedVia == nil ? nil : ago(60 * 20),
                reminder_confirmed_source: confirmedVia == nil ? nil : "customer",
                confirmation_channel: confirmedVia,
                notes: notes, dog_name_snapshot: nil, breed_snapshot: nil, owner_name_snapshot: nil, group_id: nil,
                size: size, deposit_required: depositRequired,
                notification_log: reminder.map { [StaffNotificationRow(trigger_type: "reminder", status: $0, sent_at: ago(60 * 22))] }
            )
        }
        return [
            booking("s1", "08:30", "full-groom", "Completed", dog: "d1", checkedIn: 95, ready: 40, completed: 20),
            booking("s2", "08:30", "bath-and-brush", "Arrived", dog: "d2", checkedIn: 92, confirmedVia: "whatsapp", size: "large"),
            booking("s3", "09:00", "bath-and-deshed", "Ready for collection", dog: "d3", checkedIn: 63, ready: 55),
            booking("s4", "09:00", "puppy-groom", "Booked", dog: "d4", reminder: "sent", depositRequired: true),
            booking("s5", "09:30", "full-groom", "Arrived", dog: "d5", checkedIn: 30, confirmedVia: "sms",
                    notes: "Short on the face, leave the ears long."),
            booking("s6", "10:30", "full-groom", "Booked", dog: "d6", confirmedVia: "whatsapp"),
            booking("s7", "11:00", "bath-and-brush", "Booked", dog: "d7", reminder: "failed"),
            booking("s8", "12:00", "full-groom", "Booked", dog: "d8"),
            booking("s9", "12:30", "bath-and-brush", "Cancelled", dog: "d9", cancelReason: "Customer cancelled"),
            booking("s10", "09:30", "bath-and-brush", "No-show", dog: "d10"),
        ]
    }
}
#endif
