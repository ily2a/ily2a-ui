import XCTest

/// Approval, Diff, and Sources.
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

    /// Pulls the page up until something can be tapped.
    private func reach(_ app: XCUIApplication, _ element: XCUIElement) {
        for _ in 0..<6 where !element.isHittable || element.frame.maxY > app.frame.height - 40 { app.swipeUp(velocity: .slow) }
        sleep(1)
    }

    // MARK: Approval

    func testApproval() throws {
        let app = try check("approval") { $0.buttons["Allow once"].firstMatch }
        // No comes first, for VoiceOver.
        let named = app.buttons.allElementsBoundByIndex.prefix(6).map { $0.label }.filter { ["Deny", "Always allow npm install", "Allow once"].contains($0) }
        XCTAssertEqual(Array(named.prefix(3)), ["Deny", "Always allow npm install", "Allow once"])
        app.buttons["Always allow npm install"].tap()
        XCTAssert(app.staticTexts["Last: always"].waitForExistence(timeout: 20))
        // It folds into the answer, and what it was about opens from it.
        let answer = app.buttons["Install Motion? Always allowed"]
        XCTAssert(answer.waitForExistence(timeout: 20))
        XCTAssertFalse(app.buttons["Always allow npm install"].exists)
        XCTAssertEqual(answer.value as? String, "Collapsed")
        XCTAssertFalse(app.buttons["Copy command"].exists)
        sleep(1)
        keep("approval-answered")
        answer.tap()
        XCTAssert(app.buttons["Copy command"].waitForExistence(timeout: 20))
        XCTAssertEqual(answer.value as? String, "Expanded")
        sleep(1)
        keep("approval-opened")
        // The ones it had answers for from the start.
        XCTAssert(any(app, "Run the tests? Always allowed").exists)
        XCTAssert(any(app, "Open a pull request? Not answered").exists)
    }

    func testApprovalFails() {
        let app = open("approval", ["-pace", "4"])
        let delete = app.buttons["Delete it"]
        XCTAssert(delete.waitForExistence(timeout: 20))
        reach(app, delete)
        delete.tap()
        sleep(1)
        // The others wait while it's sent.
        XCTAssertEqual(delete.value as? String, "Loading")
        let denies = app.buttons.matching(identifier: "Deny").allElementsBoundByIndex
        XCTAssert(denies.contains { !$0.isEnabled }, "No can still be pressed")
        keep("approval-sending")
        XCTAssert(app.staticTexts["The server didn't answer. Try again."].waitForExistence(timeout: 20))
        sleep(1)
        keep("approval-failed")
        XCTAssert(delete.isEnabled)
        delete.tap()
        XCTAssert(any(app, "Delete the staging database? Deleted").waitForExistence(timeout: 20))
        XCTAssertFalse(app.staticTexts["The server didn't answer. Try again."].exists)
        sleep(1)
        keep("approval-deleted")
    }

    /// An answer that comes from another window takes the question away, with nothing pressed here.
    func testApprovalElsewhere() {
        let app = open("approval")
        let elsewhere = app.buttons["Answer it elsewhere"]
        XCTAssert(elsewhere.waitForExistence(timeout: 20))
        reach(app, elsewhere)
        elsewhere.tap()
        XCTAssert(any(app, "Push to main? Denied").waitForExistence(timeout: 20))
        XCTAssertFalse(app.buttons["Push to main? Denied"].exists, "There's nothing in it to open")
        sleep(1)
        keep("approval-elsewhere")
    }

    // MARK: Diff

    private func starting(_ app: XCUIApplication, _ label: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
    }

    func testDiff() throws {
        let app = try check("diff") { any($0, "Added 3, Removed 4") }
        XCTAssert(starting(app, "Added:         TaskButton(saved").exists)
        XCTAssert(starting(app, "Removed:         Button(saved").exists)
        XCTAssert(app.staticTexts["No lines changed"].exists)
        XCTAssert(app.buttons["Copy the new version"].firstMatch.exists)
        // What stayed the same is folded, and opens.
        let fold = app.buttons["4 unchanged lines"]
        XCTAssert(fold.exists)
        XCTAssertFalse(any(app, "import SwiftUI").exists)
        fold.tap()
        XCTAssert(any(app, "import SwiftUI").waitForExistence(timeout: 20))
        XCTAssertFalse(fold.exists)
        sleep(1)
        keep("diff-opened")
        // The code is wider than the phone: it scrolls sideways, and its fills go all the way.
        let line = starting(app, "Added:         TaskButton(saved")
        let start = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: app.frame.width * 0.8, dy: line.frame.midY))
        start.press(forDuration: 0.05, thenDragTo: start.withOffset(CGVector(dx: -200, dy: 0)))
        sleep(1)
        keep("diff-sideways")
        XCTAssertGreaterThanOrEqual(line.frame.maxX, app.frame.maxX - 22, "A line's fill ends before its box")
    }

    func testDiffPatch() throws {
        let app = try check("diff", ["-patch", "YES"], named: "diff-patch") { any($0, "Added 2, Removed 1") }
        XCTAssert(app.staticTexts["package.json"].exists)
        // A patch doesn't carry these, so they don't open.
        XCTAssert(starting(app, "11 unchanged lines").exists)
        XCTAssertFalse(app.buttons["11 unchanged lines"].exists)
        // One whose header miscounts, and one that only renames.
        XCTAssert(any(app, "Added: rm -rf dist").exists)
        XCTAssert(app.staticTexts["new.txt"].exists)
        XCTAssert(app.staticTexts["No lines changed"].exists)
    }

    private func numbered(_ lines: ClosedRange<Int>) -> String { lines.map { "line \($0)" }.joined(separator: "\n") }
    private func lines(_ before: String, _ after: String) -> [DiffLine] { DiffReading(before: before, after: after).hunks[0].lines }
    private func changed(_ line: DiffLine) -> String? { line.changed.map { String(Array(line.text)[$0]) } }

    /// The web's own cases for diff-lines.ts, and two of Swift's.
    func testDiffLines() {
        /// The length of the longest run of lines both keep, the slow and certain way.
        func longest(_ a: [String], _ b: [String]) -> Int {
            var best = [[Int]](repeating: [Int](repeating: 0, count: b.count + 1), count: a.count + 1)
            for x in a.indices.reversed() {
                for y in b.indices.reversed() { best[x][y] = a[x] == b[y] ? 1 + best[x + 1][y + 1] : max(best[x + 1][y], best[x][y + 1]) }
            }
            return best[0][0]
        }
        // Both versions back, with as few changes as there can be.
        var seed = 7
        func random(_ below: Int) -> Int {
            seed = seed * 48271 % 2_147_483_647
            return seed % below
        }
        for _ in 0..<400 {
            func file() -> [String] { (0..<random(14)).map { _ in ["a", "b", "c", "d"][random(4)] } }
            let a = file(), b = file(), found = lines(a.joined(separator: "\n"), b.joined(separator: "\n"))
            let old = found.filter { $0.kind != .added }, new = found.filter { $0.kind != .removed }
            guard old.map(\.text) == a, new.map(\.text) == b, new.map(\.number) == Array(1..<(b.count + 1)),
                  found.count(where: { $0.kind == .same }) == longest(a, b)
            else { return XCTFail("\(a) and \(b) gave \(found)") }
        }
        // A new file, a deleted one, and Windows line ends.
        XCTAssertEqual(lines("", "a\nb\n").map(\.kind), [.added, .added])
        XCTAssertEqual(lines("a\n", "").map(\.kind), [.removed])
        XCTAssertEqual(lines("a\r\nb\r\n", "a\nb\n").map(\.kind), [.same, .same])
        // The words that changed, never half of one.
        let tax = lines("const total = price + tax", "const total = price + taxes")
        XCTAssertEqual(changed(tax[0]), "tax")
        XCTAssertEqual(changed(tax[1]), "taxes")
        XCTAssertEqual(changed(lines("say 😀 now please", "say 😃 now please")[1]), "😃")
        XCTAssertNil(lines("return null", "export default Page")[0].changed)
        // Two huge files with nothing in common: it gives up on the shortest, and stays right.
        XCTAssertEqual(lines(numbered(1...4000), numbered(5001...9000)).count, 8000)
        // Two ways of writing é, which Swift calls equal.
        XCTAssertEqual(lines("caf\u{E9}", "cafe\u{301}").map(\.kind), [.removed, .added])
    }

    /// The web's own cases for reading a patch, and two of Swift's.
    func testDiffReadsPatches() {
        func short(_ hunk: DiffHunk) -> [String] {
            hunk.lines.map { line in
                let kind = switch line.kind {
                case .same: "s"
                case .added: "a"
                case .removed: "r"
                }
                return kind + line.text
            }
        }
        // Every change of a patch whose header miscounts.
        for count in ["-1,1 +1,1", "-1,4 +1,4", "-1,40 +1,40"] {
            let read = DiffReading(patch: "--- a/x\n+++ b/x\n@@ \(count) @@\n a\n-b\n+c\n d\n+e\n--- sql\n@@ -31,1 +31,2 @@\n x\n+y\n")
            XCTAssertEqual(read.hunks.map(short), [["sa", "rb", "ac", "sd", "ae", "r-- sql"], ["sx", "ay"]], count)
        }
        // A file whose lines stayed has its name, and not the next one's.
        let rename = "diff --git a/old name.ts b/new name.ts\nsimilarity index 100%\nrename from old name.ts\nrename to new name.ts\n"
        for patch in [rename, rename + "diff --git a/y b/y\n--- a/y\n+++ b/y\n@@ -1 +1 @@\n-c\n+d\n"] {
            XCTAssertEqual(DiffReading(patch: patch).file, "new name.ts")
            XCTAssert(DiffReading(patch: patch).hunks.isEmpty)
        }
        // It stops at the next file, and at an email's signature.
        let one = "--- a/x\n+++ b/x\n@@ -1 +1 @@\n-a\n+b\n"
        for rest in ["diff --git a/y b/y\n--- a/y\n+++ b/y\n@@ -1 +1 @@\n-c\n+d\n", "--- a/y\n+++ b/y\n@@ -1 +1 @@\n-c\n+d\n", "-- \n2.51.0\n"] {
            let read = DiffReading(patch: one + rest)
            XCTAssertEqual(read.file, "x")
            XCTAssertEqual(read.hunks.map(short), [["ra", "ab"]], rest)
        }
        // One file, its numbers, and what it left out.
        let patch = """
        diff --git a/src/a.ts b/src/a.ts
        index 1..2 100644
        --- a/src/a.ts
        +++ b/src/a.ts
        @@ -10,3 +10,4 @@ function a() {
         keep
        --- not a header
        +++ nor this
        +more
         end
        @@ -30 +31 @@
        -old
        \\ No newline at end of file
        +new
        diff --git a/src/b.ts b/src/b.ts
        --- a/src/b.ts
        +++ b/src/b.ts
        @@ -1 +1 @@
        -x
        +y
        """
        let read = DiffReading(patch: patch)
        XCTAssertEqual(read.file, "src/a.ts")
        XCTAssertEqual(read.hunks.map(\.before), [9, 17])
        XCTAssertEqual(read.hunks.first.map(short), ["skeep", "r-- not a header", "a++ nor this", "amore", "send"])
        XCTAssertEqual(read.hunks.first?.lines.map(\.number), [10, 11, 11, 12, 13])
        XCTAssertEqual(read.hunks.last?.lines.map(\.text), ["old", "new"])
        // A file that was deleted, or is new.
        let gone = DiffReading(patch: "--- a/gone.ts\n+++ /dev/null\n@@ -1 +0,0 @@\n-x\n")
        XCTAssertEqual(gone.file, "gone.ts")
        XCTAssertEqual(gone.hunks.map(\.before), [0])
        let new = DiffReading(patch: "--- /dev/null\n+++ b/new.ts\n@@ -0,0 +1 @@\n+x\n")
        XCTAssertEqual(new.file, "new.ts")
        XCTAssertEqual(new.hunks.map(\.before), [0])
        XCTAssertEqual(new.hunks.first?.lines.map(\.number), [1])
        // An accent right after the sign joins it, in Swift. The line still shows as what it is.
        XCTAssertEqual(DiffReading(patch: "@@ -1 +1 @@\n-\u{301}a\n+b\n").hunks.map(short), [["r\u{301}a", "ab"]])
        // A number too big for a phone to count doesn't stop the app.
        XCTAssertEqual(DiffReading(patch: "@@ -99999999999999999999,1 +99999999999999999999,99999999999999999999 @@\n+b\n").hunks.map(short), [["ab"]])
    }

    // MARK: Sources

    func testSources() throws {
        let app = try check("sources") { $0.buttons["Source 1: OTP input"] }
        let second = app.buttons.matching(identifier: "Source 2: autocomplete attribute")
        XCTAssertEqual(second.count, 2)
        // Side by side, on the last line.
        let last = second.element(boundBy: 1).frame, third = app.buttons["Source 3: Understanding Accessible Authentication"].frame
        XCTAssertEqual(last.midY, third.midY, accuracy: 1)
        XCTAssertLessThanOrEqual(last.maxX, third.minX + 0.5, "A tap on one can land on the other")
        // With no other near it, one is easier to hit.
        XCTAssertGreaterThan(app.buttons["Source 1: OTP input"].frame.width, 36)
        // A tap opens the preview, not the page.
        second.element(boundBy: 0).tap()
        let link = app.links["Open developer.mozilla.org"]
        XCTAssert(link.waitForExistence(timeout: 20))
        XCTAssert(app.staticTexts["autocomplete attribute"].exists)
        sleep(1)
        keep("sources-preview")
        link.tap()
        XCTAssert(starting(app, "Opened: https://developer.mozilla.org/en-US/docs/").waitForExistence(timeout: 20))
        XCTAssertFalse(link.exists)
        // A tap outside closes it, and opens nothing. The link says where it goes, whatever the source calls itself.
        app.buttons["Source 1: OTP input"].tap()
        let own = app.links["Open ui.ily2a.net"]
        XCTAssert(own.waitForExistence(timeout: 20))
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.95)).tap()
        XCTAssert(own.waitForNonExistence(timeout: 20))
        XCTAssert(starting(app, "Opened: https://developer.mozilla.org/").exists)
        // The list, folded, and its rows are links.
        let list = app.buttons["3 sources"]
        XCTAssertEqual(list.value as? String, "Collapsed")
        list.tap()
        let page = app.links.matching(NSPredicate(format: "label BEGINSWITH '3'")).firstMatch
        XCTAssert(page.waitForExistence(timeout: 20))
        sleep(1)
        keep("sources-list")
        page.tap()
        XCTAssert(starting(app, "Opened: https://www.w3.org/WAI/").waitForExistence(timeout: 20))
        // An address that could run something is never a link, and a number with no source stays as it was written.
        XCTAssertFalse(app.buttons["Source 1: Trap"].exists)
        XCTAssertFalse(app.links.matching(NSPredicate(format: "label CONTAINS 'Trap'")).firstMatch.exists)
        XCTAssert(any(app, "No source has this number [7], and this page won't open.").exists)
        // The words can be selected, as a Message's can. The first number is on their first line.
        let first = app.buttons["Source 1: OTP input"].frame
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: 120, dy: first.midY)).press(forDuration: 1.2)
        XCTAssert(app.menuItems["Copy"].waitForExistence(timeout: 20))
        keep("sources-selected")
    }

    /// Half a number waits for the rest, and the light stays until it's all there.
    func testSourcesWritten() {
        let app = open("sources", ["-write", "YES"])
        XCTAssert(any(app, "Thinking…").waitForExistence(timeout: 20))
        app.buttons["Half a number"].tap()
        XCTAssert(any(app, "Always let people paste it").waitForExistence(timeout: 20))
        XCTAssert(any(app, "Writing…").exists)
        keep("sources-writing")
        app.buttons["The rest"].tap()
        XCTAssert(app.buttons["Source 3: Understanding Accessible Authentication"].waitForExistence(timeout: 20))
        XCTAssert(any(app, "Writing…").waitForNonExistence(timeout: 20))
        sleep(1)
        keep("sources-written")
    }

    // MARK: All three

    func testAnswersRightToLeft() {
        let right = ["-AppleTextDirection", "YES", "-NSForceRightToLeftWritingDirection", "YES"]
        var app = open("approval", right)
        let deny = app.buttons["Deny"].firstMatch
        XCTAssert(deny.waitForExistence(timeout: 20))
        sleep(1)
        keep("right-approval")
        XCTAssertGreaterThan(deny.frame.midX, app.frame.midX, "Its buttons don't start on the right")
        app = open("diff", right)
        XCTAssert(any(app, "Added 3, Removed 4").waitForExistence(timeout: 20))
        sleep(1)
        keep("right-diff")
        app = open("sources", right)
        let first = app.buttons["Source 1: OTP input"]
        XCTAssert(first.waitForExistence(timeout: 20))
        sleep(1)
        keep("right-sources")
        first.tap()
        let link = app.links["Open ui.ily2a.net"]
        XCTAssert(link.waitForExistence(timeout: 20))
        sleep(1)
        keep("right-sources-preview")
        XCTAssertGreaterThanOrEqual(link.frame.minX, 8)
        XCTAssertLessThanOrEqual(link.frame.maxX, app.frame.maxX - 8)
    }

    func testAnswersTint() {
        let pages: [(String, [String])] = [("approval", []), ("diff", []), ("sources", []), ("diff", ["-patch", "YES"])]
        for (page, more) in pages {
            _ = open(page, ["-tint", "YES"] + more)
            sleep(4)
            keep("tint-\(page)\(more.isEmpty ? "" : "-patch")")
        }
    }

    func testAnswersLargeText() {
        let large = ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        for (page, first) in [("approval", "Deny"), ("diff", "Copy the new version"), ("sources", "Source 1: OTP input")] {
            let app = open(page, large)
            XCTAssert(app.buttons[first].firstMatch.waitForExistence(timeout: 20))
            sleep(1)
            keep("large-\(page)")
            if page == "sources" {
                app.buttons[first].tap()
                XCTAssert(app.links["Open ui.ily2a.net"].waitForExistence(timeout: 20))
                sleep(1)
                keep("large-sources-preview")
            }
        }
    }
}
