import SwiftUI

/// Text that comes in behind a small light, once it's scrolled to. Change its `.id()` to play it again.
/// Under Reduce Motion the words are simply there. VoiceOver reads them whole either way.
struct TextReveal: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var place: CGFloat = 0
    @State private var started = false

    private let text: String
    private let delay: Double
    private let duration: Double
    private let lit: Bool

    /// - Parameters:
    ///   - delay: Seconds before the light sets off.
    ///   - duration: Seconds the light takes to cross it all. Leave it out, and it depends on the length.
    ///   - lit: The light lands as the full stop at the end, and stays lit.
    init(_ text: String, delay: Double = 0, duration: Double? = nil, lit: Bool = false) {
        self.text = text
        self.delay = delay
        // 26ms a letter, and never more than 1.8 seconds.
        self.duration = duration ?? min(Double(text.count) * 0.026, 1.8)
        self.lit = lit
    }

    var body: some View {
        let count = CGFloat(text.count)
        // The letters cool for a while after the light has passed.
        let end = count + RevealRenderer.trail
        Text(verbatim: text)
            .textRenderer(RevealRenderer(place: reduceMotion ? end : place, count: count, lit: lit, light: theme.primary, glow: theme.glow))
            .onScrollVisibilityChange(threshold: 0.4) { visible in
                guard visible, !started else { return }
                started = true
                let whole = duration * Double(end / max(1, count))
                withAnimation(.linear(duration: whole).delay(delay)) { place = end }
            }
    }
}

private nonisolated struct RevealRenderer: TextRenderer, Animatable {
    static let trail: CGFloat = 20

    /// The letter the light is at.
    var place: CGFloat
    let count: CGFloat
    let lit: Bool
    let light: Color
    let glow: Color

    var animatableData: CGFloat {
        get { place }
        set { place = newValue }
    }

    var displayPadding: EdgeInsets { EdgeInsets(top: 16, leading: 16, bottom: 16, trailing: 16) }

    func draw(layout: Text.Layout, in context: inout GraphicsContext) {
        var index: CGFloat = 0
        var at: CGPoint?
        var size: CGFloat = 6
        let letters = layout.reduce(0) { $0 + $1.reduce(0) { $0 + $1.count } }
        // Some letters share a glyph, so the light counts in glyphs of the same length.
        let head = place * CGFloat(letters) / max(1, count)
        for line in layout {
            for run in line {
                for glyph in run {
                    let since = head - index
                    let box = glyph.typographicBounds
                    let last = Int(index) == letters - 1
                    if since > 0 {
                        var copy = context
                        copy.opacity = min(1, since)
                        // It arrives in the light's colour, and cools to its own.
                        let warm = lit && last ? 1 : max(0, 1 - since / Self.trail)
                        copy.draw(glyph)
                        if warm > 0 {
                            var tint = context
                            tint.opacity = warm * min(1, since)
                            tint.addFilter(.shadow(color: glow, radius: 4))
                            tint.addFilter(.colorMultiply(light))
                            tint.draw(glyph)
                        }
                    }
                    if since > -1, since <= 1 {
                        at = CGPoint(x: box.rect.minX + box.rect.width * min(1, max(0, since)), y: box.rect.midY)
                        size = max(5, box.rect.height * 0.15)
                    }
                    index += 1
                }
            }
        }
        guard let at, head > 0, head < CGFloat(letters) + 1 else { return }
        var copy = context
        copy.addFilter(.shadow(color: glow, radius: size))
        copy.fill(Path(ellipseIn: CGRect(x: at.x - size / 2, y: at.y - size / 2, width: size, height: size)), with: .color(light))
    }
}
