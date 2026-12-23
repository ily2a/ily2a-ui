import SwiftUI

/// The small light of the chat set: it breathes while the assistant thinks, and holds still where it waits for you.
struct ChatLight: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var breathes = false

    var body: some View {
        TimelineView(.animation(paused: !breathes || reduceMotion)) { context in
            let turn = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.6) / 1.6
            let breath = breathes && !reduceMotion ? 0.5 + 0.5 * cos(turn * 2 * .pi) : 1
            Circle()
                .fill(theme.primary)
                .shadow(color: theme.glow, radius: 6)
                .opacity(0.45 + 0.55 * breath)
                .scaleEffect(0.8 + 0.2 * breath)
        }
        .frame(width: 8, height: 8)
        .accessibilityHidden(true)
    }
}

/// Where your last message starts. Each of yours says so, and the Conversation keeps it at the top.
nonisolated struct LastQuestionKey: PreferenceKey {
    static var defaultValue: Anchor<CGPoint>? { nil }

    static func reduce(value: inout Anchor<CGPoint>?, nextValue: () -> Anchor<CGPoint>?) {
        value = nextValue() ?? value
    }
}
