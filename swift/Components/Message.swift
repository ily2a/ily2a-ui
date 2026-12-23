import SwiftUI

nonisolated enum MessageSender: Sendable {
    case user, assistant
}

/// thinking: no words yet. writing: they're coming. stopped: somebody pressed Stop.
nonisolated enum MessageStatus: Equatable, Sendable {
    case thinking, writing, done, stopped
    /// Why it failed. What arrived before stays above it.
    case failed(String)
}

/// One message in a chat. Yours goes in a bubble at the end. The assistant's is plain text, the full width, and its
/// words come in evenly, behind a small light. VoiceOver hears the whole answer once, when it ends.
struct Message<Above: View, Actions: View, Face: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// How many of its words are on show. Answers arrive in bursts: this hands them out evenly, a moment behind.
    @State private var count: Int
    @State private var arrived = false

    private let sender: MessageSender
    private let text: String
    private let markdown: Bool
    private let status: MessageStatus
    private let onRetry: (() -> Void)?
    private let above: Above
    private let actions: Actions
    private let avatar: Face

    /// - Parameters:
    ///   - markdown: Reads bold, links, and `code` in it.
    ///   - above: What sits over the words: a Trace, or the files you sent.
    ///   - actions: Buttons under the answer, like a Copy button, once it has ended.
    ///   - avatar: Somebody's Avatar, beside the words.
    ///   - onRetry: Offers another try after an error or a stop. (Last, or a Trace in braces would land in it.)
    init(
        _ text: String, from sender: MessageSender, markdown: Bool = false, status: MessageStatus = .done,
        @ViewBuilder above: () -> Above = { EmptyView() }, @ViewBuilder actions: () -> Actions = { EmptyView() },
        @ViewBuilder avatar: () -> Face = { EmptyView() }, onRetry: (() -> Void)? = nil
    ) {
        self.text = text
        self.sender = sender
        self.markdown = markdown
        self.status = status
        self.onRetry = onRetry
        self.above = above()
        self.actions = actions()
        self.avatar = avatar()
        // What's there at first is shown at once: it didn't just arrive.
        _count = State(initialValue: Self.words(text).count)
    }

    /// Where each word ends, with the space after it.
    private static func words(_ text: String) -> [String.Index] {
        var ends: [String.Index] = []
        var inSpace = false
        for index in text.indices {
            let space = text[index].isWhitespace
            if inSpace, !space { ends.append(index) }
            inSpace = space
        }
        if !text.isEmpty { ends.append(text.endIndex) }
        return ends
    }

    private var ends: [String.Index] { Self.words(text) }
    private var shown: String {
        let ends = ends
        return count >= ends.count ? text : count <= 0 ? "" : String(text[..<ends[count - 1]])
    }

    private var isLive: Bool { status == .writing || (status == .done && count < ends.count) }
    private var isThinking: Bool { status == .thinking || (status == .writing && shown.isEmpty) }
    private var hasEnded: Bool { !isLive && !isThinking }

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            // The message says who it's from already.
            if sender == .assistant { avatar.accessibilityHidden(true) }
            column
            if sender == .user { avatar.accessibilityHidden(true) }
        }
        .anchorPreference(key: LastQuestionKey.self, value: .topLeading) { sender == .user ? $0 : nil }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(sender == .user ? Text("You") : Text("Assistant"))
        .task(id: Pace(live: isLive, words: ends.count)) { await handOut() }
        .onChange(of: status) { _, status in
            // Stopped or failed: show what there is.
            if status != .writing, status != .done { count = ends.count }
            if status == .thinking { AccessibilityNotification.Announcement(String(localized: "Thinking…")).post() }
        }
        .onChange(of: hasEnded) { _, ended in
            guard ended, sender == .assistant else { return }
            AccessibilityNotification.Announcement([text, note ?? ""].filter { !$0.isEmpty }.joined(separator: " ")).post()
        }
    }

    private var column: some View {
        VStack(alignment: sender == .user ? .trailing : .leading, spacing: 12) {
            above
            if !shown.isEmpty { words }
            if isThinking, sender == .assistant {
                ChatLight(breathes: true)
                    .frame(height: 26)
                    .padding(.leading, 4)
                    .accessibilityElement()
                    .accessibilityLabel(Text("Thinking…"))
                    .accessibilityAddTraits(.isStaticText)
            }
            if let note {
                Flow(spacing: 12) {
                    HStack(spacing: 8) {
                        if isFailed { Glyph.warning.icon(18) }
                        Text(verbatim: note).ily2aFont(14)
                    }
                    .foregroundStyle(isFailed ? theme.destructive : theme.mutedForeground)
                    .accessibilityElement(children: .combine)
                    if let onRetry { Button("Try again", action: onRetry).buttonStyle(.ily2a(.glass, size: .sm)) }
                }
            }
            // An icon button's icon sits in its middle: this brings it nearer to the words' edge.
            if hasEnded { HStack(spacing: 4) { actions }.padding(.leading, sender == .assistant ? -8 : 0).transition(.opacity) }
        }
        .frame(maxWidth: .infinity, alignment: sender == .user ? .trailing : .leading)
    }

    private struct Pace: Equatable {
        let live: Bool
        let words: Int
    }

    /// Fourteen words a second when little is waiting, and faster when a lot is.
    private func handOut() async {
        guard sender == .assistant, isLive else { return count = ends.count }
        while !Task.isCancelled, count < ends.count {
            let waiting = Double(ends.count - count)
            try? await Task.sleep(for: .seconds(1 / max(14, waiting / 0.35)))
            guard !Task.isCancelled else { return }
            count += 1
        }
    }

    private var isFailed: Bool {
        if case .failed = status { true } else { false }
    }

    private var note: String? {
        switch status {
        case .failed(let why): why
        case .stopped: String(localized: "Stopped")
        default: nil
        }
    }

    @ViewBuilder private var words: some View {
        let words = WritingText(text: attributed, live: sender == .assistant && isLive, reduceMotion: reduceMotion, theme: theme)
            .ily2aFont(16)
            .lineSpacing(4)
            .foregroundStyle(theme.foreground)
            .tint(theme.primary)
            .textSelection(.enabled)
        if sender == .user {
            let round = theme.radius * 1.5
            words
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
                .background(theme.message, in: UnevenRoundedRectangle(topLeadingRadius: round, bottomLeadingRadius: round, bottomTrailingRadius: theme.radius / 2, topTrailingRadius: round))
                .padding(.leading, 48)
        } else {
            words.frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private var attributed: AttributedString {
        guard markdown else { return AttributedString(shown) }
        return (try? AttributedString(markdown: shown, options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace, failurePolicy: .returnPartiallyParsedIfPossible)))
            ?? AttributedString(shown)
    }
}

/// Words that fade in as they join the end, behind the light.
private struct WritingText: View {
    @State private var edge: CGFloat = 0

    let text: AttributedString
    let live: Bool
    let reduceMotion: Bool
    let theme: Ily2aTheme

    var body: some View {
        let length = CGFloat(text.characters.count)
        Group {
            if live {
                Text(text)
                    .textRenderer(WritingRenderer(edge: reduceMotion ? length : edge, light: theme.primary, glow: theme.glow))
                    .onAppear { edge = length }
                    .onChange(of: length) { _, length in withAnimation(.easeOut(duration: 0.3)) { edge = length } }
            } else {
                Text(text)
            }
        }
        .fixedSize(horizontal: false, vertical: true)
    }
}

private nonisolated struct WritingRenderer: TextRenderer, Animatable {
    /// The letters before it are solid. The ones after it are still coming.
    var edge: CGFloat
    let light: Color
    let glow: Color

    var animatableData: CGFloat {
        get { edge }
        set { edge = newValue }
    }

    var displayPadding: EdgeInsets { EdgeInsets(top: 8, leading: 0, bottom: 8, trailing: 24) }

    func draw(layout: Text.Layout, in context: inout GraphicsContext) {
        var index: CGFloat = 0
        var end: CGPoint?
        for line in layout {
            for run in line {
                for glyph in run {
                    var copy = context
                    copy.opacity = min(1, max(0, (edge - index) / 6 + 1))
                    copy.draw(glyph)
                    index += 1
                    let box = glyph.typographicBounds
                    if index <= edge + 1 { end = CGPoint(x: box.rect.maxX, y: box.rect.midY) }
                }
            }
        }
        // It takes no room, so it never sends a word to the next line.
        guard let end else { return }
        var copy = context
        copy.addFilter(.shadow(color: glow, radius: 6))
        copy.fill(Path(ellipseIn: CGRect(x: end.x + 4, y: end.y - 4, width: 8, height: 8)), with: .color(light))
    }
}
