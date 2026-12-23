import SwiftUI
import UniformTypeIdentifiers

/// Where you write to the assistant: it grows with your words, takes files, and its arrow turns into a stop.
/// Return starts a new line, as on any phone: the button sends.
struct PromptInput: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @FocusState private var focused: Bool
    @State private var text = ""
    @State private var files: [URL] = []
    @State private var picking = false

    private let prompt: LocalizedStringKey
    private let busy: Bool
    private let accept: [UTType]
    private let onStop: (() -> Void)?
    private let onSend: (String, [URL]) -> Void

    /// - Parameters:
    ///   - prompt: What it says while it's empty. VoiceOver calls the field "Message".
    ///   - busy: An answer is on its way: Send turns into Stop. You can keep typing meanwhile.
    ///   - accept: The kinds of files it takes, like `[.image, .pdf]`. With none, there's no button for them.
    ///   - onStop: Runs on Stop. Without it, the button waits.
    ///   - onSend: Gets what was typed, trimmed, and the files. They're outside your app: read each one between
    ///     `startAccessingSecurityScopedResource()` and `stopAccessingSecurityScopedResource()`.
    init(
        _ prompt: LocalizedStringKey = "Ask anything", busy: Bool = false, accept: [UTType] = [], onStop: (() -> Void)? = nil,
        onSend: @escaping (String, [URL]) -> Void
    ) {
        self.prompt = prompt
        self.busy = busy
        self.accept = accept
        self.onStop = onStop
        self.onSend = onSend
    }

    private var typed: String { text.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var canSend: Bool { !busy && (!typed.isEmpty || !files.isEmpty) }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        VStack(alignment: .leading, spacing: 0) {
            if !files.isEmpty {
                Flow(spacing: 8) {
                    ForEach(files, id: \.self) { file in
                        Attachment(file.lastPathComponent, size: Self.size(of: file)) { files.removeAll { $0 == file } }
                    }
                }
                .padding([.horizontal, .top], 12)
                .accessibilityElement(children: .contain)
                .accessibilityLabel(Text("Attached files"))
            }
            TextField(text: $text, prompt: Text(prompt).foregroundStyle(theme.mutedForeground), axis: .vertical) { Text("Message") }
                .textFieldStyle(.plain)
                .lineLimit(1...8)
                .focused($focused)
                .ily2aFont(16)
                .foregroundStyle(theme.foreground)
                .tint(theme.primary)
                .padding(EdgeInsets(top: 14, leading: 16, bottom: 8, trailing: 16))
                .contentShape(Rectangle())
                .onTapGesture { focused = true }
                .accessibilityLabel(Text("Message"))
            HStack {
                if !accept.isEmpty {
                    Button { picking = true } label: { Self.clip.icon(20) }
                        .buttonStyle(.ily2a(.ghost, size: .iconSm))
                        .accessibilityLabel(Text("Attach files"))
                }
                Spacer()
                Button { busy ? onStop?() : send() } label: { SendGlyph(busy: busy) }
                    .buttonStyle(.ily2a(size: .iconSm))
                    .disabled(busy ? onStop == nil : !canSend)
                    .accessibilityLabel(busy ? Text("Stop") : Text("Send"))
            }
            .padding([.horizontal, .bottom], 8)
        }
        .background {
            if reduceTransparency { shape.fill(theme.card) } else { shape.fill(.ultraThinMaterial).overlay(shape.fill(theme.surfaceBlur)) }
        }
        // The whole box is the field, so it shows the field's focus.
        .overlay { shape.strokeBorder(focused ? theme.primary : theme.border, lineWidth: focused ? 2 : 1) }
        .animation(Ily2aMotion.ease, value: focused)
        .opacity(isEnabled ? 1 : 0.5)
        .fileImporter(isPresented: $picking, allowedContentTypes: accept, allowsMultipleSelection: true) { result in
            if case .success(let picked) = result { files += picked.filter { !files.contains($0) } }
        }
    }

    private func send() {
        guard canSend else { return }
        onSend(typed, files)
        text = ""
        files = []
    }

    private static func size(of file: URL) -> Int? {
        let open = file.startAccessingSecurityScopedResource()
        defer { if open { file.stopAccessingSecurityScopedResource() } }
        return try? file.resourceValues(forKeys: [.fileSizeKey]).fileSize
    }

    /// Hugeicons' attachment.
    private static var clip: Glyph {
        Glyph("M19.75 13.5L13.4069 19.8431C12.346 20.904 10.9071 21.5 9.40685 21.5C6.28266 21.5 3.75 18.9673 3.75 15.8431C3.75 14.3429 4.34599 12.904 5.40686 11.8431L13.6109 3.63909C14.3403 2.90974 15.3295 2.5 16.3609 2.5C18.5088 2.5 20.25 4.2412 20.25 6.38909C20.25 7.42054 19.8403 8.40974 19.1109 9.13909L11.3713 16.8787C10.9735 17.2765 10.4339 17.5 9.87132 17.5C8.69975 17.5 7.75 16.5503 7.75 15.3787C7.75 14.8161 7.9735 14.2765 8.37132 13.8787L14.25 8")
    }
}

/// The arrow erases along its outline, and the stop draws on as it ends.
private struct SendGlyph: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let busy: Bool

    var body: some View {
        ZStack {
            glyph("M12 5.5V19M18 11L12 5L6 11", on: !busy)
            glyph("M5.2 12C5.2 9.213 5.2 7.819 5.892 6.831C6.148 6.466 6.466 6.148 6.831 5.892C7.819 5.2 9.213 5.2 12 5.2C14.787 5.2 16.181 5.2 17.169 5.892C17.534 6.148 17.852 6.466 18.108 6.831C18.8 7.819 18.8 9.213 18.8 12C18.8 14.787 18.8 16.181 18.108 17.169C17.852 17.534 17.534 17.852 17.169 18.108C16.181 18.8 14.787 18.8 12 18.8C9.213 18.8 7.819 18.8 6.831 18.108C6.466 17.852 6.148 17.534 5.892 17.169C5.2 16.181 5.2 14.787 5.2 12Z", on: busy)
        }
        .frame(width: 20, height: 20)
        .accessibilityHidden(true)
    }

    private func glyph(_ path: String, on: Bool) -> some View {
        Glyph(path)
            .trim(from: 0, to: on || reduceMotion ? 1 : 0)
            .stroke(style: StrokeStyle(lineWidth: 1.25, lineCap: .round, lineJoin: .round))
            .animation(reduceMotion ? nil : on ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.28).delay(0.12) : .timingCurve(0.55, 0, 1, 0.45, duration: 0.16), value: on)
            .opacity(on ? 1 : 0)
            // Gone once erased, so a round cap leaves no dot.
            .animation(reduceMotion ? .easeOut(duration: 0.2) : .linear(duration: 0.01).delay(on ? 0.12 : 0.15), value: on)
    }
}
