import SwiftUI

/// Text that comes in behind a small light, once it's scrolled to. Change its `.id()` to play it again.
/// Under Reduce Motion the words are simply there. VoiceOver reads them whole either way.
struct TextReveal: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.layoutDirection) private var direction
    @Environment(\.multilineTextAlignment) private var alignment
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
        let side: CGFloat = alignment == .center ? 0.5 : (alignment == .leading) == (direction == .leftToRight) ? 0 : 1
        Text(verbatim: text)
            .textRenderer(RevealRenderer(place: reduceMotion ? end : place, count: count, lit: lit, light: theme.primary, glow: theme.glow, side: side))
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
    /// Where its lines stand, from 0 on the left to 1 on the right.
    let side: CGFloat

    var animatableData: CGFloat {
        get { place }
        set { place = newValue }
    }

    var displayPadding: EdgeInsets { EdgeInsets(top: 16, leading: 16, bottom: 16, trailing: 16) }

    func draw(layout: Text.Layout, in context: inout GraphicsContext) {
        // SwiftUI counts the room around the words in their width, so a line in the middle, or on the right, would be drawn past its place.
        let past = side * (displayPadding.leading + displayPadding.trailing)
        if layout.allSatisfy({ $0.typographicBounds.rect.minX > past - 1 }) { context.translateBy(x: -past, y: 0) }
        var index: CGFloat = 0
        var at: CGPoint?
        var size: CGFloat = 6
        let letters = layout.flatMap(\.letters)
        // Some letters share a glyph, so the light counts in what's drawn, over the same length.
        let head = place * CGFloat(letters.count) / max(1, count)
        for letter in letters {
            let since = head - index
            let last = Int(index) == letters.count - 1
            if since > 0 {
                var copy = context
                copy.opacity = min(1, since)
                // It arrives in the light's colour, and cools to its own.
                let warm = lit && last ? 1 : max(0, 1 - since / Self.trail)
                letter.draw(in: copy)
                if warm > 0 {
                    var tint = context
                    tint.opacity = warm * min(1, since)
                    tint.addFilter(.shadow(color: glow, radius: 4))
                    tint.addFilter(.colorMultiply(light))
                    letter.draw(in: tint)
                }
            }
            if since > -1, since <= 1 {
                let box = letter.box, across = box.width * min(1, max(0, since))
                at = CGPoint(x: letter.fromRight ? box.maxX - across : box.minX + across, y: box.midY)
                size = max(5, box.height * 0.15)
            }
            index += 1
        }
        guard let at, head > 0, head < CGFloat(letters.count) + 1 else { return }
        var copy = context
        copy.addFilter(.shadow(color: glow, radius: size))
        copy.fill(Path(ellipseIn: CGRect(x: at.x - size / 2, y: at.y - size / 2, width: size, height: size)), with: .color(light))
    }
}

/// A letter, with what's drawn apart from it: an Arabic one's dots have a glyph of their own.
private nonisolated struct Letter {
    let glyph: Text.Layout.RunSlice
    var others: [Text.Layout.RunSlice] = []
    var fromRight = false

    var box: CGRect { others.reduce(glyph.typographicBounds.rect) { $0.union($1.typographicBounds.rect) } }

    func draw(in context: GraphicsContext) {
        context.draw(glyph)
        for other in others { context.draw(other) }
    }
}

private nonisolated extension Text.Layout.Line {
    /// Its letters as they're read. The layout has its glyphs as they stand, from the left, which in Arabic is the wrong way round.
    var letters: [Letter] {
        guard contains(where: { $0.layoutDirection == .rightToLeft }) else { return flatMap { run in run.map { Letter(glyph: $0) } } }
        let standing = flatMap { run in run.map { (glyph: $0, first: $0.characterIndices.min(), fromRight: run.layoutDirection == .rightToLeft) } }
        let read = standing.sorted { one, other in
            guard let next = other.first else { return false }
            return one.first.map { $0 < next } ?? true
        }
        var letters: [Letter] = [], last: Text.Layout.CharacterIndex?
        for (glyph, first, fromRight) in read {
            if let first, first == last { letters[letters.count - 1].others.append(glyph) } else { letters.append(Letter(glyph: glyph, fromRight: fromRight)) }
            last = first
        }
        return letters
    }
}
