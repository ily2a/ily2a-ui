import SwiftUI

/// A word or two about what's beside it: a status, a tag, a count.
struct Badge: View {
    enum Variant: CaseIterable {
        case outline, primary, glass, destructive
    }

    enum Dot {
        case still
        /// Sends a ring out, over and over.
        case live
    }

    @Environment(\.ily2aTheme) private var theme

    private let text: LocalizedStringKey
    private let variant: Variant
    private let dot: Dot?

    init(_ text: LocalizedStringKey, variant: Variant = .outline, dot: Dot? = nil) {
        self.text = text
        self.variant = variant
        self.dot = dot
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        HStack(spacing: 6) {
            if let dot { BadgeDot(live: dot == .live).foregroundStyle(variant == .outline || variant == .glass ? theme.primary : ink) }
            Text(text).ily2aFont(13, weight: .medium).tracking(-0.13)
        }
        .foregroundStyle(ink)
        .padding(.horizontal, 12)
        .padding(.vertical, 5)
        .background(variant == .primary ? theme.primary : variant == .glass ? theme.glassFill : .clear, in: shape)
        .overlay { shape.strokeBorder(edge) }
        .accessibilityElement(children: .combine)
    }

    private var ink: Color {
        switch variant {
        case .outline: theme.foreground
        case .primary: theme.primaryForeground
        case .glass: theme.mutedForeground
        case .destructive: theme.destructive
        }
    }

    private var edge: Color {
        switch variant {
        case .outline: theme.tagBorder
        case .primary: .clear
        case .glass: theme.border
        case .destructive: theme.destructive
        }
    }
}

private struct BadgeDot: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let live: Bool

    var body: some View {
        Circle()
            .frame(width: 6, height: 6)
            .background {
                if live, !reduceMotion {
                    TimelineView(.animation) { context in
                        // Two seconds a ring: out and gone by three quarters, then a rest.
                        let part = min(1, context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 2) / 1.5)
                        let out = 1 - pow(1 - part, 3)
                        Circle().scaleEffect(1 + out).opacity(1 - out)
                    }
                }
            }
            .accessibilityHidden(true)
    }
}
