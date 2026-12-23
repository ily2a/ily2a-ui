import SwiftUI

extension View {
    /// A light sweeping across the text, for "Drafting a reply…" while it's being written. Still under Reduce Motion.
    func shimmer(duration: Double = 2) -> some View {
        modifier(Shimmer(duration: duration))
    }
}

private struct Shimmer: ViewModifier {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let duration: Double

    func body(content: Content) -> some View {
        content
            .foregroundStyle(theme.mutedForeground)
            .overlay {
                if !reduceMotion {
                    TimelineView(.animation) { context in
                        let part = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: duration) / duration
                        let middle = part * 1.6 - 0.3
                        // The same words in the light colour, seen only through a band that moves over them.
                        content
                            .foregroundStyle(theme.foreground)
                            .mask {
                                LinearGradient(
                                    colors: [.clear, .black, .clear],
                                    startPoint: UnitPoint(x: middle - 0.25, y: 0.5), endPoint: UnitPoint(x: middle + 0.25, y: 0.5)
                                )
                            }
                    }
                    .accessibilityHidden(true)
                    .allowsHitTesting(false)
                }
            }
    }
}
