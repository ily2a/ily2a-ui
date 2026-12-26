import SwiftUI

/// What changed in a file, from its two versions or from a patch. What's new is lit, what's gone is quiet, and the
/// lines that stayed the same fold: `Diff(before: old, after: new, title: "Greeting.swift")`.
struct Diff: View {
    @Environment(\.ily2aTheme) private var theme
    @ScaledMetric(relativeTo: .callout) private var lineHeight: CGFloat = 24
    @AccessibilityFocusState private var spoken: Int?
    @State private var reader = DiffReader()
    @State private var opened: Set<Int> = []
    @State private var width: CGFloat = 0

    private let source: DiffSource
    private let title: String?
    private let highlighted: AttributedString?
    private let context: Int
    private let wrap: Bool
    private let maxLines: Int?
    private let copyLabel: LocalizedStringKey
    private let emptyLabel: LocalizedStringKey

    /// - Parameters:
    ///   - before: The file as it was. Empty for a new one.
    ///   - after: The file as it is now. The copy button copies this one.
    ///   - title: The file's name. The count of lines added and removed goes beside it.
    ///   - highlighted: `after` in your highlighter's colours. What was removed stays plain.
    ///   - context: How many unchanged lines stay in view round a change. The rest fold.
    ///   - wrap: Long lines wrap, instead of scrolling sideways.
    ///   - maxLines: How many lines show before it scrolls.
    ///   - emptyLabel: What it says when both versions are the same.
    init(
        before: String, after: String, title: String? = nil, highlighted: AttributedString? = nil, context: Int = 3, wrap: Bool = false,
        maxLines: Int? = nil, copyLabel: LocalizedStringKey = "Copy the new version", emptyLabel: LocalizedStringKey = "No lines changed"
    ) {
        self.source = .versions(before: before, after: after)
        self.title = title
        self.highlighted = highlighted
        self.context = max(0, context)
        self.wrap = wrap
        self.maxLines = maxLines
        self.copyLabel = copyLabel
        self.emptyLabel = emptyLabel
    }

    /// - Parameters:
    ///   - patch: One file's patch, as git writes it. The copy button copies it.
    ///   - title: The file's name. Without one, the patch's own.
    ///   - emptyLabel: What it says when no line changed, as when the patch only renames the file.
    init(
        patch: String, title: String? = nil, wrap: Bool = false, maxLines: Int? = nil,
        copyLabel: LocalizedStringKey = "Copy the patch", emptyLabel: LocalizedStringKey = "No lines changed"
    ) {
        self.source = .patch(patch)
        self.title = title
        self.highlighted = nil
        self.context = 0
        self.wrap = wrap
        self.maxLines = maxLines
        self.copyLabel = copyLabel
        self.emptyLabel = emptyLabel
    }

    var body: some View {
        let reading = reader.read(source)
        let all = reading.hunks.flatMap(\.lines)
        let added = all.count(where: { $0.kind == .added }), removed = all.count(where: { $0.kind == .removed })
        let name = title ?? reading.file
        let digits = String(repeating: "0", count: String(all.map(\.number).max() ?? 1).count)
        CodePanel(name: name, copies: source.copied, copyLabel: copyLabel, wrap: wrap, maxLines: maxLines, title: heading(name, added, removed)) {
            VStack(alignment: .leading, spacing: 0) {
                // The lines are as wide as the widest, and never narrower than the box.
                if !wrap { Color.clear.frame(width: width, height: 0) }
                if added + removed == 0 {
                    Text(emptyLabel).ily2aFont(12).foregroundStyle(theme.mutedForeground).padding(.horizontal, 16)
                } else if case .patch = source {
                    hunks(reading.hunks, digits)
                } else {
                    file(all, digits)
                }
            }
            .padding(.vertical, 16)
            .frame(maxWidth: wrap ? .infinity : nil, alignment: .leading)
            .fixedSize(horizontal: !wrap, vertical: true)
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        // Another file, another set of folds.
        .onChange(of: source) { opened = [] }
    }

    private func heading(_ name: String?, _ added: Int, _ removed: Int) -> some View {
        HStack(spacing: 8) {
            if let name { Text(verbatim: name).lineLimit(1).truncationMode(.middle) }
            HStack(spacing: 8) {
                Text(verbatim: "+\(added)").foregroundStyle(theme.foreground)
                Text(verbatim: "−\(removed)")
            }
            .monospacedDigit()
            .fixedSize()
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(Text("Added \(added), Removed \(removed)"))
            .accessibilityAddTraits(.isStaticText)
        }
    }

    // MARK: Two versions

    @ViewBuilder private func file(_ lines: [DiffLine], _ digits: String) -> some View {
        let shades = colours(for: lines)
        ForEach(DiffPart.fold(lines, context: context)) { part in
            if part.folded, !opened.contains(part.id) {
                Button { open(part) } label: {
                    fold(part.lines.count, opens: true)
                }
                .buttonStyle(FoldPress())
                .padding(.top, part.id == 0 ? 0 : 4)
                .padding(.bottom, part.id + part.lines.count == lines.count ? 0 : 4)
            } else {
                let rows = VStack(alignment: .leading, spacing: 0) {
                    ForEach(part.lines.indices, id: \.self) { index in
                        let line = part.lines[index]
                        row(line, digits, line.kind == .removed ? nil : shades?[line.number - 1])
                            .accessibilityFocused($spoken, equals: part.id + index)
                    }
                }
                if part.folded { rows.modifier(FadeIn()) } else { rows }
            }
        }
    }

    private func open(_ part: DiffPart) {
        opened.insert(part.id)
        // The button is gone, so VoiceOver goes on from the lines it opened.
        spoken = part.id
    }

    /// The highlighter's lines, once they're the same words as the new version. While it still works on another one, the code is plain.
    private func colours(for lines: [DiffLine]) -> [AttributedString]? {
        guard let coloured = highlighted?.codeLines else { return nil }
        let now = lines.filter { $0.kind != .removed }
        guard coloured.count == now.count, zip(coloured, now).allSatisfy({ String($0.characters) == $1.text }) else { return nil }
        return coloured
    }

    // MARK: A patch

    private func hunks(_ hunks: [DiffHunk], _ digits: String) -> some View {
        ForEach(hunks.indices, id: \.self) { index in
            // A patch doesn't carry these lines, so there's nothing to open.
            if hunks[index].before > 0 {
                fold(hunks[index].before, opens: false).padding(.top, index == 0 ? 0 : 4).padding(.bottom, 4)
            }
            ForEach(hunks[index].lines.indices, id: \.self) { row(hunks[index].lines[$0], digits, nil) }
        }
    }

    // MARK: Lines

    private func fold(_ count: Int, opens: Bool) -> some View {
        HStack(spacing: 8) {
            if opens { Glyph("M18 10L12 4.5L6 10", "M18 14L12 19.5L6 14").icon(16) }
            Text(count == 1 ? "1 unchanged line" : "\(count) unchanged lines").ily2aFont(12)
        }
        .foregroundStyle(theme.mutedForeground)
        // No wider than the box, and it stays in view while the code scrolls sideways.
        .frame(width: width > 32 ? width - 32 : nil, alignment: .leading)
        .visualEffect { words, place in words.offset(x: max(0, 16 - place.frame(in: .scrollView(axis: .horizontal)).minX)) }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(theme.glassFill, in: Rectangle())
        .contentShape(Rectangle().inset(by: -6))
    }

    private func row(_ line: DiffLine, _ digits: String, _ coloured: AttributedString?) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 0) {
            // As wide as the last number, so they line up on the right.
            Text(verbatim: digits).hidden().overlay(alignment: .trailing) { Text(verbatim: "\(line.number)").fixedSize() }
                .foregroundStyle(line.kind == .added ? theme.foreground : theme.mutedForeground)
                .padding(.trailing, 12)
            Text(verbatim: "+").hidden().overlay { Text(verbatim: line.kind == .added ? "+" : line.kind == .removed ? "−" : " ").fixedSize() }
                .padding(.trailing, 8)
            Text(words(line, coloured)).fixedSize(horizontal: !wrap, vertical: true)
        }
        .ily2aFont(14)
        .monospaced()
        .foregroundStyle(line.kind == .removed ? theme.mutedForeground : theme.foreground)
        .frame(minHeight: lineHeight)
        .padding(.horizontal, 16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(line.kind == .added ? theme.diffAdded : line.kind == .removed ? theme.diffRemoved : .clear, in: Rectangle())
        .overlay(alignment: .leading) {
            if line.kind != .same { Rectangle().fill(line.kind == .added ? theme.primary : theme.destructive).frame(width: 2) }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label(line))
        .accessibilityAddTraits(.isStaticText)
        .accessibilityTextContentType(.sourceCode)
    }

    private func label(_ line: DiffLine) -> Text {
        let words = line.text.allSatisfy(\.isWhitespace) ? Text("empty line") : Text(verbatim: line.text)
        return switch line.kind {
        case .same: words
        case .added: Text("Added: \(words)")
        case .removed: Text("Removed: \(words)")
        }
    }

    /// The line, with what changed in it marked. An empty one keeps its height.
    private func words(_ line: DiffLine, _ coloured: AttributedString?) -> AttributedString {
        guard !line.text.isEmpty else { return AttributedString(" ") }
        var words = coloured ?? AttributedString(line.text)
        if let changed = line.changed {
            let from = words.characters.index(words.startIndex, offsetBy: changed.lowerBound)
            let to = words.characters.index(from, offsetBy: changed.count)
            words[from..<to].backgroundColor = line.kind == .added ? theme.diffAddedMark : theme.diffRemovedMark
            if line.kind == .removed { words[from..<to].foregroundColor = theme.foreground }
        }
        return words
    }
}

/// A Diff's four fills. For green and red, change them here.
private nonisolated extension Ily2aTheme {
    var diffAdded: Color { primary.opacity(0.13) }
    var diffAddedMark: Color { primary.opacity(0.4) }
    var diffRemoved: Color { foreground.opacity(0.04) }
    var diffRemovedMark: Color { foreground.opacity(0.12) }
}

private nonisolated enum DiffSource: Equatable {
    case versions(before: String, after: String)
    case patch(String)

    var copied: String {
        switch self {
        case .versions(_, let after): after
        case .patch(let patch): patch
        }
    }

    /// To the byte: Swift calls two ways of writing é equal, and here they're a change.
    static func == (one: Self, other: Self) -> Bool {
        func same(_ a: String, _ b: String) -> Bool { a.utf8.elementsEqual(b.utf8) }
        return switch (one, other) {
        case (.versions(let a, let b), .versions(let c, let d)): same(a, c) && same(b, d)
        case (.patch(let a), .patch(let b)): same(a, b)
        default: false
        }
    }
}

/// Keeps what it read, so a page that redraws doesn't compare the files again.
private final class DiffReader {
    private var last: (source: DiffSource, reading: DiffReading)?

    func read(_ source: DiffSource) -> DiffReading {
        if let last, last.source == source { return last.reading }
        let reading = switch source {
        case .versions(let before, let after): DiffReading(before: before, after: after)
        case .patch(let patch): DiffReading(patch: patch)
        }
        last = (source, reading)
        return reading
    }
}

/// What's shown, or an unchanged stretch between, which folds.
private nonisolated struct DiffPart: Identifiable {
    /// Where it starts.
    let id: Int
    let folded: Bool
    var lines: [DiffLine]

    /// Fewer hidden lines than this aren't worth a press.
    private static let least = 4

    static func fold(_ lines: [DiffLine], context: Int) -> [DiffPart] {
        var near = [Bool](repeating: false, count: lines.count)
        for (at, line) in lines.enumerated() where line.kind != .same {
            for index in max(0, at - context)...min(lines.count - 1, at + context) { near[index] = true }
        }
        var parts: [DiffPart] = []
        var at = 0
        while at < lines.count {
            var end = at
            while end < lines.count, near[end] == near[at] { end += 1 }
            let folded = !near[at] && end - at >= least
            if !folded, let last = parts.last, !last.folded {
                parts[parts.count - 1].lines += lines[at..<end]
            } else {
                parts.append(DiffPart(id: at, folded: folded, lines: Array(lines[at..<end])))
            }
            at = end
        }
        return parts
    }
}

private struct FadeIn: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false

    func body(content: Content) -> some View {
        content
            .opacity(shown || reduceMotion ? 1 : 0)
            .onAppear { withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { shown = true } }
    }
}

private struct FoldPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.7 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}
