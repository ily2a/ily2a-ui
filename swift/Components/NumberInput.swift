import SwiftUI

/// A number you type or step, whose digits roll when a step changes it. The number pads have no return key, so
/// give people a way to put them away, like `.scrollDismissesKeyboard(.interactively)`.
struct NumberInput: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.locale) private var locale
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @FocusState private var focused: Bool
    @State private var draft = ""

    private let label: LocalizedStringKey
    @Binding private var value: Double?
    private let bounds: ClosedRange<Double>
    private let step: Double
    private let fraction: Int
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - bounds: The least and the most it takes. What's typed past them is brought back when the field is left.
    ///   - fraction: How many digits it keeps after the point.
    ///   - prompt: An example, shown on focus while it's empty.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set, and VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, value: Binding<Double?>, in bounds: ClosedRange<Double> = 0...1_000_000, step: Double = 1, fraction: Int = 0,
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._value = value
        self.bounds = bounds
        self.step = step
        self.fraction = fraction
        self.prompt = prompt
        self.description = description
        self.error = error
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 0) {
                field
                button(-1, .minus, "Decrease")
                button(1, .plus, "Increase")
            }
            // The buttons reach the edges of the box.
            .padding(.trailing, -10)
            .modifier(FloatingField(label: label, floated: focused || value != nil, active: focused, invalid: error != nil))
            .contentShape(Rectangle())
            .onTapGesture { focused = true }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
    }

    private var field: some View {
        TextField(text: $draft, prompt: focused ? prompt.map { Text($0).foregroundStyle(theme.mutedForeground) } : Text(verbatim: "")) { Text(label) }
            .textFieldStyle(.plain)
            .keyboardType(bounds.lowerBound < 0 ? .numbersAndPunctuation : fraction > 0 ? .decimalPad : .numberPad)
            .focused($focused)
            .foregroundStyle(focused ? theme.foreground : .clear)
            .tint(theme.primary)
            .overlay(alignment: .leading) {
                // While nobody types in it, the number is drawn over the field, so its digits can roll.
                Text(verbatim: value.map(written) ?? "")
                    .foregroundStyle(theme.foreground)
                    .contentTransition(reduceMotion ? .identity : .numericText(value: value ?? 0))
                    .opacity(focused ? 0 : 1)
                    .allowsHitTesting(false)
                    .accessibilityHidden(true)
            }
            .ily2aFont(16)
            .monospacedDigit()
            .accessibilityLabel(Text(label))
            .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
            .accessibilityAdjustableAction { direction in
                switch direction {
                case .increment: move(1)
                case .decrement: move(-1)
                @unknown default: break
                }
            }
            .onAppear { draft = value.map(written) ?? "" }
            .onChange(of: value) { _, next in
                // What you type stays as you typed it.
                if !focused { draft = next.map(written) ?? "" }
            }
            .onChange(of: draft) { _, text in
                guard focused else { return }
                if text.isEmpty { value = nil } else if let number = read(text) { value = kept(number) }
            }
            .onChange(of: focused) { _, focused in
                if !focused { draft = value.map(written) ?? "" }
            }
    }

    private func button(_ way: Double, _ glyph: Glyph, _ name: LocalizedStringKey) -> some View {
        Button { move(way) } label: { glyph.icon(18) }
            .buttonStyle(NumberStep())
            // Held down, it goes on.
            .buttonRepeatBehavior(.enabled)
            .disabled(way < 0 ? (value ?? bounds.upperBound) <= bounds.lowerBound : (value ?? bounds.lowerBound) >= bounds.upperBound)
            .accessibilityLabel(Text("\(Text(name)), \(Text(label))"))
    }

    private func move(_ way: Double) {
        guard isEnabled else { return }
        // From nothing, it starts at zero, or at the nearest end.
        let next = kept(value.map { $0 + way * step } ?? 0)
        withAnimation(reduceMotion ? nil : .spring(duration: 0.3, bounce: 0.1)) { value = next }
        if focused { draft = written(next) }
    }

    private func kept(_ number: Double) -> Double {
        let scale = pow(10, Double(fraction))
        return min(bounds.upperBound, max(bounds.lowerBound, (number * scale).rounded() / scale))
    }

    private func written(_ number: Double) -> String { number.formatted(.number.precision(.fractionLength(0...fraction)).locale(locale)) }

    private func read(_ text: String) -> Double? { try? Double(text, format: .number.locale(locale)) }
}

private struct NumberStep: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.95 : 1)
            .foregroundStyle(configuration.isPressed ? theme.foreground : theme.mutedForeground)
            .frame(width: 44, height: 44)
            // As tall as the box, which stays the height of its text.
            .padding(.vertical, -12)
            .contentShape(Rectangle().inset(by: -12))
            .opacity(isEnabled ? 1 : 0.5)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}
