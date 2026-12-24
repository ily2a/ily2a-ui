import SwiftUI

/// A button for what can't be undone: it fills while you hold it, and acts once it's full. Let go early and it empties.
/// A quick tap only says to hold. With VoiceOver, it takes a second tap instead of a hold.
struct HoldButton: View {
    enum Tone { case destructive, primary }

    @State private var hinting = false
    /// VoiceOver tapped once: the next one acts.
    @State private var armed = false
    @State private var confirmed = false

    private let title: LocalizedStringKey
    private let hint: LocalizedStringKey
    private let tone: Tone
    private let seconds: Double
    private let action: () -> Void

    /// - Parameters:
    ///   - hint: Shown for a moment after a quick tap.
    ///   - seconds: How long to hold it.
    init(_ title: LocalizedStringKey, hint: LocalizedStringKey = "Keep holding", tone: Tone = .destructive, seconds: Double = 1.2, action: @escaping () -> Void) {
        self.title = title
        self.hint = hint
        self.tone = tone
        self.seconds = seconds
        self.action = action
    }

    var body: some View {
        Button(action: tapped) { Text(title) }
            .buttonStyle(HoldStyle(title: title, hint: hint, tone: tone, seconds: seconds, hinting: hinting, confirmed: $confirmed, confirm: action))
            .accessibilityLabel(Text(title))
            .accessibilityHint(Text("Asks you to confirm."))
            .accessibilityAction(named: Text("Confirm now"), action)
            .task(id: hinting) {
                guard hinting else { return }
                try? await Task.sleep(for: .seconds(1.4))
                if !Task.isCancelled { hinting = false }
            }
            .task(id: armed) {
                guard armed else { return }
                try? await Task.sleep(for: .seconds(6))
                if !Task.isCancelled { armed = false }
            }
    }

    /// The finger left the button, or VoiceOver tapped it.
    private func tapped() {
        if confirmed {
            confirmed = false
            return
        }
        guard UIAccessibility.isVoiceOverRunning || UIAccessibility.isSwitchControlRunning else {
            hinting = true
            return
        }
        if armed {
            armed = false
            action()
        } else {
            armed = true
            AccessibilityNotification.Announcement(String(localized: "Tap again to confirm.")).post()
        }
    }
}

private struct HoldStyle: ButtonStyle {
    let title: LocalizedStringKey
    let hint: LocalizedStringKey
    let tone: HoldButton.Tone
    let seconds: Double
    let hinting: Bool
    @Binding var confirmed: Bool
    let confirm: () -> Void

    func makeBody(configuration: Configuration) -> some View {
        HoldFace(isPressed: configuration.isPressed, title: title, hint: hint, tone: tone, seconds: seconds, hinting: hinting, confirmed: $confirmed, confirm: confirm)
    }
}

private struct HoldFace: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.ily2aFullWidth) private var fullWidth
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.layoutDirection) private var direction
    /// How full it is, from 0 to 1.
    @State private var full = 0.0
    @State private var done = false

    let isPressed: Bool
    let title: LocalizedStringKey
    let hint: LocalizedStringKey
    let tone: HoldButton.Tone
    let seconds: Double
    let hinting: Bool
    @Binding var confirmed: Bool
    let confirm: () -> Void

    private var colour: Color { tone == .destructive ? theme.destructive : theme.primary }
    private var onColour: Color { tone == .destructive ? theme.destructiveForeground : theme.primaryForeground }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        ZStack {
            words(colour).background { shape.fill(theme.card) }
            // The same words in the fill's colours, uncovered as it goes.
            words(onColour)
                .background { shape.fill(colour) }
                .mask { Rectangle().scaleEffect(x: full, anchor: direction == .rightToLeft ? .trailing : .leading) }
        }
        .overlay { shape.strokeBorder(colour.opacity(0.5).underIncreasedContrast(colour)) }
        .clipShape(shape)
        .contentShape(Rectangle())
        .scaleEffect(isPressed && !reduceMotion ? 0.97 : 1)
        .opacity(isEnabled ? 1 : 0.5)
        .animation(Ily2aMotion.press, value: isPressed)
        .sensoryFeedback(.success, trigger: done) { _, done in done }
        .onChange(of: isPressed) { _, pressed in
            if pressed { confirmed = false }
            withAnimation(pressed ? .linear(duration: seconds) : Ily2aMotion.ease) { full = pressed || done ? 1 : 0 }
        }
        .task(id: isPressed) {
            guard isPressed, !done else { return }
            try? await Task.sleep(for: .seconds(seconds))
            if !Task.isCancelled { finish() }
        }
        .task(id: done) {
            // The tick stays long enough to be read, then the button is ready again.
            guard done else { return }
            try? await Task.sleep(for: .seconds(1.2))
            guard !Task.isCancelled else { return }
            withAnimation(Ily2aMotion.ease) {
                done = false
                full = 0
            }
        }
    }

    private func finish() {
        confirmed = true
        done = true
        confirm()
    }

    private func words(_ colour: Color) -> some View {
        ZStack {
            Text(title).opacity(done || hinting && !isPressed ? 0 : 1)
            Text(hint).opacity(hinting && !isPressed && !done ? 1 : 0).accessibilityHidden(true)
            Glyph.tick
                .trim(from: 0, to: done || reduceMotion ? 1 : 0)
                .stroke(style: StrokeStyle(lineWidth: 1.7, lineCap: .round, lineJoin: .round))
                .frame(width: 18, height: 18)
                .opacity(done ? 1 : 0)
                .animation(reduceMotion || !done ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32), value: done)
        }
        .animation(Ily2aMotion.ease, value: hinting)
        .ily2aFont(16, weight: .bold)
        .tracking(-0.16)
        .multilineTextAlignment(.center)
        .foregroundStyle(colour)
        .padding(.horizontal, 16)
        .padding(.vertical, 6)
        .frame(maxWidth: fullWidth ? .infinity : nil, minHeight: 44)
    }
}
