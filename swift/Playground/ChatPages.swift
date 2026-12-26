import SwiftUI

// Approval, Diff, and Sources.

struct ApprovalPage: View {
    private struct Offline: Error {}

    @State private var last = "Nothing yet"
    @State private var tries = 0
    @State private var elsewhere: ApprovalAnswer?

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Text(verbatim: "Last: \(last)").ily2aFont(14)
            Approval("Install Motion?", description: "The new card needs it to move.", alwaysLabel: "Always allow npm install") {
                CodeBlock("npm install motion", prompt: "$", copyLabel: "Copy command")
            } onAnswer: { answer in
                if answer != .denied { try? await Task.sleep(for: .milliseconds(700 * pace)) }
                last = answer.rawValue
            }
            // The first try doesn't make it.
            Approval(
                "Delete the staging database?", description: "There's no backup of it.", destructive: true, allowLabel: "Delete it",
                answerLabels: [.once: "Deleted"], error: "The server didn't answer. Try again."
            ) { answer in
                guard answer != .denied else { return }
                try? await Task.sleep(for: .milliseconds(700 * pace))
                tries += 1
                if tries == 1 { throw Offline() }
            }
            // Answered in another window.
            Approval("Push to main?", answer: elsewhere) { _ in }
            Button("Answer it elsewhere") { elsewhere = .denied }.buttonStyle(.ily2a(.surface, size: .sm))
            // Opened again later.
            Approval("Run the tests?", answer: .always) { CodeBlock("npm test", prompt: "$", copyLabel: "Copy the test command") } onAnswer: { _ in }
            Approval("Open a pull request?", answer: .expired) { _ in }
        }
    }
}

/// What the Diff's page and its video show.
enum DiffSample {
    static let before = """
    import SwiftUI

    /// Saves what you wrote, and says so.
    /// `save` is true once it worked.
    struct SaveButton: View {
        let save: () async -> Bool
        @State private var saved = false
        @State private var busy = false

        var body: some View {
            Button(saved ? "Saved" : "Save") {
                press()
            }
            .buttonStyle(.ily2a)
            .disabled(busy)
        }
    }

    """
    static let after = """
    import SwiftUI

    /// Saves what you wrote, and says so.
    /// `save` is true once it worked.
    struct SaveButton: View {
        let save: () async -> Bool
        @State private var saved = false

        // The button shows its own spinner.
        var body: some View {
            TaskButton(saved ? "Saved" : "Save") {
                saved = await save()
            }
            .buttonStyle(.ily2a)
        }
    }

    """
    static let patch = """
    diff --git a/package.json b/package.json
    --- a/package.json
    +++ b/package.json
    @@ -12,6 +12,6 @@
       "dependencies": {
         "next": "16.5.3",
    -    "motion": "^14.2.0",
    +    "motion": "^15.0.2",
         "react": "19.2.0"
       },
       "devDependencies": {
    @@ -31,3 +31,4 @@
       "scripts": {
         "dev": "next dev",
    +    "test": "vitest run",
         "build": "next build"
    """
}

struct DiffPage: View {
    /// The header says two lines, and there are three.
    private let miscounted = "--- a/run.sh\n+++ b/run.sh\n@@ -1,1 +1,1 @@\n npm test\n-npm run build\n+rm -rf dist\n"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            if UserDefaults.standard.bool(forKey: "patch") {
                Diff(patch: DiffSample.patch, wrap: true)
                Diff(patch: miscounted)
                Diff(patch: "diff --git a/old.txt b/new.txt\nsimilarity index 100%\nrename from old.txt\nrename to new.txt\n")
            } else {
                Diff(before: DiffSample.before, after: DiffSample.after, title: "SaveButton.swift")
                Diff(before: "One line", after: "One line", title: "Same.txt")
                Diff(before: "", after: (1...30).map { "Line \($0)" }.joined(separator: "\n"), title: "New.txt", maxLines: 4)
            }
        }
    }
}

struct SourcesPage: View {
    static let sources = [
        Source("OTP input", url: "https://ui.ily2a.net/docs/components/otp-input", description: "The boxes for a login code, where paste and autofill work. They shake when it's wrong, and show a tick when it's right.", site: "ily2a/ui"),
        Source("autocomplete attribute", url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete", description: "one-time-code tells the browser the field takes a code sent to the person, so it can offer to fill it in."),
        Source("Understanding Accessible Authentication", url: "https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html", description: "Letting people paste a code, or have it filled in, means they don't have to remember it or type it out."),
    ]
    static let answer = "Use one field per code, not a password field [1]. Mark it one-time-code, and phones offer the code from the text message [2]. Always let people paste it: typing it out from memory is a test some can't pass [2][3]."

    @State private var opened = "Nothing yet"
    @State private var text = ""
    @State private var status = MessageStatus.thinking

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            if UserDefaults.standard.bool(forKey: "write") {
                // It stops in the middle of a number, then goes on.
                Message(text, from: .assistant, status: status, words: { CitedText($0, sources: Self.sources) })
                Button("Half a number") { (text, status) = ("Always let people paste it [", .writing) }.buttonStyle(.ily2a(.surface, size: .sm))
                Button("The rest") { (text, status) = ("Always let people paste it [3].", .done) }.buttonStyle(.ily2a(.surface, size: .sm))
            } else {
                Text(verbatim: "Opened: \(opened)").ily2aFont(14)
                Message(Self.answer, from: .assistant, words: { CitedText($0, sources: Self.sources) })
                SourceList(Self.sources)
                // One it doesn't have, and an address that could run something.
                CitedText("No source has this number [7], and this page won't open [1].", sources: [Source("Trap", url: " JavaScript:alert(1)")])
                SourceList([Source("Trap", url: " JavaScript:alert(1)")], title: "Where it's from", open: true)
            }
        }
        .environment(\.openURL, OpenURLAction { url in
            opened = url.absoluteString
            return .handled
        })
    }
}
