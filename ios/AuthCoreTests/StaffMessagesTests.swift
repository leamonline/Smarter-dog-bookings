import XCTest
@testable import AuthCore

/// Where a staff reply goes, and what a send's answer means. A wrong answer here messages the
/// wrong place or sends twice, so each rule from `docs/app-inbox.md` has its own case.
final class StaffMessagesTests: XCTestCase {
    /// 10:05 in London on 29 December 2026.
    private let now = Date(timeIntervalSince1970: 1_798_538_700)

    private func ago(hours: Double) -> Date { now.addingTimeInterval(-hours * 3600) }

    private func text(
        _ id: String = "w1", channel: String = "whatsapp", human: String? = "h1",
        inbound: Double? = 1, last: Double? = nil, unread: Int = 0, closed: Double? = nil,
        stopped: Bool = false, phone: String? = "+447700900100"
    ) -> StaffTextConversation {
        StaffTextConversation(
            id: id, phone: phone, channel: channel, humanID: human, customerName: "Sam Taylor",
            lastInboundAt: inbound.map { ago(hours: $0) },
            lastMessageAt: (last ?? inbound).map { ago(hours: $0) },
            lastText: "Hello", unread: unread, closedAt: closed.map { ago(hours: $0) },
            whatsappStopped: stopped)
    }

    private func app(last: Double = 0.5, unread: Int = 0) -> StaffAppConversation {
        StaffAppConversation(
            id: "a1", humanID: "h1", customerName: "Sam Taylor", lastMessageAt: ago(hours: last),
            lastText: "From the app", unread: unread)
    }

    private func message(_ channel: StaffMessageChannel?, hours: Double, fromSalon: Bool = false) -> StaffMessage {
        StaffMessage(id: UUID().uuidString, channel: channel, fromSalon: fromSalon, text: "x", sentAt: ago(hours: hours))
    }

    private func route(_ read: StaffInboxRead, _ messages: [StaffMessage]?) throws -> StaffReplyRoute {
        StaffInbox.route(for: try XCTUnwrap(StaffInbox.rows(read).first), messages: messages, now: now)
    }

    // MARK: Where a reply goes

    func testNothingCanBeSentUntilTheMessagesAreRead() throws {
        XCTAssertEqual(try route(StaffInboxRead(texts: [text()]), nil), .checking)
        XCTAssertEqual(try route(StaffInboxRead(apps: [app()]), nil), .checking)
        XCTAssertNil(StaffReplyRoute.checking.channel)
    }

    func testAReplyFollowsTheChannelTheCustomerLastWroteOn() throws {
        let read = StaffInboxRead(texts: [text()], apps: [app()])
        XCTAssertEqual(
            try route(read, [message(.whatsapp, hours: 2), message(.app, hours: 1)]), .app(humanID: "h1"))
        XCTAssertEqual(
            try route(read, [message(.app, hours: 2), message(.whatsapp, hours: 1)]), .whatsapp(conversationID: "w1"))
        // The salon's own later message does not change it.
        XCTAssertEqual(
            try route(read, [message(.app, hours: 2), message(.whatsapp, hours: 1, fromSalon: true)]),
            .app(humanID: "h1"))
    }

    func testACustomerWhoNeverWroteIsAnsweredOnTheLastChannelUsed() {
        XCTAssertEqual(
            StaffInbox.latestChannel([
                message(.whatsapp, hours: 3, fromSalon: true), message(.app, hours: 1, fromSalon: true),
            ]), .app)
        XCTAssertNil(StaffInbox.latestChannel([message(nil, hours: 1)]))
    }

    func testAnAppCustomerWhoLastWroteSomewhereNotListedIsLeftToTheWebsite() throws {
        let read = StaffInboxRead(apps: [app()])
        XCTAssertEqual(try route(read, []), .app(humanID: "h1"))
        XCTAssertEqual(try route(read, [message(.whatsapp, hours: 1)]), .blocked(.needsWebsite))
    }

    func testWhatsAppClosesTwentyFourHoursAfterTheirLastMessage() throws {
        XCTAssertEqual(
            try route(StaffInboxRead(texts: [text(inbound: 23.99)]), []), .whatsapp(conversationID: "w1"))
        XCTAssertEqual(try route(StaffInboxRead(texts: [text(inbound: 24)]), []), .blocked(.windowClosed))
        // Hearing only from us does not open it.
        XCTAssertEqual(
            try route(StaffInboxRead(texts: [text(inbound: nil, last: 1)]), []), .blocked(.windowClosed))
    }

    func testAStopOnWhatsAppBlocksWhatsAppAndNothingElse() throws {
        XCTAssertEqual(
            try route(StaffInboxRead(texts: [text(stopped: true)]), []), .blocked(.whatsappStopped))
        XCTAssertEqual(
            try route(StaffInboxRead(texts: [text(stopped: true)], apps: [app()]), [message(.app, hours: 1)]),
            .app(humanID: "h1"))
    }

    func testTextsHaveNoWindowButNeedANumber() throws {
        XCTAssertEqual(
            try route(StaffInboxRead(texts: [text(channel: "sms", inbound: 100)]), []),
            .sms(conversationID: "w1", phone: "+447700900100", humanID: "h1"))
        XCTAssertEqual(
            try route(StaffInboxRead(texts: [text(channel: "sms", phone: " ")]), []), .blocked(.needsWebsite))
    }

    func testAChannelTheAppDoesNotKnowIsLeftToTheWebsite() throws {
        XCTAssertEqual(try route(StaffInboxRead(texts: [text(channel: "email")]), []), .blocked(.needsWebsite))
    }

    // MARK: What a send's answer means

    private func answer(_ status: Int, _ body: String) -> StaffReplyOutcome {
        StaffInbox.outcome(status: status, body: Data(body.utf8))
    }

    func testOnlyAClearYesIsSent() {
        XCTAssertEqual(answer(200, #"{"ok":true,"recorded":true}"#), .sent(recorded: true))
        XCTAssertEqual(answer(200, #"{"ok":true,"recorded":false}"#), .sent(recorded: false))
        XCTAssertEqual(answer(200, "{}"), .unknown)
        XCTAssertEqual(answer(200, "<html>"), .unknown)
    }

    func testOnlyAClearRefusalIsNotSent() {
        XCTAssertEqual(
            answer(502, #"{"ok":false,"outcome":"not_sent","error":"Meta send failed"}"#),
            .notSent("Meta send failed"))
        XCTAssertEqual(
            answer(409, #"{"error":"recipient opted out","detail":"This customer has opted out of texts, so nothing was sent."}"#),
            .notSent("This customer has opted out of texts, so nothing was sent."))
        XCTAssertEqual(
            answer(422, #"{"error":"24h window closed","detail":"Cannot send"}"#),
            .notSent(StaffReplyBlock.windowClosed.words))
        guard case .notSent = answer(401, "") else { return XCTFail("401") }
    }

    func testAnythingUnclearMayHaveBeenSent() {
        XCTAssertEqual(answer(502, #"{"ok":false,"outcome":"unknown","error":"x"}"#), .unknown)
        XCTAssertEqual(answer(409, #"{"outcome":"unknown","error":"x"}"#), .unknown)
        XCTAssertEqual(answer(500, #"{"error":"x"}"#), .unknown)
        XCTAssertEqual(answer(504, "gateway timeout"), .unknown)
        XCTAssertEqual(answer(408, #"{"error":"x"}"#), .unknown)
    }

    // MARK: The list

    func testACustomerWithBothIsOneLineShowingTheNewestMessage() throws {
        let rows = StaffInbox.rows(StaffInboxRead(
            texts: [text(unread: 1)], apps: [app(unread: 2)], dogs: ["h1": ["Biscuit"]]))
        XCTAssertEqual(rows.count, 1)
        let row = try XCTUnwrap(rows.first)
        XCTAssertEqual(row.title, "Sam Taylor · Biscuit")
        XCTAssertEqual(row.channelLabel, "WhatsApp · App")
        XCTAssertEqual(row.lastText, "From the app")
        XCTAssertEqual([row.textUnread, row.appUnread], [1, 2])
        XCTAssertEqual(StaffInbox.request(for: row), .customer("h1"))
    }

    func testEveryConversationKeepsItsLineAndAppNewsCountsOnce() {
        let rows = StaffInbox.rows(StaffInboxRead(
            texts: [text("old", inbound: 50), text("new", inbound: 2)], apps: [app(unread: 1)]))
        XCTAssertEqual(rows.map(\.id), ["text:new", "text:old"])
        XCTAssertEqual(rows.map(\.appUnread), [1, 0])
        XCTAssertEqual(rows.map(\.appConversationID), ["a1", "a1"])
    }

    func testAFinishedChatComesBackForAnythingNewer() {
        func shown(_ text: StaffTextConversation, _ apps: [StaffAppConversation] = []) -> Bool {
            !StaffInbox.rows(StaffInboxRead(texts: [text], apps: apps)).isEmpty
        }
        XCTAssertFalse(shown(text(inbound: 5, closed: 4)))
        XCTAssertTrue(shown(text(inbound: 3, closed: 4)))
        XCTAssertTrue(shown(text(inbound: 5, unread: 1, closed: 4)))
        XCTAssertTrue(shown(text(inbound: 5, closed: 4), [app(last: 1)]))
        XCTAssertFalse(shown(text(inbound: 5, closed: 4), [app(last: 6)]))
    }

    func testANumberWithNoCustomerIsNamedByItsNumber() throws {
        var stranger = text(human: nil)
        stranger.customerName = nil
        let row = try XCTUnwrap(StaffInbox.rows(StaffInboxRead(texts: [stranger])).first)
        XCTAssertEqual(row.name, StaffCollectionNotice.formatPhoneForDisplay("+447700900100"))
        XCTAssertEqual(StaffInbox.request(for: row), .conversation("w1"))
    }

    // MARK: Words and times

    func testStoredCodesAreNeverShown() {
        XCTAssertEqual(
            StaffInbox.words("[template:ready_for_collection_v2] Bella · 15", fromSalon: true),
            "Template message\nBella · 15")
        XCTAssertEqual(StaffInbox.words("[flow:abc] Pick a time", fromSalon: true), "Sent: booking form\nPick a time")
        XCTAssertEqual(StaffInbox.words("[image message — no text content]", fromSalon: false), "Photo")
        XCTAssertEqual(StaffInbox.words("[hologram message — no text content]", fromSalon: false), "Attachment")
        XCTAssertEqual(StaffInbox.words("[reaction message — no text content]", fromSalon: false), "Reaction")
        XCTAssertEqual(StaffInbox.words(nil, fromSalon: false, reaction: "👍"), "Reacted 👍")
    }

    func testWhatACustomerTypesIsShownAsTyped() {
        for typed in ["[flow] hi", "[template:x] hi", "[sorry] running late", "[ok]", "Hello [there]"] {
            XCTAssertEqual(StaffInbox.words(typed, fromSalon: false), typed)
        }
    }

    func testTimesAreTheSalons() {
        XCTAssertEqual(StaffInbox.listTime(ago(hours: 1), now: now), "09:05")
        XCTAssertEqual(StaffInbox.listTime(ago(hours: 24), now: now), "Mon")
        XCTAssertEqual(StaffInbox.listTime(ago(hours: 24 * 10), now: now), "19 Dec")
        XCTAssertEqual(StaffInbox.messageTime(ago(hours: 1), now: now), "09:05")
        XCTAssertEqual(StaffInbox.messageTime(ago(hours: 24), now: now), "Mon 10:05")
    }
}
