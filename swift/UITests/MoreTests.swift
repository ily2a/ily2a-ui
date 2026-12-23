import XCTest

/// The components that came after the first eighteen, tested the same way.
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

    func any(_ app: XCUIApplication, _ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    func testAvatar() throws {
        let app = try check("avatar") { any($0, "Ada Lovelace") }
        // Three of five, then how many are left.
        XCTAssert(any(app, "and 2 more").exists)
    }

    func testBadge() throws { try check("badge") { $0.staticTexts["Draft"] } }

    func testAlert() throws {
        let app = try check("alert") { $0.buttons["Try again"] }
        app.buttons["Try again"].tap()
        XCTAssert(app.staticTexts["Trying again."].waitForExistence(timeout: 20))
        app.buttons["Close"].tap()
        XCTAssert(app.buttons["Try again"].waitForNonExistence(timeout: 20))
    }

    func testSkeleton() throws {
        let app = try check("skeleton") { $0.buttons["Load it"] }
        app.buttons["Load it"].tap()
        XCTAssert(app.staticTexts["Ada Lovelace"].waitForExistence(timeout: 20))
        sleep(1)
        keep("skeleton-loaded")
    }

    func testCalendar() throws {
        let app = try check("calendar") { $0.staticTexts["June 2026"].firstMatch }
        let day = app.buttons["Friday, June 12, 2026"].firstMatch
        day.tap()
        XCTAssert(day.isSelected)
        XCTAssertFalse(app.buttons["Saturday, June 13, 2026"].firstMatch.isEnabled)
        app.buttons["Next month"].firstMatch.tap()
        XCTAssert(app.staticTexts["July 2026"].waitForExistence(timeout: 20))
        sleep(1)
        keep("calendar-turned")
    }

    func testDate() throws {
        let app = try check("date") { $0.buttons["Delivery day"] }
        app.buttons["Delivery day"].tap()
        XCTAssert(app.buttons["June 15"].waitForExistence(timeout: 20))
        sleep(1)
        keep("date-open")
        app.buttons["June 15"].tap()
        XCTAssert(app.buttons["June 1"].waitForNonExistence(timeout: 20))
        XCTAssert((app.buttons["Delivery day"].value as? String ?? "").contains("15"))
    }

    func testCarousel() throws {
        let app = try check("carousel") { $0.buttons["Next slide"].firstMatch }
        app.buttons["Next slide"].firstMatch.tap()
        sleep(1)
        XCTAssert(app.staticTexts["Library"].isHittable)
        keep("carousel-next")
        app.staticTexts["Library"].swipeLeft()
        sleep(1)
        XCTAssert(app.staticTexts["Notes"].isHittable)
    }

    func testCombobox() throws {
        let app = try check("combobox") { $0.textFields["City"] }
        let city = app.textFields["City"]
        city.tap()
        city.typeText("Li")
        XCTAssert(app.buttons["Lisbon"].waitForExistence(timeout: 20))
        XCTAssertFalse(app.buttons["Paris"].exists)
        sleep(1)
        keep("combobox-open")
        app.buttons["Lisbon"].tap()
        XCTAssert(app.buttons["Berlin"].waitForNonExistence(timeout: 20))
        XCTAssertEqual(city.value as? String, "Lisbon")
    }

    func testNumber() throws {
        let app = try check("number") { $0.textFields["Guests"] }
        let guests = app.textFields["Guests"]
        XCTAssertEqual(guests.value as? String, "2")
        let more = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Guests'")).element(boundBy: 1)
        for _ in 0..<8 where more.isEnabled { more.tap() }
        XCTAssertEqual(guests.value as? String, "8")
        sleep(1)
        keep("number-most")
    }

    func testRating() throws {
        let app = try check("rating") { any($0, "Your stay") }
        let stay = any(app, "Your stay")
        XCTAssertEqual(stay.value as? String, "3 out of 5")
        stay.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5)).tap()
        XCTAssertEqual(stay.value as? String, "5 out of 5")
        XCTAssertEqual(any(app, "Everyone's score").value as? String, "4.3 out of 5")
        sleep(1)
        keep("rating-five")
    }

    func testSteps() throws {
        let app = try check("steps") { $0.textFields["Your name"] }
        XCTAssertFalse(app.buttons["Next"].isEnabled)
        app.textFields["Your name"].tap()
        app.textFields["Your name"].typeText("Ada\n")
        app.buttons["Next"].tap()
        XCTAssert(app.staticTexts["The free plan is enough to start."].waitForExistence(timeout: 20))
        app.buttons["Next"].tap()
        XCTAssert(app.staticTexts["All set, Ada."].waitForExistence(timeout: 20))
        sleep(1)
        keep("steps-last")
        app.buttons["Finish"].tap()
        XCTAssert(app.staticTexts["Your account is ready."].waitForExistence(timeout: 20))
    }

    func testTags() throws {
        let app = try check("tags") { $0.textFields["Skills"] }
        let skills = app.textFields["Skills"]
        skills.tap()
        skills.typeText("Design,")
        XCTAssert(app.buttons["Remove Design"].waitForExistence(timeout: 20))
        skills.typeText("Me")
        XCTAssert(app.buttons["Metal"].waitForExistence(timeout: 20))
        sleep(1)
        keep("tags-typing")
        app.buttons["Metal"].tap()
        XCTAssert(app.buttons["Remove Metal"].waitForExistence(timeout: 20))
        app.buttons["Remove Motion"].tap()
        XCTAssert(app.buttons["Remove Motion"].waitForNonExistence(timeout: 20))
    }

    func testZoom() throws {
        let app = try check("zoom") { any($0, "A sun over hills") }
        any(app, "A sun over hills").tap()
        XCTAssert(app.buttons["Close"].waitForExistence(timeout: 20))
        sleep(1)
        keep("zoom-open")
        try audit(app, "zoom")
        app.buttons["Close"].tap()
        XCTAssert(app.buttons["Close"].waitForNonExistence(timeout: 20))
        sleep(1)
        keep("zoom-closed")
    }

    // MARK: The chat set

    func testConversation() throws {
        let app = open("conversation", ["-pace", "4"])
        let field = app.descendants(matching: .any).matching(NSPredicate(format: "label == 'Message' AND (elementType == 49 OR elementType == 52)")).firstMatch
        XCTAssert(field.waitForExistence(timeout: 20))
        sleep(1)
        XCTAssert(app.buttons["Looked in 2 places"].exists)
        keep("conversation")
        try audit(app, "conversation")
        field.tap()
        field.typeText("And why is that fast?")
        app.buttons["Send"].tap()
        XCTAssert(app.buttons["Stop"].waitForExistence(timeout: 20))
        sleep(2)
        keep("conversation-writing")
        XCTAssert(app.buttons["Send"].waitForExistence(timeout: 60))
        field.typeText("Again")
        app.buttons["Send"].tap()
        sleep(2)
        app.buttons["Stop"].tap()
        XCTAssert(app.staticTexts["Stopped"].waitForExistence(timeout: 20))
        XCTAssert(app.buttons["Try again"].exists)
        sleep(1)
        keep("conversation-stopped")
    }

    func testMessage() throws { try check("message") { $0.buttons["Try again"] } }

    func testPrompt() throws {
        let app = try check("prompt") { $0.buttons["Attach files"] }
        XCTAssertFalse(app.buttons["Send"].firstMatch.isEnabled)
        let field = app.descendants(matching: .any).matching(NSPredicate(format: "label == 'Message' AND (elementType == 49 OR elementType == 52)")).firstMatch
        field.tap()
        field.typeText("One\nTwo\nThree")
        sleep(1)
        keep("prompt-typing")
        app.buttons["Send"].firstMatch.tap()
        XCTAssert(app.buttons["Stop"].waitForExistence(timeout: 20))
        sleep(1)
        keep("prompt-busy")
        app.buttons["Stop"].tap()
        XCTAssert(app.buttons["Stop"].waitForNonExistence(timeout: 20))
    }

    func testAttachment() throws {
        let app = try check("attachment") { $0.buttons["Remove Notes.txt"] }
        app.buttons["Finish sending"].tap()
        app.buttons["Remove Notes.txt"].tap()
        XCTAssert(app.buttons["Remove Notes.txt"].waitForNonExistence(timeout: 20))
        sleep(1)
        keep("attachment-sent")
    }

    func testShimmer() throws { try check("shimmer") { $0.staticTexts["Drafting a reply…"].firstMatch } }

    func testTrace() throws {
        let app = try check("trace") { $0.buttons["Next step"] }
        app.buttons["Next step"].tap()
        sleep(1)
        keep("trace-next")
        app.buttons["Next step"].tap()
        app.buttons["Next step"].tap()
        // Done, it folds by itself.
        let title = app.buttons["Looked in 3 places"]
        XCTAssert(title.waitForExistence(timeout: 20))
        XCTAssertEqual(title.value as? String, "Collapsed")
        title.tap()
        XCTAssertEqual(title.value as? String, "Expanded")
        sleep(1)
        keep("trace-done")
    }

    // MARK: The rest

    func testCopy() throws {
        let app = try check("copy") { $0.buttons["Copy the command"] }
        app.buttons["Copy the command"].tap()
        // "Copied" itself is gone in a second, too soon for a busy Mac to look for: the page keeps count.
        XCTAssert(app.staticTexts["Copied once."].waitForExistence(timeout: 20))
        keep("copy-copied")
        XCTAssert(app.buttons["Copy the command"].waitForExistence(timeout: 20))
    }

    func testTimeline() throws { try check("timeline") { any($0, "Project") } }

    func testReveal() throws {
        let app = open("reveal")
        XCTAssert(app.buttons["Play again"].waitForExistence(timeout: 20))
        sleep(4)
        keep("reveal")
        try audit(app, "reveal")
        app.buttons["Play again"].tap()
        usleep(500_000)
        keep("reveal-playing")
    }

    func testQuestionnaire() throws {
        let app = try check("questionnaire") { $0.buttons["A portfolio"] }
        // A tap answers, and it moves on by itself.
        app.buttons["A portfolio"].tap()
        XCTAssert(app.buttons["Motion"].waitForExistence(timeout: 20))
        app.buttons["Motion"].tap()
        app.buttons["Forms"].tap()
        sleep(1)
        keep("questionnaire-several")
        app.buttons["Next"].tap()
        XCTAssert(app.buttons["Skip"].waitForExistence(timeout: 20))
        app.buttons["This month"].tap()
        sleep(1)
        // Nothing is sent by a tap.
        app.buttons["Send"].tap()
        XCTAssert(app.buttons["Send"].waitForNonExistence(timeout: 20))
        sleep(1)
        keep("questionnaire-sent")
    }

    func testCropper() throws {
        let app = try check("cropper") { $0.buttons["Turn"] }
        app.buttons["Turn"].tap()
        app.buttons["Flip"].tap()
        let box = any(app, "Crop").coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        box.press(forDuration: 0.1, thenDragTo: box.withOffset(CGVector(dx: 40, dy: 40)))
        app.buttons["Save photo"].tap()
        sleep(1)
        keep("cropper-saved")
        XCTAssert(any(app, "The saved photo").exists)
    }

    func testConfirm() throws {
        let app = try check("confirm") { $0.buttons["Delete project"] }
        app.buttons["Delete project"].tap()
        XCTAssert(app.buttons["Delete it"].waitForExistence(timeout: 20))
        sleep(1)
        keep("confirm-open")
        try audit(app, "confirm")
        // A tap outside doesn't close it.
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.9)).tap()
        sleep(1)
        XCTAssert(app.buttons["Delete it"].exists)
        // It fails, says so, and stays.
        app.buttons["Delete it"].tap()
        XCTAssert(app.staticTexts["That didn't work. Try again."].waitForExistence(timeout: 20))
        sleep(1)
        keep("confirm-failed")
        app.buttons["Delete it"].tap()
        XCTAssert(app.staticTexts["The project is gone."].waitForExistence(timeout: 20))
        XCTAssert(app.buttons["Delete it"].waitForNonExistence(timeout: 20))
    }

    func testCode() throws {
        let app = try check("code") { $0.buttons["Copy code"].firstMatch }
        app.buttons["Copy code"].firstMatch.tap()
        XCTAssert(app.buttons["Copy code"].firstMatch.waitForExistence(timeout: 20))
    }

    func testMention() throws {
        let app = try check("mention") { $0.textViews["Comment"] }
        let box = app.textViews["Comment"]
        box.tap()
        box.typeText("Ask @ko")
        XCTAssert(app.buttons["Kofi Mensah"].waitForExistence(timeout: 20))
        XCTAssertFalse(app.buttons["Ada Lovelace"].exists)
        sleep(1)
        keep("mention-open")
        app.buttons["Kofi Mensah"].tap()
        XCTAssert(app.staticTexts["Named: Kofi Mensah"].waitForExistence(timeout: 20))
        box.typeText("today")
        XCTAssertEqual(box.value as? String, "Ask @Kofi Mensah today")
        sleep(1)
        keep("mention-picked")
        // Back into the name, it goes whole.
        box.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 7))
        XCTAssert(app.staticTexts["Nobody named yet."].waitForExistence(timeout: 20))
        // The rest of the name goes once the keys rest.
        sleep(1)
        XCTAssertEqual((box.value as? String)?.trimmingCharacters(in: .whitespaces), "Ask")
        // Delete held down over a name: more goes while the name does.
        box.typeText("@gr")
        app.buttons["Grace Hopper"].tap()
        XCTAssert(app.staticTexts["Named: Grace Hopper"].waitForExistence(timeout: 20))
        box.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 30))
        XCTAssert(app.staticTexts["Nobody named yet."].waitForExistence(timeout: 20), "It closed")
        sleep(1)
        XCTAssertEqual(box.value as? String ?? "", "")
    }

    func testSortable() throws {
        let app = try check("sortable") { any($0, "Up next") }
        func row(_ name: String) -> XCUIElement { app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", name + ",")).firstMatch }
        func order(_ names: String) -> XCUIElement { app.staticTexts["Order: " + names] }
        XCTAssert(row("Slow Signal").exists)
        // By its grip: at once.
        let grip = row("Slow Signal").coordinate(withNormalizedOffset: CGVector(dx: 0, dy: 0.5)).withOffset(CGVector(dx: 20, dy: 0))
        grip.press(forDuration: 0.05, thenDragTo: grip.withOffset(CGVector(dx: 0, dy: 100)), withVelocity: .slow, thenHoldForDuration: 0.3)
        XCTAssert(order("Glass Hours, Violet Static, Slow Signal, Paper Moons, Low Tide").waitForExistence(timeout: 20))
        sleep(1)
        keep("sortable-moved")
        // Anywhere on it, after a moment, and up past the end.
        let last = row("Low Tide").coordinate(withNormalizedOffset: CGVector(dx: 0.6, dy: 0.5))
        last.press(forDuration: 0.6, thenDragTo: last.withOffset(CGVector(dx: 0, dy: -260)), withVelocity: .slow, thenHoldForDuration: 0.3)
        XCTAssert(order("Low Tide, Glass Hours, Violet Static, Slow Signal, Paper Moons").waitForExistence(timeout: 20))
        // A swipe scrolls, and moves nothing. Neither does a row that's off.
        let middle = row("Violet Static").coordinate(withNormalizedOffset: CGVector(dx: 0.6, dy: 0.5))
        middle.press(forDuration: 0, thenDragTo: middle.withOffset(CGVector(dx: 0, dy: 120)), withVelocity: .fast, thenHoldForDuration: 0)
        let off = row("Side A").coordinate(withNormalizedOffset: CGVector(dx: 0.6, dy: 0.5))
        off.press(forDuration: 0.6, thenDragTo: off.withOffset(CGVector(dx: 0, dy: 60)))
        sleep(1)
        XCTAssert(order("Low Tide, Glass Hours, Violet Static, Slow Signal, Paper Moons").exists)
        XCTAssertLessThan(row("Side A").frame.minY, row("Side B").frame.minY)
    }

    /// Held at the screen's edge, a row takes the page along, down to the list's end and back.
    func testSortableScrolls() {
        let app = open("sortable")
        let row = app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Track 1,'")).firstMatch
        XCTAssert(row.waitForExistence(timeout: 20))
        XCTAssertEqual(row.value as? String, "1 of 30")
        func drag(to y: CGFloat) {
            let corner = app.coordinate(withNormalizedOffset: .zero)
            let grip = corner.withOffset(CGVector(dx: 40, dy: row.frame.midY))
            grip.press(forDuration: 0.05, thenDragTo: corner.withOffset(CGVector(dx: 40, dy: y)), withVelocity: .default, thenHoldForDuration: 4)
            sleep(1)
        }
        drag(to: app.frame.height - 45)
        keep("sortable-end")
        XCTAssertEqual(row.value as? String, "30 of 30")
        XCTAssert(row.isHittable, "It left the screen")
        drag(to: 70)
        keep("sortable-start")
        XCTAssertEqual(row.value as? String, "1 of 30")
        XCTAssert(row.isHittable, "It left the screen")
    }

    func testMoreTint() {
        for page in ["avatar", "calendar", "steps", "message", "questionnaire", "sortable"] {
            _ = open(page, ["-tint", "YES"])
            sleep(4)
            keep("tint-\(page)")
        }
    }

    private func large(_ pages: [String]) {
        for page in pages {
            _ = open(page, ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"])
            sleep(3)
            keep("large-\(page)")
        }
    }

    func testPickersLargeText() { large(["avatar", "badge", "alert", "calendar", "date", "carousel", "combobox", "number", "rating", "steps", "tags"]) }
    func testChatLargeText() { large(["conversation", "message", "prompt", "attachment", "trace", "copy", "timeline", "reveal", "questionnaire", "cropper", "confirm", "code", "mention", "sortable"]) }
}
