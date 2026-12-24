import SwiftUI

/// A date or a short note between messages: `ChatMarker("Today")`. It isn't anyone speaking.
/// (Not called Marker: that would hide MapKit's in your app.)
struct ChatMarker: View {
    @Environment(\.ily2aTheme) private var theme

    private let text: LocalizedStringKey

    init(_ text: LocalizedStringKey) { self.text = text }

    var body: some View {
        HStack(spacing: 12) {
            line
            Text(text)
                .ily2aFont(14)
                .foregroundStyle(theme.mutedForeground)
                .multilineTextAlignment(.center)
                .layoutPriority(1)
            line
        }
        .frame(maxWidth: .infinity)
    }

    private var line: some View {
        theme.border.frame(minWidth: 24, maxWidth: .infinity).frame(height: 1).accessibilityHidden(true)
    }
}
