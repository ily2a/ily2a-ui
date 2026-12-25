import XCTest

/// What the web's components could do and these couldn't, until 2026-12-23.
extension PlaygroundTests {
    /// The button waits for its own work, then comes back.
    func testTaskButton() {
        let app = open("button")
        let save = app.buttons["Save changes"]
        XCTAssert(save.waitForExistence(timeout: 20))
        save.tap()
        XCTAssertEqual(save.value as? String, "Loading")
        XCTAssertFalse(save.isEnabled)
        sleep(1)
        keep("button-task")
        expectation(for: NSPredicate(format: "isEnabled == true"), evaluatedWith: save)
        waitForExpectations(timeout: 20)
    }

    func testToggleSeveral() {
        let app = open("toggle")
        let sunday = app.buttons["Sunday"]
        XCTAssert(sunday.waitForExistence(timeout: 20))
        sunday.tap()
        XCTAssert(sunday.isSelected)
        XCTAssert(app.buttons["Saturday"].isSelected)
        XCTAssertFalse(app.buttons["Friday"].isSelected)
        sleep(1)
        keep("toggle-several")
        app.buttons["Saturday"].tap()
        XCTAssertFalse(app.buttons["Saturday"].isSelected)
        XCTAssert(sunday.isSelected)
    }

    func testTabsVertical() {
        let app = open("tabs")
        let billing = app.buttons["Billing"], profile = app.buttons["Profile"]
        XCTAssert(billing.waitForExistence(timeout: 20))
        XCTAssertGreaterThan(billing.frame.minY, profile.frame.maxY)
        XCTAssertEqual(billing.frame.minX, profile.frame.minX, accuracy: 1)
        billing.tap()
        let words = app.staticTexts["Your plan and your card."]
        XCTAssert(words.waitForExistence(timeout: 20))
        XCTAssertGreaterThan(words.frame.minX, billing.frame.maxX)
        sleep(1)
        keep("tabs-vertical")
    }

    func testSpinnerFills() {
        let app = open("progress")
        let ring = any(app, "Exporting")
        XCTAssert(ring.waitForExistence(timeout: 20))
        XCTAssertEqual(ring.value as? String, "35%")
        app.buttons["Finish"].tap()
        XCTAssertEqual(ring.value as? String, "Done")
        sleep(1)
        keep("spinner-done")
    }

    /// A birthday, thirty-six years back, in a few swipes.
    func testMonthPicker() throws {
        let app = open("date")
        XCTAssert(app.buttons["Birthday"].waitForExistence(timeout: 20))
        app.buttons["Birthday"].tap()
        let title = app.buttons.matching(NSPredicate(format: "label MATCHES '[A-Z][a-z]+ [0-9]{4}'")).firstMatch
        XCTAssert(title.waitForExistence(timeout: 20))
        title.tap()
        let year = app.pickerWheels.element(boundBy: 1)
        XCTAssert(year.waitForExistence(timeout: 20))
        // The year first: this one's later months can be past the last day.
        year.adjust(toPickerWheelValue: "1990")
        app.pickerWheels.element(boundBy: 0).adjust(toPickerWheelValue: "May")
        sleep(1)
        keep("date-wheels")
        XCTAssert(app.buttons["May 1990"].waitForExistence(timeout: 20))
        app.buttons["May 1990"].tap()
        let day = app.buttons["Thursday, May 17, 1990"]
        XCTAssert(day.waitForExistence(timeout: 20))
        sleep(1)
        keep("date-far")
        day.tap()
        XCTAssert(day.waitForNonExistence(timeout: 20))
        XCTAssert((app.buttons["Birthday"].value as? String ?? "").contains("1990"))
    }

    func testCarouselLoops() {
        let app = open("carousel")
        let north = app.staticTexts["North"], west = app.staticTexts["West"]
        XCTAssert(north.waitForExistence(timeout: 20))
        sleep(1)
        XCTAssert(north.isHittable, "It doesn't open on its first slide")
        let back = app.buttons.matching(identifier: "Previous slide").element(boundBy: 2), on = app.buttons.matching(identifier: "Next slide").element(boundBy: 2)
        // Back from the first is the last, and on from there is the first again.
        back.tap()
        sleep(1)
        keep("carousel-round")
        XCTAssert(west.isHittable)
        on.tap()
        sleep(1)
        XCTAssert(north.isHittable)
        for _ in 0..<3 {
            on.tap()
            sleep(1)
        }
        XCTAssert(west.isHittable)
        west.swipeLeft()
        sleep(1)
        keep("carousel-round-again")
        XCTAssert(north.isHittable)
    }

    func testComboboxGroups() {
        let app = open("combobox")
        let country = app.textFields["Country"]
        XCTAssert(country.waitForExistence(timeout: 20))
        country.tap()
        XCTAssert(app.staticTexts["Europe"].waitForExistence(timeout: 20))
        sleep(1)
        keep("combobox-groups")
        // By another word for it.
        country.typeText("Holland")
        XCTAssert(app.buttons["Netherlands"].waitForExistence(timeout: 20))
        XCTAssertFalse(app.staticTexts["Africa"].exists)
        app.buttons["Netherlands"].tap()
        XCTAssert(app.staticTexts["Code: nl"].waitForExistence(timeout: 20))
        XCTAssertEqual(country.value as? String, "Netherlands")
        country.tap()
        country.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 11) + "Eg")
        XCTAssert(app.buttons["Egypt"].waitForExistence(timeout: 20))
        XCTAssertFalse(app.buttons["Egypt"].isEnabled)
    }

    func testMentionLoads() {
        let app = open("mention")
        let box = app.textViews["Comment"]
        XCTAssert(box.waitForExistence(timeout: 20))
        box.tap()
        box.typeText("In #")
        XCTAssert(app.buttons["library"].waitForExistence(timeout: 20))
        XCTAssert(app.staticTexts["Everyone's"].exists)
        sleep(1)
        keep("mention-loaded")
        box.typeText("rel")
        XCTAssert(app.buttons["library"].waitForNonExistence(timeout: 20))
        app.buttons["releases"].tap()
        XCTAssert(app.staticTexts["Named: releases"].waitForExistence(timeout: 20))
        // A command that runs at once leaves nothing behind.
        box.typeText("/clo")
        app.buttons["close"].tap()
        XCTAssert(app.staticTexts["Closed."].waitForExistence(timeout: 20))
        XCTAssertEqual((box.value as? String)?.trimmingCharacters(in: .whitespaces), "In #releases")
        box.typeText("@zz")
        XCTAssert(app.staticTexts["Nobody by that name."].waitForExistence(timeout: 20))
        keep("mention-nobody")
    }

    /// The bigger file fades in over the small copy: the edge of the sun goes from soft to sharp.
    func testZoomSharpens() {
        let app = open("zoom")
        let hills = any(app, "Hills that sharpen")
        XCTAssert(hills.waitForExistence(timeout: 20))
        keep("zoom-small")
        hills.tap()
        XCTAssert(app.buttons["Close"].waitForExistence(timeout: 20))
        sleep(1)
        let picture = any(app, "Hills that sharpen").frame
        let edge = CGRect(x: picture.minX + picture.width * 0.75 - 8, y: picture.minY + picture.height * 0.4 - 2, width: 16, height: 4)
        // From one pixel to the next, the small copy's edge never goes past 0.04.
        var step = 0.0
        let until = Date.now + 20
        while step < 0.15, Date.now < until {
            let row = shades(XCUIScreen.main.screenshot(), edge, of: app.frame.width, across: 48)
            step = zip(row, row.dropFirst()).map { abs($0 - $1) }.max() ?? 0
            usleep(300_000)
        }
        keep("zoom-sharp")
        XCTAssertGreaterThan(step, 0.15, "the bigger file never showed")
    }

    /// The question goes to the top and stays there while the answer comes.
    func testConversationPins() {
        let app = open("conversation", ["-pace", "3", "-pin", "YES"])
        let field = app.descendants(matching: .any).matching(NSPredicate(format: "label == 'Message' AND (elementType == 49 OR elementType == 52)")).firstMatch
        XCTAssert(field.waitForExistence(timeout: 20))
        field.tap()
        field.typeText("And why is that fast?")
        app.buttons["Send"].tap()
        let question = app.staticTexts["And why is that fast?"]
        XCTAssert(question.waitForExistence(timeout: 20))
        sleep(1)
        let top = question.frame.minY
        keep("conversation-pinned")
        XCTAssertLessThan(top, 160, "It isn't at the top")
        XCTAssertGreaterThan(top, 40, "It went past the top")
        XCTAssert(app.buttons["Send"].waitForExistence(timeout: 60))
        sleep(1)
        keep("conversation-pinned-answered")
        XCTAssertEqual(question.frame.minY, top, accuracy: 2, "It moved")
    }

    /// Taps the first few in Apple's picker, then Add. By their place: iOS 26 says that none of them can be tapped.
    func pickPhotos(_ count: Int, _ app: XCUIApplication) {
        let pictures = app.images.matching(NSPredicate(format: "label BEGINSWITH 'Photo'"))
        XCTAssert(pictures.element(boundBy: count - 1).waitForExistence(timeout: 60))
        // They're there before the picker has finished opening: once they've stopped moving, it has.
        var place = CGRect.null
        for _ in 0..<30 {
            let now = pictures.firstMatch.frame
            if now == place { break }
            place = now
            sleep(1)
        }
        for index in 0..<count { pictures.element(boundBy: index).coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap() }
        app.buttons["Add"].tap()
    }

    /// Two from Photos: Send waits for them.
    func testPromptPhotos() {
        let app = open("prompt", ["-pace", "3"])
        let attach = app.buttons["Attach files"].firstMatch
        XCTAssert(attach.waitForExistence(timeout: 20))
        attach.tap()
        XCTAssert(app.buttons["Files"].waitForExistence(timeout: 20))
        sleep(1)
        keep("prompt-menu")
        app.buttons["Photos"].tap()
        pickPhotos(2, app)
        let remove = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Remove '"))
        XCTAssert(remove.element(boundBy: 1).waitForExistence(timeout: 60))
        let send = app.buttons["Send"].firstMatch
        XCTAssertFalse(send.isEnabled, "It doesn't wait")
        keep("prompt-uploading")
        expectation(for: NSPredicate(format: "isEnabled == true"), evaluatedWith: send)
        waitForExpectations(timeout: 60)
        sleep(1)
        keep("prompt-uploaded")
        remove.firstMatch.tap()
        XCTAssert(remove.element(boundBy: 1).waitForNonExistence(timeout: 20))
        send.tap()
        XCTAssert(app.staticTexts.matching(NSPredicate(format: "label CONTAINS '1 attached'")).firstMatch.waitForExistence(timeout: 20))
    }
}
