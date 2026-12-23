import SwiftUI

/// Slides you swipe or step through, with a marker that follows your finger. Each view in it is a slide.
struct Carousel<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @State private var page: Int? = 0
    /// Where the slides are between two pages, from 0, on every frame of a swipe.
    @State private var at: CGFloat = 0
    @State private var width: CGFloat = 0
    @State private var paused = false
    @State private var touching = false
    /// How much of its time the current slide has had, from 0 to 1.
    @State private var spent: Double = 0

    private let label: LocalizedStringKey
    private let perView: Int
    private let interval: Duration?
    private let content: Content

    private static var spacing: CGFloat { 16 }
    /// More dots than this say nothing, so a count takes their place.
    private static var maxDots: Int { 8 }

    /// - Parameters:
    ///   - label: Names the carousel for VoiceOver.
    ///   - perView: How many show at once where there's room for them. A phone held upright shows one.
    ///   - autoplay: How long each slide stays before the next one comes. It stops for a finger, for VoiceOver, and
    ///     under Reduce Motion, and shows a button that pauses it.
    init(_ label: LocalizedStringKey, perView: Int = 1, autoplay: Duration? = nil, @ViewBuilder content: () -> Content) {
        self.label = label
        self.perView = max(1, perView)
        self.interval = autoplay
        self.content = content()
    }

    /// Fewer where there's no room: it's the carousel's own width that counts.
    private var columns: Int { min(perView, width >= 1024 ? 4 : width >= 768 ? 3 : width >= 448 ? 2 : 1) }

    var body: some View {
        Group(subviews: content) { slides in
            let last = max(0, slides.count - columns)
            VStack(spacing: 16) {
                ScrollView(.horizontal) {
                    HStack(alignment: .top, spacing: Self.spacing) {
                        ForEach(Array(slides.enumerated()), id: \.offset) { index, slide in
                            slide
                                .containerRelativeFrame(.horizontal, count: columns, spacing: Self.spacing)
                                .id(index)
                                .accessibilityElement(children: .contain)
                                .accessibilityLabel(Text("\(index + 1) of \(slides.count)"))
                                // Only what's on show, so VoiceOver steps to the next with the arrows or a scroll.
                                .accessibilityHidden(index < current(last) || index >= current(last) + columns)
                        }
                    }
                    .scrollTargetLayout()
                }
                .scrollIndicators(.hidden)
                .scrollTargetBehavior(.viewAligned(limitBehavior: .always))
                .scrollPosition(id: $page, anchor: .leading)
                .clipShape(RoundedRectangle(cornerRadius: theme.radius * 1.5))
                .onScrollGeometryChange(for: CGFloat.self) { geometry in
                    let step = (geometry.containerSize.width + Self.spacing) / CGFloat(columns)
                    return step > 0 ? geometry.contentOffset.x / step : 0
                } action: { _, place in
                    at = min(max(0, place), CGFloat(last))
                }
                .onScrollPhaseChange { _, phase in touching = phase != .idle }
                .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
                .accessibilityScrollAction { edge in
                    if edge == .trailing { go(1, last) } else if edge == .leading { go(-1, last) }
                }
                if last > 0 { controls(last) }
            }
            .task(id: Playing(on: plays && !paused && !touching, page: current(last))) { await play(last) }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private struct Playing: Equatable {
        let on: Bool
        let page: Int
    }

    private var plays: Bool { interval != nil && !reduceMotion && !voiceOver }

    private func current(_ last: Int) -> Int { min(page ?? 0, last) }

    private func go(_ by: Int, _ last: Int) { show(min(last, max(0, current(last) + by))) }

    private func show(_ next: Int) {
        spent = 0
        withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.4)) { page = next }
    }

    private func play(_ last: Int) async {
        guard plays, !paused, !touching, last > 0, let interval else { return }
        let seconds = Double(interval.components.seconds) + Double(interval.components.attoseconds) / 1e18
        // It picks up where it was paused.
        let start = Date.now.addingTimeInterval(-spent * seconds)
        while !Task.isCancelled {
            spent = min(1, Date.now.timeIntervalSince(start) / seconds)
            if spent >= 1 { return show(current(last) >= last ? 0 : current(last) + 1) }
            try? await Task.sleep(for: .milliseconds(33))
        }
    }

    private func controls(_ last: Int) -> some View {
        HStack(spacing: 8) {
            Group {
                if last + 1 > Self.maxDots {
                    Text("\(current(last) + 1) of \(last + 1)").ily2aFont(14, weight: .medium).monospacedDigit().foregroundStyle(theme.mutedForeground)
                } else {
                    dots(last)
                }
            }
            // Each slide already says which it is.
            .accessibilityHidden(true)
            Spacer(minLength: 8)
            if plays {
                Button { paused.toggle() } label: { (paused ? Self.playGlyph : Self.pauseGlyph).icon(20) }
                    .buttonStyle(StepFace(lean: 0))
                    .accessibilityLabel(paused ? Text("Play") : Text("Pause"))
            }
            Button { go(-1, last) } label: { Glyph.left.icon(20) }
                .buttonStyle(StepFace(lean: reduceMotion ? 0 : -2))
                .flipsForRightToLeftLayoutDirection(true)
                .disabled(current(last) == 0)
                .accessibilityLabel(Text("Previous slide"))
            Button { go(1, last) } label: { Glyph.right.icon(20) }
                .buttonStyle(StepFace(lean: reduceMotion ? 0 : 2))
                .flipsForRightToLeftLayoutDirection(true)
                .disabled(current(last) >= last)
                .accessibilityLabel(Text("Next slide"))
        }
    }

    private func dots(_ last: Int) -> some View {
        HStack(spacing: 0) {
            ForEach(0...last, id: \.self) { index in
                Circle()
                    .fill(theme.mutedForeground)
                    // The marker covers the one it's on.
                    .opacity(min(1, abs(at - CGFloat(index))))
                    .frame(width: 6, height: 6)
                    .frame(width: 24, height: 44)
                    .contentShape(Rectangle())
                    .onTapGesture { show(index) }
            }
        }
        .overlay(alignment: .leading) {
            Capsule()
                .fill(plays ? theme.line : theme.primary)
                .overlay(alignment: .leading) {
                    // Playing, it fills as the slide's time goes by.
                    if plays { Rectangle().fill(theme.primary).frame(width: 20 * spent) }
                }
                .clipShape(Capsule())
                .frame(width: 20, height: 6)
                .offset(x: 2 + at * 24)
                .allowsHitTesting(false)
        }
    }

    // Hugeicons' pause and play.
    private static var pauseGlyph: Glyph {
        Glyph(
            "M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z",
            "M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z"
        )
    }

    private static var playGlyph: Glyph {
        Glyph("M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z")
    }
}

/// A glass square. The arrow in it leans the way it goes.
private struct StepFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    let lean: CGFloat

    func makeBody(configuration: Configuration) -> some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        configuration.label
            .offset(x: configuration.isPressed ? lean : 0)
            .foregroundStyle(configuration.isPressed ? theme.foreground : theme.mutedForeground)
            .frame(width: 44, height: 44)
            .background(theme.glassFill, in: shape)
            .overlay { shape.strokeBorder(theme.border) }
            .contentShape(Rectangle())
            .opacity(isEnabled ? 1 : 0.5)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}
