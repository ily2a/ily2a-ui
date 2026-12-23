import SwiftUI

nonisolated enum TraceStatus: Equatable, Sendable {
    case pending, running, done, failed
}

extension ContainerValues {
    @Entry fileprivate var traceStatus: TraceStatus = .done
}

/// What an assistant did before it answered, step by step. The steps are open while it works, and fold once it's
/// done, unless somebody opened or closed them.
struct Trace<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Namespace private var places
    @State private var picked: Bool?

    private let title: String
    private let running: Bool
    private let content: Content

    /// - Parameter title: What it's doing, then what it did: "Looking it up…", "Looked in 3 places".
    init(_ title: String, running: Bool = false, @ViewBuilder content: () -> Content) {
        self.title = title
        self.running = running
        self.content = content()
    }

    private var isOpen: Bool { picked ?? running }
    private var ease: Animation? { reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3) }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button { withAnimation(ease) { picked = !isOpen } } label: {
                HStack(spacing: 8) {
                    Text(verbatim: title)
                        .ily2aFont(14, weight: .medium)
                        .foregroundStyle(running ? theme.foreground : theme.mutedForeground)
                        .multilineTextAlignment(.leading)
                    // Folded, the light is here. Open, it's beside the step that's running.
                    if running, !isOpen { ChatLight(breathes: true).padding(.horizontal, 4) }
                    Glyph.down.icon(16).foregroundStyle(theme.mutedForeground).rotationEffect(.degrees(isOpen ? 180 : 0))
                }
                .frame(minHeight: 44)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityValue(isOpen ? Text("Expanded") : Text("Collapsed"))
            if isOpen { steps.transition(.opacity) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .clipped()
        .animation(picked == nil ? ease : nil, value: running)
    }

    private var steps: some View {
        Group(subviews: content) { steps in
            let current = steps.last { $0.containerValues.traceStatus == .running }?.id
            VStack(alignment: .leading, spacing: 0) {
                ForEach(steps) { step in
                    let last = step.id == steps.last?.id
                    step
                        .padding(.bottom, last ? 4 : 16)
                        .background(alignment: .topLeading) {
                            // Its own stack: two views in a background are centred on each other, whatever its alignment.
                            ZStack(alignment: .topLeading) {
                                Color.clear.frame(width: 20, height: 20).matchedGeometryEffect(id: step.id, in: places)
                                if !last {
                                    Rectangle().fill(theme.line).frame(width: 1).padding(.top, 24).padding(.bottom, 4).padding(.leading, 9.5)
                                }
                            }
                        }
                }
            }
            // One light for the whole list, which glides to the step that's running.
            .overlay(alignment: .topLeading) {
                if let current {
                    ChatLight(breathes: true)
                        .frame(width: 20, height: 20)
                        .matchedGeometryEffect(id: current, in: places, isSource: false)
                }
            }
            .animation(ease, value: current)
        }
        .padding(.top, 4)
    }
}

/// One step: a thought, a search, a tool.
struct TraceStep<Detail: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var isOpen = false
    @State private var drawn = false

    private let title: String
    private let status: TraceStatus
    private let description: String?
    private let detail: Detail

    /// - Parameters:
    ///   - title: What this step does, in a few words.
    ///   - description: What it found, or why it failed.
    ///   - detail: The rest, like a tool's input and output. It opens from the title.
    init(_ title: String, status: TraceStatus = .done, description: String? = nil, @ViewBuilder detail: () -> Detail) {
        self.title = title
        self.status = status
        self.description = description
        self.detail = detail()
    }

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            glyph.frame(width: 20, height: 20)
            VStack(alignment: .leading, spacing: 0) {
                if Detail.self == EmptyView.self {
                    words
                } else {
                    Button { withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { isOpen.toggle() } } label: {
                        HStack(alignment: .top, spacing: 8) {
                            words
                            Glyph.down.icon(16).foregroundStyle(theme.mutedForeground).rotationEffect(.degrees(isOpen ? 180 : 0)).padding(.top, 2)
                        }
                        .contentShape(Rectangle().inset(by: -12))
                    }
                    .buttonStyle(.plain)
                    .accessibilityValue(isOpen ? Text("Expanded") : Text("Collapsed"))
                    if isOpen { detail.ily2aFont(14).foregroundStyle(theme.mutedForeground).padding(.top, 8).transition(.opacity) }
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .containerValue(\.traceStatus, status)
        .onAppear { drawn = true }
        .onChange(of: status) { _, _ in
            drawn = false
            Task { drawn = true }
        }
    }

    private var words: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(verbatim: title).foregroundStyle(status == .pending ? theme.mutedForeground : theme.foreground)
            if let description { Text(verbatim: description).foregroundStyle(status == .failed ? theme.destructive : theme.mutedForeground) }
        }
        .ily2aFont(14)
        .multilineTextAlignment(.leading)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("\(title), \(Text(spoken))"))
        .accessibilityAddTraits(Detail.self == EmptyView.self ? .isStaticText : [])
        .accessibilityValue(Text(verbatim: description ?? ""))
    }

    private var spoken: LocalizedStringKey {
        switch status {
        case .pending: "not started"
        case .running: "running"
        case .done: "done"
        case .failed: "failed"
        }
    }

    @ViewBuilder private var glyph: some View {
        switch status {
        case .pending: Circle().fill(theme.line).frame(width: 6, height: 6)
        // The list's own light comes here.
        case .running: Color.clear
        case .done, .failed:
            (status == .done ? Glyph.tick : Glyph.warning)
                .trim(from: 0, to: drawn || reduceMotion ? 1 : 0)
                .stroke(status == .done ? theme.primary : theme.destructive, style: StrokeStyle(lineWidth: 1.2, lineCap: .round, lineJoin: .round))
                .frame(width: 16, height: 16)
                .animation(reduceMotion || !drawn ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32), value: drawn)
                .accessibilityHidden(true)
        }
    }
}

extension TraceStep where Detail == EmptyView {
    init(_ title: String, status: TraceStatus = .done, description: String? = nil) {
        self.init(title, status: status, description: description) { EmptyView() }
    }
}
