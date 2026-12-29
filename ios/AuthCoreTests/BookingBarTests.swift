import XCTest

/// The booking bar and its button are SwiftUI, which this package does not compile. These
/// read the sources so that large text cannot quietly be cut off again. They are not a
/// layout test: that still needs the app on a screen.
final class BookingBarTests: XCTestCase {
    private func declaration(_ start: String, to end: String, in file: String) throws -> String {
        let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .deletingLastPathComponent().appendingPathComponent("SmarterDog/\(file)")
        let source = try String(contentsOf: url, encoding: .utf8)
        let from = try XCTUnwrap(source.range(of: start), start)
        let until = try XCTUnwrap(source.range(of: end, range: from.upperBound..<source.endIndex), end)
        return String(source[from.lowerBound..<until.lowerBound])
    }

    /// Full height always, so no line is truncated and the pin rule measures the real height.
    func testBookingBarTakesItsFullHeight() throws {
        let bar = try declaration("private var bar: some View", to: "private var moveTitle", in: "BookGroomView.swift")
        XCTAssertTrue(bar.contains(".fixedSize(horizontal: false, vertical: true)\n        .padding(.horizontal, V2Space.side)"))
    }

    func testBookingBarShowsTheFullDateAndTime() throws {
        let bar = try declaration("private var bar: some View", to: "private var moveTitle", in: "BookGroomView.swift")
        XCTAssertTrue(bar.contains("Text(summary.whenText)"))
    }

    func testPrimaryButtonGrowsAroundItsLabel() throws {
        let button = try declaration("struct V2PrimaryButton", to: "private struct YellowPressStyle", in: "CustomerV2.swift")
        XCTAssertTrue(button.contains(".fixedSize(horizontal: false, vertical: true)"))
        XCTAssertTrue(button.contains(".padding(.horizontal, 20)"))
        XCTAssertFalse(button.contains("Capsule()"), "a tall capsule cuts into the label")
    }

    func testTheReadyLineWrapsInFull() throws {
        let facts = try declaration("private var facts: some View", to: "private var reminderCard", in: "BookedView.swift")
        let line = try XCTUnwrap(facts.range(of: "Ready around "))
        XCTAssertTrue(facts[line.upperBound...].contains(".fixedSize(horizontal: false, vertical: true)"))
    }
}
