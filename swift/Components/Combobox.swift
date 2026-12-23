import SwiftUI

/// The Select's field, with typing to narrow it. The matches unroll under it, in the page, so the keyboard never
/// covers them: put it in a ScrollView.
struct Combobox: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var focused: Bool
    @State private var query = ""

    private let label: LocalizedStringKey
    @Binding private var selection: String?
    private let options: [String]
    private let prompt: LocalizedStringKey?
    private let empty: LocalizedStringKey
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - prompt: Shown once the label has moved out of its way.
    ///   - empty: Shown when nothing matches.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set, and VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, selection: Binding<String?>, options: [String], prompt: LocalizedStringKey? = nil,
        empty: LocalizedStringKey = "Nothing matches.", description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._selection = selection
        self.options = options
        self.prompt = prompt
        self.empty = empty
        self.description = description
        self.error = error
    }

    /// Everything, until something else than the pick is typed.
    private var matches: [String] {
        let typed = query.trimmingCharacters(in: .whitespaces)
        return typed.isEmpty || query == selection ? options : options.filter { $0.localizedStandardContains(typed) }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            VStack(spacing: 0) {
                field
                SuggestionList(
                    label: label, options: matches, query: query == selection ? "" : query, picked: selection.map { [$0] } ?? [], isOpen: focused, empty: empty
                ) { pick in
                    selection = pick
                    query = pick
                    focused = false
                }
            }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .onAppear { query = selection ?? "" }
        .onChange(of: selection) { _, pick in
            if !focused { query = pick ?? "" }
        }
        .onChange(of: focused) { _, focused in
            guard !focused else { return }
            // Left empty, there's no pick. Left half-typed, the last one comes back.
            if query.trimmingCharacters(in: .whitespaces).isEmpty { selection = nil }
            query = selection ?? ""
        }
    }

    private var field: some View {
        HStack(spacing: 0) {
            TextField(text: $query, prompt: focused ? prompt.map { Text($0).foregroundStyle(theme.mutedForeground) } : Text(verbatim: "")) { Text(label) }
                .textFieldStyle(.plain)
                .focused($focused)
                .autocorrectionDisabled()
                .submitLabel(.done)
                .onSubmit {
                    // The keyboard's return key takes the first match.
                    if let first = matches.first, !query.trimmingCharacters(in: .whitespaces).isEmpty { selection = first }
                }
                .ily2aFont(16)
                .foregroundStyle(theme.foreground)
                .tint(theme.primary)
                .accessibilityLabel(Text(label))
                .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
            // One at a time: the arrow, or the cross once there's something to clear.
            Button {
                if query.isEmpty { focused.toggle() } else {
                    query = ""
                    selection = nil
                    focused = true
                }
            } label: {
                Group {
                    if query.isEmpty { Glyph.down.icon(20).rotationEffect(.degrees(focused ? 180 : 0)) } else { Glyph.close.icon(18) }
                }
                .foregroundStyle(theme.mutedForeground)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .padding(-12)
            .accessibilityLabel(query.isEmpty ? Text("Show the options") : Text("Clear"))
        }
        .modifier(FloatingField(label: label, floated: focused || !query.isEmpty, active: focused, invalid: error != nil))
        .contentShape(Rectangle())
        .onTapGesture { focused = true }
    }
}

/// What can be picked while typing, unrolled under a field. The Tag input opens it too.
struct SuggestionList: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var height: CGFloat = 0

    let label: LocalizedStringKey
    let options: [String]
    let query: String
    var picked: Set<String> = []
    let isOpen: Bool
    let empty: LocalizedStringKey
    /// A second line for some of them.
    var details: [String: String] = [:]
    let pick: (String) -> Void

    private static var tallest: CGFloat { 240 }

    var body: some View {
        let panel = RoundedRectangle(cornerRadius: theme.radius)
        VStack(spacing: 0) {
            if isOpen {
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 0) {
                        if options.isEmpty {
                            Text(empty).ily2aFont(14).foregroundStyle(theme.mutedForeground).padding(.horizontal, 10).padding(.vertical, 12)
                        }
                        ForEach(options, id: \.self) { row($0) }
                    }
                    .padding(4)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
                }
                .scrollBounceBehavior(.basedOnSize)
                // A tap on a match picks it: it doesn't put the keyboard away first.
                .scrollDismissesKeyboard(.never)
                .frame(height: min(max(height, 52), Self.tallest))
                .background(theme.card, in: panel)
                .clipShape(panel)
                .overlay { panel.strokeBorder(theme.fieldBorder) }
                .transition(reduceMotion ? .opacity : .asymmetric(insertion: .modifier(active: Unroll(part: 0), identity: Unroll(part: 1)), removal: .opacity))
                .accessibilityElement(children: .contain)
                .accessibilityLabel(Text(label))
                // Its own gap, so a closed list takes no space.
                .padding(.top, 6)
            }
        }
        .animation(isOpen ? Ily2aMotion.ease : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15), value: isOpen)
    }

    private func row(_ option: String) -> some View {
        let isOn = picked.contains(option)
        return Button { pick(option) } label: {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(marked(option))
                    if let detail = details[option] { Text(verbatim: detail).ily2aFont(14).foregroundStyle(theme.mutedForeground) }
                }
                .multilineTextAlignment(.leading)
                .frame(maxWidth: .infinity, alignment: .leading)
                if isOn { Glyph.tick.icon(16, weight: 2.25).foregroundStyle(theme.primary) }
            }
            .ily2aFont(16)
            .foregroundStyle(theme.foreground)
        }
        .buttonStyle(SuggestionPress())
        .accessibilityLabel(Text(verbatim: option))
        .accessibilityValue(Text(verbatim: details[option] ?? ""))
        .accessibilityAddTraits(isOn ? .isSelected : [])
    }

    /// The part that matches stands out.
    private func marked(_ option: String) -> AttributedString {
        var text = AttributedString(option)
        let typed = query.trimmingCharacters(in: .whitespaces)
        if !typed.isEmpty, let range = text.range(of: typed, options: [.caseInsensitive, .diacriticInsensitive]) {
            text[range].foregroundColor = theme.primary
            text[range].inlinePresentationIntent = .stronglyEmphasized
        }
        return text
    }
}

private struct SuggestionPress: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .padding(.horizontal, 10)
            .padding(.vertical, 8)
            .frame(minHeight: 44)
            .background(configuration.isPressed ? theme.itemHighlight : .clear, in: RoundedRectangle(cornerRadius: theme.radius - 2))
            .contentShape(Rectangle())
    }
}

/// Opens from the field's edge.
private nonisolated struct Unroll: ViewModifier, Animatable {
    var part: CGFloat
    var animatableData: CGFloat {
        get { part }
        set { part = newValue }
    }

    func body(content: Content) -> some View {
        content.opacity(part).mask(alignment: .top) { Rectangle().scaleEffect(y: part, anchor: .top) }
    }
}
