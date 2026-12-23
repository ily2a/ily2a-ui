import SwiftUI

/// A field whose text closes into tags: at a comma, at the keyboard's return key, or when the field is left.
struct TagInput: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @FocusState private var focused: Bool
    @State private var text = ""
    @State private var notice: String?
    @State private var problem: String?
    /// The tag that was typed again, and how many times.
    @State private var nudged = ""
    @State private var nudges = 0

    private let label: LocalizedStringKey
    @Binding private var tags: [String]
    private let suggestions: [String]
    private let onlySuggestions: Bool
    private let max: Int
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?
    private let validate: (String) -> String?

    /// - Parameters:
    ///   - suggestions: Tags to pick from while you type.
    ///   - onlySuggestions: Only takes tags from the suggestions.
    ///   - max: The most tags it takes.
    ///   - prompt: Shown while it's focused and empty.
    ///   - validate: Says why a tag can't be added, or nil when it can. What was typed stays, with the reason under it.
    init(
        _ label: LocalizedStringKey, tags: Binding<[String]>, suggestions: [String] = [], onlySuggestions: Bool = false, max: Int = .max,
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil, validate: @escaping (String) -> String? = { _ in nil }
    ) {
        self.label = label
        self._tags = tags
        self.suggestions = suggestions
        self.onlySuggestions = onlySuggestions
        self.max = max
        self.prompt = prompt
        self.description = description
        self.error = error
        self.validate = validate
    }

    private var typed: String { text.trimmingCharacters(in: .whitespacesAndNewlines) }

    private var matches: [String] {
        suggestions.filter { option in
            !tags.contains { Self.same($0, option) } && (typed.isEmpty || option.localizedStandardContains(typed))
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            VStack(spacing: 0) {
                box
                SuggestionList(
                    label: label, options: matches.map { SuggestionList.Option(id: $0, label: $0) }, query: text,
                    isOpen: focused && tags.count < max && (!matches.isEmpty || (onlySuggestions && !typed.isEmpty)), empty: "Nothing matches.",
                    pick: { pick in
                        text = ""
                        add([pick])
                    }
                )
            }
            FieldMessages(description: description, error: error ?? problem)
            if let notice { Text(verbatim: notice).ily2aFont(12).foregroundStyle(theme.mutedForeground) }
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error ?? problem)
        .announces(notice)
    }

    private var box: some View {
        Flow(spacing: 6, lastFills: 96) {
            ForEach(tags, id: \.self) { tag in
                chip(tag).transition(reduceMotion ? .opacity : .scale(scale: 0.85).combined(with: .opacity))
            }
            TextField(text: $text, prompt: focused && tags.isEmpty ? prompt.map { Text($0).foregroundStyle(theme.mutedForeground) } : Text(verbatim: "")) { Text(label) }
                .textFieldStyle(.plain)
                .focused($focused)
                .autocorrectionDisabled()
                .textInputAutocapitalization(.never)
                .submitLabel(.done)
                .ily2aFont(16)
                .foregroundStyle(theme.foreground)
                .tint(theme.primary)
                .frame(minHeight: 32)
                .accessibilityLabel(Text(label))
                .accessibilityHint((error ?? problem).map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
                .onSubmit {
                    let left = add([text])
                    // Return adds, and the keyboard stays for the next one.
                    Task {
                        text = left
                        focused = true
                    }
                }
                .onChange(of: text) { _, now in
                    guard now.contains(where: { ",;\n".contains($0) }) else {
                        if !now.isEmpty { (problem, notice) = (nil, nil) }
                        return
                    }
                    // What's before the last comma closes into tags. What's after it is still being typed.
                    var parts = now.split(omittingEmptySubsequences: false) { ",;\n".contains($0) }.map(String.init)
                    let last = parts.removeLast()
                    let left = add(parts)
                    text = left.isEmpty ? last.trimmingCharacters(in: .whitespaces) : left + last
                }
                .onChange(of: focused) { _, focused in
                    if !focused { text = onlySuggestions ? "" : add([text]) }
                }
        }
        .animation(reduceMotion ? nil : .spring(duration: 0.3, bounce: 0.1), value: tags)
        // The box's own padding is for text: tags sit closer to its edges.
        .padding(.vertical, -4)
        .padding(.horizontal, tags.isEmpty ? 0 : -6)
        .modifier(FloatingField(label: label, floated: focused || !tags.isEmpty || !text.isEmpty, active: focused, invalid: error != nil || problem != nil))
        .contentShape(Rectangle())
        .onTapGesture { focused = true }
    }

    private func chip(_ tag: String) -> some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius - 2)
        return HStack(spacing: 0) {
            Text(verbatim: tag).ily2aFont(14, weight: .medium).lineLimit(1).foregroundStyle(theme.foreground).padding(.leading, 10)
            Button { remove(tag) } label: {
                Glyph.close.icon(14, weight: 2)
                    .foregroundStyle(theme.mutedForeground)
                    .frame(width: 32, height: 32)
                    .contentShape(Rectangle().inset(by: -6))
            }
            .buttonStyle(.plain)
            .accessibilityLabel(Text("Remove \(tag)"))
        }
        .frame(minHeight: 32)
        .background(theme.glassFill, in: shape)
        .overlay { shape.strokeBorder(notice != nil && nudged == tag ? theme.primary : theme.border) }
        .modifier(Nudge(times: nudged == tag && !reduceMotion ? nudges : 0))
        .accessibilityElement(children: .contain)
    }

    private static func same(_ a: String, _ b: String) -> Bool { a.caseInsensitiveCompare(b) == .orderedSame }

    private func remove(_ tag: String) {
        tags.removeAll { $0 == tag }
        notice = nil
        AccessibilityNotification.Announcement(String(localized: "\(tag) removed")).post()
    }

    /// Adds what it can, and gives back the text it couldn't.
    @discardableResult private func add(_ parts: [String]) -> String {
        var added: [String] = []
        var refused: [String] = []
        (problem, notice) = (nil, nil)
        for part in parts {
            let word = part.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !word.isEmpty else { continue }
            let known = suggestions.first { Self.same($0, word) }
            let tag = known ?? word
            if let twin = (tags + added).first(where: { Self.same($0, tag) }) {
                notice = String(localized: "\(twin) is already there.")
                nudged = twin
                nudges += 1
            } else if tags.count + added.count >= max {
                notice = String(localized: "That's as many as it takes.")
                refused.append(word)
            } else if onlySuggestions, known == nil {
                refused.append(word)
            } else if let why = validate(tag) {
                problem = problem ?? why
                refused.append(word)
            } else {
                added.append(tag)
            }
        }
        if !added.isEmpty {
            tags += added
            AccessibilityNotification.Announcement(String(localized: "\(added.joined(separator: ", ")) added")).post()
        }
        return refused.joined(separator: " ")
    }
}

/// A tag that's typed again shakes a little.
private struct Nudge: ViewModifier {
    let times: Int

    func body(content: Content) -> some View {
        content.keyframeAnimator(initialValue: CGFloat(0), trigger: times) { view, x in
            view.offset(x: x)
        } keyframes: { _ in
            KeyframeTrack {
                CubicKeyframe(times > 0 ? -4 : 0, duration: 0.075)
                CubicKeyframe(times > 0 ? 4 : 0, duration: 0.075)
                CubicKeyframe(times > 0 ? -2 : 0, duration: 0.075)
                CubicKeyframe(0, duration: 0.075)
            }
        }
    }
}
