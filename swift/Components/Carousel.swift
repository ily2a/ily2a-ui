import SwiftUI

/// Slides you swipe or step through, with a marker that follows your finger. Each view in it is a slide.
struct Carousel<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @State private var page: Int? = 0
    /// Where the slides are between two pages, from 0, on every frame of a swipe. Going round, it runs a little past both ends.
    @State private var at: CGFloat = 0
    @State private var width: CGFloat = 0
    @State private var paused = false
    @State private var touching = false
    /// How much of its time the current slide has had, from 0 to 1.
    @State private var spent: Double = 0

    private let label: LocalizedStringKey
    private let perView: Int
    private let interval: Duration?
    private let loop: Bool
    private let content: Content

    private static var spacing: CGFloat { 16 }
    /// More dots than this say nothing, so a count takes their place.
    private static var maxDots: Int { 8 }

    /// - Parameters:
    ///   - label: Names the carousel for VoiceOver.
    ///   - perView: How many show at once where there's room for them. A phone held upright shows one.
    ///   - autoplay: How long each slide stays before the next one comes. It stops for a finger, for VoiceOver, and
    ///     under Reduce Motion, and shows a button that pauses it.
    ///   - loop: The first slide comes after the last, both ways.
    init(_ label: LocalizedStringKey, perView: Int = 1, autoplay: Duration? = nil, loop: Bool = false, @ViewBuilder content: () -> Content) {
        self.label = label
        self.perView = max(1, perView)
        self.interval = autoplay
        self.loop = loop
        self.content = content()
    }

    /// Fewer where there's no room: it's the carousel's own width that counts.
    private var columns: Int { min(perView, width >= 1024 ? 4 : width >= 768 ? 3 : width >= 448 ? 2 : 1) }

    /// How far it goes, and how it ends.
    private struct Track {
        let count: Int
        let columns: Int
        let loops: Bool

        var last: Int { max(0, count - columns) }
        /// Where it can stop.
        var stops: Int { loops ? count : last + 1 }
        /// The empty places past each end, where the slides from the other end stand in while it goes round.
        var spare: Int { loops ? columns + 1 : 0 }

        /// The slide a place stands for.
        func wrapped(_ place: Int) -> Int { loops ? ((place % count) + count) % count : min(place, last) }
    }

    var body: some View {
        Group(subviews: content) { slides in
            let track = Track(count: slides.count, columns: columns, loops: loop && slides.count > columns)
            VStack(spacing: 16) {
                ScrollViewReader { reader in
                    ScrollView(.horizontal) {
                        HStack(alignment: .top, spacing: Self.spacing) {
                            ForEach(-track.spare..<slides.count + track.spare, id: \.self) { place in
                                if (0..<slides.count).contains(place) {
                                    slides[place]
                                        .containerRelativeFrame(.horizontal, count: columns, spacing: Self.spacing)
                                        .modifier(GoRound(count: track.loops ? slides.count : 0, columns: columns, spacing: Self.spacing))
                                        .id(place)
                                        .accessibilityElement(children: .contain)
                                        .accessibilityLabel(Text("\(place + 1) of \(slides.count)"))
                                        // Only what's on show, so VoiceOver steps to the next with the arrows or a scroll.
                                        .accessibilityHidden(!shows(place, track))
                                } else {
                                    Color.clear
                                        .containerRelativeFrame(.horizontal, count: columns, spacing: Self.spacing)
                                        .frame(height: 1)
                                        .id(place)
                                        .accessibilityHidden(true)
                                }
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
                        at = track.loops ? place - CGFloat(track.spare) : min(max(0, place), CGFloat(track.last))
                    }
                    .onScrollPhaseChange { _, phase in
                        touching = phase != .idle
                        if phase == .idle { land(track) }
                    }
                    .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
                    // SwiftUI opens the row at its very start, and loses the place when its slides change width, as the phone turns.
                    .onScrollGeometryChange(for: [CGFloat].self) { [$0.containerSize.width, $0.contentSize.width] } action: { _, _ in
                        reader.scrollTo(page ?? 0, anchor: .leading)
                    }
                    .accessibilityScrollAction { edge in
                        if edge == .trailing { go(1, track) } else if edge == .leading { go(-1, track) }
                    }
                }
                if track.last > 0 { controls(track) }
            }
            .task(id: Playing(on: plays && !paused && !touching, page: current(track))) { await play(track) }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private struct Playing: Equatable {
        let on: Bool
        let page: Int
    }

    private var plays: Bool { interval != nil && !reduceMotion && !voiceOver }

    private func current(_ track: Track) -> Int { track.wrapped(page ?? 0) }

    private func shows(_ slide: Int, _ track: Track) -> Bool {
        let first = current(track)
        return track.loops ? track.wrapped(slide - first) < columns : slide >= first && slide < first + columns
    }

    private func go(_ by: Int, _ track: Track) {
        // Pressed again before it has landed, it can be one past the end already, and there's room for one more.
        show(track.loops ? min(track.count + 1, max(-2, (page ?? 0) + by)) : min(track.last, max(0, current(track) + by)), track)
    }

    private func show(_ next: Int, _ track: Track) {
        spent = 0
        // With nothing moving, there's no going round to see.
        withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.4)) { page = reduceMotion ? track.wrapped(next) : next }
    }

    /// Gone round, it swaps the empty place it's on for the real one, which looks the same.
    private func land(_ track: Track) {
        guard track.loops, let page, !(0..<track.count).contains(page) else { return }
        var still = Transaction()
        still.disablesAnimations = true
        withTransaction(still) { self.page = track.wrapped(page) }
    }

    private func play(_ track: Track) async {
        guard plays, !paused, !touching, track.last > 0, let interval else { return }
        let seconds = Double(interval.components.seconds) + Double(interval.components.attoseconds) / 1e18
        // It picks up where it was paused.
        let start = Date.now.addingTimeInterval(-spent * seconds)
        while !Task.isCancelled {
            spent = min(1, Date.now.timeIntervalSince(start) / seconds)
            if spent >= 1 { return track.loops || current(track) < track.last ? go(1, track) : show(0, track) }
            try? await Task.sleep(for: .milliseconds(33))
        }
    }

    private func controls(_ track: Track) -> some View {
        HStack(spacing: 8) {
            Group {
                if track.stops > Self.maxDots {
                    Text("\(current(track) + 1) of \(track.stops)").ily2aFont(14, weight: .medium).monospacedDigit().foregroundStyle(theme.mutedForeground)
                } else {
                    dots(track)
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
            Button { go(-1, track) } label: { Glyph.left.icon(20).flipsForRightToLeftLayoutDirection(true) }
                .buttonStyle(StepFace(lean: reduceMotion ? 0 : -2))
                .disabled(!track.loops && current(track) == 0)
                .accessibilityLabel(Text("Previous slide"))
            Button { go(1, track) } label: { Glyph.right.icon(20).flipsForRightToLeftLayoutDirection(true) }
                .buttonStyle(StepFace(lean: reduceMotion ? 0 : 2))
                .disabled(!track.loops && current(track) >= track.last)
                .accessibilityLabel(Text("Next slide"))
        }
    }

    /// How near the marker is to a dot, from 0 on it to 1 a dot away. Going round, the last is beside the first.
    private func away(_ index: Int, _ track: Track) -> CGFloat {
        let far = abs(at - CGFloat(index))
        return min(1, track.loops ? min(far, abs(CGFloat(track.count) - far)) : far)
    }

    private func dots(_ track: Track) -> some View {
        HStack(spacing: 0) {
            ForEach(0..<track.stops, id: \.self) { index in
                Circle()
                    .fill(theme.mutedForeground)
                    // The marker covers the one it's on.
                    .opacity(away(index, track))
                    .frame(width: 6, height: 6)
                    .frame(width: 24, height: 44)
                    .contentShape(Rectangle())
                    .onTapGesture { show(index, track) }
            }
        }
        .overlay(alignment: .leading) {
            ZStack(alignment: .leading) {
                marker(at)
                if track.loops {
                    // One leaves past the last dot as the other comes in before the first.
                    marker(at - CGFloat(track.count))
                    marker(at + CGFloat(track.count))
                }
            }
            .frame(width: CGFloat(track.stops) * 24, alignment: .leading)
            .clipped()
            .allowsHitTesting(false)
        }
    }

    private func marker(_ place: CGFloat) -> some View {
        Capsule()
            .fill(plays ? theme.line : theme.primary)
            .overlay(alignment: .leading) {
                // Playing, it fills as the slide's time goes by.
                if plays { Rectangle().fill(theme.primary).frame(width: 20 * spent) }
            }
            .clipShape(Capsule())
            .frame(width: 20, height: 6)
            .offset(x: 2 + place * 24)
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

/// Past an end, each slide is drawn where the next round would have it. Drawn only: its place in the row stays.
private struct GoRound: ViewModifier {
    @Environment(\.layoutDirection) private var direction
    /// 0 when it doesn't go round.
    let count: Int
    let columns: Int
    let spacing: CGFloat

    func body(content: Content) -> some View {
        let round = CGFloat(count), show = CGFloat(columns), gap = spacing, forward = direction == .leftToRight
        content.visualEffect { slide, place in
            let step = place.size.width + gap
            let left = place.frame(in: .scrollView(axis: .horizontal)).minX / step
            // How many slides past the first one on show.
            let at = forward ? left : show - 1 - left
            let turns: CGFloat = round == 0 ? 0 : at < -0.999 ? 1 : at > round - 0.999 ? -1 : 0
            return slide.offset(x: turns * round * step * (forward ? 1 : -1))
        }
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
