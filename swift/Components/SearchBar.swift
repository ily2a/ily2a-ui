import SwiftUI

/// A search to type in. The glass leans in while you do, and the ✕ empties it and keeps the keyboard up.
/// `.onSubmit { }` runs on the keyboard's search key.
struct SearchBar: View {
    /// 36, 44 or 56pt tall. The width is its container's.
    enum Size {
        case sm, `default`, lg

        fileprivate var height: CGFloat { self == .sm ? 36 : self == .default ? 44 : 56 }
        fileprivate var padding: CGFloat { self == .sm ? 12 : self == .default ? 14 : 18 }
        fileprivate var gap: CGFloat { self == .sm ? 10 : self == .default ? 12 : 14 }
        fileprivate var glass: CGFloat { self == .sm ? 16 : self == .default ? 18 : 20 }
        fileprivate var cross: CGFloat { self == .sm ? 14 : self == .default ? 16 : 18 }
    }

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @FocusState private var focused: Bool

    private let label: LocalizedStringKey
    @Binding private var text: String
    private let prompt: LocalizedStringKey?
    private let size: Size

    /// - Parameters:
    ///   - label: Names the search for VoiceOver, and is its placeholder unless you give a `prompt`.
    init(_ label: LocalizedStringKey, text: Binding<String>, prompt: LocalizedStringKey? = nil, size: Size = .default) {
        self.label = label
        self._text = text
        self.prompt = prompt
        self.size = size
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        HStack(spacing: size.gap) {
            MagnifyingGlass()
                .stroke(focused ? theme.primary : theme.mutedForeground, style: StrokeStyle(lineWidth: size.glass / 16, lineCap: .round))
                .frame(width: size.glass, height: size.glass)
                .scaleEffect(focused && !reduceMotion ? 1.1 : 1)
                .rotationEffect(.degrees(focused && !reduceMotion ? -12 : 0))
                // It's held the same way in every language.
                .environment(\.layoutDirection, .leftToRight)
                .accessibilityHidden(true)
            TextField(text: $text, prompt: Text(prompt ?? label).foregroundStyle(theme.mutedForeground)) { Text(label) }
                .textFieldStyle(.plain)
                .focused($focused)
                .submitLabel(.search)
                .autocorrectionDisabled()
                .ily2aFont(size == .sm ? 14 : 16)
                .foregroundStyle(theme.foreground)
                .tint(theme.primary)
                // 44pt for VoiceOver too, in a bar that's less.
                .frame(minHeight: max(44, size.height))
                .contentShape(Rectangle())
                .padding(.vertical, min(0, (size.height - 44) / 2))
                .accessibilityLabel(Text(label))
                .accessibilityAddTraits(.isSearchField)
            if !text.isEmpty { clear }
        }
        .padding(.leading, size.padding)
        .padding(.trailing, text.isEmpty ? size.padding : 0)
        .frame(maxWidth: .infinity, minHeight: size.height)
        .background(theme.glassFill, in: shape)
        .overlay {
            shape.strokeBorder(focused ? theme.primary : contrast == .increased ? theme.foreground.opacity(0.6) : theme.border)
        }
        // Even a small one takes a 44pt tap.
        .contentShape(Rectangle().inset(by: min(0, (size.height - 44) / 2)))
        .onTapGesture { focused = true }
        .opacity(isEnabled ? 1 : 0.5)
        .animation(Ily2aMotion.ease, value: focused)
        .animation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.15), value: text.isEmpty)
    }

    private var clear: some View {
        Button {
            text = ""
            focused = true
        } label: {
            Cross()
                .stroke(theme.mutedForeground, style: StrokeStyle(lineWidth: size.cross / 12, lineCap: .round))
                .frame(width: size.cross, height: size.cross)
                // As wide as the bar is tall, so there's plenty to press.
                .frame(width: max(44, size.height), height: max(44, size.height))
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .padding(.vertical, min(0, (size.height - 44) / 2))
        .accessibilityLabel(Text("Clear search"))
        .transition(reduceMotion ? AnyTransition.opacity : AnyTransition.opacity.combined(with: .scale(scale: 0.5)))
    }
}

// Hugeicons, on their 24pt grid: search-01 and cancel-01.

private nonisolated struct MagnifyingGlass: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path(ellipseIn: CGRect(x: 3, y: 3, width: 16, height: 16))
        path.move(to: CGPoint(x: 17, y: 17))
        path.addLine(to: CGPoint(x: 21, y: 21))
        return path.applying(CGAffineTransform(scaleX: rect.width / 24, y: rect.height / 24))
    }
}

private nonisolated struct Cross: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: 19, y: 5))
        path.addLine(to: CGPoint(x: 5, y: 19))
        path.move(to: CGPoint(x: 5, y: 5))
        path.addLine(to: CGPoint(x: 19, y: 19))
        return path.applying(CGAffineTransform(scaleX: rect.width / 24, y: rect.height / 24))
    }
}
