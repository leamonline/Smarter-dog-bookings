import Foundation

// The booking wizard's state and rules, with no screens. Pure Foundation, so Linux CI
// tests it. The five steps match the website: dog, service, date, time, summary
// ("Select dogs", "Choose services", "Pick a date", "Choose a time", "Confirm booking").
// It holds 1 to 4 dogs, as the website does, each with its own service. The time step offers
// arrangements (`SlotAllocation`): which slot each dog takes. The one-dog methods the current
// screens call still work, and act on the first dog.
//
// Nothing here talks to the network and nothing here sends a booking. The screens will
// read this state and call these methods; the database still decides what is allowed.

// MARK: - Dogs

/// What the customer is told when a dog cannot be picked. Words from the website's dog step.
enum BookingDogBlocker: Equatable, Sendable {
    case pregnant
    case sizeUnconfirmed

    var note: String {
        switch self {
        case .pregnant: "Pregnant — message us below"
        case .sizeUnconfirmed: "Size not confirmed — message us first"
        }
    }
}

/// One dog on the first step. A dog the salon has not sized, or a pregnant dog, is shown but cannot
/// be chosen. The database enforces both (`dog_size_unconfirmed`, and the pregnancy gate), so
/// this is only the preflight that saves the customer a refusal.
struct BookingDog: Identifiable, Equatable, Sendable {
    let id: String
    let name: String
    let breed: String
    /// The salon-confirmed size, or nil until staff confirm it. What the customer said when
    /// they added the dog is only a hint, and is not used here.
    let confirmedSize: DogSize?
    let isPregnant: Bool
    var photoPath: String? = nil

    /// Pregnancy wins: a pregnant dog needs a chat first even once it has a size.
    var blocker: BookingDogBlocker? {
        if isPregnant { return .pregnant }
        if confirmedSize == nil { return .sizeUnconfirmed }
        return nil
    }

    var isBookable: Bool { blocker == nil }
}

/// Words for a screen reader, where the tile alone leaves something out.
enum BookingSpeech {
    static func service(_ name: String, price: String, from: Bool, dogName: String?) -> String {
        let named = dogName.map { "\(name) for \($0)" } ?? name
        return from ? "\(named), from \(price)" : "\(named), \(price)"
    }

    static func unavailableDog(blocker: BookingDogBlocker?, atLimit: Bool) -> String? {
        switch blocker {
        case .pregnant: "Needs a quick chat first"
        case .sizeUnconfirmed: "The salon needs to confirm their size"
        case nil: atLimit ? "You have chosen as many dogs as one visit allows" : nil
        }
    }
}

/// A row of `dogs` with the pregnancy flag, as Row Level Security returns it for this customer.
struct BookingDogRow: Decodable, Equatable, Sendable {
    var id: String
    var name: String?
    var breed: String?
    var size: String?
    var is_pregnant: Bool?
    var photo_path: String? = nil
}

enum BookingDogs {
    /// Every dog, sorted by name, with those that cannot be booked marked rather than hidden.
    static func make(from rows: [BookingDogRow]) -> [BookingDog] {
        rows
            .map { row in
                BookingDog(
                    id: row.id,
                    name: nonEmpty(row.name) ?? "Your dog",
                    breed: nonEmpty(row.breed) ?? "",
                    confirmedSize: row.size.flatMap { DogSize(rawValue: $0.lowercased()) },
                    isPregnant: row.is_pregnant ?? false,
                    photoPath: {
                        let path = row.photo_path?.trimmingCharacters(in: .whitespacesAndNewlines)
                        return (path?.isEmpty == false) ? path : nil
                    }()
                )
            }
            .sorted { $0.name.localizedCaseInsensitiveCompare($1.name) == .orderedAscending }
    }

    private static func nonEmpty(_ text: String?) -> String? {
        guard let trimmed = text?.trimmingCharacters(in: .whitespacesAndNewlines), !trimmed.isEmpty else {
            return nil
        }
        return trimmed
    }
}

// MARK: - Steps

enum BookingStep: Int, CaseIterable, Comparable, Sendable {
    case dog, service, date, time, summary

    static func < (lhs: BookingStep, rhs: BookingStep) -> Bool { lhs.rawValue < rhs.rawValue }

    /// The website's heading for each step.
    var title: String {
        switch self {
        case .dog: "Select dogs"
        case .service: "Choose services"
        case .date: "Pick a date"
        case .time: "Choose a time"
        case .summary: "Confirm booking"
        }
    }
}

enum BookingWizardError: Error, Equatable {
    case dogNotBookable
    case serviceNotOffered
    case unknownAddOn(String)
    case dateOutsideTheWindow
    case timeNotOffered
    case tooManyDogs
    case notFinished
}

/// One dog on the summary: its service, its own slot and its starting price.
struct BookingSummaryDog: Equatable, Sendable {
    var dogId: String
    var name: String
    var breed: String
    /// For example "Medium".
    var sizeLabel: String
    var service: String
    var addOns: [String]
    /// The slot this dog was given, for example "09:30".
    var slot: String
    /// For example "From £46+".
    var priceLine: String?
}

/// What the summary step shows, in the customer's words, laid out as the website's confirm
/// step does: when, then the dog with its service and starting price, then the total.
/// Prices are the website's guide prices (`BookingServices.swift`), quoted as "From £46+"
/// because the final cost depends on coat condition. Nothing here says what is paid when:
/// whether a deposit is due is not known to the app yet.
struct BookingSummary: Equatable, Sendable {
    var dogName: String
    var service: String
    var addOns: [String]
    /// For example "Tuesday 1 December".
    var dateText: String
    /// For example "09:30".
    var timeText: String
    /// For example "Tuesday 1 December 2026", as the website's confirm step writes it.
    var longDateText: String = ""
    /// For example "9:30am".
    var timeLabel: String = ""
    var breed: String = ""
    /// For example "Medium".
    var sizeLabel: String = ""
    /// For example "From £46+".
    var priceLine: String?
    /// For example "From £46": the guide price, with no "+". With several dogs it is the sum of
    /// their guide prices, and it is left out if any dog's price is unknown.
    var totalText: String?
    /// Every dog, in the order they were picked. The single-dog fields above describe the first.
    var dogs: [BookingSummaryDog] = []

    /// "Tuesday 1 December 2026 at 9:30am".
    var whenText: String { longDateText.isEmpty ? "\(dateText) at \(timeLabel)" : "\(longDateText) at \(timeLabel)" }
}

// MARK: - State

/// Where the customer is, and what they have chosen. A choice made earlier is dropped when a
/// later change makes it wrong: adding, removing or swapping a dog clears the time (the
/// arrangement was worked out for the old group); a different date clears the time. A dog's
/// service is kept unless that dog's size cannot have it.
///
/// A chosen time is only as fresh as the list it was picked from. Re-read availability before
/// anything is sent.
struct BookingWizardState: Equatable, Sendable {
    /// The server takes 1 to 4 dogs (`create_customer_booking_group`).
    static let maxDogs = 4

    private(set) var step: BookingStep = .dog
    /// The chosen dogs, in the order they were picked. Rows are sent in this order.
    private(set) var dogs: [BookingDog] = []
    /// Each dog's service, by dog id.
    private(set) var services: [String: BookingService] = [:]
    /// Each dog's add-ons, by dog id, in the salon's order.
    private(set) var addOnsByDog: [String: [String]] = [:]
    private(set) var date: String?
    /// Which slot each dog takes. Its `dropOffTime` is the time the customer chose.
    private(set) var allocation: SlotAllocation?
    /// Add-ons ticked before any dog was chosen. The first dog picked takes them.
    private var looseAddOns: [String] = []

    init() {}

    // MARK: the first dog, for the one-dog screens

    var dog: BookingDog? { dogs.first }
    var service: BookingService? { dog.flatMap { services[$0.id] } }
    var addOns: [String] { dog.map { addOnsByDog[$0.id] ?? [] } ?? looseAddOns }
    /// The drop-off time: the earliest slot of the arrangement.
    var time: String? { allocation?.dropOffTime }

    /// The group for the capacity engine, in pick order. Empty until every dog has a size,
    /// which a chosen dog always has.
    var groupDogs: [GroupDog] {
        dogs.compactMap { dog in dog.confirmedSize.map { GroupDog(id: dog.id, size: $0) } }
    }

    // MARK: dogs

    /// Makes this dog the only one, as the one-dog screen does. The first dog's service and
    /// add-ons move to it if its size can have the service.
    mutating func choose(dog newDog: BookingDog) throws {
        guard newDog.isBookable else { throw BookingWizardError.dogNotBookable }
        if dogs.map(\.id) == [newDog.id] { return }
        let carriedService = service
        let carriedAddOns = addOns
        dogs = [newDog]
        services = [:]
        addOnsByDog = [:]
        looseAddOns = []
        allocation = nil
        if let carriedService, let size = newDog.confirmedSize, carriedService.isOffered(forSize: size.rawValue) {
            services[newDog.id] = carriedService
            addOnsByDog[newDog.id] = carriedAddOns
        } else if carriedService == nil, !carriedAddOns.isEmpty {
            addOnsByDog[newDog.id] = carriedAddOns
        }
    }

    /// Adds a dog to the group, or takes it out if it is already in. A fifth dog is refused.
    mutating func toggle(dog: BookingDog) throws {
        if dogs.contains(where: { $0.id == dog.id }) {
            remove(dogId: dog.id)
            return
        }
        guard dog.isBookable else { throw BookingWizardError.dogNotBookable }
        guard dogs.count < Self.maxDogs else { throw BookingWizardError.tooManyDogs }
        if dogs.isEmpty, !looseAddOns.isEmpty {
            addOnsByDog[dog.id] = looseAddOns
            looseAddOns = []
        }
        dogs.append(dog)
        allocation = nil
    }

    /// Takes a dog out of the group, with its service and add-ons.
    mutating func remove(dogId: String) {
        guard dogs.contains(where: { $0.id == dogId }) else { return }
        dogs.removeAll { $0.id == dogId }
        services[dogId] = nil
        addOnsByDog[dogId] = nil
        allocation = nil
    }

    // MARK: services

    /// The first dog's service.
    mutating func choose(service newService: BookingService) throws {
        guard let dog else { throw BookingWizardError.serviceNotOffered }
        try choose(service: newService, for: dog.id)
    }

    mutating func choose(service newService: BookingService, for dogId: String) throws {
        guard let size = dogs.first(where: { $0.id == dogId })?.confirmedSize,
              newService.isOffered(forSize: size.rawValue) else {
            throw BookingWizardError.serviceNotOffered
        }
        services[dogId] = newService
    }

    /// The first dog's add-ons, or the loose list before any dog is chosen.
    mutating func setAddOn(_ name: String, on: Bool) throws {
        guard BookingService.addOns.contains(name) else { throw BookingWizardError.unknownAddOn(name) }
        if let dog {
            try setAddOn(name, on: on, for: dog.id)
        } else {
            looseAddOns = Self.toggled(looseAddOns, name, on: on)
        }
    }

    mutating func setAddOn(_ name: String, on: Bool, for dogId: String) throws {
        guard BookingService.addOns.contains(name) else { throw BookingWizardError.unknownAddOn(name) }
        guard dogs.contains(where: { $0.id == dogId }) else { return }
        addOnsByDog[dogId] = Self.toggled(addOnsByDog[dogId] ?? [], name, on: on)
    }

    /// Kept in the salon's order, not the order they were ticked.
    private static func toggled(_ current: [String], _ name: String, on: Bool) -> [String] {
        var chosen = Set(current)
        if on { chosen.insert(name) } else { chosen.remove(name) }
        return BookingService.addOns.filter { chosen.contains($0) }
    }

    // MARK: date and time

    /// `window` is `BookingWindow.dates(now:horizonDays:)`.
    mutating func choose(date newDate: String, window: [String]) throws {
        guard window.contains(newDate) else { throw BookingWizardError.dateOutsideTheWindow }
        if date == newDate { return }
        date = newDate
        allocation = nil
    }

    /// Forgets the time, for when a fresh read shows it has gone.
    mutating func clearTime() {
        allocation = nil
    }

    /// Forgets the date and time, for when a change of dog makes the date unavailable.
    mutating func clearDate() {
        date = nil
        allocation = nil
    }

    /// The one-dog time step. `offered` is `CapacityEngine.offeredSlots(...)` for this dog on
    /// this date. With several dogs the time step must offer arrangements instead.
    mutating func choose(time newTime: String, offered: [String]) throws {
        guard dogs.count == 1, let dog, offered.contains(newTime) else { throw BookingWizardError.timeNotOffered }
        allocation = SlotAllocation(dropOffTime: newTime, assignments: [SlotAssignment(dogId: dog.id, slot: newTime)])
    }

    /// `offered` is `TimePlanner.arrangements(...)` for this group on this date. The choice must
    /// be one of them, and must place exactly the chosen dogs.
    mutating func choose(allocation newAllocation: SlotAllocation, offered: [SlotAllocation]) throws {
        guard offered.contains(newAllocation),
              Set(newAllocation.assignments.map(\.dogId)) == Set(dogs.map(\.id)),
              newAllocation.assignments.count == dogs.count else {
            throw BookingWizardError.timeNotOffered
        }
        allocation = newAllocation
    }

    // MARK: moving between steps

    /// Whether this step has what it needs to go on.
    func isComplete(_ step: BookingStep) -> Bool {
        switch step {
        case .dog: !dogs.isEmpty
        case .service: !dogs.isEmpty && dogs.allSatisfy { services[$0.id] != nil }
        case .date: date != nil
        case .time: allocation != nil
        case .summary: false
        }
    }

    var canContinue: Bool { isComplete(step) }

    /// The first step that is not finished: the furthest the customer can go.
    var furthestStep: BookingStep {
        BookingStep.allCases.first { !isComplete($0) } ?? .summary
    }

    @discardableResult
    mutating func next() -> Bool {
        guard canContinue, let following = BookingStep(rawValue: step.rawValue + 1) else { return false }
        step = following
        return true
    }

    @discardableResult
    mutating func back() -> Bool {
        guard let previous = BookingStep(rawValue: step.rawValue - 1) else { return false }
        step = previous
        return true
    }

    /// Tapping a finished step in the progress dots. Never past the first unfinished one.
    @discardableResult
    mutating func go(to target: BookingStep) -> Bool {
        guard target <= furthestStep else { return false }
        step = target
        return true
    }

    // MARK: finishing

    var isFinished: Bool {
        BookingStep.allCases.dropLast().allSatisfy { isComplete($0) }
    }

    /// Each dog's slot, in pick order. Nil if the arrangement does not place every dog.
    private var slotsInPickOrder: [String]? {
        guard let allocation else { return nil }
        let slots = dogs.compactMap { dog in allocation.assignments.first { $0.dogId == dog.id }?.slot }
        return slots.count == dogs.count ? slots : nil
    }

    var summary: BookingSummary? {
        guard isFinished, let first = dogs.first, let firstService = services[first.id],
              let date, let time, let slots = slotsInPickOrder else { return nil }
        let lines = zip(dogs, slots).compactMap { dog, slot -> BookingSummaryDog? in
            guard let service = services[dog.id] else { return nil }
            return BookingSummaryDog(
                dogId: dog.id,
                name: dog.name,
                breed: dog.breed,
                sizeLabel: dog.confirmedSize.map { $0.rawValue.capitalized } ?? "",
                service: service.rawValue,
                addOns: addOnsByDog[dog.id] ?? [],
                slot: slot,
                priceLine: dog.confirmedSize.flatMap { service.priceLine(for: $0) }
            )
        }
        let prices = dogs.map { dog in dog.confirmedSize.flatMap { services[dog.id]?.pricePence(for: $0) } }
        let total: Int? = prices.contains(where: { $0 == nil }) ? nil : prices.compactMap { $0 }.reduce(0, +)
        let size = first.confirmedSize
        return BookingSummary(
            dogName: Self.names(dogs.map(\.name)),
            service: firstService.rawValue,
            addOns: addOnsByDog[first.id] ?? [],
            dateText: HomeSelector.dateText(date),
            timeText: HomeSelector.timeText(time),
            longDateText: HomeSelector.dateText(date, withYear: true),
            timeLabel: TimePlanner.label(time),
            breed: first.breed,
            sizeLabel: size.map { $0.rawValue.capitalized } ?? "",
            priceLine: size.flatMap { firstService.priceLine(for: $0) },
            totalText: total.map { "From " + BookingService.formatPounds($0) },
            dogs: lines
        )
    }

    /// "Luna", "Luna and Rex", "Luna, Rex and Moose".
    static func names(_ names: [String]) -> String {
        switch names.count {
        case 0: ""
        case 1: names[0]
        default: names.dropLast().joined(separator: ", ") + " and " + names[names.count - 1]
        }
    }

    /// The arguments for `create_customer_booking_group`, built from what was chosen: one row
    /// per dog, in the order the dogs were picked, each with the slot it was given.
    /// Building it sends nothing.
    func request(gridSlots: [String] = BookingSlots.canonical) throws -> BookingRequest {
        guard isFinished, let date, let slots = slotsInPickOrder else { throw BookingWizardError.notFinished }
        let choices = try zip(dogs, slots).map { dog, slot -> BookingChoice in
            guard let size = dog.confirmedSize, let service = services[dog.id] else {
                throw BookingWizardError.notFinished
            }
            return BookingChoice(dogId: dog.id, confirmedSize: size.rawValue, service: service, addOns: addOnsByDog[dog.id] ?? [], slot: slot)
        }
        return try BookingRequest.make(date: date, choices: choices, gridSlots: gridSlots)
    }
}
