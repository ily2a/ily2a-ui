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
struct Message<Above: View, Actions: View, Face: View, Words: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// How many of its words are on show. Answers arrive in bursts: this hands them out evenly, a moment behind.
    @State private var count: Int

    private let sender: MessageSender
    private let text: String
    private let markdown: Bool
    private let status: MessageStatus
    private let onRetry: (() -> Void)?
    private let above: Above
    private let actions: Actions
    private let avatar: Face
    /// Without it, the words are drawn here.
    private let own: ((String) -> Words)?

    /// - Parameters:
    ///   - above: What sits over the words: a Trace, or the files you sent.
    ///   - actions: Buttons under the answer, like a Copy button, once it has ended.
    ///   - avatar: Somebody's Avatar, beside the words.
    ///   - words: Draws the words that have arrived so far your way, like a CitedText.
    ///   - onRetry: Offers another try after an error or a stop. (Last, or a Trace in braces would land in it.)
    init(
        _ text: String, from sender: MessageSender, status: MessageStatus = .done,
        @ViewBuilder above: () -> Above = { EmptyView() }, @ViewBuilder actions: () -> Actions = { EmptyView() },
        @ViewBuilder avatar: () -> Face = { EmptyView() }, @ViewBuilder words: @escaping (String) -> Words, onRetry: (() -> Void)? = nil
    ) {
        self.init(text, from: sender, markdown: false, status: status, above: above(), actions: actions(), avatar: avatar(), own: words, onRetry: onRetry)
    }

    private init(
        _ text: String, from sender: MessageSender, markdown: Bool, status: MessageStatus, above: Above, actions: Actions, avatar: Face,
        own: ((String) -> Words)?, onRetry: (() -> Void)?
    ) {
        self.text = text
        self.sender = sender
        self.markdown = markdown
        self.status = status
        self.onRetry = onRetry
        self.above = above
        self.actions = actions
        self.avatar = avatar
        self.own = own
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
            if !shown.isEmpty { if let own { own(shown) } else { words } }
            // Words drawn your way have no light of their own, so it stays under them until they've all come.
            if isThinking || (own != nil && isLive), sender == .assistant {
                ChatLight(breathes: true)
                    .frame(height: 26)
                    .padding(.leading, 4)
                    .accessibilityElement()
                    .accessibilityLabel(isThinking ? Text("Thinking…") : Text("Writing…"))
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

extension Message where Words == EmptyView {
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
        self.init(text, from: sender, markdown: markdown, status: status, above: above(), actions: actions(), avatar: avatar(), own: nil, onRetry: onRetry)
    }
}

/// Words that fade in as they join the end, behind the light.
private struct WritingText: View {
    @Environment(\.layoutDirection) private var direction
    @Environment(\.multilineTextAlignment) private var alignment
    @State private var edge: CGFloat = 0

    let text: AttributedString
    let live: Bool
    let reduceMotion: Bool
    let theme: Ily2aTheme

    var body: some View {
        let length = CGFloat(text.characters.count)
        let side: CGFloat = alignment == .center ? 0.5 : (alignment == .leading) == (direction == .leftToRight) ? 0 : 1
        Group {
            if live {
                Text(text)
                    .textRenderer(WritingRenderer(edge: reduceMotion ? length : edge, count: length, light: theme.primary, glow: theme.glow, side: side))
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
    let count: CGFloat
    let light: Color
    let glow: Color
    /// Where its lines stand, from 0 on the left to 1 on the right.
    let side: CGFloat

    var animatableData: CGFloat {
        get { edge }
        set { edge = newValue }
    }

    /// Room for the light past the last letter, on the side the words end on.
    var displayPadding: EdgeInsets { EdgeInsets(top: 8, leading: 24, bottom: 8, trailing: 24) }

    func draw(layout: Text.Layout, in context: inout GraphicsContext) {
        // SwiftUI counts the room around the words in their width, so a line in the middle, or on the right, would be drawn past its place.
        let past = side * (displayPadding.leading + displayPadding.trailing)
        if layout.allSatisfy({ $0.typographicBounds.rect.minX > past - 1 }) { context.translateBy(x: -past, y: 0) }
        var index: CGFloat = 0
        var end: CGPoint?
        let letters = layout.flatMap(\.letters)
        // Marks over and under a letter, like an Arabic vowel's, are drawn as letters, and don't count as characters.
        let reach = edge * max(1, CGFloat(letters.count) / max(1, count))
        for letter in letters {
            var copy = context
            copy.opacity = min(1, max(0, (reach - index) / 6 + 1))
            letter.draw(in: copy)
            index += 1
            if index <= reach + 1 {
                let box = letter.box
                end = CGPoint(x: letter.fromRight ? box.minX - 8 : box.maxX + 8, y: box.midY)
            }
        }
        // It takes no room, so it never sends a word to the next line.
        guard let end else { return }
        var copy = context
        copy.addFilter(.shadow(color: glow, radius: 6))
        copy.fill(Path(ellipseIn: CGRect(x: end.x - 4, y: end.y - 4, width: 8, height: 8)), with: .color(light))
    }
}

/// A letter, with what's drawn apart from it: an Arabic one's dots have a glyph of their own.
private nonisolated struct Letter {
    let glyph: Text.Layout.RunSlice
    var others: [Text.Layout.RunSlice] = []
    var fromRight = false

    var box: CGRect { others.reduce(glyph.typographicBounds.rect) { $0.union($1.typographicBounds.rect) } }

    func draw(in context: GraphicsContext) {
        context.draw(glyph)
        for other in others { context.draw(other) }
    }
}

private nonisolated extension Text.Layout.Line {
    /// Its letters as they're read. The layout has its glyphs as they stand, from the left, which in Arabic is the wrong way round.
    var letters: [Letter] {
        guard contains(where: { $0.layoutDirection == .rightToLeft }) else { return flatMap { run in run.map { Letter(glyph: $0) } } }
        let standing = flatMap { run in run.map { (glyph: $0, first: $0.characterIndices.min(), fromRight: run.layoutDirection == .rightToLeft) } }
        let read = standing.sorted { one, other in
            guard let next = other.first else { return false }
            return one.first.map { $0 < next } ?? true
        }
        var letters: [Letter] = [], last: Text.Layout.CharacterIndex?
        for (glyph, first, fromRight) in read {
            if let first, first == last { letters[letters.count - 1].others.append(glyph) } else { letters.append(Letter(glyph: glyph, fromRight: fromRight)) }
            last = first
        }
        return letters
    }
}
