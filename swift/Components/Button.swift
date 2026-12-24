import SwiftUI

/// ily2a's look for SwiftUI's own Button: `Button("Save") { }.buttonStyle(.ily2a(.glass, size: .lg))`.
struct Ily2aButtonStyle: ButtonStyle {
    enum Variant: CaseIterable {
        case primary, dark, cta, glass, surface, destructive, ghost
    }

    /// 36, 44 or 56pt tall; the icon sizes are square.
    enum Size {
        case sm, `default`, lg, iconSm, icon, iconLg
    }

    var variant = Variant.primary
    var size = Size.default

    func makeBody(configuration: Configuration) -> some View {
        ButtonFace(configuration: configuration, variant: variant, size: size)
    }
}

extension ButtonStyle where Self == Ily2aButtonStyle {
    static var ily2a: Self { Self() }

    static func ily2a(_ variant: Ily2aButtonStyle.Variant = .primary, size: Ily2aButtonStyle.Size = .default) -> Self {
        Self(variant: variant, size: size)
    }
}

extension EnvironmentValues {
    @Entry fileprivate var ily2aLoading = false
}

extension View {
    /// Busy: presses do nothing, and once it has taken 300ms a spinner takes the label's place at the same width.
    func ily2aLoading(_ loading: Bool) -> some View {
        disabled(loading)
            .environment(\.ily2aLoading, loading)
            .accessibilityValue(loading ? Text("Loading") : Text(verbatim: ""))
    }
}

/// A button that waits for its own work: `TaskButton("Save") { await save() }`. While it runs, presses do nothing, and
/// the ily2a styles show their spinner. For work that starts somewhere else, use `.ily2aLoading(_:)`.
struct TaskButton<Label: View>: View {
    @State private var busy = false

    private let role: ButtonRole?
    private let action: @MainActor () async -> Void
    private let label: Label

    init(role: ButtonRole? = nil, action: @escaping @MainActor () async -> Void, @ViewBuilder label: () -> Label) {
        self.role = role
        self.action = action
        self.label = label()
    }

    var body: some View {
        Button(role: role) {
            guard !busy else { return }
            busy = true
            Task {
                await action()
                busy = false
            }
        } label: {
            label
        }
        .ily2aLoading(busy)
    }
}

extension TaskButton where Label == Text {
    init(_ title: LocalizedStringKey, role: ButtonRole? = nil, action: @escaping @MainActor () async -> Void) {
        self.init(role: role, action: action) { Text(title) }
    }
}

private extension Ily2aButtonStyle.Size {
    var height: CGFloat {
        switch self {
        case .sm, .iconSm: 36
        case .default, .icon: 44
        case .lg, .iconLg: 56
        }
    }

    var isIcon: Bool { self == .iconSm || self == .icon || self == .iconLg }
    var isSmall: Bool { self == .sm || self == .iconSm }

    var padding: CGFloat {
        switch self {
        case .sm: 12
        case .default: 16
        case .lg: 20
        case .iconSm, .icon, .iconLg: 0
        }
    }
}

/// Lets a label that fits take its own width, both when it's measured and when it's placed. Between two pixels, a word
/// offered a hair less than it needs loses its last letters to "…".
private nonisolated struct Roomy: Layout {
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard let label = subviews.first else { return .zero }
        return label.sizeThatFits(roomy(proposal, for: label))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        guard let label = subviews.first else { return }
        label.place(at: CGPoint(x: bounds.midX, y: bounds.midY), anchor: .center, proposal: roomy(ProposedViewSize(bounds.size), for: label))
    }

    /// The offer, without its width when that's within a point of the label's own.
    private func roomy(_ proposal: ProposedViewSize, for label: LayoutSubview) -> ProposedViewSize {
        guard let width = proposal.width, abs(width - label.sizeThatFits(.unspecified).width) <= 1 else { return proposal }
        return ProposedViewSize(width: nil, height: proposal.height)
    }
}

private struct ButtonFace: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.ily2aLoading) private var loading
    @Environment(\.ily2aFullWidth) private var fullWidth
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.colorSchemeContrast) private var contrast
    @State private var spinning = false

    let configuration: ButtonStyleConfiguration
    let variant: Ily2aButtonStyle.Variant
    let size: Ily2aButtonStyle.Size

    private var pressed: Bool { configuration.isPressed }
    private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: theme.radius) }

    var body: some View {
        Roomy { HStack { configuration.label } }
            .multilineTextAlignment(.center)
            .opacity(spinning ? 0 : 1)
            .overlay {
                if spinning { Spinner(size: size.isSmall ? 16 : 20, hasTrack: false) }
            }
            .ily2aFont(size.isSmall ? 14 : 16, weight: .bold)
            .tracking(-0.16)
            .padding(.horizontal, size.padding)
            .padding(.vertical, 6)
            .frame(minWidth: size.isIcon ? size.height : nil, maxWidth: fullWidth && !size.isIcon ? .infinity : nil, minHeight: size.height)
            .foregroundStyle(text)
            .background { fill }
            .overlay { shape.strokeBorder(edge) }
            // A small button still takes a 44pt tap.
            .contentShape(Rectangle().inset(by: min(0, (size.height - 44) / 2)))
            .scaleEffect(pressed && !reduceMotion && variant != .ghost ? 0.97 : 1)
            // With no scale, the press still has to show.
            .opacity(!isEnabled && !loading ? 0.5 : pressed && reduceMotion ? 0.8 : 1)
            .animation(Ily2aMotion.press, value: pressed)
            .showsSpinner(while: loading, $spinning)
    }

    private var text: Color {
        switch variant {
        case .primary, .cta: theme.primaryForeground
        case .dark: theme.onDarkFill
        case .glass, .surface: theme.foreground
        case .destructive: theme.destructiveForeground
        case .ghost: pressed ? theme.pressedIcon : theme.primary
        }
    }

    private var edge: Color {
        switch variant {
        case .glass, .surface: contrast == .increased ? theme.foreground.opacity(0.6) : theme.border
        case .cta: pressed ? theme.primary : theme.ctaEdge
        case .ghost: pressed ? theme.pressedIcon : .clear
        case .primary, .dark, .destructive: .clear
        }
    }

    @ViewBuilder private var fill: some View {
        switch variant {
        case .primary: shape.fill(theme.primary)
        case .dark: shape.fill(theme.darkFill)
        case .surface: shape.fill(theme.card)
        case .destructive: shape.fill(theme.destructive)
        case .glass: Color.clear.glassEffect(.regular.tint(theme.surfaceBlur), in: shape).followsIly2aTheme()
        case .ghost:
            shape.fill(theme.card.shadow(.inner(color: theme.iconShade, radius: 4)))
                .opacity(pressed ? 1 : 0)
        case .cta:
            // The glow under it goes out as it's pressed in.
            shape.inset(by: 10).fill(theme.glow).blur(radius: 15).offset(y: 10).opacity(pressed ? 0 : 1)
            shape.fill(
                LinearGradient(colors: [theme.ctaTop, theme.primary], startPoint: .top, endPoint: .bottom)
                    .shadow(.inner(color: theme.primary.opacity(pressed ? 1 : 0), radius: 4))
            )
        }
    }
}
