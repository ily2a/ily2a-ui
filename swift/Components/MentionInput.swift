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
    /// Different for each option of a trigger.
    let label: String
    /// A second line, like a role.
    let description: String?

    init(_ label: String, id: String? = nil, description: String? = nil) {
        self.id = id ?? label
        self.label = label
        self.description = description
    }
}

/// A character that brings up suggestions, like @ for people, / for commands, and # for channels.
nonisolated struct MentionTrigger: Sendable {
    let character: Character
    let options: [MentionOption]

    init(_ character: Character, options: [MentionOption]) {
        self.character = character
        self.options = options
    }
}

extension AttributedString {
    /// Who and what is named in it, in order.
    nonisolated var mentions: [Mention] { runs.compactMap { $0[MentionKey.self] } }
}

/// A text box where @, / or any character you choose brings up suggestions. A pick lands in one piece: it's
/// deleted whole, too. Read who was named with `text.mentions`.
struct MentionInput: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var focused: Bool
    @State private var selection = AttributedTextSelection()

    private let label: LocalizedStringKey
    @Binding private var text: AttributedString
    private let triggers: [MentionTrigger]
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - prompt: An example, shown on focus while the box is empty.
    ///   - description: A line under the box.
    ///   - error: What's wrong. The box shows as invalid while it's set, and VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, text: Binding<AttributedString>, triggers: [MentionTrigger],
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._text = text
        self.triggers = triggers
        self.prompt = prompt
        self.description = description
        self.error = error
    }

    private var isEmpty: Bool { text.characters.isEmpty }

    var body: some View {
        let typing = focused ? self.typing : nil
        let matches = typing.map { self.matches($0) } ?? []
        VStack(alignment: .leading, spacing: 8) {
            VStack(spacing: 0) {
                box
                SuggestionList(
                    label: label, options: matches.map(\.label), query: typing?.query ?? "", isOpen: !matches.isEmpty, empty: "Nothing matches.",
                    details: Dictionary(matches.compactMap { match in match.description.map { (match.label, $0) } }, uniquingKeysWith: { first, _ in first })
                ) { picked in
                    if let typing, let option = matches.first(where: { $0.label == picked }) { insert(option, typing) }
                }
            }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .onChange(of: matches.count) { before, now in
            if before == 0, now > 0 { AccessibilityNotification.Announcement(String(localized: "Suggestions: \(now)")).post() }
        }
        .onChange(of: text) { before, now in mend(shorter: now.characters.count < before.characters.count) }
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
        typing.query.isEmpty ? typing.trigger.options : typing.trigger.options.filter { $0.label.localizedStandardContains(typing.query) }
    }

    private func insert(_ option: MentionOption, _ typing: Typing) {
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
        // The text as it is, not as it was when it changed: with delete held down, more of it is gone already.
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
