import SwiftUI

/// A colour to pick in one press, with a name for VoiceOver.
nonisolated struct ColorPreset {
    fileprivate let name: LocalizedStringKey
    fileprivate let color: Color

    init(_ name: LocalizedStringKey, _ color: Color) {
        self.name = name
        self.color = color
    }
}

/// An area to drag in, its hue, and a field that reads a hex code.
/// (Not called ColorPicker: that would replace Apple's in your app.)
struct Ily2aColorPicker: View {
    @Environment(\.isEnabled) private var isEnabled
    @State private var shade: Shade

    private let label: LocalizedStringKey
    @Binding private var selection: Color
    private let opacity: Bool
    private let presets: [ColorPreset]

    /// - Parameters:
    ///   - label: Names it for VoiceOver, like "Brand colour".
    ///   - opacity: Adds a rail for how see-through the colour is.
    ///   - presets: Colours to pick in one press.
    init(_ label: LocalizedStringKey, selection: Binding<Color>, opacity: Bool = false, presets: [ColorPreset] = []) {
        self.label = label
        self._selection = selection
        self._shade = State(initialValue: Shade(selection.wrappedValue))
        self.opacity = opacity
        self.presets = presets
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            ShadeControls(shade: $shade, opacity: opacity)
            HexField(label: "Color", shade: $shade, opacity: opacity) { ColorSwatch(shade: shade).accessibilityHidden(true) }
            ShadePresets(shade: $shade, presets: presets)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .modifier(ShadeSync(shade: $shade, selection: $selection))
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }
}

/// The Input's box, for a colour: type its hex code, or press the swatch to open the picker.
struct ColorField: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @State private var shade: Shade
    @State private var isOpen = false

    private let label: LocalizedStringKey
    @Binding private var selection: Color
    private let opacity: Bool
    private let presets: [ColorPreset]
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - opacity: Adds a rail for how see-through the colour is.
    ///   - presets: Colours to pick in one press, in the panel.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set.
    init(
        _ label: LocalizedStringKey, selection: Binding<Color>, opacity: Bool = false, presets: [ColorPreset] = [],
        description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._selection = selection
        self._shade = State(initialValue: Shade(selection.wrappedValue))
        self.opacity = opacity
        self.presets = presets
        self.description = description
        self.error = error
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HexField(label: label, shade: $shade, opacity: opacity, active: isOpen, error: error, description: description) {
                Button { isOpen = true } label: {
                    ColorSwatch(shade: shade).frame(width: 44, height: 44).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(.vertical, -10)
                .padding(.trailing, -10)
                .accessibilityLabel(Text("Choose a color"))
            }
            .anchoredPanel(isOpen: $isOpen) {
                VStack(alignment: .leading, spacing: 16) {
                    ShadeControls(shade: $shade, opacity: opacity)
                    ShadePresets(shade: $shade, presets: presets)
                }
                .padding(16)
                .accessibilityElement(children: .contain)
                .accessibilityLabel(Text(label))
            }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .modifier(ShadeSync(shade: $shade, selection: $selection))
    }
}

// MARK: Colour

/// A colour as the area and the rails see it. It's kept apart from the Color: a grey has no hue of its own, and would
/// send the hue's thumb back to red.
private nonisolated struct Shade: Equatable {
    var hue = 0.0, strength = 0.0, light = 0.0, opacity = 1.0

    init(_ color: Color) {
        var hue: CGFloat = 0, strength: CGFloat = 0, light: CGFloat = 0, opacity: CGFloat = 0
        UIColor(color).getHue(&hue, saturation: &strength, brightness: &light, alpha: &opacity)
        func part(_ value: CGFloat) -> Double { min(1, max(0, Double(value))) }
        (self.hue, self.strength, self.light, self.opacity) = (part(hue), part(strength), part(light), part(opacity))
    }

    /// #rgb, #rrggbb, or #rrggbbaa, with or without the #.
    init?(hex text: String) {
        var digits = text.trimmingCharacters(in: .whitespaces).drop { $0 == "#" }.map { String($0) }
        if digits.count == 3 || digits.count == 4 { digits = digits.flatMap { [$0, $0] } }
        guard digits.count == 6 || digits.count == 8, let number = UInt64(digits.joined() + (digits.count == 6 ? "FF" : ""), radix: 16) else { return nil }
        func part(_ shift: UInt64) -> Double { Double(number >> shift & 0xFF) / 255 }
        self.init(Color(.sRGB, red: part(24), green: part(16), blue: part(8), opacity: part(0)))
    }

    var color: Color { Color(hue: hue, saturation: strength, brightness: light, opacity: opacity) }
    var solid: Color { Color(hue: hue, saturation: strength, brightness: light) }

    var hex: String {
        var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0
        UIColor(solid).getRed(&red, green: &green, blue: &blue, alpha: nil)
        let parts = [Double(red), Double(green), Double(blue)] + (opacity < 1 ? [opacity] : [])
        return "#" + parts.map { part in
            let digits = String(Int((min(1, max(0, part)) * 255).rounded()), radix: 16, uppercase: true)
            return digits.count == 1 ? "0" + digits : digits
        }.joined()
    }
}

/// Keeps the two the same: yours when you set it, ours when it's dragged.
private struct ShadeSync: ViewModifier {
    @Binding var shade: Shade
    @Binding var selection: Color

    func body(content: Content) -> some View {
        content
            .onChange(of: shade) { if Shade(selection).hex != shade.hex { selection = shade.color } }
            .onChange(of: selection) {
                let next = Shade(selection)
                if next.hex != shade.hex { shade = next }
            }
    }
}

// MARK: Parts

private struct ShadeControls: View {
    @Binding var shade: Shade
    let opacity: Bool

    var body: some View {
        VStack(spacing: 4) {
            ShadeArea(shade: $shade).padding(.bottom, 8)
            // The spectrum is the one place with colours of its own.
            ShadeRail(label: "Hue", value: $shade.hue, reading: { "\(Int(($0 * 360).rounded()))°" }) {
                LinearGradient(colors: stride(from: 0.0, through: 1, by: 1 / 6).map { Color(hue: $0, saturation: 1, brightness: 1) }, startPoint: .leading, endPoint: .trailing)
            }
            if opacity {
                ShadeRail(label: "Opacity", value: $shade.opacity, reading: { "\(Int(($0 * 100).rounded()))%" }) {
                    ZStack {
                        Checks()
                        LinearGradient(colors: [shade.solid.opacity(0), shade.solid], startPoint: .leading, endPoint: .trailing)
                    }
                }
            }
        }
        // Dark is always at the bottom, and the hues always run the same way.
        .environment(\.layoutDirection, .leftToRight)
    }
}

/// How strong the colour is across, and how light it is up and down. Its thumb is a drop of the colour.
private struct ShadeArea: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.isEnabled) private var isEnabled
    @State private var held = false
    @State private var size = CGSize.zero
    @Binding var shade: Shade

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        let dot: CGFloat = held ? 32 : 20
        ZStack(alignment: .topLeading) {
            shape.fill(Color(hue: shade.hue, saturation: 1, brightness: 1))
            shape.fill(LinearGradient(colors: [.white, .white.opacity(0)], startPoint: .leading, endPoint: .trailing))
            shape.fill(LinearGradient(colors: [.black.opacity(0), .black], startPoint: .top, endPoint: .bottom))
            Circle()
                .fill(shade.solid)
                .modifier(PictureRing(shape: Circle()))
                .shadow(color: held ? shade.solid : .clear, radius: 16)
                .frame(width: dot, height: dot)
                .animation(reduceMotion ? nil : Ily2aMotion.ease, value: held)
                .position(x: shade.strength * size.width, y: (1 - shade.light) * size.height)
        }
        .frame(height: 176)
        .overlay { shape.strokeBorder(theme.border).allowsHitTesting(false) }
        .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
        .contentShape(shape)
        // Up and down is a colour here too, so the page waits: a touch on it never scrolls.
        .gesture(Touch(isEnabled: isEnabled) { place in
            held = place != nil
            guard let place, size.width > 0, size.height > 0 else { return }
            shade.strength = min(1, max(0, place.x / size.width))
            shade.light = 1 - min(1, max(0, place.y / size.height))
        })
        .accessibilityHidden(true)
        // Two values, so VoiceOver gets one for each half.
        .overlay {
            VStack(spacing: 0) {
                spoken("Strength", $shade.strength)
                spoken("Brightness", $shade.light)
            }
        }
    }

    private func spoken(_ label: LocalizedStringKey, _ value: Binding<Double>) -> some View {
        Color.clear
            .allowsHitTesting(false)
            .accessibilityElement()
            .accessibilityLabel(Text(label))
            .accessibilityValue(Text(value.wrappedValue, format: .percent.precision(.fractionLength(0))))
            .accessibilityAdjustableAction { value.wrappedValue = min(1, max(0, value.wrappedValue + ($0 == .increment ? 0.05 : -0.05))) }
    }
}

/// A rail of colours. Its ring opens round its number while it's held, like the Slider's thumb.
private struct ShadeRail<Fill: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.isEnabled) private var isEnabled
    /// Where the finger went down on the rail, while it drags.
    @State private var from: CGFloat?
    @State private var width: CGFloat = 0
    let label: LocalizedStringKey
    @Binding var value: Double
    let reading: (Double) -> String
    @ViewBuilder let fill: Fill

    /// The rail is wider than the part that counts, so the ring stays inside it at both ends.
    private static var end: CGFloat { 10 }

    var body: some View {
        let open = from != nil
        let wide: CGFloat = open ? 52 : 20
        let x = Self.end + value * max(0, width - Self.end * 2)
        ZStack(alignment: .leading) {
            fill.frame(height: 12).clipShape(Capsule())
            ZStack {
                Color.clear
                if open {
                    Text(verbatim: reading(value))
                        .ily2aFont(12, weight: .bold)
                        .monospacedDigit()
                        .lineLimit(1)
                        .fixedSize()
                        .foregroundStyle(theme.onPictureText)
                        .transition(.opacity)
                }
            }
                .frame(width: wide, height: open ? 28 : 20)
                .background { Capsule().fill(theme.onPicture).opacity(open ? 1 : 0) }
                .modifier(PictureRing(shape: Capsule()))
                .dynamicTypeSize(...DynamicTypeSize.xLarge)
                .animation(reduceMotion ? nil : Ily2aMotion.ease, value: open)
                .offset(x: min(max(0, x - wide / 2), max(0, width - wide)))
        }
        .frame(maxWidth: .infinity, minHeight: 44)
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        .contentShape(Rectangle())
        .onTapGesture { place in
            if isEnabled { withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { move(to: place.x) } }
        }
        // A swipe up or down that starts here is the page's.
        .gesture(SidewaysDrag(isEnabled: isEnabled) { step in
            switch step {
            case .moved(let distance): move(to: (from ?? 0) + distance)
            case .ended, .cancelled: from = nil
            }
        } began: { from = $0 })
        .accessibilityHidden(true)
        .overlay {
            Color.clear
                .allowsHitTesting(false)
                .accessibilityElement()
                .accessibilityLabel(Text(label))
                .accessibilityValue(Text(verbatim: reading(value)))
                .accessibilityAdjustableAction { value = min(1, max(0, value + ($0 == .increment ? 0.05 : -0.05))) }
        }
    }

    private func move(to x: CGFloat) { value = min(1, max(0, (x - Self.end) / max(1, width - Self.end * 2))) }
}

/// A finger, from the moment it's down. It's UIKit's press with no wait, which the page's scroll gives way to.
private struct Touch: UIGestureRecognizerRepresentable {
    let isEnabled: Bool
    /// Where it is in this view, or nothing once it has left.
    let act: (CGPoint?) -> Void

    func makeUIGestureRecognizer(context: Context) -> UILongPressGestureRecognizer {
        let recognizer = UILongPressGestureRecognizer()
        recognizer.minimumPressDuration = 0
        recognizer.isEnabled = isEnabled
        return recognizer
    }

    func updateUIGestureRecognizer(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        if recognizer.isEnabled != isEnabled { recognizer.isEnabled = isEnabled }
    }

    func handleUIGestureRecognizerAction(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        switch recognizer.state {
        case .began, .changed: act(context.converter.localLocation)
        case .ended, .cancelled, .failed: act(nil)
        default: break
        }
    }
}

/// A light ring with a thin dark line on both sides, so it shows on any colour.
private struct PictureRing<Edge: InsettableShape>: ViewModifier {
    @Environment(\.ily2aTheme) private var theme
    let shape: Edge

    func body(content: Content) -> some View {
        content
            .overlay { shape.strokeBorder(theme.onPicture, lineWidth: 3) }
            .overlay { shape.inset(by: 3).strokeBorder(theme.onPictureEdge) }
            // A line, not a fill: a rail shows through its ring.
            .overlay { shape.inset(by: -1).strokeBorder(theme.onPictureEdge) }
    }
}

/// Shows through a see-through colour.
private struct Checks: View {
    @Environment(\.ily2aTheme) private var theme

    var body: some View {
        Canvas { drawing, size in
            drawing.fill(Path(CGRect(origin: .zero, size: size)), with: .color(theme.field))
            for row in 0...Int(size.height / 4) {
                for column in 0...Int(size.width / 4) where (row + column).isMultiple(of: 2) {
                    drawing.fill(Path(CGRect(x: CGFloat(column) * 4, y: CGFloat(row) * 4, width: 4, height: 4)), with: .color(theme.switchThumb))
                }
            }
        }
    }
}

private struct ColorSwatch: View {
    @Environment(\.ily2aTheme) private var theme
    let shade: Shade

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius / 2)
        ZStack {
            Checks()
            Rectangle().fill(shade.color)
        }
        .clipShape(shape)
        .overlay { shape.strokeBorder(theme.border) }
        .frame(width: 24, height: 24)
    }
}

private struct ShadePresets: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Binding var shade: Shade
    let presets: [ColorPreset]

    var body: some View {
        if !presets.isEmpty {
            Flow(spacing: 0) {
                ForEach(presets.indices, id: \.self) { index in
                    let preset = Shade(presets[index].color)
                    let isOn = preset.hex == shade.hex
                    Button {
                        withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { shade = preset }
                    } label: {
                        ZStack {
                            // Picked, the dot draws in and a ring opens around it.
                            Circle().strokeBorder(theme.foreground, lineWidth: 2).frame(width: 28, height: 28).scaleEffect(isOn ? 1 : 0.75).opacity(isOn ? 1 : 0)
                            ZStack {
                                Checks()
                                Rectangle().fill(preset.color)
                            }
                            .clipShape(Circle())
                            .overlay { Circle().strokeBorder(theme.border) }
                            .frame(width: 28, height: 28)
                            .scaleEffect(isOn ? 0.65 : 1)
                        }
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(Text(presets[index].name))
                    .accessibilityAddTraits(isOn ? .isSelected : [])
                }
            }
            .padding(.horizontal, -8)
        }
    }
}

/// The floating field, with the colour written in it. What isn't a colour is put back when you leave.
private struct HexField<End: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @FocusState private var focused: Bool
    @State private var text = ""

    let label: LocalizedStringKey
    @Binding var shade: Shade
    let opacity: Bool
    var active = false
    var error: String?
    var description: LocalizedStringKey?
    @ViewBuilder let end: End

    var body: some View {
        HStack(spacing: 8) {
            TextField(text: $text, prompt: Text(verbatim: "")) { Text(label) }
                .textFieldStyle(.plain)
                .textInputAutocapitalization(.characters)
                .autocorrectionDisabled()
                .keyboardType(.asciiCapable)
                .submitLabel(.done)
                .focused($focused)
                .ily2aFont(16)
                .monospacedDigit()
                .foregroundStyle(theme.foreground)
                .tint(theme.primary)
                // A finger, and VoiceOver, get the height of the box.
                .padding(.vertical, 13)
                .contentShape(Rectangle())
                .onTapGesture { focused = true }
                .accessibilityLabel(Text(label))
                .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
                .padding(.vertical, -13)
            end
        }
        .modifier(FloatingField(label: label, floated: true, active: focused || active, invalid: error != nil))
        .onChange(of: shade, initial: true) { if !focused { text = shade.hex } }
        .onChange(of: focused) { _, focused in if !focused { read() } }
    }

    private func read() {
        // Without the rail for it, a see-through colour is turned down too.
        if let next = Shade(hex: text), opacity || next.opacity == 1, next.hex != shade.hex { shade = next }
        text = shade.hex
    }
}
