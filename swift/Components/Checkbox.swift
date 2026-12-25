import SwiftUI

/// ily2a's checkbox, for SwiftUI's own Toggle: `Toggle("Send me a copy", isOn: $copy).toggleStyle(.ily2aCheckbox)`.
/// A second Text in the label is the line under it. `Toggle(sources:isOn:)` shows a dash while only some are on.
struct Ily2aCheckboxStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            configuration.label
        }
        .buttonStyle(CheckboxFace(mark: configuration.isMixed ? .dash : configuration.isOn ? .tick : nil))
        // One element, over the whole row, with its lines read in order.
        .accessibilityElement(children: .combine)
        .accessibilityRemoveTraits(.isButton)
        .accessibilityAddTraits(.isToggle)
        .accessibilityValue(configuration.isMixed ? Text("Mixed") : configuration.isOn ? Text("Checked") : Text("Not checked"))
    }
}

extension ToggleStyle where Self == Ily2aCheckboxStyle {
    static var ily2aCheckbox: Self { Self() }
}

/// Checkboxes under one name.
struct CheckboxGroup<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled

    private let label: LocalizedStringKey
    private let content: Content

    init(_ label: LocalizedStringKey, @ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(label)
                .ily2aFont(14, weight: .medium)
                .foregroundStyle(theme.foreground)
                .opacity(isEnabled ? 1 : 0.5)
                .accessibilityHidden(true)
            content.toggleStyle(.ily2aCheckbox)
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }
}

private nonisolated enum Mark {
    case tick, dash
}

private struct CheckboxFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.ily2aError) private var error
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// It grows with the text beside it, up to half as big again.
    @ScaledMetric(relativeTo: .callout) private var scaled = 20
    /// As tall as the label's first line, so what's beside it sits in its middle.
    @ScaledMetric(relativeTo: .callout) private var line = 21

    let mark: Mark?

    func makeBody(configuration: Configuration) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Color.clear
                .frame(width: min(scaled, 30), height: line)
                .overlay { box(pressed: configuration.isPressed) }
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
        }
        .padding(.vertical, 10)
        .frame(minWidth: 44, minHeight: 44, alignment: .leading)
        .contentShape(Rectangle())
        .opacity(isEnabled ? 1 : 0.5)
    }

    private func box(pressed: Bool) -> some View {
        let side = min(scaled, 30)
        let shape = RoundedRectangle(cornerRadius: theme.radius - 2)
        let edge = error != nil ? theme.destructive : mark != nil ? theme.primary : theme.fieldBorder
        return shape
            .fill(mark != nil ? theme.primary : theme.field)
            .overlay { shape.strokeBorder(edge) }
            .overlay { DrawnMark(mark: mark, size: side * 0.7).foregroundStyle(theme.primaryForeground) }
            .frame(width: side, height: side)
            .animation(reduceMotion ? nil : Ily2aMotion.ease, value: mark)
            .scaleEffect(pressed && !reduceMotion ? 0.95 : 1)
            .animation(Ily2aMotion.press, value: pressed)
    }
}

/// One stroke for both marks: it draws itself on, erases itself off, and bends from dash to tick.
private struct DrawnMark: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var drawn: CGFloat
    @State private var bend: CGFloat

    let mark: Mark?
    let size: CGFloat

    init(mark: Mark?, size: CGFloat) {
        self.mark = mark
        self.size = size
        _drawn = State(initialValue: mark == nil ? 0 : 1)
        _bend = State(initialValue: mark == .dash ? 1 : 0)
    }

    var body: some View {
        MarkShape(drawn: drawn, bend: bend)
            .stroke(style: StrokeStyle(lineWidth: size * 3 / 24, lineCap: .round, lineJoin: .round))
            .frame(width: size, height: size)
            .onChange(of: mark) { old, new in
                // While it erases, it keeps the shape it had.
                guard let new else { return withAnimation(ease(0.12)) { drawn = 0 } }
                withAnimation(old == nil ? nil : ease(0.24)) { bend = new == .dash ? 1 : 0 }
                withAnimation(ease(0.32)) { drawn = 1 }
            }
    }

    private func ease(_ duration: Double) -> Animation? {
        reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: duration)
    }
}

/// Hugeicons' tick-02, a third bigger about its centre, and a dash with the tick's three points.
private nonisolated struct MarkShape: Shape {
    var drawn: CGFloat
    /// 0 is the tick, 1 the dash.
    var bend: CGFloat

    /// A tick is the same where the reading goes from the right.
    var layoutDirectionBehavior: LayoutDirectionBehavior { .fixed }

    var animatableData: AnimatablePair<CGFloat, CGFloat> {
        get { AnimatablePair(drawn, bend) }
        set { (drawn, bend) = (newValue.first, newValue.second) }
    }

    func path(in rect: CGRect) -> Path {
        guard drawn > 0 else { return Path() }
        func point(_ tick: CGPoint, _ dash: CGPoint) -> CGPoint {
            CGPoint(
                x: rect.minX + (tick.x + (dash.x - tick.x) * bend) * rect.width / 24,
                y: rect.minY + (tick.y + (dash.y - tick.y) * bend) * rect.height / 24
            )
        }
        var path = Path()
        path.move(to: point(CGPoint(x: 2.667, y: 14.667), CGPoint(x: 4, y: 12)))
        path.addLine(to: point(CGPoint(x: 7.333, y: 19.333), CGPoint(x: 9, y: 12)))
        path.addLine(to: point(CGPoint(x: 21.333, y: 4.667), CGPoint(x: 20, y: 12)))
        return path.trimmedPath(from: 0, to: drawn)
    }
}
