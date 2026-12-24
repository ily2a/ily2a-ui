import XCTest

/// The docs' videos. Each scene opens one component on its own (`-clip`), uses it, and leaves it as it found it.
/// `clip.sh` records them, a group at a time.
@MainActor
final class ClipTests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() async throws {
        // A scene that goes wrong doesn't stop the ones after it.
        continueAfterFailure = true
    }

    // MARK: Hands

    private func open(_ clip: String) {
        app = XCUIApplication()
        app.launchArguments = ["-clip", clip, "-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        // The marker first, then the component at rest.
        rest(3.5)
    }

    private func rest(_ seconds: Double) { usleep(UInt32(seconds * 1_000_000)) }

    private func any(_ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    private func starts(_ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
    }

    private func thumb(_ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@ AND value != nil", label)).firstMatch
    }

    private func point(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y))
    }

    /// Its middle, or another part of it, worked out once: later taps don't have to look for it.
    private func at(_ element: XCUIElement, _ x: CGFloat = 0.5, _ y: CGFloat = 0.5) -> XCUICoordinate {
        XCTAssert(element.waitForExistence(timeout: 20), "\(element) isn't there")
        let frame = element.frame
        return point(frame.minX + frame.width * x, frame.minY + frame.height * y)
    }

    private func tap(_ places: XCUICoordinate..., pause: Double = 0.6) {
        for place in places {
            place.tap()
            rest(pause)
        }
    }

    private func drag(_ from: XCUICoordinate, _ x: CGFloat, _ y: CGFloat, speed: CGFloat = 220) {
        from.press(forDuration: 0.1, thenDragTo: from.withOffset(CGVector(dx: x, dy: y)), withVelocity: XCUIGestureVelocity(speed), thenHoldForDuration: 0.2)
        rest(0.5)
    }

    private func enter(_ text: String) {
        for letter in text { app.typeText(String(letter)) }
        rest(0.7)
    }

    private func erase(_ count: Int) {
        app.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: count))
        rest(0.4)
    }

    /// On nothing, over the keyboard: it puts it away.
    private func leave() {
        point(380, 510).tap()
        rest(1.5)
    }

    // MARK: Scenes

    func test1Controls() {
        open("button")
        let send = at(app.buttons["Send message"])
        for name in ["Primary", "CTA", "Glass", "Ghost"] {
            at(app.buttons[name]).press(forDuration: 0.35)
            rest(0.2)
        }
        send.tap()
        rest(4)

        open("toggle")
        let italic = at(any("Italic")), wrap = at(any("Wrap lines"))
        let left = at(app.buttons["Left"]), center = at(app.buttons["Center"]), right = at(app.buttons["Right"])
        tap(italic, wrap, right, center, left, wrap, italic)
        rest(1)

        open("checkbox")
        let all = at(starts("Everything"), 0.1), releases = at(starts("Releases"), 0.1), tips = at(starts("Tips"), 0.1)
        tap(all, tips, releases)
        rest(1)

        open("switch")
        let digest = at(starts("Weekly digest")), quiet = at(starts("Reduce the noise"))
        tap(digest, quiet, quiet, digest)
        rest(1)

        open("slider")
        // Where 40 is on the first track.
        let volume = point(166, 123), low = at(thumb("Price, Lowest price")), high = at(thumb("Price, Highest price"))
        drag(volume, 120, 0)
        drag(low, 60, 0)
        drag(high, 80, 0)
        drag(high.withOffset(CGVector(dx: 80, dy: 0)), -80, 0)
        drag(low.withOffset(CGVector(dx: 60, dy: 0)), -60, 0)
        drag(volume.withOffset(CGVector(dx: 120, dy: 0)), -120, 0)
        rest(1)
    }

    func test2Choices() {
        open("tabs")
        let design = at(app.buttons["Design"]), build = at(app.buttons["Build it"]), ship = at(app.buttons["Ship"])
        tap(build, ship, design, pause: 0.9)
        rest(1)

        open("radio")
        let email = at(app.buttons["Email"], 0.1), phone = at(app.buttons["Phone"], 0.1), text = at(app.buttons["Text"], 0.1)
        tap(phone, text, email, pause: 0.8)
        rest(1)

        open("rating")
        let third = point(150, 131)
        drag(third, 111, 0, speed: 160)
        rest(0.5)
        tap(third)
        rest(1)

        open("number")
        let steps = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Guests'"))
        let less = at(steps.element(boundBy: 0)), more = at(steps.element(boundBy: 1))
        tap(more, more, more, less, less, less, pause: 0.4)
        rest(1)
    }

    /// Twice through: finding the options stops the picture for a moment, so that's done on the first, which isn't kept.
    func testSelect() {
        open("select")
        let role = at(app.buttons["Role"])
        role.tap()
        rest(1)
        let engineer = at(app.buttons["Engineer"]), both = at(app.buttons["Design engineer"])
        let designer = engineer.withOffset(CGVector(dx: 0, dy: engineer.screenPoint.y - both.screenPoint.y))
        designer.tap()
        rest(3)
        tap(role, engineer, role, designer, pause: 1.6)
        rest(2)
    }

    func test3Fields() {
        open("input")
        let name = at(app.textFields["Name"]), email = at(app.textFields["Email"]), eye = at(app.buttons["Show password"])
        name.tap()
        enter("Ily")
        email.tap()
        enter("ily2a.net")
        erase(9)
        name.tap()
        rest(0.3)
        erase(6)
        leave()
        tap(eye, eye, pause: 1)
        rest(1)

        open("textarea")
        at(app.descendants(matching: .any).matching(NSPredicate(format: "label == 'Your message' AND (elementType == 49 OR elementType == 52)")).firstMatch).tap()
        enter("A song list\nyou can drag,\nthen a video of it,\nthen forty more.")
        erase(80)
        leave()

        open("search")
        let search = app.searchFields["Search components"].exists ? app.searchFields["Search components"] : app.textFields["Search components"]
        at(search).tap()
        enter("button")
        at(app.buttons["Clear search"].firstMatch).tap()
        rest(0.8)
        leave()

        open("combobox")
        at(app.textFields["City"]).tap()
        rest(0.8)
        enter("Li")
        at(app.buttons["Lisbon"]).tap()
        rest(1)
        at(app.buttons["Clear"]).tap()
        rest(0.8)
        leave()

        open("tags")
        at(app.textFields["Skills"]).tap()
        enter("Fig")
        at(app.buttons["Figma"]).tap()
        rest(0.6)
        enter("Ink,")
        at(app.buttons["Remove Ink"]).tap()
        rest(0.6)
        at(app.buttons["Remove Figma"]).tap()
        rest(0.6)
        leave()
    }

    func test4Typing() {
        open("otp")
        at(app.textFields["Login code"]).tap()
        rest(0.5)
        enter("123999")
        rest(3)
        enter("123456")
        rest(6)

        open("mention")
        at(app.textViews["Comment"]).tap()
        enter("Ask @ko")
        at(app.buttons["Kofi Mensah"]).tap()
        rest(0.6)
        enter("today")
        erase(20)
        leave()
    }

    func test9Chat() {
        open("prompt")
        let message = NSPredicate(format: "label == 'Message' AND (elementType == 49 OR elementType == 52)")
        at(app.descendants(matching: .any).matching(message).firstMatch).tap()
        enter("Which songs are on it?")
        at(app.buttons["Send"]).tap()
        rest(2)
        at(app.buttons["Stop"]).tap()
        rest(0.8)
        leave()

        open("conversation")
        at(app.descendants(matching: .any).matching(message).firstMatch).tap()
        rest(2)
        enter("What's a view?")
        at(app.buttons["Send"]).tap()
        rest(10)
    }

    func test5Panels() {
        open("accordion")
        let first = at(app.buttons["Is the code mine?"], 0.5, 0.5), match = app.buttons["Will it match my app?"], updates = app.buttons["What about updates?"]
        at(match).tap()
        rest(1)
        at(updates).tap()
        rest(1)
        first.tap()
        rest(2)

        open("alert")
        at(app.buttons["Close"]).tap()
        rest(4)

        open("dialog")
        let rename = at(app.buttons["Rename project"])
        rename.tap()
        rest(1.2)
        // By its title, down.
        let title = at(app.staticTexts["Rename project"].firstMatch)
        drag(title, 0, 220, speed: 500)
        rest(2)

        open("confirm")
        at(app.buttons["Delete project"]).tap()
        rest(1)
        at(app.buttons["Delete it"]).tap()
        rest(4)

        open("toast")
        let save = at(app.buttons["Save"]), archive = at(app.buttons["Archive"]), send = at(app.buttons["Send"])
        tap(save, archive, send, pause: 0.8)
        rest(9)
    }

    func test6Dates() {
        open("calendar")
        let eleventh = at(app.buttons["Thursday, June 11, 2026"].firstMatch), sixteenth = at(app.buttons["Tuesday, June 16, 2026"].firstMatch)
        let next = at(app.buttons["Next month"].firstMatch), previous = at(app.buttons["Previous month"].firstMatch)
        tap(sixteenth, pause: 0.8)
        tap(next, previous, pause: 1)
        tap(eleventh)
        rest(1)

        open("date")
        let day = at(app.buttons["Delivery day"])
        day.tap()
        let one = at(app.buttons["June 1"].firstMatch), fifteen = at(app.buttons["June 15"].firstMatch)
        rest(0.6)
        tap(fifteen, day, one, pause: 1)
        rest(1)

        open("carousel")
        let forward = at(app.buttons["Next slide"].firstMatch)
        tap(forward, forward, pause: 0.9)
        for _ in 1...2 {
            point(90, 180).press(forDuration: 0.02, thenDragTo: point(320, 180), withVelocity: XCUIGestureVelocity(900), thenHoldForDuration: 0)
            rest(1)
        }
        rest(1)

        open("steps")
        let onward = at(app.buttons["Next"])
        tap(onward, onward, pause: 1)
        let back = at(app.buttons["Back"])
        tap(back, back, pause: 1)
        rest(1)

        open("progress")
        let add = at(app.buttons["Add 25%"]), finish = at(app.buttons["Finish"]), reset = at(app.buttons["Reset"])
        tap(add, add, finish, reset, pause: 0.9)
        rest(1)
    }

    func test7Pictures() {
        open("zoom")
        at(any("A sun over hills")).tap()
        rest(1.5)
        drag(point(201, 420), 0, 180, speed: 500)
        rest(2)

        open("cropper")
        let crop = at(any("Crop")), zoom = at(thumb("Zoom")), turn = at(app.buttons["Turn"]), flip = at(app.buttons["Flip"])
        drag(zoom, 70, 0)
        drag(crop, -60, 30, speed: 160)
        tap(turn, flip, pause: 0.8)
        point(200, 800).tap()
        rest(2)

        open("copy")
        tap(at(app.buttons["Copy the link"]), at(app.buttons["Copy the address"]), pause: 1.8)
        rest(1.5)

        open("code")
        at(app.buttons["Copy code"].firstMatch).tap()
        rest(3)

        open("skeleton")
        rest(2.5)
        let load = at(app.buttons["Load it"])
        load.tap()
        rest(2)
        at(app.buttons["Load again"]).tap()
        rest(4)

        open("questionnaire")
        at(app.buttons["A portfolio"]).tap()
        rest(1)
        tap(at(app.buttons["Motion"]), at(app.buttons["Forms"]), at(app.buttons["Next"]))
        rest(0.4)
        tap(at(app.buttons["This month"]), at(app.buttons["Send"]))
        rest(5)
    }

    // MARK: The fourteen of 2026-12-24

    func testNew1Rows() {
        open("tabbar")
        let home = at(app.buttons["Home"].firstMatch), search = at(app.buttons["Search"].firstMatch)
        let inbox = at(app.buttons["Inbox"].firstMatch), you = at(app.buttons["You"].firstMatch)
        tap(search, inbox, you, home, pause: 1)
        rest(1)

        open("menu")
        let options = at(app.buttons["File options"]), row = at(any("Hold this row, It opens its own menu."), 0.3)
        options.tap()
        rest(1)
        // A switch, to iOS.
        at(any("Show hidden files")).tap()
        rest(0.9)
        at(any("Show hidden files")).tap()
        rest(0.7)
        at(app.buttons["Move to"]).tap()
        rest(1)
        at(app.buttons["Drafts"]).tap()
        rest(1.2)
        row.press(forDuration: 0.7)
        rest(1.2)
        at(app.buttons["Pin"].firstMatch).tap()
        rest(2)

        open("hold")
        let delete = at(app.buttons["Hold to delete"]), pay = at(app.buttons["Hold to pay"])
        delete.tap()
        rest(2.2)
        delete.press(forDuration: 1.6)
        rest(2)
        pay.press(forDuration: 1.6)
        rest(2.5)

        open("pull")
        drag(point(200, 200), 0, 300, speed: 400)
        rest(7)

        open("item")
        let grace = at(starts("Grace Hopper")), ada = at(starts("Ada Lovelace"))
        drag(ada.withOffset(CGVector(dx: 120, dy: 0)), -170, 0, speed: 400)
        rest(0.8)
        ada.withOffset(CGVector(dx: -100, dy: 0)).tap()
        rest(0.8)
        for _ in 1...2 {
            drag(grace.withOffset(CGVector(dx: -150, dy: 0)), 310, 0, speed: 500)
            rest(1)
        }
        rest(1)
    }

    func testNew2Fields() {
        open("time")
        let field = at(app.buttons["Starts at"])
        field.tap()
        rest(1)
        let hours = at(app.pickerWheels.element(boundBy: 0)), minutes = at(app.pickerWheels.element(boundBy: 1)), done = at(app.buttons["Done"])
        let morning = at(app.buttons["Morning"])
        let below = CGVector(dx: 0, dy: 30)
        tap(hours.withOffset(below), minutes.withOffset(below), minutes.withOffset(below), pause: 0.8)
        done.tap()
        rest(1.2)
        field.tap()
        rest(0.8)
        morning.tap()
        rest(2)

        open("voice")
        at(app.buttons["Speak"].firstMatch).tap()
        rest(4)
        at(app.buttons["Done"]).tap()
        rest(5)

        open("meter")
        let add = at(app.buttons["Add a film"]), bin = at(app.buttons["Empty the bin"])
        tap(add, add, bin, pause: 1.2)
        rest(1)

        open("color")
        let rose = at(app.buttons["Rose"]), moss = at(app.buttons["Moss"]), amethyst = at(app.buttons["Amethyst"])
        // Its thumb, then the hue's.
        drag(point(67, 121), 190, 30, speed: 260)
        drag(point(269, 292), -150, 0, speed: 220)
        tap(rose, moss, amethyst, pause: 0.9)
        rest(1)
    }

    func testNew3Pictures() {
        open("compare")
        let middle = at(any("A sun over hills, in grey and in colour"))
        drag(middle, -120, 0)
        drag(middle.withOffset(CGVector(dx: -120, dy: 0)), 240, 0)
        drag(middle.withOffset(CGVector(dx: 120, dy: 0)), -120, 0)
        rest(1)

        open("stack")
        let card = point(200, 180)
        for side in [-190.0, 190, -190] {
            card.press(forDuration: 0.05, thenDragTo: card.withOffset(CGVector(dx: side, dy: 0)), withVelocity: 600, thenHoldForDuration: 0)
            rest(1.2)
        }
        rest(1)

        open("activity")
        let grid = any("Contributions")
        let last = at(grid, 1, 0)
        let day = last.withOffset(CGVector(dx: -8, dy: 137))
        tap(day.withOffset(CGVector(dx: -90, dy: -36)), day.withOffset(CGVector(dx: -36, dy: 18)), day, day, pause: 1)
        rest(1)

        for still in ["empty", "marker"] {
            open(still)
            rest(2)
        }
    }

    /// What shows the spinner's ring.
    func testSpinners() {
        for (clip, seconds) in [("spinner", 12.0), ("attachment", 13)] {
            open(clip)
            rest(seconds)
        }

        open("otp")
        at(app.textFields["Login code"]).tap()
        rest(0.5)
        enter("123999")
        rest(3)
        enter("123456")
        rest(6)
    }

    /// These move by themselves: long enough for two rounds of each.
    func test8Alone() {
        for (clip, seconds) in [
            ("avatar", 2.0), ("badge", 7), ("shimmer", 8), ("spinner", 5), ("message", 18), ("attachment", 13), ("trace", 19), ("timeline", 14), ("reveal", 12),
        ] {
            open(clip)
            rest(seconds)
        }
    }
}
