import SwiftUI

/// The Input's floating label and outline, on a box that grows with what's typed, then scrolls.
/// Return starts a new line, so give people another way to put the keyboard away, like `.scrollDismissesKeyboard(.interactively)`.
struct Textarea: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var focused: Bool

    private let label: LocalizedStringKey
    @Binding private var text: String
    private let lines: ClosedRange<Int>
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - lines: How many lines tall it starts, and how many it grows to.
    ///   - prompt: An example, shown on focus while the box is empty.
    ///   - description: A line under the box.
    ///   - error: What's wrong. The box shows as invalid while it's set, and VoiceOver reads it out.
    init(
        _ label: LocalizedStringKey, text: Binding<String>, lines: ClosedRange<Int> = 4...12,
        prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._text = text
        self.lines = lines
        self.prompt = prompt
        self.description = description
        self.error = error
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            TextField(
                text: $text, prompt: focused ? prompt.map { Text($0).foregroundStyle(theme.mutedForeground) } : Text(verbatim: ""), axis: .vertical
            ) {
                Text(label)
            }
            .textFieldStyle(.plain)
            .lineLimit(lines)
            // As tall as its own lines, whatever room there is.
            .fixedSize(horizontal: false, vertical: true)
            .focused($focused)
            .ily2aFont(16)
            .foregroundStyle(theme.foreground)
            .tint(theme.primary)
            .modifier(FloatingField(label: label, floated: focused || !text.isEmpty, active: focused, invalid: error != nil, restsOnTop: true))
            .contentShape(Rectangle())
            .onTapGesture { focused = true }
            .accessibilityLabel(Text(label))
            .accessibilityHint(hint)
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
    }

    private var hint: Text {
        if let error { Text(error) } else if let description { Text(description) } else { Text(verbatim: "") }
    }
}
