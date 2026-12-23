import SwiftUI

extension View {
    /// An endless gallery of tall glass panes on a wet floor, each open on another sky.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func galleryBackground(paused: Bool = false) -> some View {
        sceneBackground("galleryScene", paused: paused) { layout in
            layout.beside ? ScenePlace(0, 0.36, min(0.95, layout.half * 1.1), -0.27)
                : ScenePlace(0, 0.42, layout.half * 0.95, -0.5 + layout.under * 0.42)
        }
    }
}
