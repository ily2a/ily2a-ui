import XCTest

/// Temporary: a file picked in Files, then the older components in a language that reads from the right, and with the phone turned.
/// It says and shows, and judges little.
@MainActor
final class LookTests: XCTestCase {
    private var app: XCUIApplication!
    private let right = ["-AppleTextDirection", "YES", "-NSForceRightToLeftWritingDirection", "YES"]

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

    /// Apple's own window, which nobody here has driven yet: it goes down the folders until it sees the file.
    func testAFiles() {
        open(["-clip", "files"])
        let place = app.buttons["One file"]
        XCTAssert(place.waitForExistence(timeout: 20))
        place.tap()
        XCTAssert(app.buttons["Files"].waitForExistence(timeout: 20))
        app.buttons["Files"].tap()
        sleep(6)
        keep("files-1")
        say("files 1")
        let file = app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Contract'")).firstMatch
        for (step, name) in ["Browse", "Browse", "On My iPhone", "ily2a"].enumerated() where !file.exists {
            let next = app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", name)).firstMatch
            if next.exists { next.tap() }
            sleep(3)
            keep("files-\(step + 2)")
            say("files \(step + 2), after \(name)")
        }
        if file.exists { file.tap() }
        sleep(4)
        keep("files-picked")
        say("files picked")
        XCTAssert(app.staticTexts["Read 5000 bytes"].waitForExistence(timeout: 20), "The file wasn't read")
        XCTAssertEqual(any("Contract.pdf").value as? String, "Uploaded")
    }

    func testBFacts() {
        open(["-clip", "facts"] + right)
        let square = any("dragged")
        XCTAssert(square.waitForExistence(timeout: 20))
        sleep(1)
        keep("rtl-facts")
        for name in ["plain", "offset", "position"] { print("LOOK \(name) \(any(name).frame)") }
        print("LOOK dragged before \(square.frame)")
        let start = square.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        start.press(forDuration: 0.1, thenDragTo: start.withOffset(CGVector(dx: 100, dy: 0)))
        sleep(1)
        print("LOOK dragged after \(square.frame)")
        keep("rtl-dragged")
    }

    func testCPlaces() {
        for fixed in ["NO", "YES"] {
            open(["-clip", "places", "-fixed", fixed, "-held", "YES"] + right)
            let role = app.buttons["Role"]
            XCTAssert(role.waitForExistence(timeout: 20))
            print("LOOK select field, fixed \(fixed): \(role.frame)")
            role.tap()
            let row = app.buttons["Engineer"]
            _ = row.waitForExistence(timeout: 20)
            sleep(1)
            print("LOOK select row, fixed \(fixed): \(row.frame)")
            keep("rtl-select-\(fixed)")
            app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.9)).tap()
            sleep(1)
            any("Small hills").tap()
            sleep(2)
            keep("rtl-zoom-\(fixed)")
        }
    }

    func testDTurned() {
        for (page, name) in [("date", "Delivery day"), ("select", "Role"), ("zoom", "A sun over hills"), ("menu", "File options")] {
            open(["-page", page])
            let first = any(name)
            guard first.waitForExistence(timeout: 20) else { continue }
            first.tap()
            sleep(1)
            XCUIDevice.shared.orientation = .landscapeLeft
            sleep(3)
            keep("turned-\(page)")
            XCUIDevice.shared.orientation = .portrait
            sleep(2)
            keep("turned-back-\(page)")
        }
    }
}
