import SwiftUI

/// ily2a's switch, for SwiftUI's own Toggle: `Toggle("Weekly digest", isOn: $digest).toggleStyle(.ily2aSwitch)`.
/// The label starts the row and the switch ends it. A second Text in the label is the line under it.
struct Ily2aSwitchStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            configuration.label
        }
        .buttonStyle(SwitchFace(isOn: configuration.isOn))
        // One element, over the whole row, with its lines read in order.
        .accessibilityElement(children: .combine)
        .accessibilityRemoveTraits(.isButton)
        .accessibilityAddTraits(.isToggle)
        .accessibilityValue(configuration.isOn ? Text("On") : Text("Off"))
    }
}

extension ToggleStyle where Self == Ily2aSwitchStyle {
    static var ily2aSwitch: Self { Self() }
}

private struct SwitchFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.ily2aError) private var error
    @Environment(\.labelsVisibility) private var labels
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// As tall as the label's first line, so what's beside it sits in its middle.
    @ScaledMetric(relativeTo: .callout) private var line = 21

    let isOn: Bool

    func makeBody(configuration: Configuration) -> some View {
        HStack(alignment: .top, spacing: 24) {
            if labels != .hidden {
                VStack(alignment: .leading, spacing: 4) {
                    Group(subviews: configuration.label) { lines in
                        if let first = lines.first {
                            first.ily2aFont(16).foregroundStyle(theme.foreground)
                        }
                        ForEach(lines.dropFirst()) { line in
                            line.ily2aFont(12).foregroundStyle(theme.mutedForeground)
                        }
                    }
                    if let error {
                        Text(error).ily2aFont(12).foregroundStyle(theme.destructive)
                    }
                }
                .multilineTextAlignment(.leading)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            Color.clear
                .frame(width: 44, height: line)
                .overlay { track(held: configuration.isPressed) }
        }
        .padding(.vertical, 10)
        .frame(minHeight: 44)
        .contentShape(Rectangle())
        .opacity(isEnabled ? 1 : 0.5)
    }

    private func track(held: Bool) -> some View {
        let edge = error != nil ? theme.destructive : isOn ? theme.primary : theme.fieldBorder
        return Capsule()
            .fill(isOn ? theme.primary : theme.field)
            .overlay { Capsule().strokeBorder(edge) }
            .overlay(alignment: isOn ? .trailing : .leading) {
                Capsule()
                    .fill(isOn ? theme.primaryForeground : theme.mutedForeground)
                    // It stretches towards where it's going while it's held.
                    .frame(width: held && !reduceMotion ? 20 : 16, height: 16)
                    .overlay { tick }
                    .padding(.horizontal, 4)
            }
            .frame(width: 44, height: 24)
            .animation(reduceMotion ? nil : Ily2aMotion.ease, value: isOn)
            .animation(reduceMotion ? nil : Ily2aMotion.ease, value: held)
    }

    /// On reads without its colour. It draws once the thumb is on its way, and is gone before it leaves.
    private var tick: some View {
        Tick()
            .trim(from: 0, to: isOn ? 1 : 0)
            .stroke(theme.primary, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
            .frame(width: 10, height: 10)
            .opacity(isOn ? 1 : 0)
            .animation(reduceMotion ? nil : isOn ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.32).delay(0.1) : .easeIn(duration: 0.12), value: isOn)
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
