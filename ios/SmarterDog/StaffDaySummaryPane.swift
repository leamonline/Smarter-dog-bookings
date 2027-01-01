import SwiftUI

/// The right-hand pane when no booking is open: the day in a few lines, and a way to add a
/// booking. The app cannot create bookings yet, so the button opens the website calendar.
/// Free seats are on the Diary, which already holds that data.
struct StaffDaySummaryPane: View {
    let title: (title: String, subtitle: String)
    let snapshot: StaffDaySnapshot?

    var body: some View {
        ReadingScroll {
            VStack(alignment: .leading, spacing: AppSpace.s2) {
                VStack(alignment: .leading, spacing: AppSpace.half) {
                    Text(title.title)
                        .appHeading(.title)
                        .foregroundStyle(AppColor.textPrimary)
                        .accessibilityAddTraits(.isHeader)
                    Text("Select a dog to see its details.")
                        .font(.body)
                        .foregroundStyle(AppColor.textSecondary)
                }
                if let snapshot {
                    let summary = StaffTodayLayout.summary(snapshot)
                    VStack(alignment: .leading, spacing: AppSpace.s1) {
                        Text(snapshot.isOpen || summary.dogs > 0
                            ? (summary.dogs == 1 ? "1 dog booked in" : "\(summary.dogs) dogs booked in")
                            : "The salon is closed")
                            .font(.headline)
                            .foregroundStyle(AppColor.textPrimary)
                        let toGo = StaffTodayLayout.toGo(snapshot)
                        if toGo > 0 { line("\(toGo) still to finish") }
                        if summary.inSalon > 0 { line("\(summary.inSalon) in the salon") }
                        if summary.ready > 0 { line("\(summary.ready) ready for collection") }
                        if summary.goneHome > 0 { line("\(summary.goneHome) gone home") }
                        line("Receipts for this London day · \(summary.takingsText)")
                        if let breakdown = summary.takings?.breakdown, !breakdown.isEmpty { line(breakdown) }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                Link(destination: StaffLinks.calendar) {
                    Label("Add a booking", systemImage: "plus")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(AppColor.onAction)
                        .frame(maxWidth: .infinity, minHeight: 44)
                        .background(AppColor.actionYellow, in: Capsule())
                }
                .accessibilityHint("Opens the calendar on the website")
                Text("Booking from the phone is not in the app yet, so this opens the calendar on the website. Free times are on the Diary tab.")
                    .font(.footnote)
                    .foregroundStyle(AppColor.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .padding(AppSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(AppColor.surface)
    }

    private func line(_ text: String) -> some View {
        Text(text).font(.body).foregroundStyle(AppColor.textSecondary)
    }
}
