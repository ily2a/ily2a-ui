import XCTest

/// Popover, File upload, and Chart.
extension PlaygroundTests {
    @discardableResult
    private func check(_ page: String, _ arguments: [String] = [], named name: String? = nil, _ first: (XCUIApplication) -> XCUIElement) throws -> XCUIApplication {
        let app = open(page, arguments)
        XCTAssert(first(app).waitForExistence(timeout: 20), "\(page) didn't open")
        sleep(1)
        keep(name ?? page)
        try audit(app, page)
        return app
    }

    private func words(_ app: XCUIApplication, _ text: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
    }

    func testPopover() throws {
        let app = try check("popover") { $0.buttons["Invite"] }
        let invite = app.buttons["Invite"].frame
        app.buttons["Invite"].tap()
        let send = app.buttons["Send it"]
        XCTAssert(send.waitForExistence(timeout: 20))
        sleep(1)
        keep("popover-open")
        XCTAssert(app.staticTexts["Invite somebody"].exists)
        // Under its button, from the same edge, 16 inside it.
        XCTAssertGreaterThan(app.staticTexts["Invite somebody"].frame.minY, invite.maxY)
        XCTAssertEqual(app.staticTexts["Invite somebody"].frame.minX, invite.minX + 16, accuracy: 1)
        try audit(app, "popover")
        app.textFields["Email"].tap()
        app.typeText("ada@example.com")
        sleep(1)
        keep("popover-typing")
        XCTAssert(send.isHittable, "The keyboard covers its button")
        send.tap()
        XCTAssert(app.staticTexts["Last: Sent to ada@example.com"].waitForExistence(timeout: 20))
        XCTAssert(send.waitForNonExistence(timeout: 20))
        // A tap outside closes it, and runs nothing.
        app.buttons["Invite"].tap()
        XCTAssert(send.waitForExistence(timeout: 20))
        sleep(1)
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.95)).tap()
        XCTAssert(send.waitForNonExistence(timeout: 20))
        XCTAssert(app.staticTexts["Last: Sent to ada@example.com"].exists)
    }

    func testPopoverSettings() {
        let app = open("popover")
        let settings = app.buttons["Settings"].firstMatch
        XCTAssert(settings.waitForExistence(timeout: 20))
        settings.tap()
        let releases = control(app, "Releases")
        XCTAssert(releases.waitForExistence(timeout: 20))
        sleep(1)
        keep("popover-settings")
        XCTAssertFalse(app.staticTexts["Notify me about"].exists, "Its title shows")
        // On the right, it lines up with that side and stays on the screen.
        XCTAssertLessThanOrEqual(releases.frame.maxX, app.frame.maxX - 8)
        releases.tap()
        XCTAssertEqual(state(releases), "on")
        app.buttons["Reset"].tap()
        XCTAssertEqual(state(releases), "off")
        // What it opens has room to open.
        app.buttons["Delete them all"].tap()
        XCTAssert(app.staticTexts["Delete them all?"].waitForExistence(timeout: 20))
        app.buttons["Delete"].tap()
        XCTAssert(app.staticTexts["Last: Deleted"].waitForExistence(timeout: 20))
    }

    /// Told to be open from the start, it opens under its button, which opens it again later.
    func testPopoverOpensItself() {
        let app = open("popover", ["-open", "YES"])
        let releases = control(app, "Releases")
        XCTAssert(releases.waitForExistence(timeout: 20), "It didn't open")
        sleep(1)
        keep("popover-itself")
        let inside = releases.frame
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.95)).tap()
        XCTAssert(releases.waitForNonExistence(timeout: 20))
        let settings = app.buttons["Settings"].firstMatch
        under(settings.frame, inside)
        settings.tap()
        XCTAssert(releases.waitForExistence(timeout: 20), "Its button doesn't open it again")
    }

    /// Opened from code and closed again before it's on the screen, it still leaves.
    func testPopoverClosesAtOnce() {
        let app = open("popover", ["-blink", "1"])
        XCTAssert(app.staticTexts["Last: Closed at once"].waitForExistence(timeout: 20), "It's still over the page")
        let releases = control(app, "Releases")
        XCTAssertFalse(releases.exists, "It stayed open")
        app.buttons["Settings"].firstMatch.tap()
        XCTAssert(releases.waitForExistence(timeout: 20), "Its button doesn't open it again")
    }

    /// The phone is turned while it's open, and it stays under its button.
    func testPopoverTurns() {
        let app = open("popover")
        let settings = app.buttons["Settings"].firstMatch
        XCTAssert(settings.waitForExistence(timeout: 20))
        settings.tap()
        let releases = control(app, "Releases")
        XCTAssert(releases.waitForExistence(timeout: 20))
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        sleep(3)
        keep("popover-turned")
        XCTAssertGreaterThan(app.frame.width, app.frame.height, "The phone didn't turn")
        let inside = releases.frame
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: 0.9)).tap()
        XCTAssert(releases.waitForNonExistence(timeout: 20))
        under(settings.frame, inside)
    }

    /// A calendar with its days to pick from is taller than a phone on its side: its top is on the screen, and the rest is a scroll away.
    func testDateTurns() {
        let app = open("date")
        XCTAssert(app.buttons["Delivery day"].waitForExistence(timeout: 20))
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        sleep(3)
        XCTAssertGreaterThan(app.frame.width, app.frame.height, "The phone didn't turn")
        app.buttons["Delivery day"].tap()
        let back = app.buttons["Previous month"].firstMatch, on = app.buttons["Next month"].firstMatch, june = app.buttons["June 15"]
        XCTAssert(june.waitForExistence(timeout: 20))
        sleep(1)
        keep("date-turned")
        XCTAssertGreaterThanOrEqual(back.frame.minY, 0, "Its top is over the screen")
        XCTAssert(back.isHittable)
        let middle = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: (back.frame.midX + on.frame.midX) / 2, dy: app.frame.height * 0.75))
        middle.press(forDuration: 0.05, thenDragTo: middle.withOffset(CGVector(dx: 0, dy: -220)), withVelocity: 500, thenHoldForDuration: 0.1)
        sleep(1)
        keep("date-turned-end")
        XCTAssertLessThanOrEqual(june.frame.maxY, app.frame.maxY, "Its end can't be reached")
        june.tap()
        XCTAssert(june.waitForNonExistence(timeout: 20))
        XCTAssert((app.buttons["Delivery day"].value as? String ?? "").contains("15"))
    }

    /// A row of the settings panel, against its button: under it, and 16 inside its right edge.
    private func under(_ button: CGRect, _ row: CGRect) {
        XCTAssertGreaterThan(row.minY, button.maxY, "It wasn't under its button")
        XCTAssertLessThan(row.minY, button.maxY + 100, "It was far under its button")
        XCTAssertEqual(row.maxX, button.maxX - 16, accuracy: 2, "It wasn't on its button's side")
    }

    func testUpload() throws {
        let app = try check("upload", ["-pace", "3"]) { $0.buttons["Contract"].firstMatch }
        app.buttons["Add a contract"].tap()
        let contract = any(app, "Contract with a very long name for one row.pdf")
        XCTAssert(contract.waitForExistence(timeout: 20))
        sleep(2)
        keep("upload-sending")
        XCTAssert((contract.value as? String ?? "").hasSuffix("%"), "It says \(contract.value ?? "nothing")")
        expectation(for: NSPredicate(format: "value == 'Uploaded'"), evaluatedWith: contract)
        waitForExpectations(timeout: 60)
        sleep(1)
        app.buttons["Add a picture"].tap()
        XCTAssert(app.staticTexts["In it: 2"].waitForExistence(timeout: 20))
        // Too big, and the wrong kind: said, and left out of the list.
        app.buttons["Add a big one"].tap()
        XCTAssert(words(app, "Backup.pdf is too big.").waitForExistence(timeout: 20))
        XCTAssert(app.staticTexts["In it: 2"].waitForExistence(timeout: 20))
        keep("upload-refused")
        app.buttons["Add a song"].tap()
        XCTAssert(words(app, "Song.mp3 isn't a kind of file we take.").waitForExistence(timeout: 20))
        XCTAssertFalse(words(app, "Backup.pdf is too big.").exists)
        app.buttons["Remove Hills.png"].tap()
        XCTAssert(app.staticTexts["In it: 1"].waitForExistence(timeout: 20))
        // The other one waits for its form.
        app.buttons["Add the PDF"].tap()
        XCTAssert(words(app, "Add one first.").waitForNonExistence(timeout: 20))
        sleep(1)
        keep("upload-waiting")
    }

    func testUploadFails() {
        let app = open("upload", ["-fail", "YES"])
        app.buttons["Add a contract"].tap()
        let name = "Contract with a very long name for one row.pdf"
        let again = app.buttons["Try again: \(name)"]
        XCTAssert(again.waitForExistence(timeout: 30))
        sleep(1)
        keep("upload-failed")
        XCTAssertEqual(any(app, name).value as? String, "Didn't upload")
        again.tap()
        expectation(for: NSPredicate(format: "value == 'Uploaded'"), evaluatedWith: any(app, name))
        waitForExpectations(timeout: 60)
        XCTAssertFalse(again.exists)
    }

    /// Another page goes over it, and what's being sent goes on.
    func testUploadCovered() {
        let app = open("upload", ["-cover", "YES", "-pace", "6"])
        app.buttons["Add a contract"].tap()
        let contract = any(app, "Contract with a very long name for one row.pdf")
        XCTAssert(contract.waitForExistence(timeout: 20))
        app.buttons["Next page"].tap()
        XCTAssert(app.staticTexts["Another page"].waitForExistence(timeout: 20))
        sleep(2)
        let back = app.navigationBars.buttons.firstMatch
        XCTAssert(back.waitForExistence(timeout: 20))
        back.tap()
        XCTAssert(contract.waitForExistence(timeout: 20))
        expectation(for: NSPredicate(format: "value == 'Uploaded'"), evaluatedWith: contract)
        waitForExpectations(timeout: 60)
        keep("upload-covered")
    }

    func testUploadPhotos() {
        let app = open("upload")
        let place = app.buttons["Contract"].firstMatch
        XCTAssert(place.waitForExistence(timeout: 20))
        place.tap()
        XCTAssert(app.buttons["Files"].waitForExistence(timeout: 20))
        sleep(1)
        keep("upload-menu")
        app.buttons["Photos"].tap()
        pickPhotos(2, app)
        // Some of Apple's photos are over 2 MB: each one is taken or refused, and none is left waiting in its row.
        let waiting = app.buttons["Remove Photo"].firstMatch
        let taken = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Remove '"))
        let refused = app.staticTexts.matching(NSPredicate(format: "label ENDSWITH 'is too big.'"))
        for _ in 0..<60 where waiting.exists || taken.count + refused.count < 2 { sleep(1) }
        XCTAssertFalse(waiting.exists, "A photo didn't come")
        XCTAssertEqual(taken.count + refused.count, 2)
        sleep(1)
        keep("upload-photo")
    }

    private func chart(_ app: XCUIApplication, _ name: String) -> XCUIElement { any(app, name) }

    func testChart() throws {
        for kind in ["line", "area", "bar"] {
            let app = try check("chart", ["-kind", kind], named: "chart-\(kind)") { any($0, "Visits by month") }
            let visits = chart(app, "Visits by month")
            // What VoiceOver reads: a point for each month, with its number.
            let july = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS 'Jul' AND value CONTAINS '1,240'"))
            XCTAssert(july.firstMatch.exists, "No point says July's number: \(visits.debugDescription.prefix(3000))")
            // A tap near its left, in the first months.
            let first = visits.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.5))
            first.tap()
            expectation(for: NSPredicate(format: "value BEGINSWITH 'Jul: '"), evaluatedWith: visits)
            waitForExpectations(timeout: 20)
            XCTAssertEqual((visits.value as? String ?? "").filter { $0.isNumber }, "1240860")
            sleep(1)
            keep("chart-\(kind)-read")
            // The same again puts it away.
            first.tap()
            expectation(for: NSPredicate(format: "value == ''"), evaluatedWith: visits)
            waitForExpectations(timeout: 20)
        }
    }

    func testChartRound() throws {
        for kind in ["pie", "donut"] {
            let app = try check("chart", ["-kind", kind], named: "chart-\(kind)") { any($0, "Visits by source") }
            let visits = chart(app, "Visits by source")
            let search = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS 'Search' AND value CONTAINS '4,820'"))
            XCTAssert(search.firstMatch.exists, "No slice says its number: \(visits.debugDescription.prefix(3000))")
            // Right of the middle, inside the ring: the biggest slice.
            visits.coordinate(withNormalizedOffset: CGVector(dx: 0.78, dy: 0.55)).tap()
            expectation(for: NSPredicate(format: "value BEGINSWITH 'Search: '"), evaluatedWith: visits)
            waitForExpectations(timeout: 20)
            sleep(1)
            keep("chart-\(kind)-read")
        }
    }

    /// On a phone there's little room beside a donut, and no slice's panel stands on its total.
    func testChartTotalShows() {
        let app = open("chart", ["-kind", "donut"])
        let visits = chart(app, "Visits by source"), number = app.staticTexts["11,240"], name = app.staticTexts["Visits"]
        XCTAssert(number.waitForExistence(timeout: 20))
        sleep(1)
        let total = number.frame.union(name.frame), center = CGPoint(x: total.midX, y: total.midY), screen = app.frame.width
        let radius = min(visits.frame.width / 2, visits.frame.maxY - center.y)
        let before = shades(XCUIScreen.main.screenshot(), total, of: screen, across: 28, down: 12)
        var turned = 0.0
        for (slice, visitors) in [("Search", 4820.0), ("Direct", 2960), ("Social", 1740), ("Email", 1080), ("Referral", 640)] {
            // The middle of the slice, in the middle of the ring.
            let angle = (turned + visitors / 2) / 11240 * 2 * Double.pi
            turned += visitors
            app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: center.x + radius * 0.8 * sin(angle), dy: center.y - radius * 0.8 * cos(angle))).tap()
            expectation(for: NSPredicate(format: "value BEGINSWITH %@", slice + ": "), evaluatedWith: visits)
            waitForExpectations(timeout: 20)
            sleep(1)
            keep("chart-total-\(slice)")
            // Where the total is lit, the least that's left of it. The panel's shadow takes 4% when it's near.
            let after = shades(XCUIScreen.main.screenshot(), total, of: screen, across: 28, down: 12)
            var left = 1.0
            for (was, now) in zip(before, after) where was > 0.25 { left = min(left, now / was) }
            print("GRID total beside \(slice) \(left)")
            XCTAssertGreaterThan(left, 0.93, "\(slice)'s panel is on the total")
        }
    }

    /// Down the page it's empty until it's scrolled to. A slide reads it, and a swipe up still scrolls.
    func testChartDrawsIn() {
        let app = open("chart", ["-below", "YES", "-long", "YES"])
        let visits = chart(app, "Visits by month")
        XCTAssert(visits.waitForExistence(timeout: 20))
        app.swipeUp(velocity: .fast)
        keep("chart-arriving")
        sleep(2)
        if visits.frame.minY > app.frame.height * 0.5 { app.swipeUp() }
        sleep(1)
        keep("chart-arrived")
        let before = visits.frame.minY
        let start = visits.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        start.press(forDuration: 0.05, thenDragTo: start.withOffset(CGVector(dx: 0, dy: -150)), withVelocity: 300, thenHoldForDuration: 0.1)
        sleep(1)
        XCTAssertLessThan(visits.frame.minY, before - 50, "The page doesn't scroll from the chart")
        XCTAssertEqual(visits.value as? String ?? "", "")
    }

    /// In a language that reads from the right, the panels stay on the screen, and a chart still runs from the left.
    func testLatestRightToLeft() {
        let right = ["-AppleTextDirection", "YES", "-NSForceRightToLeftWritingDirection", "YES"]
        var app = open("popover", right)
        let invite = app.buttons["Invite"]
        XCTAssert(invite.waitForExistence(timeout: 20))
        XCTAssertGreaterThan(invite.frame.midX, app.frame.midX, "The page doesn't start on the right")
        invite.tap()
        let send = app.buttons["Send it"]
        XCTAssert(send.waitForExistence(timeout: 20))
        sleep(1)
        keep("right-popover")
        XCTAssertGreaterThanOrEqual(send.frame.minX, 8)
        XCTAssertLessThanOrEqual(send.frame.maxX, app.frame.maxX - 8)
        app = open("upload", right + ["-fail", "YES"])
        app.buttons["Add a contract"].tap()
        XCTAssert(app.buttons["Try again: Contract with a very long name for one row.pdf"].waitForExistence(timeout: 30))
        sleep(1)
        keep("right-upload")
        app = open("chart", right)
        let months = chart(app, "Visits by month")
        XCTAssert(months.waitForExistence(timeout: 20))
        months.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.5)).tap()
        expectation(for: NSPredicate(format: "value BEGINSWITH 'Jul: '"), evaluatedWith: months)
        waitForExpectations(timeout: 20)
        sleep(1)
        keep("right-chart")
        app = open("chart", right + ["-kind", "donut"])
        let sources = chart(app, "Visits by source")
        XCTAssert(sources.waitForExistence(timeout: 20))
        sources.coordinate(withNormalizedOffset: CGVector(dx: 0.78, dy: 0.55)).tap()
        expectation(for: NSPredicate(format: "value BEGINSWITH 'Search: '"), evaluatedWith: sources)
        waitForExpectations(timeout: 20)
        sleep(1)
        keep("right-donut")
    }

    func testLatestLargeText() {
        let large = ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        var app = open("popover", large)
        app.buttons["Invite"].tap()
        XCTAssert(app.buttons["Send it"].waitForExistence(timeout: 20))
        sleep(1)
        keep("large-popover")
        app = open("upload", large + ["-fail", "YES"])
        XCTAssert(app.buttons["Contract"].firstMatch.waitForExistence(timeout: 20))
        keep("large-upload")
        app.buttons["Add a contract"].tap()
        XCTAssert(app.buttons["Try again: Contract with a very long name for one row.pdf"].waitForExistence(timeout: 30))
        sleep(1)
        keep("large-upload-failed")
        app = open("chart", large)
        let visits = chart(app, "Visits by month")
        XCTAssert(visits.waitForExistence(timeout: 20))
        sleep(1)
        keep("large-chart")
        visits.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.6)).tap()
        sleep(1)
        keep("large-chart-read")
        app = open("chart", large + ["-kind", "donut"])
        XCTAssert(chart(app, "Visits by source").waitForExistence(timeout: 20))
        sleep(1)
        XCTAssert(app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH '11'")).firstMatch.exists, "The total left the donut")
        keep("large-donut")
        // Its right side, in the biggest slice.
        chart(app, "Visits by source").coordinate(withNormalizedOffset: CGVector(dx: 0.85, dy: 0.68)).tap()
        sleep(1)
        keep("large-donut-read")
    }
}
