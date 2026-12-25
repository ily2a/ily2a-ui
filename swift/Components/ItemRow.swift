import SwiftUI

/// Something to do with a row, behind a swipe.
struct ItemAction {
    nonisolated enum Tone: Sendable { case quiet, primary, destructive }

    fileprivate let title: LocalizedStringKey
    fileprivate let icon: Glyph
    fileprivate let tone: Tone
    fileprivate let action: () -> Void

    init(_ title: LocalizedStringKey, icon: Glyph, tone: Tone = .quiet, action: @escaping () -> Void) {
        self.title = title
        self.icon = icon
        self.tone = tone
        self.action = action
    }
}

/// A list of rows. Swiping one closes the one that was open.
struct ItemGroup<Rows: View>: View {
    @State private var open: UUID?

    private let label: LocalizedStringKey
    private let rows: Rows

    /// - Parameter label: Names the list for VoiceOver, like "Inbox".
    init(_ label: LocalizedStringKey, @ViewBuilder rows: () -> Rows) {
        self.label = label
        self.rows = rows()
    }

    var body: some View {
        VStack(spacing: 4) { rows }
            .environment(\.ily2aOpenRow, $open)
            .accessibilityElement(children: .contain)
            .accessibilityLabel(Text(label))
    }
}

extension EnvironmentValues {
    @Entry fileprivate var ily2aOpenRow: Binding<UUID?>?
}

/// A row: a picture or an icon, a title and a line of text, and something at the end. Swipe it for its actions:
///
///     ItemRow("Ada Lovelace", description: "The notes are ready.") { Avatar("Ada Lovelace") }
///         .onPress { open() }
///         .swipeable(trailing: [ItemAction("Archive", icon: .archive) { archive() }])
struct ItemRow<Media: View, End: View>: View {
    enum Variant { case plain, outline, glass }

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.layoutDirection) private var direction
    @Environment(\.dynamicTypeSize) private var textSize
    @Environment(\.ily2aOpenRow) private var openRow
    @State private var id = UUID()
    /// How far it's pulled: towards its end shows the leading actions, towards its start (below zero) the trailing ones.
    @State private var pull: CGFloat = 0
    /// Where it stood when the finger came down.
    @State private var rest: CGFloat = 0
    /// Pulled far enough for the outer action to run on its own.
    @State private var far = false
    @State private var width: CGFloat = 0

    private let title: LocalizedStringKey
    private let description: LocalizedStringKey?
    private let variant: Variant
    private let media: Media
    private let end: End
    private var press: (() -> Void)?
    private var leading: [ItemAction] = []
    private var trailing: [ItemAction] = []
    private var fullSwipe = true

    /// - Parameters:
    ///   - description: A line under the title.
    ///   - media: Before the words, like an Avatar.
    ///   - end: After the words, like a time, a Badge, or a button.
    init(
        _ title: LocalizedStringKey, description: LocalizedStringKey? = nil, variant: Variant = .plain,
        @ViewBuilder media: () -> Media, @ViewBuilder end: () -> End
    ) {
        self.title = title
        self.description = description
        self.variant = variant
        self.media = media()
        self.end = end()
    }

    /// The whole row is a button.
    func onPress(_ action: @escaping () -> Void) -> Self {
        var row = self
        row.press = action
        return row
    }

    /// Actions behind a swipe, the outer one first. VoiceOver finds them in the row's actions.
    /// - Parameter fullSwipe: A long swipe runs the outer action.
    func swipeable(leading: [ItemAction] = [], trailing: [ItemAction] = [], fullSwipe: Bool = true) -> Self {
        var row = self
        row.leading = leading
        row.trailing = trailing
        row.fullSwipe = fullSwipe
        return row
    }

    private static var tile: CGFloat { 72 }
    private static var gap: CGFloat { 6 }

    private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: theme.radius * 1.5) }
    /// A finger is the one thing that isn't turned round with the language.
    private var side: CGFloat { direction == .rightToLeft ? -1 : 1 }
    private var glide: Animation? { reduceMotion ? nil : Ily2aMotion.ease }

    var body: some View {
        face
            // An offset counts from the side the language starts on, as the pull does.
            .offset(x: pull)
            .background(alignment: .trailing) { tray(trailing, revealed: -pull) }
            .background(alignment: .leading) { tray(leading, revealed: pull) }
            .clipShape(shape)
            .contentShape(shape)
            .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
            .gesture(SidewaysDrag(isEnabled: isEnabled && !(leading.isEmpty && trailing.isEmpty)) { follow($0) })
            .opacity(isEnabled ? 1 : 0.5)
            .sensoryFeedback(.impact(weight: .light), trigger: far) { _, far in far }
            .onChange(of: openRow?.wrappedValue) { _, open in
                // Another one opened.
                if open != id, pull != 0 { close() }
            }
    }

    private var face: some View {
        // With very large text, the end goes under the words.
        let stacks = textSize.isAccessibilitySize
        let layout = stacks ? AnyLayout(VStackLayout(alignment: .leading, spacing: 0)) : AnyLayout(HStackLayout(spacing: 16))
        return layout {
            if let press {
                Button { pull == 0 ? press() : close() } label: { words }
                    .buttonStyle(RowTouch())
                    .modifier(RowActions(actions: isEnabled ? leading + trailing : []))
            } else {
                words
                    .accessibilityElement(children: .combine)
                    .modifier(RowActions(actions: isEnabled ? leading + trailing : []))
            }
            end.ily2aFont(14).foregroundStyle(theme.mutedForeground).padding(stacks ? [.leading, .bottom] : [], 12)
        }
        .padding(.trailing, stacks || End.self == EmptyView.self ? 0 : 12)
        .background {
            switch variant {
            case .plain, .outline: Color.clear
            case .glass: shape.fill(theme.surfaceBlur)
            }
        }
        .overlay { if variant != .plain { shape.strokeBorder(theme.border) } }
        .overlay {
            // Open, a tap closes it, wherever it lands.
            if pull != 0 { Color.clear.contentShape(Rectangle()).onTapGesture { close() }.accessibilityHidden(true) }
        }
    }

    private var words: some View {
        HStack(spacing: 16) {
            // The title says who or what it is.
            media.accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 2) {
                Text(title).ily2aFont(14, weight: .medium).foregroundStyle(theme.foreground)
                if let description { Text(description).ily2aFont(14).foregroundStyle(theme.mutedForeground).lineLimit(textSize.isAccessibilitySize ? nil : 2) }
            }
            .multilineTextAlignment(.leading)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(12)
        .frame(minHeight: 44)
    }

    // MARK: Swipe

    private func room(_ actions: [ItemAction]) -> CGFloat { CGFloat(actions.count) * (Self.tile + Self.gap) }

    @ViewBuilder private func tray(_ actions: [ItemAction], revealed: CGFloat) -> some View {
        if revealed > 0, !actions.isEmpty {
            let isTrailing = pull < 0
            // The outer action stands at the row's edge.
            let ordered = isTrailing ? Array(actions.indices.reversed()) : Array(actions.indices)
            HStack(spacing: Self.gap) {
                ForEach(ordered, id: \.self) { index in
                    let share = max(0, revealed / CGFloat(actions.count) - Self.gap)
                    Button {
                        close()
                        actions[index].action()
                    } label: {
                        VStack(spacing: 4) {
                            actions[index].icon.icon(20)
                            Text(actions[index].title).ily2aFont(12, weight: .medium).lineLimit(1)
                        }
                        .fixedSize()
                        .opacity(min(1, max(0, (share - 24) / 32)))
                    }
                    .buttonStyle(TileFace(tone: actions[index].tone))
                    // Pulled far, the outer one takes all the room: it's what will run.
                    .frame(width: far ? (index == 0 ? max(0, revealed - Self.gap) : 0) : share)
                    .opacity(far && index > 0 ? 0 : 1)
                }
            }
            .padding(isTrailing ? .leading : .trailing, Self.gap)
            .frame(width: revealed, alignment: isTrailing ? .trailing : .leading)
            // Its label stays one line in its tile.
            .dynamicTypeSize(...DynamicTypeSize.xxLarge)
            // VoiceOver has them as the row's actions.
            .accessibilityHidden(true)
        }
    }

    private func follow(_ step: SidewaysDrag.Step) {
        switch step {
        case .moved(let distance):
            if openRow?.wrappedValue != id { openRow?.wrappedValue = id }
            var next = rest + distance * side
            let actions = next > 0 ? leading : trailing
            let room = room(actions)
            let wide = next.magnitude > max(room + 48, width * 0.6)
            // Past its actions, or on a side with none, it gives less and less.
            if actions.isEmpty || (!fullSwipe && next.magnitude > room) {
                let past = next.magnitude - room
                next = (next < 0 ? -1 : 1) * (room + 24 * (1 - exp(-past / 80)))
            }
            pull = next
            let reaches = fullSwipe && !actions.isEmpty && wide
            if reaches != far { withAnimation(glide) { far = reaches } }
        case .ended(let distance, let speed):
            let actions = pull > 0 ? leading : trailing
            if far, let action = actions.first {
                close()
                action.action()
                return
            }
            // Where the finger was heading decides.
            let heading = rest + (distance + speed * 0.15) * side
            let opens = !actions.isEmpty && heading * pull > 0 && heading.magnitude > room(actions) / 2
            opens ? open(pull > 0 ? room(actions) : -room(actions)) : close()
        case .cancelled:
            rest == 0 ? close() : open(rest)
        }
    }

    private func open(_ place: CGFloat) {
        rest = place
        withAnimation(glide) {
            pull = place
            far = false
        }
    }

    private func close() {
        rest = 0
        if openRow?.wrappedValue == id { openRow?.wrappedValue = nil }
        withAnimation(glide) {
            pull = 0
            far = false
        }
    }
}

extension ItemRow where End == EmptyView {
    init(_ title: LocalizedStringKey, description: LocalizedStringKey? = nil, variant: Variant = .plain, @ViewBuilder media: () -> Media) {
        self.init(title, description: description, variant: variant, media: media) { EmptyView() }
    }
}

extension ItemRow where Media == EmptyView, End == EmptyView {
    init(_ title: LocalizedStringKey, description: LocalizedStringKey? = nil, variant: Variant = .plain) {
        self.init(title, description: description, variant: variant) { EmptyView() } end: { EmptyView() }
    }
}

private struct RowActions: ViewModifier {
    let actions: [ItemAction]

    func body(content: Content) -> some View {
        content.accessibilityActions {
            ForEach(actions.indices, id: \.self) { index in
                Button { actions[index].action() } label: { Text(actions[index].title) }
            }
        }
    }
}

private struct RowTouch: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(configuration.isPressed ? theme.itemHighlight : .clear, in: RoundedRectangle(cornerRadius: theme.radius * 1.5))
            .contentShape(Rectangle())
    }
}

private struct TileFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    let tone: ItemAction.Tone

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .foregroundStyle(tone == .quiet ? theme.foreground : tone == .primary ? theme.primaryForeground : theme.destructiveForeground)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(tone == .quiet ? theme.quietFill : tone == .primary ? theme.primary : theme.destructive, in: RoundedRectangle(cornerRadius: theme.radius * 1.5))
            .clipped()
            .contentShape(Rectangle())
            .opacity(configuration.isPressed ? 0.8 : 1)
    }
}
