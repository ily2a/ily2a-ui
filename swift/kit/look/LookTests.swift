import XCTest

/// Temporary: a file picked in Files, a panel closed again at once, and panels in a sheet. It says and shows, and judges little.
@MainActor
final class LookTests: XCTestCase {
    private var app: XCUIApplication!

    private func open(_ arguments: [String]) {
        app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"] + arguments
        app.launch()
    }

    private func keep(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    private func any(_ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    private func labels(_ element: any XCUIElementSnapshot) -> [String] {
        (element.label.isEmpty ? [] : [element.label]) + element.children.flatMap { labels($0) }
    }

    private func say(_ what: String) {
        let found = (try? app.snapshot()).map { labels($0) } ?? []
        print("LOOK \(what): \(found.joined(separator: " | ").replacingOccurrences(of: "\n", with: " ").prefix(3000))")
    }

    // MARK: Files

    private var paper: XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Contract'")).firstMatch
    }

    /// Goes down to On My iPhone in Apple's window, until it sees what it's after.
    private func walk(_ round: String, until found: () -> Bool) {
        sleep(6)
        keep("files-\(round)-0")
        say("files \(round)")
        for (step, name) in ["Browse", "Browse", "On My iPhone"].enumerated() where !found() {
            let next = app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", name)).firstMatch
            if next.exists { next.tap() }
            sleep(3)
            keep("files-\(round)-\(step + 1)")
            say("files \(round), after \(name)")
        }
    }

    private func pick(_ round: String) {
        app.buttons["One file"].tap()
        XCTAssert(app.buttons["Files"].waitForExistence(timeout: 20))
        app.buttons["Files"].tap()
        walk(round) { paper.exists }
    }

    func testAFiles() {
        open(["-clip", "files"])
        XCTAssert(app.buttons["One file"].waitForExistence(timeout: 20))
        pick("pick")
        if !paper.exists {
            // None there: it saves one with Apple's window, as a person would, and looks again.
            app.buttons["Cancel"].firstMatch.tap()
            sleep(2)
            app.buttons["Save one"].tap()
            let words = ["Move", "Save", "Export", "Copy", "Add", "Done"]
            let done = app.buttons.matching(NSPredicate(format: "label IN %@ AND enabled == YES", words)).firstMatch
            walk("save") { done.exists }
            if done.exists { done.tap() }
            sleep(4)
            keep("files-saved")
            say("files saved")
            pick("again")
        }
        if paper.exists { paper.tap() }
        sleep(4)
        keep("files-picked")
        say("files picked")
        XCTAssert(app.staticTexts["Read 5000 bytes"].waitForExistence(timeout: 20), "The file wasn't read")
        XCTAssertEqual(any("Contract.pdf").value as? String, "Uploaded")
    }

    // MARK: Panels

    func testBBlink() {
        for way in ["old", "new"] {
            open(["-clip", "blink", "-way", way])
            let said = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Done'")).firstMatch
            print("LOOK blink \(way): \(said.waitForExistence(timeout: 90) ? said.label : "never said")")
            keep("blink-\(way)")
        }
    }

    func testCSheet() {
        for tall in ["NO", "YES"] {
            open(["-clip", "sheet", "-tall", tall])
            XCTAssert(app.buttons["Show the sheet"].waitForExistence(timeout: 20))
            app.buttons["Show the sheet"].tap()
            let tip = app.buttons["Tip"]
            XCTAssert(tip.waitForExistence(timeout: 20))
            sleep(1)
            print("LOOK sheet, tall \(tall), button \(tip.frame)")
            tip.tap()
            _ = any("Its first line").waitForExistence(timeout: 20)
            sleep(1)
            print("LOOK sheet, tall \(tall), first line \(any("Its first line").frame)")
            keep("sheet-popover-\(tall)")
            for name in ["Delivery day", "Role"] {
                app.coordinate(withNormalizedOffset: CGVector(dx: 0.05, dy: 0.98)).tap()
                sleep(1)
                any(name).tap()
                sleep(1)
                keep("sheet-\(name.prefix(4))-\(tall)")
            }
        }
        open(["-clip", "sheet", "-open", "YES"])
        XCTAssert(app.buttons["Show the sheet"].waitForExistence(timeout: 20))
        app.buttons["Show the sheet"].tap()
        sleep(4)
        print("LOOK sheet, open by itself: \(any("Its first line").exists)")
        keep("sheet-itself")
    }
}
