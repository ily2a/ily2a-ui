import SwiftUI

/// A message that stays on the page, beside what it's about. For one that comes and goes, use the toast.
/// (Not called Alert: that would replace Apple's in your app.)
struct Ily2aAlert<Action: View>: View {
    enum Kind: CaseIterable {
        case info, success, warning, error
    }

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var drawn = false

    private let title: String
    private let message: String?
    private let kind: Kind
    private let onClose: (() -> Void)?
    private let action: Action

    /// - Parameters:
    ///   - title: What happened, in a few words.
    ///   - onClose: Shows a close button. Take the alert off the page when it's called.
    ///   - action: What to do about it. Beside the text, or under it when there's no room.
    init(_ title: String, message: String? = nil, kind: Kind = .info, onClose: (() -> Void)? = nil, @ViewBuilder action: () -> Action) {
        self.title = title
        self.message = message
        self.kind = kind
        self.onClose = onClose
        self.action = action()
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        HStack(alignment: .top, spacing: 12) {
            // It draws itself on as the alert appears.
            glyph
                .trim(from: 0, to: drawn || reduceMotion ? 1 : 0)
                .stroke(ink, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
                .frame(width: 20, height: 20)
                .padding(.top, 1)
                .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32), value: drawn)
                .accessibilityHidden(true)
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 24) {
                    words.frame(minWidth: 200, maxWidth: .infinity, alignment: .leading)
                    action
                }
                VStack(alignment: .leading, spacing: 12) {
                    words
                    action
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            if let onClose {
                Button(action: onClose) {
                    Glyph.close.icon(18)
                        .foregroundStyle(theme.mutedForeground)
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(Text("Close"))
                // The cross lines up with the title; the rest of its 44pt reaches over the padding.
                .padding(-13)
                .padding(.top, 2)
            }
        }
        .padding(.vertical, 14)
        .padding(.leading, 16)
        .padding(.trailing, 14)
        .background(theme.glassFill, in: shape)
        .overlay { shape.strokeBorder(edge) }
        .onAppear {
            drawn = true
            // One that's there from the start is read in its turn. An error says so at once.
            if kind == .error { AccessibilityNotification.Announcement(title).post() }
        }
    }

    private var words: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(verbatim: title).ily2aFont(16, weight: .medium).foregroundStyle(theme.foreground)
            if let message { Text(verbatim: message).ily2aFont(14).foregroundStyle(theme.mutedForeground) }
        }
        .accessibilityElement(children: .combine)
    }

    private var glyph: Glyph {
        switch kind {
        case .info: .info
        case .success: .tick
        case .warning, .error: .warning
        }
    }

    private var ink: Color { kind == .success ? theme.primary : kind == .error ? theme.destructive : theme.foreground }

    private var edge: Color {
        switch kind {
        case .info: theme.border
        case .success: theme.primary
        case .warning: theme.borderHover
        case .error: theme.destructive
        }
    }
}

extension Ily2aAlert where Action == EmptyView {
    init(_ title: String, message: String? = nil, kind: Kind = .info, onClose: (() -> Void)? = nil) {
        self.init(title, message: message, kind: kind, onClose: onClose) { EmptyView() }
    }
}
