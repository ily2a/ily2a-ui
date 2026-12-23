import SwiftUI

nonisolated enum StepStatus: Sendable {
    case complete, current, upcoming
}

private nonisolated struct StepInfo: Sendable {
    let title: String
    let status: StepStatus?
}

extension ContainerValues {
    @Entry fileprivate var step: StepInfo?
}

/// Numbered steps down the page, joined by a line:
///
///     Steps {
///         Step("Copy the file") { Text("Into your app's folder.") }
///         Step("Use it") { Text("There's no step three.") }
///     }
struct Steps<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    private let content: Content

    init(@ViewBuilder content: () -> Content) { self.content = content() }

    var body: some View {
        Group(subviews: content) { steps in
            VStack(alignment: .leading, spacing: 0) {
                ForEach(Array(steps.enumerated()), id: \.element.id) { index, step in
                    let info = step.containerValues.step
                    HStack(alignment: .top, spacing: 16) {
                        VStack(spacing: 8) {
                            StepMark(number: index + 1, status: info?.status)
                            if index < steps.count - 1 { StepLine(done: info?.status == .complete, axis: .vertical) }
                        }
                        VStack(alignment: .leading, spacing: 8) {
                            if let info {
                                Text(verbatim: info.title)
                                    .ily2aFont(16, weight: .bold)
                                    .foregroundStyle(info.status == .upcoming ? theme.mutedForeground : theme.foreground)
                                    .accessibilityAddTraits(.isHeader)
                                    .accessibilityLabel(spoken(info, index + 1))
                            }
                            step.ily2aFont(14).foregroundStyle(theme.mutedForeground)
                        }
                        .padding(.top, 5)
                        .padding(.bottom, index < steps.count - 1 ? 32 : 0)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .accessibilityElement(children: .contain)
    }

    private func spoken(_ info: StepInfo, _ number: Int) -> Text {
        switch info.status {
        case .complete: Text("Step \(number), done: \(info.title)")
        case .current: Text("Step \(number), current: \(info.title)")
        default: Text("Step \(number): \(info.title)")
        }
    }
}

/// One step: a title, and what to do under it. Its number comes from its place.
struct Step<Content: View>: View {
    private let info: StepInfo
    private let content: Content

    /// - Parameter status: For a flow you go through, like onboarding. Leave it out for a guide.
    init(_ title: String, status: StepStatus? = nil, @ViewBuilder content: () -> Content) {
        self.info = StepInfo(title: title, status: status)
        self.content = content()
    }

    var body: some View {
        // One view, even with nothing in it, or the step would go missing.
        VStack(alignment: .leading, spacing: 12) { content }.containerValue(\.step, info)
    }
}

extension Step where Content == EmptyView {
    init(_ title: String, status: StepStatus? = nil) { self.init(title, status: status) { EmptyView() } }
}

/// A flow you go through: its steps across the top, the current one's panel under them, and Back and Next.
/// (Not called Stepper: that would replace Apple's in your app.)
struct StepFlow<Panel: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private let label: LocalizedStringKey
    @Binding private var current: Int
    private let titles: [String]
    private let canGoOn: Bool
    private let finishLabel: LocalizedStringKey
    private let onFinish: () -> Void
    private let panel: (Int) -> Panel

    /// - Parameters:
    ///   - label: Names the steps for VoiceOver.
    ///   - current: The step you're on, from 0. Past the last one, they're all done.
    ///   - canGoOn: Set it to false until the current step is filled in.
    ///   - finishLabel: The last step's button, which calls `onFinish`.
    init(
        _ label: LocalizedStringKey, current: Binding<Int>, titles: [String], canGoOn: Bool = true,
        finishLabel: LocalizedStringKey = "Finish", onFinish: @escaping () -> Void, @ViewBuilder panel: @escaping (Int) -> Panel
    ) {
        self.label = label
        self._current = current
        self.titles = titles
        self.canGoOn = canGoOn
        self.finishLabel = finishLabel
        self.onFinish = onFinish
        self.panel = panel
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack(alignment: .top, spacing: 0) {
                ForEach(titles.indices, id: \.self) { index in
                    step(index)
                }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(Text(label))
            if titles.indices.contains(current) {
                panel(current)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .modifier(PanelIn())
                    .id(current)
                HStack(spacing: 12) {
                    Button("Back") { go(current - 1) }
                        .buttonStyle(.ily2a(.glass, size: .sm))
                        .disabled(current == 0)
                    Button(current == titles.count - 1 ? finishLabel : "Next") {
                        if current == titles.count - 1 { onFinish() }
                        go(current + 1)
                    }
                    .buttonStyle(.ily2a(size: .sm))
                    .disabled(!canGoOn)
                }
            }
        }
    }

    private func go(_ to: Int) {
        withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { current = max(0, min(titles.count, to)) }
        if titles.indices.contains(current) {
            AccessibilityNotification.Announcement(String(localized: "Step \(current + 1) of \(titles.count): \(titles[current])")).post()
        }
    }

    private func step(_ index: Int) -> some View {
        let status: StepStatus = index < current ? .complete : index == current ? .current : .upcoming
        // Back to one that's done. The ones ahead wait for Next.
        return Button { go(index) } label: {
            VStack(alignment: .leading, spacing: 12) {
                HStack(spacing: 8) {
                    StepMark(number: index + 1, status: status)
                    if index < titles.count - 1 { StepLine(done: status == .complete, axis: .horizontal).padding(.trailing, 8) }
                }
                Text(verbatim: titles[index])
                    .ily2aFont(14, weight: .bold)
                    .foregroundStyle(status == .upcoming ? theme.mutedForeground : theme.foreground)
                    .multilineTextAlignment(.leading)
                    .padding(.trailing, index < titles.count - 1 ? 12 : 0)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(QuietPress())
        .allowsHitTesting(status == .complete)
        .frame(maxWidth: index < titles.count - 1 ? .infinity : nil, alignment: .topLeading)
        .accessibilityElement()
        .accessibilityLabel(Text(verbatim: titles[index]))
        .accessibilityValue(status == .complete ? Text("Done") : status == .current ? Text("Current step") : Text("Not started"))
        .accessibilityAddTraits(status == .complete ? .isButton : status == .current ? .isSelected : [])
        .accessibilityAction { if status == .complete { go(index) } }
    }
}

private struct QuietPress: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.opacity(configuration.isPressed ? 0.7 : 1).animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}

private struct PanelIn: ViewModifier {
    @State private var shown = false

    func body(content: Content) -> some View {
        content.opacity(shown ? 1 : 0).onAppear { withAnimation(Ily2aMotion.ease) { shown = true } }
    }
}

/// The ring with the number, which fills and ticks itself once the step is done.
private struct StepMark: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    let number: Int
    let status: StepStatus?

    var body: some View {
        let done = status == .complete, current = status == .current
        ZStack {
            Text(verbatim: "\(number)")
                .ily2aFont(14, weight: .medium)
                .dynamicTypeSize(...DynamicTypeSize.xxLarge)
                .monospacedDigit()
                .foregroundStyle(current ? theme.primary : status == .upcoming ? theme.mutedForeground : theme.foreground)
                .opacity(done ? 0 : 1)
            Glyph.tick
                .trim(from: 0, to: done ? 1 : 0)
                .stroke(theme.primaryForeground, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
                .frame(width: 12, height: 12)
                .opacity(done ? 1 : 0)
                .animation(reduceMotion || !done ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3).delay(0.1), value: done)
        }
        .frame(width: 32, height: 32)
        .background(done ? theme.primary : theme.background, in: Circle())
        .overlay { Circle().strokeBorder(done || current ? theme.primary : theme.border, lineWidth: current ? 2 : 1) }
        .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: status)
        .accessibilityHidden(true)
    }
}

/// The line to the next step. It fills once this one is done.
private struct StepLine: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    let done: Bool
    let axis: Axis

    var body: some View {
        let across = axis == .horizontal
        Capsule()
            .fill(theme.border)
            .overlay {
                Capsule()
                    .fill(theme.primary)
                    .scaleEffect(x: across && !done ? 0 : 1, y: across || done ? 1 : 0, anchor: across ? .leading : .top)
            }
            .frame(width: across ? nil : 1, height: across ? 1 : nil)
            .frame(maxWidth: across ? .infinity : nil, maxHeight: across ? nil : .infinity)
            .padding(.bottom, across ? 0 : 8)
            .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: done)
            .accessibilityHidden(true)
    }
}
