import SwiftUI

/// Two pictures of the same thing, one over the other, and a line you drag between them:
///
///     Compare("The kitchen, before and after") {
///         Image("before").resizable().scaledToFit()
///     } after: {
///         Image("after").resizable().scaledToFit()
///     }
struct Compare<Before: View, After: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// How much of the first one shows, from 0 to 1.
    @State private var part: CGFloat
    /// Where the line stood when the finger came down.
    @State private var from: CGFloat?
    @State private var size = CGSize.zero

    private let label: LocalizedStringKey
    private let names: (LocalizedStringKey, LocalizedStringKey)
    private let before: Before
    private let after: After

    /// - Parameters:
    ///   - label: Says what the two pictures show.
    ///   - start: Where the line starts, from 0 to 1.
    ///   - names: Written in the corners. Each leaves when its picture is nearly covered.
    init(
        _ label: LocalizedStringKey, start: Double = 0.5, names: (LocalizedStringKey, LocalizedStringKey) = ("Before", "After"),
        @ViewBuilder before: () -> Before, @ViewBuilder after: () -> After
    ) {
        self.label = label
        self._part = State(initialValue: min(1, max(0, start)))
        self.names = names
        self.before = before()
        self.after = after()
    }

    private var x: CGFloat { part * size.width }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        after
            .overlay {
                before
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .clipped()
                    .mask(alignment: .leading) { Rectangle().frame(width: x) }
            }
            .overlay(alignment: .bottomLeading) { name(names.0, shows: part > 0.25) }
            .overlay(alignment: .bottomTrailing) { name(names.1, shows: part < 0.75) }
            .overlay(alignment: .leading) { line }
            .clipShape(shape)
            .overlay { shape.strokeBorder(theme.imageOutline).allowsHitTesting(false) }
            .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
            .contentShape(shape)
            .onTapGesture { place in
                withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { move(to: place.x) }
            }
            .gesture(SidewaysDrag(isEnabled: isEnabled) { step in
                switch step {
                case .moved(let distance):
                    let start = from ?? x
                    from = start
                    move(to: start + distance)
                case .ended, .cancelled: from = nil
                }
            })
            .opacity(isEnabled ? 1 : 0.5)
            .sensoryFeedback(.selection, trigger: part == 0 || part == 1) { _, atEnd in atEnd }
            .accessibilityHidden(true)
            // What VoiceOver gets: a value to swipe up and down, a tenth at a time.
            .overlay {
                Color.clear
                    .allowsHitTesting(false)
                    .accessibilityElement()
                    .accessibilityLabel(Text(label))
                    .accessibilityValue(Text("\(Text(names.0)), \(Double(part).formatted(.percent.precision(.fractionLength(0))))"))
                    .accessibilityAdjustableAction { direction in
                        guard isEnabled else { return }
                        part = min(1, max(0, ((part * 10).rounded() + (direction == .increment ? 1 : -1)) / 10))
                    }
            }
            // The first picture is on the left in every language.
            .environment(\.layoutDirection, .leftToRight)
    }

    private func move(to place: CGFloat) {
        if size.width > 0, isEnabled { part = min(1, max(0, place / size.width)) }
    }

    private var line: some View {
        ZStack {
            Rectangle().fill(theme.onPicture).frame(width: 2).shadow(color: theme.onPictureEdge, radius: 2)
            Self.arrows.icon(18)
                .foregroundStyle(theme.primaryForeground)
                .frame(width: 36, height: 36)
                .background { Circle().fill(theme.primary).shadow(color: theme.shadow, radius: 6, y: 2) }
                .overlay { Circle().strokeBorder(theme.onPicture, lineWidth: 2) }
                .scaleEffect(from != nil && !reduceMotion ? 1.1 : 1)
                .animation(Ily2aMotion.press, value: from != nil)
        }
        .frame(width: 36)
        .offset(x: x - 18)
    }

    private func name(_ text: LocalizedStringKey, shows: Bool) -> some View {
        Text(text)
            .ily2aFont(12, weight: .medium)
            .foregroundStyle(theme.foreground)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(theme.card, in: Capsule())
            .overlay { Capsule().strokeBorder(theme.border) }
            .dynamicTypeSize(...DynamicTypeSize.accessibility1)
            .padding(12)
            .opacity(shows ? 1 : 0)
            .animation(Ily2aMotion.ease, value: shows)
    }

    /// Two chevrons, back to back.
    private static var arrows: Glyph { Glyph("M9 7L4 12L9 17 M15 7L20 12L15 17") }
}
