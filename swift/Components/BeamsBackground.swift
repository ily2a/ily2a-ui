import SwiftUI

extension View {
    /// Wide beams of light run over a dark plane into a black hole, curling over its edge.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func beamsBackground(paused: Bool = false) -> some View {
        sceneBackground("beamsScene", paused: paused) { layout in
            layout.beside ? ScenePlace(layout.right + min(layout.room * 0.5, 0.45), 0.06, min(0.2, layout.room * 0.32), 0)
                : ScenePlace(layout.half * 0.15, -0.5 + layout.under * 0.62, min(layout.half * 0.5, layout.under * 0.26), 0)
        }
    }
}
