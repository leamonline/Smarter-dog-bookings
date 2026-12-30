import XCTest

// UI tests over the made-up screens in `ios/SmarterDog/UITestFixtures.swift`. Every launch
// argument starts `-sample`, which keeps the app away from the salon's services.

@MainActor
private func launch(_ argument: String) -> XCUIApplication {
    precondition(argument.hasPrefix("-sample"), "Only offline sample modes may be launched")
    let app = XCUIApplication()
    app.launchArguments = [argument]
    app.launch()
    return app
}

@MainActor
private func keepScreenshot(of app: XCUIApplication, named name: String, in test: XCTestCase) {
    let attachment = XCTAttachment(screenshot: app.screenshot())
    attachment.name = name
    attachment.lifetime = .keepAlways
    test.add(attachment)
}

private let timeout: TimeInterval = 10

@MainActor
final class SignInUITests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        continueAfterFailure = false
        app = launch("-sampleSignIn")
    }

    private func enterPhone(_ number: String) {
        let field = app.textFields["Mobile number"]
        XCTAssertTrue(field.waitForExistence(timeout: timeout))
        field.tap()
        field.typeText(number)
        app.buttons["Sign in"].tap()
    }

    private func enterPassword(_ password: String) {
        let field = app.secureTextFields["Password"]
        XCTAssertTrue(field.waitForExistence(timeout: timeout))
        field.tap()
        field.typeText(password)
        app.buttons["Sign in"].tap()
    }

    func testRightPasswordOpensTheCustomerTabs() {
        enterPhone("07700900123")
        enterPassword("test-only-password")
        XCTAssertTrue(app.buttons["Messages"].waitForExistence(timeout: timeout))
        XCTAssertFalse(app.secureTextFields["Password"].exists)
        keepScreenshot(of: app, named: "signed-in", in: self)
    }

    func testWrongPasswordStaysOnSignInWithAMessage() {
        enterPhone("07700900123")
        enterPassword("not-the-password")
        let message = app.descendants(matching: .any).matching(
            NSPredicate(format: "label CONTAINS %@", "That number and password don't match")
        ).firstMatch
        XCTAssertTrue(message.waitForExistence(timeout: timeout))
        XCTAssertTrue(app.secureTextFields["Password"].exists)
        XCTAssertFalse(app.buttons["Messages"].exists)
    }

    func testUnknownNumberIsSentToJoinThePack() {
        enterPhone("07700900999")
        let message = app.staticTexts.matching(
            NSPredicate(format: "label CONTAINS %@", "We don't recognise")
        ).firstMatch
        XCTAssertTrue(message.waitForExistence(timeout: timeout))
        XCTAssertFalse(app.secureTextFields["Password"].exists)
    }
}

@MainActor
final class MessagingUITests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        continueAfterFailure = false
        app = launch("-sampleMessages")
        XCTAssertTrue(app.staticTexts["Sample reply from the salon"].waitForExistence(timeout: timeout))
    }

    private func send(_ text: String) {
        let field = app.textFields["Message Smarter Dog"]
        field.tap()
        field.typeText(text)
        app.buttons["Send"].tap()
    }

    func testSendingAddsABubbleAndClearsTheDraft() {
        XCTAssertFalse(app.buttons["Send"].isEnabled)
        send("Is Biscuit ready")
        XCTAssertTrue(app.staticTexts["Is Biscuit ready"].waitForExistence(timeout: timeout))
        XCTAssertFalse(app.buttons["Send"].isEnabled)
        keepScreenshot(of: app, named: "message-sent", in: self)
    }

    func testFailedSendKeepsTheDraftAndSaysSo() {
        send("Please fail")
        XCTAssertTrue(app.staticTexts["That message didn't send. Try again."].waitForExistence(timeout: timeout))
        XCTAssertEqual(app.textFields["Message Smarter Dog"].value as? String, "Please fail")
        XCTAssertFalse(app.staticTexts["Please fail"].exists)
    }
}

/// Moves the real hinge and checks where the Messages screen puts things. Needs an iPhone Duo
/// simulator. Elsewhere these tests are skipped, unless `SD_REQUIRE_HINGE` is 1, when they fail.
@MainActor
final class FoldPostureUITests: XCTestCase {
    private var app: XCUIApplication!

    // Radians. That 0 is closed and pi is flat is checked by the window width in the tests.
    private let closed: CGFloat = 0
    private let halfOpen: CGFloat = .pi * 130 / 180
    private let flat: CGFloat = .pi

    override func setUp() async throws {
        continueAfterFailure = false
        if XCUIDevice.shared.hinge == nil {
            if ProcessInfo.processInfo.environment["SD_REQUIRE_HINGE"] == "1" {
                XCTFail("This run requires an iPhone Duo, but the device has no hinge")
            }
            throw XCTSkip("No hinge on this device")
        }
        app = launch("-sampleMessages")
        XCTAssertTrue(bubble.waitForExistence(timeout: timeout))
    }

    override func tearDown() async throws {
        XCUIDevice.shared.hinge?.angle = flat
    }

    private var heading: XCUIElement { app.staticTexts["Usually replies during salon hours"] }
    private var bubble: XCUIElement { app.staticTexts["Sample reply from the salon"] }
    private var composer: XCUIElement { app.textFields["Message Smarter Dog"] }
    private var window: CGRect { app.windows.firstMatch.frame }

    private var isTwoColumns: Bool { heading.frame.maxX <= bubble.frame.minX }
    private var isOneColumn: Bool { heading.frame.maxY <= bubble.frame.minY }

    private func move(to angle: CGFloat) {
        XCUIDevice.shared.hinge?.angle = angle
    }

    private func eventually(_ condition: () -> Bool) async throws -> Bool {
        for _ in 0..<50 {
            if condition() { return true }
            try await Task.sleep(for: .milliseconds(200))
        }
        return condition()
    }

    func testFlatOpenUsesTwoColumnsAndClosedUsesOne() async throws {
        move(to: flat)
        let paired = try await eventually { isTwoColumns }
        XCTAssertTrue(paired, "Flat open should put the heading beside the thread")
        let openWidth = window.width
        keepScreenshot(of: app, named: "flat-open", in: self)

        move(to: closed)
        let stacked = try await eventually { window.width < openWidth && isOneColumn }
        XCTAssertTrue(stacked, "Closed should be narrower, with the heading above the thread")
        XCTAssertTrue(composer.isHittable)
        keepScreenshot(of: app, named: "closed", in: self)
    }

    /// Half open, the fold crosses the middle of the screen one way or the other. Nothing may
    /// cross it: either a column each side of an upright fold, or everything below a flat one
    /// or everything above it. A draft typed beforehand must survive the move.
    func testHalfOpenKeepsContentOffTheFoldAndKeepsTheDraft() async throws {
        move(to: flat)
        let paired = try await eventually { isTwoColumns }
        XCTAssertTrue(paired)
        composer.tap()
        composer.typeText("Draft kept")
        app.buttons["Done"].tap()

        move(to: halfOpen)
        let clear = try await eventually {
            let middle = CGPoint(x: window.midX, y: window.midY)
            let parts = [heading.frame, bubble.frame, composer.frame]
            let bookFold = heading.frame.maxX <= middle.x && bubble.frame.minX >= middle.x
                && composer.frame.minX >= middle.x
            let allBelow = parts.allSatisfy { $0.minY >= middle.y }
            let allAbove = parts.allSatisfy { $0.maxY <= middle.y }
            return bookFold || allBelow || allAbove
        }
        XCTAssertTrue(clear, "Half open, the heading, thread and message field should stay off the fold")
        XCTAssertEqual(composer.value as? String, "Draft kept")
        keepScreenshot(of: app, named: "half-open", in: self)
    }
}
