import Foundation
import Supabase

/// The connected staff inbox: the same tables, functions and senders as the website's, under
/// the signed-in staff member's own access (`is_staff()`).
final class SupabaseStaffMessagesClient: StaffMessagesClient, Sendable {
    static let shared: SupabaseStaffMessagesClient? = SalonClient.shared.map(SupabaseStaffMessagesClient.init)

    let isPractice = false
    private let supabase: SupabaseClient

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    // MARK: Reading

    func loadInbox() async throws -> StaffInboxRead {
        async let textRows: [TextRow] = supabase
            .from("whatsapp_conversations")
            .select(
                "id,phone_e164,channel,human_id,last_inbound_at,last_message_at,last_message_text,"
                    + "last_message_direction,last_customer_text,unread_count,closed_at,"
                    + "whatsapp_opted_out_at,humans(name,surname,whatsapp_opted_out)"
            )
            .order("last_message_at", ascending: false, nullsFirst: false)
            .order("last_inbound_at", ascending: false, nullsFirst: false)
            .limit(200)
            .execute()
            .value
        async let appRows: [AppRow] = supabase
            .from("app_conversations")
            .select(
                "id,human_id,last_message_at,last_message_text,last_message_sender,"
                    + "staff_unread_count,humans(name,surname)"
            )
            .order("last_message_at", ascending: false, nullsFirst: false)
            .limit(200)
            .execute()
            .value
        let texts = try await textRows
        let apps = try await appRows
        let people = Set(texts.compactMap(\.human_id) + apps.map(\.human_id))
        return StaffInboxRead(
            texts: texts.map(\.conversation),
            apps: apps.map(\.conversation),
            // Names beside the customer's. The inbox still opens without them.
            dogs: (try? await loadDogs(people.sorted())) ?? [:]
        )
    }

    private func loadDogs(_ people: [String]) async throws -> [String: [String]] {
        var names: [String: [String]] = [:]
        // In parts, so the web address never grows too long.
        for start in stride(from: 0, to: people.count, by: 100) {
            let part = Array(people[start..<min(start + 100, people.count)])
            let rows: [DogRow] = try await supabase
                .from("dogs")
                .select("human_id,name,archived_at")
                .in("human_id", values: part)
                .order("name")
                .execute()
                .value
            for row in rows where row.archived_at == nil {
                guard let human = row.human_id, let name = row.name else { continue }
                names[human, default: []].append(StaffCollectionNotice.titleCase(name))
            }
        }
        return names
    }

    func loadThread(_ request: StaffThreadRequest) async throws -> [StaffMessage] {
        let human: String?
        let conversation: String?
        switch request {
        case .customer(let id): (human, conversation) = (id, nil)
        case .conversation(let id): (human, conversation) = (nil, id)
        }
        let rows: [MessageRow] = try await supabase
            .rpc("list_staff_unified_thread", params: ThreadParams(
                p_human_id: human,
                p_whatsapp_conversation_id: conversation
            ))
            .execute()
            .value
        return rows.compactMap(\.message)
    }

    func markRead(textConversationID: String?, appConversationID: String?) async throws {
        if let id = textConversationID {
            try await supabase
                .rpc("mark_whatsapp_conversation_read", params: StaffMarkReadParams(p_conversation_id: id))
                .execute()
        }
        if let id = appConversationID {
            try await supabase
                .rpc("mark_app_messages_read", params: StaffMarkReadParams(p_conversation_id: id))
                .execute()
        }
    }

    // MARK: Replying

    func send(_ text: String, by route: StaffReplyRoute) async -> StaffReplyOutcome {
        switch route {
        case .app(let human): await sendInApp(text, to: human)
        case .whatsapp(let conversation): await sendWhatsApp(text, conversation: conversation)
        case .sms(let conversation, let phone, let human):
            await sendSMS(text, conversation: conversation, phone: phone, human: human)
        case .checking, .blocked: .notSent("Nothing was sent.")
        }
    }

    private func sendInApp(_ text: String, to human: String) async -> StaffReplyOutcome {
        do {
            try await supabase
                .rpc("send_app_message", params: AppMessageParams(p_body: text, p_human_id: human))
                .execute()
            return .sent(recorded: true)
        } catch let error as PostgrestError where error.code != nil {
            // The database answered with a refusal, so nothing was stored.
            return .notSent(StaffInbox.appRefusal(error.message))
        } catch {
            return Self.failure(error)
        }
    }

    private func sendWhatsApp(_ text: String, conversation: String) async -> StaffReplyOutcome {
        do {
            let answer: Data = try await supabase.functions.invoke(
                "whatsapp-send",
                options: FunctionInvokeOptions(body: WhatsAppReplyBody(
                    mode: "manual", conversation_id: conversation, text: text)),
                decode: { data, _ in data }
            )
            return StaffInbox.outcome(status: 200, body: answer)
        } catch {
            return Self.failure(error)
        }
    }

    private func sendSMS(
        _ text: String, conversation: String, phone: String, human: String?
    ) async -> StaffReplyOutcome {
        do {
            let answer: Data = try await supabase.functions.invoke(
                "sms-send",
                options: FunctionInvokeOptions(body: SMSReplyBody(
                    mode: "manual", to: phone, text: text, human_id: human, conversation_id: conversation)),
                decode: { data, _ in data }
            )
            return StaffInbox.outcome(status: 200, body: answer)
        } catch {
            return Self.failure(error)
        }
    }

    private static func failure(_ error: any Error) -> StaffReplyOutcome {
        if case FunctionsError.httpError(let status, let data) = error {
            return StaffInbox.outcome(status: status, body: data)
        }
        if let error = error as? URLError, BookingWire.neverLeftThePhone(error.code) {
            return .notSent("You're offline, so nothing was sent.")
        }
        return .unknown
    }

    // MARK: Changes

    func changes() -> AsyncStream<Void> {
        let supabase = supabase
        // One waiting refresh is enough, however many changes arrive.
        return AsyncStream(bufferingPolicy: .bufferingNewest(1)) { continuation in
            let task = Task {
                await withTaskGroup(of: Void.self) { group in
                    group.addTask {
                        await Self.watch(supabase, continuation) {
                            $0.postgresChange(AnyAction.self, schema: "public", table: "whatsapp_conversations")
                        }
                    }
                    group.addTask {
                        await Self.watch(supabase, continuation) {
                            $0.postgresChange(AnyAction.self, schema: "public", table: "whatsapp_messages")
                        }
                    }
                    group.addTask {
                        await Self.watch(supabase, continuation) {
                            $0.postgresChange(AnyAction.self, schema: "public", table: "app_conversations")
                        }
                    }
                    group.addTask {
                        await Self.watch(supabase, continuation) {
                            $0.postgresChange(AnyAction.self, schema: "public", table: "app_messages")
                        }
                    }
                }
                continuation.finish()
            }
            continuation.onTermination = { _ in task.cancel() }
        }
    }

    /// Follows one table, joining again with growing waits when the connection drops.
    private static func watch(
        _ supabase: SupabaseClient,
        _ continuation: AsyncStream<Void>.Continuation,
        _ stream: @Sendable (RealtimeChannelV2) -> AsyncStream<AnyAction>
    ) async {
        var attempt = 0
        while !Task.isCancelled {
            let channel = supabase.realtimeV2.channel("ios-staff-inbox-\(UUID().uuidString)")
            let changes = stream(channel)
            do {
                try await channel.subscribeWithError()
                // Anything may have been missed while it was not connected.
                if attempt > 0 { continuation.yield(()) }
                attempt = 0
                for await _ in changes {
                    if Task.isCancelled { break }
                    continuation.yield(())
                }
            } catch {
                // Falls through to leave the channel and wait.
            }
            await supabase.realtimeV2.removeChannel(channel)
            if Task.isCancelled { return }
            let wait = min(30, 1 << min(attempt, 5))
            attempt += 1
            try? await Task.sleep(for: .seconds(wait))
        }
    }

    // MARK: Rows

    private struct Person: Decodable {
        var name: String?
        var surname: String?
        var whatsapp_opted_out: Bool?

        var fullName: String {
            StaffCollectionNotice.titleCase([name, surname].compactMap { $0 }.joined(separator: " "))
        }
    }

    private struct TextRow: Decodable {
        var id: String
        var phone_e164: String?
        var channel: String?
        var human_id: String?
        var last_inbound_at: String?
        var last_message_at: String?
        var last_message_text: String?
        var last_message_direction: String?
        var last_customer_text: String?
        var unread_count: Int?
        var closed_at: String?
        var whatsapp_opted_out_at: String?
        var humans: Person?

        var conversation: StaffTextConversation {
            StaffTextConversation(
                id: id,
                phone: phone_e164,
                channel: channel ?? StaffMessageChannel.whatsapp.rawValue,
                humanID: human_id,
                customerName: humans?.fullName,
                lastInboundAt: last_inbound_at.flatMap(StaffDayStack.parseTimestamp),
                lastMessageAt: last_message_at.flatMap(StaffDayStack.parseTimestamp),
                lastText: last_message_text ?? last_customer_text,
                lastFromSalon: last_message_text != nil && last_message_direction == "outbound",
                unread: unread_count ?? 0,
                closedAt: closed_at.flatMap(StaffDayStack.parseTimestamp),
                whatsappStopped: whatsapp_opted_out_at != nil || humans?.whatsapp_opted_out == true
            )
        }
    }

    private struct AppRow: Decodable {
        var id: String
        var human_id: String
        var last_message_at: String?
        var last_message_text: String?
        var last_message_sender: String?
        var staff_unread_count: Int?
        var humans: Person?

        var conversation: StaffAppConversation {
            StaffAppConversation(
                id: id,
                humanID: human_id,
                customerName: humans?.fullName,
                lastMessageAt: last_message_at.flatMap(StaffDayStack.parseTimestamp),
                lastText: last_message_text,
                lastFromSalon: last_message_sender == "staff",
                unread: staff_unread_count ?? 0
            )
        }
    }

    private struct DogRow: Decodable {
        var human_id: String?
        var name: String?
        var archived_at: String?
    }

    private struct MessageRow: Decodable {
        var id: String
        var channel: String?
        var direction: String?
        var body: String?
        var sent_at: String?
        var status: String?
        var reaction_emoji: String?

        var message: StaffMessage? {
            guard let sentAt = sent_at.flatMap(StaffDayStack.parseTimestamp) else { return nil }
            let fromSalon = direction == "outbound"
            return StaffMessage(
                id: id,
                channel: channel.flatMap(StaffMessageChannel.init(rawValue:)),
                fromSalon: fromSalon,
                text: StaffInbox.words(body, fromSalon: fromSalon, reaction: reaction_emoji),
                sentAt: sentAt,
                delivery: fromSalon && status == "failed" ? .failed : .normal
            )
        }
    }

    private struct ThreadParams: Encodable {
        var p_human_id: String?
        var p_whatsapp_conversation_id: String?
    }
    private struct StaffMarkReadParams: Encodable { var p_conversation_id: String }
    private struct AppMessageParams: Encodable {
        var p_body: String
        var p_human_id: String
    }
    private struct WhatsAppReplyBody: Encodable {
        let mode: String
        let conversation_id: String
        let text: String
    }
    private struct SMSReplyBody: Encodable {
        let mode: String
        let to: String
        let text: String
        let human_id: String?
        let conversation_id: String
    }
}
