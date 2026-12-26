import SwiftUI

/// once: this time. always: and every time after. denied: no. expired: nobody answered, and it no longer waits.
/// It has a raw value, so you can save it with the chat.
nonisolated enum ApprovalAnswer: String, Codable, Sendable {
    case once, always, denied, expired
}

/// The assistant asks before it acts. Once it has your answer, it folds into one line:
///
///     Approval("Install Motion?", alwaysLabel: "Always allow npm install") {
///         CodeBlock("npm install motion", prompt: "$")
///     } onAnswer: { answer in
///         try await send(answer)
///     }
struct Approval<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// How tall the question's capitals are.
    @ScaledMetric(relativeTo: .callout) private var capital: CGFloat = 11.3
    @AccessibilityFocusState private var onOutcome: Bool
    @State private var given: ApprovalAnswer?
    @State private var sending: ApprovalAnswer?
    @State private var failed = false
    @State private var isOpen = false
    /// It asked out loud. It comes back when its page does, and it's still the same question.
    @State private var said = false

    private let title: String
    private let description: String?
    private let answer: ApprovalAnswer?
    private let destructive: Bool
    private let alwaysLabel: LocalizedStringKey?
    private let allowLabel: LocalizedStringKey
    private let denyLabel: LocalizedStringKey
    private let answerLabels: [ApprovalAnswer: LocalizedStringKey]
    private let error: String
    private let content: Content
    private let onAnswer: @MainActor (ApprovalAnswer) async throws -> Void

    /// - Parameters:
    ///   - title: What it wants to do, as a question.
    ///   - description: Why, or what comes of it.
    ///   - answer: The answer it already has, like in a chat you open again: it shows that instead of asking.
    ///   - destructive: For what can't be undone: the button that allows it takes your destructive colour.
    ///   - alwaysLabel: The button that allows it from now on. Say what that covers. Without it, there's no such button.
    ///   - answerLabels: What it says once it's answered. Set the ones you want to change.
    ///   - error: Shown over the buttons when `onAnswer` throws.
    ///   - content: What it would do, to look at first: a command in a Code block, a change in a Diff.
    ///   - onAnswer: Runs with `once`, `always`, or `denied`. While it runs, the button pressed waits. If it throws, it asks again.
    init(
        _ title: String, description: String? = nil, answer: ApprovalAnswer? = nil, destructive: Bool = false,
        alwaysLabel: LocalizedStringKey? = nil, allowLabel: LocalizedStringKey = "Allow once", denyLabel: LocalizedStringKey = "Deny",
        answerLabels: [ApprovalAnswer: LocalizedStringKey] = [:], error: String = String(localized: "That didn't go through. Try again."),
        @ViewBuilder content: () -> Content = { EmptyView() }, onAnswer: @escaping @MainActor (ApprovalAnswer) async throws -> Void
    ) {
        self.title = title
        self.description = description
        self.answer = answer
        self.destructive = destructive
        self.alwaysLabel = alwaysLabel
        self.allowLabel = allowLabel
        self.denyLabel = denyLabel
        self.answerLabels = answerLabels
        self.error = error
        self.content = content()
        self.onAnswer = onAnswer
    }

    private var done: ApprovalAnswer? { answer ?? given }
    private var hasContent: Bool { Content.self != EmptyView.self }
    private var ease: Animation? { reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3) }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        VStack(alignment: .leading, spacing: 0) {
            // The question leaves quicker than its answer comes.
            if let done {
                answered(done).transition(.opacity)
            } else {
                question.transition(.asymmetric(insertion: .opacity, removal: .opacity.animation(.easeOut(duration: 0.1))))
            }
        }
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .background(theme.glassFill, in: shape)
        .clipShape(shape)
        .overlay { shape.strokeBorder(theme.border).allowsHitTesting(false) }
        .animation(ease, value: answer)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(verbatim: title))
        .onAppear(perform: say)
    }

    /// VoiceOver says that it asks, after whatever it's reading, and stays where it is: a double tap meant for something else allows nothing.
    private func say() {
        guard done == nil, !said else { return }
        said = true
        var words = AttributedString([title, description ?? ""].filter { !$0.isEmpty }.joined(separator: " "))
        words.accessibilitySpeechAnnouncementPriority = .low
        AccessibilityNotification.Announcement(words).post()
    }

    // MARK: Asking

    private var question: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .firstTextBaseline, spacing: 12) {
                // Still: it waits for you. Beside the first line, however big the text.
                ChatLight().frame(width: 20).alignmentGuide(.firstTextBaseline) { [capital] in $0[VerticalAlignment.center] + capital / 2 }
                VStack(alignment: .leading, spacing: 4) {
                    Text(verbatim: title).ily2aFont(16, weight: .medium).foregroundStyle(theme.foreground)
                    if let description { Text(verbatim: description).ily2aFont(14).foregroundStyle(theme.mutedForeground) }
                }
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityElement(children: .combine)
                .accessibilityAddTraits(.isHeader)
            }
            if hasContent { content }
            if failed { Text(verbatim: error).ily2aFont(14).foregroundStyle(theme.destructive).fixedSize(horizontal: false, vertical: true) }
            // No comes first, for VoiceOver and a keyboard: a yes takes one more step.
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) {
                    deny
                    Spacer(minLength: 0)
                    always
                    allow
                }
                VStack(alignment: .trailing, spacing: 8) {
                    HStack(spacing: 8) {
                        deny
                        Spacer(minLength: 0)
                        always
                    }
                    allow
                }
                VStack(spacing: 8) {
                    deny
                    always
                    allow
                }
                .environment(\.ily2aFullWidth, true)
            }
        }
        .padding(16)
        .announces(failed ? error : nil)
    }

    private var deny: some View { button(denyLabel, .denied, .ghost) }
    @ViewBuilder private var always: some View { if let alwaysLabel { button(alwaysLabel, .always, .glass) } }
    private var allow: some View { button(allowLabel, .once, destructive ? .destructive : .primary) }

    private func button(_ label: LocalizedStringKey, _ value: ApprovalAnswer, _ look: Ily2aButtonStyle.Variant) -> some View {
        Button(label) { reply(value) }
            .buttonStyle(.ily2a(look, size: .sm))
            .ily2aLoading(sending == value)
            // While one is being sent, the others wait.
            .disabled(sending != nil)
    }

    private func reply(_ next: ApprovalAnswer) {
        guard sending == nil, done == nil else { return }
        sending = next
        withAnimation(ease) { failed = false }
        Task {
            let start = ContinuousClock.now
            var went = true
            do { try await onAnswer(next) } catch { went = false }
            // Once the spinner has shown, the result waits until it has been seen.
            if start.duration(to: .now) > .milliseconds(300) { try? await Task.sleep(until: start + .milliseconds(800)) }
            sending = nil
            // Answered from somewhere else in the meantime, that one stays: `done` takes it first.
            withAnimation(ease) { if went { given = next } else { failed = true } }
            // The button you pressed is gone, so VoiceOver goes on from the answer.
            if went { onOutcome = true }
        }
    }

    // MARK: Answered

    @ViewBuilder private func answered(_ done: ApprovalAnswer) -> some View {
        let outcome = answerLabels[done] ?? Self.outcome(done)
        VStack(alignment: .leading, spacing: 0) {
            if hasContent {
                Button { withAnimation(ease) { isOpen.toggle() } } label: {
                    row(done, outcome).contentShape(Rectangle())
                }
                .buttonStyle(FoldPress())
                .accessibilityLabel(Text("\(title) \(Text(outcome))"))
                .accessibilityValue(isOpen ? Text("Expanded") : Text("Collapsed"))
                .accessibilityFocused($onOutcome)
                if isOpen { content.padding([.horizontal, .bottom], 16).transition(.opacity) }
            } else {
                row(done, outcome)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel(Text("\(title) \(Text(outcome))"))
                    .accessibilityAddTraits(.isStaticText)
                    .accessibilityFocused($onOutcome)
            }
        }
    }

    private func row(_ done: ApprovalAnswer, _ outcome: LocalizedStringKey) -> some View {
        HStack(alignment: .top, spacing: 12) {
            // Drawn only for an answer you just gave.
            OutcomeGlyph(answer: done, draws: given != nil && !reduceMotion).frame(width: 20, height: 20)
            VStack(alignment: .leading, spacing: 0) {
                Text(verbatim: title).ily2aFont(14).foregroundStyle(theme.mutedForeground)
                Text(outcome).ily2aFont(16).foregroundStyle(theme.foreground)
            }
            .multilineTextAlignment(.leading)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            if hasContent {
                Glyph.down.icon(16).foregroundStyle(theme.mutedForeground).rotationEffect(.degrees(isOpen ? 180 : 0)).padding(.top, 2)
            }
        }
        .padding(16)
    }

    private static func outcome(_ answer: ApprovalAnswer) -> LocalizedStringKey {
        switch answer {
        case .once: "Allowed once"
        case .always: "Always allowed"
        case .denied: "Denied"
        case .expired: "Not answered"
        }
    }
}

/// A tick or a cross that draws itself, or a quiet dot when nobody answered.
private struct OutcomeGlyph: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var drawn = false
    let answer: ApprovalAnswer
    let draws: Bool

    var body: some View {
        if answer == .expired {
            Circle().fill(theme.line).frame(width: 6, height: 6)
        } else {
            (answer == .denied ? Glyph.close : Glyph.tick)
                .trim(from: 0, to: drawn || !draws ? 1 : 0)
                .stroke(answer == .denied ? theme.mutedForeground : theme.primary, style: StrokeStyle(lineWidth: 1.2, lineCap: .round, lineJoin: .round))
                .frame(width: 16, height: 16)
                .onAppear { withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { drawn = true } }
        }
    }
}

private struct FoldPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.7 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}
