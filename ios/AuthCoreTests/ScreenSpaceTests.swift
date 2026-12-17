#if canImport(CoreGraphics)
import CoreGraphics
#endif
import XCTest
@testable import AuthCore

final class ScreenSpaceTests: XCTestCase {
    private let size = CGSize(width: 900, height: 660)
    private let fold = CGRect(x: 470, y: -10, width: 50, height: 700)

    func testOffCentreDivisionAndCamera() {
        let camera = CGRect(x: 790, y: -4, width: 68, height: 36)
        let space = ScreenSpace(size: size, obstacles: [camera, fold], canPair: true, minimumColumn: 320)
        XCTAssertEqual(space.columns.count, 2)
        XCTAssertEqual(space.columns.first?.maxX, fold.minX)
        XCTAssertEqual(space.columns.last?.minX, fold.maxX)
        for pane in space.columns {
            XCTAssertTrue(pane.intersection(camera).isEmpty)
            XCTAssertTrue(pane.intersection(fold).isEmpty)
        }
    }

    func testSinglePaneAndLargeTypeUseLargerSide() {
        for pair in [false, true] {
            let space = ScreenSpace(size: size, obstacles: [fold], canPair: pair, minimumColumn: 420)
            XCTAssertTrue(space.columns.isEmpty)
            XCTAssertEqual(space.bounds.width, 470)
        }
    }

    func testNarrowSplitViewDoesNotInventAHinge() {
        let window = CGSize(width: 410, height: 640)
        let space = ScreenSpace(size: window, obstacles: [fold], canPair: true, minimumColumn: 320)
        XCTAssertTrue(space.columns.isEmpty)
        XCTAssertEqual(space.bounds.size, window)
    }

    func testSeatedControlsStayBelowDivision() {
        let cut = CGRect(x: -4, y: 420, width: 720, height: 60)
        let space = ScreenSpace(size: CGSize(width: 680, height: 880), obstacles: [cut],
                                canPair: true, minimumColumn: 320)
        XCTAssertEqual(space.upper?.maxY, cut.minY)
        XCTAssertEqual(space.bounds.minY, cut.maxY)
        XCTAssertTrue(space.columns.isEmpty)
    }

    func testUnobstructedWideWindowRequiresEligibleSizeClass() {
        for pair in [false, true] {
            let space = ScreenSpace(size: size, obstacles: [], canPair: pair, minimumColumn: 320)
            XCTAssertEqual(space.columns.count, pair ? 2 : 0)
            XCTAssertEqual(space.bounds.size, size)
        }
    }
}
