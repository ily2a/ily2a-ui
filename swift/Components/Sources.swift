import SwiftUI

/// A page an answer comes from.
nonisolated struct Source: Hashable, Codable, Sendable {
    let title: String
    /// The page's address. Only http and https ones open.
    let url: String
    /// A line from the page, or about it.
    var description: String?
    /// Who published it. The address's domain unless you set it.
    var site: String?

    init(_ title: String, url: String, description: String? = nil, site: String? = nil) {
        self.title = title
        self.url = url
        self.description = description
        self.site = site
    }

    /// Where it goes. A model wrote the address, so it can be anything: one that could run something, or open another app, never opens.
    var link: URL? {
        guard let link = URL(string: url.trimmingCharacters(in: .whitespacesAndNewlines)), let scheme = link.scheme?.lowercased(),
              scheme == "https" || scheme == "http", let host = link.host(), !host.isEmpty
        else { return nil }
        return link
    }

    var domain: String? { link?.host().map { $0.lowercased().hasPrefix("www.") ? String($0.dropFirst(4)) : $0 } }
    fileprivate var from: String? { [site, domain].compactMap(\.self).first { !$0.isEmpty } }
}

/// A source's number. A tap opens a preview of its page, with the link in it.
struct SourceLink: View {
    @Environment(\.openURL) private var openURL
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.dynamicTypeSize) private var textSize
    @State private var isOpen = false
    /// Its link was pressed: the page opens once the preview has left.
    @State private var goes = false

    private let number: Int
    private let source: Source
    fileprivate var reach = Reach()

    /// - Parameter number: Its place in the list, from 1.
    init(_ number: Int, source: Source) {
        self.number = number
        self.source = source
    }

    var body: some View {
        let name = Text("Source \(number): \(source.title)")
        if let link = source.link {
            Button { isOpen = true } label: { SourceNumber(number: number, isOpen: isOpen) }
                .buttonStyle(NumberPress(reach: reach))
                .accessibilityLabel(name)
                .anchoredPanel(isOpen: $isOpen, width: textSize.isAccessibilitySize ? 340 : 288, scrolls: true, onClosed: go) {
                    preview(link).accessibilityElement(children: .contain).accessibilityLabel(name)
                }
        } else {
            SourceNumber(number: number).accessibilityLabel(name)
        }
    }

    private func preview(_ link: URL) -> some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 6) {
                if let from = source.from { Text(verbatim: from).ily2aFont(12).foregroundStyle(theme.mutedForeground).lineLimit(1) }
                Text(verbatim: source.title).ily2aFont(16, weight: .bold).accessibilityAddTraits(.isHeader)
                if let description = source.description {
                    Text(verbatim: description).ily2aFont(14).foregroundStyle(theme.mutedForeground).lineLimit(textSize.isAccessibilitySize ? nil : 4)
                }
            }
            Button {
                goes = true
                isOpen = false
            } label: {
                // Where it really goes. Too long for the button, it keeps its end, which says whose page it is.
                Text("Open \(source.domain ?? link.absoluteString)").lineLimit(1).truncationMode(.head)
            }
            .buttonStyle(.ily2a(.glass, size: .sm))
            .accessibilityRemoveTraits(.isButton)
            .accessibilityAddTraits(.isLink)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .foregroundStyle(theme.foreground)
    }

    private func go() {
        guard goes else { return }
        goes = false
        if let link = source.link { openURL(link) }
    }
}

/// An answer whose [1] and [2] become its sources' numbers, to tap.
struct CitedText: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.layoutDirection) private var direction

    private let text: String
    private let sources: [Source]

    /// - Parameters:
    ///   - text: The answer, with [1] where the first source belongs.
    ///   - sources: Where it comes from, in the order of their numbers.
    init(_ text: String, sources: [Source]) {
        self.text = text
        self.sources = sources
    }

    var body: some View {
        let pieces = Self.read(text, count: sources.count)
        words(pieces)
            .ily2aFont(16)
            .lineSpacing(4)
            .foregroundStyle(theme.foreground)
            .textSelection(.enabled)
            .fixedSize(horizontal: false, vertical: true)
            // The numbers are read on their own, after the words.
            .accessibilityLabel(Text(verbatim: pieces.map(\.text).joined()))
            // The words keep a clear place for each number, and its button stands on it, wherever the lines break.
            .overlayPreferenceValue(Text.LayoutKey.self) { layouts in
                GeometryReader { room in
                    let places = places(layouts, in: room)
                    ForEach(places) { place in
                        if sources.indices.contains(place.source) {
                            link(place, among: places)
                                .environment(\.layoutDirection, direction)
                                .position(x: place.box.midX, y: place.box.midY)
                        }
                    }
                }
                // The places are counted from the left, whichever side the reading starts.
                .environment(\.layoutDirection, .leftToRight)
            }
            .accessibilityElement(children: .contain)
    }

    private func words(_ pieces: [CitedPiece]) -> Text {
        // A space with next to no width of its own, that no line breaks at: a number never starts a line alone.
        func room(_ width: CGFloat) -> Text { Text(verbatim: "\u{202F}").font(.caption.scaled(by: 0.1)).kerning(width) }
        return join(pieces.enumerated().map { index, piece in
            guard let source = piece.source else { return Text(verbatim: piece.text) }
            let number = Text(verbatim: "\(source + 1)").font(.caption.weight(.medium)).monospacedDigit().foregroundStyle(.clear)
            // 2 points past the word, then the box's sides.
            return join([room(2 + SourceNumber.side), number.customAttribute(CitedPlace(piece: index, source: source)), room(SourceNumber.side)])
        })
    }

    private func join(_ parts: [Text]) -> Text {
        var all = LocalizedStringKey.StringInterpolation(literalCapacity: 0, interpolationCount: parts.count)
        for part in parts { all.appendInterpolation(part) }
        return Text(LocalizedStringKey(stringInterpolation: all))
    }

    private func places(_ layouts: Text.LayoutKey.Value, in room: GeometryProxy) -> [Place] {
        var places: [Int: Place] = [:]
        for anchored in layouts {
            let origin = room[anchored.origin]
            for line in anchored.layout {
                for run in line {
                    guard let cited = run[CitedPlace.self] else { continue }
                    let box = run.typographicBounds.rect.offsetBy(dx: origin.x, dy: origin.y).insetBy(dx: -SourceNumber.side, dy: -SourceNumber.rise)
                    places[cited.piece] = Place(id: cited.piece, source: cited.source, box: box)
                }
            }
        }
        return places.values.sorted { $0.id < $1.id }
    }

    private struct Place: Identifiable {
        let id: Int
        let source: Int
        let box: CGRect
    }

    /// It can be pressed 10 points past its edge on each side, or half the way to another number.
    private func link(_ place: Place, among places: [Place]) -> SourceLink {
        var link = SourceLink(place.source + 1, source: sources[place.source])
        link.reach = Reach(left: 10, right: 10, up: 10, down: 10)
        for other in places where other.id != place.id {
            let across = max(other.box.minX - place.box.maxX, place.box.minX - other.box.maxX)
            let along = max(other.box.minY - place.box.maxY, place.box.minY - other.box.maxY)
            if across > along {
                if other.box.midX > place.box.midX { link.reach.right = min(link.reach.right, across / 2) } else { link.reach.left = min(link.reach.left, across / 2) }
            } else {
                if other.box.midY > place.box.midY { link.reach.down = min(link.reach.down, along / 2) } else { link.reach.up = min(link.reach.up, along / 2) }
            }
        }
        return link
    }

    /// The words, and the numbers between them. One it has no source for, or not yet, stays as it was written.
    private static func read(_ text: String, count: Int) -> [CitedPiece] {
        // While the answer is being written, "[1" is half a number: it waits for the rest.
        let whole = text.replacing(#/\s*\[[0-9]*\z/#, with: "")
        var pieces: [CitedPiece] = []
        var at = whole.startIndex
        for match in whole.matches(of: #/[ \t]*\[([0-9]+)\]/#) {
            guard let number = Int(match.1), (1...max(1, count)).contains(number), count > 0 else { continue }
            if at < match.range.lowerBound { pieces.append(CitedPiece(text: String(whole[at..<match.range.lowerBound]))) }
            pieces.append(CitedPiece(source: number - 1))
            at = match.range.upperBound
        }
        if at < whole.endIndex { pieces.append(CitedPiece(text: String(whole[at...]))) }
        return pieces
    }
}

private nonisolated struct CitedPiece {
    var text = ""
    var source: Int?
}

private nonisolated struct CitedPlace: TextAttribute {
    let piece: Int
    let source: Int
}

/// Every source under the answer, folded into one line. Each one opens its page.
struct SourceList: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var isOpen: Bool

    private let sources: [Source]
    private let title: LocalizedStringKey

    /// - Parameters:
    ///   - title: The line it folds into. It counts them unless you set it.
    ///   - open: Starts open.
    init(_ sources: [Source], title: LocalizedStringKey? = nil, open: Bool = false) {
        self.sources = sources
        self.title = title ?? (sources.count == 1 ? "1 source" : "\(sources.count) sources")
        _isOpen = State(initialValue: open)
    }

    var body: some View {
        if !sources.isEmpty {
            VStack(alignment: .leading, spacing: 0) {
                Button { withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { isOpen.toggle() } } label: {
                    HStack(spacing: 8) {
                        Text(title).ily2aFont(14, weight: .medium).multilineTextAlignment(.leading)
                        Glyph.down.icon(16).rotationEffect(.degrees(isOpen ? 180 : 0))
                    }
                    .foregroundStyle(theme.mutedForeground)
                    .frame(minHeight: 44)
                    .contentShape(Rectangle())
                }
                .buttonStyle(RowPress())
                .accessibilityValue(isOpen ? Text("Expanded") : Text("Collapsed"))
                if isOpen {
                    VStack(alignment: .leading, spacing: 0) {
                        ForEach(sources.indices, id: \.self) { row(sources[$0], number: $0 + 1) }
                    }
                    .transition(.opacity)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .clipped()
        }
    }

    @ViewBuilder private func row(_ source: Source, number: Int) -> some View {
        let words = HStack(alignment: .top, spacing: 12) {
            SourceNumber(number: number).padding(.top, 2)
            VStack(alignment: .leading, spacing: 0) {
                Text(verbatim: source.title).ily2aFont(14).foregroundStyle(theme.foreground)
                if let from = source.from { Text(verbatim: from).ily2aFont(12).foregroundStyle(theme.mutedForeground).lineLimit(1) }
            }
            .multilineTextAlignment(.leading)
        }
        .padding(.vertical, 6)
        .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
        .contentShape(Rectangle())
        if let link = source.link {
            Link(destination: link) { words }.buttonStyle(RowPress())
        } else {
            words.accessibilityElement(children: .combine)
        }
    }
}

/// A number in its small box.
private struct SourceNumber: View {
    /// The room round the number, in its box.
    static var side: CGFloat { 6 }
    static var rise: CGFloat { 1 }

    @Environment(\.ily2aTheme) private var theme
    let number: Int
    var isOpen = false

    var body: some View {
        Text(verbatim: "\(number)")
            .ily2aFont(12, weight: .medium)
            .monospacedDigit()
            .fixedSize()
            .foregroundStyle(isOpen ? theme.primaryForeground : theme.foreground)
            .padding(.horizontal, Self.side)
            .padding(.vertical, Self.rise)
            .background(isOpen ? theme.primary : theme.message, in: RoundedRectangle(cornerRadius: theme.radius - 2))
    }
}

private struct NumberPress: ButtonStyle {
    let reach: Reach

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.7 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
            .contentShape(reach)
    }
}

/// A number is bigger to press than it looks: this much more, on each side.
private nonisolated struct Reach: Shape {
    var left: CGFloat = 3
    var right: CGFloat = 3
    var up: CGFloat = 10
    var down: CGFloat = 10

    /// Left and right are the screen's, in every language.
    var layoutDirectionBehavior: LayoutDirectionBehavior { .fixed }

    func path(in rect: CGRect) -> Path {
        Path(CGRect(x: rect.minX - left, y: rect.minY - up, width: left + rect.width + right, height: up + rect.height + down))
    }
}

private struct RowPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.7 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}
