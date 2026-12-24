import SwiftUI

extension View {
    /// Pull a ScrollView down to load it again: a small light stretches as you pull, lets go, and breathes until it's done.
    /// With VoiceOver, where there's no pulling, a Refresh button stands at the top.
    ///
    ///     ScrollView { … }.pullToRefresh { await load() }
    ///
    /// (`.refreshable` is Apple's, with Apple's spinner. Use one or the other.)
    /// - Parameter distance: How far to pull before it lets go.
    func pullToRefresh(distance: CGFloat = 88, action: @escaping @MainActor () async -> Void) -> some View {
        modifier(PullRefresh(distance: distance, action: action))
    }
}

private struct PullRefresh: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @Environment(\.accessibilitySwitchControlEnabled) private var switchControl
    /// How far the page is below its top.
    @State private var pull: CGFloat = 0
    @State private var touching = false
    /// Pulled far enough: it lets go when the finger does.
    @State private var ready = false
    @State private var busy = false
    @State private var done = 0

    let distance: CGFloat
    let action: @MainActor () async -> Void

    /// The room it keeps at the top while it's busy.
    private static var room: CGFloat { 56 }

    func body(content: Content) -> some View {
        content
            .scrollBounceBehavior(.always)
            .contentMargins(.top, busy ? Self.room : 0, for: .scrollContent)
            .onScrollGeometryChange(for: CGFloat.self) { max(0, -($0.contentOffset.y + $0.contentInsets.top)) } action: { _, far in
                pull = far
                if touching, !busy, !ready, far >= distance { withAnimation(reduceMotion ? nil : .spring(duration: 0.3, bounce: 0.4)) { ready = true } }
                // Taken back before letting go.
                if touching, ready, far < distance * 0.6 { withAnimation(Ily2aMotion.ease) { ready = false } }
            }
            .onScrollPhaseChange { _, phase in
                touching = phase == .interacting || phase == .tracking
                if !touching, ready, !busy { refresh() }
            }
            .overlay(alignment: .top) {
                let open = pull + (busy ? Self.room : 0)
                PullLight(stretch: min(1, pull / distance), ready: ready, busy: busy)
                    .frame(height: max(open, 0), alignment: .center)
                    .opacity(busy ? 1 : min(1, Double(pull) / 24))
                    .allowsHitTesting(false)
            }
            .safeAreaInset(edge: .top, spacing: 0) {
                if voiceOver || switchControl {
                    Button("Refresh") { refresh() }
                        .buttonStyle(.ily2a(.glass, size: .sm))
                        .disabled(busy)
                        .padding(.vertical, 8)
                }
            }
            .sensoryFeedback(.impact(weight: .light), trigger: ready) { _, ready in ready }
            .sensoryFeedback(.success, trigger: done)
    }

    private func refresh() {
        guard !busy else { return }
        withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { busy = true }
        ready = false
        AccessibilityNotification.Announcement(String(localized: "Refreshing")).post()
        Task {
            let start = ContinuousClock.now
            await action()
            // Once it shows, it stays long enough to be seen.
            let left = Duration.milliseconds(500) - (ContinuousClock.now - start)
            if left > .zero { try? await Task.sleep(for: left) }
            withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { busy = false }
            done += 1
            AccessibilityNotification.Announcement(String(localized: "Refreshed")).post()
        }
    }
}

/// A drop of light: it hangs and thins as it's pulled, then draws itself back into a ball.
private struct PullLight: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// From 0 to 1.
    let stretch: CGFloat
    let ready: Bool
    let busy: Bool

    var body: some View {
        let loose = ready || busy
        let long = loose || reduceMotion ? 0 : stretch
        TimelineView(.animation(paused: !busy || reduceMotion)) { context in
            let turn = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.6) / 1.6
            let breath = busy && !reduceMotion ? 0.5 + 0.5 * cos(turn * 2 * .pi) : 1
            Capsule()
                .fill(theme.primary)
                .shadow(color: theme.glow, radius: loose ? 10 : 6)
                .frame(width: loose ? 12 : 8 - 4 * long, height: loose ? 12 : 8 + 32 * long)
                .opacity(0.45 + 0.55 * breath)
                .scaleEffect(0.8 + 0.2 * breath)
        }
        .frame(width: 44)
        .accessibilityHidden(true)
    }
}
