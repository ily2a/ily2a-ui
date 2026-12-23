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
/// With `axis: .vertical` they stand beside what they switch, where there's room for both.
///
/// For a choice that doesn't change what's shown, like text alignment, use a ToggleGroup.
struct Tabs<Value: Hashable, Content: View, Panel: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var textSize
    @Namespace private var thumb

    private let label: LocalizedStringKey
    private let axis: Axis
    @Binding private var selection: Value
    private let content: Content
    private let panel: (Value) -> Panel

    /// - Parameters:
    ///   - label: Names the tabs for VoiceOver.
    ///   - axis: Side by side, or one under the other.
    init(
        _ label: LocalizedStringKey, selection: Binding<Value>, axis: Axis = .horizontal,
        @ViewBuilder content: () -> Content, @ViewBuilder panel: @escaping (Value) -> Panel
    ) {
        self.label = label
        self.axis = axis
        self._selection = selection
        self.content = content()
        self.panel = panel
    }

    /// With very large text there's no room beside them, so they go back on top.
    private var stands: Bool { axis == .vertical && !textSize.isAccessibilitySize }

    var body: some View {
        let layout = stands ? AnyLayout(HStackLayout(alignment: .top, spacing: 24)) : AnyLayout(VStackLayout(alignment: .leading, spacing: 12))
        layout {
            Group {
                if stands {
                    track.fixedSize(horizontal: true, vertical: false)
                } else {
                    // Too wide for its place, it scrolls, and keeps the pick in view.
                    ScrollViewReader { reader in
                        ScrollView(.horizontal) { track }
                            .scrollIndicators(.hidden)
                            .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
                            .onAppear { reader.scrollTo(AnyHashable(selection), anchor: .center) }
                            .onChange(of: selection) { _, pick in
                                withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { reader.scrollTo(AnyHashable(pick), anchor: .center) }
                            }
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
                .frame(maxWidth: stands ? .infinity : nil, alignment: .leading)
        }
    }

    private var track: some View {
        let layout = stands ? AnyLayout(VStackLayout(spacing: 0)) : AnyLayout(HStackLayout(spacing: 0))
        return layout {
            ForEach(subviews: content) { item in
                if let value = item.containerValues.tag(for: Value.self) {
                    let isOn = value == selection
                    Button {
                        withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { selection = value }
                    } label: {
                        item
                    }
                    .buttonStyle(TabFace(isOn: isOn, wide: stands, thumb: thumb))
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
    init(_ label: LocalizedStringKey, selection: Binding<Value>, axis: Axis = .horizontal, @ViewBuilder content: () -> Content) {
        self.init(label, selection: selection, axis: axis, content: content) { _ in EmptyView() }
    }
}

private struct TabFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme

    let isOn: Bool
    /// As wide as the widest of them.
    let wide: Bool
    let thumb: Namespace.ID

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .ily2aFont(14, weight: .medium)
            .lineLimit(1)
            .fixedSize()
            .padding(.horizontal, 12)
            .frame(minWidth: 64, maxWidth: wide ? .infinity : nil, minHeight: 38)
            // With no pointer to hover, the press is what lights it up.
            .foregroundStyle(isOn || configuration.isPressed ? theme.foreground : theme.mutedForeground)
            .background {
                if isOn {
                    RoundedRectangle(cornerRadius: theme.radius - 2)
                        .fill(theme.switchThumb)
                        .shadow(color: theme.shadow, radius: 1, y: 1)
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
