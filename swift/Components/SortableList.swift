import SwiftUI

/// A list you put in order. Take a row by its grip, or hold it anywhere for a moment, and drag: the others glide out of
/// its way, and near the screen's edge the page scrolls along. A quick swipe still scrolls. VoiceOver moves a row with its actions.
struct SortableList<Item: Identifiable, Row: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// The row that's off its place: under the finger, or gliding home.
    @State private var moving: Item.ID?
    @State private var held = false
    /// How far the moving row is from where it started.
    @State private var drag: CGFloat = 0
    /// Where the rows would stand if it dropped now. The rows themselves keep their places until then.
    @State private var draft: [Item.ID] = []
    @State private var heights: [Item.ID: CGFloat] = [:]
    @State private var steps = 0

    private let label: LocalizedStringKey
    @Binding private var items: [Item]
    private let row: (Item) -> Row
    private let gap: CGFloat = 6

    /// - Parameters:
    ///   - label: Names the list for VoiceOver, like "Up next".
    ///   - items: In order. It changes once, when a row drops.
    ///   - row: What a row says, beside its grip. Words and pictures: VoiceOver reads the row whole, so it can't reach a button in it.
    init(_ label: LocalizedStringKey, items: Binding<[Item]>, @ViewBuilder row: @escaping (Item) -> Row) {
        self.label = label
        self._items = items
        self.row = row
    }

    private var ids: [Item.ID] { items.map(\.id) }
    private var glide: Animation? { reduceMotion ? nil : Ily2aMotion.ease }

    var body: some View {
        VStack(spacing: gap) {
            ForEach(items) { item in
                let isMoving = moving == item.id
                let isHeld = isMoving && held
                card(item, lifted: isMoving)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { heights[item.id] = $0 }
                    .offset(y: isMoving ? drag : shift(item.id))
                    // Under the finger it doesn't glide, it follows.
                    .transaction { if isHeld { $0.animation = nil } }
                    .zIndex(isMoving ? 1 : 0)
            }
        }
        .opacity(isEnabled ? 1 : 0.5)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
        .sensoryFeedback(.impact(weight: .light), trigger: held) { _, held in held }
        .sensoryFeedback(.selection, trigger: steps)
        .onChange(of: ids) { _, ids in
            // The list changed under the finger: let go.
            if moving != nil, Set(ids) != Set(draft) { settle() }
        }
    }

    private func card(_ item: Item, lifted: Bool) -> some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        let place = ids.firstIndex(of: item.id) ?? 0
        return HStack(spacing: 12) {
            Self.grip.icon(16).foregroundStyle(lifted ? theme.foreground : theme.mutedForeground)
            row(item).frame(maxWidth: .infinity, alignment: .leading)
        }
        .ily2aFont(14)
        .foregroundStyle(theme.foreground)
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .frame(minHeight: 44)
        // Lifted, the highlight goes over its card, so it stays solid as it passes the others.
        .background { shape.fill(theme.card).overlay { shape.fill(theme.itemHighlight).opacity(lifted ? 1 : 0) }.shadow(color: lifted ? theme.shadow : .clear, radius: 16, y: 8) }
        .overlay { shape.strokeBorder(theme.border) }
        .contentShape(shape)
        .gesture(Hold(seconds: 0.25, isEnabled: isEnabled, room: { room(item.id) }) { follow(item.id, $0) })
        .accessibilityElement(children: .combine)
        .accessibilityValue(Text("\(place + 1) of \(items.count)"))
        .accessibilityHint(isEnabled ? Text("Use the actions to move it.") : Text(verbatim: ""))
        .accessibilityActions {
            if isEnabled, place > 0 {
                Button("Move up") { move(item.id, to: place - 1) }
                Button("Move to top") { move(item.id, to: 0) }
            }
            if isEnabled, place < items.count - 1 {
                Button("Move down") { move(item.id, to: place + 1) }
                Button("Move to bottom") { move(item.id, to: items.count - 1) }
            }
        }
        .overlay(alignment: .leading) {
            Color.clear
                .frame(width: 44)
                .contentShape(Rectangle())
                .gesture(Hold(seconds: 0, isEnabled: isEnabled, room: { room(item.id) }) { follow(item.id, $0) })
                .accessibilityHidden(true)
        }
    }

    // MARK: Places

    /// The top of a row, with the rows in this order.
    private func top(_ id: Item.ID, in order: [Item.ID]) -> CGFloat {
        order.prefix { $0 != id }.reduce(0) { $0 + (heights[$1] ?? 44) + gap }
    }

    /// How far a row stands from its place, to make room.
    private func shift(_ id: Item.ID) -> CGFloat {
        moving == nil ? 0 : top(id, in: draft) - top(id, in: ids)
    }

    /// How far a row can go and still be in the list. The page scrolls along until then.
    private func room(_ id: Item.ID) -> ClosedRange<CGFloat>? {
        guard held, moving == id else { return nil }
        let up = top(id, in: ids)
        let last = ids.filter { $0 != id }.reduce(0) { $0 + (heights[$1] ?? 44) + gap }
        return -up...max(-up, last - up)
    }

    private func follow(_ id: Item.ID, _ step: Hold.Step) {
        switch step {
        case .began:
            guard !held else { return }
            // The last one is still gliding home: it's there now.
            if moving != nil { settle() }
            draft = ids
            drag = 0
            moving = id
            held = true
        case .moved(let distance):
            guard held, moving == id else { return }
            drag = distance
            // The place whose top is nearest to the row's own.
            let at = top(id, in: ids) + distance
            let others = ids.filter { $0 != id }
            var place = 0, y: CGFloat = 0, nearest = CGFloat.infinity
            for index in 0...others.count {
                if abs(y - at) < nearest { (place, nearest) = (index, abs(y - at)) }
                if index < others.count { y += (heights[others[index]] ?? 44) + gap }
            }
            var next = others
            next.insert(id, at: place)
            guard next != draft else { return }
            steps += 1
            withAnimation(glide) { draft = next }
        case .ended(let dropped):
            guard held, moving == id else { return }
            held = false
            guard let glide else {
                if !dropped { draft = ids }
                return settle()
            }
            withAnimation(glide) {
                if !dropped { draft = ids }
                drag = top(id, in: draft) - top(id, in: ids)
            } completion: {
                if !held, moving == id { settle() }
            }
        }
    }

    /// Everything is where it goes on screen. Now the list says so too, and nothing moves.
    private func settle() {
        var still = Transaction()
        still.disablesAnimations = true
        withTransaction(still) {
            if draft != ids, Set(draft) == Set(ids) {
                let byID = Dictionary(items.map { ($0.id, $0) }) { first, _ in first }
                items = draft.compactMap { byID[$0] }
            }
            moving = nil
            held = false
            drag = 0
        }
    }

    private func move(_ id: Item.ID, to place: Int) {
        guard moving == nil, let from = items.firstIndex(where: { $0.id == id }) else { return }
        var next = items
        next.insert(next.remove(at: from), at: place)
        withAnimation(glide) { items = next }
        AccessibilityNotification.Announcement(String(localized: "Moved to \(place + 1) of \(items.count)")).post()
    }

    // Hugeicons' grip, as on the web.
    private static var grip: Glyph {
        Glyph(
            "M16 6C16 6.55228 15.5523 7 15 7C14.4477 7 14 6.55228 14 6C14 5.44772 14.4477 5 15 5C15.5523 5 16 5.44772 16 6Z",
            "M10 6C10 6.55228 9.55228 7 9 7C8.44772 7 8 6.55228 8 6C8 5.44772 8.44772 5 9 5C9.55228 5 10 5.44772 10 6Z",
            "M16 18C16 18.5523 15.5523 19 15 19C14.4477 19 14 18.5523 14 18C14 17.4477 14.4477 17 15 17C15.5523 17 16 17.4477 16 18Z",
            "M16 12C16 12.5523 15.5523 13 15 13C14.4477 13 14 12.5523 14 12C14 11.4477 14.4477 11 15 11C15.5523 11 16 11.4477 16 12Z",
            "M10 18C10 18.5523 9.55228 19 9 19C8.44772 19 8 18.5523 8 18C8 17.4477 8.44772 17 9 17C9.55228 17 10 17.4477 10 18Z",
            "M10 12C10 12.5523 9.55228 13 9 13C8.44772 13 8 12.5523 8 12C8 11.4477 8.44772 11 9 11C9.55228 11 10 11.4477 10 12Z"
        )
    }
}

/// A finger that stays, then drags. UIKit's own: a swipe before the time is up is left to the scroll view.
private struct Hold: UIGestureRecognizerRepresentable {
    enum Step {
        case began
        /// Points down the page from where it began, with what the page scrolled since.
        case moved(CGFloat)
        case ended(dropped: Bool)
    }

    let seconds: Double
    let isEnabled: Bool
    /// How far the row can go. Nothing when another one is being dragged.
    let room: () -> ClosedRange<CGFloat>?
    let act: (Step) -> Void

    func makeCoordinator(converter: CoordinateSpaceConverter) -> EdgeScroll { EdgeScroll() }

    func makeUIGestureRecognizer(context: Context) -> UILongPressGestureRecognizer {
        let recognizer = UILongPressGestureRecognizer()
        recognizer.minimumPressDuration = seconds
        recognizer.isEnabled = isEnabled
        return recognizer
    }

    func updateUIGestureRecognizer(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        recognizer.isEnabled = isEnabled
    }

    func handleUIGestureRecognizerAction(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        let edge = context.coordinator
        // In the window: the row itself moves.
        let point = recognizer.location(in: nil)
        switch recognizer.state {
        case .began:
            act(.began)
            edge.begin(at: point, in: recognizer.view?.window, room: room) { act(.moved($0)) }
        case .changed: edge.move(to: point.y)
        case .ended:
            edge.end()
            act(.ended(dropped: true))
        case .cancelled, .failed:
            edge.end()
            act(.ended(dropped: false))
        default: break
        }
    }
}

/// Scrolls the page while the finger is near its top or its bottom, faster the nearer it is.
@MainActor private final class EdgeScroll: NSObject {
    private static let zone: CGFloat = 64
    /// Points a second, at the very edge.
    private static let speed: CGFloat = 800

    private weak var page: UIScrollView?
    private var link: CADisplayLink?
    private var start: CGFloat = 0
    private var finger: CGFloat = 0
    private var startOffset: CGFloat = 0
    private var room: () -> ClosedRange<CGFloat>? = { nil }
    private var moved: (CGFloat) -> Void = { _ in }

    private var distance: CGFloat { finger - start + (page?.contentOffset.y ?? 0) - startOffset }

    func begin(at point: CGPoint, in window: UIWindow?, room: @escaping () -> ClosedRange<CGFloat>?, moved: @escaping (CGFloat) -> Void) {
        end()
        self.room = room
        self.moved = moved
        start = point.y
        finger = point.y
        // The nearest view around the row that scrolls up and down.
        var view = window?.hitTest(point, with: nil)
        while let current = view {
            if let scroll = current as? UIScrollView, scroll.isScrollEnabled, Self.offsets(scroll).upperBound > Self.offsets(scroll).lowerBound {
                page = scroll
                break
            }
            view = current.superview
        }
        startOffset = page?.contentOffset.y ?? 0
        guard page != nil else { return }
        let link = CADisplayLink(target: self, selector: #selector(tick))
        link.add(to: .main, forMode: .common)
        self.link = link
    }

    func move(to y: CGFloat) {
        finger = y
        moved(distance)
    }

    func end() {
        link?.invalidate()
        link = nil
        page = nil
    }

    private static func offsets(_ page: UIScrollView) -> ClosedRange<CGFloat> {
        let top = -page.adjustedContentInset.top
        return top...max(top, page.contentSize.height + page.adjustedContentInset.bottom - page.bounds.height)
    }

    @objc private func tick(_ link: CADisplayLink) {
        guard let page, let limits = self.room() else { return }
        let seen = page.convert(page.bounds.inset(by: page.adjustedContentInset), to: nil)
        // Only the way the finger went: a row picked up beside an edge stays put.
        var pull: CGFloat = 0
        if finger > start, distance < limits.upperBound { pull = max(0, min(1, (finger - seen.maxY) / Self.zone + 1)) }
        if finger < start, distance > limits.lowerBound { pull = -max(0, min(1, (seen.minY - finger) / Self.zone + 1)) }
        guard pull != 0 else { return }
        let offsets = Self.offsets(page)
        let now = page.contentOffset.y
        let next = min(max(now + pull * Self.speed * (link.targetTimestamp - link.timestamp), offsets.lowerBound), offsets.upperBound)
        guard next != now else { return }
        page.contentOffset.y = next
        moved(distance)
    }
}
