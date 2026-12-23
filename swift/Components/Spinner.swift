import SwiftUI

/// A ring that spins, fills with your progress, and ends as a tick, in the colour of the text around it.
/// It keeps turning under Reduce Motion, so it never looks stuck.
struct Spinner: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var size: CGFloat = 20
    /// How far along it is, from 0 to 1: the ring fills. Without it, the ring spins.
    var progress: Double?
    /// Finished: the ring closes and turns into a tick.
    var done = false
    /// What VoiceOver says, like "Uploading". Leave it out when the text beside it already says so.
    var label: LocalizedStringKey?

    private var part: Double { done ? 1 : min(1, max(0, progress ?? 0)) }
    private var line: StrokeStyle { StrokeStyle(lineWidth: size * 2.5 / 24, lineCap: .round) }

    var body: some View {
        ZStack {
            if progress == nil, !done {
                TimelineView(.animation) { context in
                    ring(0.25)
                        .rotationEffect(.degrees(context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1) * 360))
                }
            } else {
                ZStack {
                    ring(1).opacity(0.2)
                    // A round cap draws a dot even at zero.
                    ring(part).rotationEffect(.degrees(-90)).opacity(part > 0 ? 1 : 0)
                }
                .animation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3), value: part)
                .opacity(done ? 0 : 1)
                .animation(reduceMotion ? nil : .easeOut(duration: 0.15).delay(done ? 0.1 : 0), value: done)
            }
            SpinnerTick()
                .trim(from: 0, to: done ? 1 : 0)
                .stroke(style: StrokeStyle(lineWidth: size * 2.25 / 24, lineCap: .round, lineJoin: .round))
                .animation(reduceMotion || !done ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32).delay(0.1), value: done)
                .opacity(done ? 1 : 0)
        }
        .frame(width: size, height: size)
        .accessibilityElement()
        .accessibilityLabel(label.map { Text($0) } ?? Text(verbatim: ""))
        .accessibilityValue(done ? Text("Done") : progress == nil ? Text("In progress") : Text(part, format: .percent.precision(.fractionLength(0))))
        .accessibilityAddTraits([.updatesFrequently, .isStaticText])
        .accessibilityHidden(label == nil)
    }

    private func ring(_ part: Double) -> some View {
        Circle().trim(from: 0, to: part).stroke(style: line).padding(size * 1.25 / 24)
    }
}

/// Hugeicons' tick-02, a third bigger about its centre.
private nonisolated struct SpinnerTick: Shape {
    func path(in rect: CGRect) -> Path {
        let unit = rect.width / 24
        var path = Path()
        path.move(to: CGPoint(x: 2.667 * unit, y: 14.667 * unit))
        path.addLine(to: CGPoint(x: 7.333 * unit, y: 19.333 * unit))
        path.addLine(to: CGPoint(x: 21.333 * unit, y: 4.667 * unit))
        return path
    }
}

extension View {
    /// Turns `shown` on once work has taken 300ms, and keeps it on for at least 500ms, so a spinner never flashes.
    func showsSpinner(while busy: Bool, _ shown: Binding<Bool>) -> some View {
        modifier(SpinnerTiming(busy: busy, shown: shown))
    }
}

private struct SpinnerTiming: ViewModifier {
    let busy: Bool
    @Binding var shown: Bool
    @State private var since = ContinuousClock.now

    func body(content: Content) -> some View {
        content.task(id: busy) {
            guard busy != shown else { return }
            let wait: Duration = busy ? .milliseconds(300) : .milliseconds(500) - since.duration(to: .now)
            if wait > .zero { try? await Task.sleep(for: wait) }
            guard !Task.isCancelled else { return }
            if busy { since = .now }
            shown = busy
        }
    }
}
