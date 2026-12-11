import Foundation
import Supabase

struct AppThreadMessage: Identifiable, Equatable, Sendable {
    var id: String
    /// `customer` or `staff`.
    var sender: String
    var body: String
    var createdAt: Date

    var isCustomer: Bool { sender == "customer" }
    var timeText: String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = TimeZone(identifier: "Europe/London")
        formatter.dateFormat = "H:mm"
        return formatter.string(from: createdAt)
    }
}

protocol SalonMessengerClient: Sendable {
    func loadThread() async throws -> [AppThreadMessage]
    func send(_ body: String) async throws
    /// Yields when a message row changes. The view reloads.
    func changes() -> AsyncStream<Void>
}

/// The customer's own in-app thread. Reads `app_messages`. Sends with `send_app_message`.
final class SupabaseMessengerClient: SalonMessengerClient, @unchecked Sendable {
    static let shared: SupabaseMessengerClient? = SalonClient.shared.map(SupabaseMessengerClient.init)

    private let supabase: SupabaseClient

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    func loadThread() async throws -> [AppThreadMessage] {
        let conversations: [ConversationRow] = try await supabase
            .from("app_conversations")
            .select("id")
            .limit(1)
            .execute()
            .value
        guard let id = conversations.first?.id else { return [] }
        let rows: [MessageRow] = try await supabase
            .from("app_messages")
            .select("id,sender,body,created_at")
            .eq("conversation_id", value: id)
            .order("created_at")
            .limit(200)
            .execute()
            .value
        _ = try? await supabase
            .rpc("mark_app_messages_read", params: MarkParams(p_conversation_id: id))
            .execute()
        return rows.compactMap { row in
            guard let date = Self.parse(row.created_at) else { return nil }
            return AppThreadMessage(id: row.id, sender: row.sender, body: row.body, createdAt: date)
        }
    }

    private static func parse(_ raw: String) -> Date? {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let date = formatter.date(from: raw) { return date }
        formatter.formatOptions = [.withInternetDateTime]
        return formatter.date(from: raw)
    }

    func send(_ body: String) async throws {
        let trimmed = body.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        try await supabase
            .rpc("send_app_message", params: SendParams(p_body: String(trimmed.prefix(2000))))
            .execute()
    }

    func changes() -> AsyncStream<Void> {
        let supabase = supabase
        return AsyncStream { continuation in
            let task = Task {
                let channel = supabase.channel("customer-app-messages")
                let stream = channel.postgresChange(AnyAction.self, schema: "public", table: "app_messages")
                try? await channel.subscribeWithError()
                for await _ in stream {
                    continuation.yield(())
                }
                continuation.finish()
            }
            continuation.onTermination = { _ in task.cancel() }
        }
    }

    private struct ConversationRow: Decodable { var id: String }
    private struct MessageRow: Decodable {
        var id: String
        var sender: String
        var body: String
        var created_at: String
    }
    private struct SendParams: Encodable { var p_body: String }
    private struct MarkParams: Encodable { var p_conversation_id: String }
}

