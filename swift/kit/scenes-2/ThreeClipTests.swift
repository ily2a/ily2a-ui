import XCTest

/// Temporary: uses each of the three as its docs video shows it, and leaves it as it found it.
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

    private func at(_ element: XCUIElement, _ x: CGFloat = 0.5, _ y: CGFloat = 0.5) -> XCUICoordinate {
        XCTAssert(element.waitForExistence(timeout: 20), "\(element) isn't there")
        let frame = element.frame
        return point(frame.minX + frame.width * x, frame.minY + frame.height * y)
    }

    func testPopover() {
        open("popover")
        let invite = at(app.buttons["Invite"]), settings = at(app.buttons["Notify me about"])
        invite.tap()
        rest(1)
        let email = at(app.textFields["Email"]), send = at(app.buttons["Send it"])
        email.tap()
        rest(0.8)
        for letter in "ada@ily2a.net" { app.typeText(String(letter)) }
        rest(0.7)
        send.tap()
        rest(1.6)
        settings.tap()
        rest(1)
        let releases = at(any("Releases"), 0.9)
        releases.tap()
        rest(0.9)
        releases.tap()
        rest(0.9)
        point(200, 700).tap()
        rest(2)
    }

    func testUpload() {
        open("upload")
        point(200, 780).tap()
        let again = app.buttons["Try again: Hills.png"]
        XCTAssert(again.waitForExistence(timeout: 20))
        rest(1.4)
        at(again).tap()
        expectation(for: NSPredicate(format: "value == 'Uploaded'"), evaluatedWith: any("Hills.png"))
        waitForExpectations(timeout: 30)
        rest(1.2)
        at(app.buttons["Remove Hills.png"]).tap()
        rest(0.8)
        at(app.buttons["Remove Kiss Land.pdf"]).tap()
        rest(2)
    }

    func testChart() {
        open("chart")
        let visits = any("Visits by month"), sources = any("Visits by source")
        let start = at(visits, 0.2, 0.6), search = at(sources, 0.76, 0.5), direct = at(sources, 0.45, 0.93)
        start.press(forDuration: 0.1, thenDragTo: at(visits, 0.95, 0.6), withVelocity: 90, thenHoldForDuration: 0.6)
        rest(1.2)
        search.tap()
        rest(1.5)
        direct.tap()
        XCTAssert((sources.value as? String ?? "").hasPrefix("Direct"), "It says \(sources.value ?? "nothing")")
        rest(1.2)
        direct.tap()
        rest(2)
    }
}
