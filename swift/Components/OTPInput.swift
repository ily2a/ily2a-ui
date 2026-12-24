import SwiftUI

/// A box per character of a login code, over one real field, so the keyboard offers the code from the message.
/// It checks itself once the last box fills: `OTPInput("Code", code: $code) { try await api.verify($0) }`.
struct OTPInput: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @FocusState private var focused: Bool
    @State private var status = Status.idle
    @State private var spinning = false
    @State private var shakes = 0
    /// The code being checked: nothing changes it until the answer is in.
    @State private var checked: String?

    private let label: LocalizedStringKey
    @Binding private var code: String
    private let length: Int
    private let digitsOnly: Bool
    private let description: LocalizedStringKey?
    private let ownError: String?
    private let wrongMessage: String
    private let failedMessage: String
    private let onVerified: () -> Void
    private let onVerify: (@MainActor (String) async throws -> Bool)?

    private nonisolated enum Status {
        case idle, checking, wrong, failed, verified
    }

    /// - Parameters:
    ///   - length: How many characters the code has.
    ///   - digitsOnly: With false, it takes letters too.
    ///   - error: Your own error. The boxes show as invalid while it's set.
    ///   - onVerify: Checks the full code on your server: true draws the tick, false shakes and empties the boxes.
    ///     Throwing shows `failedMessage` and keeps the code.
    ///   - onVerified: Runs once the tick has played. Move on here.
    init(
        _ label: LocalizedStringKey, code: Binding<String>, length: Int = 6, digitsOnly: Bool = true,
        description: LocalizedStringKey? = nil, error: String? = nil,
        wrongMessage: String = String(localized: "That's not the code. Try again."),
        failedMessage: String = String(localized: "That didn't go through. Try again."),
        onVerify: (@MainActor (String) async throws -> Bool)? = nil, onVerified: @escaping () -> Void = {}
    ) {
        self.label = label
        self._code = code
        self.length = length
        self.digitsOnly = digitsOnly
        self.description = description
        self.ownError = error
        self.wrongMessage = wrongMessage
        self.failedMessage = failedMessage
        self.onVerified = onVerified
        self.onVerify = onVerify
    }

    private var error: String? {
        switch status {
        case .wrong: wrongMessage
        case .failed: failedMessage
        case .idle, .checking, .verified: ownError
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 16) {
                Text(label).ily2aFont(16).foregroundStyle(theme.foreground)
                Spacer(minLength: 0)
                answer
            }
            .frame(maxWidth: CGFloat(length) * 56 - 8)
            .accessibilityHidden(true)
            boxes
                .background { field }
                .contentShape(Rectangle())
                // The field under them isn't tapped itself: its cursor would land between two boxes.
                .onTapGesture { focused = true }
                .contextMenu {
                    Button("Paste") { code = UIPasteboard.general.string ?? code }
                }
                .keyframeAnimator(initialValue: CGFloat.zero, trigger: shakes) { boxes, x in
                    boxes.offset(x: x)
                } keyframes: { _ in
                    KeyframeTrack {
                        CubicKeyframe(-8, duration: 0.07)
                        CubicKeyframe(8, duration: 0.07)
                        CubicKeyframe(-6, duration: 0.07)
                        CubicKeyframe(6, duration: 0.07)
                        CubicKeyframe(-3, duration: 0.07)
                        CubicKeyframe(3, duration: 0.07)
                        CubicKeyframe(0, duration: 0.07)
                    }
                }
            Group {
                if let description { Text(description).foregroundStyle(theme.mutedForeground) }
                if let error { Text(error).foregroundStyle(theme.destructive) }
            }
            .ily2aFont(12)
            .accessibilityHidden(true)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .showsSpinner(while: status == .checking, $spinning)
        .announces(error)
        .onChange(of: code) { _, typed in changed(typed) }
        .task(id: checked) { await verify() }
    }

    private var field: some View {
        // An empty prompt, or its label would show between the boxes.
        TextField(text: $code, prompt: Text(verbatim: "")) { Text(label) }
            .textFieldStyle(.plain)
            .textContentType(.oneTimeCode)
            .keyboardType(digitsOnly ? .numberPad : .asciiCapable)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .focused($focused)
            .foregroundStyle(.clear)
            .tint(.clear)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .allowsHitTesting(false)
            .accessibilityLabel(Text(label))
            .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
    }

    private var boxes: some View {
        HStack(spacing: 8) {
            ForEach(0..<length, id: \.self) { index in
                box(index)
            }
        }
        .accessibilityHidden(true)
    }

    private func box(_ index: Int) -> some View {
        let characters = Array(code)
        let verified = status == .verified
        let active = focused && !verified && index == min(characters.count, length - 1)
        let edge = error != nil ? theme.destructive : verified || active ? theme.primary : theme.fieldBorder
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        return shape
            .fill(theme.field)
            .overlay { shape.strokeBorder(edge, lineWidth: active ? 2 : 1) }
            .overlay {
                if index < characters.count {
                    Text(String(characters[index]))
                        .ily2aFont(20, weight: .bold)
                        .monospacedDigit()
                        .lineLimit(1)
                        .minimumScaleFactor(0.5)
                        .foregroundStyle(verified ? theme.primary : theme.foreground)
                        .padding(4)
                } else if active {
                    Caret()
                }
            }
            .frame(maxWidth: 48)
            .frame(height: 56)
            // Once it's right, the boxes light up one after the other.
            .animation(reduceMotion ? nil : Ily2aMotion.ease.delay(verified ? Double(index) * 0.04 : 0), value: verified)
            .animation(reduceMotion ? nil : Ily2aMotion.ease, value: active)
    }

    /// The spinner while it checks, then the tick.
    private var answer: some View {
        ZStack {
            if spinning, status != .verified { Spinner(size: 20).foregroundStyle(theme.primary) }
            Tick()
                .trim(from: 0, to: status == .verified ? 1 : 0)
                .stroke(theme.primary, style: StrokeStyle(lineWidth: 1.8, lineCap: .round, lineJoin: .round))
                .opacity(status == .verified ? 1 : 0)
                .animation(reduceMotion || status != .verified ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.32), value: status)
        }
        .frame(width: 20, height: 20)
    }

    private func changed(_ typed: String) {
        if let checked {
            if typed != checked { code = checked }
            return
        }
        // A pasted 123-456 works too.
        let clean = String(typed.filter { digitsOnly ? $0.isASCII && $0.isNumber : $0.isLetter || $0.isNumber }.prefix(length))
        guard clean == typed else {
            code = clean
            return
        }
        // Emptied by a wrong answer, it keeps its message until something is typed.
        if !(typed.isEmpty && status == .wrong) { status = .idle }
        if typed.count == length, onVerify != nil { checked = typed }
    }

    private func verify() async {
        guard let checked, let onVerify else { return }
        status = .checking
        AccessibilityNotification.Announcement(String(localized: "Checking")).post()
        let start = ContinuousClock.now
        let result: Status
        do {
            result = try await onVerify(checked) ? .verified : .wrong
        } catch {
            result = .failed
        }
        // Once the spinner has shown, the answer waits until it has been seen.
        if start.duration(to: .now) > .milliseconds(300) { try? await Task.sleep(until: start + .milliseconds(800)) }
        guard !Task.isCancelled else { return }
        status = result
        guard result != .verified else {
            AccessibilityNotification.Announcement(String(localized: "Verified")).post()
            // It stays locked, so the code can't change while the tick plays.
            try? await Task.sleep(for: .milliseconds(900))
            if !Task.isCancelled { onVerified() }
            return
        }
        self.checked = nil
        // A failed request keeps the code: it may well be right.
        if result == .wrong {
            code = ""
            if !reduceMotion { shakes += 1 }
        }
    }
}

private struct Caret: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        TimelineView(.periodic(from: Date(timeIntervalSinceReferenceDate: 0), by: 0.55)) { context in
            let on = Int(context.date.timeIntervalSinceReferenceDate / 0.55).isMultiple(of: 2)
            Rectangle().fill(theme.foreground).frame(width: 1, height: 24).opacity(on || reduceMotion ? 1 : 0)
        }
    }
}

/// Hugeicons' tick-02, a third bigger about its centre.
private nonisolated struct Tick: Shape {
    func path(in rect: CGRect) -> Path {
        let unit = rect.width / 24
        var path = Path()
        path.move(to: CGPoint(x: 2.667 * unit, y: 14.667 * unit))
        path.addLine(to: CGPoint(x: 7.333 * unit, y: 19.333 * unit))
        path.addLine(to: CGPoint(x: 21.333 * unit, y: 4.667 * unit))
        return path
    }
}
