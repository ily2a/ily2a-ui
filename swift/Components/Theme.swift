import SwiftUI

/// The colours every component reads, under shadcn's names. Set the ones you want and
/// the rest follow: `.ily2aTheme(Ily2aTheme(primary: .orange, primaryForeground: .black))`.
nonisolated struct Ily2aTheme: Equatable, Sendable {
    static let amethyst = Color(hex: 0xB2ADC7)

    var background = Color(hex: 0x0D1012)
    var foreground = Color(hex: 0xF3F5F6)
    var card = Color(hex: 0x151A1E)
    var primary = Ily2aTheme.amethyst
    var primaryForeground = Color(hex: 0x2E2937)
    var mutedForeground = Color(hex: 0x95ABBA)
    var destructive = Color(hex: 0xFF2244)
    var destructiveForeground = Color(hex: 0x0D1012)
    var border = Color.white.opacity(0.08)
    var field = Color(hex: 0x121619)
    /// The corner of a button or a field. Smaller and larger corners follow it.
    var radius: CGFloat = 8

    // Roles shadcn has no name for, built from the ones above.
    var surfaceBlur: Color { card.opacity(0.5) }
    var glassFill: Color { foreground.opacity(0.04) }
    var fieldBorder: Color { primary.opacity(0.5) }
    var switchThumb: Color { isAmethyst ? Color(hex: 0x606F7B) : foreground.opacity(0.35) }
    var sliderTrack: Color { isAmethyst ? Color(hex: 0x5A6874) : foreground.opacity(0.32) }
    var itemHighlight: Color { foreground.opacity(0.08) }
    var glow: Color { primary.opacity(0.55) }
    var ctaTop: Color { isAmethyst ? Color(hex: 0xEEECF3) : primary.mix(with: .white, by: 0.75) }
    var darkFill: Color { isAmethyst ? Color(hex: 0x6C6284) : primary.mix(with: .black, by: 0.4) }
    var onDarkFill: Color { isAmethyst ? Color(hex: 0xEEECF3) : primary.mix(with: .white, by: 0.85) }
    var pressedIcon: Color { isAmethyst ? Color(hex: 0xF6F6F9) : primary.mix(with: .white, by: 0.9) }
    var iconShade: Color { isAmethyst ? Color(hex: 0x2E2937) : primary.mix(with: .black, by: 0.75) }

    /// With ily2a's own primary, its exact shades; with yours, shades made from it.
    var isAmethyst: Bool { primary == Self.amethyst }
}

nonisolated extension Color {
    fileprivate init(hex: UInt32) {
        self.init(
            red: Double(hex >> 16 & 0xFF) / 255,
            green: Double(hex >> 8 & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255
        )
    }
}

extension EnvironmentValues {
    @Entry var ily2aTheme = Ily2aTheme()
    /// Buttons take the whole width, as in a dialog's stacked footer.
    @Entry var ily2aFullWidth = false
    @Entry var ily2aError: String?
}

extension View {
    func ily2aTheme(_ theme: Ily2aTheme) -> some View {
        environment(\.ily2aTheme, theme)
    }

    /// What's wrong with a checkbox or a switch: it shows as invalid, with the line under it, while it's set.
    func ily2aError(_ error: String?) -> some View {
        environment(\.ily2aError, error).announces(error)
    }

    /// VoiceOver reads an error out the moment it's set.
    func announces(_ error: String?) -> some View {
        onChange(of: error) { _, error in
            if let error { AccessibilityNotification.Announcement(error).post() }
        }
    }

    /// The system font at a size from the web's scale. It's built on the nearest of Apple's text styles,
    /// so it grows with the reader's text size as that style does: a title less than small print.
    func ily2aFont(_ size: CGFloat, weight: Font.Weight = .regular) -> some View {
        let (style, points): (Font, CGFloat) = switch size {
        case ..<13: (.caption, 12)
        case ..<18: (.callout, 16)
        case ..<28: (.title3, 20)
        default: (.largeTitle, 34)
        }
        return font((size == points ? style : style.scaled(by: size / points)).weight(weight))
    }
}

/// The library's timings: a press snaps, everything else eases out.
nonisolated enum Ily2aMotion {
    static let press = Animation.spring(duration: 0.18, bounce: 0)
    static let ease = Animation.timingCurve(0.23, 1, 0.32, 1, duration: 0.2)
}
