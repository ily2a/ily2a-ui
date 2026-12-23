import SwiftUI

/// A text field whose label sits in it, and moves into the outline on focus or once there's text.
struct Input: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @FocusState private var focused: Bool
    @State private var labelWidth: CGFloat = 0
    @State private var height: CGFloat = 48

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

    private static let labelScale: CGFloat = 0.8
    private static let inset: CGFloat = 14

    private var floated: Bool { focused || !text.isEmpty }
    private var motion: Animation? { reduceMotion ? nil : Ily2aMotion.ease }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            field
            if let description {
                Text(description).foregroundStyle(theme.mutedForeground).accessibilityHidden(true)
            }
            if let error {
                Text(error).foregroundStyle(theme.destructive).accessibilityHidden(true)
            }
        }
        .ily2aFont(12)
        .opacity(isEnabled ? 1 : 0.5)
        .onChange(of: error) { _, error in
            if let error { AccessibilityNotification.Announcement(error).post() }
        }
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
        .padding(.horizontal, Self.inset)
        .padding(.vertical, 12)
        .frame(minHeight: 48)
        .background(theme.field, in: RoundedRectangle(cornerRadius: theme.radius))
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
        .overlay {
            NotchedOutline(radius: theme.radius, start: Self.inset - 4, gap: floated ? labelWidth * Self.labelScale + 8 : 0)
                .stroke(edge, style: StrokeStyle(lineWidth: 1, lineCap: .round))
                .animation(motion, value: edge)
        }
        .overlay(alignment: .leading) { floatingLabel }
        .contentShape(Rectangle())
        .onTapGesture { focused = true }
        .accessibilityLabel(Text(label))
        .accessibilityHint(hint)
    }

    private var floatingLabel: some View {
        Text(label)
            .ily2aFont(16)
            .lineLimit(1)
            .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { labelWidth = $0 }
            .foregroundStyle(error != nil ? theme.destructive : focused ? theme.primary : theme.mutedForeground)
            .scaleEffect(floated ? Self.labelScale : 1, anchor: .leading)
            .offset(y: floated ? -height / 2 : 0)
            .padding(.horizontal, Self.inset)
            .animation(motion, value: floated)
            .animation(motion, value: focused)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }

    private var edge: Color {
        error != nil ? theme.destructive : focused ? theme.primary : theme.fieldBorder
    }

    private var hint: Text {
        if let error { Text(error) } else if let description { Text(description) } else { Text(verbatim: "") }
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
