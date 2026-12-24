import XCTest

/// Temporary: uses each one as its docs video shows it, and leaves it as it found it.
@MainActor
final class ThreeClipTests: XCTestCase {
    private var app: XCUIApplication!

    private func open(_ clip: String) {
        app = XCUIApplication()
        app.launchArguments = ["-clip", clip, "-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        rest(3.5)
    }

    private func rest(_ seconds: Double) { usleep(UInt32(seconds * 1_000_000)) }

    private func any(_ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    private func point(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y))
    }

    private func at(_ element: XCUIElement, _ x: CGFloat = 0.5, _ y: CGFloat = 0.5) -> XCUICoordinate {
        XCTAssert(element.waitForExistence(timeout: 20), "\(element) isn't there")
        let frame = element.frame
        return point(frame.minX + frame.width * x, frame.minY + frame.height * y)
    }

    /// As long as a finger's, so the button is seen going in.
    private func press(_ place: XCUICoordinate) { place.press(forDuration: 0.2) }

    private func tap(_ places: XCUICoordinate..., pause: Double) {
        for place in places {
            place.tap()
            rest(pause)
        }
    }

    private func drag(_ from: XCUICoordinate, _ x: CGFloat, _ y: CGFloat, speed: CGFloat) {
        from.press(forDuration: 0.1, thenDragTo: from.withOffset(CGVector(dx: x, dy: y)), withVelocity: XCUIGestureVelocity(speed), thenHoldForDuration: 0.2)
        rest(0.5)
    }

    func testPopover() {
        open("popover")
        let invite = at(app.buttons["Invite"]), settings = at(app.buttons["Notify me about"])
        press(invite)
        rest(1)
        let email = at(app.textFields["Email"]), send = at(app.buttons["Send it"])
        email.tap()
        rest(0.8)
        for letter in "ada@ily2a.net" { app.typeText(String(letter)) }
        rest(0.7)
        press(send)
        rest(1.6)
        press(settings)
        rest(1)
        let releases = at(any("Releases"), 0.9)
        releases.tap()
        rest(0.9)
        releases.tap()
        rest(0.9)
        point(200, 700).tap()
        rest(2)
    }

    func testMenu() {
        open("menu")
        let options = at(app.buttons["File options"]), row = at(any("Hold this row, It opens its own menu."), 0.3)
        press(options)
        rest(1)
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
    }

    func testDate() {
        open("date")
        let day = at(app.buttons["Delivery day"])
        day.tap()
        let one = at(app.buttons["June 1"].firstMatch), fifteen = at(app.buttons["June 15"].firstMatch)
        rest(0.6)
        tap(fifteen, day, one, pause: 1)
        rest(1)
    }

    func testTime() {
        open("time")
        let field = at(app.buttons["Starts at"])
        field.tap()
        rest(1)
        let hours = at(app.pickerWheels.element(boundBy: 0)), minutes = at(app.pickerWheels.element(boundBy: 1)), done = at(app.buttons["Done"])
        let morning = at(app.buttons["Morning"])
        let below = CGVector(dx: 0, dy: 30)
        tap(hours.withOffset(below), minutes.withOffset(below), minutes.withOffset(below), pause: 0.8)
        press(done)
        rest(1.2)
        field.tap()
        rest(0.8)
        press(morning)
        rest(2)
    }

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

    func testDialog() {
        open("dialog")
        press(at(app.buttons["Rename project"]))
        rest(1.2)
        // By its title, down.
        drag(at(app.staticTexts["Rename project"].firstMatch), 0, 220, speed: 500)
        rest(2)
    }

    func testConfirm() {
        open("confirm")
        press(at(app.buttons["Delete project"]))
        rest(1)
        press(at(app.buttons["Delete it"]))
        rest(4)
    }

    /// Not for the docs: six openings, for the squares that each start their own way.
    func testStarts() {
        open("starts")
        let button = at(app.buttons["Open"])
        for _ in 1...6 {
            button.tap()
            rest(1)
            point(200, 700).tap()
            rest(0.8)
        }
    }

    func testZoom() {
        open("zoom")
        at(any("A sun over hills")).tap()
        rest(1.5)
        drag(point(201, 420), 0, 180, speed: 500)
        rest(2)
    }
}
