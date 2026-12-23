import SwiftUI

/// Code, terminal output, or a tool's result, with a title and a copy button.
struct CodeBlock: View {
    @Environment(\.ily2aTheme) private var theme
    @ScaledMetric(relativeTo: .callout) private var lineHeight: CGFloat = 24
    @State private var height: CGFloat = 0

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
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        VStack(alignment: .leading, spacing: 0) {
            if let title {
                HStack(spacing: 12) {
                    Text(verbatim: title).ily2aFont(12).foregroundStyle(theme.mutedForeground).lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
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
        .overlay { shape.strokeBorder(theme.border) }
        .overlay(alignment: .topTrailing) { if title == nil { copy.padding(4) } }
        // Code reads from left to right in every language.
        .environment(\.layoutDirection, .leftToRight)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(title.map { Text(verbatim: $0) } ?? Text("Code"))
    }

    private var copy: some View { CopyButton(copyLabel, text: code, iconOnly: true) }

    @ViewBuilder private var scroller: some View {
        let most = maxLines.map { CGFloat($0) * lineHeight + 32 }
        ScrollView(wrap ? .vertical : [.horizontal, .vertical]) {
            text.onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
        }
        .scrollBounceBehavior(.basedOnSize, axes: [.horizontal, .vertical])
        .defaultScrollAnchor(.topLeading)
        .frame(height: min(height, most ?? .infinity))
    }

    private var text: some View {
        let lines = lines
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
        .accessibilityTextContentType(.sourceCode)
    }

    private var lines: [AttributedString] {
        var lines: [AttributedString] = []
        let all: AttributedString = highlighted ?? AttributedString(code)
        var rest: AttributedSubstring = all[all.startIndex..<all.endIndex]
        while let end = rest.characters.firstIndex(where: { $0.isNewline }) {
            lines.append(AttributedString(all[rest.startIndex..<end]))
            rest = all[rest.characters.index(after: end)..<all.endIndex]
        }
        // A newline at the very end isn't one more line.
        if !rest.characters.isEmpty || lines.isEmpty { lines.append(AttributedString(rest)) }
        return lines
    }
}
