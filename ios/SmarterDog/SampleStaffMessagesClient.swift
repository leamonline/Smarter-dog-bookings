import Foundation

#if DEBUG
/// Made-up messages to match the sample Diary. Held in memory: nothing is read from the salon
/// and nothing is sent. Debug builds only.
actor SampleStaffMessagesClient: StaffMessagesClient {
    nonisolated let isPractice = true

    private var inbox = StaffInboxRead()
    private var threads: [String: [StaffMessage]] = [:]
    private let clock: @Sendable () -> Date

    init(clock: @escaping @Sendable () -> Date) {
        self.clock = clock
        let now = clock()
        func ago(_ minutes: Double) -> Date { now.addingTimeInterval(-minutes * 60) }
        let day: Double = 24 * 60
        let people: [(id: String, name: String, dog: String, channel: StaffMessageChannel, unread: Int, lines: [(Bool, String, Double)])] = [
            ("h1", "Sam Taylor", "Biscuit", .whatsapp, 1, [
                (true, "Biscuit is booked for 08:30 on Tuesday.", day),
                (false, "Lovely. He has a little mat behind one ear, can you go gently?", 53),
            ]),
            ("h2", "Priya Patel", "Bella", .app, 1, [
                (false, "Running about ten minutes late, sorry!", 44),
            ]),
            ("h3", "Jo Hughes", "Luna", .whatsapp, 0, [
                (false, "What time should I collect Luna?", 67),
                (true, "We'll message you as soon as she's ready.", 62),
            ]),
            ("h4", "Alex Shah", "Moose", .sms, 0, [
                (false, "Thank you, he looks brilliant.", 2 * day),
            ]),
            ("h5", "Robin Clarke", "Teddy", .whatsapp, 0, [
                (false, "See you next month!", 3 * day),
            ]),
        ]
        for person in people {
            let messages = person.lines.enumerated().map { index, line in
                StaffMessage(
                    id: "\(person.id)-\(index)", channel: person.channel, fromSalon: line.0,
                    text: line.1, sentAt: ago(line.2))
            }
            let last = messages.last
            threads[person.id] = messages
            inbox.dogs[person.id] = [person.dog]
            if person.channel == .app {
                inbox.apps.append(StaffAppConversation(
                    id: person.id, humanID: person.id, customerName: person.name,
                    lastMessageAt: last?.sentAt, lastText: last?.text,
                    lastFromSalon: last?.fromSalon ?? false, unread: person.unread))
            } else {
                inbox.texts.append(StaffTextConversation(
                    id: person.id, phone: "07700 900100", channel: person.channel.rawValue,
                    humanID: person.id, customerName: person.name,
                    lastInboundAt: messages.last(where: { !$0.fromSalon })?.sentAt,
                    lastMessageAt: last?.sentAt, lastText: last?.text,
                    lastFromSalon: last?.fromSalon ?? false, unread: person.unread))
            }
        }
    }

    func loadInbox() async throws -> StaffInboxRead { inbox }

    func loadThread(_ request: StaffThreadRequest) async throws -> [StaffMessage] {
        switch request {
        case .customer(let id), .conversation(let id): threads[id] ?? []
        }
    }

    func markRead(textConversationID: String?, appConversationID: String?) async throws {
        if let i = inbox.texts.firstIndex(where: { $0.id == textConversationID }) { inbox.texts[i].unread = 0 }
        if let i = inbox.apps.firstIndex(where: { $0.id == appConversationID }) { inbox.apps[i].unread = 0 }
    }

    func send(_ text: String, by route: StaffReplyRoute) async -> StaffReplyOutcome {
        let id: String
        switch route {
        case .app(let human): id = human
        case .whatsapp(let conversation), .sms(let conversation, _, _): id = conversation
        case .checking, .blocked: return .notSent("Nothing was sent.")
        }
        let now = clock()
        threads[id, default: []].append(StaffMessage(
            id: UUID().uuidString, channel: route.channel, fromSalon: true, text: text,
            sentAt: now, delivery: .practice))
        if let i = inbox.texts.firstIndex(where: { $0.id == id }) {
            inbox.texts[i].lastText = text
            inbox.texts[i].lastFromSalon = true
            inbox.texts[i].lastMessageAt = now
        }
        if let i = inbox.apps.firstIndex(where: { $0.id == id }) {
            inbox.apps[i].lastText = text
            inbox.apps[i].lastFromSalon = true
            inbox.apps[i].lastMessageAt = now
        }
        return .sent(recorded: true)
    }

    nonisolated func changes() -> AsyncStream<Void> {
        AsyncStream { $0.finish() }
    }
}
#endif
