import SwiftUI

extension View {
    /// A black hole's event horizon, drawn behind this view: a thin ring of light with the night sky bending round it.
    /// Mark the words with `heroText()`, so the ring stands under or beside them. Under Reduce Motion it holds still.
    func eventHorizonBackground(paused: Bool = false) -> some View {
        backgroundPreferenceValue(HeroTextKey.self) { anchor in
            GeometryReader { proxy in
                EventHorizon(size: proxy.size, text: anchor.map { proxy[$0] }, paused: paused)
            }
            .ignoresSafeArea()
        }
    }

    /// The words an `eventHorizonBackground()` keeps clear of.
    func heroText() -> some View {
        anchorPreference(key: HeroTextKey.self, value: .bounds) { $0 }
    }
}

private nonisolated struct HeroTextKey: PreferenceKey {
    static var defaultValue: Anchor<CGRect>? { nil }

    static func reduce(value: inout Anchor<CGRect>?, nextValue: () -> Anchor<CGRect>?) {
        value = value ?? nextValue()
    }
}

private struct EventHorizon: View {
    @Environment(\.self) private var environment
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.displayScale) private var displayScale
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var start = Date.now
    @State private var frozen: TimeInterval?

    let size: CGSize
    let text: CGRect?
    let paused: Bool

    /// The moment shown when the scene holds still.
    private static let still: TimeInterval = 6
    private static let opening: TimeInterval = 2.4

    private var isStill: Bool { paused || reduceMotion }

    var body: some View {
        if size.width > 0, size.height > 0 {
            TimelineView(.animation(minimumInterval: 1 / 60, paused: isStill)) { context in
                let elapsed = isStill ? frozen ?? Self.still : max(0, context.date.timeIntervalSince(start))
                Rectangle()
                    .fill(theme.background)
                    .colorEffect(shader(at: elapsed))
            }
            .onChange(of: isStill) { _, still in
                // It picks up where it stopped.
                if still {
                    frozen = Date.now.timeIntervalSince(start)
                } else {
                    start = Date.now.addingTimeInterval(-(frozen ?? Self.still))
                    frozen = nil
                }
            }
            .accessibilityHidden(true)
            .allowsHitTesting(false)
        }
    }

    private func shader(at time: TimeInterval) -> Shader {
        let open = 1 - pow(1 - min(time / Self.opening, 1), 3)
        let (words, place) = layout
        let colours = theme.scene(in: environment)
        return ShaderLibrary.eventHorizon(
            .float2(size), .float(displayScale), .float(time), .float(open),
            .float4(words.0, words.1, words.2, words.3),
            .float4(place.0, place.1, place.2, place.3),
            .color(colours[0]), .color(colours[1]), .color(colours[2]), .color(colours[3]),
            .color(colours[4]), .color(colours[5]), .color(colours[6])
        )
    }

    private typealias Four = (CGFloat, CGFloat, CGFloat, CGFloat)

    /// The words' box (left, bottom, right, top) and the ring's place (x, y, radius, spread),
    /// in units of the height, from the centre, y up.
    private var layout: (Four, Four) {
        let half = size.width / size.height / 2
        guard let text else {
            // No text: the ring takes the middle, and nothing is held back.
            return ((-9, -9, -9, -9), (0, 0, min(0.31, half * 0.66), max(0.5, half * 0.6)))
        }
        let x = { (value: CGFloat) in (value - size.width / 2) / size.height }
        let y = { (value: CGFloat) in (size.height / 2 - value) / size.height }
        let words = (x(text.minX), y(text.maxY), x(text.maxX), y(text.minY))
        let room = (size.width - text.maxX) / size.height
        if size.width - text.maxX >= 150 {
            return (words, (words.2 + room * 0.5, 0, min(0.31, room * 0.36), max(0.5, half * 0.6)))
        }
        let under = (size.height - text.maxY) / size.height
        return (words, (0, -0.5 + under * 0.52, min(half * 0.66, under * 0.36), half * 1.4))
    }
}

private extension Ily2aTheme {
    /// Seven colours from the darkest to the lightest. ily2a's own with its amethyst, or made from your primary.
    func scene(in environment: EnvironmentValues) -> [Color] {
        if primary == Self.amethyst {
            return [
                background,
                Color(red: 0.180, green: 0.161, blue: 0.216),
                Color(red: 0.424, green: 0.384, blue: 0.518),
                Color(red: 0.482, green: 0.349, blue: 0.843),
                primary,
                Color(red: 0.584, green: 0.671, blue: 0.729),
                Color(red: 0.965, green: 0.965, blue: 0.976),
            ]
        }
        let base = OKLCH(primary.resolve(in: environment))
        return [
            background,
            base.color(lightness: 0.29, chroma: 0.35),
            base.color(lightness: 0.52, chroma: 0.6),
            base.color(lightness: 0.56, chroma: 1),
            base.color(lightness: 0.76, chroma: 0.6),
            base.color(lightness: 0.73, chroma: 0.4, turn: -55),
            base.color(lightness: 0.97, chroma: 0.08),
        ]
    }
}

/// A colour as CSS's oklch() sees it, so the shades match the web's.
private nonisolated struct OKLCH {
    let chroma: Double
    let hue: Double

    init(_ colour: Color.Resolved) {
        let (r, g, b) = (Double(colour.linearRed), Double(colour.linearGreen), Double(colour.linearBlue))
        let l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
        let m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
        let s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
        let a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
        let bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
        chroma = hypot(a, bb)
        hue = atan2(bb, a)
    }

    func color(lightness: Double, chroma share: Double, turn degrees: Double = 0) -> Color {
        let angle = hue + degrees * .pi / 180
        let a = chroma * share * cos(angle)
        let b = chroma * share * sin(angle)
        let l = pow(lightness + 0.3963377774 * a + 0.2158037573 * b, 3)
        let m = pow(lightness - 0.1055613458 * a - 0.0638541728 * b, 3)
        let s = pow(lightness - 0.0894841775 * a - 1.2914855480 * b, 3)
        return Color(
            .sRGBLinear,
            red: min(max(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, 0), 1),
            green: min(max(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, 0), 1),
            blue: min(max(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s, 0), 1)
        )
    }
}
