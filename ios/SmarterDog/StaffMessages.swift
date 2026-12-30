import Foundation

/// The staff Messages page's rules: what the inbox shows, and where a reply goes.
///
/// These follow the website's inbox (`docs/app-inbox.md`, `src/supabase/appInbox.ts`,
/// `src/supabase/hooks/useAppInboxOverlay.ts`). The server still has the last word: it refuses
/// a stopped number and a closed WhatsApp window whatever this file decides.
enum StaffMessageChannel: String, Equatable, Sendable {
    case whatsapp, sms, app

    var label: String {
        switch self {
        case .whatsapp: "WhatsApp"
        case .sms: "SMS"
        case .app: "App"
        }
    }
}

/// One message in a staff thread.
struct StaffMessage: Identifiable, Equatable, Sendable {
    enum Delivery: Equatable, Sendable {
        case normal
        case failed
        /// Typed in sample mode. It went nowhere.
        case practice
    }

    let id: String
    /// Nil for a channel this app does not know.
    let channel: StaffMessageChannel?
    let fromSalon: Bool
    let text: String
    let sentAt: Date
    var delivery: Delivery = .normal
}

// MARK: - What the salon answers

/// One WhatsApp or SMS conversation. It belongs to a phone number.
struct StaffTextConversation: Equatable, Sendable {
    let id: String
    let phone: String?
    /// As stored: `whatsapp`, `sms` or `email`.
    let channel: String
    let humanID: String?
    var customerName: String?
    var lastInboundAt: Date?
    var lastMessageAt: Date?
    var lastText: String?
    var lastFromSalon = false
    var unread = 0
    /// When staff marked the chat done.
    var closedAt: Date?
    /// The number said STOP on WhatsApp, or the linked customer is switched off.
    var whatsappStopped = false
}

/// One customer's in-app conversation.
struct StaffAppConversation: Equatable, Sendable {
    let id: String
    let humanID: String
    var customerName: String?
    var lastMessageAt: Date?
    var lastText: String?
    var lastFromSalon = false
    var unread = 0
}

struct StaffInboxRead: Equatable, Sendable {
    var texts: [StaffTextConversation] = []
    var apps: [StaffAppConversation] = []
    /// Dogs' names by customer.
    var dogs: [String: [String]] = [:]
}

// MARK: - What the page shows

/// One line of the inbox.
struct StaffMessageRow: Identifiable, Equatable, Sendable {
    let id: String
    let humanID: String?
    let name: String
    let dogs: [String]
    /// The WhatsApp or SMS conversation this line is, if it is one.
    let text: StaffTextConversation?
    /// The same customer's in-app conversation, if they have one.
    let appConversationID: String?
    let lastAt: Date?
    let lastText: String
    let lastFromSalon: Bool
    var textUnread: Int
    var appUnread: Int

    var isUnread: Bool { textUnread + appUnread > 0 }
    var title: String { dogs.isEmpty ? name : "\(name) · \(dogs.joined(separator: ", "))" }
    var channelLabel: String {
        var labels: [String] = []
        if let text { labels.append(StaffMessageChannel(rawValue: text.channel)?.label ?? text.channel.capitalized) }
        if appConversationID != nil { labels.append(StaffMessageChannel.app.label) }
        return labels.joined(separator: " · ")
    }
}

/// Which messages to read for a line.
enum StaffThreadRequest: Equatable, Sendable {
    /// Everything the customer has: every number, and the app.
    case customer(String)
    /// One WhatsApp or SMS conversation.
    case conversation(String)
}

enum StaffReplyBlock: Equatable, Sendable {
    case windowClosed
    case whatsappStopped
    /// The app cannot tell, safely, how to send this one.
    case needsWebsite

    var words: String {
        switch self {
        case .windowClosed:
            "It's over 24 hours since they last wrote, so WhatsApp only allows a template. Send one from the website."
        case .whatsappStopped:
            "WhatsApp is switched off for this customer. See the website before contacting them."
        case .needsWebsite:
            "This conversation can only be answered on the website."
        }
    }
}

/// Where a reply would go.
enum StaffReplyRoute: Equatable, Sendable {
    /// Not known until the messages are read.
    case checking
    case app(humanID: String)
    case whatsapp(conversationID: String)
    case sms(conversationID: String, phone: String, humanID: String?)
    case blocked(StaffReplyBlock)

    var channel: StaffMessageChannel? {
        switch self {
        case .app: .app
        case .whatsapp: .whatsapp
        case .sms: .sms
        case .checking, .blocked: nil
        }
    }

    var words: String {
        switch self {
        case .checking: "Checking where this reply goes."
        case .app: "This reply goes to their app, not WhatsApp."
        case .whatsapp: "This reply goes on WhatsApp."
        case .sms: "This reply goes by text message."
        case .blocked(let block): block.words
        }
    }
}

enum StaffReplyOutcome: Equatable, Sendable {
    /// `recorded` is false when it went out but could not be saved in the chat.
    case sent(recorded: Bool)
    /// Definitely not sent, and why.
    case notSent(String)
    /// It may have gone. Never sent again without a person checking first.
    case unknown
}

enum StaffInbox {
    static let maxReplyLength = 2000
    static let whatsappWindow: TimeInterval = 24 * 60 * 60

    // MARK: The list

    /// Every open WhatsApp and SMS conversation, newest first, each with the customer's in-app
    /// conversation beside it, plus the customers who only use the app.
    ///
    /// The website folds a customer's quiet extra conversations into one line. Here each keeps
    /// its own, so nothing waiting on one of them (a draft, a failed send) can be hidden.
    static func rows(_ read: StaffInboxRead) -> [StaffMessageRow] {
        let apps = Dictionary(read.apps.map { ($0.humanID, $0) }, uniquingKeysWith: { first, _ in first })
        // The app's news goes on the customer's most recent conversation only.
        var main: [String: StaffTextConversation] = [:]
        for text in read.texts {
            guard let human = text.humanID else { continue }
            if let held = main[human], activity(held) >= activity(text) { continue }
            main[human] = text
        }

        var rows: [StaffMessageRow] = []
        for text in read.texts {
            let app = text.humanID.flatMap { apps[$0] }
            let isMain = text.humanID.map { main[$0]?.id == text.id } ?? false
            let news = isMain ? app : nil
            guard isOpen(text, app: news) else { continue }
            let appIsLatest = (news?.lastMessageAt).map { $0 > activity(text) } ?? false
            rows.append(StaffMessageRow(
                id: "text:\(text.id)",
                humanID: text.humanID,
                name: name(text.customerName ?? app?.customerName, phone: text.phone),
                dogs: text.humanID.flatMap { read.dogs[$0] } ?? [],
                text: text,
                appConversationID: app?.id,
                lastAt: appIsLatest ? news?.lastMessageAt : text.lastMessageAt ?? text.lastInboundAt,
                lastText: appIsLatest
                    ? news?.lastText ?? ""
                    : words(text.lastText, fromSalon: text.lastFromSalon),
                lastFromSalon: appIsLatest ? news?.lastFromSalon ?? false : text.lastFromSalon,
                textUnread: text.unread,
                appUnread: news?.unread ?? 0
            ))
        }
        for app in read.apps where main[app.humanID] == nil {
            rows.append(StaffMessageRow(
                id: "app:\(app.id)",
                humanID: app.humanID,
                name: name(app.customerName, phone: nil),
                dogs: read.dogs[app.humanID] ?? [],
                text: nil,
                appConversationID: app.id,
                lastAt: app.lastMessageAt,
                lastText: app.lastText ?? "",
                lastFromSalon: app.lastFromSalon,
                textUnread: 0,
                appUnread: app.unread
            ))
        }
        return rows.sorted {
            let (a, b) = ($0.lastAt ?? .distantPast, $1.lastAt ?? .distantPast)
            return a != b ? a > b : $0.id < $1.id
        }
    }

    private static func activity(_ text: StaffTextConversation) -> Date {
        text.lastMessageAt ?? text.lastInboundAt ?? .distantPast
    }

    /// A chat marked done leaves the list until something newer arrives in it or in the app.
    private static func isOpen(_ text: StaffTextConversation, app: StaffAppConversation?) -> Bool {
        guard let closed = text.closedAt else { return true }
        if text.unread > 0 || (app?.unread ?? 0) > 0 { return true }
        if let inbound = text.lastInboundAt, inbound > closed { return true }
        if let latest = app?.lastMessageAt, latest > closed { return true }
        return false
    }

    private static func name(_ customer: String?, phone: String?) -> String {
        let name = (customer ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        if !name.isEmpty { return name }
        let number = (phone ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        return number.isEmpty ? "Unknown number" : StaffCollectionNotice.formatPhoneForDisplay(number)
    }

    // MARK: The reply

    /// With an app conversation, everything of the customer's is read, because where they last
    /// wrote decides where the reply goes.
    static func request(for row: StaffMessageRow) -> StaffThreadRequest? {
        if row.appConversationID != nil, let human = row.humanID { return .customer(human) }
        return row.text.map { .conversation($0.id) }
    }

    /// The channel the customer last wrote on. If they never have, the last one used.
    static func latestChannel(_ messages: [StaffMessage]) -> StaffMessageChannel? {
        let known = messages.filter { $0.channel != nil }
        let last = known.filter { !$0.fromSalon }.max { $0.sentAt < $1.sentAt }
            ?? known.max { $0.sentAt < $1.sentAt }
        return last?.channel
    }

    /// Where a reply to `row` goes. `messages` is nil until they have been read.
    static func route(for row: StaffMessageRow, messages: [StaffMessage]?, now: Date) -> StaffReplyRoute {
        guard let messages else { return .checking }
        if row.appConversationID != nil, let human = row.humanID {
            let latest = latestChannel(messages)
            if latest == .app { return .app(humanID: human) }
            if row.text == nil {
                // They wrote somewhere this list does not hold, so it cannot be answered here.
                return latest == nil ? .app(humanID: human) : .blocked(.needsWebsite)
            }
        }
        guard let text = row.text else { return .blocked(.needsWebsite) }
        switch StaffMessageChannel(rawValue: text.channel) {
        case .whatsapp:
            if text.whatsappStopped { return .blocked(.whatsappStopped) }
            guard isWindowOpen(text.lastInboundAt, now: now) else { return .blocked(.windowClosed) }
            return .whatsapp(conversationID: text.id)
        case .sms:
            let phone = (text.phone ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
            guard !phone.isEmpty else { return .blocked(.needsWebsite) }
            return .sms(conversationID: text.id, phone: phone, humanID: text.humanID)
        case .app, nil:
            return .blocked(.needsWebsite)
        }
    }

    /// WhatsApp takes typed words only within 24 hours of the customer's last message.
    static func isWindowOpen(_ lastInboundAt: Date?, now: Date) -> Bool {
        guard let lastInboundAt else { return false }
        return now.timeIntervalSince(lastInboundAt) < whatsappWindow
    }

    /// Reads what `whatsapp-send` or `sms-send` answered (`docs/send-outcomes.md`). Only a
    /// definite refusal is "not sent"; anything unclear may have gone.
    static func outcome(status: Int, body: Data) -> StaffReplyOutcome {
        // The caller is checked before anything else, so these never sent.
        if status == 401 { return .notSent("Your sign-in has expired. Sign out, sign in again, then send.") }
        if status == 403 { return .notSent("Only staff can send this.") }
        guard let answer = try? JSONDecoder().decode(SendAnswer.self, from: body) else { return .unknown }
        if (200..<300).contains(status) {
            return answer.ok == true ? .sent(recorded: answer.recorded != false) : .unknown
        }
        let refusedFirst = answer.outcome == nil && answer.error != nil && [400, 404, 409, 422].contains(status)
        guard answer.outcome == "not_sent" || refusedFirst else { return .unknown }
        switch answer.error {
        case "24h window closed":
            return .notSent(StaffReplyBlock.windowClosed.words)
        case "to is not a valid phone number":
            return .notSent("That number can't be texted, so nothing was sent.")
        default:
            break
        }
        return .notSent(answer.detail ?? answer.error ?? "Nothing was sent. Try again.")
    }

    private struct SendAnswer: Decodable {
        let ok: Bool?
        let recorded: Bool?
        let outcome: String?
        let error: String?
        let detail: String?
    }

    /// Plain words for a refusal from `send_app_message`.
    static func appRefusal(_ message: String) -> String {
        switch message.trimmingCharacters(in: .whitespacesAndNewlines) {
        case "empty_message": "Write a message before sending."
        case "message_too_long": tooLong
        case "human_required", "human_not_found": "That customer could not be found."
        case "account_archived": "This customer is archived."
        case "not_authenticated": "Your sign-in has expired. Sign out, sign in again, then send."
        case "not_staff": "Only staff can send this."
        default: "Nothing was sent. Try again."
        }
    }

    static let tooLong = "That message is too long. Keep it under 2,000 characters."

    // MARK: Words and times

    /// A stored message as staff read it. Automatic sends and attachments are stored as
    /// "[template:name] …" or "[image message …]", which are never shown as they are.
    /// Mirrors `src/components/views/inbox/thread/messageContent.ts`.
    static func words(_ stored: String?, fromSalon: Bool, reaction: String? = nil) -> String {
        if let reaction, !reaction.isEmpty { return "Reacted \(reaction)" }
        let text = (stored ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        guard text.hasPrefix("["), let end = text.firstIndex(of: "]") else { return text }
        let tag = String(text[text.index(after: text.startIndex)..<end])
        let rest = text[text.index(after: end)...].trimmingCharacters(in: .whitespacesAndNewlines)

        // Only the salon sends these. A customer typing the same thing is shown as typed.
        if fromSalon {
            let kind = tag.split(separator: ":").first.map { String($0) } ?? ""
            let label: String? = switch kind {
            case "template": "Template message"
            case "book_entry": "Sent: booking options"
            case "flow": "Sent: booking form"
            case "manage_list": "Sent: manage booking"
            default: nil
            }
            if let label { return rest.isEmpty ? label : "\(label)\n\(rest)" }
        }
        guard rest.isEmpty else { return text }
        if tag.lowercased().hasPrefix("reaction") { return "Reaction" }
        let parts = tag.split(separator: " ")
        guard parts.count >= 2, parts[1].lowercased().hasPrefix("message") else { return text }
        return switch parts[0].lowercased() {
        case "image": "Photo"
        case "video": "Video"
        case "audio", "voice", "ptt": "Voice message"
        case "document": "Document"
        case "sticker": "Sticker"
        case "location": "Location"
        case "contacts": "Contact card"
        case "interactive": "Booking form completed"
        default: "Attachment"
        }
    }

    /// "09:12" today, "Mon" in the last week, "12 Dec" before that, in salon time.
    static func listTime(_ date: Date?, now: Date) -> String {
        guard let date else { return "" }
        if StaffDayStack.londonDate(date) == StaffDayStack.londonDate(now) { return format(date, "HH:mm") }
        return format(date, now.timeIntervalSince(date) < 6 * 86_400 ? "EEE" : "d MMM")
    }

    /// As `listTime`, always with the time of day.
    static func messageTime(_ date: Date, now: Date) -> String {
        let day = listTime(date, now: now)
        let time = format(date, "HH:mm")
        return day == time ? time : "\(day) \(time)"
    }

    private static func format(_ date: Date, _ pattern: String) -> String {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_GB")
        formatter.timeZone = TimeZone(identifier: "Europe/London")
        formatter.dateFormat = pattern
        return formatter.string(from: date)
    }
}
