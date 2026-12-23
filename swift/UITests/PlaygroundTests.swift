import XCTest

/// Opens each page, uses it, keeps a screenshot, and runs Apple's accessibility audit.
@MainActor
final class PlaygroundTests: XCTestCase {
    override func setUp() async throws {
        continueAfterFailure = true
    }

    private func open(_ page: String, _ arguments: [String] = []) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchArguments = ["-page", page] + arguments
        app.launch()
        return app
    }

    private func keep(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    private func audit(_ app: XCUIApplication, _ page: String) throws {
        try app.performAccessibilityAudit { issue in
            print("AUDIT \(page): \(issue.compactDescription) | \(issue.element?.debugDescription.prefix(160) ?? "no element")")
            return false
        }
    }

    func testHero() throws {
        let app = open("hero")
        sleep(5)
        keep("hero")
        try audit(app, "hero")
    }

    func testButton() throws {
        let app = open("button")
        XCTAssert(app.buttons["Primary"].waitForExistence(timeout: 20))
        keep("button")
        try audit(app, "button")
        app.buttons["Send message"].tap()
        sleep(1)
        keep("button-loading")
        XCTAssertFalse(app.buttons["Send message"].isEnabled)
        XCTAssertEqual(app.buttons["Send message"].value as? String, "Loading")
    }

    func testInput() throws {
        let app = open("input")
        let name = app.textFields["Name"]
        XCTAssert(name.waitForExistence(timeout: 20))
        keep("input")
        try audit(app, "input")
        name.tap()
        sleep(1)
        keep("input-focus")
        name.typeText("Ily")
        XCTAssertEqual(name.value as? String, "Ily")
        keep("input-filled")
    }

    func testToggle() throws {
        let app = open("toggle")
        let italic = app.switches["Italic"]
        XCTAssert(italic.waitForExistence(timeout: 20))
        keep("toggle")
        try audit(app, "toggle")
        XCTAssertEqual(italic.value as? String, "0")
        italic.tap()
        XCTAssertEqual(italic.value as? String, "1")
        app.buttons["Right"].tap()
        XCTAssert(app.buttons["Right"].isSelected)
        XCTAssertFalse(app.buttons["Left"].isSelected)
        sleep(1)
        keep("toggle-pressed")
    }

    func testDialog() throws {
        let app = open("dialog")
        XCTAssert(app.buttons["Rename project"].waitForExistence(timeout: 20))
        sleep(4)
        app.buttons["Rename project"].tap()
        XCTAssert(app.buttons["Save"].waitForExistence(timeout: 10))
        sleep(1)
        keep("dialog")
        try audit(app, "dialog")
        app.buttons["Close"].tap()
        XCTAssert(app.buttons["Save"].waitForNonExistence(timeout: 5))
    }

    func testTint() {
        for page in ["hero", "button", "toggle"] {
            _ = open(page, ["-tint", "YES"])
            sleep(4)
            keep("tint-\(page)")
        }
    }

    func testLargeText() {
        for page in ["hero", "button", "input", "toggle", "dialog"] {
            let app = open(page, ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXL"])
            sleep(3)
            if page == "dialog" {
                app.buttons["Rename project"].tap()
                sleep(2)
            }
            keep("large-\(page)")
        }
    }

    /// Run on its own, once the workflow has turned Reduce Motion on.
    func testReduceMotion() {
        _ = open("hero")
        sleep(4)
        let first = XCUIScreen.main.screenshot().image
        keep("still-hero")
        sleep(2)
        let second = XCUIScreen.main.screenshot().image
        // Below the status bar, whose clock moves.
        XCTAssertEqual(lower(first), lower(second), "The scene moves under Reduce Motion")
    }

    private func lower(_ image: UIImage) -> Data? {
        guard let whole = image.cgImage else { return nil }
        let half = CGRect(x: 0, y: whole.height / 4, width: whole.width, height: whole.height / 2)
        return whole.cropping(to: half).flatMap { UIImage(cgImage: $0).pngData() }
    }
}
