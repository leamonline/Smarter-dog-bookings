import XCTest
@testable import AuthCore

@MainActor
final class AccountDeletionTests: XCTestCase {
    private actor Outbox {
        var sent: [String] = []
        func add(_ body: String) { sent.append(body) }
    }

    private struct Refused: Error {}

    func testSendsTheRequestOnce() async {
        let outbox = Outbox()
        let model = AccountDeletionModel()
        await model.request(using: { await outbox.add($0) })
        await model.request(using: { await outbox.add($0) })
        let sent = await outbox.sent
        XCTAssertEqual(sent, [AccountDeletion.requestMessage])
        XCTAssertEqual(model.state, .sent)
        XCTAssertFalse(model.canRequest)
    }

    func testAFailedSendCanBeTriedAgain() async {
        let model = AccountDeletionModel()
        await model.request(using: { _ in throw Refused() })
        XCTAssertEqual(model.state, .failed)
        XCTAssertTrue(model.canRequest)
        await model.request(using: { _ in })
        XCTAssertEqual(model.state, .sent)
    }

    func testNoServerCountsAsAFailure() async {
        let model = AccountDeletionModel()
        await model.request(using: nil)
        XCTAssertEqual(model.state, .failed)
    }
}
