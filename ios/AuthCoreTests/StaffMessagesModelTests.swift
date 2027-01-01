import XCTest
@testable import AuthCore

/// The page's behaviour on slow, failed and unclear answers.
@MainActor
final class StaffMessagesModelTests: XCTestCase {
    private nonisolated static let now = Date(timeIntervalSince1970: 1_798_538_700)

    private func text(_ id: String, human: String, unread: Int = 0) -> StaffTextConversation {
        StaffTextConversation(
            id: id, phone: "+447700900100", channel: "whatsapp", humanID: human, customerName: human,
            lastInboundAt: Self.now.addingTimeInterval(-60), lastMessageAt: Self.now.addingTimeInterval(-60),
            lastText: "Hi", unread: unread)
    }

    private func message(_ words: String, _ channel: StaffMessageChannel = .whatsapp) -> StaffMessage {
        StaffMessage(
            id: words, channel: channel, fromSalon: false, text: words, sentAt: Self.now.addingTimeInterval(-60))
    }

    private func setUpModel() async -> (StaffMessagesModel, FakeInbox) {
        let client = FakeInbox()
        await client.set(inbox: StaffInboxRead(texts: [text("w1", human: "h1", unread: 1), text("w2", human: "h2")]))
        await client.set(thread: [message("one")], for: .conversation("w1"))
        await client.set(thread: [message("two")], for: .conversation("w2"))
        let model = StaffMessagesModel(client: client, clock: { Self.now }, coalesceWindow: .zero)
        await model.refresh()
        return (model, client)
    }

    func testAReplyGoesOnceWithTheShownRouteAndClearsTheDraft() async {
        let (model, client) = await setUpModel()
        await model.open("text:w1")
        model.draft = "  See you soon  "
        await model.send(as: model.route)
        let sent = await client.sent
        XCTAssertEqual(sent, [FakeInbox.Sent(text: "See you soon", route: .whatsapp(conversationID: "w1"))])
        XCTAssertEqual(model.draft, "")
        XCTAssertNil(model.notice)
    }

    func testARefusalKeepsTheWordsAndSaysWhy() async {
        let (model, client) = await setUpModel()
        await client.set(outcome: .notSent("Switched off"))
        await model.open("text:w1")
        model.draft = "Hello"
        await model.send(as: model.route)
        XCTAssertEqual(model.draft, "Hello")
        XCTAssertEqual(model.notice, .problem("Switched off"))
        XCTAssertTrue(model.canSend)
    }

    func testAnUnclearSendIsLockedUntilSomeoneHasChecked() async {
        let (model, client) = await setUpModel()
        await client.set(outcome: .unknown)
        await model.open("text:w1")
        model.draft = "Hello"
        await model.send(as: model.route)
        XCTAssertTrue(model.isUncertain)
        XCTAssertEqual(model.draft, "Hello")
        await model.send(as: model.route)
        await model.refresh()
        await model.send(as: model.route)
        let count = await client.sent.count
        XCTAssertEqual(count, 1)

        // Another customer is not held up by it.
        await model.open("text:w2")
        XCTAssertFalse(model.isUncertain)
        await model.open("text:w1")
        XCTAssertTrue(model.isUncertain)
        model.confirmChecked()
        XCTAssertTrue(model.canSend)
    }

    func testWordsForOnePersonAreNeverCarriedToAnother() async {
        let (model, _) = await setUpModel()
        await model.open("text:w1")
        model.draft = "Private"
        await model.open("text:w2")
        XCTAssertEqual(model.draft, "")
        await model.open("text:w1")
        XCTAssertEqual(model.draft, "Private")
    }

    func testAReplyIsNotSentWhereThePageDidNotSay() async {
        let (model, client) = await setUpModel()
        await model.open("text:w1")
        model.draft = "Hello"
        await model.send(as: .app(humanID: "h1"))
        let count = await client.sent.count
        XCTAssertEqual(count, 0)
        guard case .problem = model.notice else { return XCTFail("no notice") }
    }

    func testAnUnreadableChatTurnsRepliesOff() async {
        let (model, client) = await setUpModel()
        await model.open("text:w1")
        model.draft = "Hello"
        await client.set(failing: true)
        await model.refresh()
        XCTAssertEqual(model.threadState, .failed)
        XCTAssertTrue(model.isStale)
        XCTAssertEqual(model.rows.count, 2)
        XCTAssertEqual(model.route, .checking)
        XCTAssertFalse(model.canSend)
    }

    func testAFailedFirstReadIsNotAnEmptyInbox() async {
        let client = FakeInbox()
        await client.set(failing: true)
        let model = StaffMessagesModel(client: client)
        await model.refresh()
        XCTAssertEqual(model.listState, .failed)
    }

    func testTooLongIsRefusedBeforeSending() async {
        let (model, client) = await setUpModel()
        await model.open("text:w1")
        model.draft = String(repeating: "a", count: 2001)
        await model.send(as: model.route)
        let count = await client.sent.count
        XCTAssertEqual(count, 0)
        XCTAssertEqual(model.notice, .problem(StaffInbox.tooLong))
    }

    func testASlowAnswerNeverReplacesTheOpenChat() async {
        let (model, client) = await setUpModel()
        await client.hold(.conversation("w1"))
        let slow = Task { await model.open("text:w1") }
        await client.waitUntilHeld()
        await model.open("text:w2")
        await client.release()
        await slow.value
        XCTAssertEqual(model.openRow?.id, "text:w2")
        XCTAssertEqual(model.messages.map(\.text), ["two"])
    }

    func testOnlyAChatSomeoneChoseAndCanSeeIsMarkedRead() async {
        let (model, client) = await setUpModel()
        // Opened by the page to fill the second column.
        model.isShowing = true
        await model.open("text:w1", chosen: false)
        var marked = await client.marked
        XCTAssertEqual(marked, [])
        XCTAssertEqual(model.rows.first { $0.id == "text:w1" }?.isUnread, true)

        // Chosen, but the phone is asleep.
        model.isShowing = false
        await model.open("text:w1")
        marked = await client.marked
        XCTAssertEqual(marked, [])

        // Coming back to it is enough.
        model.isShowing = true
        while await client.marked.isEmpty { await Task.yield() }
        marked = await client.marked
        XCTAssertEqual(marked, ["w1"])
        XCTAssertEqual(model.rows.first { $0.id == "text:w1" }?.isUnread, false)
    }

    func testAnAppCustomerWhoStartsOnWhatsAppKeepsTheirDraft() async {
        let client = FakeInbox()
        let app = StaffAppConversation(id: "a1", humanID: "h1", lastMessageAt: Self.now)
        await client.set(inbox: StaffInboxRead(apps: [app]))
        await client.set(thread: [message("hi", .app)], for: .customer("h1"))
        let model = StaffMessagesModel(client: client, clock: { Self.now })
        await model.refresh()
        await model.open("app:a1")
        model.draft = "Half a sentence"
        await client.set(inbox: StaffInboxRead(texts: [text("w1", human: "h1")], apps: [app]))
        await model.refresh()
        XCTAssertEqual(model.openRow?.id, "text:w1")
        XCTAssertEqual(model.draft, "Half a sentence")
    }

    func testSampleModeKeepsRepliesOnThePhone() async {
        let model = StaffMessagesModel(client: SampleStaffMessagesClient(clock: { Self.now }), clock: { Self.now })
        await model.refresh()
        XCTAssertTrue(model.isPractice)
        XCTAssertEqual(model.rows.count, 5)
        await model.open("text:h1")
        model.draft = "Will do"
        await model.send(as: model.route)
        XCTAssertEqual(model.messages.last?.text, "Will do")
        XCTAssertEqual(model.messages.last?.delivery, .practice)
        // One chat shows what a closed WhatsApp window looks like.
        await model.open("text:h5")
        XCTAssertEqual(model.route, .blocked(.windowClosed))
    }
}

private actor FakeInbox: StaffMessagesClient {
    struct Sent: Equatable, Sendable {
        let text: String
        let route: StaffReplyRoute
    }
    struct Offline: Error {}

    nonisolated let isPractice = false
    private(set) var sent: [Sent] = []
    private(set) var marked: [String] = []
    private var inbox = StaffInboxRead()
    private var threads: [(StaffThreadRequest, [StaffMessage])] = []
    private var outcome = StaffReplyOutcome.sent(recorded: true)
    private var failing = false
    private var held: StaffThreadRequest?
    private var waiting: CheckedContinuation<Void, Never>?

    func set(inbox: StaffInboxRead) { self.inbox = inbox }
    func set(thread: [StaffMessage], for request: StaffThreadRequest) { threads.append((request, thread)) }
    func set(outcome: StaffReplyOutcome) { self.outcome = outcome }
    func set(failing: Bool) { self.failing = failing }

    func hold(_ request: StaffThreadRequest) { held = request }
    func waitUntilHeld() async { while waiting == nil { await Task.yield() } }
    func release() {
        waiting?.resume()
        waiting = nil
    }

    func loadInbox() async throws -> StaffInboxRead {
        if failing { throw Offline() }
        return inbox
    }

    func loadThread(_ request: StaffThreadRequest) async throws -> [StaffMessage] {
        if failing { throw Offline() }
        if request == held {
            held = nil
            await withCheckedContinuation { waiting = $0 }
        }
        return threads.last { $0.0 == request }?.1 ?? []
    }

    func markRead(textConversationID: String?, appConversationID: String?) async throws {
        marked += [textConversationID, appConversationID].compactMap { $0 }
    }

    func send(_ text: String, by route: StaffReplyRoute) async -> StaffReplyOutcome {
        sent.append(Sent(text: text, route: route))
        return outcome
    }

    nonisolated func changes() -> AsyncStream<Void> { AsyncStream { $0.finish() } }
}
