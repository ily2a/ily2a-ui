import SwiftUI

/// A text field whose label sits in it, and moves into the outline on focus or once there's text.
struct Input: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var focused: Bool

    private let label: LocalizedStringKey
    @Binding private var text: String
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - prompt: An example, shown on focus while the field is empty.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set, and VoiceOver reads it out.
    init(_ label: LocalizedStringKey, text: Binding<String>, prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil) {
        self.label = label
        self._text = text
        self.prompt = prompt
        self.description = description
        self.error = error
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            field
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
    }

    private var field: some View {
        TextField(text: $text, prompt: focused ? prompt.map { Text($0).foregroundStyle(theme.mutedForeground) } : Text(verbatim: "")) {
            Text(label)
        }
        .textFieldStyle(.plain)
        .focused($focused)
        .ily2aFont(16)
        .foregroundStyle(theme.foreground)
        .tint(theme.primary)
        .modifier(FloatingField(label: label, floated: focused || !text.isEmpty, active: focused, invalid: error != nil))
        .contentShape(Rectangle())
        .onTapGesture { focused = true }
        .accessibilityLabel(Text(label))
        .accessibilityHint(hint)
    }

    private var hint: Text {
        if let error { Text(error) } else if let description { Text(description) } else { Text(verbatim: "") }
    }
}

/// The box of a field: its fill, its outline, and the label that floats into it. Select wears it too.
struct FloatingField: ViewModifier {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var labelSize = CGSize.zero
    @State private var height: CGFloat = 48

    let label: LocalizedStringKey
    /// Up in the outline, instead of resting in the field.
    let floated: Bool
    /// Focused, or open.
    let active: Bool
    let invalid: Bool
    /// On the first line of a tall box, instead of in its middle.
    var restsOnTop = false

    private static var labelScale: CGFloat { 0.8 }
    private static var inset: CGFloat { 14 }
    private static var above: CGFloat { 12 }

    private var motion: Animation? { reduceMotion ? nil : Ily2aMotion.ease }
    private var edge: Color { invalid ? theme.destructive : active ? theme.primary : theme.fieldBorder }

    func body(content: Content) -> some View {
        content
            .padding(.horizontal, Self.inset)
            .padding(.vertical, Self.above)
            .frame(minHeight: 48)
            .background(theme.field, in: RoundedRectangle(cornerRadius: theme.radius))
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
            .overlay {
                NotchedOutline(radius: theme.radius, start: Self.inset - 4, gap: floated ? labelSize.width * Self.labelScale + 8 : 0)
                    .stroke(edge, style: StrokeStyle(lineWidth: 1, lineCap: .round))
                    .animation(motion, value: edge)
            }
            .overlay(alignment: restsOnTop ? .topLeading : .leading) { floatingLabel }
    }

    private var floatingLabel: some View {
        Text(label)
            .ily2aFont(16)
            .lineLimit(1)
            .onGeometryChange(for: CGSize.self) { $0.size } action: { labelSize = $0 }
            .foregroundStyle(invalid ? theme.destructive : active ? theme.primary : theme.mutedForeground)
            .scaleEffect(floated ? Self.labelScale : 1, anchor: .leading)
            .offset(y: floated ? (restsOnTop ? -Self.above - labelSize.height / 2 : -height / 2) : 0)
            .padding(.top, restsOnTop ? Self.above : 0)
            .padding(.horizontal, Self.inset)
            .animation(motion, value: floated)
            .animation(motion, value: active)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
}

/// The lines under a field. VoiceOver hears them as the field's hint.
struct FieldMessages: View {
    @Environment(\.ily2aTheme) private var theme

    var description: LocalizedStringKey?
    var error: String?

    var body: some View {
        // A group with nothing in it takes no space from the stack it's in.
        Group {
            if let description {
                Text(description).foregroundStyle(theme.mutedForeground)
            }
            if let error {
                Text(error).foregroundStyle(theme.destructive)
            }
        }
        .ily2aFont(12)
        .accessibilityHidden(true)
    }
}

/// A rounded outline, open at the top for the floated label.
private nonisolated struct NotchedOutline: Shape {
    let radius: CGFloat
    let start: CGFloat
    let gap: CGFloat

    func path(in rect: CGRect) -> Path {
        guard gap > 0 else { return Path(roundedRect: rect, cornerRadius: radius) }
        var path = Path()
        path.move(to: CGPoint(x: min(start + gap, rect.maxX - radius), y: rect.minY))
        path.addArc(tangent1End: CGPoint(x: rect.maxX, y: rect.minY), tangent2End: CGPoint(x: rect.maxX, y: rect.maxY), radius: radius)
        path.addArc(tangent1End: CGPoint(x: rect.maxX, y: rect.maxY), tangent2End: CGPoint(x: rect.minX, y: rect.maxY), radius: radius)
        path.addArc(tangent1End: CGPoint(x: rect.minX, y: rect.maxY), tangent2End: CGPoint(x: rect.minX, y: rect.minY), radius: radius)
        path.addArc(tangent1End: CGPoint(x: rect.minX, y: rect.minY), tangent2End: CGPoint(x: rect.maxX, y: rect.minY), radius: radius)
        path.addLine(to: CGPoint(x: start, y: rect.minY))
        return path
    }
}
