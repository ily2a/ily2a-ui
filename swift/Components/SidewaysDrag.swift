import SwiftUI

/// A finger that goes sideways. It's UIKit's own drag: a swipe up or down is left to the page, which scrolls.
struct SidewaysDrag: UIGestureRecognizerRepresentable {
    enum Step {
        /// Points from where it began: left is negative.
        case moved(CGFloat)
        /// Let go, that far, at that many points a second.
        case ended(CGFloat, speed: CGFloat)
        case cancelled
    }

    var isEnabled = true
    let act: (Step) -> Void
    /// Runs before the first step, with where the finger went down: points from this view's left edge.
    var began: (CGFloat) -> Void = { _ in }

    func makeCoordinator(converter: CoordinateSpaceConverter) -> SidewaysJudge { SidewaysJudge() }

    func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
        let recognizer = UIPanGestureRecognizer()
        recognizer.maximumNumberOfTouches = 1
        recognizer.delegate = context.coordinator
        recognizer.isEnabled = isEnabled
        return recognizer
    }

    func updateUIGestureRecognizer(_ recognizer: UIPanGestureRecognizer, context: Context) {
        if recognizer.isEnabled != isEnabled { recognizer.isEnabled = isEnabled }
    }

    func handleUIGestureRecognizerAction(_ recognizer: UIPanGestureRecognizer, context: Context) {
        // In the window: what's dragged moves.
        let distance = recognizer.translation(in: nil).x
        switch recognizer.state {
        case .began:
            began(context.converter.localLocation.x - distance)
            act(.moved(distance))
        case .changed: act(.moved(distance))
        case .ended: act(.ended(distance, speed: recognizer.velocity(in: nil).x))
        case .cancelled, .failed: act(.cancelled)
        default: break
        }
    }
}

/// Lets it begin only when it goes more across than along.
@MainActor final class SidewaysJudge: NSObject, UIGestureRecognizerDelegate {
    func gestureRecognizerShouldBegin(_ recognizer: UIGestureRecognizer) -> Bool {
        guard let drag = recognizer as? UIPanGestureRecognizer else { return true }
        let speed = drag.velocity(in: nil)
        return abs(speed.x) > abs(speed.y)
    }
}
