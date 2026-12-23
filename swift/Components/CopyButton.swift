import SwiftUI

/// Copies its text. The label rolls to "Copied", the edge lights up, and the icon turns into a tick.
struct CopyButton: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var copied = false
    @State private var presses = 0

    private let text: String
    private let label: LocalizedStringKey
    private let copiedLabel: LocalizedStringKey
    private let iconOnly: Bool
    private let onCopy: () -> Void

    /// - Parameters:
    ///   - text: What a press copies.
    ///   - label: The resting label. With `iconOnly`, what VoiceOver says.
    ///   - iconOnly: Just the icon and its animation, like under a message.
    init(_ label: LocalizedStringKey = "Copy", text: String, copiedLabel: LocalizedStringKey = "Copied", iconOnly: Bool = false, onCopy: @escaping () -> Void = {}) {
        self.label = label
        self.text = text
        self.copiedLabel = copiedLabel
        self.iconOnly = iconOnly
        self.onCopy = onCopy
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        Button(action: copy) {
            HStack(spacing: 8) {
                if !iconOnly { words }
                CopyGlyph(copied: copied)
            }
        }
        .buttonStyle(.ily2a(iconOnly ? .ghost : .glass, size: iconOnly ? .icon : .default))
        .background {
            // A ring runs out past the edge on every press.
            if !iconOnly, !reduceMotion, presses > 0 { CopyRing(shape: shape).id(presses) }
        }
        .overlay {
            if !iconOnly { shape.strokeBorder(theme.primary).opacity(copied ? 1 : 0).allowsHitTesting(false) }
        }
        .animation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.45), value: copied)
        .accessibilityElement()
        .accessibilityLabel(copied ? Text(copiedLabel) : Text(label))
        .accessibilityAddTraits(.isButton)
        .accessibilityAction { copy() }
        .task(id: presses) {
            guard copied else { return }
            try? await Task.sleep(for: .milliseconds(1200))
            if !Task.isCancelled { copied = false }
        }
    }

    private var words: some View {
        ZStack {
            // Both labels, hidden, hold the width so the button doesn't jump.
            Text(label).hidden()
            Text(copiedLabel).hidden()
            Text(copied ? copiedLabel : label)
                .id(copied)
                .transition(reduceMotion ? .opacity : .asymmetric(insertion: .modifier(active: Roll(y: 12), identity: Roll(y: 0)), removal: .modifier(active: Roll(y: -12), identity: Roll(y: 0))))
        }
        .clipped()
        .animation(.timingCurve(0.33, 1, 0.68, 1, duration: 0.6), value: copied)
    }

    private func copy() {
        UIPasteboard.general.string = text
        copied = true
        presses += 1
        onCopy()
        AccessibilityNotification.Announcement(String(localized: "Copied to the clipboard")).post()
    }
}

private struct Roll: ViewModifier {
    let y: CGFloat

    func body(content: Content) -> some View {
        content.offset(y: y).blur(radius: y == 0 ? 0 : 4).opacity(y == 0 ? 1 : 0)
    }
}

private struct CopyRing: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var gone = false
    let shape: RoundedRectangle

    var body: some View {
        shape
            .stroke(theme.primary, lineWidth: 2)
            .padding(gone ? -7 : 0)
            .opacity(gone ? 0 : 0.7)
            .allowsHitTesting(false)
            .onAppear { withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.9)) { gone = true } }
    }
}

/// The old glyph erases along its outline, and the next draws on as it ends.
private struct CopyGlyph: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let copied: Bool

    var body: some View {
        ZStack {
            Self.back.fill(style: FillStyle()).opacity(copied ? 0 : 0.4)
            glyph(Self.sheets, on: !copied)
            glyph(.tick, on: copied)
        }
        .frame(width: 20, height: 20)
        .accessibilityHidden(true)
    }

    private func glyph(_ glyph: Glyph, on: Bool) -> some View {
        glyph
            .trim(from: 0, to: on || reduceMotion ? 1 : 0)
            .stroke(style: StrokeStyle(lineWidth: 1.25, lineCap: .round, lineJoin: .round))
            .animation(reduceMotion ? nil : on ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.32).delay(0.2) : .timingCurve(0.55, 0, 1, 0.45, duration: 0.22), value: on)
            .opacity(on ? 1 : 0)
            .animation(reduceMotion ? .easeOut(duration: 0.2) : .linear(duration: 0.01).delay(on ? 0.2 : 0.21), value: on)
    }

    // Hugeicons' copy-01, duotone: a faded back square.
    private static let back = Glyph("M7.75 14.75C7.75 11.4502 7.75 9.80025 8.77513 8.77513C9.80025 7.75 11.4502 7.75 14.75 7.75C18.0498 7.75 19.6997 7.75 20.7249 8.77513C21.75 9.80025 21.75 11.4502 21.75 14.75C21.75 18.0498 21.75 19.6997 20.7249 20.7249C19.6997 21.75 18.0498 21.75 14.75 21.75C11.4502 21.75 9.80025 21.75 8.77513 20.7249C7.75 19.6997 7.75 18.0498 7.75 14.75Z")
    private static let sheets = Glyph(
        "M7.25 14.25C7.25 10.9502 7.25 9.30025 8.27513 8.27513C9.30025 7.25 10.9502 7.25 14.25 7.25C17.5498 7.25 19.1997 7.25 20.2249 8.27513C21.25 9.30025 21.25 10.9502 21.25 14.25C21.25 17.5498 21.25 19.1997 20.2249 20.2249C19.1997 21.25 17.5498 21.25 14.25 21.25C10.9502 21.25 9.30025 21.25 8.27513 20.2249C7.25 19.1997 7.25 17.5498 7.25 14.25Z",
        "M7.25 16.25C5.85355 16.25 5.15533 16.25 4.59402 16.0536C3.58866 15.7018 2.7982 14.9113 2.44641 13.906C2.25 13.3447 2.25 12.6464 2.25 11.25V9.25C2.25 5.95017 2.25 4.30025 3.27513 3.27513C4.30025 2.25 5.95017 2.25 9.25 2.25H11.25C12.6464 2.25 13.3447 2.25 13.906 2.44641C14.9113 2.7982 15.7018 3.58866 16.0536 4.59402C16.25 5.15533 16.25 5.85355 16.25 7.25"
    )
}
