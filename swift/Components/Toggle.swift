import SwiftUI

/// ily2a's look for SwiftUI's own Toggle: a button that stays on until it's pressed again.
/// With only an icon, use a Label and `.labelStyle(.iconOnly)`, so VoiceOver can name it.
struct Ily2aToggleStyle: ToggleStyle {
    /// 36, 44 or 56pt tall.
    enum Size {
        case sm, `default`, lg

        fileprivate var height: CGFloat { self == .sm ? 36 : self == .default ? 44 : 56 }
        fileprivate var padding: CGFloat { self == .sm ? 10 : self == .default ? 12 : 16 }
        fileprivate var font: CGFloat { self == .lg ? 16 : 14 }
    }

    var size = Size.default

    func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            configuration.label
        }
        .buttonStyle(ToggleFace(isOn: configuration.isOn, size: size))
        // VoiceOver hears a switch, on or off.
        .accessibilityRepresentation {
            Toggle(isOn: configuration.$isOn) { configuration.label }
                .toggleStyle(.switch)
        }
    }
}

extension ToggleStyle where Self == Ily2aToggleStyle {
    static var ily2a: Self { Self() }

    static func ily2a(size: Ily2aToggleStyle.Size) -> Self { Self(size: size) }
}

private struct ToggleFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.colorSchemeContrast) private var contrast

    let isOn: Bool
    let size: Ily2aToggleStyle.Size

    func makeBody(configuration: Configuration) -> some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        let edge = isOn ? theme.primary : contrast == .increased ? theme.foreground.opacity(0.6) : theme.border
        PressedContent(configuration: configuration)
            .ily2aFont(size.font, weight: .medium)
            .padding(.horizontal, size.padding)
            .padding(.vertical, 6)
            .frame(minWidth: size.height, minHeight: size.height)
            .foregroundStyle(isOn ? theme.foreground : theme.mutedForeground)
            .background(isOn ? theme.switchThumb : theme.glassFill, in: shape)
            .overlay { shape.strokeBorder(edge) }
            .contentShape(Rectangle().inset(by: min(0, (size.height - 44) / 2)))
            .opacity(isEnabled ? 1 : 0.5)
            .animation(Ily2aMotion.ease, value: isOn)
    }
}

/// What's inside dips under the press and springs back past its size.
private struct PressedContent: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let configuration: ButtonStyleConfiguration

    var body: some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.95 : 1)
            .animation(configuration.isPressed ? .easeOut(duration: 0.1) : .spring(duration: 0.3, bounce: 0.5), value: configuration.isPressed)
    }
}

/// Toggles that share a value, one at a time, with a thumb that slides to the pick. Tag each one:
/// `ToggleGroup("View", selection: $view) { Text("Grid").tag(View.grid) }`. Pressing the pick lets it go.
struct ToggleGroup<Value: Hashable, Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Namespace private var thumb

    private let label: LocalizedStringKey
    private let size: Ily2aToggleStyle.Size
    @Binding private var selection: Value?
    private let content: Content

    init(_ label: LocalizedStringKey, selection: Binding<Value?>, size: Ily2aToggleStyle.Size = .default, @ViewBuilder content: () -> Content) {
        self.label = label
        self.size = size
        self._selection = selection
        self.content = content()
    }

    var body: some View {
        // Too wide for its place, like with a very large text size, it scrolls.
        ViewThatFits(in: .horizontal) {
            row
            ScrollView(.horizontal) { row }.scrollIndicators(.hidden)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private var row: some View {
        HStack(spacing: 2) {
            ForEach(subviews: content) { item in
                let value = item.containerValues.tag(for: Value.self)
                let isOn = value != nil && value == selection
                Button {
                    withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { selection = isOn ? nil : value }
                } label: {
                    item
                }
                .buttonStyle(GroupedFace(isOn: isOn, size: size, thumb: thumb))
                .accessibilityAddTraits(isOn ? .isSelected : [])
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

private struct GroupedFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme

    let isOn: Bool
    let size: Ily2aToggleStyle.Size
    let thumb: Namespace.ID

    func makeBody(configuration: Configuration) -> some View {
        PressedContent(configuration: configuration)
            .ily2aFont(size.font, weight: .medium)
            .padding(.horizontal, size.padding)
            .frame(minWidth: size.height - 4, minHeight: size.height - 6)
            .foregroundStyle(isOn ? theme.foreground : theme.mutedForeground)
            .background {
                if isOn {
                    RoundedRectangle(cornerRadius: theme.radius - 2)
                        .fill(theme.switchThumb)
                        .shadow(color: .black.opacity(0.3), radius: 1, y: 1)
                        .matchedGeometryEffect(id: "thumb", in: thumb)
                }
            }
            // Up to the group's own edge, or 44pt in a small one.
            .contentShape(Rectangle().inset(by: min(-3, (size.height - 6 - 44) / 2)))
    }
}
