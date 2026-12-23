import SwiftUI

/// A log of messages that follows its end, and lets go when you scroll up to read. Give it the room it can have,
/// with the Prompt input under it.
struct Conversation<Content: View>: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.ily2aTheme) private var theme
    @State private var place = ScrollPosition(edge: .bottom)
    @State private var atEnd = true
    @State private var following = true
    @State private var unseen = false

    private let label: LocalizedStringKey
    private let sent: Int
    private let content: Content

    /// - Parameters:
    ///   - label: What VoiceOver calls it.
    ///   - sent: How many messages you've sent. When it goes up, yours comes into view, wherever you had scrolled to.
    init(_ label: LocalizedStringKey = "Conversation", sent: Int = 0, @ViewBuilder content: () -> Content) {
        self.label = label
        self.sent = sent
        self.content = content()
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 32) { content }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 16)
                .padding(.vertical, 24)
        }
        .scrollPosition($place)
        .defaultScrollAnchor(.bottom, for: .initialOffset)
        .defaultScrollAnchor(.top, for: .alignment)
        .scrollDismissesKeyboard(.interactively)
        .onScrollGeometryChange(for: ScrollEnd.self) { view in
            ScrollEnd(height: view.contentSize.height, view: view.containerSize.height, left: view.contentSize.height + view.contentInsets.bottom - view.visibleRect.maxY)
        } action: { before, now in
            atEnd = now.left < 24
            if atEnd { unseen = false }
            guard now.height > before.height || now.view != before.view else { return }
            // Something arrived, or the keyboard came up.
            if following { place.scrollTo(edge: .bottom) } else if now.height > before.height { unseen = true }
        }
        .onScrollPhaseChange { _, phase, _ in
            // Only a finger lets go of the end, or takes hold of it again.
            switch phase {
            case .tracking, .interacting: following = false
            case .idle: following = atEnd
            default: break
            }
        }
        .onChange(of: sent) { before, now in
            if now > before { toEnd() }
        }
        // Messages fade at the edges as they scroll out.
        .mask {
            VStack(spacing: 0) {
                LinearGradient(colors: [.clear, .black], startPoint: .top, endPoint: .bottom).frame(height: 20)
                Color.black
                LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom).frame(height: 20)
            }
        }
        .overlay(alignment: .bottom) { jump }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private func toEnd() {
        following = true
        unseen = false
        withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.4)) { place.scrollTo(edge: .bottom) }
    }

    private var jump: some View {
        let away = !atEnd && !following
        return Button(action: toEnd) { Glyph("M12 18.5V5M18 13L12 19L6 13").icon(18) }
            // Solid, since it sits over words.
            .buttonStyle(.ily2a(.surface, size: .iconSm))
            .clipShape(Circle())
            .overlay { Circle().strokeBorder(theme.border) }
            .overlay(alignment: .topTrailing) { if unseen { ChatLight() } }
            .accessibilityLabel(unseen ? Text("Jump to latest, new messages") : Text("Jump to latest"))
            .padding(.bottom, 16)
            .scaleEffect(away || reduceMotion ? 1 : 0.95)
            .offset(y: away || reduceMotion ? 0 : 8)
            .opacity(away ? 1 : 0)
            .allowsHitTesting(away)
            .accessibilityHidden(!away)
            // Quicker out than in.
            .animation(.timingCurve(0.23, 1, 0.32, 1, duration: away ? 0.2 : 0.15), value: away)
    }
}

private nonisolated struct ScrollEnd: Equatable {
    let height: CGFloat
    let view: CGFloat
    let left: CGFloat
}
