import Foundation

/// The visit the customer wants to move. Dog and service stay as they are.
struct RescheduleTarget: Equatable, Sendable, Identifiable {
    var id: String { bookingId }
    var bookingId: String
    var dogId: String
    var dogName: String
    var service: BookingService
    var size: DogSize
    var currentDateISO: String
    var currentSlot: String
}

enum RescheduleBuildError: Equatable, Error {
    /// Booking writes are off, so nothing is sent.
    case bookingOff
    /// The chosen time is the one they already have.
    case sameTime
    case notBookable(BookingRequestError)
}

/// One call to `reschedule_customer_booking`, shaped the same way as a new booking.
struct RescheduleCall: Equatable, Sendable {
    var bookingId: String
    var bookingDate: String
    var reason: String
    var row: BookingRequest.Row
}

extension UpcomingGroom {
    /// The move this visit can make, when the dog, service and size are known.
    func rescheduleTarget() -> RescheduleTarget? {
        guard let dogId,
              let service = BookingService.fromDatabase(service),
              let size = HomeSelector.dogSize(sizeLetter) else { return nil }
        return RescheduleTarget(
            bookingId: id,
            dogId: dogId,
            dogName: dogName,
            service: service,
            size: size,
            currentDateISO: bookingDateISO,
            currentSlot: slot
        )
    }
}

enum RescheduleFlow {
    /// Builds the RPC arguments, or says why nothing should be sent.
    /// The database still decides whether the move is allowed.
    static func call(
        target: RescheduleTarget,
        dateISO: String,
        slot: String,
        canBook: Bool,
        gridSlots: [String] = BookingSlots.canonical
    ) -> Result<RescheduleCall, RescheduleBuildError> {
        guard canBook else { return .failure(.bookingOff) }
        if dateISO == target.currentDateISO && slot == target.currentSlot {
            return .failure(.sameTime)
        }
        let choice = BookingChoice(
            dogId: target.dogId,
            confirmedSize: target.size.rawValue,
            service: target.service,
            slot: slot
        )
        let request: BookingRequest
        do {
            request = try BookingRequest.make(date: dateISO, choices: [choice], gridSlots: gridSlots)
        } catch let error as BookingRequestError {
            return .failure(.notBookable(error))
        } catch {
            return .failure(.notBookable(.badDate))
        }
        guard let row = request.p_bookings.first else {
            return .failure(.notBookable(.noDogs))
        }
        let day = HomeSelector.dateText(dateISO)
        return .success(RescheduleCall(
            bookingId: target.bookingId,
            bookingDate: dateISO,
            reason: "Rescheduled to \(day) at \(slot)",
            row: row
        ))
    }
}
