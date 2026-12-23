import SwiftUI

extension View {
    /// A glass door on a night horizon, with light running out of it over dark, glittering ground.
    /// Mark the words with `heroText()`, so it stands under or beside them. Under Reduce Motion it holds still.
    func doorBackground(paused: Bool = false) -> some View {
        sceneBackground("doorScene", paused: paused) { layout in
            // Its place across, its height, the horizon, and how far the light runs.
            guard layout.beside else {
                return ScenePlace(layout.half * 0.4, min(0.3, max(0.12, layout.under * 0.56)), -0.5 + max(0.1, layout.under * 0.34), layout.half * 0.9)
            }
            let height = min(0.42, layout.room)
            return ScenePlace(layout.right + min(layout.room / 2, height * 0.55), height, -0.2, layout.half * 0.95)
        }
    }
}
