import SwiftUI

struct CustomerShell: View {
    let account: AccountCard
    var auth: AuthService
    var homeClient: SalonHomeClient? = SupabaseHomeClient.shared
    var showsStripe = true
    /// Forces the confirm step on for previews and sample screens. The real app leaves it false and
    /// follows the server-side switch instead (`AppBookingSwitch`).
    var canBook = false
    var reminders: CustomerPushCoordinator? = nil

    @State private var tab = Tab.home
    @State private var bookingSwitch = AppBookingSwitch(client: SupabaseBookingClient.shared)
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
                DogsView()
            }
            .tabItem { Label("Dogs", systemImage: "pawprint.fill") }
            .tag(Tab.dogs)

            MessagesView(client: SupabaseMessengerClient.shared)
                .tabItem { Label("Messages", systemImage: "bubble.left.and.bubble.right.fill") }
                .tag(Tab.messages)

            NavigationStack {
                AccountView(account: account, auth: auth)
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
        .onAppear { CustomerTabBar.install() }
        .task { await bookingSwitch.refresh() }
        .onChange(of: scenePhase) { _, phase in
            guard phase == .active else { return }
            Task { await bookingSwitch.refresh() }
        }
        .fullScreenCover(item: $cover) { item in
            switch item {
            case .book:
                BookGroomView(canBook: booksInApp, reminders: reminders)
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
    var onBook: () -> Void
    var onReschedule: (UpcomingGroom) -> Void
    var onAddDog: () -> Void
    var bookingsOnly = false
    @State private var model: HomeModel

    init(
        account: AccountCard,
        client: SalonHomeClient?,
        canBook: Bool,
        onBook: @escaping () -> Void,
        onReschedule: @escaping (UpcomingGroom) -> Void,
        onAddDog: @escaping () -> Void,
        bookingsOnly: Bool = false
    ) {
        self.account = account
        self.client = client
        self.canBook = canBook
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
                    onReschedule: onReschedule
                )
            }
        }
        .refreshable { await model.load() }
        .task { await model.load() }
    }

    @ViewBuilder private var bookings: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: V2Space.section) {
                PageTitle(text: "Bookings")
                switch model.state {
                case .loading:
                    ProgressView().tint(V2Color.ink)
                case .failed:
                    Text("We couldn't load your bookings.")
                        .font(V2Font.body)
                    V2PrimaryButton(title: "Try again") { Task { await model.load() } }
                case .loaded(let snapshot):
                    if snapshot.upcoming.isEmpty {
                        Text("Nothing booked yet.")
                            .font(V2Font.cardTitle)
                            .foregroundStyle(V2Color.ink)
                    } else {
                        ForEach(snapshot.upcoming) { groom in
                            VStack(alignment: .leading, spacing: 4) {
                                Text(groom.dogName).font(V2Font.cardTitle)
                                Text("\(groom.service) · \(groom.dateText) · \(groom.slot)")
                                    .font(V2Font.meta)
                                    .foregroundStyle(V2Color.inkSoft)
                            }
                            .v2Card()
                        }
                    }
                    V2PrimaryButton(title: "Book a groom", action: onBook)
                }
            }
            .padding(.horizontal, V2Space.side)
            .padding(.vertical, 16)
        }
        .background(V2Color.paper.ignoresSafeArea())
    }
}

struct AccountView: View {
    let account: AccountCard
    var auth: AuthService

    var body: some View {
        ScrollView {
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
                Button("Sign out") { Task { await auth.signOut() } }
                    .font(V2Font.link)
                    .foregroundStyle(V2Color.brandBlue)
                    .frame(minHeight: 44)
            }
            .padding(.horizontal, V2Space.side)
            .padding(.vertical, 16)
        }
        .background(V2Color.paper.ignoresSafeArea())
    }
}
