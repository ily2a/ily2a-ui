import SwiftUI

extension View {
    /// A river of data crosses the night sky, folds straight down, and breaks into liquid where it lands.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func foldBackground(paused: Bool = false) -> some View {
        sceneBackground("foldScene", paused: paused) { layout in
            layout.beside ? ScenePlace(layout.right + min(layout.room * 0.52, 0.34), -0.2, 0.95, 0)
                : ScenePlace(0.07, -0.5 + layout.under * 0.46, max(0.3, layout.under * 1.02), 0)
        }
    }
}
