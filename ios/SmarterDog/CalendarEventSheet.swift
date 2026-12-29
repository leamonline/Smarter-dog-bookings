import EventKitUI
import SwiftUI

/// The system add-event sheet. It does not read the rest of the calendar.
struct CalendarAddSheet: UIViewControllerRepresentable {
    let title: String
    let start: Date
    let end: Date
    let location: String
    let notes: String

    func makeUIViewController(context: Context) -> EKEventEditViewController {
        let store = EKEventStore()
        let controller = EKEventEditViewController()
        controller.eventStore = store
        controller.editViewDelegate = context.coordinator
        let event = EKEvent(eventStore: store)
        event.title = title
        event.startDate = start
        event.endDate = end
        event.location = location
        event.notes = notes
        controller.event = event
        return controller
    }

    func updateUIViewController(_ controller: EKEventEditViewController, context: Context) {}

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    final class Coordinator: NSObject, EKEventEditViewDelegate {
        func eventEditViewController(_ controller: EKEventEditViewController, didCompleteWith action: EKEventEditViewAction) {
            Task { @MainActor in
                controller.dismiss(animated: true)
            }
        }
    }
}

struct AddToCalendarLink: View {
    let title: String
    let eventTitle: String
    let dateISO: String
    let slot: String
    var offsetMinutes: Int?
    var notes: String

    @State private var show = false

    var body: some View {
        // The system sheet saves into the device's calendar, so sample screens have no way to it.
        if !OfflineSample.isActive, let range = VisitTiming.interval(dateISO: dateISO, slot: slot, offsetMinutes: offsetMinutes) {
            V2TextLink(title: title) { show = true }
                .sheet(isPresented: $show) {
                    CalendarAddSheet(
                        title: eventTitle,
                        start: range.start,
                        end: range.end,
                        location: SalonPlace.address,
                        notes: notes
                    )
                    .ignoresSafeArea()
                }
        }
    }
}
