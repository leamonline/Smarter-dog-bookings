import Foundation
import Observation

/// The read-only staff directory: dogs and their owners. Rows come from the website's
/// two directory searches, so a search finds the same records on both.
struct StaffDirectoryDog: Decodable, Equatable, Identifiable, Sendable {
    var id: String
    var name: String? = nil
    var breed: String? = nil
    var size: String? = nil
    var alerts: [String]? = nil
    var groom_notes: String? = nil
    var is_pregnant: Bool? = nil
    var human_id: String? = nil
    /// Only the dog search sends these three.
    var owner_name: String? = nil
    var owner_surname: String? = nil
    var owner_phone: String? = nil

    static let select = "id,name,breed,size,alerts,groom_notes,is_pregnant,human_id"

    var displayName: String { StaffDirectoryText.trimmed(name) ?? "No name recorded" }
    var breedText: String? { StaffDirectoryText.trimmed(breed) }
    var sizeText: String? { StaffDirectoryText.trimmed(size)?.capitalized }
    var notes: String? { StaffDirectoryText.trimmed(groom_notes) }

    /// The same order as Today: "Pregnant" first if ticked, then the dog's alerts.
    var warnings: [String] {
        (is_pregnant == true ? ["Pregnant"] : []) + (alerts ?? []).compactMap { StaffDirectoryText.trimmed($0) }
    }

    var owner: StaffDirectoryCustomer? {
        guard let human_id, owner_name != nil || owner_surname != nil else { return nil }
        return StaffDirectoryCustomer(id: human_id, name: owner_name, surname: owner_surname, phone: owner_phone)
    }
}

struct StaffDirectoryCustomer: Decodable, Equatable, Identifiable, Sendable {
    var id: String
    var name: String? = nil
    var surname: String? = nil
    var phone: String? = nil

    var fullName: String {
        let parts = [name, surname].compactMap { StaffDirectoryText.trimmed($0) }
        return parts.isEmpty ? "No name recorded" : parts.joined(separator: " ")
    }

    var phoneText: String? { StaffDirectoryText.trimmed(phone) }

    /// A `tel:` or `sms:` link, or nil when what is stored is not a phone number.
    func phoneURL(scheme: String) -> URL? {
        guard let text = phoneText else { return nil }
        let digits = text.filter { $0.isASCII && $0.isNumber }
        guard digits.count >= 5 else { return nil }
        return URL(string: "\(scheme):\(text.hasPrefix("+") ? "+" : "")\(digits)")
    }
}

enum StaffDirectoryText {
    static func trimmed(_ value: String?) -> String? {
        let text = value?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        return text.isEmpty ? nil : text
    }
}

struct StaffDirectoryPage<Row: Decodable & Sendable>: Decodable, Sendable {
    var rows: [Row]
    var total: Int
}

/// Reads only. The app uses `SupabaseStaffDirectoryClient`; tests and Debug sample mode
/// use stand-ins.
protocol StaffDirectoryClient: Sendable {
    func searchDogs(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryDog>
    func searchCustomers(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryCustomer>
    func dogs(ownedBy ownerId: String) async throws -> [StaffDirectoryDog]
}

enum StaffDirectorySection: String, CaseIterable, Sendable {
    case dogs = "Dogs"
    case customers = "Customers"
}

/// The list: one search over one section, a page at a time. A failed read is its own
/// state, so it can never be mistaken for "nothing found".
@MainActor
@Observable
final class StaffDirectoryModel {
    enum State: Equatable {
        case loading
        case loaded
        case failed
    }

    var section: StaffDirectorySection = .dogs
    var search = ""
    private(set) var state: State = .loading
    private(set) var dogs: [StaffDirectoryDog] = []
    private(set) var customers: [StaffDirectoryCustomer] = []
    private(set) var total = 0
    private(set) var loadingMore = false
    private(set) var moreFailed = false

    private let client: StaffDirectoryClient?
    private let pageSize: Int
    private var generation = 0
    private var shownQuery: String?

    init(client: StaffDirectoryClient?, pageSize: Int = 50) {
        self.client = client
        self.pageSize = pageSize
    }

    /// Changes whenever what should be listed changes.
    var query: String { "\(section.rawValue)|\(search.trimmingCharacters(in: .whitespacesAndNewlines))" }

    private var count: Int { section == .dogs ? dogs.count : customers.count }
    var hasMore: Bool { state == .loaded && count < total }

    /// Reads the first page. Coming back to a list already showing this search keeps it,
    /// unless `force` (pull to refresh, Try again).
    func load(force: Bool = false) async {
        let wanted = query
        if !force, state == .loaded, shownQuery == wanted { return }
        generation += 1
        let mine = generation
        loadingMore = false
        moreFailed = false
        if shownQuery != wanted {
            dogs = []
            customers = []
            total = 0
            state = .loading
        }
        do {
            try await read(offset: 0, generation: mine, replacing: true)
            guard mine == generation else { return }
            shownQuery = wanted
            state = .loaded
        } catch {
            guard mine == generation else { return }
            shownQuery = nil
            dogs = []
            customers = []
            total = 0
            state = .failed
        }
    }

    func loadMore() async {
        guard hasMore, !loadingMore, shownQuery == query else { return }
        let mine = generation
        loadingMore = true
        moreFailed = false
        do {
            try await read(offset: count, generation: mine, replacing: false)
        } catch {
            if mine == generation { moreFailed = true }
        }
        if mine == generation { loadingMore = false }
    }

    /// One owner's dogs, or nil when they could not be read.
    func dogs(ownedBy ownerId: String) async -> [StaffDirectoryDog]? {
        guard let client else { return nil }
        return try? await client.dogs(ownedBy: ownerId)
    }

    private func read(offset: Int, generation mine: Int, replacing: Bool) async throws {
        guard let client else { throw CancellationError() }
        let term = search.trimmingCharacters(in: .whitespacesAndNewlines)
        switch section {
        case .dogs:
            let page = try await client.searchDogs(term, limit: pageSize, offset: offset)
            guard mine == generation else { return }
            dogs = merged(replacing ? [] : dogs, page.rows)
            // A page with nothing in it ends the list, whatever the count said.
            total = page.rows.isEmpty ? dogs.count : page.total
        case .customers:
            let page = try await client.searchCustomers(term, limit: pageSize, offset: offset)
            guard mine == generation else { return }
            customers = merged(replacing ? [] : customers, page.rows)
            total = page.rows.isEmpty ? customers.count : page.total
        }
    }

    /// Appends without repeating a record that moved between pages.
    private func merged<Row: Identifiable>(_ old: [Row], _ new: [Row]) -> [Row] where Row.ID == String {
        let seen = Set(old.map(\.id))
        return old + new.filter { !seen.contains($0.id) }
    }
}
