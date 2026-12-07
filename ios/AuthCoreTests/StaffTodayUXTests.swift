import XCTest
@testable import AuthCore

/// The staff Today header, the faded Cancelled card and the "Didn't show" warning:
/// the parts of the screen's design that can be checked without drawing it.
final class StaffTodayUXTests: XCTestCase {
    // MARK: - The calendar tile and header

    func testTileShowsWeekdayDayAndMonth() throws {
        let parts = try XCTUnwrap(StaffDaySelector.tileParts("2026-12-02"))
        XCTAssertEqual(parts.weekday, "WED")
        XCTAssertEqual(parts.day, "2")
        XCTAssertEqual(parts.month, "DEC")
    }

    func testTileForAnUnreadableDateIsNil() {
        XCTAssertNil(StaffDaySelector.tileParts("not-a-date"))
    }

    func testHeaderWordsSayTodayOnlyOnToday() {
        XCTAssertEqual(StaffDaySelector.headerDateText("2026-12-02", isToday: false), "Wednesday 2 December")
        XCTAssertEqual(StaffDaySelector.headerDateText("2026-12-02", isToday: true), "Today · Wednesday 2 December")
    }

    func testThePickerRoundTripsEveryKindOfDay() {
        // Clock changes, month ends, new year, leap day: none may move the day.
        for iso in ["2026-03-29", "2026-10-25", "2026-11-30", "2026-12-31", "2027-01-01", "2028-02-29"] {
            XCTAssertEqual(StaffDaySelector.iso(fromPickerDate: StaffDaySelector.pickerDate(iso)), iso, iso)
        }
    }

    func testAPickerDateIsNoonSoNoTimeZoneCanMoveIt() {
        var utc = Calendar(identifier: .gregorian)
        utc.timeZone = TimeZone(secondsFromGMT: 0)!
        let parts = utc.dateComponents([.hour], from: StaffDaySelector.pickerDate("2026-12-02"))
        XCTAssertEqual(parts.hour, 12)
    }

    // MARK: - A faded Cancelled card stays readable

    func testAFadedCancelledCardKeepsItsTextAboveAA() throws {
        let opacity = StaffStatusPalette.cancelledCardOpacity
        XCTAssertLessThan(opacity, 1, "still faded, or the card would not read as set aside")

        let tone = try XCTUnwrap(StaffStatusPalette.tones["cancelled"])
        // The page behind the card. The app is light only (see StaffStatusPalette).
        let page = try XCTUnwrap(StaffStatusPalette.rgb("#F7EFE6"))
        let tint = blend(try XCTUnwrap(StaffStatusPalette.rgb(tone.tint)), over: page, opacity)
        let ink = blend(try XCTUnwrap(StaffStatusPalette.rgb(tone.ink)), over: page, opacity)
        let meta = blend(try XCTUnwrap(StaffStatusPalette.rgb(tone.meta)), over: page, opacity)

        XCTAssertGreaterThanOrEqual(contrast(ink, tint), 4.5, "dog name and time")
        XCTAssertGreaterThanOrEqual(contrast(meta, tint), 4.5, "breed, service and owner")
    }

    // MARK: - "Didn't show" says what Undo cannot do

    func testTheDidntShowWarningNamesTheDepositRuleAndUndo() {
        let message = StaffDidntShowWarning.message
        XCTAssertTrue(message.contains("Two no-shows in 12 months"), message)
        XCTAssertTrue(message.contains("Undo"), message)
    }

    // MARK: - WCAG contrast

    private typealias RGB = (red: Double, green: Double, blue: Double)

    private func blend(_ colour: RGB, over background: RGB, _ opacity: Double) -> RGB {
        (
            colour.red * opacity + background.red * (1 - opacity),
            colour.green * opacity + background.green * (1 - opacity),
            colour.blue * opacity + background.blue * (1 - opacity)
        )
    }

    private func luminance(_ colour: RGB) -> Double {
        func linear(_ value: Double) -> Double {
            value <= 0.03928 ? value / 12.92 : pow((value + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * linear(colour.red) + 0.7152 * linear(colour.green) + 0.0722 * linear(colour.blue)
    }

    private func contrast(_ a: RGB, _ b: RGB) -> Double {
        let (high, low) = (max(luminance(a), luminance(b)), min(luminance(a), luminance(b)))
        return (high + 0.05) / (low + 0.05)
    }
}
