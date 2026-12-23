import SwiftUI

/// A ring that spins, in the colour of the text around it.
/// It keeps turning under Reduce Motion, so it never looks stuck.
struct Spinner: View {
    var size: CGFloat = 20

    var body: some View {
        TimelineView(.animation) { context in
            Circle()
                .trim(from: 0, to: 0.25)
                .stroke(style: StrokeStyle(lineWidth: size * 2.5 / 24, lineCap: .round))
                .padding(size * 1.25 / 24)
                .rotationEffect(.degrees(context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1) * 360))
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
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
