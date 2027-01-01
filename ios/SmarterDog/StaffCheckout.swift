import Foundation

// Staff Phase S3: check-out with payment (one press since Dec 2026: "Cash £42" /
// "Card £42", with "Change amount" for a tip or a different figure), pricing precedence, day takings and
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

/// Where a dog's check-out has got to: the pay buttons, or the amount editor open.
enum StaffCheckoutStep: String, Equatable, Sendable {
    case pay
    case adjust
}

struct StaffCheckoutButton: Identifiable, Equatable, Sendable {
    enum ButtonID: String, Equatable, Sendable {
        case cash
        case card
        case collect
        case adjust
        case reset
    }

    let id: ButtonID
    let label: String
    let emphasis: StaffBookingAction.Emphasis
    let method: StaffPaymentMethod?
    /// True when the amount being edited is not a figure that can be taken.
    var disabled: Bool = false
}

enum StaffCheckoutTransition: Equatable, Sendable {
    case step(StaffCheckoutStep)
    case done
}

struct StaffCollectedRow: Identifiable, Equatable, Sendable {
    let booking: StaffBooking
    let price: Double
    let deposit: Double
    /// Recorded balance on a settled visit, amount owed on an unsettled one.
    /// Nil means the record is incomplete. Never fill it from the current price list.
    let amount: Double?
    let label: String
    let settled: Bool

    var id: String { booking.id }

    var summary: String {
        guard let amount else { return label }
        return "\(StaffCheckout.money(amount)) \(settled ? "· " : "")\(label)"
    }
}

/// A receipt can belong to an appointment on a different date or outside the diary week.
struct StaffCheckoutReceipt: Decodable, Equatable, Sendable {
    enum Kind: String, Decodable, Sendable { case deposit, balance, terminal }
    enum Evidence: String, Decodable, Sendable { case recorded, verified, review }
    let bookingId: String
    let day: String?
    let kind: Kind
    let amount: Double?
    let method: String?
    let evidence: Evidence
    var checkoutId: String? = nil
}

struct StaffTakingsSummary: Equatable, Sendable {
    let total: Double
    let byMethod: [String: Double]
    let reviewCount: Int

    var breakdown: String {
        var parts = ["cash", "card", "bank_transfer", "unrecorded"].compactMap { method -> String? in
            guard let amount = byMethod[method] else { return nil }
            return "\(StaffPaymentMethod.displayLabel(for: method)) \(StaffCheckout.money(amount))"
        }
        if reviewCount > 0 { parts.append("\(reviewCount) for review (excluded)") }
        return parts.joined(separator: " · ")
    }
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
    static let conflictMessage = "This booking changed on another device. Check the latest details before trying again."

    /// Fallback guide prices in integer pence, matching `PRICING` in `src/constants/salon.ts`.
    static let fallbackPricingPence: [String: [String: Int]] = [
        "full-groom": ["small": 4200, "medium": 4600, "large": 6000],
        "bath-and-brush": ["small": 3800, "medium": 4200, "large": 5500],
        "bath-and-deshed": ["small": 3800, "medium": 4200, "large": 5500],
        "puppy-groom": ["small": 3800, "medium": 3800, "large": 3800],
    ]

    static let serviceOrder = ["full-groom", "bath-and-brush", "bath-and-deshed", "puppy-groom"]

    /// Anal Glands is charged for appointments from this date and free before it
    /// (`ANAL_GLANDS_CHARGED_FROM` in `src/constants/salon.ts`).
    static let analGlandsChargedFrom = "2026-12-25"

    static let addonPrices: [String: Double] = [
        "Flea Bath": 10,
        "Anal Glands": 10,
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
    static func addonsTotal(_ addons: [String], on date: String) -> Double {
        addons.reduce(0) { total, addon in
            if addon == "Anal Glands" && date < analGlandsChargedFrom { return total }
            return total + (addonPrices[addon] ?? 0)
        }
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

        let addons = addonsTotal(booking.addons, on: booking.date)
        let subtotal = basePrice + addons
        let payment = (booking.payment?.isEmpty == false) ? booking.payment! : dueAtPickup
        let isPaidInFull = payment == paidInFull
        let isDepositPaid = payment == depositPaid

        let deposit = isDepositPaid || isPaidInFull ? max(0, booking.depositAmount ?? 0) : 0
        // No tender is available when the deposit needs checking. The UI shows the
        // review instruction in place of a figure in this case.
        let remainingPence = (subtotal * 100).rounded() - (deposit * 100).rounded()
        let amountDue = isPaidInFull || booking.needsDepositReview ? 0 : max(0, remainingPence) / 100

        return StaffBookingPricing(
            basePrice: basePrice,
            addonsTotal: addons,
            subtotal: subtotal,
            depositPaid: deposit,
            amountDue: amountDue,
            isPaidInFull: isPaidInFull,
            isDepositPaid: isDepositPaid
        )
    }

    /// The quick nudges the amount editor offers, in pounds (`CHECKOUT_AMOUNT_STEPS`).
    static let amountSteps: [Double] = [-1, 1, 5]

    /// A figure larger than this is almost certainly a typing slip (`CHECKOUT_MAX_AMOUNT`).
    static let maxAmount: Double = 999

    /// Rounds to whole pence (`toPence` in `src/engine/dayStack.ts`).
    static func toPence(_ amount: Double) -> Double {
        (amount * 100).rounded() / 100
    }

    /// Mirrors `isTakeableAmount` in `src/engine/dayStack.ts`.
    static func isTakeable(_ amount: Double?) -> Bool {
        guard let amount, amount.isFinite else { return false }
        return amount > 0 && amount <= maxAmount
    }

    /// Mirrors `checkoutAmount`: the edited figure when set, else the balance owed;
    /// nil when nothing is owed or the edited figure cannot be taken.
    static func takeAmount(amountDue: Double?, amount: Double?) -> Double? {
        guard let amountDue, amountDue > 0 else { return nil }
        guard let amount else { return toPence(amountDue) }
        return isTakeable(amount) ? toPence(amount) : nil
    }

    /// Mirrors `adjustCheckoutAmount`: one nudge, never below zero, whole pence.
    static func adjust(_ current: Double, by delta: Double) -> Double {
        max(0, toPence(current + delta))
    }

    /// Mirrors `parseCheckoutAmount`: "47", "47.5", "£47.50", ".5"; nil otherwise.
    static func parseAmount(_ text: String) -> Double? {
        let cleaned = text
            .replacingOccurrences(of: "£", with: "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = cleaned.split(separator: ".", omittingEmptySubsequences: false)
        guard parts.count == 1 || parts.count == 2 else { return nil }
        let whole = parts[0]
        let digits = CharacterSet(charactersIn: "0123456789")
        func allDigits(_ part: Substring) -> Bool {
            part.unicodeScalars.allSatisfy { digits.contains($0) }
        }
        guard allDigits(whole) else { return nil }
        if parts.count == 1 {
            guard !whole.isEmpty else { return nil }
        } else {
            let fraction = parts[1]
            guard (1...2).contains(fraction.count), allDigits(fraction) else { return nil }
        }
        guard let value = Double(cleaned.hasPrefix(".") ? "0" + cleaned : cleaned), value.isFinite else { return nil }
        return toPence(value)
    }

    /// Mirrors `checkoutAmountNote`: "£5 more than the usual £42", or nil when they match.
    static func amountNote(amountDue: Double?, amount: Double?) -> String? {
        guard let amountDue, amountDue > 0, isTakeable(amount), let amount else { return nil }
        let diff = toPence(amount - amountDue)
        if diff == 0 { return nil }
        let usual = money(toPence(amountDue))
        return diff > 0
            ? "\(money(diff)) more than the usual \(usual)"
            : "\(money(-diff)) less than the usual \(usual)"
    }

    /// The price line on a ready dog's sheet: what the visit usually costs, and
    /// any deposit already taken, so the figure on the pay buttons explains itself.
    /// iPhone only (the website card shows the same facts in its Price row).
    static func priceSummary(usualPrice: Double, depositPaid: Double) -> String? {
        guard usualPrice > 0 else { return nil }
        var parts = ["Usual price \(money(usualPrice))"]
        if depositPaid > 0 {
            parts.append("\(money(depositPaid)) deposit paid")
        }
        return parts.joined(separator: " · ")
    }

    /// Mirrors `checkoutChain` in `src/engine/dayStack.ts`: one press pays and hands
    /// the dog back; "Change amount" is the quiet second path.
    static func chain(
        step: StaffCheckoutStep,
        amountDue: Double?,
        amount: Double? = nil
    ) -> [StaffCheckoutButton] {
        guard let amountDue, amountDue > 0 else {
            return [StaffCheckoutButton(id: .collect, label: "Collected", emphasis: .primary, method: nil)]
        }
        let take = takeAmount(amountDue: amountDue, amount: step == .adjust ? amount : nil)
        let figure = take.map { " \(money($0))" } ?? ""
        let disabled = take == nil
        var buttons = [
            StaffCheckoutButton(id: .cash, label: "Cash\(figure)", emphasis: .primary, method: .cash, disabled: disabled),
            StaffCheckoutButton(id: .card, label: "Card\(figure)", emphasis: .primary, method: .card, disabled: disabled),
        ]
        if step == .adjust {
            buttons.append(StaffCheckoutButton(id: .reset, label: "Back to \(money(toPence(amountDue)))", emphasis: .quiet, method: nil))
        } else {
            buttons.append(StaffCheckoutButton(id: .adjust, label: "Change amount", emphasis: .quiet, method: nil))
        }
        return buttons
    }

    /// Mirrors `nextCheckoutStep` in `src/engine/dayStack.ts`.
    static func nextStep(buttonId: StaffCheckoutButton.ButtonID) -> StaffCheckoutTransition {
        switch buttonId {
        case .cash, .card, .collect: .done
        case .adjust: .step(.adjust)
        case .reset: .step(.pay)
        }
    }

    /// A staff entry and a provider-confirmed receipt each count once, on the
    /// server's London date. Unknowns stay visible for review outside the sum.
    static func buildTakings(receipts: [StaffCheckoutReceipt], date: String) -> StaffTakingsSummary {
        var totals: [String: Double] = [:]
        var reviewCount = 0
        var verifiedCards = Set<String>()
        for receipt in receipts {
            guard receipt.day == nil || receipt.day == date else { continue }
            if receipt.kind == .terminal {
                guard let id = receipt.checkoutId, !id.isEmpty, receipt.evidence == .verified,
                      receipt.method == "card", receipt.day != nil, (receipt.amount ?? 0) > 0 else {
                    reviewCount += 1
                    continue
                }
                guard verifiedCards.insert(id).inserted else { continue }
            }
            guard receipt.day != nil, receipt.evidence != .review,
                  let amount = receipt.amount, amount.isFinite, amount >= 0 else {
                reviewCount += 1
                continue
            }
            let method = receipt.method ?? "unrecorded"
            let bucket = ["cash", "card", "bank_transfer"].contains(method) ? method : "unrecorded"
            totals[bucket, default: 0] += (amount * 100).rounded()
        }
        return StaffTakingsSummary(
            total: totals.values.reduce(0, +) / 100,
            byMethod: totals.mapValues { $0 / 100 },
            reviewCount: reviewCount
        )
    }

    static func recordedDetails(method: String?, timestamp: String?) -> String {
        let day = timestamp.flatMap(StaffDayStack.parseTimestamp).map(StaffDayStack.londonDate)
        let tender = method == nil ? "Method not recorded" : StaffPaymentMethod.displayLabel(for: method)
        return "\(tender) · \(day ?? "Date not recorded")"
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
            let pricing = computePricing(for: booking, configPricing: configPricing)
            let covered = pricing.isDepositPaid && pricing.depositPaid > 0 && pricing.amountDue == 0
            let amount: Double?
            let label: String
            if booking.needsDepositReview {
                amount = nil
                label = "Check deposit"
            } else if pricing.isPaidInFull {
                amount = booking.paidAmount
                label = amount == nil ? "Amount not recorded" : StaffPaymentMethod.displayLabel(for: booking.paymentMethod)
            } else if covered {
                amount = 0
                label = "Covered by deposit"
            } else {
                amount = pricing.amountDue
                label = "owed"
            }
            return StaffCollectedRow(
                booking: booking, price: pricing.subtotal, deposit: pricing.depositPaid,
                amount: amount, label: label, settled: pricing.isPaidInFull || covered
            )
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
