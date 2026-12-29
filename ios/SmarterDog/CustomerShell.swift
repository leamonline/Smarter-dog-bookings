import SwiftUI

struct CustomerShell: View {
    let account: AccountCard
    var auth: AuthService
    var homeClient: SalonHomeClient? = SupabaseHomeClient.shared
    var dogsClient: SalonDogsClient? = SupabaseDogsClient.shared
    var showsStripe = true
    /// Forces the confirm step on for previews and sample screens. The real app leaves it false and
    /// follows the server-side switch instead (`AppBookingSwitch`).
    var canBook = false
    var reminders: CustomerPushCoordinator? = nil

    @State private var tab = Tab.home
    @State private var bookingSwitch = AppBookingSwitch(
        client: SupabaseBookingClient.shared,
        tester: Bundle.main.object(forInfoDictionaryKey: "InternalBookingTester") as? String
    )
    @State private var revision = 0
    @Environment(\.scenePhase) private var scenePhase

    /// Off until the server says this customer may book in the app.
    private var booksInApp: Bool { canBook || bookingSwitch.isOn }
    @State private var cover: Cover?

    private enum Cover: Identifiable {
        case book
        case move(RescheduleTarget)
        var id: String {
            switch self {
            case .book: "book"
            case .move(let target): "move-\(target.id)"
            }
        }
    }

    enum Tab: Hashable { case home, bookings, dogs, messages, account }

    var body: some View {
        TabView(selection: $tab) {
            NavigationStack {
                home
            }
            .tabItem { Label("Home", systemImage: "house.fill") }
            .tag(Tab.home)

            NavigationStack {
                bookings
            }
            .tabItem { Label("Bookings", systemImage: "calendar") }
            .tag(Tab.bookings)

            NavigationStack {
                DogsView(client: dogsClient)
            }
            .tabItem { Label("Dogs", systemImage: "pawprint.fill") }
            .tag(Tab.dogs)

            MessagesView(client: SupabaseMessengerClient.shared)
                .tabItem { Label("Messages", systemImage: "bubble.left.and.bubble.right.fill") }
                .tag(Tab.messages)

            NavigationStack {
                AccountView(account: account, auth: auth, messenger: SupabaseMessengerClient.shared)
            }
            .tabItem { Label("Account", systemImage: "person.fill") }
            .tag(Tab.account)
        }
        .tint(V2Color.brandBlue)
        .safeAreaInset(edge: .top, spacing: 0) {
            if showsStripe {
                FlyerStripe()
                    .padding(.horizontal, 16)
                    .padding(.bottom, 8)
            }
        }
        .onAppear {
            if #unavailable(iOS 26) { CustomerTabBar.install() }
        }
        .task { await bookingSwitch.refresh() }
        .onChange(of: scenePhase) { _, phase in
            guard phase == .active else { return }
            Task { await bookingSwitch.refresh() }
        }
        .onChange(of: bookingSwitch.internalTools) { _, enabled in
            if !enabled { cover = nil }
        }
        .fullScreenCover(item: $cover, onDismiss: { revision += 1 }) { item in
            switch item {
            case .book:
                BookGroomView(canBook: booksInApp, internalTools: bookingSwitch.internalTools, reminders: reminders)
            case .move(let target):
                BookGroomView(canBook: booksInApp, reschedule: target, reminders: reminders)
            }
        }
    }

    private var home: some View {
        CustomerHomeLoader(
            account: account,
            client: homeClient,
            canBook: booksInApp,
            internalTools: bookingSwitch.internalTools,
            revision: $revision,
            onBook: { cover = .book },
            onReschedule: { groom in
                if let target = groom.rescheduleTarget() { cover = .move(target) }
            },
            onAddDog: { tab = .dogs }
        )
    }

    private var bookings: some View {
        CustomerHomeLoader(
            account: account,
            client: homeClient,
            canBook: booksInApp,
            internalTools: bookingSwitch.internalTools,
            revision: $revision,
            onBook: { cover = .book },
            onReschedule: { groom in
                if let target = groom.rescheduleTarget() { cover = .move(target) }
            },
            onAddDog: { tab = .dogs },
            bookingsOnly: true
        )
    }
}

/// Loads the home snapshot and shows either Home or the bookings list.
private struct CustomerHomeLoader: View {
    let account: AccountCard
    var client: SalonHomeClient?
    var canBook: Bool
    var internalTools: Bool
    @Binding var revision: Int
    @State private var cancelling: CancelTarget?
    var onBook: () -> Void
    var onReschedule: (UpcomingGroom) -> Void
    var onAddDog: () -> Void
    var bookingsOnly = false
    @State private var model: HomeModel

    init(
        account: AccountCard,
        client: SalonHomeClient?,
        canBook: Bool,
        internalTools: Bool,
        revision: Binding<Int>,
        onBook: @escaping () -> Void,
        onReschedule: @escaping (UpcomingGroom) -> Void,
        onAddDog: @escaping () -> Void,
        bookingsOnly: Bool = false
    ) {
        self.account = account
        self.client = client
        self.canBook = canBook
        self.internalTools = internalTools
        self._revision = revision
        self.onBook = onBook
        self.onReschedule = onReschedule
        self.onAddDog = onAddDog
        self.bookingsOnly = bookingsOnly
        _model = State(initialValue: HomeModel(client: client))
    }

    var body: some View {
        Group {
            if bookingsOnly {
                bookings
            } else {
                CustomerHomeScreen(
                    firstName: account.name.split(separator: " ").first.map(String.init),
                    state: model.state,
                    pickupOffsetMinutes: model.pickupOffsetMinutes,
                    onRetry: { Task { await model.load() } },
                    onBook: onBook,
                    onAddDog: onAddDog,
                    canBook: canBook,
                    internalTools: internalTools,
                    onCancel: { cancelling = $0 },
                    onReschedule: onReschedule
                )
            }
        }
        .refreshable { await model.load() }
        .task(id: revision) { await model.load() }
        .onChange(of: internalTools) { _, enabled in
            if !enabled { cancelling = nil }
        }
        .sheet(item: $cancelling, onDismiss: { revision += 1 }) { target in
            CancelSheet(target: target, client: SupabaseBookingClient.shared)
        }
    }

    @ViewBuilder private var bookings: some View {
        ReadingScroll {
            ScreenPairReader { paired in
                VStack(spacing: V2Space.section) {
                    PageTitle(text: "Bookings")
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, V2Space.side)
                        .frame(maxWidth: paired ? V2Space.column * 2 + 16 : V2Space.column)
                    AdaptivePair(spacing: V2Space.section, firstMovesUp: false) {
                        VStack(alignment: .leading, spacing: V2Space.section) {
                            comingUp
                        }
                        .padding(.horizontal, V2Space.side)
                        .readingColumn(paired ? .trailing : .center)
                    } second: {
                        VStack(alignment: .leading, spacing: V2Space.section) {
                            if case .loaded(let snapshot) = model.state, !snapshot.past.isEmpty {
                                PastVisitsCard(visits: snapshot.past)
                            }
                        }
                        .padding(.horizontal, V2Space.side)
                        .readingColumn(paired ? .leading : .center)
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 16)
            }
        }
        .adaptiveScreen(paired: true)
        .background(V2Color.paper.ignoresSafeArea())
    }

    @ViewBuilder private var comingUp: some View {
        switch model.state {
        case .loading:
            ProgressView().tint(V2Color.ink).accessibilityLabel("Loading your bookings")
        case .failed:
            Text("We couldn't load your bookings.")
                .font(V2Font.body)
            V2PrimaryButton(title: "Try again") { Task { await model.load() } }
        case .loaded(let snapshot):
            V2Label(text: "COMING UP")
            if snapshot.upcoming.isEmpty {
                Text("Nothing booked yet.")
                    .font(V2Font.cardTitle)
                    .foregroundStyle(V2Color.ink)
            } else {
                ForEach(snapshot.upcoming) { groom in
                    VStack(alignment: .leading, spacing: 6) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("\(groom.dateText), \(groom.slot)")
                                .font(V2Font.cardTitle)
                                .foregroundStyle(V2Color.ink)
                            Text("\(groom.dogName) · \(groom.service)")
                                .font(V2Font.meta)
                                .foregroundStyle(V2Color.inkSoft)
                            StatusPill(word: groom.statusText, kind: StatusPill.kind(for: groom.statusText))
                        }
                        .accessibilityElement(children: .combine)
                        if internalTools {
                            HStack(spacing: 16) {
                                if groom.rescheduleTarget() != nil {
                                    Button("Reschedule") { onReschedule(groom) }
                                        .frame(minHeight: 44)
                                }
                                if let target = groom.cancelTarget {
                                    Button("Cancel groom", role: .destructive) { cancelling = target }
                                        .frame(minHeight: 44)
                                }
                            }
                        }
                    }
                    .v2Card()
                }
            }
            V2PrimaryButton(title: "Book a groom", action: onBook)
        }
    }
}

struct AccountView: View {
    let account: AccountCard
    var auth: AuthService
    var messenger: SalonMessengerClient? = nil

    @State private var deletion = AccountDeletionModel()
    @State private var confirmingDeletion = false

    var body: some View {
        ReadingScroll {
            VStack(alignment: .leading, spacing: V2Space.section) {
                PageTitle(text: "Account")
                HStack(spacing: 12) {
                    BrandLogo(size: 56)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(SalonPlace.name)
                            .font(V2Font.cardTitle)
                            .foregroundStyle(V2Color.ink)
                        Text(SalonPlace.address)
                            .font(V2Font.meta)
                            .foregroundStyle(V2Color.inkSoft)
                    }
                }
                .v2Card()
                VStack(alignment: .leading, spacing: 4) {
                    Text("My details")
                        .font(V2Font.cardTitle)
                    Text(account.name)
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                }
                .v2Card()
                Link("Privacy policy", destination: SalonLinks.privacy)
                    .font(V2Font.link)
                    .foregroundStyle(V2Color.brandBlue)
                    .frame(minHeight: 44)
                Button("Sign out") { Task { await auth.signOut() } }
                    .font(V2Font.link)
                    .foregroundStyle(V2Color.brandBlue)
                    .frame(minHeight: 44)
                accountDeletion
            }
            .padding(.horizontal, V2Space.side)
            .padding(.vertical, 16)
        }
        .adaptiveScreen()
        .background(V2Color.paper.ignoresSafeArea())
        .alert("Delete your account?", isPresented: $confirmingDeletion) {
            Button("Keep my account", role: .cancel) {}
            Button("Ask to delete", role: .destructive) { requestDeletion() }
        } message: {
            Text("We'll ask the salon to delete your account and personal details, within one month. "
                + "Some records, such as payments, must be kept by law. This does not cancel upcoming visits.")
        }
    }

    @ViewBuilder private var accountDeletion: some View {
        if deletion.state == .sent {
            Text("Deletion request sent. We'll delete your account within one month and reply in Messages.")
                .font(V2Font.meta)
                .foregroundStyle(V2Color.ink)
        } else {
            Button("Delete my account", role: .destructive) { confirmingDeletion = true }
                .font(V2Font.link)
                .frame(minHeight: 44)
                .disabled(!deletion.canRequest)
            if deletion.state == .failed {
                Text("Your request didn't send. Try again, or email bookings@smarterdog.co.uk.")
                    .font(V2Font.meta)
                    .foregroundStyle(V2Color.ink)
            }
        }
    }

    private func requestDeletion() {
        // Spelled out: the compiler cannot type a closure returned from `Optional.map` here.
        let send: (@Sendable (String) async throws -> Void)?
        if let client = messenger {
            send = { body in try await client.send(body) }
        } else {
            send = nil
        }
        Task { await deletion.request(using: send) }
    }
}
