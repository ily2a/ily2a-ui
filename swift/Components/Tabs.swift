import SwiftUI

/// Tabs that switch what's under them, with a thumb that slides to the pick. Tag each one:
///
///     Tabs("Process", selection: $step) {
///         Text("Design").tag(Step.design)
///         Text("Build it").tag(Step.build)
///     } panel: { step in
///         StepView(step)
///     }
///
/// For a choice that doesn't change what's shown, like text alignment, use a ToggleGroup.
struct Tabs<Value: Hashable, Content: View, Panel: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Namespace private var thumb

    private let label: LocalizedStringKey
    @Binding private var selection: Value
    private let content: Content
    private let panel: (Value) -> Panel

    /// - Parameter label: Names the tabs for VoiceOver.
    init(_ label: LocalizedStringKey, selection: Binding<Value>, @ViewBuilder content: () -> Content, @ViewBuilder panel: @escaping (Value) -> Panel) {
        self.label = label
        self._selection = selection
        self.content = content()
        self.panel = panel
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            // Too wide for its place, it scrolls, and keeps the pick in view.
            ViewThatFits(in: .horizontal) {
                row
                ScrollViewReader { reader in
                    ScrollView(.horizontal) { row }
                        .scrollIndicators(.hidden)
                        .onAppear { reader.scrollTo(AnyHashable(selection), anchor: .center) }
                        .onChange(of: selection) { _, pick in
                            withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { reader.scrollTo(AnyHashable(pick), anchor: .center) }
                        }
                }
            }
            .opacity(isEnabled ? 1 : 0.5)
            .accessibilityElement(children: .contain)
            .accessibilityAddTraits(.isTabBar)
            .accessibilityLabel(Text(label))
            // A new panel for each tab: it fades in, and the old one leaves at once, so the two never stack.
            panel(selection)
                .modifier(FadeIn())
                .id(selection)
        }
    }

    private var row: some View {
        HStack(spacing: 0) {
            ForEach(subviews: content) { item in
                if let value = item.containerValues.tag(for: Value.self) {
                    let isOn = value == selection
                    Button {
                        withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { selection = value }
                    } label: {
                        item
                    }
                    .buttonStyle(TabFace(isOn: isOn, thumb: thumb))
                    .accessibilityAddTraits(isOn ? .isSelected : [])
                    .id(AnyHashable(value))
                }
            }
        }
        .padding(3)
        .background(theme.glassFill, in: RoundedRectangle(cornerRadius: theme.radius))
        .overlay {
            RoundedRectangle(cornerRadius: theme.radius)
                .strokeBorder(contrast == .increased ? theme.foreground.opacity(0.6) : theme.border)
        }
    }
}

extension Tabs where Panel == EmptyView {
    /// Only the tabs: what they switch is somewhere else.
    init(_ label: LocalizedStringKey, selection: Binding<Value>, @ViewBuilder content: () -> Content) {
        self.init(label, selection: selection, content: content) { _ in EmptyView() }
    }
}

private struct TabFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme

    let isOn: Bool
    let thumb: Namespace.ID

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .ily2aFont(14, weight: .medium)
            .lineLimit(1)
            .padding(.horizontal, 12)
            .frame(minWidth: 64, minHeight: 38)
            // With no pointer to hover, the press is what lights it up.
            .foregroundStyle(isOn || configuration.isPressed ? theme.foreground : theme.mutedForeground)
            .background {
                if isOn {
                    RoundedRectangle(cornerRadius: theme.radius - 2)
                        .fill(theme.switchThumb)
                        .shadow(color: .black.opacity(0.3), radius: 1, y: 1)
                        .matchedGeometryEffect(id: "thumb", in: thumb)
                }
            }
            // Up to the track's own edge.
            .contentShape(Rectangle().inset(by: -3))
    }
}

private struct FadeIn: ViewModifier {
    @State private var shown = false

    func body(content: Content) -> some View {
        content
            .opacity(shown ? 1 : 0)
            .onAppear { withAnimation(Ily2aMotion.ease) { shown = true } }
    }
}
