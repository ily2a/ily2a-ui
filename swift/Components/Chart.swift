import Charts
import SwiftUI

/// One line, or one set of bars: its name, and a number for each label along the bottom.
nonisolated struct ChartSeries: Identifiable, Sendable {
    var id: String { name }
    let name: String
    let values: [Double]
    let color: Color?

    /// - Parameter color: Without one, the theme's chart colours, in order.
    init(_ name: String, values: [Double], color: Color? = nil) {
        self.name = name
        self.values = values
        self.color = color
    }
}

/// A line, area, bar, pie, or donut chart in your theme's chart colours, on Apple's Swift Charts. Slide a finger along it,
/// or tap a point or a slice, and its numbers show. Further down a page, it draws itself in when you scroll to it.
struct Ily2aChart: View {
    nonisolated enum Kind: Sendable { case line, area, bar, pie, donut }

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.layoutDirection) private var direction
    @State private var current: Int?
    /// How much of it is drawn. Nil until it's known whether it's on the screen.
    @State private var drawn: Double?
    @State private var tipSize = CGSize.zero
    /// The total's, in a donut's hole. Zero when there's no room for it.
    @State private var sumSize = CGSize.zero
    /// Between the axis and the right edge. The bars' width comes from it.
    @State private var plotWidth: CGFloat = 0
    /// How much larger than usual the reader's text is.
    @ScaledMetric(relativeTo: .callout) private var growth: CGFloat = 1

    private let label: LocalizedStringKey
    private let kind: Kind
    private let labels: [String]
    private let series: [ChartSeries]
    private let height: CGFloat
    private let empty: LocalizedStringKey
    private let format: ((Double) -> String)?

    /// - Parameters:
    ///   - label: Names the chart for VoiceOver, like "Visits by month".
    ///   - labels: Under each point, like the months, or each slice's name.
    ///   - series: Up to five. A pie or a donut draws the first, up to five slices, clockwise from the top.
    ///   - height: Its legend included. It grows with the reader's text, up to 1.8 times, so the numbers keep their room.
    ///   - empty: Shown when there's nothing to draw.
    ///   - format: Writes a number, on the axis and beside the finger. Without it, the reader's own way.
    init(
        _ label: LocalizedStringKey, _ kind: Kind = .line, labels: [String], series: [ChartSeries], height: CGFloat = 288,
        empty: LocalizedStringKey = "No data yet.", format: ((Double) -> String)? = nil
    ) {
        self.label = label
        self.kind = kind
        self.labels = labels
        self.series = series
        self.height = height
        self.empty = empty
        self.format = format
    }

    private var isRound: Bool { kind == .pie || kind == .donut }
    private var points: [ChartPoint] { ChartPoint.all(labels) }
    private var nothing: Bool { labels.isEmpty || series.isEmpty || (isRound && total == 0) }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            legend
            // A chart runs from left to right in every language.
            Group {
                if nothing {
                    Text(empty).ily2aFont(14).foregroundStyle(theme.mutedForeground).frame(maxWidth: .infinity, maxHeight: .infinity)
                } else if isRound {
                    round.environment(\.layoutDirection, .leftToRight)
                } else {
                    flat.environment(\.layoutDirection, .leftToRight)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .frame(height: height * min(max(growth, 1), 1.8))
        .onGeometryChange(for: Bool.self) { Self.isSeen($0) } action: { arrive($0) }
        // New numbers can be fewer.
        .onChange(of: labels.count) { current = nil }
        .onChange(of: kind) { current = nil }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
        .accessibilityValue(Text(verbatim: current.map(reading) ?? ""))
    }

    // MARK: Drawing in

    /// Whether two fifths of it show in what scrolls, if anything does.
    private nonisolated static func isSeen(_ geometry: GeometryProxy) -> Bool {
        guard let window = geometry.bounds(of: .scrollView) else { return true }
        let box = CGRect(origin: .zero, size: geometry.size), shown = box.intersection(window)
        return !shown.isNull && shown.height >= min(box.height, window.height) * 0.4
    }

    /// On the screen from the start, it's simply there. Scrolled to, it draws in, once.
    private func arrive(_ seen: Bool) {
        if drawn == nil {
            drawn = seen || reduceMotion ? 1 : 0
        } else if seen, drawn == 0 {
            withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.6)) { drawn = 1 }
        }
    }

    // MARK: Legend

    @ViewBuilder private var legend: some View {
        let keys = isRound ? points.map { ($0.name, tint($0.index)) } : series.enumerated().map { ($1.name, color($1, $0)) }
        if keys.count > 1, !nothing {
            Flow(spacing: 12) {
                ForEach(keys.indices, id: \.self) { index in
                    HStack(spacing: 8) {
                        RoundedRectangle(cornerRadius: kind == .line ? 1 : 2).fill(keys[index].1).frame(width: kind == .line ? 12 : 10, height: kind == .line ? 2 : 10)
                        Text(verbatim: keys[index].0).ily2aFont(14).foregroundStyle(theme.mutedForeground)
                    }
                }
            }
            // The points and the slices say their names themselves.
            .accessibilityHidden(true)
        }
    }

    private func tint(_ index: Int) -> Color {
        let colors = theme.chart
        return colors.isEmpty ? theme.primary : colors[index % colors.count]
    }

    private func color(_ each: ChartSeries, _ index: Int) -> Color { each.color ?? tint(index) }

    // MARK: Lines, areas, and bars

    /// The axes stop growing here, to leave the chart its room. The numbers beside the finger don't.
    private static let largest = DynamicTypeSize.accessibility2

    private var ticks: [Double] {
        let all = series.flatMap(\.values).filter(\.isFinite)
        let low = min(0, all.min() ?? 0), high = max(0, all.max() ?? 0)
        return Self.ticks(from: low, to: high == low ? low + 1 : high)
    }

    private var flat: some View {
        let ticks = self.ticks
        return Chart {
            ForEach(Array(series.enumerated()), id: \.offset) { index, each in
                switch kind {
                case .bar: bars(each, color(each, index))
                case .area:
                    area(each, color(each, index))
                    line(each, color(each, index))
                default: line(each, color(each, index))
                }
            }
        }
        .chartLegend(.hidden)
        .chartXScale(domain: points.map(\.key))
        .chartYScale(domain: (ticks.first ?? 0)...(ticks.last ?? 1))
        .chartYAxis {
            AxisMarks(position: .leading, values: ticks) { mark in
                AxisGridLine().foregroundStyle(theme.border)
                AxisValueLabel(collisionResolution: .greedy) {
                    if let value = mark.as(Double.self) { Text(verbatim: tick(value)).ily2aFont(12).monospacedDigit().foregroundStyle(theme.mutedForeground).dynamicTypeSize(...Self.largest) }
                }
            }
        }
        .chartXAxis {
            AxisMarks { mark in
                AxisValueLabel(collisionResolution: .greedy) {
                    if let key = mark.as(String.self) { Text(verbatim: key).ily2aFont(12).foregroundStyle(theme.mutedForeground).dynamicTypeSize(...Self.largest) }
                }
            }
        }
        // The lines come in from the left. The mask is a little larger than the plot, for a line's round ends.
        .chartPlotStyle { plot in
            plot
                .mask(alignment: .leading) { Rectangle().padding(-8).scaleEffect(x: kind == .bar ? 1 : CGFloat(drawn ?? 0), anchor: .leading) }
                .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { plotWidth = $0 }
        }
        .chartOverlay { chart in
            GeometryReader { geometry in
                if let frame = chart.plotFrame { reader(chart, geometry[frame], in: geometry.size) }
            }
        }
    }

    private func value(_ each: ChartSeries, _ index: Int) -> Double {
        each.values.indices.contains(index) && each.values[index].isFinite ? each.values[index] : 0
    }

    private func line(_ each: ChartSeries, _ color: Color) -> some ChartContent {
        ForEach(points) { point in
            LineMark(x: .value("Label", point.key), y: .value(each.name, value(each, point.index)), series: .value("Series", each.name))
                .interpolationMethod(.monotone)
                .lineStyle(StrokeStyle(lineWidth: 2, lineCap: .round, lineJoin: .round))
                .foregroundStyle(color)
                .accessibilityLabel(Text(verbatim: point.name))
                .accessibilityValue(Text(verbatim: "\(each.name) \(write(value(each, point.index)))"))
        }
    }

    private func area(_ each: ChartSeries, _ color: Color) -> some ChartContent {
        ForEach(points) { point in
            AreaMark(x: .value("Label", point.key), y: .value(each.name, value(each, point.index)), series: .value("Series", each.name), stacking: .unstacked)
                .interpolationMethod(.monotone)
                .foregroundStyle(color.opacity(0.1))
                // The line on its edge says it.
                .accessibilityHidden(true)
        }
    }

    /// Up to 24 points, so a few bars don't turn into blocks, with 2 between those of one label.
    private var barWidth: CGFloat {
        let count = CGFloat(max(series.count, 1)), place = plotWidth / CGFloat(max(labels.count, 1)) * 0.7
        return max(2, min(24, (place - 2 * (count - 1)) / count))
    }

    private func bars(_ each: ChartSeries, _ color: Color) -> some ChartContent {
        // None until the plot's width is known, or they'd show too thin first.
        let grown = plotWidth > 0 ? (drawn ?? 0) : 0
        return ForEach(points) { point in
            let amount = value(each, point.index), up = amount >= 0
            BarMark(x: .value("Label", point.key), y: .value(each.name, amount * grown), width: .fixed(barWidth))
                .position(by: .value("Series", each.name), span: .fixed((barWidth + 2) * CGFloat(series.count)))
                // Round at its value, square at the baseline.
                .clipShape(UnevenRoundedRectangle(topLeadingRadius: up ? 4 : 0, bottomLeadingRadius: up ? 0 : 4, bottomTrailingRadius: up ? 0 : 4, topTrailingRadius: up ? 4 : 0))
                .foregroundStyle(color)
                .opacity(current == nil || current == point.index ? 1 : 0.45)
                .accessibilityLabel(Text(verbatim: point.name))
                .accessibilityValue(Text(verbatim: "\(each.name) \(write(amount))"))
        }
    }

    // MARK: Under the finger

    /// The middle of each label's place, across the plot.
    private func middles(_ chart: ChartProxy, _ width: CGFloat) -> [CGFloat] {
        points.map { point in
            if let range = chart.positionRange(forX: point.key) { return (range.lowerBound + range.upperBound) / 2 }
            return width * (CGFloat(point.index) + 0.5) / CGFloat(max(points.count, 1))
        }
    }

    private func reader(_ chart: ChartProxy, _ plot: CGRect, in size: CGSize) -> some View {
        let middles = self.middles(chart, plot.width)
        func nearest(_ x: CGFloat) -> Int? { middles.indices.min { abs(middles[$0] - x) < abs(middles[$1] - x) } }
        return ZStack(alignment: .topLeading) {
            FingerReader { x in show(x.flatMap(nearest)) } onTap: { point in
                let index = nearest(point.x)
                show(index == current ? nil : index)
            }
            .frame(width: plot.width, height: plot.height)
            .offset(x: plot.minX, y: plot.minY)
            if let current, middles.indices.contains(current) {
                let x = plot.minX + middles[current]
                if kind != .bar {
                    theme.mutedForeground.frame(width: 1, height: plot.height).offset(x: x - 0.5, y: plot.minY).allowsHitTesting(false)
                    ForEach(Array(series.enumerated()), id: \.offset) { index, each in
                        if let y = chart.position(forY: value(each, current)) {
                            Circle()
                                .fill(color(each, index))
                                .frame(width: 8, height: 8)
                                .background { Circle().fill(theme.background).padding(-2) }
                                .offset(x: x - 4, y: plot.minY + y - 4)
                                .allowsHitTesting(false)
                        }
                    }
                }
                // Beside the point, on the side with more room, and always on the chart.
                let left = middles[current] > plot.width / 2 ? x - 12 - tipSize.width : x + 12
                tip(current).offset(x: min(max(0, left), max(0, size.width - tipSize.width)), y: plot.minY)
            }
        }
        // A drawing beside the points, which VoiceOver reads by themselves.
        .accessibilityHidden(true)
    }

    /// From one point to the next it glides. The first is simply there.
    private func show(_ index: Int?) {
        guard index != current else { return }
        let glides = index != nil && current != nil && !reduceMotion
        withAnimation(glides ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.15) : nil) { current = index }
    }

    private func tip(_ index: Int) -> some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        return VStack(alignment: .leading, spacing: 6) {
            Text(verbatim: labels[index]).ily2aFont(12).foregroundStyle(theme.mutedForeground)
            if isRound {
                row(tint(index), write(amount(index)), series[0].name)
                Text("\(share(index)) of the total").ily2aFont(14).foregroundStyle(theme.mutedForeground)
            } else {
                ForEach(Array(series.enumerated()), id: \.offset) { place, each in row(color(each, place), write(value(each, index)), each.name) }
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .frame(minWidth: 128, alignment: .leading)
        // As wide as its words. With very large text they wrap at the chart's edge.
        .fixedSize(horizontal: false, vertical: true)
        .background { shape.fill(theme.card).shadow(color: theme.shadow, radius: 16, y: 8) }
        .overlay { shape.strokeBorder(theme.border) }
        .onGeometryChange(for: CGSize.self) { $0.size } action: { tipSize = $0 }
        .allowsHitTesting(false)
        .environment(\.layoutDirection, direction)
    }

    private func row(_ color: Color, _ number: String, _ name: String) -> some View {
        HStack(spacing: 8) {
            Capsule().fill(color).frame(width: 12, height: 2)
            Text(verbatim: number).ily2aFont(14, weight: .medium).monospacedDigit().foregroundStyle(theme.foreground).fixedSize()
            Text(verbatim: name).ily2aFont(14).foregroundStyle(theme.mutedForeground)
        }
    }

    // MARK: Pies and donuts

    private func amount(_ index: Int) -> Double { series.first.map { max(0, value($0, index)) } ?? 0 }
    private var total: Double { labels.indices.reduce(0) { $0 + amount($1) } }
    private func share(_ index: Int) -> String { (total > 0 ? amount(index) / total : 0).formatted(.percent.precision(.fractionLength(0...1))) }

    private var round: some View {
        GeometryReader { geometry in
            let side = min(geometry.size.width, geometry.size.height)
            let center = CGPoint(x: geometry.size.width / 2, y: geometry.size.height / 2)
            ZStack(alignment: .topLeading) {
                Chart(points) { point in
                    SectorMark(angle: .value(point.name, amount(point.index)), innerRadius: .ratio(kind == .donut ? 0.6 : 0), angularInset: 1)
                        .foregroundStyle(tint(point.index))
                        .opacity(current == nil || current == point.index ? 1 : 0.45)
                        .accessibilityLabel(Text(verbatim: point.name))
                        .accessibilityValue(Text("\(write(amount(point.index))), \(share(point.index)) of the total"))
                }
                .chartLegend(.hidden)
                .frame(width: side, height: side)
                // It sweeps in like a clock's hand.
                .mask { Sweep(part: drawn ?? 0).padding(-1) }
                .position(center)
                if kind == .donut { middle(side * 0.6 - 16).position(center).allowsHitTesting(false) }
                Color.clear
                    .contentShape(Rectangle())
                    .onTapGesture { point in
                        let index = slice(at: point, center: center, radius: side / 2)
                        show(index == current ? nil : index)
                    }
                    .accessibilityHidden(true)
                if let current, labels.indices.contains(current) {
                    let at = tipPlace(current, center: center, radius: side / 2, in: geometry.size)
                    tip(current).offset(x: at.x, y: at.y).accessibilityHidden(true)
                }
            }
        }
    }

    /// The total, in the hole: in full, or short, or in smaller text, whichever fits first.
    private func middle(_ room: CGFloat) -> some View {
        let short = format == nil ? total.formatted(.number.notation(.compactName).precision(.fractionLength(0...1))) : write(total)
        return ViewThatFits {
            sum(write(total))
            sum(short)
            sum(write(total)).dynamicTypeSize(...DynamicTypeSize.accessibility1)
            sum(short).dynamicTypeSize(...DynamicTypeSize.accessibility1)
            sum(short).dynamicTypeSize(...DynamicTypeSize.large)
            Color.clear.frame(width: 0, height: 0)
        }
        .onGeometryChange(for: CGSize.self) { $0.size } action: { sumSize = $0 }
        .frame(width: max(0, room), height: max(0, room))
    }

    private func sum(_ number: String) -> some View {
        VStack(spacing: 2) {
            Text(verbatim: number).ily2aFont(24, weight: .bold).monospacedDigit().foregroundStyle(theme.foreground)
            Text(verbatim: series[0].name).ily2aFont(14).foregroundStyle(theme.mutedForeground)
        }
        .fixedSize()
    }

    /// Where a slice starts and ends, in turns from the top.
    private func turns(_ index: Int) -> (from: Double, to: Double) {
        guard total > 0 else { return (from: 0, to: 0) }
        let before = labels.indices.prefix(index).reduce(0) { $0 + amount($1) }
        return (from: before / total, to: (before + amount(index)) / total)
    }

    private func slice(at point: CGPoint, center: CGPoint, radius: CGFloat) -> Int? {
        let x = point.x - center.x, y = point.y - center.y, distance = hypot(x, y)
        // A little past the edge still counts. The hole doesn't.
        guard distance <= radius + 8, distance >= (kind == .donut ? radius * 0.6 - 4 : 0) else { return nil }
        let turn = (Double(atan2(x, -y)) / (2 * .pi) + 1).truncatingRemainder(dividingBy: 1)
        return labels.indices.first { turn >= turns($0).from && turn < turns($0).to }
    }

    /// Past the slice's outer edge, and always on the chart. Where there's no room for that beside a donut's total, over or under it.
    private func tipPlace(_ index: Int, center: CGPoint, radius: CGFloat, in size: CGSize) -> CGPoint {
        let turn = turns(index), angle = (turn.from + turn.to) * Double.pi
        let edge = CGPoint(x: center.x + radius * CGFloat(sin(angle)), y: center.y - radius * CGFloat(cos(angle)))
        let left = sin(angle) >= 0 ? edge.x + 12 : edge.x - 12 - tipSize.width
        let x = min(max(0, left), max(0, size.width - tipSize.width))
        func kept(_ y: CGFloat) -> CGFloat { min(max(0, y), max(0, size.height - tipSize.height)) }
        let beside = kept(edge.y - tipSize.height / 2)
        guard kind == .donut, sumSize.width > 0 else { return CGPoint(x: x, y: beside) }
        let sum = CGRect(x: center.x - sumSize.width / 2, y: center.y - sumSize.height / 2, width: sumSize.width, height: sumSize.height)
        func covers(_ sum: CGRect, at y: CGFloat) -> Bool { CGRect(origin: CGPoint(x: x, y: y), size: tipSize).intersects(sum) }
        guard covers(sum.insetBy(dx: -6, dy: -6), at: beside) else { return CGPoint(x: x, y: beside) }
        let over = kept(sum.minY - 6 - tipSize.height), under = kept(sum.maxY + 6)
        return CGPoint(x: x, y: (edge.y < center.y ? [over, under] : [under, over]).first { !covers(sum, at: $0) } ?? beside)
    }

    // MARK: Words and numbers

    private func write(_ number: Double) -> String { format?(number) ?? number.formatted(.number.precision(.fractionLength(0...2))) }

    /// Short on the axis: 12K.
    private func tick(_ number: Double) -> String {
        if let format { return format(number) }
        let long = (ticks.last ?? 0) >= 10_000
        return long ? number.formatted(.number.notation(.compactName).precision(.fractionLength(0...1))) : number.formatted(.number.precision(.fractionLength(0...2)))
    }

    /// "Jul: Desktop 1,240, Mobile 860".
    private func reading(_ index: Int) -> String {
        guard labels.indices.contains(index), !series.isEmpty else { return "" }
        let numbers = isRound ? ["\(series[0].name) \(write(amount(index)))", share(index)] : series.map { "\($0.name) \(write(value($0, index)))" }
        return "\(labels[index]): \(numbers.formatted(.list(type: .and, width: .narrow)))"
    }

    /// Round numbers from under the lowest to over the highest, a few of them.
    private static func ticks(from low: Double, to high: Double) -> [Double] {
        let rough = (high - low) / 4
        guard rough.isFinite, rough > 0 else { return [0, 1] }
        let magnitude = pow(10, floor(log10(rough)))
        let step = ([1, 2, 5, 10].first { $0 * magnitude >= rough } ?? 10) * magnitude
        let first = Int((low / step).rounded(.down)), last = Int((high / step).rounded(.up))
        return (first...last).map { Double($0) * step }
    }
}

/// A place along the bottom, or a slice.
private nonisolated struct ChartPoint: Identifiable {
    let index: Int
    let name: String
    /// The name again, but never the same twice: two weeks can both have a Monday. What's added has no width.
    let key: String
    var id: Int { index }

    static func all(_ names: [String]) -> [ChartPoint] {
        var seen: [String: Int] = [:]
        return names.enumerated().map { index, name in
            let times = seen[name, default: 0]
            seen[name] = times + 1
            return ChartPoint(index: index, name: name, key: name + String(repeating: "\u{200B}", count: times))
        }
    }
}

/// A slide sideways, with where the finger is, and nil once it's gone. A swipe up or down scrolls the page. And taps.
private struct FingerReader: View {
    @State private var from: CGFloat = 0
    let onSlide: (CGFloat?) -> Void
    let onTap: (CGPoint) -> Void

    var body: some View {
        Color.clear
            .contentShape(Rectangle())
            .onTapGesture { onTap($0) }
            .gesture(SidewaysDrag { step in
                if case .moved(let distance) = step { onSlide(from + distance) } else { onSlide(nil) }
            } began: { from = $0 })
    }
}

/// A slice of a circle from the top, clockwise: all of it at 1.
private nonisolated struct Sweep: Shape {
    var part: Double
    var animatableData: Double {
        get { part }
        set { part = newValue }
    }

    func path(in rect: CGRect) -> Path {
        guard part < 1 else { return Path(rect) }
        let center = CGPoint(x: rect.midX, y: rect.midY)
        var path = Path()
        path.move(to: center)
        path.addArc(center: center, radius: hypot(rect.width, rect.height) / 2, startAngle: .degrees(-90), endAngle: .degrees(-90 + 360 * max(0, part)), clockwise: false)
        path.closeSubpath()
        return path
    }
}
