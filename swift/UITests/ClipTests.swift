import XCTest

/// What the docs' videos show. Each ends as it began, so it loops.
@MainActor
final class ClipTests: XCTestCase {
    func testSortable() {
        let app = XCUIApplication()
        app.launchArguments = ["-page", "sortable", "-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        func row(_ name: String) -> XCUIElement { app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", name + ",")).firstMatch }
        XCTAssert(row("Blinding Lights").waitForExistence(timeout: 30))
        // Rows are 44 with 6 between. Places are worked out once, so nothing waits on a look at the page.
        let corner = app.coordinate(withNormalizedOffset: .zero)
        let first = row("Blinding Lights").frame.midY
        func drag(_ from: Int, _ to: Int) {
            let start = corner.withOffset(CGVector(dx: 40, dy: first + CGFloat(from) * 50))
            let end = corner.withOffset(CGVector(dx: 40, dy: first + CGFloat(to) * 50))
            start.press(forDuration: 0.2, thenDragTo: end, withVelocity: XCUIGestureVelocity(220), thenHoldForDuration: 0.25)
        }
        sleep(4)
        drag(0, 2)
        drag(4, 0)
        drag(0, 4)
        drag(2, 0)
        sleep(4)
        XCTAssertEqual(row("Blinding Lights").value as? String, "1 of 5")
        XCTAssertEqual(row("After Hours").value as? String, "5 of 5")
    }
}
