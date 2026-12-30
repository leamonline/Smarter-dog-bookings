import Foundation
import Supabase

/// The directory's reads, under the signed-in person's row-level security. Nothing here
/// writes, and nothing is kept on the phone.
final class SupabaseStaffDirectoryClient: StaffDirectoryClient, @unchecked Sendable {
    let supabase: SupabaseClient

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    static let shared: SupabaseStaffDirectoryClient? = SalonClient.shared.map { SupabaseStaffDirectoryClient(supabase: $0) }

    private struct SearchParams: Encodable {
        var p_search: String
        var p_limit: Int
        var p_offset: Int
    }

    func searchDogs(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryDog> {
        try await supabase
            .rpc("search_dogs_directory", params: SearchParams(p_search: term, p_limit: limit, p_offset: offset))
            .execute()
            .value
    }

    func searchCustomers(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryCustomer> {
        try await supabase
            .rpc("search_humans_directory", params: SearchParams(p_search: term, p_limit: limit, p_offset: offset))
            .execute()
            .value
    }

    func dogs(ownedBy ownerId: String) async throws -> [StaffDirectoryDog] {
        try await supabase
            .from("dogs")
            .select(StaffDirectoryDog.select)
            .eq("human_id", value: ownerId)
            .is("archived_at", value: nil)
            .order("name")
            .execute()
            .value
    }
}
