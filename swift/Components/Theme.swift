import SwiftUI

/// The colours every component reads, under shadcn's names. Set the ones you want and
/// the rest follow: `.ily2aTheme(Ily2aTheme(primary: .orange, primaryForeground: .black))`.
nonisolated struct Ily2aTheme: Equatable, Sendable {
    static let amethyst = Color(hex: 0xB2ADC7)
    private static let edge = Color.white.opacity(0.08).underIncreasedContrast(.white.opacity(0.6))

    var background = Color(hex: 0x0D1012)
    var foreground = Color(hex: 0xF3F5F6)
    var card = Color(hex: 0x151A1E)
    var primary = Ily2aTheme.amethyst
    var primaryForeground = Color(hex: 0x2E2937)
    var mutedForeground = Color(hex: 0x95ABBA)
    var destructive = Color(hex: 0xFF2244)
    var destructiveForeground = Color(hex: 0x0D1012)
    /// Edges and dividers. Under Increase Contrast they stand out, wherever they're drawn.
    var border = Ily2aTheme.edge
    var shadow = Color.black.opacity(0.3).underIncreasedContrast(.black.opacity(0.55))
    var field = Color(hex: 0x121619)
    /// The corner of a button or a field. Smaller and larger corners follow it.
    var radius: CGFloat = 8
    /// A chart's series, or a pie's slices, in order. Without them, five shades made from the primary.
    var chartColors: [Color]?

    // Roles shadcn has no name for, built from the ones above.
    var surfaceBlur: Color { card.opacity(0.5) }
    var glassFill: Color { foreground.opacity(0.04) }
    var fieldBorder: Color { primary.opacity(0.5).underIncreasedContrast(primary) }
    /// A badge's outline, and other edges that stand on their own.
    var tagBorder: Color { isAmethyst ? Color(hex: 0x5A6874).underIncreasedContrast(mutedForeground) : foreground.opacity(0.35).underIncreasedContrast(mutedForeground) }
    var borderHover: Color { foreground.opacity(0.25).underIncreasedContrast(foreground.opacity(0.8)) }
    var imageOutline: Color { foreground.opacity(0.1) }
    var ctaEdge: Color { .white.opacity(0.3) }
    /// A line or a ring drawn over any picture or colour, and the thin dark edge that keeps it visible on a light one.
    var onPicture: Color { .white }
    var onPictureEdge: Color { .black.opacity(0.4).underIncreasedContrast(.black.opacity(0.7)) }
    var onPictureText: Color { .black }
    /// Behind initials, a file's glyph, or something that's loading.
    var quietFill: Color { foreground.opacity(0.08) }
    /// The line that joins steps, and the current slide's dot.
    var line: Color { foreground.opacity(0.12).underIncreasedContrast(foreground.opacity(0.6)) }
    var rangeFill: Color { primary.opacity(0.55) }
    var message: Color { primary.opacity(0.13) }
    var switchThumb: Color { isAmethyst ? Color(hex: 0x606F7B) : foreground.opacity(0.35) }
    var sliderTrack: Color { isAmethyst ? Color(hex: 0x5A6874) : foreground.opacity(0.32) }
    /// The quiet ring under a spinner.
    var spinnerTrack: Color { isAmethyst ? Color(hex: 0x5A6874) : foreground.opacity(0.2) }
    var itemHighlight: Color { foreground.opacity(0.08) }
    var glow: Color { primary.opacity(0.55) }
    var ctaTop: Color { isAmethyst ? Color(hex: 0xEEECF3) : primary.mix(with: .white, by: 0.75) }
    var darkFill: Color { isAmethyst ? Color(hex: 0x6C6284) : primary.mix(with: .black, by: 0.4) }
    var onDarkFill: Color { isAmethyst ? Color(hex: 0xEEECF3) : primary.mix(with: .white, by: 0.85) }
    var pressedIcon: Color { isAmethyst ? Color(hex: 0xF6F6F9) : primary.mix(with: .white, by: 0.9) }
    /// With ily2a's own primary, the violet first, then amethyst and ink.
    var chart: [Color] {
        chartColors ?? (isAmethyst
            ? [Color(hex: 0x7B59D7), primary, Color(hex: 0x606F7B), Color(hex: 0xDEDEE8), Color(hex: 0x8479A0)]
            : [primary, primary.mix(with: .white, by: 0.5), foreground.opacity(0.4), primary.mix(with: .white, by: 0.8), primary.mix(with: .black, by: 0.4)])
    }
    var iconShade: Color { isAmethyst ? Color(hex: 0x2E2937) : primary.mix(with: .black, by: 0.75) }

    /// With ily2a's own primary, its exact shades; with yours, shades made from it.
    var isAmethyst: Bool { primary == Self.amethyst }
}

nonisolated extension Color {
    /// This colour, or another one while the phone's Increase Contrast is on.
    func underIncreasedContrast(_ strong: Color) -> Color {
        Color(uiColor: UIColor { $0.accessibilityContrast == .high ? UIColor(strong) : UIColor(self) })
    }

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

    /// Glass, blur, and Apple's own wheels, as dark or as light as the theme's background. By themselves they follow
    /// the phone's setting, and a dark theme's words would be lost on light glass.
    func followsIly2aTheme() -> some View { modifier(ThemeScheme()) }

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

private struct ThemeScheme: ViewModifier {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.colorScheme) private var phone

    func body(content: Content) -> some View { content.environment(\.colorScheme, isDark ? .dark : .light) }

    /// Darker than a middle grey. A background with a light and a dark side of its own is read as the phone shows it.
    private var isDark: Bool {
        var values = EnvironmentValues()
        values.colorScheme = phone
        let back = theme.background.resolve(in: values)
        return 0.2126 * back.linearRed + 0.7152 * back.linearGreen + 0.0722 * back.linearBlue < 0.18
    }
}

/// The library's timings: a press snaps, everything else eases out.
nonisolated enum Ily2aMotion {
    static let press = Animation.spring(duration: 0.18, bounce: 0)
    static let ease = Animation.timingCurve(0.23, 1, 0.32, 1, duration: 0.2)
}
