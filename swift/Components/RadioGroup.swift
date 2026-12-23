import SwiftUI

/// One choice out of a few:
///
///     RadioGroup("Reply by", selection: $reply) {
///         Radio("Email", value: Reply.email, description: "Within a day.")
///         Radio("Phone", value: Reply.phone)
///     }
struct RadioGroup<Value: Hashable, Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled

    private let label: LocalizedStringKey
    @Binding private var selection: Value?
    private let description: LocalizedStringKey?
    private let error: String?
    private let content: Content

    /// - Parameters:
    ///   - description: A line under the group.
    ///   - error: What's wrong. The group shows as invalid while it's set, and VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, selection: Binding<Value?>, description: LocalizedStringKey? = nil, error: String? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.label = label
        self._selection = selection
        self.description = description
        self.error = error
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(label)
                .ily2aFont(14, weight: .medium)
                .foregroundStyle(theme.foreground)
                .opacity(isEnabled ? 1 : 0.5)
                .accessibilityHidden(true)
            content
            Group {
                if let description { Text(description).foregroundStyle(theme.mutedForeground) }
                if let error { Text(error).foregroundStyle(theme.destructive) }
            }
            .ily2aFont(12)
            .padding(.top, 4)
            .opacity(isEnabled ? 1 : 0.5)
        }
        .environment(\.radioPick, RadioPick(picked: selection.map { AnyHashable($0) }, invalid: error != nil) { value in
            if let value = value.base as? Value { selection = value }
        })
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
        .announces(error)
    }
}

/// One choice in a RadioGroup, whose `value` is of the same type as the group's selection.
struct Radio: View {
    @Environment(\.radioPick) private var group

    private let label: LocalizedStringKey
    private let value: AnyHashable
    private let description: LocalizedStringKey?

    init(_ label: LocalizedStringKey, value: some Hashable, description: LocalizedStringKey? = nil) {
        self.label = label
        self.value = AnyHashable(value)
        self.description = description
    }

    var body: some View {
        let isOn = group.picked == value
        Button { group.pick(value) } label: {
            VStack(alignment: .leading, spacing: 4) {
                Text(label).ily2aFont(16)
                if let description { RadioDescription(text: description) }
            }
            .multilineTextAlignment(.leading)
        }
        .buttonStyle(RadioFace(isOn: isOn, invalid: group.invalid))
        .accessibilityLabel(Text(label))
        .accessibilityHint(description.map { Text($0) } ?? Text(verbatim: ""))
        .accessibilityAddTraits(isOn ? .isSelected : [])
    }
}

/// What a group tells its radios.
private nonisolated struct RadioPick {
    var picked: AnyHashable?
    var invalid = false
    var pick: (AnyHashable) -> Void = { _ in }
}

extension EnvironmentValues {
    @Entry fileprivate var radioPick = RadioPick()
}

private struct RadioDescription: View {
    @Environment(\.ily2aTheme) private var theme
    let text: LocalizedStringKey

    var body: some View { Text(text).ily2aFont(12).foregroundStyle(theme.mutedForeground) }
}

private struct RadioFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// It grows with the text beside it, up to half as big again.
    @ScaledMetric(relativeTo: .callout) private var scaled = 20
    /// As tall as the label's first line, so what's beside it sits in its middle.
    @ScaledMetric(relativeTo: .callout) private var line = 21

    let isOn: Bool
    let invalid: Bool

    func makeBody(configuration: Configuration) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Color.clear
                .frame(width: min(scaled, 30), height: line)
                .overlay { circle(pressed: configuration.isPressed) }
            configuration.label.foregroundStyle(theme.foreground)
        }
        .padding(.vertical, 10)
        .frame(minWidth: 44, minHeight: 44, alignment: .leading)
        .contentShape(Rectangle())
        .opacity(isEnabled ? 1 : 0.5)
    }

    private func circle(pressed: Bool) -> some View {
        let side = min(scaled, 30)
        return Circle()
            .fill(isOn ? theme.primary : theme.field)
            .overlay { Circle().strokeBorder(isOn ? theme.primary : invalid ? theme.destructive : theme.fieldBorder) }
            .animation(reduceMotion ? nil : Ily2aMotion.ease, value: isOn)
            .overlay {
                // It pops in, and just leaves.
                Circle()
                    .fill(theme.primaryForeground)
                    .frame(width: side * 0.4, height: side * 0.4)
                    .scaleEffect(isOn ? 1 : 0.001)
                    .animation(
                        reduceMotion ? nil : isOn ? .interpolatingSpring(stiffness: 500, damping: 25) : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15),
                        value: isOn
                    )
            }
            .frame(width: side, height: side)
            .scaleEffect(pressed && !reduceMotion ? 0.95 : 1)
            .animation(Ily2aMotion.press, value: pressed)
    }
}
