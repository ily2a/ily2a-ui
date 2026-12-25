import SwiftUI

extension EnvironmentValues {
    /// Already in a panel, like the DateField's, so the calendar leaves its own box off.
    @Entry var ily2aInPanel = false
}

/// A month of days to pick from: one, several, or a range. Swipe it sideways, or use its arrows, to turn the month.
/// The first day of the week and the names follow the phone's language. (Not called Calendar: that's Apple's.)
struct Ily2aCalendar: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.calendar) private var calendar
    @Environment(\.locale) private var locale
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.ily2aInPanel) private var inPanel
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Namespace private var thumb
    /// Any day of the month on show. Nil until it's turned, so it follows the pick.
    @State private var turnedTo: Date?
    @State private var forward = true
    /// The first end of a range, until the second is picked.
    @State private var pending: Date?
    /// The wheels are open.
    @State private var choosing = false

    fileprivate enum Pick {
        case one(Binding<Date?>)
        case several(Binding<Set<Date>>)
        case range(Binding<ClosedRange<Date>?>)
    }

    private let pick: Pick
    private let bounds: ClosedRange<Date>?
    private let monthPicker: Bool
    private let isUnavailable: (Date) -> Bool

    /// - Parameters:
    ///   - bounds: The first and last day that can be picked.
    ///   - monthPicker: The month's name opens wheels for the month and the year, for days far away like a birthday.
    ///   - isUnavailable: Days that can't be picked, like the weekends. They're crossed out.
    init(selection: Binding<Date?>, in bounds: ClosedRange<Date>? = nil, monthPicker: Bool = false, isUnavailable: @escaping (Date) -> Bool = { _ in false }) {
        self.init(pick: .one(selection), bounds: bounds, monthPicker: monthPicker, isUnavailable: isUnavailable)
    }

    /// Several days. Each is the start of its day.
    init(selection: Binding<Set<Date>>, in bounds: ClosedRange<Date>? = nil, monthPicker: Bool = false, isUnavailable: @escaping (Date) -> Bool = { _ in false }) {
        self.init(pick: .several(selection), bounds: bounds, monthPicker: monthPicker, isUnavailable: isUnavailable)
    }

    /// From one day to another: the first tap starts it, the second ends it.
    init(range: Binding<ClosedRange<Date>?>, in bounds: ClosedRange<Date>? = nil, monthPicker: Bool = false, isUnavailable: @escaping (Date) -> Bool = { _ in false }) {
        self.init(pick: .range(range), bounds: bounds, monthPicker: monthPicker, isUnavailable: isUnavailable)
    }

    private init(pick: Pick, bounds: ClosedRange<Date>?, monthPicker: Bool, isUnavailable: @escaping (Date) -> Bool) {
        self.pick = pick
        self.bounds = bounds
        self.monthPicker = monthPicker
        self.isUnavailable = isUnavailable
    }

    var body: some View {
        VStack(spacing: 8) {
            HStack {
                arrow(-1)
                title
                arrow(1)
            }
            VStack(spacing: 2) {
                weekdays
                // A new one for each month, so the thumb slides between days and never across a turned page.
                weeks
                    .modifier(TurnIn(from: reduceMotion ? 0 : forward ? 16 : -16))
                    .id(month)
            }
            // The wheels take the days' place, and the calendar keeps its height.
            .opacity(choosing ? 0 : 1)
            .allowsHitTesting(!choosing)
            .accessibilityHidden(choosing)
            .overlay { if choosing { wheels.transition(.opacity) } }
        }
        .padding(8)
        .background { if !inPanel { box.fill(theme.card) } }
        .overlay { if !inPanel { box.strokeBorder(theme.border) } }
        // The numbers sit in a grid of seven, so they grow a little and stop.
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .frame(maxWidth: 400)
        .contentShape(Rectangle())
        .simultaneousGesture(swipe)
        .opacity(isEnabled ? 1 : 0.5)
    }

    private var box: RoundedRectangle { RoundedRectangle(cornerRadius: theme.radius * 1.5) }

    private var month: Date { startOfMonth(turnedTo ?? pending ?? firstPick ?? .now) }

    private var firstPick: Date? {
        switch pick {
        case .one(let day): day.wrappedValue
        case .several(let days): days.wrappedValue.min()
        case .range(let range): range.wrappedValue?.lowerBound
        }
    }

    private func startOfMonth(_ day: Date) -> Date { calendar.dateInterval(of: .month, for: day)?.start ?? day }

    // MARK: The month and the year

    @ViewBuilder private var title: some View {
        let name = Text(month, format: .dateTime.month(.wide).year())
            .ily2aFont(14, weight: .medium)
            .foregroundStyle(theme.foreground)
            .multilineTextAlignment(.center)
        if monthPicker {
            Button { withAnimation(Ily2aMotion.ease) { choosing.toggle() } } label: {
                HStack(spacing: 4) {
                    name
                    Glyph.down.icon(16)
                        .foregroundStyle(theme.mutedForeground)
                        .rotationEffect(.degrees(choosing ? 180 : 0))
                        .animation(reduceMotion ? nil : Ily2aMotion.ease, value: choosing)
                }
                .frame(maxWidth: .infinity, minHeight: 44)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityHint(choosing ? Text("Goes back to the days") : Text("Opens the months and years"))
        } else {
            name.frame(maxWidth: .infinity).accessibilityAddTraits(.isHeader)
        }
    }

    private var wheels: some View {
        let months = calendar.standaloneMonthSymbols
        return HStack(spacing: 0) {
            Picker(selection: part(.month)) {
                ForEach(months.indices, id: \.self) { Text(verbatim: months[$0]).tag($0 + 1) }
            } label: { Text("Month") }
            Picker(selection: part(.year)) {
                ForEach(Array(years), id: \.self) { Text(verbatim: $0.formatted(.number.grouping(.never).locale(locale))).tag($0) }
            } label: { Text("Year") }
        }
        .pickerStyle(.wheel)
        .labelsHidden()
        .followsIly2aTheme()
    }

    private func part(_ part: Calendar.Component) -> Binding<Int> {
        Binding { calendar.component(part, from: month) } set: { value in
            var parts = calendar.dateComponents([.era, .year, .month], from: month)
            parts.setValue(value, for: part)
            guard var next = calendar.date(from: parts) else { return }
            if let bounds { next = min(max(next, startOfMonth(bounds.lowerBound)), startOfMonth(bounds.upperBound)) }
            forward = next > month
            turnedTo = next
        }
    }

    /// The bounds' years, or from 120 years ago to 20 from now.
    private var years: ClosedRange<Int> {
        let shown = calendar.component(.year, from: month), now = calendar.component(.year, from: .now)
        let first = bounds.map { max(calendar.component(.year, from: $0.lowerBound), now - 200) } ?? now - 120
        let last = bounds.map { min(calendar.component(.year, from: $0.upperBound), now + 200) } ?? now + 20
        return min(first, shown)...max(last, shown)
    }

    // MARK: Turning

    private func arrow(_ by: Int) -> some View {
        Button { turn(by) } label: {
            (by < 0 ? Glyph.left : Glyph.right).icon(20)
                .flipsForRightToLeftLayoutDirection(true)
                .foregroundStyle(theme.mutedForeground)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(ArrowPress(lean: reduceMotion ? 0 : by < 0 ? -2 : 2))
        .disabled(!canTurn(by))
        .accessibilityLabel(by < 0 ? Text("Previous month") : Text("Next month"))
    }

    private func canTurn(_ by: Int) -> Bool {
        guard let bounds else { return true }
        guard let next = calendar.date(byAdding: .month, value: by, to: month) else { return false }
        return by < 0 ? month > bounds.lowerBound : next <= bounds.upperBound
    }

    private func turn(_ by: Int) {
        guard isEnabled, canTurn(by), let next = calendar.date(byAdding: .month, value: by, to: month) else { return }
        forward = by > 0
        turnedTo = next
        AccessibilityNotification.Announcement(next.formatted(.dateTime.month(.wide).year().locale(locale))).post()
    }

    @Environment(\.layoutDirection) private var direction

    private var swipe: some Gesture {
        DragGesture(minimumDistance: 24).onEnded { value in
            let across = value.predictedEndTranslation.width
            guard !choosing, abs(across) > 80, abs(across) > abs(value.translation.height) * 2 else { return }
            turn((across < 0) == (direction == .leftToRight) ? 1 : -1)
        }
    }

    // MARK: Days

    private var weekdays: some View {
        let names = calendar.veryShortStandaloneWeekdaySymbols
        let first = calendar.firstWeekday - 1
        return HStack(spacing: 0) {
            ForEach(names.indices, id: \.self) { index in
                Text(verbatim: names[(index + first) % names.count])
                    .ily2aFont(12, weight: .medium)
                    .foregroundStyle(theme.mutedForeground)
                    .frame(maxWidth: .infinity, minHeight: 32)
            }
        }
        // Each day says its own.
        .accessibilityHidden(true)
    }

    /// Six weeks every month, so what's under the calendar never moves.
    private var weeks: some View {
        let lead = (calendar.component(.weekday, from: month) - calendar.firstWeekday + 7) % 7
        let days = (0..<42).compactMap { calendar.date(byAdding: .day, value: $0 - lead, to: month) }
        return Grid(horizontalSpacing: 0, verticalSpacing: 2) {
            ForEach(0..<6, id: \.self) { week in
                GridRow {
                    ForEach(days.dropFirst(week * 7).prefix(7), id: \.self) { day($0) }
                }
            }
        }
    }

    private func day(_ day: Date) -> some View {
        let state = state(of: day)
        let outside = !calendar.isDate(day, equalTo: month, toGranularity: .month)
        let today = calendar.isDateInToday(day)
        let crossed = isUnavailable(day)
        let open = !crossed && isInBounds(day)
        let solid = state == .picked || state == .start || state == .end
        return Button { choose(day) } label: {
            Text(day, format: .dateTime.day())
                .ily2aFont(14, weight: solid ? .medium : today ? .bold : .regular)
                .monospacedDigit()
                .strikethrough(crossed)
                .foregroundStyle(solid ? theme.primaryForeground : state == .middle || !outside ? theme.foreground : theme.mutedForeground)
                .frame(maxWidth: .infinity, minHeight: 44)
                .overlay(alignment: .bottom) {
                    // Today has a dot, so it isn't told by colour alone.
                    if today { Circle().fill(solid ? theme.primaryForeground : theme.foreground).frame(width: 4, height: 4).padding(.bottom, 6) }
                }
                .background { fill(state) }
                .contentShape(Rectangle())
        }
        .buttonStyle(DayPress(quiet: state == .none))
        .disabled(!open)
        .opacity(open ? 1 : 0.5)
        .accessibilityLabel(Text(day, format: .dateTime.weekday(.wide).day().month(.wide).year()))
        .accessibilityValue(today ? Text("Today") : Text(verbatim: ""))
        .accessibilityAddTraits(state == .none ? [] : .isSelected)
    }

    private enum DayState {
        case none, picked, start, middle, end
    }

    private func state(of day: Date) -> DayState {
        func same(_ other: Date) -> Bool { calendar.isDate(day, inSameDayAs: other) }
        switch pick {
        case .one(let picked):
            return picked.wrappedValue.map(same) == true ? .picked : .none
        case .several(let picked):
            return picked.wrappedValue.contains(where: same) ? .picked : .none
        case .range(let range):
            if let pending { return same(pending) ? .picked : .none }
            guard let range = range.wrappedValue else { return .none }
            let first = same(range.lowerBound), last = same(range.upperBound)
            if first || last { return first && last ? .picked : first ? .start : .end }
            return range.contains(day) ? .middle : .none
        }
    }

    @ViewBuilder private func fill(_ state: DayState) -> some View {
        let round = theme.radius - 2
        switch state {
        case .none: EmptyView()
        case .picked:
            if case .one = pick {
                RoundedRectangle(cornerRadius: round).fill(theme.primary).matchedGeometryEffect(id: "thumb", in: thumb)
            } else {
                RoundedRectangle(cornerRadius: round).fill(theme.primary)
            }
        // The days between are a band, with the two ends solid on its edges.
        case .middle: Rectangle().fill(theme.rangeFill)
        case .start: UnevenRoundedRectangle(topLeadingRadius: round, bottomLeadingRadius: round).fill(theme.primary)
        case .end: UnevenRoundedRectangle(bottomTrailingRadius: round, topTrailingRadius: round).fill(theme.primary)
        }
    }

    private func isInBounds(_ day: Date) -> Bool {
        guard let bounds else { return true }
        return day >= calendar.startOfDay(for: bounds.lowerBound) && day <= bounds.upperBound
    }

    private func choose(_ day: Date) {
        // It stays on the month it's on, unless the day belongs to the next one.
        forward = day > month
        turnedTo = day
        switch pick {
        case .one(let picked):
            withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { picked.wrappedValue = day }
        case .several(let picked):
            if let there = picked.wrappedValue.first(where: { calendar.isDate($0, inSameDayAs: day) }) {
                picked.wrappedValue.remove(there)
            } else {
                picked.wrappedValue.insert(day)
            }
        case .range(let range):
            if let start = pending {
                pending = nil
                // Never over a day that's taken.
                guard !crossesUnavailable(min(start, day), max(start, day)) else { return pending = day }
                range.wrappedValue = min(start, day)...max(start, day)
            } else {
                pending = day
                AccessibilityNotification.Announcement(String(localized: "Now pick the last day.")).post()
            }
        }
    }

    private func crossesUnavailable(_ first: Date, _ last: Date) -> Bool {
        var day = first
        while day < last {
            if isUnavailable(day) { return true }
            guard let next = calendar.date(byAdding: .day, value: 1, to: day) else { return false }
            day = next
        }
        return false
    }
}

/// A turned month comes in from the side it was turned from. The old one leaves at once.
private struct TurnIn: ViewModifier {
    @State private var shown = false
    let from: CGFloat

    func body(content: Content) -> some View {
        content
            .opacity(shown ? 1 : 0)
            .offset(x: shown ? 0 : from)
            .onAppear { withAnimation(Ily2aMotion.ease) { shown = true } }
    }
}

/// The arrow leans the way it goes.
private struct ArrowPress: ButtonStyle {
    @Environment(\.isEnabled) private var isEnabled
    let lean: CGFloat

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .offset(x: configuration.isPressed ? lean : 0)
            .opacity(isEnabled ? configuration.isPressed ? 0.7 : 1 : 0.5)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}

private struct DayPress: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    let quiet: Bool

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(quiet && configuration.isPressed ? theme.itemHighlight : .clear, in: RoundedRectangle(cornerRadius: theme.radius - 2))
    }
}
