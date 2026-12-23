import SwiftUI

/// A file in a chat: its picture or a glyph, its name, and how far it has come.
struct Attachment: View {
    nonisolated enum Progress: Equatable, Sendable {
        /// On its way. From 0 to 1 the ring fills, and nil spins it.
        case sending(Double?)
        /// It has arrived: the ring closes into a tick.
        case sent
        /// It didn't make it, and why.
        case failed(String)
    }

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var textSize
    @State private var spinning = false

    private let name: String
    private let size: Int?
    private let description: String?
    private let image: Image?
    private let progress: Progress?
    private let onRetry: (() -> Void)?
    private let onRemove: (() -> Void)?

    /// - Parameters:
    ///   - size: In bytes.
    ///   - description: The line under the name, in place of the size.
    ///   - image: A picture of it, in place of the file glyph.
    ///   - onRemove: Shows a button that takes it away. It comes first, so it's what braces without a name mean.
    ///   - onRetry: Shows a button beside the error that tries again.
    init(_ name: String, size: Int? = nil, description: String? = nil, image: Image? = nil, progress: Progress? = nil, onRemove: (() -> Void)? = nil, onRetry: (() -> Void)? = nil) {
        self.name = name
        self.size = size
        self.description = description
        self.image = image
        self.progress = progress
        self.onRetry = onRetry
        self.onRemove = onRemove
    }

    @ViewBuilder private var retry: some View {
        if failure != nil, let onRetry {
            Button(action: onRetry) {
                Text("Try again").ily2aFont(12, weight: .bold).underline().foregroundStyle(theme.foreground).fixedSize().frame(minHeight: 44).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(Text("Try again: \(name)"))
        }
    }

    private var isSending: Bool { if case .sending = progress { true } else { false } }
    private var failure: String? { if case .failed(let why) = progress { why } else { nil } }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        // With very large text it takes the whole width, and its button goes under the words.
        let large = textSize.isAccessibilitySize
        HStack(spacing: 10) {
            tile
            VStack(alignment: .leading, spacing: 0) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(verbatim: name).ily2aFont(14, weight: .medium).foregroundStyle(theme.foreground).lineLimit(1).truncationMode(.middle)
                    if let line {
                        Text(verbatim: line)
                            .ily2aFont(12)
                            .monospacedDigit()
                            .foregroundStyle(failure == nil ? theme.mutedForeground : theme.foreground)
                    }
                }
                .accessibilityElement(children: .combine)
                if large { retry }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            if !large { retry }
            if let onRemove {
                Button(action: onRemove) {
                    Glyph.close.icon(18).foregroundStyle(theme.mutedForeground).frame(width: 44, height: 44).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(-13)
                .accessibilityLabel(Text("Remove \(name)"))
            }
        }
        .padding(6)
        .padding(.trailing, 8)
        .frame(width: large ? nil : 240)
        .frame(maxWidth: large ? .infinity : nil)
        .frame(minHeight: 48)
        .background(theme.glassFill, in: shape)
        .overlay { shape.strokeBorder(failure == nil ? theme.border : theme.destructive) }
        // The ring takes the picture's place once sending has taken a moment.
        .showsSpinner(while: isSending, $spinning)
    }

    private var line: String? {
        if let failure { return failure }
        if case .sending(let part?) = progress { return part.formatted(.percent.precision(.fractionLength(0))) }
        return description ?? size.map { Int64($0).formatted(.byteCount(style: .file)) }
    }

    private var tile: some View {
        ZStack {
            if failure != nil {
                Glyph.warning.icon(20).foregroundStyle(theme.destructive)
            } else if spinning || progress == .sent {
                ring
            } else if let image {
                image.resizable().scaledToFill()
            } else {
                Self.file.icon(20).foregroundStyle(theme.mutedForeground)
            }
        }
        .frame(width: 36, height: 36)
        .background(theme.quietFill)
        .clipShape(RoundedRectangle(cornerRadius: theme.radius - 2))
        .accessibilityHidden(true)
    }

    @ViewBuilder private var ring: some View {
        let sent = progress == .sent
        if case .sending(nil) = progress {
            Spinner(size: 20).foregroundStyle(theme.primary)
        } else {
            let part: Double = if case .sending(let part?) = progress { part } else { 1 }
            ZStack {
                Circle().stroke(theme.line, lineWidth: 2).opacity(sent ? 0 : 1)
                Circle().trim(from: 0, to: part).stroke(theme.primary, style: StrokeStyle(lineWidth: 2, lineCap: .round)).rotationEffect(.degrees(-90)).opacity(sent ? 0 : 1)
                Glyph.tick
                    .trim(from: 0, to: sent ? 1 : 0)
                    .stroke(theme.primary, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
                    .opacity(sent ? 1 : 0)
            }
            .frame(width: 18, height: 18)
            .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32), value: progress)
        }
    }

    /// Hugeicons' file-01.
    private static var file: Glyph {
        Glyph(
            "M8 7L16 7M8 11L12 11",
            "M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z"
        )
    }
}
