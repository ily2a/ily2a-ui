import SwiftUI

/// Stars that draw themselves as your finger passes, and fill when you let go. Tapping the score you gave takes it back.
struct Rating: View {
    /// 36, 44 or 56pt tall. A score you can only read is as tall as its stars.
    enum Size {
        case sm, `default`, lg

        fileprivate var side: CGFloat { self == .sm ? 36 : self == .default ? 44 : 56 }
        fileprivate var star: CGFloat { self == .sm ? 20 : self == .default ? 28 : 36 }
    }

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.layoutDirection) private var direction
    /// The star under the finger.
    @State private var over: Int?
    /// Where the finger went down, while it slides.
    @State private var from: CGFloat?

    private let label: LocalizedStringKey
    @Binding private var value: Int
    private let score: Double?
    private let count: Int
    private let size: Size
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - value: From 1 to `count`, or 0 while there's none.
    ///   - description: A line under the stars.
    ///   - error: What's wrong. VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, value: Binding<Int>, count: Int = 5, size: Size = .default,
        description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._value = value
        self.score = nil
        self.count = count
        self.size = size
        self.description = description
        self.error = error
    }

    /// A score to read, like 4.3: the last star is filled in part.
    init(_ label: LocalizedStringKey, score: Double, count: Int = 5, size: Size = .default, description: LocalizedStringKey? = nil) {
        self.label = label
        self._value = .constant(0)
        self.score = score
        self.count = count
        self.size = size
        self.description = description
        self.error = nil
    }

    var body: some View {
        VStack(alignment: .leading, spacing: score == nil ? 4 : 8) {
            Text(label).ily2aFont(14, weight: .medium).foregroundStyle(theme.foreground).accessibilityHidden(true)
            stars
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
    }

    private var stars: some View {
        HStack(spacing: score == nil ? 0 : 4) {
            ForEach(1...max(1, count), id: \.self) { index in
                Star(index: index, fill: fill(index), preview: over != nil && over != value, invalid: error != nil)
                    .frame(width: size.star, height: size.star)
                    .frame(width: score == nil ? size.side : nil, height: score == nil ? size.side : nil)
            }
        }
        .frame(minHeight: score == nil ? 44 : nil)
        .contentShape(Rectangle())
        .onTapGesture { place in
            if score == nil, isEnabled { pick(star(at: place.x)) }
        }
        // A swipe up or down that starts here is the page's.
        .gesture(SidewaysDrag(isEnabled: isEnabled && score == nil) { step in
            switch step {
            case .moved(let distance): over = star(at: (from ?? 0) + distance)
            case .ended(let distance, _):
                pick(star(at: (from ?? 0) + distance))
                over = nil
            case .cancelled: over = nil
            }
        } began: { from = $0 })
        // The first star in line with the label.
        .padding(.leading, score == nil ? -(size.side - size.star) / 2 : 0)
        .accessibilityHidden(true)
        .overlay { spoken }
    }

    @ViewBuilder private var spoken: some View {
        let element = Color.clear
            .allowsHitTesting(false)
            .accessibilityElement()
            .accessibilityLabel(Text(label))
            .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
        if let score {
            element.accessibilityValue(Text("\(score.formatted(.number.precision(.fractionLength(0...1)))) out of \(count)"))
        } else {
            element
                .accessibilityValue(value == 0 ? Text("Not rated") : Text("\(value) out of \(count)"))
                .accessibilityAdjustableAction { direction in
                    guard isEnabled else { return }
                    switch direction {
                    case .increment: value = min(count, value + 1)
                    case .decrement: value = max(0, value - 1)
                    @unknown default: break
                    }
                }
        }
    }

    private func fill(_ index: Int) -> CGFloat {
        if let score { return min(1, max(0, score - Double(index - 1))) }
        return index <= over ?? value ? 1 : 0
    }

    private func pick(_ star: Int) { value = star == value ? 0 : star }

    private func star(at x: CGFloat) -> Int {
        let along = direction == .rightToLeft ? size.side * CGFloat(count) - x : x
        return min(count, max(1, Int(along / size.side) + 1))
    }
}

/// An outline, and a light one over it that draws itself on, then fills.
private struct Star: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    let index: Int
    let fill: CGFloat
    let preview: Bool
    let invalid: Bool

    var body: some View {
        let on = fill > 0
        GeometryReader { box in
            let line = StrokeStyle(lineWidth: 1.5 * box.size.width / 24, lineCap: .round, lineJoin: .round)
            ZStack {
                Self.shape.stroke(invalid ? theme.destructive : theme.fieldBorder, style: line)
                ZStack {
                    // Passing over only draws them. Letting go fills them, one after the other.
                    Self.shape.fill(theme.primary)
                        .opacity(!on ? 0 : preview ? 0.2 : 1)
                        .animation(ease.map { $0.delay(preview || !on ? 0 : Double(index - 1) * 0.04) }, value: preview)
                    Self.shape.trim(from: 0, to: on ? 1 : 0).stroke(theme.primary, style: line).opacity(on ? 1 : 0)
                }
                .animation(ease, value: on)
                .mask(alignment: .leading) { Rectangle().frame(width: box.size.width * (fill > 0 && fill < 1 ? fill : 1) + (fill < 1 && fill > 0 ? 0 : 4)) }
            }
        }
    }

    private var ease: Animation? { reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3) }

    /// Hugeicons' star.
    private static let shape = Glyph(
        "M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z"
    )
}
