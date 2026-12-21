import SwiftUI

/// The Diary's right-hand pane when no booking is open: the day in words, the free times
/// left, and a way to add a booking. The app cannot create bookings yet, so the button
/// opens the website calendar.
struct StaffDiarySummaryPane: View {
    let dateText: String
    let day: StaffDiaryDay?

    var body: some View {
        ReadingScroll {
            VStack(alignment: .leading, spacing: AppSpace.s2) {
                VStack(alignment: .leading, spacing: AppSpace.half) {
                    Text(dateText)
                        .appHeading(.title)
                        .foregroundStyle(AppColor.textPrimary)
                        .accessibilityAddTraits(.isHeader)
                    Text("Select a booking to see its details.")
                        .font(.body)
                        .foregroundStyle(AppColor.textSecondary)
                }
                if let day {
                    Text(StaffDiarySelector.summary(day))
                        .font(.headline)
                        .foregroundStyle(AppColor.textPrimary)
                    let open = day.isOpen && !day.isPast ? day.slots.filter { !$0.isPast && $0.freeSeats > 0 } : []
                    if !open.isEmpty {
                        VStack(alignment: .leading, spacing: AppSpace.half) {
                            SectionLabel(text: "Free times")
                            ForEach(open) { slot in
                                HStack {
                                    Text(String(slot.time.prefix(5))).font(.body.monospacedDigit())
                                    Spacer()
                                    Text(slot.seatWord).foregroundStyle(AppColor.textSecondary)
                                }
                                .font(.body)
                                .foregroundStyle(AppColor.textPrimary)
                                .accessibilityElement(children: .combine)
                            }
                        }
                    }
                }
                Link(destination: StaffLinks.calendar) {
                    Label("Add a booking", systemImage: "plus")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(AppColor.onAction)
                        .frame(maxWidth: .infinity, minHeight: 44)
                        .background(AppColor.actionYellow, in: Capsule())
                }
                .accessibilityHint("Opens the calendar on the website")
                Text("Booking from the phone is not in the app yet, so this opens the calendar on the website.")
                    .font(.footnote)
                    .foregroundStyle(AppColor.textSecondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .padding(AppSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(AppColor.surface)
    }
}
