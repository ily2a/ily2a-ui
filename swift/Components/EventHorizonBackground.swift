import SwiftUI

extension View {
    /// A black hole's event horizon, drawn behind this view: a thin ring of light with the night sky bending round it.
    /// Mark the words with `heroText()`, so the ring stands under or beside them. Under Reduce Motion it holds still.
    func eventHorizonBackground(paused: Bool = false) -> some View {
        sceneBackground("eventHorizon", paused: paused, density: 3) { layout in
            let spread = max(0.5, layout.half * 0.6)
            // No words: the ring takes the middle.
            if !layout.hasWords { return ScenePlace(0, 0, min(0.31, layout.half * 0.66), spread) }
            if layout.beside { return ScenePlace(layout.right + layout.room * 0.5, 0, min(0.31, layout.room * 0.36), spread) }
            return ScenePlace(0, -0.5 + layout.under * 0.52, min(layout.half * 0.66, layout.under * 0.36), layout.half * 1.4)
        }
    }
}
