import Foundation
import Supabase

/// Reads, field-scoped status writes, collection-notice sends and Realtime updates
/// for the staff Today screen. Uses the exact same tables, RLS (`is_staff()`) and
/// Edge Functions (`whatsapp-send`, `sms-send`) as the staff website.
final class SupabaseStaffDayClient: StaffDayClient, Sendable {
    let supabase: SupabaseClient

    let supportsWrites = true
    let requiresTerminalPaymentCheck = true
    let supportsMessaging: Bool

    init(supabase: SupabaseClient, supportsMessaging: Bool = true) {
        self.supabase = supabase
        self.supportsMessaging = supportsMessaging
    }

    static let shared: SupabaseStaffDayClient? = SalonClient.shared.map { SupabaseStaffDayClient(supabase: $0) }

    func loadDay(_ date: String) async throws -> StaffDayRead {
        async let bookingRows: [StaffBookingRow] = supabase
            .from("bookings")
            .select(StaffBookingRow.select)
            .eq("booking_date", value: date)
            .order("slot")
            .execute()
            .value
        async let settingRows: [StaffDaySettingRow] = supabase
            .from("day_settings")
            .select(StaffDaySettingRow.select)
            .eq("setting_date", value: date)
            .limit(1)
            .execute()
            .value
        async let configRows: [StaffSalonConfigRow]? = try? supabase
            .from("salon_config")
            .select("pricing")
            .limit(1)
            .execute()
            .value

        let bookings = try await bookingRows
        let dogIDs = Array(Set(bookings.compactMap(\.dog_id))).sorted()
        let dogs: [StaffDogRow] = dogIDs.isEmpty ? [] : try await supabase
            .from("dogs")
            .select(StaffDogRow.select)
            .in("id", values: dogIDs)
            .execute()
            .value
        let humanIDs = Array(Set(dogs.compactMap(\.human_id))).sorted()
        let humans: [StaffHumanRow] = humanIDs.isEmpty ? [] : try await supabase
            .from("humans")
            .select(StaffHumanRow.select)
            .in("id", values: humanIDs)
            .execute()
            .value
        let configPricing = await configRows?.first?.pricing
        return StaffDayRead(
            bookings: bookings,
            dogs: dogs,
            humans: humans,
            setting: try await settingRows.first,
            configPricing: configPricing
        )
    }

    /// Mirrors `useBookings.updateBooking`: sends ONLY the columns present in
    /// `request.patch` and enforces server-side guards (`reminder_confirmed_source = 'staff'`,
    /// `status = 'Reconfirmed'` with fallback to confirmation-only clear).
    func updateBooking(_ request: StaffBookingWriteRequest) async throws -> StaffBookingWriteOutcome {
        let guardCond = request.guardCondition
        if let requiredStatus = guardCond.requireStatus {
            let first = try await executePatch(
                request.patch,
                bookingId: request.bookingId,
                requireStaffSource: guardCond.requireStaffConfirmationSource,
                requireStatus: requiredStatus,
                expectedRevision: guardCond.expectedRevision
            )
            if let row = first {
                return .updated(row)
            }
            if let fallbackPatch = guardCond.fallbackPatchOnZeroRows {
                let second = try await executePatch(
                    fallbackPatch,
                    bookingId: request.bookingId,
                    requireStaffSource: guardCond.requireStaffConfirmationSource,
                    requireStatus: nil,
                    expectedRevision: guardCond.expectedRevision
                )
                return second.map(StaffBookingWriteOutcome.updated) ?? .notMatched
            }
            return .notMatched
        }

        let updated = try await executePatch(
            request.patch,
            bookingId: request.bookingId,
            requireStaffSource: guardCond.requireStaffConfirmationSource,
            requireStatus: nil,
            expectedRevision: guardCond.expectedRevision
        )
        return updated.map(StaffBookingWriteOutcome.updated) ?? .notMatched
    }

    private func executePatch(
        _ patch: StaffBookingPatch,
        bookingId: String,
        requireStaffSource: Bool,
        requireStatus: String?,
        expectedRevision: Int?
    ) async throws -> StaffBookingRow? {
        var query = try supabase
            .from("bookings")
            .update(patch)
            .eq("id", value: bookingId)
        if requireStaffSource {
            query = query.eq("reminder_confirmed_source", value: "staff")
        }
        if let requireStatus {
            query = query.eq("status", value: requireStatus)
        }
        if let expectedRevision {
            query = query.eq("staff_revision", value: expectedRevision)
        }
        return try await query
            .select(StaffBookingRow.select)
            .maybeSingle()
            .execute()
            .value
    }

    /// Mirrors `CollectionNoticeModal.jsx` contact loading: owner card + linked
    /// trusted contact cards, each routed through `StaffCollectionNotice.route`.
    func loadCollectionRecipients(ownerId: String) async throws -> [StaffCollectionRecipient] {
        async let ownerQuery: StaffCollectionContact? = supabase
            .from("humans")
            .select(StaffCollectionContact.select)
            .eq("id", value: ownerId)
            .maybeSingle()
            .execute()
            .value
        async let linksQuery: [StaffTrustedContactLink] = supabase
            .from("human_trusted_contacts")
            .select(StaffTrustedContactLink.select)
            .eq("human_id", value: ownerId)
            .execute()
            .value

        let owner = try await ownerQuery
        let links = try await linksQuery
        let trustedIDs = Array(Set(links.compactMap(\.trusted_id))).sorted()
        let relationshipByID = Dictionary(
            links.compactMap { link -> (String, String)? in
                guard let id = link.trusted_id, !id.isEmpty else { return nil }
                let rel = (link.relationship ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
                return (id, rel.isEmpty ? "Trusted contact" : rel)
            },
            uniquingKeysWith: { first, _ in first }
        )

        let trustedContacts: [StaffCollectionContact] = trustedIDs.isEmpty ? [] : try await supabase
            .from("humans")
            .select(StaffCollectionContact.select)
            .in("id", values: trustedIDs)
            .execute()
            .value

        let humanIDs = trustedIDs + (owner.map { [$0.id] } ?? [])
        // Match the website's 120-day lookback. The database mirrors Meta's
        // final status onto notification_log, including existing history.
        let since = ISO8601DateFormatter().string(from: Date().addingTimeInterval(-120 * 86_400))
        let history: [StaffCollectionDeliveryRow] = humanIDs.isEmpty ? [] : try await supabase
            .from("notification_log")
            .select(StaffCollectionDeliveryRow.select)
            .in("human_id", values: humanIDs)
            .gte("created_at", value: since)
            .order("created_at", ascending: false)
            .execute()
            .value
        let unreachable = StaffCollectionNotice.unreachableRecipients(in: history)

        var recipients: [StaffCollectionRecipient] = []
        if let owner {
            recipients.append(StaffCollectionRecipient(
                id: owner.id,
                displayName: owner.displayName,
                relationship: "Owner",
                isOwner: true,
                contact: owner,
                route: StaffCollectionNotice.route(for: owner, whatsappUnreachable: unreachable.contains(owner.id))
            ))
        }
        for contact in trustedContacts {
            recipients.append(StaffCollectionRecipient(
                id: contact.id,
                displayName: contact.displayName,
                relationship: relationshipByID[contact.id] ?? "Trusted contact",
                isOwner: false,
                contact: contact,
                route: StaffCollectionNotice.route(for: contact, whatsappUnreachable: unreachable.contains(contact.id))
            ))
        }
        return recipients
    }

    /// Calls `whatsapp-send` or `sms-send` in template mode using the signed-in staff JWT.
    func sendCollectionNotice(_ request: StaffCollectionSendRequest) async -> StaffCollectionSendOutcome {
        do {
            let reply: StaffCollectionFunctionReply
            switch request {
            case .whatsapp(let to, let templateName, let language, let params, let humanId, let bookingId):
                let body = WhatsAppTemplateBody(
                    mode: "collection",
                    booking_id: bookingId,
                    to: to,
                    template_name: templateName,
                    language: language,
                    params: params,
                    human_id: humanId
                )
                reply = try await supabase.functions.invoke(
                    "whatsapp-send",
                    options: FunctionInvokeOptions(body: body)
                )
            case .sms(let to, let text, let templateName, let humanId, let bookingId):
                let body = SmsTemplateBody(
                    mode: "collection",
                    booking_id: bookingId,
                    to: to,
                    text: text,
                    template_name: templateName,
                    human_id: humanId
                )
                reply = try await supabase.functions.invoke(
                    "sms-send",
                    options: FunctionInvokeOptions(body: body)
                )
            }
            return reply.result(status: 200)
        } catch FunctionsError.httpError(let status, let data) {
            guard let reply = try? JSONDecoder().decode(StaffCollectionFunctionReply.self, from: data) else {
                return .unknown
            }
            return reply.result(status: status)
        } catch {
            return .unknown
        }
    }

    /// Subscribes to `public.bookings` changes via Supabase Realtime so a colleague's
    /// move on another till refreshes Today automatically (ST-10). Reconnects
    /// with bounded exponential backoff on transient channel drops.
    func observeBookings() -> AsyncStream<Void> {
        let supabase = supabase
        return AsyncStream { continuation in
            let task = Task {
                var attempt = 0
                while !Task.isCancelled {
                    let channel = supabase.realtimeV2.channel("ios-staff-today-bookings-\(UUID().uuidString)")
                    let changes = channel.postgresChange(AnyAction.self, schema: "public", table: "bookings")
                    do {
                        try await channel.subscribeWithError()
                        attempt = 0
                        continuation.yield(())
                        for await _ in changes {
                            if Task.isCancelled { break }
                            continuation.yield(())
                        }
                    } catch {
                        // Fall through to cleanup and bounded retry backoff.
                    }
                    await supabase.realtimeV2.removeChannel(channel)
                    if Task.isCancelled { break }
                    let delaySeconds = min(30, 1 << min(attempt, 5))
                    attempt += 1
                    try? await Task.sleep(for: .seconds(delaySeconds))
                }
                continuation.finish()
            }
            continuation.onTermination = { _ in
                task.cancel()
            }
        }
    }
}

private struct WhatsAppTemplateBody: Encodable {
    let mode: String
    let booking_id: String
    let to: String
    let template_name: String
    let language: String
    let params: [String]
    let human_id: String
}

private struct SmsTemplateBody: Encodable {
    let mode: String
    let booking_id: String
    let to: String
    let text: String
    let template_name: String
    let human_id: String
}

/// Staff card payments on the counter Square Terminal, through `square-terminal`.
/// The staff member's own sign-in goes with every call; the server checks `is_staff()`.
final class SupabaseTerminalClient: StaffTerminalClient, Sendable {
    private let supabase: SupabaseClient

    static let shared: SupabaseTerminalClient? = SalonClient.shared.map(SupabaseTerminalClient.init)

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    /// One body for every action; fields an action does not use are left out.
    private struct TerminalBody: Encodable, Sendable {
        let action: String
        var bookingId: String?
        var amountPence: Int?
        var checkoutId: String?
    }
    private struct ConfigReply: Decodable { let enabled: Bool? }

    func isEnabled() async -> Bool {
        do {
            let data: Data = try await supabase.functions.invoke(
                "square-terminal",
                options: FunctionInvokeOptions(body: TerminalBody(action: "config"))
            )
            return (try? JSONDecoder().decode(ConfigReply.self, from: data))?.enabled == true
        } catch {
            // Not deployed, offline or not staff: Card stays a manual record.
            return false
        }
    }

    func start(bookingId: String, amountPence: Int) async -> StaffTerminalReply {
        await send(TerminalBody(action: "start", bookingId: bookingId, amountPence: amountPence))
    }

    func status(checkoutId: String) async -> StaffTerminalReply {
        await send(TerminalBody(action: "status", checkoutId: checkoutId))
    }

    func cancel(checkoutId: String) async -> StaffTerminalReply {
        await send(TerminalBody(action: "cancel", checkoutId: checkoutId))
    }

    func confirmChecked(checkoutId: String) async -> StaffTerminalCheck {
        guard let answer = await post(TerminalBody(action: "checked", checkoutId: checkoutId)) else { return .failed }
        return StaffTerminal.check(status: answer.status, body: answer.body)
    }

    func find(bookingId: String) async -> StaffTerminalLookup {
        guard let answer = await post(TerminalBody(action: "find", bookingId: bookingId)) else { return .unknown }
        return StaffTerminal.lookup(status: answer.status, body: answer.body)
    }

    func openPayments() async -> [StaffOpenTerminalPayment] {
        guard let answer = await post(TerminalBody(action: "open")) else { return [] }
        return StaffTerminal.openPayments(status: answer.status, body: answer.body)
    }

    func containmentLookup(bookingId: String) async -> StaffTerminalContainment {
        guard let answer = await post(TerminalBody(action: "find", bookingId: bookingId)) else { return .unknown }
        return StaffTerminal.containmentLookup(status: answer.status, body: answer.body, bookingId: bookingId)
    }

    func containmentStatus(checkoutId: String, bookingId: String, cancel: Bool) async -> StaffTerminalContainment {
        guard let answer = await post(TerminalBody(action: cancel ? "cancel" : "status", checkoutId: checkoutId)) else { return .unknown }
        return StaffTerminal.containmentStatus(status: answer.status, body: answer.body, bookingId: bookingId, checkoutId: checkoutId)
    }

    func confirmRefund(checkoutId: String) async -> Bool {
        struct Confirmation: Decodable {
            let ok: Bool
            let checkoutId: String
            let refundConfirmed: Bool
        }
        guard let answer = await post(TerminalBody(action: "confirmRefund", checkoutId: checkoutId)),
              answer.status == 200,
              let reply = try? JSONDecoder().decode(Confirmation.self, from: answer.body) else { return false }
        return reply.ok && reply.checkoutId == checkoutId && reply.refundConfirmed
    }

    func containmentOpen() async -> StaffTerminalSnapshot? {
        guard let answer = await post(TerminalBody(action: "open")) else { return nil }
        return StaffTerminal.containmentOpen(status: answer.status, body: answer.body)
    }

    private func send(_ body: TerminalBody) async -> StaffTerminalReply {
        guard let answer = await post(body) else { return .unknown }
        return StaffTerminal.reply(status: answer.status, body: answer.body)
    }

    /// The HTTP answer, or nil when there was none (offline, timed out).
    private func post(_ body: TerminalBody) async -> (status: Int, body: Data)? {
        do {
            let data: Data = try await supabase.functions.invoke(
                "square-terminal",
                options: FunctionInvokeOptions(body: body)
            )
            return (200, data)
        } catch FunctionsError.httpError(let status, let data) {
            return (status, data)
        } catch {
            return nil
        }
    }
}
