import SwiftUI

/// Code, terminal output, or a tool's result, with a title and a copy button.
struct CodeBlock: View {
    @Environment(\.ily2aTheme) private var theme
    @ScaledMetric(relativeTo: .callout) private var lineHeight: CGFloat = 24

    private let code: String
    private let title: String?
    private let highlighted: AttributedString?
    private let lineNumbers: Bool
    private let prompt: String?
    private let wrap: Bool
    private let maxLines: Int?
    private let copyLabel: LocalizedStringKey

    /// - Parameters:
    ///   - code: What the copy button copies, and what shows without `highlighted`.
    ///   - title: A file name, "Terminal", or a tool's name, above the code.
    ///   - highlighted: The same code in your highlighter's colours.
    ///   - lineNumbers: Numbers every line.
    ///   - prompt: Shown before every line, like "$" for a terminal. It's left out of the copy.
    ///   - wrap: Long lines wrap, instead of scrolling sideways.
    ///   - maxLines: How many lines show before it scrolls.
    init(
        _ code: String, title: String? = nil, highlighted: AttributedString? = nil, lineNumbers: Bool = false, prompt: String? = nil,
        wrap: Bool = false, maxLines: Int? = nil, copyLabel: LocalizedStringKey = "Copy code"
    ) {
        self.code = code
        self.title = title
        self.highlighted = highlighted
        self.lineNumbers = lineNumbers
        self.prompt = prompt
        self.wrap = wrap
        self.maxLines = maxLines
        self.copyLabel = copyLabel
    }

    var body: some View {
        CodePanel(name: title, copies: code, copyLabel: copyLabel, wrap: wrap, maxLines: maxLines, title: title.map { Text(verbatim: $0).lineLimit(1) }) { text }
    }

    private var text: some View {
        let lines = (highlighted ?? AttributedString(code)).codeLines
        return VStack(alignment: .leading, spacing: 0) {
            ForEach(lines.indices, id: \.self) { index in
                HStack(alignment: .firstTextBaseline, spacing: lineNumbers ? 16 : 8) {
                    if lineNumbers {
                        // As wide as the last number, so they line up on the right.
                        Text(verbatim: "\(lines.count)").hidden().overlay(alignment: .trailing) { Text(verbatim: "\(index + 1)").fixedSize() }
                            .foregroundStyle(theme.mutedForeground)
                    } else if let prompt, !lines[index].characters.isEmpty {
                        Text(verbatim: prompt).foregroundStyle(theme.mutedForeground)
                    }
                    // An empty line keeps its height.
                    Text(lines[index].characters.isEmpty ? AttributedString(" ") : lines[index])
                        .fixedSize(horizontal: !wrap, vertical: true)
                }
                .frame(minHeight: lineHeight)
            }
        }
        .ily2aFont(14)
        .monospaced()
        .foregroundStyle(theme.foreground)
        .padding(16)
        .padding(.trailing, title == nil ? 40 : 0)
        .frame(maxWidth: wrap ? .infinity : nil, alignment: .leading)
        // One thing to read, not a line at a time.
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(verbatim: code))
        .accessibilityAddTraits(.isStaticText)
        .accessibilityTextContentType(.sourceCode)
    }
}

/// The box a Code block and a Diff share: a title, a copy button, and what scrolls under them.
struct CodePanel<Title: View, Lines: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @ScaledMetric(relativeTo: .callout) private var lineHeight: CGFloat = 24
    @State private var height: CGFloat = 0

    private let name: String?
    private let copies: String
    private let copyLabel: LocalizedStringKey
    private let wrap: Bool
    private let maxLines: Int?
    private let title: Title?
    private let lines: Lines

    /// - Parameters:
    ///   - name: What VoiceOver calls it. Without one, it's Code.
    ///   - copies: What the copy button copies.
    init(name: String?, copies: String, copyLabel: LocalizedStringKey, wrap: Bool, maxLines: Int?, title: Title?, @ViewBuilder lines: () -> Lines) {
        self.name = name
        self.copies = copies
        self.copyLabel = copyLabel
        self.wrap = wrap
        self.maxLines = maxLines
        self.title = title
        self.lines = lines()
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        VStack(alignment: .leading, spacing: 0) {
            if let title {
                HStack(spacing: 12) {
                    title.ily2aFont(12).foregroundStyle(theme.mutedForeground).frame(maxWidth: .infinity, alignment: .leading)
                    copy
                }
                .padding(.leading, 16)
                .padding([.vertical, .trailing], 4)
                Rectangle().fill(theme.border).frame(height: 1)
            }
            scroller
        }
        .background(theme.card, in: shape)
        .clipShape(shape)
        .overlay { shape.strokeBorder(theme.border).allowsHitTesting(false) }
        .overlay(alignment: .topTrailing) { if title == nil { copy.padding(4) } }
        // Code reads from left to right in every language.
        .environment(\.layoutDirection, .leftToRight)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(name.map { Text(verbatim: $0) } ?? Text("Code"))
    }

    private var copy: some View { CopyButton(copyLabel, text: copies, iconOnly: true) }

    @ViewBuilder private var scroller: some View {
        let most = maxLines.map { CGFloat($0) * lineHeight + 32 }
        ScrollView(wrap ? .vertical : [.horizontal, .vertical]) {
            lines.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
        }
        .scrollBounceBehavior(.basedOnSize, axes: [.horizontal, .vertical])
        .defaultScrollAnchor(.topLeading)
        .frame(height: min(height, most ?? .infinity))
    }
}

nonisolated extension AttributedString {
    /// One for each line. A newline at the very end isn't one more.
    var codeLines: [AttributedString] {
        var lines: [AttributedString] = []
        var rest: AttributedSubstring = self[startIndex..<endIndex]
        while let end = rest.characters.firstIndex(where: { $0.isNewline }) {
            lines.append(AttributedString(self[rest.startIndex..<end]))
            rest = self[rest.characters.index(after: end)..<endIndex]
        }
        if !rest.characters.isEmpty || lines.isEmpty { lines.append(AttributedString(rest)) }
        return lines
    }
}
