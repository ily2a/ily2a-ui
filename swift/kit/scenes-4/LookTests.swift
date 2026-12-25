import XCTest

/// Temporary: it says and shows, and judges nothing.
extension PlaygroundTests {
    private var fromRight: [String] { ["-AppleTextDirection", "YES", "-NSForceRightToLeftWritingDirection", "YES"] }

    private func start(_ arguments: [String], in language: String = "en", _ place: String = "en_US") -> XCUIApplication {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(\(language))", "-AppleLocale", place] + arguments
        app.launch()
        return app
    }

    private func wheels(_ app: XCUIApplication, _ what: String) {
        for wheel in app.pickerWheels.allElementsBoundByIndex { print("LOOK \(what): wheel \(wheel.value ?? "none") at \(wheel.frame)") }
    }

    /// Which way a turn goes, and where Apple's own wheels stand, in English and in Arabic.
    func testLookFacts() {
        for arabic in [false, true] {
            let name = arabic ? "arabic" : "english"
            let app = arabic ? start(["-clip", "facts"] + fromRight, in: "ar", "ar_EG") : start(["-clip", "facts"])
            sleep(3)
            keep("look-facts-\(name)")
            wheels(app, "Apple's, \(name)")
            app.buttons["Ours"].firstMatch.tap()
            sleep(2)
            keep("look-wheels-\(name)")
            wheels(app, "ours, \(name)")
        }
    }

    /// Where words stand when a renderer draws them, beside the same ones without.
    func testLookText() {
        for (clip, right) in [("text", false), ("text", true), ("textenv", false), ("textlong", false), ("textlong", true)] {
            let app = start(["-clip", clip] + (right ? fromRight : [])), name = "\(clip)-\(right ? "right" : "left")"
            sleep(3)
            keep("look-\(name)")
            let notes = app.staticTexts.matching(identifier: "notes").firstMatch
            for line in (notes.exists ? notes.label : "none, \(app.state.rawValue)").split(separator: "\n") { print("LOOK \(name) \(line)") }
        }
    }

    /// Which ways of opening a row on its third place hold.
    func testLookPlaces() {
        for right in [false, true] {
            let name = right ? "right" : "left", app = start(["-clip", "places"] + (right ? fromRight : []))
            func say(_ when: String) {
                keep("look-places-\(name)-\(when)")
                for kind in 0..<9 {
                    let line = app.staticTexts["place-\(kind)"].firstMatch
                    print("LOOK places \(name) \(when) \(line.exists ? line.label : "\(kind): none")")
                }
            }
            sleep(2)
            say("first")
            XCUIDevice.shared.orientation = .landscapeLeft
            sleep(3)
            say("turned")
            XCUIDevice.shared.orientation = .portrait
            sleep(3)
            say("back")
        }
    }

    /// Two slides at once, on a phone on its side.
    func testLookTwo() {
        for right in [false, true] {
            let name = right ? "right" : "left"
            let app = start(["-clip", "two"] + (right ? fromRight : []))
            XCUIDevice.shared.orientation = .landscapeLeft
            sleep(3)
            func say(_ when: String) {
                keep("look-two-\(name)-\(when)")
                for whose in ["Ours", "Other"] {
                    let shown = ["One", "Two", "Three", "Four"].map { number -> String in
                        let text = app.staticTexts["\(whose) \(number)"]
                        return "\(number) \(text.exists ? "\(Int(text.frame.minX))" : "none")\(text.exists && text.isHittable ? " shows" : "")"
                    }
                    print("LOOK two \(name) \(when) \(whose): \(shown.joined(separator: ", "))")
                }
            }
            say("first")
            for one in 0..<2 {
                app.buttons.matching(identifier: "Next slide").element(boundBy: one).tap()
                sleep(1)
            }
            say("next")
            XCUIDevice.shared.orientation = .portrait
            sleep(2)
        }
    }

    /// Each page at rest, from right to left.
    func testLookPages() {
        for page in [
            "button", "input", "toggle", "checkbox", "switch", "slider", "select", "tabs", "toast", "textarea", "radio", "otp", "search", "accordion", "progress",
            "avatar", "badge", "alert", "skeleton", "calendar", "date", "carousel", "combobox", "number", "rating", "steps", "tags", "zoom",
            "conversation", "message", "prompt", "attachment", "trace", "copy", "timeline", "reveal", "questionnaire", "cropper",
            "confirm", "code", "mention", "sortable", "tabbar", "menu", "hold", "time", "item", "empty", "voice", "compare", "stack", "meter", "marker", "color", "activity",
        ] {
            _ = start(["-page", page] + fromRight)
            usleep(1_800_000)
            keep("look-page-\(page)")
        }
    }

    /// What opens, on a phone on its side.
    func testLookTurned() {
        for (page, name) in [
            ("date", "Your stay"), ("time", "Starts at"), ("color", "Choose a color"), ("menu", "File options"), ("popover", "Invite"), ("select", "Role"),
            ("combobox", "City"), ("dialog", "Rename project"), ("confirm", "Delete project"), ("toast", "Error"), ("zoom", "A sun over hills"),
        ] {
            let app = start(["-page", page])
            XCUIDevice.shared.orientation = .landscapeLeft
            sleep(2)
            let first = any(app, name)
            if first.waitForExistence(timeout: 10) { first.tap() }
            sleep(2)
            keep("look-turned-\(page)")
            XCUIDevice.shared.orientation = .portrait
            sleep(1)
        }
    }

    /// Filmed: the docs' video of the Chart. A finger slides along the lines, then two slices are tapped.
    func testFilmChart() {
        let app = start(["-clip", "chart"])
        func rest(_ seconds: Double) { usleep(UInt32(seconds * 1_000_000)) }
        func at(_ element: XCUIElement, _ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
            XCTAssert(element.waitForExistence(timeout: 20), "\(element) isn't there")
            let frame = element.frame
            return app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: frame.minX + frame.width * x, dy: frame.minY + frame.height * y))
        }
        rest(3.5)
        let visits = any(app, "Visits by month"), sources = any(app, "Visits by source")
        let line = at(visits, 0.2, 0.6), search = at(sources, 0.76, 0.5), direct = at(sources, 0.45, 0.93)
        line.press(forDuration: 0.1, thenDragTo: at(visits, 0.95, 0.6), withVelocity: 90, thenHoldForDuration: 0.6)
        rest(1.2)
        search.tap()
        rest(1.5)
        direct.tap()
        XCTAssert((sources.value as? String ?? "").hasPrefix("Direct"), "It says \(sources.value ?? "nothing")")
        rest(1.2)
        direct.tap()
        rest(2)
    }

    /// Filmed: a carousel that goes round, as it opens.
    func testFilmOpens() {
        _ = start(["-clip", "opens"])
        sleep(11)
    }

    /// Filmed: what moves, from right to left.
    func testLookMoves() {
        func pull(_ element: XCUIElement, _ x: CGFloat, _ hold: TimeInterval = 0.8, from: CGFloat = 0.5) {
            let start = element.coordinate(withNormalizedOffset: CGVector(dx: from, dy: 0.5))
            start.press(forDuration: 0.05, thenDragTo: start.withOffset(CGVector(dx: x, dy: 0)), withVelocity: 160, thenHoldForDuration: hold)
            sleep(1)
        }
        var app = start(["-page", "carousel"] + fromRight)
        sleep(2)
        print("LOOK moves: carousel")
        app.swipeUp()
        app.buttons.matching(identifier: "Previous slide").element(boundBy: 2).tap()
        sleep(1)
        app.buttons.matching(identifier: "Next slide").element(boundBy: 2).tap()
        sleep(1)
        pull(app.staticTexts["North"], -120)
        pull(app.staticTexts["North"], -250)
        app = start(["-page", "stack"] + fromRight)
        sleep(1)
        print("LOOK moves: stack")
        let card = any(app, "It takes my colours and leaves the rest alone., Ada")
        pull(card, 60)
        pull(card, 180)
        app = start(["-page", "toast", "-pace", "12"] + fromRight)
        sleep(1)
        print("LOOK moves: toast")
        app.buttons["Plain"].tap()
        sleep(1)
        pull(app.staticTexts["Project deleted"], 60)
        pull(app.staticTexts["Project deleted"], 160)
        app = start(["-page", "hold"] + fromRight)
        sleep(1)
        print("LOOK moves: hold")
        app.buttons["Hold to delete"].press(forDuration: 1.7)
        app = start(["-page", "zoom"] + fromRight)
        sleep(1)
        print("LOOK moves: zoom")
        any(app, "The same hills, small").tap()
        sleep(2)
        app.buttons["Close"].tap()
        sleep(1)
        app = start(["-page", "cropper"] + fromRight)
        sleep(1)
        print("LOOK moves: cropper")
        pull(any(app, "Crop"), 40)
        app.buttons["Turn"].tap()
        sleep(1)
        app = start(["-page", "item"] + fromRight)
        sleep(1)
        print("LOOK moves: item")
        pull(app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Grace Hopper'")).firstMatch, 170, from: 0.1)
        app = start(["-page", "reveal", "-arabic", "YES"] + fromRight)
        sleep(8)
        print("LOOK moves: reveal")
        app.buttons["Play again"].tap()
        sleep(6)
        app = start(["-page", "progress"] + fromRight)
        print("LOOK moves: progress")
        sleep(3)
    }
}
