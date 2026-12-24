import SwiftUI

/// What a list shows when there's nothing in it yet:
///
///     EmptyState("No messages yet", icon: .inbox) {
///         Text("When someone writes to you, it lands here.")
///     } action: {
///         Button("Write one") { }.buttonStyle(.ily2a)
///     }
struct EmptyState<Content: View, Action: View>: View {
    @Environment(\.ily2aTheme) private var theme

    private let title: LocalizedStringKey
    private let icon: Glyph?
    private let content: Content
    private let action: Action

    /// - Parameters:
    ///   - title: What's missing, in a few words.
    ///   - icon: A mark above the title. VoiceOver skips it.
    ///   - content: A line or two under the title.
    ///   - action: A button: the way to start.
    init(_ title: LocalizedStringKey, icon: Glyph? = nil, @ViewBuilder content: () -> Content, @ViewBuilder action: () -> Action) {
        self.title = title
        self.icon = icon
        self.content = content()
        self.action = action()
    }

    var body: some View {
        VStack(spacing: 16) {
            if let icon { icon.icon(24).foregroundStyle(theme.mutedForeground) }
            VStack(spacing: 4) {
                Text(title).ily2aFont(16, weight: .medium).foregroundStyle(theme.foreground)
                content.ily2aFont(14).foregroundStyle(theme.mutedForeground)
            }
            .frame(maxWidth: 384)
            // Read in one go, without the button.
            .accessibilityElement(children: .combine)
            action
        }
        .multilineTextAlignment(.center)
        .padding(.horizontal, 24)
        .padding(.vertical, 40)
        .frame(maxWidth: .infinity)
    }
}

extension EmptyState where Action == EmptyView {
    init(_ title: LocalizedStringKey, icon: Glyph? = nil, @ViewBuilder content: () -> Content) {
        self.init(title, icon: icon, content: content) { EmptyView() }
    }
}

extension EmptyState where Content == EmptyView, Action == EmptyView {
    init(_ title: LocalizedStringKey, icon: Glyph? = nil) {
        self.init(title, icon: icon) { EmptyView() } action: { EmptyView() }
    }
}

nonisolated extension Glyph {
    static var inbox: Glyph {
        Glyph(
            "M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z",
            "M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5"
        )
    }
}
