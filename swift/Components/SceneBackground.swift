import SwiftUI

extension View {
    /// The words a background keeps clear of. The scene stands under them, or beside them where there's room.
    func heroText() -> some View {
        anchorPreference(key: HeroTextKey.self, value: .bounds) { $0 }
    }

    /// A scene behind this view, drawn by one of the shaders. Under Reduce Motion it holds still.
    /// - Parameters:
    ///   - shader: The function's name in its Metal file.
    ///   - density: Pixels drawn for a point. A scene that's heavy to draw takes fewer than the screen has.
    ///   - extra: What only this shader reads.
    ///   - place: Where the subject stands, its size, and the horizon, as the shader reads them.
    func sceneBackground(
        _ shader: String, paused: Bool = false, density: CGFloat = 1.5, extra: [Shader.Argument] = [], place: @escaping (SceneLayout) -> ScenePlace
    ) -> some View {
        backgroundPreferenceValue(HeroTextKey.self) { anchor in
            GeometryReader { proxy in
                SceneView(shader: shader, size: proxy.size, text: anchor.map { proxy[$0] }, paused: paused, density: density, extra: extra, place: place)
            }
            .ignoresSafeArea()
        }
    }
}

nonisolated struct ScenePlace: Sendable {
    var x: CGFloat
    var y: CGFloat
    var size: CGFloat
    var horizon: CGFloat

    init(_ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ horizon: CGFloat) {
        (self.x, self.y, self.size, self.horizon) = (x, y, size, horizon)
    }
}

/// The view in units of its height, from its centre, y up.
nonisolated struct SceneLayout: Sendable {
    /// Half its width.
    let half: CGFloat
    /// Where the words end, and the room right of them.
    let right: CGFloat
    let room: CGFloat
    /// Whether that room is enough to stand in.
    let beside: Bool
    /// The free strip under the words.
    let under: CGFloat
    /// The words' box: left, bottom, right, top. Far away when there are none.
    let words: (left: CGFloat, bottom: CGFloat, right: CGFloat, top: CGFloat)
    let hasWords: Bool

    init(size: CGSize, text: CGRect?) {
        half = size.width / size.height / 2
        hasWords = text != nil
        guard let text else {
            // The subject takes about the middle, and nothing is held back.
            right = -min(0.3, half * 0.6)
            room = half - right
            beside = true
            under = 1
            words = (-9, -9, -9, -9)
            return
        }
        let x = { (value: CGFloat) in (value - size.width / 2) / size.height }
        let y = { (value: CGFloat) in (size.height / 2 - value) / size.height }
        words = (x(text.minX), y(text.maxY), x(text.maxX), y(text.minY))
        right = words.right
        room = (size.width - text.maxX) / size.height
        beside = size.width - text.maxX >= 150
        under = (size.height - text.maxY) / size.height
    }
}

private nonisolated struct HeroTextKey: PreferenceKey {
    static var defaultValue: Anchor<CGRect>? { nil }

    static func reduce(value: inout Anchor<CGRect>?, nextValue: () -> Anchor<CGRect>?) {
        value = value ?? nextValue()
    }
}

private struct SceneView: View {
    @Environment(\.self) private var environment
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.displayScale) private var displayScale
    @Environment(\.scenePhase) private var phase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var start = Date.now
    @State private var frozen: TimeInterval?

    let shader: String
    let size: CGSize
    let text: CGRect?
    let paused: Bool
    let density: CGFloat
    let extra: [Shader.Argument]
    let place: (SceneLayout) -> ScenePlace

    /// The moment shown when the scene holds still.
    private static let still: TimeInterval = 6
    private static let opening: TimeInterval = 2.4

    private var isStill: Bool { paused || reduceMotion }

    var body: some View {
        if size.width > 0, size.height > 0 {
            TimelineView(.animation(minimumInterval: 1 / 60, paused: isStill || phase == .background)) { context in
                let elapsed = isStill ? frozen ?? Self.still : max(0, context.date.timeIntervalSince(start))
                // Drawn smaller, then stretched to the screen, when it's lighter than the screen's own pixels.
                let shrink = min(1, density / displayScale)
                let drawn = CGSize(width: size.width * shrink, height: size.height * shrink)
                if shrink < 1 {
                    Rectangle()
                        .fill(theme.background)
                        .colorEffect(effect(at: elapsed, drawn, shrink))
                        .frame(width: drawn.width, height: drawn.height)
                        .drawingGroup(opaque: true)
                        .scaleEffect(1 / shrink, anchor: .topLeading)
                        .frame(width: size.width, height: size.height, alignment: .topLeading)
                } else {
                    Rectangle()
                        .fill(theme.background)
                        .colorEffect(effect(at: elapsed, size, 1))
                }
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

    private func effect(at time: TimeInterval, _ drawn: CGSize, _ shrink: CGFloat) -> Shader {
        let open = 1 - pow(1 - min(time / Self.opening, 1), 3)
        let layout = SceneLayout(size: size, text: text)
        let place = place(layout)
        let words = layout.words
        let arguments: [Shader.Argument] = [
            .float2(drawn),
            // Pixels in one of its points, and in one of the screen's.
            .float2(displayScale, displayScale * shrink),
            .float(time), .float(open),
            .float4(words.left, words.bottom, words.right, words.top),
            .float4(place.x, place.y, place.size, place.horizon),
        ]
        return Shader(function: ShaderFunction(library: .default, name: shader), arguments: arguments + theme.scene(in: environment).map { .color($0) } + extra)
    }
}

private extension Ily2aTheme {
    /// Seven colours from the darkest to the lightest. ily2a's own with its amethyst, or made from your primary.
    func scene(in environment: EnvironmentValues) -> [Color] {
        if isAmethyst {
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
