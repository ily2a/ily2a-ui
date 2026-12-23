import SwiftUI

/// One thing to pick in a Combobox. A plain string is its own value.
nonisolated struct ComboboxOption: Hashable, Sendable, ExpressibleByStringLiteral {
    let label: String
    let value: String
    /// Other words that find it, like "Holland" for the Netherlands.
    var keywords: [String] = []
    var disabled = false

    init(_ label: String, value: String? = nil, keywords: [String] = [], disabled: Bool = false) {
        self.label = label
        self.value = value ?? label
        self.keywords = keywords
        self.disabled = disabled
    }

    init(stringLiteral value: String) { self.init(value) }
}

/// Options under a name of their own, or only apart from the others when there's none.
nonisolated struct ComboboxGroup: Hashable, Sendable {
    let label: String?
    let options: [ComboboxOption]

    init(_ label: String? = nil, options: [ComboboxOption]) {
        self.label = label
        self.options = options
    }
}

/// The Select's field, with typing to narrow it. The matches unroll under it, in the page, so the keyboard never
/// covers them: put it in a ScrollView.
struct Combobox: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var focused: Bool
    @State private var query = ""

    private let label: LocalizedStringKey
    @Binding private var selection: String?
    private let groups: [ComboboxGroup]
    private let prompt: LocalizedStringKey?
    private let empty: LocalizedStringKey
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - selection: The value of the pick. A plain string is its own.
    ///   - prompt: Shown once the label has moved out of its way.
    ///   - empty: Shown when nothing matches.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set, and VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, selection: Binding<String?>, groups: [ComboboxGroup], prompt: LocalizedStringKey? = nil,
        empty: LocalizedStringKey = "Nothing matches.", description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._selection = selection
        self.groups = groups
        self.prompt = prompt
        self.empty = empty
        self.description = description
        self.error = error
    }

    init(
        _ label: LocalizedStringKey, selection: Binding<String?>, options: [ComboboxOption], prompt: LocalizedStringKey? = nil,
        empty: LocalizedStringKey = "Nothing matches.", description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(label, selection: selection, groups: [ComboboxGroup(options: options)], prompt: prompt, empty: empty, description: description, error: error)
    }

    init(
        _ label: LocalizedStringKey, selection: Binding<String?>, options: [String], prompt: LocalizedStringKey? = nil,
        empty: LocalizedStringKey = "Nothing matches.", description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(label, selection: selection, options: options.map { ComboboxOption($0) }, prompt: prompt, empty: empty, description: description, error: error)
    }

    /// What the field reads once something is picked.
    private var reading: String {
        guard let selection else { return "" }
        return groups.lazy.flatMap(\.options).first { $0.value == selection }?.label ?? selection
    }

    /// Everything, until something else than the pick is typed.
    private var matches: [SuggestionList.Option] {
        let typed = query.trimmingCharacters(in: .whitespaces)
        let all = typed.isEmpty || query == reading
        return groups.enumerated().flatMap { section, group in
            group.options
                .filter { option in all || ([option.label] + option.keywords).contains { $0.localizedStandardContains(typed) } }
                .map { SuggestionList.Option(id: $0.value, label: $0.label, group: group.label, section: section, disabled: $0.disabled) }
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            VStack(spacing: 0) {
                field
                SuggestionList(
                    label: label, options: matches, query: query == reading ? "" : query, picked: selection.map { [$0] } ?? [], isOpen: focused, empty: empty,
                    pick: { pick in
                        selection = pick
                        query = reading(of: pick)
                        focused = false
                    }
                )
            }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .onAppear { query = reading }
        .onChange(of: reading) { _, reading in
            if !focused { query = reading }
        }
        .onChange(of: focused) { _, focused in
            guard !focused else { return }
            // Left empty, there's no pick. Left half-typed, the last one comes back.
            if query.trimmingCharacters(in: .whitespaces).isEmpty { selection = nil }
            query = reading
        }
    }

    private func reading(of value: String) -> String {
        groups.lazy.flatMap(\.options).first { $0.value == value }?.label ?? value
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
                    if let first = matches.first(where: { !$0.disabled }), !query.trimmingCharacters(in: .whitespaces).isEmpty { selection = first.id }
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

/// What can be picked while typing, unrolled under a field. The Tag input and the Mention input open it too.
struct SuggestionList: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var height: CGFloat = 0

    nonisolated struct Option: Identifiable, Hashable, Sendable {
        let id: String
        let label: String
        /// A second line.
        var detail: String?
        /// The name of its group. A new section starts with a line, and with its name if it has one.
        var group: String?
        var section = 0
        var disabled = false
    }

    let label: LocalizedStringKey
    let options: [Option]
    let query: String
    /// Their ids.
    var picked: Set<String> = []
    let isOpen: Bool
    let empty: LocalizedStringKey
    /// More are on their way. The ones on show dim, and with none a spinner takes their place.
    var busy = false
    /// What goes before a label, from the option's id.
    var icon: ((String) -> AnyView)?
    let pick: (String) -> Void

    private static var tallest: CGFloat { 240 }

    var body: some View {
        let panel = RoundedRectangle(cornerRadius: theme.radius)
        VStack(spacing: 0) {
            if isOpen {
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 0) {
                        if options.isEmpty, busy {
                            Spinner(size: 20).foregroundStyle(theme.primary).frame(maxWidth: .infinity, minHeight: 44)
                        } else if options.isEmpty {
                            Text(empty).ily2aFont(14).foregroundStyle(theme.mutedForeground).padding(.horizontal, 10).padding(.vertical, 12)
                        }
                        ForEach(Array(options.enumerated()), id: \.element.id) { index, option in
                            heading(option, after: index > 0 ? options[index - 1] : nil)
                            row(option)
                        }
                    }
                    .opacity(busy && !options.isEmpty ? 0.6 : 1)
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

    @ViewBuilder private func heading(_ option: Option, after last: Option?) -> some View {
        if last == nil || last?.section != option.section {
            if last != nil { theme.border.frame(height: 1).padding(.horizontal, 10).padding(.vertical, 4) }
            if let group = option.group {
                Text(verbatim: group)
                    .ily2aFont(12, weight: .medium)
                    .foregroundStyle(theme.mutedForeground)
                    .padding(EdgeInsets(top: 8, leading: 10, bottom: 4, trailing: 10))
                    .accessibilityAddTraits(.isHeader)
            }
        }
    }

    private func row(_ option: Option) -> some View {
        let isOn = picked.contains(option.id)
        return Button { pick(option.id) } label: {
            HStack(spacing: 12) {
                if let icon { icon(option.id).accessibilityHidden(true) }
                VStack(alignment: .leading, spacing: 0) {
                    Text(marked(option.label))
                    if let detail = option.detail { Text(verbatim: detail).ily2aFont(14).foregroundStyle(theme.mutedForeground) }
                }
                .multilineTextAlignment(.leading)
                .frame(maxWidth: .infinity, alignment: .leading)
                if isOn { Glyph.tick.icon(16, weight: 2.25).foregroundStyle(theme.primary) }
            }
            .ily2aFont(16)
            .foregroundStyle(theme.foreground)
        }
        .buttonStyle(SuggestionPress())
        .disabled(option.disabled)
        .accessibilityLabel(Text(verbatim: option.label))
        .accessibilityValue(Text(verbatim: option.detail ?? ""))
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
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .padding(.horizontal, 10)
            .padding(.vertical, 8)
            .frame(minHeight: 44)
            .background(configuration.isPressed ? theme.itemHighlight : .clear, in: RoundedRectangle(cornerRadius: theme.radius - 2))
            .contentShape(Rectangle())
            .opacity(isEnabled ? 1 : 0.5)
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
