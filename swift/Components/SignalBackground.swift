import SwiftUI

extension View {
    /// A head made of night sky, whose signal breaks into waves of split light and now and then locks.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func signalBackground(paused: Bool = false) -> some View {
        sceneBackground("signalScene", paused: paused, extra: [.floatArray(SignalOutline.rows)]) { layout in
            layout.beside ? ScenePlace(layout.right + min(layout.room * 0.54, 0.36), 0.3, min(0.42, layout.room * 0.9), -0.5)
                : ScenePlace(layout.half * 0.3, -0.5 + layout.under * 0.95, max(0.12, layout.under * 0.72), -0.5)
        }
    }
}

/// The head's outline, in head heights: how far below the crown, then where the edge is.
private nonisolated enum SignalOutline {
    private typealias Point = (down: Double, across: Double)

    private static let face: [Point] = [
        (0, 0.04), (0.02, -0.07), (0.05, -0.155), (0.1, -0.235), (0.16, -0.29), (0.24, -0.33), (0.32, -0.348),
        (0.385, -0.36), (0.415, -0.362), (0.455, -0.338), (0.49, -0.35), (0.55, -0.398), (0.595, -0.44), (0.62, -0.444),
        (0.642, -0.405), (0.66, -0.372), (0.69, -0.384), (0.715, -0.398), (0.735, -0.372), (0.755, -0.386), (0.785, -0.382),
        (0.815, -0.348), (0.85, -0.354), (0.895, -0.362), (0.935, -0.34), (0.965, -0.28), (0.995, -0.18), (1.04, -0.095),
        (1.12, -0.07), (1.25, -0.068), (1.36, -0.09), (1.44, -0.16), (1.54, -0.31), (1.7, -0.5), (1.95, -0.64),
    ]
    private static let back: [Point] = [
        (0, 0.06), (0.02, 0.18), (0.05, 0.265), (0.1, 0.345), (0.16, 0.395), (0.24, 0.432), (0.33, 0.447), (0.43, 0.443),
        (0.53, 0.42), (0.63, 0.38), (0.73, 0.33), (0.83, 0.295), (0.95, 0.28), (1.08, 0.285), (1.2, 0.315), (1.3, 0.385),
        (1.38, 0.5), (1.46, 0.65), (1.56, 0.78), (1.7, 0.88), (1.95, 0.95),
    ]

    /// Face and back edge, one pair per row, as the shader reads them.
    static let rows: [Float] = (0..<128).flatMap { row in
        let down = Double(row) / 127 * 1.95 - 1e-6
        return [Float(edge(face, down)), Float(edge(back, down))]
    }

    private static func edge(_ points: [Point], _ down: Double) -> Double {
        let next = max(1, points.firstIndex { $0.down >= down } ?? points.count - 1)
        let (from, to) = (points[next - 1], points[next])
        return from.across + (to.across - from.across) * min(1, max(0, (down - from.down) / (to.down - from.down)))
    }
}
