import SwiftUI

/// A grey shape with a light passing over it, where something is about to be. Give it the frame of what it stands
/// for: `Skeleton().frame(width: 120, height: 16)`. VoiceOver skips it, so say "Loading" once beside it.
struct Skeleton: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// Its corners. The theme's, a little smaller, unless you give one: half the height makes a circle.
    var radius: CGFloat?

    var body: some View {
        RoundedRectangle(cornerRadius: radius ?? theme.radius - 2)
            .fill(theme.quietFill)
            .frame(minHeight: 8, idealHeight: 16)
            .overlay {
                if !reduceMotion {
                    GeometryReader { box in
                        TimelineView(.animation) { context in
                            let part = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.8) / 1.8
                            LinearGradient(colors: [theme.quietFill.opacity(0), theme.quietFill, theme.quietFill.opacity(0)], startPoint: .leading, endPoint: .trailing)
                                .offset(x: (UnitCurve.easeInOut.value(at: part) * 2 - 1) * box.size.width)
                        }
                    }
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: radius ?? theme.radius - 2))
            .accessibilityHidden(true)
    }
}

/// A paragraph's worth of lines. The last one stops short, like a real one.
struct SkeletonText: View {
    var lines = 3

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            ForEach(0..<max(1, lines), id: \.self) { line in
                Skeleton()
                    .frame(height: 16)
                    .containerRelativeWidth(line == lines - 1 && lines > 1 ? 0.6 : 1)
            }
        }
        .accessibilityHidden(true)
    }
}

private extension View {
    /// A share of the width there is.
    func containerRelativeWidth(_ share: CGFloat) -> some View {
        ShareOfWidth(share: share) { self }
    }
}

private nonisolated struct ShareOfWidth: Layout {
    let share: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? 200
        let height = subviews.first?.sizeThatFits(ProposedViewSize(width: width * share, height: proposal.height)).height ?? 0
        return CGSize(width: width, height: height)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews.first?.place(at: bounds.origin, proposal: ProposedViewSize(width: bounds.width * share, height: bounds.height))
    }
}
