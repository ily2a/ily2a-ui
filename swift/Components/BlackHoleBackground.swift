import SwiftUI

extension View {
    /// A black hole over a glittering plain, its disc arching over the top, and someone watching.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func blackHoleBackground(paused: Bool = false) -> some View {
        sceneBackground("blackHoleScene", paused: paused) { layout in
            layout.beside ? ScenePlace(layout.right + min(layout.room * 0.5, 0.26), 0.07, min(0.125, layout.room * 0.36), -0.33)
                : ScenePlace(0.06, -0.5 + layout.under * 0.62, max(0.045, layout.under * 0.17), -0.5 + layout.under * 0.24)
        }
    }
}
