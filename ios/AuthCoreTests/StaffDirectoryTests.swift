import XCTest
@testable import AuthCore

final class StaffDirectoryTests: XCTestCase {
    func testAPageDecodesTheSearchReply() throws {
        let json = """
        {"rows":[{"id":"d1","name":"Biscuit","breed":"Pug","size":"small","alerts":["Nervous"," "],
          "groom_notes":"Short all over","is_pregnant":true,"human_id":"h1",
          "owner_name":"Sam","owner_surname":"Example","owner_phone":"07700 900101","vet":"ignored"}],
         "total":61,"letters":["B"]}
        """
        let page = try JSONDecoder().decode(StaffDirectoryPage<StaffDirectoryDog>.self, from: Data(json.utf8))
        XCTAssertEqual(page.total, 61)
        let dog = try XCTUnwrap(page.rows.first)
        XCTAssertEqual(dog.warnings, ["Pregnant", "Nervous"])
        XCTAssertEqual(dog.owner?.fullName, "Sam Example")
        XCTAssertEqual(dog.owner?.id, "h1")
    }

    func testPhoneLinksKeepDigitsAndALeadingPlusOnly() {
        let customer = StaffDirectoryCustomer(id: "h1", name: "Sam", phone: "+44 (0)7700 900101")
        XCTAssertEqual(customer.phoneURL(scheme: "tel")?.absoluteString, "tel:+4407700900101")
        XCTAssertNil(StaffDirectoryCustomer(id: "h2", phone: "ask Jo").phoneURL(scheme: "tel"))
        XCTAssertEqual(StaffDirectoryCustomer(id: "h3").fullName, "No name recorded")
    }

    @MainActor
    func testAFailedSearchIsNeverAnEmptyList() async {
        let client = StubDirectory()
        client.fails = true
        let model = StaffDirectoryModel(client: client)
        await model.load()
        XCTAssertEqual(model.state, .failed)
        let none = StaffDirectoryModel(client: nil)
        await none.load()
        XCTAssertEqual(none.state, .failed)
    }

    @MainActor
    func testAFailedNewSearchDropsTheOldResults() async {
        let client = StubDirectory()
        let model = StaffDirectoryModel(client: client)
        await model.load()
        client.fails = true
        model.search = "zed"
        await model.load()
        XCTAssertEqual(model.state, .failed)
        XCTAssertTrue(model.dogs.isEmpty)
    }

    @MainActor
    func testMorePagesAppendAndAFailureKeepsWhatIsThere() async {
        let client = StubDirectory()
        client.total = 3
        let model = StaffDirectoryModel(client: client, pageSize: 2)
        await model.load()
        XCTAssertTrue(model.hasMore)
        client.fails = true
        await model.loadMore()
        XCTAssertTrue(model.moreFailed)
        XCTAssertEqual(model.dogs.map(\.id), ["d0", "d1"])
        client.fails = false
        await model.loadMore()
        XCTAssertEqual(model.dogs.map(\.id), ["d0", "d1", "d2"])
        XCTAssertFalse(model.hasMore)
        XCTAssertFalse(model.moreFailed)
    }

    @MainActor
    func testReturningToTheSameSearchDoesNotReadAgainUnlessAsked() async {
        let client = StubDirectory()
        let model = StaffDirectoryModel(client: client)
        await model.load()
        await model.load()
        XCTAssertEqual(client.reads, 1)
        await model.load(force: true)
        XCTAssertEqual(client.reads, 2)
        model.section = .customers
        await model.load()
        XCTAssertEqual(client.reads, 3)
        XCTAssertEqual(model.customers.map(\.id), ["h0"])
    }

    @MainActor
    func testAnOwnersDogsAreNilWhenTheReadFails() async {
        let client = StubDirectory()
        let model = StaffDirectoryModel(client: client)
        let found = await model.dogs(ownedBy: "h1")
        XCTAssertEqual(found?.count, 1)
        client.fails = true
        let failed = await model.dogs(ownedBy: "h1")
        XCTAssertNil(failed)
    }
}

private final class StubDirectory: StaffDirectoryClient, @unchecked Sendable {
    struct Failure: Error {}
    var fails = false
    var total = 1
    private(set) var reads = 0

    private func dog(_ n: Int) -> StaffDirectoryDog { StaffDirectoryDog(id: "d\(n)", human_id: "h1") }

    func searchDogs(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryDog> {
        reads += 1
        if fails { throw Failure() }
        return StaffDirectoryPage(rows: (offset..<min(offset + limit, total)).map(dog), total: total)
    }

    func searchCustomers(_ term: String, limit: Int, offset: Int) async throws -> StaffDirectoryPage<StaffDirectoryCustomer> {
        reads += 1
        if fails { throw Failure() }
        return StaffDirectoryPage(rows: [StaffDirectoryCustomer(id: "h0")], total: 1)
    }

    func dogs(ownedBy ownerId: String) async throws -> [StaffDirectoryDog] {
        if fails { throw Failure() }
        return [dog(0)]
    }
}
