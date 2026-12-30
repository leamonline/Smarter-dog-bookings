import XCTest
@testable import AuthCore

final class OfflineSampleTests: XCTestCase {
    func testEverySampleLaunchArgumentIsOffline() {
        for argument in ["-sampleHome", "-sampleBooking", "-sampleBookGroom", "-sampleBookedGroup",
                         "-sampleBooked", "-sampleCancellation", "-sampleStaffToday",
                         "-sampleStaffDiary", "-samplePreset", "-sampleMistyped"] {
            XCTAssertTrue(OfflineSample.requested(by: ["SmarterDog", argument]), argument)
        }
    }

    func testOrdinaryAndStagingLaunchesAreNotForcedOffline() {
        XCTAssertFalse(OfflineSample.requested(by: ["SmarterDog"]))
        XCTAssertFalse(OfflineSample.requested(by: ["SmarterDog", "-liveBooking"]))
        XCTAssertFalse(OfflineSample.requested(by: ["SmarterDog", "-liveStaffToday"]))
    }

    func testOnlyAnOfflineBundleIdentifierIsAnIsolatedBuild() {
        XCTAssertTrue(OfflineSample.isolatedBuild("uk.co.smarterdog.app.offline"))
        XCTAssertFalse(OfflineSample.isolatedBuild("uk.co.smarterdog.app"))
        XCTAssertFalse(OfflineSample.isolatedBuild(nil))
    }

    func testAnIsolatedBuildOpenedFromItsIconShowsTheSampleDiary() {
        let offline = "uk.co.smarterdog.app.offline"
        XCTAssertTrue(OfflineSample.opensStaffDiary(["SmarterDog"], bundleIdentifier: offline))
        XCTAssertFalse(OfflineSample.opensStaffDiary(["SmarterDog", "-sampleHome"], bundleIdentifier: offline))
        XCTAssertFalse(OfflineSample.opensStaffDiary(["SmarterDog"], bundleIdentifier: "uk.co.smarterdog.app"))
        XCTAssertTrue(OfflineSample.opensStaffDiary(
            ["SmarterDog", "-sampleStaffDiary"], bundleIdentifier: "uk.co.smarterdog.app"))
    }

    /// The gates only hold while each outward door has one place to go through.
    func testOutwardDoorsStayInTheirGatedPlaces() throws {
        let app = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .deletingLastPathComponent().appendingPathComponent("SmarterDog")
        let files = try FileManager.default.contentsOfDirectory(at: app, includingPropertiesForKeys: nil)
            .filter { $0.pathExtension == "swift" }
        XCTAssertFalse(files.isEmpty)

        func uses(_ needle: String) throws -> [String] {
            try files.flatMap { file in
                let count = try String(contentsOf: file, encoding: .utf8).components(separatedBy: needle).count - 1
                return Array(repeating: file.lastPathComponent, count: count)
            }.sorted()
        }

        XCTAssertEqual(try uses("SupabaseClient("), ["SalonClient.swift"])
        XCTAssertEqual(try uses("registerForRemoteNotifications()"), ["AppPushDelegate.swift"])
        XCTAssertEqual(try uses("WKWebView("), ["SecurityCheckView.swift"])
        XCTAssertEqual(try uses("URLSession."), ["SupabaseBookingClient.swift"])
        XCTAssertEqual(try uses("UIApplication.shared.open("), [])
        XCTAssertEqual(try uses("EKEventEditViewController()"), ["CalendarEventSheet.swift"])
        XCTAssertEqual(try uses("CalendarAddSheet("), ["CalendarEventSheet.swift"])
    }

    /// Adding to the calendar writes to the device, so the one way in is shut for sample screens
    /// and open otherwise: the condition asks only whether this is a sample.
    func testSampleScreensOfferNoCalendarSheet() throws {
        let file = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .deletingLastPathComponent().appendingPathComponent("SmarterDog/CalendarEventSheet.swift")
        let source = try String(contentsOf: file, encoding: .utf8)
        let link = try XCTUnwrap(source.components(separatedBy: "struct AddToCalendarLink").last)
        XCTAssertTrue(link.contains("if !OfflineSample.isActive, let range = VisitTiming.interval("))
    }
}
