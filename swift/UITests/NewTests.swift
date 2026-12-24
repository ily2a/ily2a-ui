import UIKit
import XCTest

/// The fourteen that came on 2026-12-24.
extension PlaygroundTests {
    /// Opens a page, waits for something on it, keeps a picture, and audits it.
    @discardableResult
    private func check(_ page: String, _ first: (XCUIApplication) -> XCUIElement) throws -> XCUIApplication {
        let app = open(page)
        XCTAssert(first(app).waitForExistence(timeout: 20), "\(page) didn't open")
        sleep(1)
        keep(page)
        try audit(app, page)
        return app
    }

    private func drag(_ element: XCUIElement, by x: CGFloat, _ y: CGFloat = 0, hold: TimeInterval = 0.2) {
        // A long one starts from the far side, so it stays on the screen.
        let from = element.coordinate(withNormalizedOffset: CGVector(dx: x < -150 ? 0.95 : x > 150 ? 0.05 : 0.5, dy: 0.5))
        from.press(forDuration: 0.05, thenDragTo: from.withOffset(CGVector(dx: x, dy: y)), withVelocity: 300, thenHoldForDuration: hold)
    }

    func testTabBar() throws {
        let app = try check("tabbar") { $0.buttons["Home"].firstMatch }
        let home = app.buttons["Home"].firstMatch, inbox = app.buttons["Inbox"].firstMatch
        XCTAssert(home.isSelected)
        XCTAssertEqual(inbox.value as? String, "3 new")
        // The page's end clears the bar.
        for _ in 0..<4 { app.swipeUp(velocity: .fast) }
        sleep(1)
        let last = any(app, "Note 20, Written on a train.")
        XCTAssert(last.exists, "The last note isn't there")
        XCTAssertLessThanOrEqual(last.frame.maxY, home.frame.minY + 1, "The bar covers the last note")
        keep("tabbar-end")
        // Another page and back: it stayed where it was.
        inbox.tap()
        XCTAssert(app.staticTexts["Letter 1"].waitForExistence(timeout: 20))
        sleep(1)
        keep("tabbar-inbox")
        for _ in 0..<4 { app.swipeUp(velocity: .fast) }
        sleep(1)
        XCTAssertLessThanOrEqual(app.staticTexts["Letter 20"].frame.maxY, home.frame.minY + 1, "The bar covers the last letter")
        home.tap()
        sleep(1)
        XCTAssert(last.isHittable, "Home didn't stay where it was")
        // The keyboard has the bottom to itself.
        app.buttons["Search"].firstMatch.tap()
        let field = app.searchFields["Search notes"].exists ? app.searchFields["Search notes"] : app.textFields["Search notes"]
        XCTAssert(field.waitForExistence(timeout: 20))
        field.tap()
        if app.keyboards.firstMatch.waitForExistence(timeout: 5) {
            XCTAssert(home.waitForNonExistence(timeout: 10), "The bar stands on the keyboard")
            keep("tabbar-typing")
        }
    }

    func testMenu() throws {
        let app = try check("menu") { $0.buttons["File options"] }
        app.buttons["File options"].tap()
        XCTAssert(app.buttons["Rename"].waitForExistence(timeout: 20))
        sleep(1)
        keep("menu-open")
        // Choices and ticks leave it open.
        app.buttons["Date"].tap()
        XCTAssert(app.buttons["Date"].isSelected)
        app.buttons["Move to"].tap()
        XCTAssert(app.buttons["Drafts"].waitForExistence(timeout: 20))
        sleep(1)
        keep("menu-unfolded")
        app.buttons["Drafts"].tap()
        XCTAssert(app.staticTexts["Last: Drafts"].waitForExistence(timeout: 20))
        XCTAssert(app.buttons["Rename"].waitForNonExistence(timeout: 20))
        // What it opens has room to open.
        app.buttons["File options"].tap()
        XCTAssert(app.buttons["Delete"].waitForExistence(timeout: 20))
        app.buttons["Delete"].tap()
        XCTAssert(app.staticTexts["Delete the file?"].waitForExistence(timeout: 20))
        app.buttons["Delete"].tap()
        XCTAssert(app.staticTexts["Last: Delete"].waitForExistence(timeout: 20))
    }

    func testHeldMenu() {
        let app = open("menu")
        let row = any(app, "Hold this row, It opens its own menu.")
        XCTAssert(row.waitForExistence(timeout: 20))
        row.press(forDuration: 1)
        XCTAssert(app.buttons["Pin"].waitForExistence(timeout: 20))
        XCTAssertFalse(app.buttons["Share"].isEnabled)
        sleep(1)
        keep("menu-held")
        app.buttons["Pin"].tap()
        XCTAssert(app.staticTexts["Last: Pin"].waitForExistence(timeout: 20))
    }

    func testHold() throws {
        let app = try check("hold") { $0.buttons["Hold to delete"] }
        let button = app.buttons["Hold to delete"]
        // A tap isn't enough.
        button.tap()
        sleep(1)
        XCTAssert(app.staticTexts["Done 0 times"].exists)
        button.press(forDuration: 2.5)
        XCTAssert(app.staticTexts["Done 1 times"].waitForExistence(timeout: 20))
        keep("hold-done")
        // And once is once.
        sleep(3)
        XCTAssert(app.staticTexts["Done 1 times"].exists)
        XCTAssertFalse(app.buttons["Not now"].isEnabled)
    }

    func testPull() throws {
        let app = try check("pull") { $0.staticTexts["Loaded 1 times"] }
        let words = app.staticTexts["Loaded 1 times"]
        // A little isn't enough.
        drag(words, by: 0, 60)
        sleep(1)
        XCTAssert(words.exists)
        drag(words, by: 0, 360, hold: 0.5)
        XCTAssert(app.staticTexts["Loaded 2 times"].waitForExistence(timeout: 20))
        sleep(2)
        XCTAssertFalse(app.staticTexts["Loaded 3 times"].exists)
    }

    func testPullLooks() {
        let app = open("pull", ["-pace", "6"])
        let words = app.staticTexts["Loaded 1 times"]
        XCTAssert(words.waitForExistence(timeout: 20))
        let top = words.frame.minY
        drag(words, by: 0, 360, hold: 0.5)
        sleep(1)
        XCTAssertEqual(words.frame.minY, top + 56, accuracy: 4, "It doesn't keep its room open")
        keep("pull-busy")
        XCTAssert(app.staticTexts["Loaded 2 times"].waitForExistence(timeout: 30))
        sleep(1)
        XCTAssertEqual(app.staticTexts["Loaded 2 times"].frame.minY, top, accuracy: 4, "It doesn't close again")
    }

    func testTime() throws {
        let app = try check("time") { $0.buttons["Starts at"] }
        let starts = app.buttons["Starts at"]
        starts.tap()
        XCTAssert(app.buttons["Noon"].waitForExistence(timeout: 20))
        sleep(1)
        keep("time-open")
        app.pickerWheels.element(boundBy: 0).adjust(toPickerWheelValue: "10")
        sleep(1)
        // From 0 to 45, a row at a time: a tap on the next one turns to it.
        for _ in 0..<3 {
            app.pickerWheels.element(boundBy: 1).coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).withOffset(CGVector(dx: 0, dy: 30)).tap()
            sleep(1)
        }
        keep("time-turned")
        app.buttons["Done"].tap()
        XCTAssert(app.buttons["Noon"].waitForNonExistence(timeout: 20))
        XCTAssertEqual((starts.value as? String ?? "").filter { !$0.isWhitespace }, "10:45AM")
        starts.tap()
        XCTAssert(app.buttons["Noon"].waitForExistence(timeout: 20))
        app.buttons["Noon"].tap()
        XCTAssert(app.buttons["Done"].waitForNonExistence(timeout: 20))
        XCTAssertEqual((starts.value as? String ?? "").filter { !$0.isWhitespace }, "12:00PM")
        // It goes no further than its bounds.
        let ends = app.buttons["Ends at"]
        ends.tap()
        XCTAssert(app.buttons["Done"].waitForExistence(timeout: 20))
        sleep(1)
        app.pickerWheels.element(boundBy: 0).adjust(toPickerWheelValue: "11")
        sleep(1)
        app.buttons["Done"].tap()
        XCTAssert(app.buttons["Done"].waitForNonExistence(timeout: 20))
        XCTAssertEqual((ends.value as? String ?? "").filter { !$0.isWhitespace }, "8:00PM")
    }

    func testItem() throws {
        let app = try check("item") { starts($0, "Ada Lovelace") }
        let ada = starts(app, "Ada Lovelace"), grace = starts(app, "Grace Hopper"), alan = starts(app, "Alan Turing")
        ada.tap()
        XCTAssert(app.staticTexts["Last: Opened Ada Lovelace"].waitForExistence(timeout: 20))
        // Two behind a swipe, then the row closes on a tap without opening.
        drag(grace, by: -170)
        sleep(1)
        keep("item-open")
        grace.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.5)).tap()
        sleep(1)
        XCTAssertFalse(app.staticTexts["Last: Opened Grace Hopper"].exists)
        // The other way.
        drag(alan, by: 340, hold: 0.4)
        XCTAssert(app.staticTexts["Last: Pinned Alan Turing"].waitForExistence(timeout: 20))
        // All the way.
        drag(ada, by: -330, hold: 0.4)
        XCTAssert(app.staticTexts["Last: Deleted Ada Lovelace"].waitForExistence(timeout: 20))
        XCTAssert(ada.waitForNonExistence(timeout: 20))
        sleep(1)
        keep("item-deleted")
    }

    private func starts(_ app: XCUIApplication, _ label: String) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
    }

    func testEmpty() throws {
        let app = try check("empty") { $0.buttons["Write one"] }
        app.buttons["Write one"].tap()
        XCTAssert(app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'One on its way'")).firstMatch.waitForExistence(timeout: 20))
    }

    func testVoice() throws {
        let app = try check("voice") { $0.buttons["Speak"].firstMatch }
        app.buttons["Speak"].firstMatch.tap()
        XCTAssert(app.buttons["Done"].waitForExistence(timeout: 20))
        let words = app.descendants(matching: .any).matching(NSPredicate(format: "label ENDSWITH 'second verse'")).firstMatch
        XCTAssert(words.waitForExistence(timeout: 30))
        keep("voice-listening")
        app.buttons["Done"].tap()
        XCTAssert(app.buttons["Done"].waitForNonExistence(timeout: 20))
        XCTAssert(app.staticTexts["Remind me to call the studio about the second verse"].waitForExistence(timeout: 20))
        // Cancelled, nothing is added.
        app.buttons["Speak"].firstMatch.tap()
        XCTAssert(app.buttons["Cancel"].waitForExistence(timeout: 20))
        sleep(2)
        app.buttons["Cancel"].tap()
        XCTAssert(app.buttons["Cancel"].waitForNonExistence(timeout: 20))
        XCTAssert(app.staticTexts["Remind me to call the studio about the second verse"].exists)
        // One that isn't allowed says so.
        app.buttons.matching(identifier: "Speak").element(boundBy: 1).tap()
        XCTAssert(app.buttons["Open Settings"].waitForExistence(timeout: 20))
        sleep(1)
        keep("voice-problem")
    }

    /// Apple's own ear, on this Mac's microphone or without one: whatever it answers, the app is still there.
    func testVoiceEar() throws {
        // On a virtual Mac no microphone answers, and Apple's audio code stops the app after waiting for it (AURemoteIO::Initialize).
        var virtual: Int32 = 0
        var size = MemoryLayout<Int32>.size
        sysctlbyname("kern.hv_vmm_present", &virtual, &size, nil, 0)
        try XCTSkipIf(virtual == 1, "Needs a real Mac, for its microphone")
        let app = open("voice", ["-ear", "YES"])
        let speak = app.buttons["Speak"].firstMatch
        XCTAssert(speak.waitForExistence(timeout: 20))
        speak.tap()
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        // The microphone, then the speech. One left unanswered would cover the tests after this one.
        for _ in 0..<2 {
            let allow = springboard.buttons["Allow"].firstMatch
            guard allow.waitForExistence(timeout: 25) else { break }
            allow.tap()
            sleep(2)
        }
        sleep(4)
        XCTAssertEqual(app.state, .runningForeground, "It crashed")
        keep("voice-ear")
        if app.buttons["Cancel"].exists { app.buttons["Cancel"].tap() }
        XCTAssert(speak.waitForExistence(timeout: 20))
    }

    func testCompare() throws {
        let label = "A sun over hills, in grey and in colour"
        let app = try check("compare") { any($0, label) }
        let picture = any(app, label)
        XCTAssertEqual(picture.value as? String, "Before, 50%")
        drag(picture, by: -100)
        sleep(1)
        let moved = picture.value as? String ?? ""
        XCTAssertNotEqual(moved, "Before, 50%")
        keep("compare-dragged")
        picture.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5)).tap()
        sleep(1)
        XCTAssertEqual(picture.value as? String, "Before, 90%")
    }

    func testStack() throws {
        let app = try check("stack") { any($0, "It takes my colours and leaves the rest alone., Ada") }
        let ada = any(app, "It takes my colours and leaves the rest alone., Ada")
        drag(ada, by: -60)
        sleep(1)
        XCTAssert(ada.isHittable, "A small pull took it away")
        drag(ada, by: -180)
        sleep(1)
        keep("stack-next")
        XCTAssert(any(app, "I read the source in one sitting., Grace").exists)
    }

    func testStackKeeps() {
        let app = open("stack")
        XCTAssert(app.staticTexts["Kept: "].waitForExistence(timeout: 20))
        // The second pile, by its place on the page: the same cards are in both.
        let pile = app.descendants(matching: .any).matching(NSPredicate(format: "label == 'Songs'")).firstMatch
        XCTAssert(pile.waitForExistence(timeout: 20))
        drag(pile, by: 180)
        XCTAssert(app.staticTexts["Kept: Ada"].waitForExistence(timeout: 20))
        drag(pile, by: -180)
        sleep(1)
        XCTAssert(app.staticTexts["Kept: Ada"].exists)
        keep("stack-empty")
    }

    func testMeter() throws {
        let app = try check("meter") { any($0, "Storage") }
        XCTAssertEqual(any(app, "Storage").value as? String, "62%")
        app.buttons["Add a film"].tap()
        app.buttons["Add a film"].tap()
        sleep(1)
        XCTAssertEqual(any(app, "Storage").value as? String, "92%, high")
        keep("meter-high")
    }

    func testMarker() throws { try check("marker") { $0.staticTexts["Today"] } }

    func testColor() throws {
        let app = try check("color") { any($0, "Hue") }
        let field = app.textFields["Color"]
        XCTAssertEqual(field.value as? String, "#B2ADC7")
        app.buttons["Rose"].firstMatch.tap()
        XCTAssertEqual(field.value as? String, "#FF2244")
        sleep(1)
        keep("color-rose")
        // The area: up in the left corner is white.
        any(app, "Strength").coordinate(withNormalizedOffset: CGVector(dx: 0.01, dy: 0.01)).tap()
        sleep(1)
        let white = field.value as? String ?? ""
        XCTAssert(white.hasPrefix("#F"), white)
        // The swatch opens the same thing over the page.
        app.buttons["Choose a color"].tap()
        XCTAssertGreaterThan(app.descendants(matching: .any).matching(NSPredicate(format: "label == 'Hue'")).count, 0)
        sleep(1)
        keep("color-panel")
        app.buttons["Moss"].firstMatch.tap()
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.02)).tap()
        sleep(1)
        XCTAssertEqual(app.textFields["Ink"].value as? String, "#4D804D")
    }

    func testActivity() throws {
        let app = try check("activity") { any($0, "Contributions") }
        let grid = any(app, "Contributions")
        XCTAssert((grid.value as? String ?? "").contains("contributions in"), grid.value as? String ?? "")
        // The end of the grid is the latest week, and its Wednesday is the last day.
        grid.coordinate(withNormalizedOffset: CGVector(dx: 1, dy: 0)).withOffset(CGVector(dx: -8, dy: 137)).tap()
        sleep(1)
        print("GRID activity \(grid.value as? String ?? "")")
        XCTAssert((grid.value as? String ?? "").contains("June 17"), grid.value as? String ?? "")
        keep("activity-day")
    }

    func testNewLargeText() {
        for page in ["tabbar", "menu", "hold", "pull", "time", "item", "empty", "voice", "compare", "stack", "meter", "marker", "color", "activity"] {
            let app = open(page, ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"])
            sleep(3)
            if page == "menu" || page == "time" {
                app.buttons[page == "menu" ? "File options" : "Starts at"].tap()
                sleep(1)
            }
            keep("large-\(page)")
        }
    }

    func testNewTint() {
        for page in ["tabbar", "hold", "item", "voice", "compare", "meter", "color", "activity"] {
            _ = open(page, ["-tint", "YES"])
            sleep(3)
            keep("tint-\(page)")
        }
    }

    /// A swipe up that starts on a control is the page's: it scrolls, and nothing changes.
    func testScrollKeeps() {
        for (page, label) in [("slider", "Volume"), ("rating", "Your stay"), ("color", "Hue")] {
            let app = open(page, ["-long", "YES"])
            let control = thumb(app, label)
            XCTAssert(control.waitForExistence(timeout: 20), page)
            sleep(1)
            let value = control.value as? String, top = control.frame.minY
            // Beside the thumb, where a touch would move it.
            let x = page == "slider" ? app.frame.width * 0.8 : page == "rating" ? control.frame.minX + 20 : app.frame.width * 0.2
            let from = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: control.frame.midY))
            from.press(forDuration: 0.02, thenDragTo: from.withOffset(CGVector(dx: 0, dy: -180)), withVelocity: 500, thenHoldForDuration: 0.1)
            sleep(1)
            print("GRID \(page) went \(control.frame.minY - top), \(value ?? "") to \(control.value ?? "")")
            XCTAssertLessThan(control.frame.minY, top - 40, "\(page) didn't scroll")
            XCTAssertEqual(control.value as? String, value, "\(page) changed")
            keep("scrolled-\(page)")
        }
        // The area is for colours: it changes, and the page stays.
        let app = open("color", ["-long", "YES"])
        let light = any(app, "Brightness")
        XCTAssert(light.waitForExistence(timeout: 20))
        sleep(1)
        let value = light.value as? String, top = light.frame.minY
        let from = light.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.9))
        from.press(forDuration: 0.02, thenDragTo: from.withOffset(CGVector(dx: 0, dy: -120)), withVelocity: 500, thenHoldForDuration: 0.1)
        sleep(1)
        XCTAssertEqual(light.frame.minY, top, accuracy: 1, "The page scrolled")
        XCTAssertNotEqual(light.value as? String, value)
    }

    /// A tap on a track still goes there.
    func testTrackTaps() {
        var app = open("slider")
        let volume = thumb(app, "Volume")
        XCTAssert(volume.waitForExistence(timeout: 20))
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: app.frame.width * 0.8, dy: volume.frame.midY)).tap()
        sleep(1)
        XCTAssertGreaterThan(Double(volume.value as? String ?? "") ?? 0, 70)
        app = open("color")
        let hue = thumb(app, "Hue")
        XCTAssert(hue.waitForExistence(timeout: 20))
        let before = hue.value as? String
        hue.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.5)).tap()
        sleep(1)
        XCTAssertNotEqual(hue.value as? String, before)
    }

    /// The same page on a phone in light mode and in dark: the theme is dark, so its glass is too.
    func testLightPhone() {
        let pages: [(String, String?)] = [
            ("button", nil), ("prompt", nil), ("voice", nil), ("tabbar", nil),
            ("dialog", "Rename project"), ("confirm", "Delete project"), ("time", "Starts at"),
        ]
        for (page, opens) in pages {
            let shades = ["NO", "YES"].map { light in
                let app = open(page, ["-light", light])
                XCTAssert(app.buttons.firstMatch.waitForExistence(timeout: 20), page)
                if let opens { app.buttons[opens].firstMatch.tap() }
                sleep(3)
                if light == "YES" { keep("light-\(page)") }
                return brightness(app)
            }
            print("GRID \(page) dark phone \(shades[0]), light phone \(shades[1])")
            XCTAssertEqual(shades[0], shades[1], accuracy: 0.02, "\(page) turned light")
        }
        // Where the picture's own screen is over the page.
        let app = open("zoom", ["-light", "YES"])
        XCTAssert(any(app, "A sun over hills").waitForExistence(timeout: 20))
        any(app, "A sun over hills").tap()
        sleep(2)
        keep("light-zoom")
    }

    /// The screen's middle shade, from 0 to 1, without the clock and the battery.
    private func brightness(_ app: XCUIApplication) -> Double {
        guard let image = app.screenshot().image.cgImage,
              let page = image.cropping(to: CGRect(x: 0, y: image.height / 12, width: image.width, height: image.height * 10 / 12)) else { return -1 }
        var shades = [UInt8](repeating: 0, count: 64 * 64)
        shades.withUnsafeMutableBytes { bytes in
            let small = CGContext(data: bytes.baseAddress, width: 64, height: 64, bitsPerComponent: 8, bytesPerRow: 64, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue)
            small?.interpolationQuality = .high
            small?.draw(page, in: CGRect(x: 0, y: 0, width: 64, height: 64))
        }
        return Double(shades.reduce(0) { $0 + Int($1) }) / Double(shades.count) / 255
    }

    /// A call takes the microphone: it stops, and what was said is kept.
    func testVoiceCall() {
        let app = open("voice", ["-call", "YES"])
        let speak = app.buttons["Speak"].firstMatch
        XCTAssert(speak.waitForExistence(timeout: 20))
        speak.tap()
        let words = app.descendants(matching: .any).matching(NSPredicate(format: "label ENDSWITH 'second verse'")).firstMatch
        XCTAssert(words.waitForExistence(timeout: 30))
        app.buttons["Call me"].tap()
        XCTAssert(app.buttons["Done"].waitForNonExistence(timeout: 20), "Still listening")
        XCTAssert(app.staticTexts["Remind me to call the studio about the second verse"].waitForExistence(timeout: 20))
        keep("voice-call")
    }
}
