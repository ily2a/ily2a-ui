import SwiftUI

/// Rows that open and close to the height of what's in them. One is open at a time, unless you allow `multiple`:
///
///     Accordion(open: "yours") {
///         AccordionItem("Is the code mine?", id: "yours") { Text("Yes. It's copied into your app.") }
///         AccordionItem("What about updates?") { Text("Add it again.") }
///     }
struct Accordion<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var open: Set<AnyHashable>

    private let multiple: Bool
    private let content: Content

    /// - Parameter open: The `id` of the row that starts open.
    init(open: AnyHashable? = nil, multiple: Bool = false, @ViewBuilder content: () -> Content) {
        _open = State(initialValue: Set(open.map { [$0] } ?? []))
        self.multiple = multiple
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Group(subviews: content) { rows in
                ForEach(rows) { row in
                    row
                    if row.id != rows.last?.id { theme.border.frame(height: 1) }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .environment(\.accordion, AccordionState(open: open, toggle: toggle))
    }

    private func toggle(_ id: AnyHashable) {
        withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) {
            if open.contains(id) {
                open.remove(id)
            } else {
                open = multiple ? open.union([id]) : [id]
            }
        }
    }
}

/// A row: its title opens and closes what's in it.
struct AccordionItem<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accordion) private var accordion
    @State private var ownID = UUID()

    private let title: LocalizedStringKey
    private let id: AnyHashable?
    private let content: Content

    /// - Parameter id: Names the row, for the Accordion's `open`.
    init(_ title: LocalizedStringKey, id: AnyHashable? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.id = id
        self.content = content()
    }

    var body: some View {
        let key = id ?? AnyHashable(ownID)
        let isOpen = accordion.open.contains(key)
        VStack(alignment: .leading, spacing: 0) {
            Button { accordion.toggle(key) } label: {
                HStack(spacing: 16) {
                    Text(title)
                        .ily2aFont(16, weight: .medium)
                        .foregroundStyle(theme.foreground)
                        .multilineTextAlignment(.leading)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    Chevron()
                        .stroke(isOpen ? theme.primary : theme.mutedForeground, style: StrokeStyle(lineWidth: 1.25, lineCap: .round, lineJoin: .round))
                        .frame(width: 20, height: 20)
                        .rotationEffect(.degrees(isOpen ? 180 : 0))
                }
                .padding(.vertical, 16)
                .contentShape(Rectangle())
            }
            .buttonStyle(RowPress())
            .opacity(isEnabled ? 1 : 0.5)
            .accessibilityAddTraits(.isHeader)
            .accessibilityValue(isOpen ? Text("Expanded") : Text("Collapsed"))
            if isOpen {
                content
                    .ily2aFont(16)
                    .foregroundStyle(theme.mutedForeground)
                    .padding(.bottom, 20)
                    .transition(.opacity)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        // What's coming in stays behind the row's edge until there's room for it.
        .clipped()
    }
}

private nonisolated struct AccordionState {
    var open: Set<AnyHashable> = []
    var toggle: (AnyHashable) -> Void = { _ in }
}

extension EnvironmentValues {
    @Entry fileprivate var accordion = AccordionState()
}

/// The chevron answers a press, once it's let go. Until then the row dims a little.
private struct RowPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.7 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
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
