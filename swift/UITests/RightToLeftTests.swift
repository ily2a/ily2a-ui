import UIKit
import XCTest

/// In a language that reads from the right: what a finger moves goes with it, what fills starts on the right, and what
/// runs from the left in every language still does. Most run both ways, so they'd notice either going wrong.
extension PlaygroundTests {
    private var right: [String] { ["-AppleTextDirection", "YES", "-NSForceRightToLeftWritingDirection", "YES"] }
    private func side(_ arguments: [String]) -> String { arguments.isEmpty ? "left" : "right" }

    // MARK: Looking

    /// A part of the screen in grey, row by row from its top left: 0 is black, 1 is white.
    func shades(_ shot: XCUIScreenshot, _ part: CGRect, of screen: CGFloat, across: Int, down: Int = 1) -> [Double] {
        guard let whole = shot.image.cgImage else { return [] }
        let scale = CGFloat(whole.width) / screen
        let place = CGRect(x: part.minX * scale, y: part.minY * scale, width: part.width * scale, height: part.height * scale)
        guard let piece = whole.cropping(to: place), piece.width >= across, piece.height >= down else { return [] }
        let wide = piece.width, tall = piece.height
        var grey = [UInt8](repeating: 0, count: wide * tall)
        grey.withUnsafeMutableBytes { bytes in
            let page = CGContext(data: bytes.baseAddress, width: wide, height: tall, bitsPerComponent: 8, bytesPerRow: wide, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue)
            page?.draw(piece, in: CGRect(x: 0, y: 0, width: wide, height: tall))
        }
        var cells: [Double] = []
        for row in 0..<down {
            for column in 0..<across {
                let rows = (row * tall / down)..<((row + 1) * tall / down), columns = (column * wide / across)..<((column + 1) * wide / across)
                var sum = 0
                for y in rows { for x in columns { sum += Int(grey[y * wide + x]) } }
                cells.append(Double(sum) / Double(rows.count * columns.count) / 255)
            }
        }
        return cells
    }

    /// Where the light in a part of the screen is, from 0 at its left to 1 at its right, and how much there is.
    private func light(_ shot: XCUIScreenshot, _ part: CGRect, of screen: CGFloat) -> (place: Double, amount: Double) {
        let columns = shades(shot, part, of: screen, across: 50)
        guard let dark = columns.min() else { return (0.5, 0) }
        var sum = 0.0, places = 0.0
        for (index, shade) in columns.enumerated() {
            sum += shade - dark
            places += (shade - dark) * Double(index)
        }
        return (sum > 0 ? places / sum / 49 : 0.5, sum / 50)
    }

    /// Right across the screen, at the height of a line: where its words start and end, and where the violet of the light is, in points.
    /// A `lit` heading keeps the violet on its last letter, which is one of its words.
    private func reading(_ shot: XCUIScreenshot, _ line: CGRect, of screen: CGFloat, lit: Bool = false) -> (from: CGFloat, to: CGFloat, light: CGFloat) {
        guard let whole = shot.image.cgImage else { return (0, 0, 0) }
        let scale = CGFloat(whole.width) / screen
        guard let piece = whole.cropping(to: CGRect(x: 0, y: line.minY * scale, width: CGFloat(whole.width), height: line.height * scale)) else { return (0, 0, 0) }
        let wide = piece.width, tall = piece.height
        var bytes = [UInt8](repeating: 0, count: wide * tall * 4)
        bytes.withUnsafeMutableBytes { page in
            let context = CGContext(data: page.baseAddress, width: wide, height: tall, bitsPerComponent: 8, bytesPerRow: wide * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
            context?.draw(piece, in: CGRect(x: 0, y: 0, width: wide, height: tall))
        }
        var from = wide, to = 0, sum = 0, places = 0
        for x in 0..<wide {
            for y in 0..<tall {
                let at = (y * wide + x) * 4, green = Int(bytes[at + 1]), violet = Int(bytes[at + 2]) - green
                let isLight = violet > 20 && green > 120
                if green > 215 || lit && isLight { (from, to) = (min(from, x), max(to, x)) }
                if isLight { (sum, places) = (sum + violet, places + violet * x) }
            }
        }
        return (CGFloat(from) / scale, CGFloat(to) / scale, sum > 0 ? CGFloat(places / sum) / scale : 0)
    }

    /// How far a strip of the screen went sideways between two pictures, in points. To the right is over zero.
    private func went(_ before: [Double], _ after: [Double]) -> Double {
        let far = 90
        guard before.count > far * 2, after.count == before.count else { return 0 }
        var least = Double.infinity, best = 0
        for by in -far...far {
            var miss = 0.0
            for index in far..<(before.count - far) { miss += abs(before[index] - after[index + by]) }
            if miss < least { (least, best) = (miss, by) }
        }
        return Double(best)
    }

    /// Pictures taken while a finger is down: a press keeps the test waiting until it's lifted.
    private func pictures(during press: () -> Void) -> [XCUIScreenshot] {
        let roll = Roll()
        let timer = Timer(timeInterval: 0.25, repeats: true) { _ in
            MainActor.assumeIsolated { roll.shots.append(XCUIScreen.main.screenshot()) }
        }
        RunLoop.main.add(timer, forMode: .common)
        press()
        timer.invalidate()
        XCTAssertFalse(roll.shots.isEmpty, "No picture came while the finger was down")
        if let last = roll.shots.last {
            let shot = XCTAttachment(screenshot: last)
            shot.name = "held"
            shot.lifetime = .keepAlways
            add(shot)
        }
        return roll.shots
    }

    // MARK: Panels

    func testRightPanels() {
        for arguments in [[], right] {
            // The list stands on its field, which isn't in the middle of the screen here.
            let app = open("select", ["-beside", "YES"] + arguments)
            let role = app.buttons["Role"]
            XCTAssert(role.waitForExistence(timeout: 20))
            let field = role.frame
            role.tap()
            let engineer = app.buttons["Engineer"]
            XCTAssert(engineer.waitForExistence(timeout: 20))
            sleep(1)
            keep("\(side(arguments))-select")
            XCTAssertEqual(engineer.frame.midX, field.midX, accuracy: 2, "The list isn't on its field")
        }
    }

    // MARK: Fingers

    /// Closer, a picture goes with the finger.
    func testRightZoom() {
        for arguments in [[], right] {
            let app = open("zoom", arguments)
            let picture = any(app, "A sun over hills")
            XCTAssert(picture.waitForExistence(timeout: 20))
            picture.tap()
            XCTAssert(app.buttons["Close"].waitForExistence(timeout: 20))
            sleep(1)
            let middle = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.46))
            middle.doubleTap()
            sleep(1)
            // Across the sun.
            let screen = app.frame.width, strip = CGRect(x: 0, y: app.frame.midY - 120, width: screen, height: 60)
            let before = shades(XCUIScreen.main.screenshot(), strip, of: screen, across: Int(screen))
            middle.press(forDuration: 0.05, thenDragTo: middle.withOffset(CGVector(dx: 60, dy: 0)), withVelocity: 300, thenHoldForDuration: 0.3)
            sleep(1)
            let by = went(before, shades(XCUIScreen.main.screenshot(), strip, of: screen, across: Int(screen)))
            print("GRID zoom \(side(arguments)) went \(by)")
            keep("\(side(arguments))-zoom")
            XCTAssertEqual(by, 60, accuracy: 18, "The picture didn't go with the finger")
        }
    }

    func testRightItem() {
        for arguments in [[], right] {
            let app = open("item", arguments)
            let row = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Grace Hopper'")).firstMatch
            XCTAssert(row.waitForExistence(timeout: 20))
            follows(row, app, CGRect(x: 0, y: row.frame.minY + 8, width: app.frame.width, height: 40), "item \(side(arguments))")
        }
        let app = open("item", right)
        let grace = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Grace Hopper'")).firstMatch
        XCTAssert(grace.waitForExistence(timeout: 20))
        let closed = grace.frame
        // The trailing actions stand on the left, and a pull to the right shows them.
        let from = grace.coordinate(withNormalizedOffset: CGVector(dx: 0.1, dy: 0.5))
        from.press(forDuration: 0.05, thenDragTo: from.withOffset(CGVector(dx: 170, dy: 0)), withVelocity: 300, thenHoldForDuration: 0.2)
        sleep(1)
        keep("right-item")
        // The outer one is at the row's edge.
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: closed.minX + 36, dy: closed.midY)).tap()
        XCTAssert(app.staticTexts["Last: Deleted Grace Hopper"].waitForExistence(timeout: 20))
    }

    func testRightRating() {
        let app = open("rating", right)
        let stay = any(app, "Your stay")
        XCTAssert(stay.waitForExistence(timeout: 20))
        // The first star is the one on the right, and a finger that goes left adds to it.
        let first = stay.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5))
        first.tap()
        XCTAssertEqual(stay.value as? String, "1 out of 5")
        first.press(forDuration: 0.05, thenDragTo: stay.coordinate(withNormalizedOffset: CGVector(dx: 0.3, dy: 0.5)), withVelocity: 300, thenHoldForDuration: 0.2)
        XCTAssertEqual(stay.value as? String, "4 out of 5")
        sleep(1)
        keep("right-rating")
    }

    /// Held at the end of a pull, where they can be seen: a card and a toast go with the finger.
    func testRightPulls() {
        for arguments in [[], right] {
            var app = open("stack", arguments)
            let card = any(app, "It takes my colours and leaves the rest alone., Ada")
            XCTAssert(card.waitForExistence(timeout: 20))
            sleep(1)
            // The words, at the top of the card.
            follows(card, app, CGRect(x: 0, y: card.frame.minY + 26, width: app.frame.width, height: 40), "card stack \(side(arguments))")
            app = open("toast", arguments + ["-pace", "12"])
            XCTAssert(app.buttons["Plain"].waitForExistence(timeout: 20))
            app.buttons["Plain"].tap()
            let toast = app.staticTexts["Project deleted"]
            XCTAssert(toast.waitForExistence(timeout: 20))
            sleep(1)
            follows(toast, app, CGRect(x: 0, y: toast.frame.minY, width: app.frame.width, height: toast.frame.height), "toast \(side(arguments))")
        }
    }

    private func follows(_ element: XCUIElement, _ app: XCUIApplication, _ strip: CGRect, _ name: String) {
        let screen = app.frame.width
        let from = element.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)), to = from.withOffset(CGVector(dx: 60, dy: 0))
        let before = shades(XCUIScreen.main.screenshot(), strip, of: screen, across: Int(screen))
        let shots = pictures { from.press(forDuration: 0.05, thenDragTo: to, withVelocity: 300, thenHoldForDuration: 2) }
        let ways = shots.map { went(before, shades($0, strip, of: screen, across: Int(screen))) }
        print("GRID \(name) went \(ways)")
        // Most are taken while it's held. The first can be on its way, and the last on its way back.
        XCTAssertEqual(ways.isEmpty ? 0 : ways.sorted()[ways.count / 2], 60, accuracy: 18, "The \(name) didn't go with the finger")
    }

    func testRightCarousel() {
        let app = open("carousel", right)
        let next = app.buttons["Next slide"].firstMatch
        XCTAssert(next.waitForExistence(timeout: 20))
        sleep(1)
        let screen = app.frame.width
        // Four dots of 24 points each, from the right. The marker is the brightest.
        func marker(_ row: XCUIElement) -> Double {
            light(XCUIScreen.main.screenshot(), CGRect(x: screen - 20 - 96, y: row.frame.midY - 3, width: 96, height: 6), of: screen).place
        }
        keep("right-carousel")
        XCTAssertGreaterThan(marker(next), 0.6, "The marker isn't on the first dot")
        XCTAssert(app.staticTexts["North"].isHittable, "One that goes round doesn't open on its first slide")
        // The next one is on the left, so a swipe to the right brings it.
        app.staticTexts["Portfolio"].swipeRight()
        sleep(1)
        XCTAssert(app.staticTexts["Library"].isHittable, "A swipe to the right doesn't go on")
        for _ in 0..<2 {
            next.tap()
            sleep(1)
        }
        keep("right-carousel-end")
        XCTAssert(app.staticTexts["Radio"].isHittable)
        XCTAssertLessThan(marker(next), 0.4, "The marker isn't on the last dot")
        // Round and round: back from the first is the last, and on from there is the first again.
        let back = app.buttons.matching(identifier: "Previous slide").element(boundBy: 2), on = app.buttons.matching(identifier: "Next slide").element(boundBy: 2)
        back.tap()
        sleep(1)
        XCTAssert(app.staticTexts["West"].isHittable)
        XCTAssertLessThan(marker(on), 0.4, "Gone round, the marker isn't on the last dot")
        on.tap()
        sleep(1)
        XCTAssert(app.staticTexts["North"].isHittable)
        XCTAssertGreaterThan(marker(on), 0.6, "Gone round, the marker isn't on the first dot")
    }

    /// The slide on show stays as the phone turns. On its side it shows two, and the first of them is where the reading starts.
    func testRightCarouselTurns() {
        for arguments in [[], right] {
            let app = open("carousel", arguments + ["-pairs", "YES"])
            let on = app.buttons.matching(identifier: "Next slide")
            XCTAssert(on.firstMatch.waitForExistence(timeout: 20))
            sleep(1)
            func stands(_ when: String, _ slides: String...) {
                let wide = app.frame.width
                let part = wide < 500 ? 0...wide : arguments.isEmpty ? 0...wide / 2 : wide / 2...wide
                keep("\(side(arguments))-carousel-\(when)")
                for slide in slides {
                    let middle = app.staticTexts[slide].frame.midX
                    print("GRID carousel \(side(arguments)) \(when): \(slide) at \(middle) of \(wide)")
                    XCTAssert(part.contains(middle), "\(slide) isn't on show, \(when)")
                }
            }
            stands("first", "Portfolio", "North")
            for which in [0, 0, 2] {
                on.element(boundBy: which).tap()
                sleep(1)
            }
            stands("next", "Notes", "East")
            XCUIDevice.shared.orientation = .landscapeLeft
            sleep(2)
            stands("turned", "Notes", "East")
            XCUIDevice.shared.orientation = .portrait
            sleep(2)
            stands("back", "Notes", "East")
        }
    }

    /// What shows in the frame is what's saved, however it was moved, turned, and flipped.
    func testRightCropper() {
        for arguments in [[], right] {
            let app = open("cropper", arguments)
            let box = any(app, "Crop")
            XCTAssert(box.waitForExistence(timeout: 20))
            let from = box.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)), screen = app.frame.width
            for step in ["moved", "turned", "flipped"] {
                switch step {
                case "moved": from.press(forDuration: 0.1, thenDragTo: from.withOffset(CGVector(dx: 40, dy: 0)))
                case "turned": app.buttons["Turn"].tap()
                default: app.buttons["Flip"].tap()
                }
                sleep(1)
                app.buttons["Save photo"].tap()
                let photo = any(app, "The saved photo")
                XCTAssert(photo.waitForExistence(timeout: 20))
                sleep(1)
                // The frame is as wide as it's tall, 24 points inside its box. Both without their round edge.
                func middle(_ place: CGRect, _ side: CGFloat) -> CGRect { CGRect(x: place.midX - side * 0.3, y: place.midY - side * 0.3, width: side * 0.6, height: side * 0.6) }
                let shot = XCUIScreen.main.screenshot()
                let shown = shades(shot, middle(box.frame, box.frame.height - 48), of: screen, across: 12, down: 12)
                let saved = shades(shot, middle(photo.frame, photo.frame.height), of: screen, across: 12, down: 12)
                let apart = zip(shown, saved).map { abs($0 - $1) }.reduce(0, +) / 144
                print("GRID cropper \(side(arguments)) \(step) \(apart)")
                keep("\(side(arguments))-cropper-\(step)")
                XCTAssertEqual(shown.count, 144)
                XCTAssertLessThan(apart, 0.03, "\(step), what's saved isn't what showed")
            }
        }
    }

    // MARK: Fills

    func testRightFills() {
        for arguments in [[], right] {
            func fills(_ place: Double, _ name: String) {
                print("GRID \(name) \(side(arguments)) \(place)")
                if arguments.isEmpty { XCTAssertLessThan(place, 0.4, "The \(name) doesn't fill from the left") } else { XCTAssertGreaterThan(place, 0.6, "The \(name) doesn't fill from the right") }
            }
            var app = open("meter", arguments)
            let storage = any(app, "Storage"), screen = app.frame.width
            XCTAssert(storage.waitForExistence(timeout: 20))
            sleep(1)
            keep("\(side(arguments))-meter")
            // The bar is the last six points of it.
            fills(light(XCUIScreen.main.screenshot(), CGRect(x: 20, y: storage.frame.maxY - 5, width: screen - 40, height: 4), of: screen).place, "meter")
            app = open("progress", arguments)
            let more = app.buttons["Add 25%"]
            XCTAssert(more.waitForExistence(timeout: 20))
            sleep(1)
            keep("\(side(arguments))-progress")
            // This one stands 32 points over the buttons.
            fills(light(XCUIScreen.main.screenshot(), CGRect(x: 20, y: more.frame.minY - 37, width: screen - 40, height: 4), of: screen).place, "progress")
            // Let go before it's done.
            app = open("hold", arguments)
            let button = app.buttons["Hold to delete"]
            XCTAssert(button.waitForExistence(timeout: 20))
            let face = button.frame.insetBy(dx: 6, dy: 8)
            let places = pictures { button.press(forDuration: 1.7) }.map { light($0, face, of: screen).place }
            fills(places.max { abs($0 - 0.5) < abs($1 - 0.5) } ?? 0.5, "hold")
        }
    }

    // MARK: What runs from the left in every language

    func testRightOrder() {
        // A code: its first two boxes are the full ones. Where the digits stand, without the boxes' edges.
        var app = open("otp", right)
        let locked = app.textFields["Locked"]
        XCTAssert(locked.waitForExistence(timeout: 20))
        sleep(1)
        keep("right-otp")
        let digits = light(XCUIScreen.main.screenshot(), locked.frame.insetBy(dx: 2, dy: 18), of: app.frame.width).place
        print("GRID otp \(digits)")
        XCTAssertLessThan(digits, 0.48, "The code reads from the right")
        // A slider.
        app = open("slider", right)
        let volume = thumb(app, "Volume")
        XCTAssert(volume.waitForExistence(timeout: 20))
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: app.frame.width * 0.8, dy: volume.frame.midY)).tap()
        sleep(1)
        XCTAssertGreaterThan(Double(volume.value as? String ?? "") ?? 0, 70)
        // Weeks: it opens on the latest one, at its right.
        app = open("activity", right)
        let grid = any(app, "Contributions")
        XCTAssert(grid.waitForExistence(timeout: 20))
        sleep(1)
        grid.coordinate(withNormalizedOffset: CGVector(dx: 1, dy: 0)).withOffset(CGVector(dx: -8, dy: 137)).tap()
        sleep(1)
        keep("right-activity")
        XCTAssert((grid.value as? String ?? "").contains("June 17"), grid.value as? String ?? "")
    }

    /// Hours stand left of the minutes both ways, and AM or PM where the reading ends.
    func testRightWheels() {
        for arguments in [[], right] {
            let app = open("time", arguments)
            XCTAssert(app.buttons["Ends at"].waitForExistence(timeout: 20))
            app.buttons["Ends at"].tap()
            XCTAssert(app.buttons["Done"].waitForExistence(timeout: 20))
            sleep(1)
            keep("\(side(arguments))-time")
            func wheel(_ value: String) -> CGFloat { app.pickerWheels.matching(NSPredicate(format: "value BEGINSWITH %@", value)).firstMatch.frame.midX }
            let hours = wheel("5"), minutes = wheel("30"), half = wheel("PM")
            print("GRID time \(side(arguments)) \(hours) \(minutes) \(half)")
            XCTAssertLessThan(hours, minutes)
            if arguments.isEmpty { XCTAssertGreaterThan(half, minutes) } else { XCTAssertLessThan(half, hours) }
        }
    }

    // MARK: Letters

    /// Centred, a line as wide as its words starts at the page's edge, like any other: the room for the light doesn't push it aside.
    func testRightMiddle() {
        for arguments in [[], right] {
            let app = open("reveal", arguments + ["-middle", "YES"]), screen = app.frame.width
            let line = any(app, "Then it waits for the next line.")
            XCTAssert(line.waitForExistence(timeout: 20))
            sleep(5)
            keep("\(side(arguments))-middle")
            let (from, to, _) = reading(XCUIScreen.main.screenshot(), line.frame, of: screen)
            print("GRID middle \(side(arguments)) from \(from) to \(to), in \(line.frame)")
            if arguments.isEmpty { XCTAssertEqual(from, 20, accuracy: 3) } else { XCTAssertEqual(to, screen - 20, accuracy: 3) }
        }
    }

    /// Half written, the lit part of a line is on the side its reading starts, and the writing light stands where it ends.
    func testRightLetters() {
        let arabic = "الضوء يجد الكلمات", english = "Light finds the words"
        var app = open("reveal", right + ["-arabic", "YES"])
        let screen = app.frame.width
        XCTAssert(any(app, arabic).waitForExistence(timeout: 20))
        sleep(8)
        keep("right-reveal")
        let whole = XCUIScreen.main.screenshot(), lines = [arabic, english].map { any(app, $0).frame }
        for line in lines {
            let (from, to, light) = reading(whole, line, of: screen, lit: true)
            print("GRID reveal stands from \(from) to \(to), light \(light), in \(line)")
            XCTAssertEqual(to, screen - 20, accuracy: 6, "It doesn't stand at the edge its reading starts from")
        }
        app.buttons["Play again"].tap()
        var shots: [XCUIScreenshot] = []
        for _ in 0..<15 {
            shots.append(XCUIScreen.main.screenshot())
            usleep(100_000)
        }
        for (index, line) in lines.enumerated() {
            let full = light(whole, line, of: screen).amount
            let half = shots.map { light($0, line, of: screen) }.filter { $0.amount > full * 0.2 && $0.amount < full * 0.7 }.map(\.place)
            print("GRID reveal \(index == 0 ? "Arabic" : "English") \(half)")
            XCTAssertFalse(half.isEmpty, "No picture of it half written")
            for place in half {
                if index == 0 { XCTAssertGreaterThan(place, 0.55, "Arabic comes in from the left") } else { XCTAssertLessThan(place, 0.45, "English comes in from the right") }
            }
        }
        app = open("message", right + ["-arabic", "YES"])
        XCTAssert(any(app, arabic).waitForExistence(timeout: 20))
        sleep(1)
        keep("right-writing")
        for words in [arabic, english] {
            let line = any(app, words).frame, (from, to, light) = reading(XCUIScreen.main.screenshot(), line, of: screen)
            print("GRID writing \(words == arabic ? "Arabic" : "English") from \(from) to \(to), light \(light), in \(line)")
            XCTAssertEqual(to, screen - 20, accuracy: 4, "It doesn't stand at the edge its reading starts from")
            if words == arabic { XCTAssertLessThan(light, from - 3, "The light isn't past the last letter") } else { XCTAssertGreaterThan(light, to + 3, "The light isn't past the last letter") }
        }
    }
}

@MainActor private final class Roll {
    var shots: [XCUIScreenshot] = []
}
