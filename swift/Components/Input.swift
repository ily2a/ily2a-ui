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

/// An Input for a password: dots, and an eye that shows them. Tell the phone which password it is, with
/// `.textContentType(.password)` or `.newPassword`, and it offers to fill it in.
struct PasswordInput: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var focus: Field?
    @State private var visible = false

    private enum Field { case hidden, shown }

    private let label: LocalizedStringKey
    @Binding private var text: String
    private let description: LocalizedStringKey?
    private let error: String?

    init(_ label: LocalizedStringKey, text: Binding<String>, description: LocalizedStringKey? = nil, error: String? = nil) {
        self.label = label
        self._text = text
        self.description = description
        self.error = error
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 8) {
                field
                    .textFieldStyle(.plain)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .ily2aFont(16)
                    .foregroundStyle(theme.foreground)
                    .tint(theme.primary)
                    // A finger, and VoiceOver, get the height of the box, not of the dots.
                    .padding(.vertical, 13)
                    .contentShape(Rectangle())
                    .onTapGesture { focus = visible ? .shown : .hidden }
                    .accessibilityLabel(Text(label))
                    .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
                    .padding(.vertical, -13)
                // It keeps its name while the password shows: VoiceOver says whether it's on.
                Button {
                    let typing = focus != nil
                    visible.toggle()
                    if typing { focus = visible ? .shown : .hidden }
                } label: {
                    (visible ? Self.eyeOff : Self.eye).icon(18)
                        .foregroundStyle(theme.mutedForeground)
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(.vertical, -10)
                .padding(.trailing, -13)
                .accessibilityLabel(Text("Show password"))
                .accessibilityAddTraits(visible ? .isSelected : [])
            }
            .modifier(FloatingField(label: label, floated: focus != nil || !text.isEmpty, active: focus != nil, invalid: error != nil))
            .contentShape(Rectangle())
            .onTapGesture { focus = visible ? .shown : .hidden }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
    }

    @ViewBuilder private var field: some View {
        if visible {
            TextField(text: $text, prompt: Text(verbatim: "")) { Text(label) }.focused($focus, equals: .shown)
        } else {
            SecureField(text: $text, prompt: Text(verbatim: "")) { Text(label) }.focused($focus, equals: .hidden)
        }
    }

    // Hugeicons' view and view-off.
    private static var eye: Glyph {
        Glyph(
            "M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z",
            "M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z"
        )
    }

    private static var eyeOff: Glyph {
        Glyph(
            "M19.439 15.439C20.3636 14.5212 21.0775 13.6091 21.544 12.955C21.848 12.5287 22 12.3155 22 12C22 11.6845 21.848 11.4713 21.544 11.045C20.1779 9.12944 16.6892 5 12 5C11.0922 5 10.2294 5.15476 9.41827 5.41827M6.74742 6.74742C4.73118 8.1072 3.24215 9.94266 2.45604 11.045C2.15201 11.4713 2 11.6845 2 12C2 12.3155 2.15201 12.5287 2.45604 12.955C3.8221 14.8706 7.31078 19 12 19C13.9908 19 15.7651 18.2557 17.2526 17.2526",
            "M9.85786 10C9.32783 10.53 9 11.2623 9 12.0711C9 13.6887 10.3113 15 11.9289 15C12.7377 15 13.47 14.6722 14 14.1421",
            "M3 3L21 21"
        )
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
