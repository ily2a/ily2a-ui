import XCTest

/// Temporary: a picture of each older component, as it rests in a language that reads from the right.
@MainActor
final class PagesTests: XCTestCase {
    func testPages() {
        for page in [
            "button", "input", "toggle", "checkbox", "switch", "slider", "tabs", "toast", "textarea", "radio", "otp", "search", "accordion", "progress",
            "avatar", "badge", "alert", "skeleton", "calendar", "carousel", "combobox", "number", "rating", "steps", "tags",
            "conversation", "message", "prompt", "attachment", "trace", "copy", "timeline", "reveal", "questionnaire", "cropper",
            "code", "mention", "sortable", "tabbar", "hold", "item", "empty", "voice", "compare", "stack", "meter", "marker", "color", "activity",
        ] {
            let app = XCUIApplication()
            app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US", "-page", page, "-AppleTextDirection", "YES", "-NSForceRightToLeftWritingDirection", "YES"]
            app.launch()
            usleep(1_800_000)
            let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            shot.name = "rtl-\(page)"
            shot.lifetime = .keepAlways
            add(shot)
        }
    }
}
