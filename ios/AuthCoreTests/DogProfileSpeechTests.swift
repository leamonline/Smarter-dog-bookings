import XCTest
@testable import AuthCore

/// The dog profile says its size chip and breed line as one item.
final class DogProfileSpeechTests: XCTestCase {
    private func dog(sizeLetter: String?) -> DogListItem {
        DogListItem(id: "d", name: "Pip", breed: "Border Terrier", sizeLetter: sizeLetter, sizeNote: nil,
                    draft: DogDraft(), photoPath: nil, sex: nil, groomPreference: nil, lastVisitText: nil)
    }

    func testAnUnsizedDogSaysItsSizeIsNotConfirmed() {
        XCTAssertEqual(dog(sizeLetter: nil).spokenFacts("Border Terrier"), "Size not confirmed, Border Terrier")
        XCTAssertEqual(dog(sizeLetter: nil).spokenFacts(""), "Size not confirmed")
    }

    func testASizedDogSaysOnlyItsLine() {
        XCTAssertEqual(dog(sizeLetter: "S").spokenFacts("Small border terrier"), "Small border terrier")
    }
}
