import SwiftUI

nonisolated enum ToastType {
    case `default`, success, error, warning, info, loading
}

/// A button in a toast. Pressing it closes the toast.
struct ToastAction {
    let label: String
    let perform: @MainActor () -> Void

    init(_ label: String, perform: @escaping @MainActor () -> Void) {
        self.label = label
        self.perform = perform
    }
}

/// Shows a short message, from anywhere: `toast("Changes saved", type: .success)`.
/// Give an earlier one's `id` to change it in place, like from loading to saved.
/// - Parameter duration: How long it stays. With nil, until it's closed. A loading one stays until you change it.
/// - Returns: Its id, for `dismissToast` or a later change.
@MainActor @discardableResult
func toast(
    _ title: String, description: String? = nil, type: ToastType = .default, duration: Duration? = .seconds(5),
    action: ToastAction? = nil, id: UUID = UUID()
) -> UUID {
    ToastStore.shared.show(
        ToastItem(id: id, title: title, description: description, type: type, duration: type == .loading ? nil : duration, action: action)
    )
    return id
}

@MainActor func dismissToast(_ id: UUID) {
    ToastStore.shared.items.removeAll { $0.id == id }
}

extension View {
    /// Where the toasts show. Put it once, on your app's first view, inside `.ily2aTheme`:
    /// `ContentView().toaster().ily2aTheme(theme)`. A sheet or a dialog covers them, so close it before you show one.
    func toaster(side: VerticalEdge = .bottom) -> some View {
        overlay(alignment: side == .bottom ? .bottom : .top) { ToastStack(side: side) }
    }
}

private struct ToastItem: Identifiable {
    let id: UUID
    let title: String
    let description: String?
    let type: ToastType
    let duration: Duration?
    let action: ToastAction?
    /// Goes up each time it changes in place, which starts its time over.
    var version = 0
}

@MainActor @Observable private final class ToastStore {
    static let shared = ToastStore()
    /// The newest is last.
    var items: [ToastItem] = []

    func show(_ item: ToastItem) {
        if let index = items.firstIndex(where: { $0.id == item.id }) {
            var item = item
            item.version = items[index].version + 1
            items[index] = item
        } else {
            items.append(item)
        }
        AccessibilityNotification.Announcement([item.title, item.description].compactMap(\.self).joined(separator: ". ")).post()
    }
}

/// The newest in front, and two more behind it that peek out. A tap opens the stack up.
private struct ToastStack: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @State private var expanded = false
    @State private var heights: [UUID: CGFloat] = [:]

    let side: VerticalEdge

    private static var peek: CGFloat { 12 }

    var body: some View {
        // The older ones wait their turn.
        let items = Array(ToastStore.shared.items.suffix(3).reversed())
        let open = expanded || voiceOver
        let slide = Animation.timingCurve(0.23, 1, 0.32, 1, duration: 0.4)
        ZStack(alignment: side == .bottom ? .bottom : .top) {
            ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
                let before = items.prefix(index).reduce(0) { $0 + (heights[$1.id] ?? 0) }
                let away = CGFloat(index) * Self.peek + (open ? before : 0)
                ToastCard(
                    item: item, side: side, height: open || index == 0 ? nil : items.first.flatMap { heights[$0.id] },
                    paused: expanded, measured: { heights[item.id] = $0 }
                )
                .scaleEffect(open ? 1 : 1 - CGFloat(index) * 0.05)
                .offset(y: side == .bottom ? -away : away)
                .zIndex(-Double(index))
                .accessibilityHidden(!open && index > 0)
                .onTapGesture { if items.count > 1 { expanded.toggle() } }
                .transition(arrival)
            }
        }
        .frame(maxWidth: 360)
        .padding(.horizontal, 20)
        .padding(.vertical, 8)
        .animation(reduceMotion ? nil : slide, value: items.map(\.id))
        .animation(reduceMotion ? nil : slide, value: open)
        .onChange(of: items.map(\.id)) { _, ids in
            heights = heights.filter { ids.contains($0.key) }
            if ids.count < 2 { expanded = false }
        }
        .task(id: expanded) {
            // Open, their time stands still, so it closes itself.
            guard expanded else { return }
            try? await Task.sleep(for: .seconds(6))
            if !Task.isCancelled { expanded = false }
        }
    }

    /// In from the edge, and out by fading, faster.
    private var arrival: AnyTransition {
        let fade = AnyTransition.opacity.animation(Ily2aMotion.ease)
        guard !reduceMotion else { return fade }
        return .asymmetric(insertion: .move(edge: side == .bottom ? .bottom : .top).combined(with: .opacity), removal: fade)
    }
}

private struct ToastCard: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOver
    @Environment(\.dynamicTypeSize) private var textSize
    @Environment(\.layoutDirection) private var direction
    @GestureState private var touching = false
    @State private var swipe = CGSize.zero
    @State private var thrown = false

    let item: ToastItem
    let side: VerticalEdge
    /// Behind another, it's as tall as the one in front.
    let height: CGFloat?
    let paused: Bool
    let measured: (CGFloat) -> Void

    private nonisolated struct Timer: Equatable {
        let version: Int
        let stopped: Bool
    }

    private var edge: Color {
        switch item.type {
        case .success: theme.primary
        case .error: theme.destructive
        case .default, .warning, .info, .loading: theme.border
        }
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        content
            .environment(\.layoutDirection, direction)
            .fixedSize(horizontal: false, vertical: true)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { measured($0) }
            .frame(height: height, alignment: .top)
            .background(theme.card)
            .clipShape(shape)
            .overlay { shape.strokeBorder(edge).animation(.easeOut(duration: 0.4), value: item.type) }
            .background { if item.type == .success, !reduceMotion { SuccessRing(radius: theme.radius * 1.5) } }
            .compositingGroup()
            .shadow(color: theme.shadow, radius: 16, y: 8)
            .contentShape(shape)
            .offset(swipe)
            // It goes with the finger, whatever side the language starts on. Its words read as the language does.
            .environment(\.layoutDirection, .leftToRight)
            .opacity(thrown ? 0 : 1)
            .gesture(throwAway)
            .onChange(of: touching) { _, touching in
                // A scroll or a call can take the finger away: it goes back to its place.
                if !touching, !thrown { withAnimation(Ily2aMotion.ease) { swipe = .zero } }
            }
            .accessibilityElement(children: .contain)
            .accessibilityAction(.escape) { dismissToast(item.id) }
            .task(id: Timer(version: item.version, stopped: paused || touching)) {
                // With VoiceOver on, one with a button waits: it can take a while to get to it.
                guard !paused, !touching, let duration = item.duration, !(voiceOver && item.action != nil) else { return }
                try? await Task.sleep(for: duration)
                if !Task.isCancelled { dismissToast(item.id) }
            }
    }

    private var content: some View {
        HStack(alignment: .top, spacing: 12) {
            if item.type != .default { ToastGlyph(type: item.type).padding(.top, 1) }
            let words = VStack(alignment: .leading, spacing: 2) {
                Text(item.title).ily2aFont(16, weight: .medium)
                if let description = item.description {
                    Text(description).ily2aFont(14).foregroundStyle(theme.mutedForeground)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            if textSize.isAccessibilitySize {
                VStack(alignment: .leading, spacing: 12) {
                    words
                    action
                }
            } else {
                words
                action
            }
            close
        }
        .foregroundStyle(theme.foreground)
        .padding(EdgeInsets(top: 14, leading: 16, bottom: 14, trailing: 14))
    }

    @ViewBuilder private var action: some View {
        if let action = item.action {
            Button(action.label) {
                action.perform()
                dismissToast(item.id)
            }
            .buttonStyle(ToastActionStyle())
        }
    }

    private var close: some View {
        Button { dismissToast(item.id) } label: {
            CloseGlyph()
                .stroke(theme.mutedForeground, style: StrokeStyle(lineWidth: 1.125, lineCap: .round))
                .frame(width: 18, height: 18)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(Text("Close"))
        // A 44pt tap that takes the space of its cross.
        .padding(-13)
        .padding(.top, 2)
    }

    private var throwAway: some Gesture {
        DragGesture(minimumDistance: 8)
            .updating($touching) { _, touching, _ in touching = true }
            .onChanged { move in
                // Towards its edge or to a side. The other way, it barely follows.
                let toEdge = side == .bottom ? move.translation.height : -move.translation.height
                let y = toEdge > 0 ? toEdge : -8 * (1 - exp(toEdge / 60))
                let sideways = abs(move.translation.width) > abs(move.translation.height)
                swipe = CGSize(width: sideways ? move.translation.width : 0, height: sideways ? 0 : side == .bottom ? y : -y)
            }
            .onEnded { move in
                let end = move.predictedEndTranslation
                let sideways = swipe.width != 0
                let far = sideways ? abs(end.width) : side == .bottom ? end.height : -end.height
                guard far > 80 else { return withAnimation(Ily2aMotion.ease) { swipe = .zero } }
                withAnimation(Ily2aMotion.ease) {
                    thrown = true
                    if !reduceMotion {
                        swipe = sideways ? CGSize(width: end.width < 0 ? -400 : 400, height: 0) : CGSize(width: 0, height: side == .bottom ? 160 : -160)
                    }
                } completion: {
                    dismissToast(item.id)
                }
            }
    }
}

private struct ToastActionStyle: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .ily2aFont(14, weight: .bold)
            .foregroundStyle(theme.primaryForeground)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(theme.primary, in: RoundedRectangle(cornerRadius: theme.radius - 2))
            .contentShape(Rectangle().inset(by: -10))
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.97 : 1)
            .opacity(configuration.isPressed && reduceMotion ? 0.8 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}

/// A ring that leaves the edge once, when the toast is, or becomes, a success.
private struct SuccessRing: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var gone = false

    let radius: CGFloat

    var body: some View {
        RoundedRectangle(cornerRadius: gone ? radius + 7 : radius)
            .strokeBorder(theme.primary, lineWidth: 2)
            .padding(gone ? -7 : 0)
            .opacity(gone ? 0 : 0.7)
            .onAppear {
                withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.9).delay(0.2)) { gone = true }
            }
            .accessibilityHidden(true)
    }
}

/// What was there erases along its outline, and what comes next draws on as it ends.
private struct ToastGlyph: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var ready = false

    let type: ToastType

    var body: some View {
        ZStack {
            if type == .loading { Spinner(size: 18).foregroundStyle(theme.primary) }
            glyph(.success, TickGlyph(), theme.primary)
            glyph(.error, AlertGlyph(), theme.destructive)
            glyph(.warning, AlertGlyph(), theme.foreground)
            glyph(.info, InfoGlyph(), theme.foreground)
        }
        .frame(width: 20, height: 20)
        .onAppear { ready = true }
        .accessibilityHidden(true)
    }

    private func glyph(_ kind: ToastType, _ shape: some Shape, _ colour: Color) -> some View {
        let on = type == kind && (ready || reduceMotion)
        return shape
            .trim(from: 0, to: on ? 1 : 0)
            .stroke(colour, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
            .opacity(on ? 1 : 0)
            .animation(
                reduceMotion ? nil : on ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.32).delay(0.2) : .timingCurve(0.55, 0, 1, 0.45, duration: 0.22),
                value: on
            )
    }
}

// Hugeicons, on their 24pt grid: tick-02 a third bigger about its centre, alert-02, information-circle, cancel-01.

private nonisolated struct TickGlyph: Shape {
    var layoutDirectionBehavior: LayoutDirectionBehavior { .fixed }

    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: 2.667, y: 14.667))
        path.addLine(to: CGPoint(x: 7.333, y: 19.333))
        path.addLine(to: CGPoint(x: 21.333, y: 4.667))
        return path.onGrid(rect)
    }
}

private nonisolated struct AlertGlyph: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: 13.925, y: 21))
        path.addLine(to: CGPoint(x: 10.075, y: 21))
        path.addCurve(to: CGPoint(x: 2.276, y: 19.494), control1: CGPoint(x: 5.445, y: 21), control2: CGPoint(x: 3.13, y: 21))
        path.addCurve(to: CGPoint(x: 4.976, y: 11.999), control1: CGPoint(x: 1.423, y: 17.988), control2: CGPoint(x: 2.607, y: 15.991))
        path.addLine(to: CGPoint(x: 6.901, y: 8.753))
        path.addCurve(to: CGPoint(x: 12, y: 3), control1: CGPoint(x: 9.176, y: 4.918), control2: CGPoint(x: 10.313, y: 3))
        path.addCurve(to: CGPoint(x: 17.099, y: 8.753), control1: CGPoint(x: 13.687, y: 3), control2: CGPoint(x: 14.824, y: 4.918))
        path.addLine(to: CGPoint(x: 19.024, y: 11.999))
        path.addCurve(to: CGPoint(x: 21.724, y: 19.494), control1: CGPoint(x: 21.393, y: 15.991), control2: CGPoint(x: 22.577, y: 17.988))
        path.addCurve(to: CGPoint(x: 13.925, y: 21), control1: CGPoint(x: 20.87, y: 21), control2: CGPoint(x: 18.555, y: 21))
        path.closeSubpath()
        path.move(to: CGPoint(x: 12, y: 9))
        path.addLine(to: CGPoint(x: 12, y: 13))
        path.move(to: CGPoint(x: 12, y: 16.9))
        path.addLine(to: CGPoint(x: 12, y: 17.1))
        return path.onGrid(rect)
    }
}

private nonisolated struct InfoGlyph: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path(ellipseIn: CGRect(x: 2, y: 2, width: 20, height: 20))
        path.move(to: CGPoint(x: 12, y: 16))
        path.addLine(to: CGPoint(x: 12, y: 12))
        path.move(to: CGPoint(x: 12, y: 8.35))
        path.addLine(to: CGPoint(x: 12, y: 8.15))
        return path.onGrid(rect)
    }
}

private nonisolated struct CloseGlyph: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        path.move(to: CGPoint(x: 19, y: 5))
        path.addLine(to: CGPoint(x: 5, y: 19))
        path.move(to: CGPoint(x: 5, y: 5))
        path.addLine(to: CGPoint(x: 19, y: 19))
        return path.onGrid(rect)
    }
}

private nonisolated extension Path {
    func onGrid(_ rect: CGRect) -> Path {
        applying(CGAffineTransform(scaleX: rect.width / 24, y: rect.height / 24))
    }
}
