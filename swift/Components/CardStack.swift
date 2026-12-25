import SwiftUI

/// Which way a card went.
nonisolated enum CardSide: Sendable { case left, right }

/// Cards in a pile. Swipe the top one away and the next comes up; round and round, or until there are none.
///
///     CardStack("What people say", items: quotes) { quote in
///         QuoteCard(quote)
///     }
struct CardStack<Item: Identifiable, Card: View>: View {
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.layoutDirection) private var direction
    /// How many have gone.
    @State private var gone = 0
    /// How far the top one is from its place.
    @State private var travel: CGFloat = 0
    @State private var leaving = false
    /// The one that just went back under the pile. It fades in there.
    @State private var fresh: Item.ID?
    @State private var width: CGFloat = 0

    private let label: LocalizedStringKey
    private let items: [Item]
    private let loops: Bool
    private let names: (left: LocalizedStringKey, right: LocalizedStringKey)
    private let card: (Item) -> Card
    private let onSwipe: ((Item, CardSide) -> Void)?

    /// - Parameters:
    ///   - label: Names the pile for VoiceOver.
    ///   - loops: A card you swipe goes back under the pile. Without it, it's gone.
    ///   - names: What a swipe to each side means, like "Skip" and "Keep". VoiceOver offers them as actions.
    ///   - card: One card, all of the same size. Words and pictures: VoiceOver reads it whole, so it can't reach a button in it.
    ///   - onSwipe: Runs when a card has gone.
    init(
        _ label: LocalizedStringKey, items: [Item], loops: Bool = true,
        names: (left: LocalizedStringKey, right: LocalizedStringKey) = ("Swipe left", "Swipe right"),
        @ViewBuilder card: @escaping (Item) -> Card, onSwipe: ((Item, CardSide) -> Void)? = nil
    ) {
        self.label = label
        self.items = items
        self.loops = loops
        self.names = names
        self.card = card
        self.onSwipe = onSwipe
    }

    private struct Placed: Identifiable {
        let depth: Int
        let item: Item
        var id: Item.ID { item.id }
    }

    private static var threshold: CGFloat { 100 }

    /// The top one, two behind it, and one more on its way up.
    private var pile: [Placed] {
        guard !items.isEmpty else { return [] }
        let left = loops ? items.count : max(0, items.count - gone)
        return (0..<min(4, left)).map { depth in Placed(depth: depth, item: items[(gone + depth) % items.count]) }
    }

    var body: some View {
        let near = min(1, travel.magnitude / Self.threshold)
        ZStack {
            ForEach(pile) { placed in
                let depth = placed.depth, item = placed.item
                // As the top one leaves, the others come up.
                let place = CGFloat(depth) - (depth > 0 ? near : 0)
                let isTop = depth == 0
                card(item)
                    .environment(\.layoutDirection, direction)
                    .frame(maxWidth: .infinity)
                    .scaleEffect(1 - 0.05 * place, anchor: .bottom)
                    .offset(x: isTop && !(reduceMotion && leaving) ? travel : 0, y: 12 * place)
                    .rotationEffect(.degrees(isTop && !reduceMotion ? Double(travel / 24) : 0), anchor: .bottom)
                    .opacity(isTop ? (leaving && reduceMotion ? 0 : 1) : fresh == item.id ? 0 : Double(min(1, max(0, 3 - place))))
                    .zIndex(-Double(depth))
                    .allowsHitTesting(isTop)
                    .accessibilityElement(children: .combine)
                    .accessibilityValue(Text("\((gone + depth) % items.count + 1) of \(items.count)"))
                    .accessibilityActions {
                        if isTop, isEnabled {
                            Button { leave(.left) } label: { Text(names.left) }
                            Button { leave(.right) } label: { Text(names.right) }
                        }
                    }
                    .accessibilityHidden(!isTop)
            }
        }
        // Left is left for a finger, in a language that reads from the right too. The cards read as the language does.
        .environment(\.layoutDirection, .leftToRight)
        // Room for the two that show under it.
        .padding(.bottom, 24)
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        .gesture(SidewaysDrag(isEnabled: isEnabled && !pile.isEmpty) { follow($0) })
        .opacity(isEnabled ? 1 : 0.5)
        .sensoryFeedback(.impact(weight: .light), trigger: gone)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private func follow(_ step: SidewaysDrag.Step) {
        guard !leaving else { return }
        switch step {
        case .moved(let distance): travel = distance
        case .ended(let distance, let speed):
            // Where it was heading decides, if it was still going the same way.
            let heading = distance + speed * 0.15
            if heading.magnitude > Self.threshold, heading * distance > 0 {
                leave(distance < 0 ? .left : .right)
            } else {
                home()
            }
        case .cancelled: home()
        }
    }

    private func home() {
        withAnimation(reduceMotion ? nil : .spring(duration: 0.3, bounce: 0.2)) { travel = 0 }
    }

    private func leave(_ side: CardSide) {
        guard !leaving, let item = pile.first?.item else { return }
        withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) {
            leaving = true
            // Far enough for its corners to leave with it, as it turns.
            travel = (side == .left ? -1 : 1) * (width + 120)
        } completion: {
            var still = Transaction()
            still.disablesAnimations = true
            withTransaction(still) {
                gone = loops ? (gone + 1) % items.count.clamped : gone + 1
                travel = 0
                leaving = false
                fresh = loops ? item.id : nil
            }
            withAnimation(Ily2aMotion.ease) { fresh = nil }
            onSwipe?(item, side)
            AccessibilityNotification.LayoutChanged().post()
        }
    }
}

private extension Int {
    /// Never zero: the pile can be emptied while a card leaves it.
    var clamped: Int { Swift.max(1, self) }
}
