import XCTest

/// More splits into two columns on a wide or half-folded screen, so nothing sits across the
/// fold. The view is not compiled here, so this reads its source. It is not a layout test.
final class StaffMoreLayoutTests: XCTestCase {
    func testMorePairsTheLinksWithTheAccount() throws {
        let file = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .deletingLastPathComponent().appendingPathComponent("SmarterDog/StaffRootView.swift")
        let source = try String(contentsOf: file, encoding: .utf8)
        let from = try XCTUnwrap(source.range(of: "struct StaffMoreView: View"))
        let view = String(source[from.lowerBound...])
        for needed in ["AdaptivePair(", "} second: {", ".adaptiveScreen(paired: true) {", "UpperPaneReader", "ReadingScroll"] {
            XCTAssertTrue(view.contains(needed), needed)
        }
    }
}
