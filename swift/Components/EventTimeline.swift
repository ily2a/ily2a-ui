import SwiftUI

nonisolated enum EventStatus: Sendable {
    case complete, current, upcoming
}

private nonisolated struct EventInfo: Sendable {
    let title: String
    let time: String?
    let status: EventStatus?
    let glyph: Glyph?
}

extension ContainerValues {
    @Entry fileprivate var event: EventInfo?
}

/// Events in order, on a line: a changelog, a project's milestones.
/// (Not called Timeline: that's Apple's, for widgets.)
struct EventTimeline<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    private let label: LocalizedStringKey
    private let content: Content

    /// - Parameter label: Names the list for VoiceOver, like "Activity".
    init(_ label: LocalizedStringKey, @ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    var body: some View {
        Group(subviews: content) { events in
            VStack(alignment: .leading, spacing: 0) {
                ForEach(events) { event in
                    if let info = event.containerValues.event {
                        let last = event.id == events.last?.id
                        HStack(alignment: .top, spacing: 12) {
                            VStack(spacing: 6) {
                                EventMark(info: info)
                                if !last { EventLine(done: info.status == .complete) }
                            }
                            VStack(alignment: .leading, spacing: 4) {
                                Text(verbatim: info.title)
                                    .ily2aFont(14, weight: .medium)
                                    .foregroundStyle(info.status == .upcoming ? theme.mutedForeground : theme.foreground)
                                    .frame(minHeight: 28)
                                if let time = info.time { Text(verbatim: time).ily2aFont(12).monospacedDigit().foregroundStyle(theme.mutedForeground) }
                                event.ily2aFont(14).foregroundStyle(theme.mutedForeground)
                            }
                            .padding(.bottom, last ? 0 : 24)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .accessibilityElement(children: .combine)
                            .accessibilityValue(spoken(info.status))
                        }
                        .fixedSize(horizontal: false, vertical: true)
                    }
                }
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private func spoken(_ status: EventStatus?) -> Text {
        switch status {
        case .complete: Text("Done")
        case .current: Text("Now")
        case .upcoming: Text("Still to come")
        case nil: Text(verbatim: "")
        }
    }
}

/// One event. Give it a status when some are still to come, like a project's milestones.
struct TimelineEvent<Content: View>: View {
    private let info: EventInfo
    private let content: Content

    /// - Parameters:
    ///   - time: When it happened, in your words.
    ///   - glyph: An icon, in a bigger mark. Without one, it's a dot.
    init(_ title: String, time: String? = nil, status: EventStatus? = nil, glyph: Glyph? = nil, @ViewBuilder content: () -> Content) {
        self.info = EventInfo(title: title, time: time, status: status, glyph: glyph)
        self.content = content()
    }

    var body: some View {
        // One view, even with nothing in it, or the event would go missing.
        VStack(alignment: .leading, spacing: 8) { content }.containerValue(\.event, info)
    }
}

extension TimelineEvent where Content == EmptyView {
    init(_ title: String, time: String? = nil, status: EventStatus? = nil, glyph: Glyph? = nil) {
        self.init(title, time: time, status: status, glyph: glyph) { EmptyView() }
    }
}

private struct EventMark: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let info: EventInfo

    var body: some View {
        let lit = info.status == .complete || info.status == .current
        Group {
            if let glyph = info.glyph {
                glyph.icon(16)
                    .foregroundStyle(lit ? theme.primary : theme.mutedForeground)
                    .frame(width: 28, height: 28)
                    .background(theme.card, in: Circle())
                    .overlay { Circle().strokeBorder(lit ? theme.primary : theme.border) }
                    .background { halo }
            } else {
                Circle()
                    .fill(lit ? theme.primary : info.status == .upcoming ? theme.background : theme.mutedForeground)
                    .overlay { if info.status == .upcoming { Circle().strokeBorder(theme.mutedForeground) } }
                    .frame(width: 10, height: 10)
                    .background { halo }
                    .frame(width: 28, height: 28)
            }
        }
        .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: info.status)
        .accessibilityHidden(true)
    }

    private var halo: some View {
        Circle().fill(theme.message).padding(-4).opacity(info.status == .current ? 1 : 0)
    }
}

/// The line to the next event. It fills behind a complete one.
private struct EventLine: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let done: Bool

    var body: some View {
        Capsule()
            .fill(theme.border)
            .overlay { Capsule().fill(theme.primary).scaleEffect(y: done ? 1 : 0, anchor: .top) }
            .frame(width: 1)
            .frame(maxHeight: .infinity)
            .padding(.bottom, 6)
            .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: done)
            .accessibilityHidden(true)
    }
}
