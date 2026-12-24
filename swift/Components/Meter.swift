import SwiftUI

/// A reading within a known range, like storage used or a quota: `Meter("Storage", value: used, high: 0.9)`.
/// It goes up and down. For work that moves forward, use a ProgressView with `.progressViewStyle(.ily2a)`.
struct Meter: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private let label: LocalizedStringKey
    private let value: Double
    private let bounds: ClosedRange<Double>
    private let high: Double?
    private let format: (Double) -> String

    /// - Parameters:
    ///   - high: From this value up, the fill turns your destructive colour, like storage that's nearly full.
    ///   - format: How the value reads, beside the label and to VoiceOver. A percentage without it.
    init(_ label: LocalizedStringKey, value: Double, in bounds: ClosedRange<Double> = 0...1, high: Double? = nil, format: ((Double) -> String)? = nil) {
        self.label = label
        self.value = value
        self.bounds = bounds
        self.high = high
        self.format = format ?? { value in
            let span = bounds.upperBound - bounds.lowerBound
            return (span > 0 ? (value - bounds.lowerBound) / span : 0).formatted(.percent.precision(.fractionLength(0)))
        }
    }

    private var part: Double {
        let span = bounds.upperBound - bounds.lowerBound
        return span > 0 ? min(1, max(0, (value - bounds.lowerBound) / span)) : 0
    }

    private var over: Bool { high.map { value >= $0 } ?? false }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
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
            Capsule()
                .fill(theme.sliderTrack)
                .frame(height: 6)
                .overlay {
                    GeometryReader { space in
                        // A whole bar slides in from the start, so its end stays round.
                        Capsule()
                            .fill(over ? theme.destructive : theme.primary)
                            .offset(x: (part - 1) * space.size.width)
                            .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: part)
                    }
                }
                .clipShape(Capsule())
                .flipsForRightToLeftLayoutDirection(true)
        }
        .accessibilityElement()
        .accessibilityLabel(Text(label))
        // Red alone would say nothing to someone who can't see it.
        .accessibilityValue(over ? Text("\(format(value)), high") : Text(verbatim: format(value)))
    }

    private var name: some View { Text(label).ily2aFont(16).foregroundStyle(theme.foreground) }

    private var reading: some View {
        Text(verbatim: format(value)).ily2aFont(14).monospacedDigit().foregroundStyle(over ? theme.destructive : theme.mutedForeground)
    }
}
