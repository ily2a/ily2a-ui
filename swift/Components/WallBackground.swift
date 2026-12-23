import SwiftUI

extension View {
    /// A curved wall of old screens in the dark, each playing its own sky, over a wet floor.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func wallBackground(paused: Bool = false) -> some View {
        sceneBackground("wallScene", paused: paused) { layout in
            layout.beside ? ScenePlace(layout.right + min(layout.room * 0.5, 0.24), -0.14, 4.4, -0.36)
                : ScenePlace(layout.half * 0.5, -0.2, 5.6, -0.5 + layout.under * 0.3)
        }
    }
}
