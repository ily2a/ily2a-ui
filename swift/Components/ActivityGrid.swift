import SwiftUI

/// How much was done on a day.
nonisolated struct ActivityDay: Hashable, Sendable {
    let date: Date
    let count: Int

    init(_ date: Date, count: Int) {
        self.date = date
        self.count = count
    }
}

/// Days as squares, a column a week, brighter the more was done: `ActivityGrid("Workouts", days: days)`.
/// Tap one to read it.
struct ActivityGrid: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.locale) private var locale
    @Environment(\.calendar) private var calendar
    @State private var picked: Int?

    private let label: LocalizedStringKey
    private let days: [ActivityDay]
    private let count: (Int) -> String

    /// - Parameters:
    ///   - label: Names it, over the grid.
    ///   - days: One for each day, in any order. A day that isn't there counts as none.
    ///   - count: Says a number in words: `{ $0 == 1 ? "1 workout" : "\($0) workouts" }`.
    init(_ label: LocalizedStringKey, days: [ActivityDay], count: @escaping (Int) -> String = { $0.formatted() }) {
        self.label = label
        self.days = days
        self.count = count
    }

    private static var cell: CGFloat { 14 }
    private static var step: CGFloat { 18 }

    /// Every day from the first week's first to the last one, with what was done.
    private struct Board {
        var start = Date.distantPast
        var counts: [Int] = []
        /// The first day that's yours: the ones before it only fill the week.
        var first = 0
        var most = 0
        var weeks: Int { (counts.count + 6) / 7 }
    }

    private func board() -> Board {
        guard let earliest = days.map(\.date).min(), let latest = days.map(\.date).max(),
              let start = calendar.dateInterval(of: .weekOfYear, for: earliest)?.start else { return Board() }
        func place(_ date: Date) -> Int { calendar.dateComponents([.day], from: start, to: calendar.startOfDay(for: date)).day ?? 0 }
        var board = Board(start: start, counts: Array(repeating: 0, count: place(latest) + 1), first: place(earliest))
        for day in days where board.counts.indices.contains(place(day.date)) { board.counts[place(day.date)] += day.count }
        board.most = board.counts.max() ?? 0
        return board
    }

    var body: some View {
        let board = board()
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(label).ily2aFont(16, weight: .medium).foregroundStyle(theme.foreground)
                Text(verbatim: reading(board)).ily2aFont(14).monospacedDigit().foregroundStyle(theme.mutedForeground)
            }
            .accessibilityHidden(true)
            // It opens on the latest week.
            ScrollView(.horizontal) { grid(board) }
                .defaultScrollAnchor(.trailing)
                .scrollIndicators(.hidden)
                .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
            legend.frame(maxWidth: .infinity, alignment: .trailing)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text(label))
        .accessibilityValue(Text(verbatim: reading(board)))
        .accessibilityHint(Text("Swipe up or down to go through the days."))
        .accessibilityAdjustableAction { direction in
            guard !board.counts.isEmpty else { return }
            let last = board.counts.count - 1
            // The first swipe lands on the latest day.
            guard let picked else { return self.picked = last }
            self.picked = min(last, max(board.first, picked + (direction == .increment ? 1 : -1)))
        }
    }

    private func date(_ index: Int, in board: Board) -> Date { calendar.date(byAdding: .day, value: index, to: board.start) ?? board.start }

    /// The day that was tapped, or all of them together.
    private func reading(_ board: Board) -> String {
        guard let picked, board.counts.indices.contains(picked) else {
            let weeks = Duration.seconds(Double(board.weeks) * 7 * 86_400)
            let span = weeks.formatted(.units(allowed: [.weeks], width: .wide).locale(locale))
            return String(localized: "\(count(board.counts.reduce(0, +))) in \(span)")
        }
        let day = date(picked, in: board).formatted(Date.FormatStyle(locale: locale, calendar: calendar).weekday(.wide).day().month(.wide))
        return "\(day): \(count(board.counts[picked]))"
    }

    // MARK: Squares

    private func level(_ count: Int, most: Int) -> Int {
        count <= 0 || most <= 0 ? 0 : min(4, Int((Double(count) / Double(most) * 4).rounded(.up)))
    }

    private func fill(_ level: Int) -> Color {
        level == 0 ? theme.quietFill : theme.primary.opacity([0.3, 0.5, 0.75, 1][level - 1])
    }

    private func grid(_ board: Board) -> some View {
        let size = CGSize(width: max(0, CGFloat(board.weeks) * Self.step - 4), height: 7 * Self.step - 4)
        return VStack(alignment: .leading, spacing: 6) {
            months(board).frame(width: size.width, height: 16, alignment: .topLeading)
            // One drawing: a year is 365 squares.
            Canvas { drawing, _ in
                for index in board.counts.indices where index >= board.first {
                    let square = square(index)
                    let shape = Path(roundedRect: square, cornerRadius: 3)
                    drawing.fill(shape, with: .color(fill(level(board.counts[index], most: board.most))))
                    if index == picked {
                        drawing.stroke(Path(roundedRect: square.insetBy(dx: 0.75, dy: 0.75), cornerRadius: 2.5), with: .color(theme.foreground), lineWidth: 1.5)
                    }
                }
            }
            .frame(width: size.width, height: size.height)
            .contentShape(Rectangle())
            .onTapGesture { place in
                let index = Int(place.x / Self.step) * 7 + min(6, Int(place.y / Self.step))
                guard index >= board.first, board.counts.indices.contains(index) else { return }
                // Tapped again, it goes back to all of them.
                picked = picked == index ? nil : index
            }
            .sensoryFeedback(.selection, trigger: picked)
        }
        .padding(1)
        // Weeks run from left to right in every language.
        .environment(\.layoutDirection, .leftToRight)
    }

    private func square(_ index: Int) -> CGRect {
        CGRect(x: CGFloat(index / 7) * Self.step, y: CGFloat(index % 7) * Self.step, width: Self.cell, height: Self.cell)
    }

    /// Each month's name, over the week it starts in.
    private func months(_ board: Board) -> some View {
        let starts = (0..<board.weeks).filter { week in
            guard week > 0 else { return true }
            let one = calendar.component(.month, from: date(week * 7, in: board)), before = calendar.component(.month, from: date((week - 1) * 7, in: board))
            return one != before
        }
        // The first one leaves when the next would run into it.
        let shown = starts.count > 1 && starts[1] < 3 ? Array(starts.dropFirst()) : starts
        return ZStack(alignment: .topLeading) {
            ForEach(shown, id: \.self) { week in
                Text(verbatim: date(week * 7, in: board).formatted(Date.FormatStyle(locale: locale, calendar: calendar).month(.abbreviated)))
                    .ily2aFont(12)
                    .foregroundStyle(theme.mutedForeground)
                    .fixedSize()
                    .offset(x: CGFloat(week) * Self.step)
            }
        }
        // They stand on the grid's columns, so they don't grow into each other.
        .dynamicTypeSize(...DynamicTypeSize.large)
    }

    private var legend: some View {
        HStack(spacing: 4) {
            Text("Less").padding(.trailing, 4)
            ForEach(0..<5, id: \.self) { level in
                RoundedRectangle(cornerRadius: 3).fill(fill(level)).frame(width: Self.cell, height: Self.cell)
            }
            Text("More").padding(.leading, 4)
        }
        .ily2aFont(12)
        .foregroundStyle(theme.mutedForeground)
    }
}
