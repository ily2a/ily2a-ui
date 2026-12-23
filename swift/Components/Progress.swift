import SwiftUI

/// ily2a's bar, for SwiftUI's own ProgressView: `ProgressView("Exporting video", value: done).progressViewStyle(.ily2a)`.
/// Its number turns into a tick at the end. Without a value, a light crosses the track: nobody knows how far it is.
/// `.ily2aError("…")` turns it red where it stopped, and says why.
struct Ily2aProgressStyle: ProgressViewStyle {
    func makeBody(configuration: Configuration) -> some View {
        ProgressBar(configuration: configuration)
    }
}

extension ProgressViewStyle where Self == Ily2aProgressStyle {
    static var ily2a: Self { Self() }
}

private struct ProgressBar: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.ily2aError) private var error
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    /// What the bar shows: it eases to a further value, and jumps to an earlier one, like a reset.
    @State private var shown: Double = 0

    let configuration: ProgressViewStyleConfiguration

    private var value: Double? { configuration.fractionCompleted }
    private var done: Bool { error == nil && (value ?? 0) >= 1 }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .firstTextBaseline, spacing: 24) {
                    configuration.label
                        .ily2aFont(16)
                        .foregroundStyle(theme.foreground)
                    Spacer(minLength: 0)
                    if value != nil { reading }
                }
                track
            }
            .accessibilityRepresentation {
                ProgressView(value: value) { configuration.label }.progressViewStyle(.linear)
            }
            if let error {
                Text(error).ily2aFont(12).foregroundStyle(theme.destructive)
            }
        }
        .onChange(of: value, initial: true) { old, new in
            let next = new ?? 0
            let forward = old != nil && old != new && next > shown
            withAnimation(forward && !reduceMotion ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.3) : nil) { shown = next }
        }
    }

    /// The bar closes first, then the tick draws where the number was.
    private var reading: some View {
        Group {
            if let own = configuration.currentValueLabel { own } else { Text(value ?? 0, format: .percent.precision(.fractionLength(0))) }
        }
        .ily2aFont(14)
        .monospacedDigit()
        .foregroundStyle(theme.mutedForeground)
        .opacity(done ? 0 : 1)
        .animation(reduceMotion || !done ? nil : .easeOut(duration: 0.2).delay(0.25), value: done)
        .overlay(alignment: .trailing) {
            Tick()
                .trim(from: 0, to: done ? 1 : 0)
                .stroke(theme.primary, style: StrokeStyle(lineWidth: 1.7, lineCap: .round, lineJoin: .round))
                .frame(width: 18, height: 18)
                .opacity(done ? 1 : 0)
                .animation(reduceMotion || !done ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32).delay(0.35), value: done)
        }
    }

    private var track: some View {
        Capsule()
            .fill(theme.sliderTrack)
            .frame(height: 6)
            .overlay {
                GeometryReader { space in
                    let width = space.size.width
                    if value != nil {
                        // Full width, sliding in from the start, so its round end keeps its shape.
                        Capsule()
                            .fill(error == nil ? theme.primary : theme.destructive)
                            .offset(x: (min(1, max(0, shown)) - 1) * width)
                    } else if error != nil {
                        Capsule().fill(theme.destructive)
                    } else if reduceMotion {
                        // Held still, it's a faint full bar, so it doesn't read as a number.
                        Capsule().fill(theme.primary).opacity(0.4)
                    } else {
                        Sweep(width: width).foregroundStyle(theme.primary)
                    }
                }
            }
            .clipShape(Capsule())
            // It fills from the left, where the offset counts from.
            .environment(\.layoutDirection, .leftToRight)
    }
}

/// A light two fifths as wide as the track, from before its start to past its end.
private struct Sweep: View {
    let width: CGFloat

    var body: some View {
        TimelineView(.animation) { context in
            let part = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.6) / 1.6
            let eased = part < 0.5 ? 2 * part * part : 1 - pow(-2 * part + 2, 2) / 2
            Capsule().frame(width: width * 0.4).offset(x: (eased * 1.4 - 0.4) * width)
        }
    }
}

/// Hugeicons' tick-02, a third bigger about its centre.
private nonisolated struct Tick: Shape {
    func path(in rect: CGRect) -> Path {
        let unit = rect.width / 24
        var path = Path()
        path.move(to: CGPoint(x: 2.667 * unit, y: 14.667 * unit))
        path.addLine(to: CGPoint(x: 7.333 * unit, y: 19.333 * unit))
        path.addLine(to: CGPoint(x: 21.333 * unit, y: 4.667 * unit))
        return path
    }
}
