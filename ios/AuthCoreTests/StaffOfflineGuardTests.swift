import XCTest
@testable import AuthCore

/// What has to hold before staff screens are opened on made-up data. The behaviour tests run
/// the real models. The source tests cover SwiftUI and Supabase files this package does not
/// compile, so they prove how the code is written, not what a running app does.
final class StaffOfflineGuardTests: XCTestCase {
    private var app: URL {
        URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .deletingLastPathComponent().appendingPathComponent("SmarterDog")
    }

    private func source(_ file: String) throws -> String {
        try String(contentsOf: app.appendingPathComponent(file), encoding: .utf8)
    }

    // MARK: Behaviour

    @MainActor
    func testATodayModelGivenNoTerminalCannotSendAPayment() async {
        let client = ReadOnlyClient()
        let model = StaffTodayModel(client: client)
        await model.load()
        await model.checkTerminal()
        await model.refreshTerminal()
        XCTAssertNil(model.terminal)
        XCTAssertFalse(model.usesTerminal)
    }

    /// A client that does not opt in gets no writes and no messaging.
    func testOmittedClientAbilitiesAreOff() async {
        let client = ReadOnlyClient()
        XCTAssertFalse(client.supportsWrites)
        XCTAssertFalse(client.supportsMessaging)
    }

    @MainActor
    func testTheCollectionSheetDoesNotMessageWithoutAClientThatCan() async {
        let prompt = StaffCollectionPrompt(bookingId: "b1", date: "2026-11-24", ownerId: "h1", readyDogNames: ["Bella"])
        let recipient = StaffCollectionRecipient(
            id: "h1", displayName: "Sam", relationship: "Owner", isOwner: true,
            contact: StaffCollectionContact(id: "h1", name: "Sam", phone: "07700 900101"),
            route: .blocked(reason: "test"))
        for client in [nil, ReadOnlyClient()] as [ReadOnlyClient?] {
            let model = StaffCollectionNoticeModel(prompt: prompt, client: client)
            await model.chooseSendMessage()
            guard case .unavailable = model.contactsState else { return XCTFail("\(model.contactsState)") }
            await model.send(to: recipient)
            XCTAssertEqual(model.sendFeedback?.isError, true)
            XCTAssertEqual(client?.messagingCalls ?? 0, 0)
        }
    }

    // MARK: Source

    func testEveryLiveClientComesFromTheGatedOne() throws {
        let gate = try source("SalonClient.swift")
        XCTAssertTrue(gate.contains("guard !OfflineSample.isActive, !SupabaseConfig.isPlaceholder"))
        var found = 0
        for file in try FileManager.default.contentsOfDirectory(at: app, includingPropertiesForKeys: nil)
        where file.pathExtension == "swift" && file.lastPathComponent != "SalonClient.swift" {
            for line in try String(contentsOf: file, encoding: .utf8).split(separator: "\n")
            where line.contains("static let shared") || line.contains("static var shared") {
                found += 1
                XCTAssertTrue(line.contains("SalonClient.shared.map"), "\(file.lastPathComponent): \(line)")
            }
        }
        XCTAssertGreaterThanOrEqual(found, 8)
    }

    func testSampleStaffLaunchesPassOnlyMadeUpDataAndNoPushOrTerminal() throws {
        let entry = try source("SmarterDogApp.swift")
        let from = try XCTUnwrap(entry.range(of: "contains(\"-sampleStaffToday\")"))
        let to = try XCTUnwrap(entry.range(of: "contains(\"-liveStaffToday\")"))
        let branches = String(entry[from.lowerBound..<to.lowerBound])
        XCTAssertEqual(branches.components(separatedBy: "StaffTodayView(client: sample,").count, 3)
        XCTAssertEqual(branches.components(separatedBy: "StaffDiaryView(client: sample,").count, 3)
        for forbidden in ["pushDelegate", "terminal:", "Supabase", "connected()"] {
            XCTAssertFalse(branches.contains(forbidden), forbidden)
        }
        let sample = try XCTUnwrap(entry.range(of: "final class SampleStaffDayClient"))
        XCTAssertTrue(entry[sample.upperBound...].contains("let supportsMessaging = false"))
    }

    func testOfflineScreensDropLinksAndNeverAskAppleForAToken() throws {
        let entry = try source("SmarterDogApp.swift")
        XCTAssertTrue(entry.contains("""
        sampleOrDebugScreen
                            .environment(\\.openURL, OpenURLAction { _ in .discarded })
        """))
        let push = try source("AppPushDelegate.swift")
        XCTAssertTrue(push.contains("""
        guard !OfflineSample.isActive else { return }
                UIApplication.shared.registerForRemoteNotifications()
        """))
    }
}

private final class ReadOnlyClient: StaffDayClient, @unchecked Sendable {
    private(set) var messagingCalls = 0

    func loadDay(_ date: String) async throws -> StaffDayRead {
        StaffDayRead(bookings: [], dogs: [], humans: [], setting: nil)
    }

    func loadCollectionRecipients(ownerId: String) async throws -> [StaffCollectionRecipient] {
        messagingCalls += 1
        return []
    }

    func sendCollectionNotice(_ request: StaffCollectionSendRequest) async -> StaffCollectionSendOutcome {
        messagingCalls += 1
        return .unknown
    }
}
