import SwiftUI

extension View {
    /// A night city hanging upside down over you, its streets and windows running out to a low horizon.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func cityBackground(paused: Bool = false) -> some View {
        sceneBackground("cityScene", paused: paused) { layout in
            layout.beside ? ScenePlace(layout.right + layout.room * 0.4, 0, layout.half * 0.9, -0.24)
                : ScenePlace(layout.half * 0.3, 0, layout.half * 1.2, -0.5 + layout.under * 0.3)
        }
    }
}
