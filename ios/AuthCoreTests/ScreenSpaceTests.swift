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

    /// At the largest text the column width grows past half a screen. That must not stop a
    /// half-folded phone using both halves: each half scrolls, so it only needs enough height.
    func testLargestTextStillUsesBothHalvesOfAFoldedScreen() {
        let size = CGSize(width: 924, height: 1314)
        let cut = CGRect(x: 0, y: 640, width: 924, height: 40)
        let space = ScreenSpace(size: size, obstacles: [cut], canPair: true, minimumColumn: 900)
        XCTAssertEqual(space.upper?.maxY, cut.minY)
        XCTAssertEqual(space.bounds.minY, cut.maxY)
        XCTAssertTrue(space.columns.isEmpty)
    }

    func testAShortSliverAboveTheFoldIsNotGivenItsOwnPane() {
        let cut = CGRect(x: 0, y: 200, width: 924, height: 40)
        let space = ScreenSpace(size: CGSize(width: 924, height: 900), obstacles: [cut],
                                canPair: true, minimumColumn: 320)
        XCTAssertNil(space.upper)
        XCTAssertEqual(space.bounds.minY, cut.maxY)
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

    func testActionBarStaysPinnedOnlyWhileItLeavesHalfTheHeight() {
        XCTAssertTrue(ScreenSpace.pinsActionBar(barHeight: 110, available: 430))
        XCTAssertTrue(ScreenSpace.pinsActionBar(barHeight: 215, available: 430))
        XCTAssertFalse(ScreenSpace.pinsActionBar(barHeight: 260, available: 430))
        XCTAssertTrue(ScreenSpace.pinsActionBar(barHeight: 260, available: 870))
        // Before either has been measured the bar keeps its usual place.
        XCTAssertTrue(ScreenSpace.pinsActionBar(barHeight: 0, available: 0))
        XCTAssertTrue(ScreenSpace.pinsActionBar(barHeight: 110, available: 0))
    }

    func testHeadingLeadsOnlyWhenThePictureBlockDoesNotFit() {
        XCTAssertFalse(ScreenSpace.leadsWithHeading(heroHeight: 290, available: 700))
        XCTAssertFalse(ScreenSpace.leadsWithHeading(heroHeight: 290, available: 290))
        XCTAssertTrue(ScreenSpace.leadsWithHeading(heroHeight: 290, available: 230))
        // Before either has been measured the usual order stays.
        XCTAssertFalse(ScreenSpace.leadsWithHeading(heroHeight: 290, available: 0))
    }
}
