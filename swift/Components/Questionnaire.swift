import SwiftUI

nonisolated struct Question: Identifiable, Sendable {
    /// Its key in the answers.
    let id: String
    let title: String
    var description: String?
    var options: [String] = []
    /// Takes more than one answer.
    var multiple = false
    /// Adds a field for an answer of their own. This is its name, like "Something else".
    var other: String?
    /// Can be skipped.
    var optional = false
}

/// Questions from the assistant, one at a time. A tap answers, and the light moves to the next one.
/// Nothing is sent by a tap: the last question has a button.
struct Questionnaire: View {
    /// Each question's answers, under its id: the options picked, then what was typed. Empty if it was skipped.
    typealias Answers = [String: [String]]

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @FocusState private var typing: Bool
    @AccessibilityFocusState private var onTitle: Bool
    @State private var at = 0
    @State private var forward = true
    @State private var picked: [String: [String]] = [:]
    @State private var typed: [String: String] = [:]
    @State private var sent: Answers?
    @State private var moving: Task<Void, Never>?

    private let questions: [Question]
    private let answers: Answers?
    private let onDone: (Answers) -> Void

    /// - Parameters:
    ///   - answers: Answers it already has, like in a chat you open again: it shows them instead of asking.
    ///   - onDone: Runs once, with every answer.
    init(_ questions: [Question], answers: Answers? = nil, onDone: @escaping (Answers) -> Void) {
        self.questions = questions
        self.answers = answers
        self.onDone = onDone
    }

    private var ease: Animation? { reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3) }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        VStack(alignment: .leading, spacing: 16) {
            if let done = answers ?? sent {
                recap(done)
            } else if questions.indices.contains(at) {
                if questions.count > 1 { place }
                ask(questions[at])
                    .modifier(QuestionIn(from: reduceMotion ? 0 : forward ? 12 : -12))
                    .id(at)
                buttons(questions[at])
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(theme.glassFill, in: shape)
        .clipShape(shape)
        .overlay { shape.strokeBorder(theme.border) }
        .accessibilityElement(children: .contain)
        .onDisappear { moving?.cancel() }
    }

    // MARK: Asking

    /// A dot for each question, and the chat's light on the one you're at.
    private var place: some View {
        HStack {
            HStack(spacing: 8) {
                ForEach(questions.indices, id: \.self) { index in
                    Circle().fill(index < at ? theme.primary : theme.line).frame(width: 6, height: 6).frame(width: 8, height: 8)
                }
            }
            .overlay(alignment: .leading) { ChatLight().offset(x: CGFloat(at) * 16) }
            .accessibilityHidden(true)
            Spacer()
            Text("\(at + 1) of \(questions.count)").ily2aFont(12).monospacedDigit().foregroundStyle(theme.mutedForeground)
        }
    }

    private func ask(_ question: Question) -> some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 4) {
                Text(verbatim: question.title).ily2aFont(16, weight: .medium).foregroundStyle(theme.foreground)
                if let description = question.description { Text(verbatim: description).ily2aFont(14).foregroundStyle(theme.mutedForeground) }
            }
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)
            .accessibilityFocused($onTitle)
            VStack(spacing: 8) {
                ForEach(question.options, id: \.self) { option in
                    let isOn = picked[question.id, default: []].contains(option)
                    Button { pick(option, in: question) } label: {
                        Text(verbatim: option).multilineTextAlignment(.leading).frame(maxWidth: .infinity, alignment: .leading)
                    }
                    .buttonStyle(ChoiceFace(isOn: isOn, boxed: question.multiple))
                    .accessibilityAddTraits(isOn ? .isSelected : [])
                }
                if let other = question.other { ownAnswer(other, in: question) }
            }
        }
    }

    private func ownAnswer(_ name: String, in question: Question) -> some View {
        let text = Binding { typed[question.id] ?? "" } set: { next in
            typed[question.id] = next
            // Your own answer takes the place of the one you picked, unless there can be more than one.
            if !question.multiple, !next.isEmpty { picked[question.id] = [] }
            moving?.cancel()
        }
        let isOn = !own(question).isEmpty
        return TextField(text: text, prompt: Text(verbatim: name).foregroundStyle(theme.mutedForeground)) { Text(verbatim: name) }
            .textFieldStyle(.plain)
            .focused($typing)
            .submitLabel(.done)
            .tint(theme.primary)
            .modifier(ChoiceBox(isOn: isOn, boxed: question.multiple))
            .contentShape(Rectangle())
            .onTapGesture { typing = true }
            .accessibilityLabel(Text(verbatim: name))
    }

    private func buttons(_ question: Question) -> some View {
        let last = at == questions.count - 1
        let answered = !given(question).isEmpty
        return HStack(spacing: 8) {
            if at > 0 { Button("Back") { go(at - 1) }.buttonStyle(.ily2a(.ghost, size: .sm)) }
            Spacer(minLength: 0)
            if question.optional, !answered { Button("Skip") { next() }.buttonStyle(.ily2a(.ghost, size: .sm)) }
            Button(last ? "Send" : "Next") { next() }.buttonStyle(.ily2a(size: .sm)).disabled(!answered)
        }
    }

    private func own(_ question: Question) -> String { (typed[question.id] ?? "").trimmingCharacters(in: .whitespacesAndNewlines) }

    private func given(_ question: Question) -> [String] {
        let own = own(question)
        return picked[question.id, default: []] + (own.isEmpty || question.other == nil ? [] : [own])
    }

    private func pick(_ option: String, in question: Question) {
        moving?.cancel()
        typing = false
        if question.multiple {
            var now = picked[question.id, default: []]
            if let index = now.firstIndex(of: option) { now.remove(at: index) } else { now.append(option) }
            // In the order they were asked.
            picked[question.id] = question.options.filter(now.contains)
            return
        }
        picked[question.id] = [option]
        typed[question.id] = ""
        // A tap moves on, once the tick has been seen. With VoiceOver it waits for Next, so you hear what you picked.
        guard at < questions.count - 1, !voiceOver else { return }
        moving = Task {
            try? await Task.sleep(for: .milliseconds(480))
            if !Task.isCancelled { go(at + 1) }
        }
    }

    private func go(_ to: Int) {
        moving?.cancel()
        typing = false
        forward = to > at
        withAnimation(ease) { at = to }
        // The question you were in is gone, so VoiceOver goes on from the new one.
        onTitle = true
    }

    private func next() {
        guard at == questions.count - 1 else { return go(at + 1) }
        typing = false
        let all = Dictionary(uniqueKeysWithValues: questions.map { ($0.id, given($0)) })
        withAnimation(ease) { sent = all }
        onDone(all)
    }

    // MARK: Answered

    /// Every question with its answer, once they're sent.
    private func recap(_ done: Answers) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(Array(questions.enumerated()), id: \.element.id) { index, question in
                let values = done[question.id] ?? []
                HStack(alignment: .top, spacing: 12) {
                    Group {
                        if values.isEmpty { Circle().fill(theme.line).frame(width: 6, height: 6) } else { DrawnTick(delay: answers == nil ? min(0.3, Double(index) * 0.04) : nil) }
                    }
                    .frame(width: 20, height: 20)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(verbatim: question.title).ily2aFont(14).foregroundStyle(theme.mutedForeground)
                        Text(verbatim: values.isEmpty ? String(localized: "Skipped") : values.joined(separator: ", "))
                            .ily2aFont(16)
                            .foregroundStyle(values.isEmpty ? theme.mutedForeground : theme.foreground)
                    }
                }
                .accessibilityElement(children: .combine)
            }
        }
    }
}

private struct QuestionIn: ViewModifier {
    @State private var shown = false
    let from: CGFloat

    func body(content: Content) -> some View {
        content
            .opacity(shown ? 1 : 0)
            .offset(x: shown ? 0 : from)
            .onAppear { withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { shown = true } }
    }
}

private struct ChoiceFace: ButtonStyle {
    let isOn: Bool
    let boxed: Bool

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .modifier(ChoiceBox(isOn: isOn, boxed: boxed))
            .contentShape(Rectangle())
            .opacity(configuration.isPressed ? 0.7 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}

/// An answer's box, with a tick that draws itself, in a square when more than one can be on.
private struct ChoiceBox: ViewModifier {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let isOn: Bool
    let boxed: Bool

    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius), square = RoundedRectangle(cornerRadius: theme.radius - 2)
        HStack(spacing: 12) {
            content.ily2aFont(16).foregroundStyle(theme.foreground)
            Glyph.tick
                .trim(from: 0, to: isOn ? 1 : 0)
                .stroke(boxed ? theme.primaryForeground : theme.primary, style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                .frame(width: boxed ? 14 : 18, height: boxed ? 14 : 18)
                .opacity(isOn ? 1 : 0)
                .animation(reduceMotion || !isOn ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: isOn)
                .frame(width: 20, height: 20)
                .background { if boxed { square.fill(isOn ? theme.primary : theme.field) } }
                .overlay { if boxed { square.strokeBorder(isOn ? theme.primary : theme.fieldBorder) } }
                .accessibilityHidden(true)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
        .frame(minHeight: 44)
        .background(isOn ? theme.message : .clear, in: shape)
        .overlay { shape.strokeBorder(isOn ? theme.primary : theme.border) }
        .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: isOn)
    }
}

private struct DrawnTick: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var drawn = false
    /// Nil for one that was already there.
    let delay: Double?

    var body: some View {
        Glyph.tick
            .trim(from: 0, to: drawn || delay == nil || reduceMotion ? 1 : 0)
            .stroke(theme.primary, style: StrokeStyle(lineWidth: 1.2, lineCap: .round, lineJoin: .round))
            .frame(width: 16, height: 16)
            .onAppear { withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.3).delay(delay ?? 0)) { drawn = true } }
            .accessibilityHidden(true)
    }
}
