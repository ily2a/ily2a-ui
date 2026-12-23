import SwiftUI

/// A log of messages that follows its end, and lets go when you scroll up to read. Give it the room it can have,
/// with the Prompt input under it.
struct Conversation<Content: View>: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.ily2aTheme) private var theme
    @State private var place: ScrollPosition
    @State private var atEnd = true
    @State private var following: Bool
    @State private var unseen = false
    /// A question of yours is at the top, or on its way there.
    @State private var pinned = false
    @State private var gliding = false
    /// How tall your last question and what's under it are, and the log itself.
    @State private var under: CGFloat = 0
    @State private var view: CGFloat = 0

    private let label: LocalizedStringKey
    private let sent: Int
    private let pinQuestion: Bool
    private let startAtEnd: Bool
    private let content: Content
    private let onFollowingChange: ((Bool) -> Void)?

    /// Over the first message, over a pinned question, and under the last message.
    private static var edge: CGFloat { 24 }

    /// - Parameters:
    ///   - label: What VoiceOver calls it.
    ///   - sent: How many messages you've sent. When it goes up, yours comes into view, wherever you had scrolled to.
    ///   - pinQuestion: Your Message goes to the top when you send it, and the answer fills in under it instead of
    ///     scrolling by.
    ///   - startAtEnd: Opens at the end, and follows it. Set it to false to open at the top.
    ///   - onFollowingChange: Runs when it starts or stops following the end.
    init(
        _ label: LocalizedStringKey = "Conversation", sent: Int = 0, pinQuestion: Bool = false, startAtEnd: Bool = true,
        @ViewBuilder content: () -> Content, onFollowingChange: ((Bool) -> Void)? = nil
    ) {
        self.label = label
        self.sent = sent
        self.pinQuestion = pinQuestion
        self.startAtEnd = startAtEnd
        self.content = content()
        self.onFollowingChange = onFollowingChange
        _place = State(initialValue: ScrollPosition(edge: startAtEnd ? .bottom : .top))
        _following = State(initialValue: startAtEnd)
    }

    /// Just enough under the answer for the end of the log to be your question at the top.
    private var room: CGFloat { pinned ? max(Self.edge, view - Self.edge - under) : Self.edge }
    /// The answer is longer than the log: it goes on below, and your question stays where it is.
    private var overflows: Bool { room <= Self.edge }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 32) { content }
                .frame(maxWidth: .infinity, alignment: .leading)
                .backgroundPreferenceValue(LastQuestionKey.self) { question in
                    GeometryReader { column in
                        let tall = question.map { column.size.height - column[$0].y } ?? 0
                        Color.clear.onChange(of: tall, initial: true) { _, tall in under = tall }
                    }
                }
                .padding(.horizontal, 16)
                .padding(.top, Self.edge)
                .padding(.bottom, room)
        }
        .scrollPosition($place)
        .defaultScrollAnchor(startAtEnd ? .bottom : .top, for: .initialOffset)
        .defaultScrollAnchor(.top, for: .alignment)
        .scrollDismissesKeyboard(.interactively)
        .onScrollGeometryChange(for: ScrollEnd.self) { view in
            ScrollEnd(height: view.contentSize.height, view: view.containerSize.height - view.contentInsets.top - view.contentInsets.bottom, left: view.contentSize.height + view.contentInsets.bottom - view.visibleRect.maxY)
        } action: { before, now in
            atEnd = now.left < 24
            view = now.view
            if atEnd { unseen = false }
            // The answer fills the room under a pinned question: nothing moves. Only a keyboard changes that.
            if pinned, gliding || !overflows {
                if now.view != before.view, following { settle(moving: false) }
                return
            }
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
            guard now > before else { return }
            guard pinQuestion else { return toEnd() }
            pinned = true
            following = true
            unseen = false
            gliding = true
            settle(moving: !reduceMotion)
        }
        .onChange(of: overflows) { _, over in
            if pinned, over { following = false }
        }
        .onChange(of: following) { _, now in onFollowingChange?(now) }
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

    /// To the end, once the new rows and the room under them have their size.
    private func settle(moving: Bool) {
        Task {
            try? await Task.sleep(for: .milliseconds(50))
            gliding = false
            withAnimation(moving ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.4) : nil) { place.scrollTo(edge: .bottom) }
        }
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
