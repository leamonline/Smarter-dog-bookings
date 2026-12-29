import XCTest

/// In two columns a screen reader reads across both by height unless each column is its own
/// group. That put Sign out between two links on More, and ten time buttons between a dog's
/// service heading and its services on the booking screen. Those views are not compiled here,
/// so this reads their source: it shows the grouping is written, not how VoiceOver behaves.
///
/// The grouping is deliberately not in AdaptivePair. Tried there, it made decorations that are
/// hidden from screen readers reachable again on the booked screen.
final class ColumnReadingOrderTests: XCTestCase {
    private func source(_ file: String) throws -> String {
        try String(contentsOf: URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .deletingLastPathComponent().appendingPathComponent("SmarterDog/\(file)"), encoding: .utf8)
    }

    private func part(_ file: String, _ from: String, _ to: String) throws -> String {
        let text = try source(file)
        let start = try XCTUnwrap(text.range(of: from))
        let end = try XCTUnwrap(text.range(of: to, range: start.upperBound..<text.endIndex))
        return String(text[start.lowerBound..<end.lowerBound])
    }

    private let group = ".accessibilityElement(children: .contain)"

    func testEachColumnOfMoreIsAGroup() throws {
        XCTAssertTrue(try part("StaffRootView.swift", "func column<Content", "func notificationsSection").contains(group))
    }

    func testBothColumnsOfBookingAreGroups() throws {
        XCTAssertTrue(try part("BookGroomView.swift", "private var choices: some View", "private var pinsBar").contains(group))
        XCTAssertTrue(try part("BookGroomView.swift", "} second: {", ".padding(.bottom, 24)").contains(group))
    }

    /// Inside a group the title's underline showed up as an empty heading of its own.
    func testTheStepTitleIsOneHeading() throws {
        let title = try part("CustomerV2.swift", "struct StepTitle: View", "struct MascotBadge")
        XCTAssertTrue(title.contains(".accessibilityElement(children: .ignore)"))
        XCTAssertTrue(title.contains(".accessibilityLabel(text)"))
    }
}
