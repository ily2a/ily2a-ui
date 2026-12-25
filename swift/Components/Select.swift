import SwiftUI

/// One thing to pick in a Select. A plain string is its own value.
nonisolated struct SelectOption<Value: Hashable & Sendable>: Hashable, Sendable {
    let label: String
    let value: Value
    var disabled = false

    init(_ label: String, value: Value, disabled: Bool = false) {
        self.label = label
        self.value = value
        self.disabled = disabled
    }
}

nonisolated extension SelectOption: ExpressibleByStringLiteral, ExpressibleByUnicodeScalarLiteral, ExpressibleByExtendedGraphemeClusterLiteral where Value == String {
    init(stringLiteral value: String) {
        self.init(value, value: value)
    }
}

/// Options under a name of their own, or only apart from the others when there's none.
nonisolated struct SelectGroup<Value: Hashable & Sendable>: Hashable, Sendable {
    let label: String?
    let options: [SelectOption<Value>]

    init(_ label: String? = nil, options: [SelectOption<Value>]) {
        self.label = label
        self.options = options
    }
}

/// The Input's floating label and outline, on a field whose list unrolls from it:
/// `Select("Role", selection: $role, options: ["Designer", "Engineer"])`.
struct Select<Value: Hashable & Sendable>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var textSize
    @State private var isOpen = false
    /// The clear cover the list stands on. It goes once the list has rolled up.
    @State private var covered = false
    @State private var frame = CGRect.zero

    private let label: LocalizedStringKey
    private let groups: [SelectGroup<Value>]
    private let picked: Set<Value>
    private let pick: (Value) -> Void
    private let staysOpen: Bool
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - prompt: Shown while the list is open and nothing is picked.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set, and VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, selection: Binding<Value?>, groups: [SelectGroup<Value>],
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(
            label: label, groups: groups, picked: Set(selection.wrappedValue.map { [$0] } ?? []), staysOpen: false,
            prompt: prompt, description: description, error: error, pick: { selection.wrappedValue = $0 }
        )
    }

    /// Several can be picked, so the list stays open.
    init(
        _ label: LocalizedStringKey, selection: Binding<Set<Value>>, groups: [SelectGroup<Value>],
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(
            label: label, groups: groups, picked: selection.wrappedValue, staysOpen: true,
            prompt: prompt, description: description, error: error, pick: { selection.wrappedValue.formSymmetricDifference([$0]) }
        )
    }

    init(
        _ label: LocalizedStringKey, selection: Binding<Value?>, options: [SelectOption<Value>],
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(label, selection: selection, groups: [SelectGroup(options: options)], prompt: prompt, description: description, error: error)
    }

    init(
        _ label: LocalizedStringKey, selection: Binding<Set<Value>>, options: [SelectOption<Value>],
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(label, selection: selection, groups: [SelectGroup(options: options)], prompt: prompt, description: description, error: error)
    }

    private init(
        label: LocalizedStringKey, groups: [SelectGroup<Value>], picked: Set<Value>, staysOpen: Bool,
        prompt: LocalizedStringKey?, description: LocalizedStringKey?, error: String?, pick: @escaping (Value) -> Void
    ) {
        self.label = label
        self.groups = groups
        self.picked = picked
        self.staysOpen = staysOpen
        self.prompt = prompt
        self.description = description
        self.error = error
        self.pick = pick
    }

    /// In the order of the list, however they were picked.
    private var reading: String {
        groups.flatMap(\.options).filter { picked.contains($0.value) }.map(\.label).joined(separator: ", ")
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            field
                .accessibilityHidden(true)
                .onTapGesture { open() }
                .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame = $0 }
                .overlay {
                    // What VoiceOver gets: one button. In a real one, it would find the floated label as a text of its own.
                    Color.clear
                        .allowsHitTesting(false)
                        .accessibilityElement()
                        .accessibilityAddTraits(.isButton)
                        .accessibilityLabel(Text(label))
                        .accessibilityValue(Text(verbatim: reading))
                        .accessibilityHint(hint)
                        .accessibilityAction { open() }
                }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .fullScreenCover(isPresented: $covered) {
            SelectList(
                label: label, groups: groups, picked: picked, field: frame, isOpen: $isOpen,
                pick: { value in
                    pick(value)
                    if !staysOpen { isOpen = false }
                },
                left: { cover(false) }
            )
            .presentationBackground(.clear)
        }
    }

    private var field: some View {
        HStack(spacing: 12) {
            // The label is the resting placeholder. Yours shows once the label has moved out of its way.
            Group {
                if reading.isEmpty, isOpen, let prompt {
                    Text(prompt).foregroundStyle(theme.mutedForeground)
                } else {
                    Text(verbatim: reading.isEmpty ? " " : reading).foregroundStyle(theme.foreground)
                }
            }
            .ily2aFont(16)
            // With very large text, a pick that doesn't fit wraps instead of being cut.
            .lineLimit(textSize.isAccessibilitySize ? nil : 1)
            .frame(maxWidth: .infinity, alignment: .leading)
            Chevron()
                .stroke(theme.mutedForeground, style: StrokeStyle(lineWidth: 1.25, lineCap: .round, lineJoin: .round))
                .frame(width: 20, height: 20)
                .rotationEffect(.degrees(isOpen ? 180 : 0))
                .animation(reduceMotion ? nil : Ily2aMotion.ease, value: isOpen)
        }
        .modifier(FloatingField(label: label, floated: isOpen || !picked.isEmpty, active: isOpen, invalid: error != nil))
        .contentShape(Rectangle())
    }

    private var hint: Text {
        if let error { Text(error) } else if let description { Text(description) } else { Text(verbatim: "") }
    }

    private func open() {
        // A keyboard left up by another field would cover the list.
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        isOpen = true
        cover(true)
    }

    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }
}

private struct SelectList<Value: Hashable & Sendable>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.layoutDirection) private var direction
    @State private var shown = false
    @State private var height: CGFloat = 0

    let label: LocalizedStringKey
    let groups: [SelectGroup<Value>]
    let picked: Set<Value>
    /// Where the field is on the screen.
    let field: CGRect
    @Binding var isOpen: Bool
    let pick: (Value) -> Void
    let left: () -> Void

    /// From the field, and from the ends of the screen.
    private static var gap: CGFloat { 6 }
    private static var margin: CGFloat { 8 }

    var body: some View {
        GeometryReader { screen in
            let origin = screen.frame(in: .global).origin
            let top = field.minY - origin.y - Self.gap
            let bottom = field.maxY - origin.y + Self.gap
            let below = screen.size.height - bottom - Self.margin
            let above = top - Self.margin
            // Down, unless it's cut short there and has more room above.
            let down = below >= height || below >= above
            let tall = max(0, min(height, down ? below : above))
            Color.clear
                .contentShape(Rectangle())
                .ignoresSafeArea()
                .onTapGesture { isOpen = false }
                .accessibilityHidden(true)
            list(tall)
                .environment(\.layoutDirection, direction)
                .frame(width: field.width, height: tall)
                .background { panel.fill(theme.card).shadow(color: theme.shadow, radius: 16, y: 8) }
                .overlay { panel.strokeBorder(theme.fieldBorder) }
                // It unrolls from the field's edge. The mask reaches past the list, for its shadow.
                .mask {
                    Rectangle().padding(-40).scaleEffect(y: shown || reduceMotion ? 1 : 0, anchor: down ? .top : .bottom)
                }
                .opacity(shown ? 1 : 0)
                .offset(x: field.minX - origin.x, y: down ? bottom : top - tall)
        }
        // It places itself from the left, whatever side the language starts on. What's in it reads as the language does.
        .environment(\.layoutDirection, .leftToRight)
        .accessibilityAction(.escape) { isOpen = false }
        .onAppear { withAnimation(Ily2aMotion.ease) { shown = true } }
        .onChange(of: isOpen) { _, open in
            withAnimation(open ? Ily2aMotion.ease : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15)) {
                shown = open
            } completion: {
                if !isOpen { left() }
            }
        }
    }

    private var panel: RoundedRectangle { RoundedRectangle(cornerRadius: theme.radius) }

    private func list(_ tall: CGFloat) -> some View {
        ScrollViewReader { reader in
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(groups.indices, id: \.self) { index in
                        if index > 0 {
                            theme.border.frame(height: 1).padding(.horizontal, 10).padding(.vertical, 4)
                        }
                        if let name = groups[index].label {
                            Text(name)
                                .ily2aFont(12, weight: .medium)
                                .foregroundStyle(theme.mutedForeground)
                                .padding(EdgeInsets(top: 8, leading: 10, bottom: 4, trailing: 10))
                                .accessibilityAddTraits(.isHeader)
                        }
                        ForEach(groups[index].options, id: \.value) { row($0) }
                    }
                }
                .padding(4)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
            }
            .scrollBounceBehavior(.basedOnSize)
            .clipShape(panel)
            .onChange(of: tall) {
                // Too long to show whole, it opens on the pick.
                if height > tall, let first = groups.flatMap(\.options).first(where: { picked.contains($0.value) }) {
                    reader.scrollTo(first.value, anchor: .center)
                }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private func row(_ option: SelectOption<Value>) -> some View {
        let isOn = picked.contains(option.value)
        return Button { pick(option.value) } label: {
            HStack(spacing: 12) {
                Text(option.label).multilineTextAlignment(.leading).frame(maxWidth: .infinity, alignment: .leading)
                Tick()
                    .trim(from: 0, to: isOn || reduceMotion ? 1 : 0)
                    .stroke(theme.primary, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
                    .frame(width: 16, height: 16)
                    .opacity(isOn ? 1 : 0)
                    .animation(reduceMotion || !isOn ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32), value: isOn)
            }
            .ily2aFont(16)
            .foregroundStyle(theme.foreground)
        }
        .buttonStyle(RowPress())
        .disabled(option.disabled)
        .accessibilityAddTraits(isOn ? .isSelected : [])
    }
}

private struct RowPress: ButtonStyle {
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

/// Hugeicons' arrow-down-01, on its 24pt grid.
private nonisolated struct Chevron: Shape {
    func path(in rect: CGRect) -> Path {
        let unit = rect.width / 24
        var path = Path()
        path.move(to: CGPoint(x: 6 * unit, y: 9 * unit))
        path.addLine(to: CGPoint(x: 12 * unit, y: 15 * unit))
        path.addLine(to: CGPoint(x: 18 * unit, y: 9 * unit))
        return path
    }
}

/// Hugeicons' tick-02, a third bigger about its centre.
private nonisolated struct Tick: Shape {
    var layoutDirectionBehavior: LayoutDirectionBehavior { .fixed }

    func path(in rect: CGRect) -> Path {
        let unit = rect.width / 24
        var path = Path()
        path.move(to: CGPoint(x: 2.667 * unit, y: 14.667 * unit))
        path.addLine(to: CGPoint(x: 7.333 * unit, y: 19.333 * unit))
        path.addLine(to: CGPoint(x: 21.333 * unit, y: 4.667 * unit))
        return path
    }
}
