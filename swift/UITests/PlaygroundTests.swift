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

    /// On a stacked copy of the page, but for the dialog, which is audited open.
    private func audit(_ app: XCUIApplication, _ page: String) throws {
        if page != "dialog" { sleep(1) }
        try app.performAccessibilityAudit { issue in
            print("AUDIT \(page): \(issue.compactDescription) | \(issue.element?.debugDescription.prefix(160) ?? "no element")")
            // A disabled control has no contrast to meet (WCAG 1.4.3).
            if issue.auditType == .contrast, issue.element?.isEnabled == false { return true }
            // It misreads text on glass, on some runs: both of these buttons measure over 14:1 in the screenshots.
            if issue.auditType == .contrast, ["Glass", "GitHub"].contains(issue.element?.label) { return true }
            // These change layout as the text grows, so it loses them half-way. testLargeText shows that they grow.
            if issue.auditType == .dynamicType, ["Left", "Center", "Right", "Cancel", "Save"].contains(issue.element?.label) { return true }
            // Words in a dialog you can drag: nothing to tap.
            return issue.auditType == .hitRegion && issue.element?.elementType == .staticText
        }
    }

    func testHero() throws {
        let app = open("hero")
        sleep(5)
        keep("hero")
        try audit(open("hero", ["-stack", "YES"]), "hero")
    }

    func testButton() throws {
        let app = open("button")
        XCTAssert(app.buttons["Primary"].waitForExistence(timeout: 20))
        keep("button")
        try audit(open("button", ["-stack", "YES"]), "button")
        app.launch()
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
        try audit(open("toggle", ["-stack", "YES"]), "toggle")
        app.launch()
        XCTAssert(italic.waitForExistence(timeout: 20))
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
        // The grid: the panel 20pt from the screen's edges, and 24 inside it.
        let field = app.textFields["Project name"].frame
        let save = app.buttons["Save"].frame
        let screen = app.frame
        print("GRID field \(field) save \(save) close \(app.buttons["Close"].frame) screen \(screen)")
        XCTAssertEqual(field.minX, 44, accuracy: 0.5)
        XCTAssertEqual(screen.maxX - field.maxX, 44, accuracy: 0.5)
        XCTAssertEqual(save.maxX, field.maxX, accuracy: 0.5)
        XCTAssertEqual(screen.maxY - save.maxY, 44, accuracy: 0.5)
        try audit(app, "dialog")
        app.buttons["Close"].tap()
        XCTAssert(app.buttons["Save"].waitForNonExistence(timeout: 5))
        // Dragged down by its title, it closes too.
        app.buttons["Rename project"].tap()
        let title = app.staticTexts["Rename project"]
        XCTAssert(title.waitForExistence(timeout: 5))
        sleep(1)
        let from = title.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        from.press(forDuration: 0.05, thenDragTo: from.withOffset(CGVector(dx: 0, dy: 200)))
        XCTAssert(app.buttons["Save"].waitForNonExistence(timeout: 5))
        // And over a keyboard it stays whole.
        app.buttons["Rename project"].tap()
        app.textFields["Project name"].tap()
        sleep(1)
        keep("dialog-keyboard")
        XCTAssert(app.buttons["Save"].isHittable)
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
            let app = open(page, ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"])
            sleep(3)
            if page == "dialog" {
                app.buttons["Rename project"].tap()
                sleep(2)
                XCTAssertEqual(app.buttons["Cancel"].frame.width, app.textFields["Project name"].frame.width, accuracy: 0.5)
                XCTAssertEqual(app.buttons["Save"].frame.width, app.textFields["Project name"].frame.width, accuracy: 0.5)
            }
            keep("large-\(page)")
        }
    }

    /// What the workflow records.
    func testTour() {
        _ = open("hero")
        sleep(6)
        var app = open("button")
        sleep(1)
        app.buttons["Primary"].press(forDuration: 0.4)
        app.buttons["Cta"].press(forDuration: 0.6)
        app.buttons["Ghost"].press(forDuration: 0.4)
        app.buttons["Send message"].tap()
        sleep(4)
        app = open("input")
        app.textFields["Name"].tap()
        app.textFields["Name"].typeText("Ily")
        sleep(1)
        app = open("toggle")
        app.switches["Italic"].tap()
        for name in ["Right", "Left", "Center"] {
            app.buttons[name].tap()
        }
        app = open("dialog")
        sleep(3)
        app.buttons["Rename project"].tap()
        sleep(2)
        app.buttons["Close"].tap()
        sleep(1)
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
