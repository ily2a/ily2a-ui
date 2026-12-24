import XCTest

/// Temporary: uses the File upload as its docs video shows it, and sends that end soon.
@MainActor
final class ThreeClipTests: XCTestCase {
    private var app: XCUIApplication!

    private func open(_ clip: String) {
        app = XCUIApplication()
        app.launchArguments = ["-clip", clip, "-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        rest(3.5)
    }

    private func rest(_ seconds: Double) { usleep(UInt32(seconds * 1_000_000)) }

    private func any(_ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    private func point(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y))
    }

    private func at(_ element: XCUIElement) -> XCUICoordinate {
        XCTAssert(element.waitForExistence(timeout: 20), "\(element) isn't there")
        let frame = element.frame
        return point(frame.midX, frame.midY)
    }

    /// As long as a finger's, so the button is seen going in.
    private func press(_ place: XCUICoordinate) { place.press(forDuration: 0.2) }

    func testUpload() {
        open("upload")
        point(200, 780).tap()
        let again = app.buttons["Try again: Hills.png"]
        XCTAssert(again.waitForExistence(timeout: 20))
        rest(1.4)
        press(at(again))
        expectation(for: NSPredicate(format: "value == 'Uploaded'"), evaluatedWith: any("Hills.png"))
        waitForExpectations(timeout: 30)
        rest(1.2)
        press(at(app.buttons["Remove Hills.png"]))
        rest(0.8)
        press(at(app.buttons["Remove Kiss Land.pdf"]))
        rest(2)
    }

    /// Not for the docs: three rounds.
    func testQuick() {
        open("quick")
        for _ in 1...3 {
            point(200, 780).tap()
            rest(2.5)
            for name in ["A fails at 100.pdf", "B fails at 350.pdf", "C is in at 350.pdf"] {
                at(app.buttons["Remove \(name)"]).tap()
                rest(0.4)
            }
            rest(0.6)
        }
    }
}
