import SwiftUI

/// A track with a thumb, or a range with two. Drag a thumb and it opens round its number;
/// pull past an end and the track gives a little. (Not called Slider: that would replace Apple's in your app.)
struct Ily2aSlider: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// Where the finger went down on the track, while it drags.
    @State private var from: CGFloat?
    /// The thumb under the finger. In a range where both sit on one value, it waits to see which way it goes.
    @State private var held: Int?
    /// How far the track is pulled past an end: before the start is negative.
    @State private var stretch: CGFloat = 0
    @State private var width: CGFloat = 0
    @State private var heldWidths: [Int: CGFloat] = [:]

    private let label: LocalizedStringKey
    private let values: [Binding<Double>]
    private let thumbLabels: [LocalizedStringKey]
    private let bounds: ClosedRange<Double>
    private let step: Double?
    private let description: LocalizedStringKey?
    private let error: String?
    private let format: (Double) -> String

    /// - Parameters:
    ///   - step: The values it stops at, counted from the start. Without one, it stops anywhere.
    ///   - description: A line under the track.
    ///   - error: What's wrong. The slider shows as invalid while it's set.
    ///   - format: How the number reads, beside the label, in the thumb, and to VoiceOver.
    init(
        _ label: LocalizedStringKey, value: Binding<Double>, in bounds: ClosedRange<Double> = 0...100, step: Double? = 1,
        description: LocalizedStringKey? = nil, error: String? = nil, format: @escaping (Double) -> String = Ily2aSlider.plain
    ) {
        self.init(label: label, values: [value], thumbLabels: [], bounds: bounds, step: step, description: description, error: error, format: format)
    }

    /// Two thumbs, which stop at each other. `thumbLabels` tell them apart for VoiceOver.
    init(
        _ label: LocalizedStringKey, range: Binding<ClosedRange<Double>>, in bounds: ClosedRange<Double> = 0...100, step: Double? = 1,
        thumbLabels: (LocalizedStringKey, LocalizedStringKey) = ("Minimum", "Maximum"),
        description: LocalizedStringKey? = nil, error: String? = nil, format: @escaping (Double) -> String = Ily2aSlider.plain
    ) {
        let low = Binding { range.wrappedValue.lowerBound } set: { range.wrappedValue = min($0, range.wrappedValue.upperBound)...range.wrappedValue.upperBound }
        let high = Binding { range.wrappedValue.upperBound } set: { range.wrappedValue = range.wrappedValue.lowerBound...max($0, range.wrappedValue.lowerBound) }
        self.init(
            label: label, values: [low, high], thumbLabels: [thumbLabels.0, thumbLabels.1], bounds: bounds, step: step,
            description: description, error: error, format: format
        )
    }

    private init(
        label: LocalizedStringKey, values: [Binding<Double>], thumbLabels: [LocalizedStringKey], bounds: ClosedRange<Double>, step: Double?,
        description: LocalizedStringKey?, error: String?, format: @escaping (Double) -> String
    ) {
        self.label = label
        self.values = values
        self.thumbLabels = thumbLabels
        self.bounds = bounds
        self.step = step
        self.description = description
        self.error = error
        self.format = format
    }

    nonisolated static func plain(_ value: Double) -> String { value.formatted(.number.precision(.fractionLength(0...2))) }

    private static var dot: CGFloat { 20 }
    private static var give: CGFloat { 8 }

    private var motion: Animation? { reduceMotion ? nil : Ily2aMotion.ease }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .firstTextBaseline, spacing: 24) {
                    name
                    Spacer(minLength: 0)
                    reading
                }
                VStack(alignment: .leading, spacing: 4) {
                    name
                    reading
                }
            }
            .accessibilityHidden(true)
            control
            VStack(alignment: .leading, spacing: 4) {
                if let description {
                    Text(description).foregroundStyle(theme.mutedForeground)
                }
                if let error {
                    Text(error).foregroundStyle(theme.destructive)
                }
            }
            .ily2aFont(12)
            .accessibilityHidden(true)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
    }

    private var name: some View {
        Text(label).ily2aFont(16).foregroundStyle(theme.foreground)
    }

    private var reading: some View {
        Text(values.map { format($0.wrappedValue) }.joined(separator: " – "))
            .ily2aFont(14)
            .monospacedDigit()
            .foregroundStyle(theme.mutedForeground)
    }

    private var control: some View {
        let start = values.count == 1 ? min(0, stretch) : centre(0)
        let end = centre(values.count - 1)
        return ZStack(alignment: .leading) {
            Capsule()
                .fill(error == nil ? theme.sliderTrack : theme.destructive.opacity(0.4))
                .frame(height: 6)
                .padding(.leading, min(0, stretch))
                .padding(.trailing, -max(0, stretch))
            Capsule()
                .fill(theme.primary)
                .frame(width: max(0, end - start), height: 6)
                .offset(x: start)
            ForEach(values.indices, id: \.self) { index in
                thumb(index).zIndex(held == index ? 1 : 0)
            }
        }
        .frame(maxWidth: .infinity, minHeight: 44)
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        .contentShape(Rectangle())
        .onTapGesture { place in
            guard isEnabled, let near = nearest(to: place.x, way: 0) else { return }
            withAnimation(motion) { set(near, value(at: place.x)) }
        }
        // A swipe up or down that starts here is the page's.
        .gesture(SidewaysDrag(isEnabled: isEnabled) { step in
            switch step {
            case .moved(let distance): drag(by: distance)
            case .ended, .cancelled: release()
            }
        } began: { from = $0 })
        .accessibilityHidden(true)
        // Over the drag, not under it: a lone thumb's box would grow to the whole track.
        .overlay(alignment: .leading) {
            ZStack(alignment: .leading) {
                ForEach(values.indices, id: \.self) { index in
                    spoken(index).frame(width: 44, height: 44).offset(x: centre(index) - 22)
                }
            }
        }
        // Its start is on the left, where the drag counts from.
        .environment(\.layoutDirection, .leftToRight)
    }

    private func thumb(_ index: Int) -> some View {
        let value = values[index]
        let open = held == index
        let text = format(value.wrappedValue)
        // Open, it stays between the ends of the track.
        let reach = max(Self.dot, heldWidths[index] ?? Self.dot) / 2
        let centre = centre(index)
        let shown = open && width > reach * 2 ? min(max(centre, reach + min(0, stretch)), width - reach + max(0, stretch)) : centre
        return Text(text)
            .ily2aFont(12, weight: .bold)
            .monospacedDigit()
            .lineLimit(1)
            .fixedSize()
            .foregroundStyle(theme.primaryForeground)
            .padding(.horizontal, 10)
            .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { heldWidths[index] = $0 }
            .opacity(open ? 1 : 0)
            .frame(width: open ? max(28, heldWidths[index] ?? 28) : Self.dot)
            .frame(minHeight: open ? 28 : Self.dot, maxHeight: open ? nil : Self.dot)
            .background { Capsule().fill(theme.primary).shadow(color: theme.shadow, radius: 2, y: 1) }
            .clipShape(Capsule())
            .animation(motion, value: open)
            // It takes 44pt for a finger, and for VoiceOver's box.
            .frame(width: 44, height: 44)
            .contentShape(Rectangle())
            .offset(x: shown - 22)
    }

    /// What VoiceOver gets: a value to swipe up and down, by a step, or a tenth of the way without one.
    private func spoken(_ index: Int) -> some View {
        let value = values[index]
        return Color.clear
            .allowsHitTesting(false)
            .accessibilityElement()
            .accessibilityLabel(thumbLabels.isEmpty ? Text(label) : Text("\(Text(label)), \(Text(thumbLabels[index]))"))
            .accessibilityValue(format(value.wrappedValue))
            .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
            .accessibilityAdjustableAction { direction in
                guard isEnabled else { return }
                let by = step ?? (bounds.upperBound - bounds.lowerBound) / 10
                switch direction {
                case .increment: set(index, value.wrappedValue + by)
                case .decrement: set(index, value.wrappedValue - by)
                @unknown default: break
                }
            }
    }

    /// Kept between the ends, and on its side of the other thumb.
    private func set(_ index: Int, _ value: Double) {
        let low = index == 1 ? values[0].wrappedValue : bounds.lowerBound
        let high = index == 0 && values.count > 1 ? values[1].wrappedValue : bounds.upperBound
        let next = max(low, min(high, value))
        if next != values[index].wrappedValue { values[index].wrappedValue = next }
    }

    /// Where a thumb's middle sits. At the ends, the thumb's edge meets the track's.
    private func centre(_ index: Int) -> CGFloat {
        let span = bounds.upperBound - bounds.lowerBound
        let part = span > 0 ? (values[index].wrappedValue - bounds.lowerBound) / span : 0
        let x = Self.dot / 2 + min(1, max(0, part)) * max(0, width - Self.dot)
        return x + (stretch < 0 ? (part <= 0 ? stretch : 0) : part >= 1 ? stretch : 0)
    }

    private func value(at x: CGFloat) -> Double {
        let part = min(1, max(0, (x - Self.dot / 2) / max(1, width - Self.dot)))
        let raw = bounds.lowerBound + part * (bounds.upperBound - bounds.lowerBound)
        guard let step, step > 0 else { return raw }
        return min(bounds.upperBound, bounds.lowerBound + ((raw - bounds.lowerBound) / step).rounded() * step)
    }

    private func drag(by distance: CGFloat) {
        guard let from else { return }
        if held == nil { held = nearest(to: from, way: distance) }
        guard let held else { return }
        set(held, value(at: from + distance))
        pull(from + distance, by: held)
    }

    /// The thumb a touch there takes. `way` is how far the finger has gone since.
    private func nearest(to x: CGFloat, way distance: CGFloat) -> Int? {
        guard values.count > 1 else { return 0 }
        let low = centre(0), high = centre(1)
        guard low == high else { return abs(x - low) <= abs(x - high) ? 0 : 1 }
        // Both on one value: the way it goes, or the side it was pressed on, says which.
        let way = abs(x - low) > Self.dot / 2 ? x - low : distance
        return way == 0 ? nil : way < 0 ? 0 : 1
    }

    /// Past an end, the track gives less and less. In a range, only the thumb that can reach that end pulls on it.
    private func pull(_ x: CGFloat, by index: Int) {
        guard !reduceMotion else { return }
        func give(_ past: CGFloat) -> CGFloat { Self.give * (1 - exp(-past / 120)) }
        if x < 0, index == 0 {
            stretch = -give(-x)
        } else if x > width, index == values.count - 1 {
            stretch = give(x - width)
        } else {
            stretch = 0
        }
    }

    private func release() {
        from = nil
        held = nil
        guard stretch != 0 else { return }
        withAnimation(.interpolatingSpring(stiffness: 260, damping: 26)) { stretch = 0 }
    }
}
