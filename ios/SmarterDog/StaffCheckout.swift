import Foundation

// Staff Phase S3: check-out with payment, pricing precedence, day takings and
// collected rows. Pure Foundation so Linux CI tests every rule against the
// website's parity fixtures (`src/engine/staffDayParity.ios.test.ts`).
//
// Invariants (ST-9, #878, #1019, #1194):
// - Taking payment and marking Collected happen in ONE write.
// - When no money changes hands (already Paid in Full), NO payment column is written.
// - Undo reverts payment columns ONLY when this checkout took payment; undoing a
//   bare handover never wipes a payment recorded earlier.
// - Both Checkout and Undo guard on `staff_revision` so stale writes fail closed.

enum StaffPaymentMethod: String, CaseIterable, Equatable, Sendable {
    case cash
    case card

    var label: String {
        switch self {
        case .cash: "Cash"
        case .card: "Card"
        }
    }

    var lowerLabel: String {
        switch self {
        case .cash: "cash"
        case .card: "card"
        }
    }

    static func displayLabel(for raw: String?) -> String {
        switch raw {
        case "cash": return "Cash"
        case "card": return "Card"
        case "bank_transfer": return "Bank transfer"
        default: return "Not recorded"
        }
    }
}

/// Decodes a `salon_config.pricing` entry, which may be integer pence (e.g. `4200`)
/// or a legacy `"£42"` string (matching `pricePenceFromTableValue` in `src/utils/money.ts`).
enum StaffPriceValue: Equatable, Sendable, Decodable {
    case pence(Int)

    init(from decoder: Decoder) throws {
        let container = try decoder.singleValueContainer()
        if let intVal = try? container.decode(Int.self) {
            self = .pence(intVal)
            return
        }
        if let doubleVal = try? container.decode(Double.self), doubleVal.isFinite {
            self = .pence(Int(doubleVal.rounded()))
            return
        }
        if let strVal = try? container.decode(String.self) {
            let cleaned = strVal
                .replacingOccurrences(of: "£", with: "")
                .trimmingCharacters(in: .whitespacesAndNewlines)
            if let pounds = Double(cleaned), pounds.isFinite {
                self = .pence(Int((pounds * 100).rounded()))
                return
            }
        }
        throw DecodingError.dataCorruptedError(in: container, debugDescription: "Unsupported pricing value")
    }

    var penceValue: Int {
        switch self {
        case .pence(let value): value
        }
    }
}

typealias StaffPricingConfig = [String: [String: StaffPriceValue?]]

struct StaffBookingPricing: Equatable, Sendable {
    let basePrice: Double
    let addonsTotal: Double
    let subtotal: Double
    let depositPaid: Double
    let amountDue: Double
    let isPaidInFull: Bool
    let isDepositPaid: Bool
}

enum StaffCheckoutStep: String, Equatable, Sendable {
    case start
    case method
    case confirm
}

struct StaffCheckoutButton: Identifiable, Equatable, Sendable {
    enum ButtonID: String, Equatable, Sendable {
        case start
        case cash
        case card
        case collect
        case back
    }

    let id: ButtonID
    let label: String
    let emphasis: StaffBookingAction.Emphasis
    let method: StaffPaymentMethod?
}

enum StaffCheckoutTransition: Equatable, Sendable {
    case step(StaffCheckoutStep)
    case done
}

struct StaffCollectedRow: Identifiable, Equatable, Sendable {
    let booking: StaffBooking
    /// Taken, on a settled row. Still owed, on an unsettled one.
    let amount: Double
    /// "Cash", "Card", "Bank transfer", "Not recorded" — or "owed" when nothing was taken.
    let label: String
    let settled: Bool

    var id: String { booking.id }
}

struct StaffTakingsSummary: Equatable, Sendable {
    struct Entry: Equatable, Sendable {
        let booking: StaffBooking
        let amount: Double
        let method: String
        let label: String
    }

    let total: Double
    let count: Int
    let entries: [Entry]
}

struct StaffCheckoutPlan: Equatable, Sendable {
    let request: StaffBookingWriteRequest
    let takingPayment: Bool
    let successMessage: String
    let failureMessage: String
    let conflictMessage: String
}

enum StaffCheckout {
    static let paidInFull = "Paid in Full"
    static let depositPaid = "Deposit Paid"
    static let dueAtPickup = "Due at Pick-up"
    static let defaultDepositAmount: Double = 10
    static let conflictMessage = "This booking changed on another device. Check the latest details before trying again."

    /// Fallback guide prices in integer pence, matching `PRICING` in `src/constants/salon.ts`.
    static let fallbackPricingPence: [String: [String: Int]] = [
        "full-groom": ["small": 4200, "medium": 4600, "large": 6000],
        "bath-and-brush": ["small": 3800, "medium": 4200, "large": 5500],
        "bath-and-deshed": ["small": 3800, "medium": 4200, "large": 5500],
        "puppy-groom": ["small": 3800, "medium": 3800],
    ]

    static let serviceOrder = ["full-groom", "bath-and-brush", "bath-and-deshed", "puppy-groom"]

    static let addonPrices: [String: Double] = [
        "Flea Bath": 10,
    ]

    /// The one way a figure on Today is written (`money` in `src/engine/dayStack.ts`):
    /// whole pounds read as `£32`, fractional pounds as `£32.50`.
    static func money(_ amount: Double) -> String {
        let rounded = (amount * 100).rounded() / 100
        if rounded.truncatingRemainder(dividingBy: 1) == 0 {
            return "£\(Int(rounded))"
        }
        return String(format: "£%.2f", rounded)
    }

    /// Mirrors `resolveServicePricePence` in `src/engine/bookingRules.ts`.
    static func resolveServicePricePence(
        serviceId: String,
        size: String,
        configPricing: StaffPricingConfig? = nil
    ) -> Int? {
        if let fromConfig = configPricing?[serviceId]?[size]??.penceValue {
            return fromConfig
        }
        return fallbackPricingPence[serviceId]?[size]
    }

    /// Mirrors `normalizeServiceForSize` in `src/engine/bookingRules.ts`.
    static func normalizeServiceForSize(_ serviceId: String, size: String) -> String {
        if resolveServicePricePence(serviceId: serviceId, size: size) != nil {
            return serviceId
        }
        for candidate in serviceOrder where resolveServicePricePence(serviceId: candidate, size: size) != nil {
            return candidate
        }
        return serviceOrder.first ?? ""
    }

    /// Mirrors `getAddonsTotal` in `src/constants/salon.ts`.
    static func addonsTotal(_ addons: [String]) -> Double {
        addons.reduce(0) { $0 + (addonPrices[$1] ?? 0) }
    }

    /// Mirrors `computeBookingPricing` in `src/engine/bookingRules.ts`.
    static func computePricing(
        for booking: StaffBooking,
        configPricing: StaffPricingConfig? = nil
    ) -> StaffBookingPricing {
        let size = booking.size.isEmpty ? "small" : booking.size
        let basePrice: Double
        if let override = booking.priceOverride, override > 0 {
            basePrice = override
        } else if let custom = booking.customPrice, custom > 0 {
            basePrice = custom
        } else {
            let normalized = normalizeServiceForSize(booking.service, size: size)
            if let pence = resolveServicePricePence(serviceId: normalized, size: size, configPricing: configPricing) {
                basePrice = Double(pence) / 100.0
            } else {
                basePrice = 0
            }
        }

        let addons = addonsTotal(booking.addons)
        let subtotal = basePrice + addons
        let payment = (booking.payment?.isEmpty == false) ? booking.payment! : dueAtPickup
        let deposit = booking.depositAmount ?? defaultDepositAmount

        let isPaidInFull = payment == paidInFull
        let isDepositPaid = payment == depositPaid

        let amountDue: Double
        if isPaidInFull {
            amountDue = 0
        } else if isDepositPaid {
            amountDue = max(0, subtotal - deposit)
        } else {
            amountDue = subtotal
        }

        return StaffBookingPricing(
            basePrice: basePrice,
            addonsTotal: addons,
            subtotal: subtotal,
            depositPaid: isDepositPaid ? deposit : 0,
            amountDue: amountDue,
            isPaidInFull: isPaidInFull,
            isDepositPaid: isDepositPaid
        )
    }

    /// Mirrors `checkoutChain` in `src/engine/dayStack.ts`.
    static func chain(
        step: StaffCheckoutStep,
        amountDue: Double?,
        method: StaffPaymentMethod?
    ) -> [StaffCheckoutButton] {
        let owed = (amountDue ?? 0) > 0

        if step == .start {
            return [StaffCheckoutButton(id: .start, label: "Check out", emphasis: .primary, method: nil)]
        }

        if step == .method && owed, let dueAmount = amountDue {
            let due = money(dueAmount)
            return [
                StaffCheckoutButton(id: .cash, label: "Cash \(due)", emphasis: .primary, method: .cash),
                StaffCheckoutButton(id: .card, label: "Card \(due)", emphasis: .primary, method: .card),
                StaffCheckoutButton(id: .back, label: "Back", emphasis: .quiet, method: nil),
            ]
        }

        let label: String
        if owed, let method, let dueAmount = amountDue {
            label = "Collected · \(money(dueAmount)) \(method.lowerLabel)"
        } else {
            label = "Collected"
        }
        return [
            StaffCheckoutButton(id: .collect, label: label, emphasis: .primary, method: nil),
            StaffCheckoutButton(id: .back, label: "Back", emphasis: .quiet, method: nil),
        ]
    }

    /// Mirrors `nextCheckoutStep` in `src/engine/dayStack.ts`.
    static func nextStep(
        buttonId: StaffCheckoutButton.ButtonID,
        step: StaffCheckoutStep,
        amountDue: Double?
    ) -> StaffCheckoutTransition {
        let owed = (amountDue ?? 0) > 0
        switch buttonId {
        case .start:
            return .step(owed ? .method : .confirm)
        case .cash, .card:
            return .step(.confirm)
        case .collect:
            return .done
        case .back:
            if step == .confirm && owed {
                return .step(.method)
            }
            return .step(.start)
        }
    }

    /// Mirrors `buildTakingsByMethod` in `src/engine/today.ts`.
    static func buildTakings(
        bookings: [StaffBooking],
        configPricing: StaffPricingConfig? = nil
    ) -> StaffTakingsSummary {
        let paid = bookings.filter { ($0.payment ?? "") == paidInFull && StaffDayStack.isCountable($0) }
        var total: Double = 0
        var entries: [StaffTakingsSummary.Entry] = []
        for booking in paid {
            let amount = booking.paidAmount ?? computePricing(for: booking, configPricing: configPricing).subtotal
            let method = (booking.paymentMethod?.isEmpty == false) ? booking.paymentMethod! : "unrecorded"
            let label = StaffPaymentMethod.displayLabel(for: method == "unrecorded" ? nil : method)
            total += amount
            entries.append(StaffTakingsSummary.Entry(booking: booking, amount: amount, method: method, label: label))
        }
        entries.sort { a, b in
            let aDate = a.booking.completedAt.flatMap(StaffDayStack.parseTimestamp)
            let bDate = b.booking.completedAt.flatMap(StaffDayStack.parseTimestamp)
            switch (aDate, bDate) {
            case (nil, nil): return false
            case (nil, _): return false
            case (_, nil): return true
            case (let lhs?, let rhs?): return lhs > rhs
            }
        }
        return StaffTakingsSummary(total: total, count: paid.count, entries: entries)
    }

    /// Mirrors `selectCollected` + `buildCollectedRows` in `src/engine/dayStack.ts`.
    /// Every completed dog appears here — settled ones show what was taken, unsettled
    /// ones show what is still owed so a collected-but-unpaid dog is never invisible.
    static func collectedRows(
        bookings: [StaffBooking],
        date: String,
        configPricing: StaffPricingConfig? = nil
    ) -> [StaffCollectedRow] {
        let dayBookings = bookings.filter { $0.date == date }
        let takings = buildTakings(bookings: dayBookings, configPricing: configPricing)
        let settledById = Dictionary(takings.entries.map { ($0.booking.id, $0) }, uniquingKeysWith: { first, _ in first })

        let collected = dayBookings
            .filter { StaffDayStack.stage(of: $0) == .collected }
            .sorted { a, b in
                let aDate = a.completedAt.flatMap(StaffDayStack.parseTimestamp)
                let bDate = b.completedAt.flatMap(StaffDayStack.parseTimestamp)
                switch (aDate, bDate) {
                case (nil, nil): return false
                case (nil, _): return false
                case (_, nil): return true
                case (let lhs?, let rhs?): return lhs > rhs
                }
            }

        return collected.map { booking in
            if let settled = settledById[booking.id] {
                return StaffCollectedRow(booking: booking, amount: settled.amount, label: settled.label, settled: true)
            }
            let owed = computePricing(for: booking, configPricing: configPricing).amountDue
            return StaffCollectedRow(booking: booking, amount: owed, label: "owed", settled: false)
        }
    }

    /// Mirrors `collectWithPayment` in `src/components/views/today/useBookingActions.ts`.
    /// Combines payment + `status = Completed` in ONE write, omits payment columns
    /// completely when no money changes hands, and guards on `staff_revision` (#1194).
    static func checkoutPlan(
        for booking: StaffBooking,
        method: StaffPaymentMethod?,
        amountTaken: Double?
    ) -> StaffCheckoutPlan {
        let name = StaffDaySelector.dogName(booking)
        let takingPayment = method != nil && (amountTaken ?? 0) > 0
        var patch = StaffBookingPatch(status: .value(StaffDayStack.completed))
        if takingPayment, let method, let amountTaken {
            patch.payment = .value(paidInFull)
            patch.paymentMethod = .value(method.rawValue)
            patch.paidAmount = .value(amountTaken)
        }
        return StaffCheckoutPlan(
            request: StaffBookingWriteRequest(
                bookingId: booking.id,
                patch: patch,
                guardCondition: StaffBookingWriteGuard(expectedRevision: booking.staffRevision)
            ),
            takingPayment: takingPayment,
            successMessage: "\(name) collected — home today",
            failureMessage: "Collection could not be saved.",
            conflictMessage: conflictMessage
        )
    }

    /// Mirrors the Undo handler in `collectWithPayment` (`useBookingActions.ts`)
    /// plus the `#1194` saved-revision guard.
    static func undoAction(
        before: StaffBooking,
        persisted: StaffBookingRow,
        takingPayment: Bool
    ) -> StaffUndoAction {
        let name = StaffDaySelector.dogName(before)
        var patch = StaffBookingPatch(status: .value(before.status))
        if takingPayment {
            let previousPayment = (before.payment?.isEmpty == false) ? before.payment! : dueAtPickup
            patch.payment = .value(previousPayment)
            patch.paymentMethod = .null
            patch.paidAmount = .null
        }
        return StaffUndoAction(
            bookingId: before.id,
            request: StaffBookingWriteRequest(
                bookingId: before.id,
                patch: patch,
                guardCondition: StaffBookingWriteGuard(expectedRevision: persisted.staff_revision)
            ),
            successMessage: takingPayment
                ? "\(name) is back on the list, payment undone"
                : "\(name) is back on the list",
            failureMessage: "That change could not be undone.",
            notMatchedMessage: conflictMessage
        )
    }
}
