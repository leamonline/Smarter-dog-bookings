import SwiftUI
import UIKit

/// The staff side of the app: Today, the Diary and Customers, built natively, and More, which
/// opens the staff website for everything still done at the desk. See
/// `docs/plans/active/2026-11-23-iphone-staff.md` and
/// `docs/plans/active/2026-12-15-iphone-staff-diary.md`.
struct StaffRootView: View {
    private enum Tab: Hashable {
        case today
        case diary
        case customers
        case more
    }

    let account: AccountCard
    var auth: AuthService
    var pushDelegate: AppPushDelegate? = nil
    /// Builds the Today tab. The app uses the salon connection; Debug sample mode
    /// passes made-up data instead.
    var today: () -> StaffTodayView = { StaffTodayView(terminal: SupabaseTerminalClient.shared) }
    /// Builds the Diary tab, the same way.
    var diary: () -> StaffDiaryView = { StaffDiaryView() }
    /// Builds the Customers tab, the same way.
    var directory: () -> StaffDirectoryView = { StaffDirectoryView() }
    /// Debug sample mode opens on the Diary.
    var startOnDiary = false

    @State private var selectedTab: Tab = .today
    @State private var dateJump: StaffDateJump?
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.openURL) private var openURL

    var body: some View {
        TabView(selection: $selectedTab) {
            today()
                .environment(\.staffDateJump, dateJump)
                .tag(Tab.today)
                .tabItem {
                    Label("Today", systemImage: "list.bullet.rectangle.portrait")
                }
            diary()
                .environment(\.openStaffDay) { date in
                    dateJump = StaffDateJump(date: date)
                    selectedTab = .today
                }
                .tag(Tab.diary)
                .tabItem {
                    Label("Diary", systemImage: "calendar")
                }
            directory()
                .tag(Tab.customers)
                .tabItem {
                    Label("Customers", systemImage: "person.2")
                }
            StaffMoreView(account: account, auth: auth, pushDelegate: pushDelegate)
                .tag(Tab.more)
                .tabItem {
                    Label("More", systemImage: "ellipsis.circle")
                }
        }
        .task {
            if startOnDiary { selectedTab = .diary }
            await activatePushAndRoute()
        }
        .onChange(of: scenePhase) { _, phase in
            guard phase == .active else { return }
            Task {
                await pushDelegate?.syncAuthorizationAndRegisterIfAllowed()
                applyPendingPushDestination()
            }
        }
        .onChange(of: pushDelegate?.coordinator.pendingDestination) { _, _ in
            applyPendingPushDestination()
        }
    }

    private func activatePushAndRoute() async {
        if let pushDelegate {
            await pushDelegate.coordinator.activateStaffSession(
                bundleId: AppPushDelegate.bundleIdentifier,
                environment: AppPushDelegate.currentEnvironment
            )
            await pushDelegate.syncAuthorizationAndRegisterIfAllowed()
        }
        applyPendingPushDestination()
    }

    private func applyPendingPushDestination() {
        guard let destination = pushDelegate?.coordinator.consumePendingDestination() else { return }
        switch destination {
        case .today(let date):
            selectedTab = .today
            dateJump = StaffDateJump(date: date)
        case .webLink(let url):
            openURL(url)
        }
    }
}

/// Links to the staff website, notification opt-in, the signed-in person and Sign out.
struct StaffMoreView: View {
    let account: AccountCard
    var auth: AuthService
    var pushDelegate: AppPushDelegate? = nil

    @Environment(\.openURL) private var openURL

    var body: some View {
        VStack(spacing: 0) {
            StaffBrandBar()
                .padding(.horizontal, AppSpace.s2)
                .padding(.top, AppSpace.s1)
            ReadingScroll {
                // Half folded and upright, the heading and the signed-in person fill the top
                // half and everything to tap stays below. Wide, links sit on one side and the
                // person on the other. Otherwise one column.
                UpperPaneReader { hasUpperPane in
                    Group {
                        if hasUpperPane {
                            column {
                                links
                                notifications
                                signOut
                            }
                        } else {
                            AdaptivePair(spacing: AppSpace.s3) {
                                column {
                                    header
                                    links
                                }
                            } second: {
                                column {
                                    notifications
                                    identity
                                    signOut
                                }
                            }
                        }
                    }
                    .padding(.vertical, AppSpace.s4)
                    .frame(maxWidth: .infinity)
                }
            }
            .scrollBounceBehavior(.basedOnSize)
        }
        .adaptiveScreen(paired: true) {
            ReadingScroll {
                column {
                    header
                    identity
                }
                .padding(.vertical, AppSpace.s4)
            }
            .scrollBounceBehavior(.basedOnSize)
        }
        .background(AppColor.surface.ignoresSafeArea())
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: AppSpace.half) {
            Text("More")
                .appHeading(.largeTitle)
                .foregroundStyle(AppColor.textPrimary)
                .accessibilityAddTraits(.isHeader)
            Text("These open the staff website in your browser.")
                .font(.subheadline)
                .foregroundStyle(AppColor.textSecondary)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private var links: some View {
        VStack(spacing: AppSpace.s1) {
            ForEach(StaffLinks.more) { item in
                Link(destination: item.url) {
                    HStack(spacing: AppSpace.s1_5) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(item.title)
                                .font(.body.weight(.semibold))
                                .foregroundStyle(AppColor.textPrimary)
                            Text(item.detail)
                                .font(.subheadline)
                                .foregroundStyle(AppColor.textSecondary)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                        Spacer(minLength: AppSpace.s1)
                        Image(systemName: "arrow.up.right")
                            .font(.body.weight(.semibold))
                            .foregroundStyle(AppColor.accentBlueDeep)
                            .accessibilityHidden(true)
                    }
                    .frame(minHeight: 44)
                    .multilineTextAlignment(.leading)
                    .cardSurface()
                }
                .accessibilityHint("Opens the staff website")
            }
        }
    }

    @ViewBuilder
    private var notifications: some View {
        if let pushDelegate {
            notificationsSection(pushDelegate)
        }
    }

    private var identity: some View {
        VStack(alignment: .leading, spacing: AppSpace.half) {
            SectionLabel(text: "Signed in")
            Text(account.name)
                .font(.body.weight(.semibold))
                .foregroundStyle(AppColor.textPrimary)
            Text(account.roleLabel)
                .font(.subheadline)
                .foregroundStyle(AppColor.textSecondary)
        }
    }

    private var signOut: some View {
        Button("Sign out") {
            Task {
                await pushDelegate?.coordinator.disableOnSignOut(
                    bundleId: AppPushDelegate.bundleIdentifier,
                    environment: AppPushDelegate.currentEnvironment
                )
                await auth.signOut()
            }
        }
        .buttonStyle(TextLinkButtonStyle())
    }

    private func column<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: AppSpace.s3, content: content)
            .padding(.horizontal, AppSpace.s2)
            .frame(maxWidth: 480)
            .frame(maxWidth: .infinity)
            // Read one column, then the other.
            .accessibilityElement(children: .contain)
    }

    @ViewBuilder
    private func notificationsSection(_ delegate: AppPushDelegate) -> some View {
        let coordinator = delegate.coordinator
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            SectionLabel(text: "Notifications")
            VStack(alignment: .leading, spacing: AppSpace.s1) {
                switch coordinator.authorizationState {
                case .notDetermined:
                    Text("Get alerted on your iPhone when a customer messages or a booking changes.")
                        .font(.subheadline)
                        .foregroundStyle(AppColor.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                    PrimaryButton(title: "Turn on notifications", busy: coordinator.isBusy, busyTitle: "Turning on…") {
                        Task { await delegate.requestPermissionAndRegister() }
                    }
                case .authorized:
                    Text("Notifications are on for this iPhone.")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(AppColor.textPrimary)
                    Text("Lock-screen alerts stay brief without customer or dog names.")
                        .font(.footnote)
                        .foregroundStyle(AppColor.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                case .denied:
                    Text("Notifications are turned off in Settings.")
                        .font(.subheadline)
                        .foregroundStyle(AppColor.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                    if let settingsURL = URL(string: UIApplication.openSettingsURLString) {
                        Button("Open Settings") {
                            openURL(settingsURL)
                        }
                        .buttonStyle(TextLinkButtonStyle())
                    }
                case .unavailable:
                    Text("Notifications aren't available on this device.")
                        .font(.subheadline)
                        .foregroundStyle(AppColor.textSecondary)
                }

                if let error = coordinator.registrationError {
                    ErrorNote(message: error)
                }
            }
            .cardSurface()
        }
    }
}

#Preview("Staff") {
    StaffRootView(
        account: AccountCard(name: "Alex Groomer", roleLabel: "Owner"),
        auth: AuthService(previewPhase: .staff(AccountCard(name: "Alex Groomer", roleLabel: "Owner")))
    )
}
