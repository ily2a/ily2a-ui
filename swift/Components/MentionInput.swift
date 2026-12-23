import SwiftUI

/// Someone or something named in the text.
nonisolated struct Mention: Hashable, Codable, Sendable {
    /// Your own id for it.
    let id: String
    let label: String
    /// The character that brought it up, like "@".
    let trigger: String
    /// Tells two mentions of the same person apart.
    fileprivate var place = UUID()

    var text: String { trigger + label }
}

nonisolated struct MentionOption: Identifiable, Hashable, Sendable {
    let id: String
    let label: String
    /// A second line, like a role.
    let description: String?
    /// The name it's listed under. Keep the ones of a group together.
    let group: String?
    /// Other words that find it.
    let keywords: [String]
    let disabled: Bool

    /// - Parameter id: Different for each option of a trigger. The label, unless you give one.
    init(_ label: String, id: String? = nil, description: String? = nil, group: String? = nil, keywords: [String] = [], disabled: Bool = false) {
        self.id = id ?? label
        self.label = label
        self.description = description
        self.group = group
        self.keywords = keywords
        self.disabled = disabled
    }
}

/// A character that brings up suggestions, like @ for people, / for commands, and # for channels.
nonisolated struct MentionTrigger: Sendable {
    typealias Pick = @MainActor @Sendable (MentionOption) -> Bool
    typealias Load = @MainActor @Sendable (String) async throws -> [MentionOption]

    let character: Character
    let options: [MentionOption]
    fileprivate let onPick: Pick?
    fileprivate let load: Load?

    /// - Parameter onPick: Runs on a pick. Return false and nothing lands in the text, like a command that runs at once.
    init(_ character: Character, options: [MentionOption], onPick: Pick? = nil) {
        self.character = character
        self.options = options
        self.onPick = onPick
        self.load = nil
    }

    /// Suggestions from your server.
    /// - Parameter load: Gets what's typed after the character, and gives what matches, already filtered. It's
    ///   cancelled when more is typed, so only the last answer shows.
    init(_ character: Character, onPick: Pick? = nil, load: @escaping Load) {
        self.character = character
        self.options = []
        self.onPick = onPick
        self.load = load
    }
}

extension AttributedString {
    /// Who and what is named in it, in order. Not a name that has just lost a letter: it's on its way out.
    nonisolated var mentions: [Mention] {
        runs.compactMap { run in run[MentionKey.self].flatMap { String(self[run.range].characters) == $0.text ? $0 : nil } }
    }
}

/// A text box where @, / or any character you choose brings up suggestions. A pick lands in one piece: it's
/// deleted whole, too. Read who was named with `text.mentions`.
struct MentionInput<Icon: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var focused: Bool
    @State private var selection = AttributedTextSelection()
    /// What the server gave, and what it was asked.
    @State private var loaded: [MentionOption] = []
    @State private var answered: Search?
    @State private var spinning = false
    /// Waits for the keys to rest, and how long the text was before the first of them.
    @State private var mending: Task<Void, Never>?
    @State private var lengthBefore: Int?

    private let label: LocalizedStringKey
    @Binding private var text: AttributedString
    private let triggers: [MentionTrigger]
    private let prompt: LocalizedStringKey?
    private let empty: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?
    private let icon: (MentionOption) -> Icon

    /// - Parameters:
    ///   - prompt: An example, shown on focus while the box is empty.
    ///   - empty: Shown when nothing matches. Without it, the list closes until something does.
    ///   - description: A line under the box.
    ///   - error: What's wrong. The box shows as invalid while it's set, and VoiceOver reads it out.
    ///   - icon: What goes before a suggestion, like its Avatar.
    init(
        _ label: LocalizedStringKey, text: Binding<AttributedString>, triggers: [MentionTrigger],
        prompt: LocalizedStringKey? = nil, empty: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil,
        @ViewBuilder icon: @escaping (MentionOption) -> Icon
    ) {
        self.label = label
        self._text = text
        self.triggers = triggers
        self.prompt = prompt
        self.empty = empty
        self.description = description
        self.error = error
        self.icon = icon
    }

    private var isEmpty: Bool { text.characters.isEmpty }

    var body: some View {
        let typing = focused ? self.typing : nil
        let matches = typing.map { self.matches($0) } ?? []
        let search = typing.flatMap { $0.trigger.load == nil ? nil : Search(trigger: $0.trigger.character, query: $0.query) }
        let searching = search != nil && search != answered
        // A space after a word nobody has is only the next word.
        let missed = empty != nil && !searching && typing.map { !$0.query.contains(where: \.isWhitespace) } == true
        VStack(alignment: .leading, spacing: 8) {
            VStack(spacing: 0) {
                box
                SuggestionList(
                    label: label, options: listed(matches), query: typing?.query ?? "", isOpen: typing != nil && (!matches.isEmpty || spinning || missed),
                    empty: empty ?? "Nothing matches.", busy: searching || (spinning && matches.isEmpty),
                    icon: Icon.self == EmptyView.self ? nil : { id in AnyView(matches.first { $0.id == id }.map(icon)) },
                    pick: { picked in
                        if let typing, let option = matches.first(where: { $0.id == picked }) { insert(option, typing) }
                    }
                )
            }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .onChange(of: matches.count) { before, now in
            if before == 0, now > 0 { AccessibilityNotification.Announcement(String(localized: "Suggestions: \(now)")).post() }
        }
        .showsSpinner(while: searching && matches.isEmpty, $spinning)
        .task(id: search) { await ask(search) }
        .onChange(of: text) { before, _ in
            // Once the keys rest: Apple's text view closes the app when its text gets shorter between two quick ones.
            if lengthBefore == nil { lengthBefore = before.characters.count }
            mending?.cancel()
            mending = Task {
                try? await Task.sleep(for: .milliseconds(150))
                guard !Task.isCancelled else { return }
                let shorter = text.characters.count < lengthBefore ?? 0
                lengthBefore = nil
                mend(shorter: shorter)
            }
        }
    }

    private var box: some View {
        // The same words, unseen, give the box its height, so it grows with them.
        Text(isEmpty ? AttributedString(" ") : text + AttributedString(" "))
            .hidden()
            .frame(maxWidth: .infinity, minHeight: 96, alignment: .topLeading)
            .overlay {
                TextEditor(text: $text, selection: $selection)
                    .attributedTextFormattingDefinition(MentionFormatting(ink: theme.foreground, light: theme.primary, fill: theme.message))
                    .scrollContentBackground(.hidden)
                    .focused($focused)
                    .tint(theme.primary)
                    // The editor's own space around its words.
                    .padding(.horizontal, -5)
                    .padding(.vertical, -8)
                    .accessibilityLabel(Text(label))
                    .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
            }
            .overlay(alignment: .topLeading) {
                if focused, isEmpty, let prompt {
                    Text(prompt).foregroundStyle(theme.mutedForeground).allowsHitTesting(false).accessibilityHidden(true)
                }
            }
            .ily2aFont(16)
            .modifier(FloatingField(label: label, floated: focused || !isEmpty, active: focused, invalid: error != nil, restsOnTop: true))
            .contentShape(Rectangle())
            .onTapGesture { focused = true }
    }

    // MARK: Suggestions

    /// What's being typed after a trigger, up to the cursor. Places are counted in characters.
    private struct Typing {
        let trigger: MentionTrigger
        let start: Int
        let end: Int
        let query: String
    }

    private var typing: Typing? {
        guard case .insertionPoint(let cursor) = selection.indices(in: text), cursor <= text.endIndex else { return nil }
        let end = text.characters.distance(from: text.startIndex, to: cursor)
        let before = Array(text.characters.prefix(end))
        // Back to the nearest trigger, on the same line. A name can have a space in it.
        for start in before.indices.reversed().prefix(40) {
            if before[start].isNewline { return nil }
            guard let trigger = triggers.first(where: { $0.character == before[start] }) else { continue }
            // In the middle of a word, as in an email address, or already picked, it's only a character.
            if start > 0, !before[start - 1].isWhitespace { return nil }
            if text.runs[text.index(text.startIndex, offsetByCharacters: start)][MentionKey.self] != nil { return nil }
            return Typing(trigger: trigger, start: start, end: end, query: String(before[(start + 1)...]))
        }
        return nil
    }

    private func matches(_ typing: Typing) -> [MentionOption] {
        // The last answer stays until the next one is here.
        if typing.trigger.load != nil { return answered?.trigger == typing.trigger.character ? loaded : [] }
        guard !typing.query.isEmpty else { return typing.trigger.options }
        return typing.trigger.options.filter { option in ([option.label] + option.keywords).contains { $0.localizedStandardContains(typing.query) } }
    }

    private func listed(_ matches: [MentionOption]) -> [SuggestionList.Option] {
        var section = 0
        return matches.enumerated().map { index, match in
            if index > 0, matches[index - 1].group != match.group { section += 1 }
            return SuggestionList.Option(id: match.id, label: match.label, detail: match.description, group: match.group, section: section, disabled: match.disabled)
        }
    }

    private struct Search: Equatable {
        let trigger: Character
        let query: String
    }

    private func ask(_ search: Search?) async {
        guard let search, let load = triggers.first(where: { $0.character == search.trigger })?.load else {
            (loaded, answered) = ([], nil)
            return
        }
        guard search != answered else { return }
        if let answered, answered.trigger == search.trigger {
            // Nobody has that name, and the words go on: there's nothing more to ask.
            if loaded.isEmpty, search.query.hasPrefix(answered.query), search.query.contains(where: \.isWhitespace) { return self.answered = search }
            // Not for every letter of a word typed fast.
            try? await Task.sleep(for: .milliseconds(150))
        }
        guard !Task.isCancelled else { return }
        let found = (try? await load(search.query)) ?? []
        guard !Task.isCancelled else { return }
        (loaded, answered) = (found, search)
    }

    private func insert(_ option: MentionOption, _ typing: Typing) {
        if let onPick = typing.trigger.onPick, !onPick(option) { return replace(typing.start..<typing.end, with: AttributedString()) }
        let mention = Mention(id: option.id, label: option.label, trigger: String(typing.trigger.character))
        var chip = AttributedString(mention.text)
        chip[MentionKey.self] = mention
        replace(typing.start..<typing.end, with: chip + AttributedString(" "))
        AccessibilityNotification.Announcement(String(localized: "\(option.label) added")).post()
    }

    /// Swaps some of the text, and leaves the cursor after it.
    private func replace(_ range: Range<Int>, with new: AttributedString) {
        // Places found a moment ago can be past the end of a text that has got shorter since.
        guard range.upperBound <= text.characters.count else { return }
        var next = text
        let from = next.index(next.startIndex, offsetByCharacters: range.lowerBound), to = next.index(next.startIndex, offsetByCharacters: range.upperBound)
        next.replaceSubrange(from..<to, with: new)
        text = next
        let cursor = next.index(next.startIndex, offsetByCharacters: range.lowerBound + new.characters.count)
        selection = AttributedTextSelection(insertionPoint: cursor, typingAttributes: nil)
    }

    /// A mention that lost a letter goes whole. One that was typed into is only text from then on.
    private func mend(shorter: Bool) {
        let now = text
        guard let broken = now.runs.first(where: { run in
            run[MentionKey.self].map { String(now[run.range].characters) != $0.text } ?? false
        }) else { return }
        let start = now.characters.distance(from: now.startIndex, to: broken.range.lowerBound)
        let count = now[broken.range].characters.count
        if shorter {
            replace(start..<start + count, with: AttributedString())
        } else {
            var next = now
            next[broken.range][MentionKey.self] = nil
            text = next
        }
    }
}

extension MentionInput where Icon == EmptyView {
    init(
        _ label: LocalizedStringKey, text: Binding<AttributedString>, triggers: [MentionTrigger],
        prompt: LocalizedStringKey? = nil, empty: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(label, text: text, triggers: triggers, prompt: prompt, empty: empty, description: description, error: error) { _ in EmptyView() }
    }
}

// MARK: How a mention looks

nonisolated enum MentionKey: CodableAttributedStringKey {
    typealias Value = Mention
    static let name = "net.ily2a.mention"
    /// What's typed after a mention isn't part of it.
    static let inheritedByAddedText = false
}

nonisolated struct MentionScope: AttributeScope {
    let mention: MentionKey
    let foregroundColor: AttributeScopes.SwiftUIAttributes.ForegroundColorAttribute
    let backgroundColor: AttributeScopes.SwiftUIAttributes.BackgroundColorAttribute
}

/// The colours follow from what's a mention, so nothing pasted brings its own.
private nonisolated struct MentionFormatting: AttributedTextFormattingDefinition {
    typealias Scope = MentionScope
    let ink: Color
    let light: Color
    let fill: Color

    var body: some AttributedTextFormattingDefinition<MentionScope> {
        MentionInk(ink: ink, light: light)
        MentionFill(fill: fill)
    }
}

private nonisolated struct MentionInk: AttributedTextValueConstraint {
    typealias Scope = MentionScope
    typealias AttributeKey = AttributeScopes.SwiftUIAttributes.ForegroundColorAttribute
    let ink: Color
    let light: Color

    func constrain(_ container: inout Attributes) {
        container.foregroundColor = container.mention == nil ? ink : light
    }
}

private nonisolated struct MentionFill: AttributedTextValueConstraint {
    typealias Scope = MentionScope
    typealias AttributeKey = AttributeScopes.SwiftUIAttributes.BackgroundColorAttribute
    let fill: Color

    func constrain(_ container: inout Attributes) {
        container.backgroundColor = container.mention == nil ? nil : fill
    }
}
