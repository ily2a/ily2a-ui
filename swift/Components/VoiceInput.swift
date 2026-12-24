import AVFoundation
import Combine
import Speech
import SwiftUI

/// Speak, and it's written down: `VoiceInput(text: $note)`. The bars follow your voice, and the words come in over them.
///
/// It uses Apple's own speech recognition, on the phone where the language allows it. Your app has to say why, or iOS
/// closes it: in the target's Info, add "Privacy - Microphone Usage Description" and "Privacy - Speech Recognition Usage
/// Description". To use another service, give it a `source`.
struct VoiceInput: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.openURL) private var openURL
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @State private var listening = false
    /// What it heard so far.
    @State private var heard = ""
    /// The loudest since the last bar, from 0 to 1.
    @State private var level = 0.0
    @State private var bars: [Double] = []
    @State private var started = Date.now
    @State private var problem: VoiceProblem?
    @State private var starts = 0

    @Binding private var text: String
    private let prompt: LocalizedStringKey
    private let source: VoiceSource

    /// - Parameters:
    ///   - text: What was said is added at its end, when you press Done.
    ///   - prompt: Shown while it's waiting.
    ///   - source: What listens. Apple's own, in the reader's language, without it.
    init(text: Binding<String>, prompt: LocalizedStringKey = "Press to speak", source: VoiceSource = .speech()) {
        self._text = text
        self.prompt = prompt
        self.source = source
    }

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        VStack(alignment: .leading, spacing: 8) {
            VStack(alignment: .leading, spacing: 8) {
                if listening {
                    Text(verbatim: heard.isEmpty ? String(localized: "Listening…") : heard)
                        .ily2aFont(16)
                        .foregroundStyle(heard.isEmpty ? theme.mutedForeground : theme.foreground)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, 8)
                        .padding(.top, 6)
                        .accessibilityAddTraits(.updatesFrequently)
                        .transition(.opacity)
                }
                HStack(spacing: 8) { if listening { live } else { waiting } }
            }
            .padding(8)
            .background {
                if reduceTransparency { shape.fill(theme.card) } else { shape.fill(.ultraThinMaterial).overlay(shape.fill(theme.surfaceBlur)).followsIly2aTheme() }
            }
            .overlay { shape.strokeBorder(listening ? theme.primary : theme.border, lineWidth: listening ? 2 : 1) }
            if let problem { trouble(problem) }
        }
        .opacity(isEnabled ? 1 : 0.5)
        .animation(Ily2aMotion.ease, value: listening)
        .sensoryFeedback(.impact(weight: .light), trigger: listening)
        // It stops with the view, whatever takes it away.
        .task(id: starts) { if listening { await listen() } }
        .onDisappear { listening = false }
        // A call, an alarm, or another app takes the microphone: it ends as if you'd pressed Done.
        .onReceive(NotificationCenter.default.publisher(for: AVAudioSession.didBecomeInactiveNotification).receive(on: RunLoop.main)) { note in
            let why = note.userInfo?[AVAudioSession.deactivationContextKey] as? AVAudioSession.DeactivationContext
            if why?.source != .app { stop(keep: true) }
        }
    }

    // MARK: Faces

    private var waiting: some View {
        Button { start() } label: {
            HStack(spacing: 12) {
                Text(prompt).ily2aFont(16).foregroundStyle(theme.mutedForeground).frame(maxWidth: .infinity, alignment: .leading)
                Self.mic.icon(20)
                    .foregroundStyle(theme.primaryForeground)
                    .frame(width: 44, height: 44)
                    .background(theme.primary, in: RoundedRectangle(cornerRadius: theme.radius))
            }
            .padding(.leading, 8)
            .contentShape(Rectangle())
        }
        .buttonStyle(VoicePress())
        .accessibilityLabel(Text("Speak"))
        .accessibilityHint(Text("Writes down what you say."))
    }

    @ViewBuilder private var live: some View {
        Button { stop(keep: false) } label: { Glyph.close.icon(20) }
            .buttonStyle(.ily2a(.ghost, size: .icon))
            .accessibilityLabel(Text("Cancel"))
        Group {
            if reduceMotion {
                // No bars running by: a light that says it's on.
                Circle().fill(theme.primary).frame(width: 10, height: 10).shadow(color: theme.glow, radius: 6).frame(maxWidth: .infinity)
            } else {
                waves
            }
        }
        .accessibilityHidden(true)
        TimelineView(.periodic(from: started, by: 1)) { context in
            Text(verbatim: Duration.seconds(max(0, context.date.timeIntervalSince(started))).formatted(.time(pattern: .minuteSecond)))
                .ily2aFont(14)
                .monospacedDigit()
                .foregroundStyle(theme.mutedForeground)
        }
        .accessibilityHidden(true)
        Button { stop(keep: true) } label: { Glyph.tick.icon(18, weight: 2) }
            .buttonStyle(.ily2a(size: .icon))
            .accessibilityLabel(Text("Done"))
    }

    /// The newest bar is on the right, and the others run off to the left.
    private var waves: some View {
        Canvas { drawing, size in
            let fits = Int(size.width / 6)
            let shown = bars.suffix(fits)
            for (index, bar) in shown.enumerated() {
                let tall = max(3, bar * size.height)
                let x = size.width - CGFloat(shown.count - index) * 6
                let mark = Path(roundedRect: CGRect(x: x, y: (size.height - tall) / 2, width: 3, height: tall), cornerRadius: 1.5)
                // They dim as they go.
                drawing.fill(mark, with: .color(theme.primary.opacity(0.3 + 0.7 * Double(index + 1) / Double(max(1, shown.count)))))
            }
        }
        .frame(maxWidth: .infinity)
        .frame(height: 32)
        .environment(\.layoutDirection, .leftToRight)
    }

    private func trouble(_ problem: VoiceProblem) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(verbatim: problem.message).ily2aFont(12).foregroundStyle(theme.destructive)
            if problem == .notAllowed {
                Button("Open Settings") {
                    if let settings = URL(string: UIApplication.openSettingsURLString) { openURL(settings) }
                }
                .buttonStyle(.ily2a(.glass, size: .sm))
            }
        }
        .padding(.horizontal, 16)
    }

    // MARK: Listening

    private func start() {
        heard = ""
        bars = []
        level = 0
        problem = nil
        started = .now
        listening = true
        starts += 1
    }

    private func stop(keep: Bool) {
        guard listening else { return }
        listening = false
        // The task that listens ends with the change.
        starts += 1
        let said = heard.trimmingCharacters(in: .whitespacesAndNewlines)
        guard keep, !said.isEmpty else { return }
        let gap = text.isEmpty || text.last?.isWhitespace == true ? "" : " "
        text += gap + said
        AccessibilityNotification.Announcement(said).post()
    }

    private func listen() async {
        // Its own beat, so the bars run evenly however the sound comes in.
        let beat = Task {
            while !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(60))
                bars.append(level)
                if bars.count > 240 { bars.removeFirst(120) }
                level *= 0.6
            }
        }
        defer { beat.cancel() }
        do {
            for try await event in source.listen() {
                switch event {
                case .level(let now): level = max(level, min(1, max(0, now)))
                case .words(let words): heard = words
                }
            }
            // It ended by itself: what it heard is kept.
            if !Task.isCancelled { stop(keep: true) }
        } catch {
            guard !Task.isCancelled else { return }
            let kept = !heard.isEmpty
            stop(keep: true)
            if !kept {
                let why = error as? VoiceProblem ?? .failed
                problem = why
                AccessibilityNotification.Announcement(why.message).post()
            }
        }
    }

    /// Hugeicons' mic-02.
    private static var mic: Glyph {
        Glyph(
            "M12 18V22M12 18H11.5208C8.11765 18 5.28262 15.3914 5 12M12 18H12.4792C15.8824 18 18.7174 15.3914 19 12M12 22H15M12 22H9",
            "M8 6C8 3.79086 9.79086 2 12 2C14.2091 2 16 3.79086 16 6V11C16 13.2091 14.2091 15 12 15C9.79086 15 8 13.2091 8 11V6Z"
        )
    }
}

private struct VoicePress: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.98 : 1)
            .opacity(configuration.isPressed ? 0.8 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
    }
}

// MARK: What listens

/// What a VoiceInput hears.
nonisolated enum VoiceEvent: Sendable {
    /// How loud it is, from 0 to 1.
    case level(Double)
    /// Everything said so far, not only what's new.
    case words(String)
}

nonisolated enum VoiceProblem: Error, Equatable {
    /// The microphone or the speech recognition is turned off for the app.
    case notAllowed
    /// Not on this phone, or not in this language.
    case unavailable
    case failed

    var message: String {
        switch self {
        case .notAllowed: String(localized: "The microphone is off for this app. Turn it on in Settings.")
        case .unavailable: String(localized: "Speech can't be written down here.")
        case .failed: String(localized: "It didn't hear that. Try again.")
        }
    }
}

/// Where the words come from. Each listen is a stream of levels and words. When its reader leaves, it stops.
nonisolated struct VoiceSource: Sendable {
    let listen: @Sendable () -> AsyncThrowingStream<VoiceEvent, any Error>

    init(listen: @escaping @Sendable () -> AsyncThrowingStream<VoiceEvent, any Error>) { self.listen = listen }

    /// Apple's own speech recognition. The first time, it asks to use the microphone.
    static func speech(in locale: Locale = .current) -> VoiceSource {
        VoiceSource {
            AsyncThrowingStream { out in
                let ear = SpeechEar(locale: locale, out: out)
                let task = Task {
                    do { try await ear.start() } catch { out.finish(throwing: error) }
                }
                out.onTermination = { _ in
                    task.cancel()
                    ear.stop()
                }
            }
        }
    }
}

/// The microphone and the recogniser. The sound comes in on a thread of its own, so nothing here is on the main actor.
private nonisolated final class SpeechEar: @unchecked Sendable {
    private let locale: Locale
    private let out: AsyncThrowingStream<VoiceEvent, any Error>.Continuation
    private let engine = AVAudioEngine()
    /// One for each microphone: a new one can sound at another rate.
    private var request = SFSpeechAudioBufferRecognitionRequest()
    private var recogniser: SFSpeechRecognizer?
    /// Which request is on, so the end of an old one ends nothing.
    private var turn = 0
    private var changes: (any NSObjectProtocol)?
    /// Guards what follows: it's started from one place and stopped from another. Ending the stream stops it from inside, so it can be taken twice.
    private let lock = NSRecursiveLock()
    private var task: SFSpeechRecognitionTask?
    private var stopped = false
    /// The sentences that are finished. On the phone, the recogniser starts again after a pause.
    private var settled = ""
    /// Everything said so far.
    private var latest = ""

    init(locale: Locale, out: AsyncThrowingStream<VoiceEvent, any Error>.Continuation) {
        self.locale = locale
        self.out = out
    }

    func start() async throws {
        guard await AVAudioApplication.requestRecordPermission(), await Self.mayRecognise() else { throw VoiceProblem.notAllowed }
        guard !Task.isCancelled else { return }
        guard let recogniser = SFSpeechRecognizer(locale: locale) ?? SFSpeechRecognizer(), recogniser.isAvailable else { throw VoiceProblem.unavailable }
        try begin(recogniser)
    }

    private func begin(_ recogniser: SFSpeechRecognizer) throws {
        lock.lock()
        defer { lock.unlock() }
        guard !stopped else { return }
        self.recogniser = recogniser
        let session = AVAudioSession.sharedInstance()
        try session.setCategory(.record, mode: .measurement, options: .duckOthers)
        try session.setActive(true, options: .notifyOthersOnDeactivation)
        // Asking the engine for a microphone that isn't there would stop the app.
        guard session.isInputAvailable else { throw VoiceProblem.unavailable }
        try connect(recogniser)
        // Headphones that come or go stop the engine.
        changes = NotificationCenter.default.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: nil) { @Sendable [weak self] _ in
            guard let self else { return }
            // Not on the thread that says so: the engine waits for it.
            DispatchQueue.global(qos: .userInitiated).async { self.reconnect() }
        }
    }

    /// Listens on the microphone there is now.
    private func connect(_ recogniser: SFSpeechRecognizer) throws {
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0, format.channelCount > 0 else { throw VoiceProblem.unavailable }
        request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        request.addsPunctuation = true
        // The words stay on the phone wherever they can.
        request.requiresOnDeviceRecognition = recogniser.supportsOnDeviceRecognition
        turn += 1
        try input.installAudioTap(onBus: 0, bufferSize: 1024, format: format) { @Sendable [weak self] sound, _ in self?.take(AVAudioPCMBuffer(copying: sound)) }
        engine.prepare()
        try engine.start()
        task = recogniser.recognitionTask(with: request) { @Sendable [weak self, turn = self.turn] result, error in self?.hear(result, error, turn) }
    }

    /// Goes on with the microphone there is now, after what was said. Without one, it ends there and the words are kept.
    private func reconnect() {
        lock.lock()
        defer { lock.unlock() }
        guard !stopped, !engine.isRunning, let recogniser else { return }
        settled = latest
        // Before the old one is cancelled, so that its end is no longer this one's.
        turn += 1
        task?.cancel()
        engine.inputNode.removeTap(onBus: 0)
        do { try connect(recogniser) } catch { out.finish() }
    }

    private func take(_ sound: AVAudioPCMBuffer) {
        request.append(sound)
        out.yield(.level(Self.level(of: sound)))
    }

    private func hear(_ result: SFSpeechRecognitionResult?, _ error: (any Error)?, _ from: Int) {
        lock.lock()
        defer { lock.unlock() }
        guard !stopped, from == turn else { return }
        if let result {
            let words = result.bestTranscription.formattedString
            // Some give everything each time, others only what came after the pause.
            let all = settled.isEmpty || words.hasPrefix(settled) ? words : words.isEmpty ? settled : settled + " " + words
            latest = all
            out.yield(.words(all))
            if result.speechRecognitionMetadata != nil { settled = all }
            if result.isFinal { out.finish() }
        }
        if error != nil { out.finish(throwing: VoiceProblem.failed) }
    }

    func stop() {
        lock.lock()
        defer { lock.unlock() }
        guard !stopped else { return }
        stopped = true
        if let changes { NotificationCenter.default.removeObserver(changes) }
        let started = task != nil
        task?.cancel()
        task = nil
        guard started || engine.isRunning else { return }
        engine.stop()
        engine.inputNode.removeTap(onBus: 0)
        request.endAudio()
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }

    private static func mayRecognise() async -> Bool {
        await withCheckedContinuation { answer in
            SFSpeechRecognizer.requestAuthorization { @Sendable status in answer.resume(returning: status == .authorized) }
        }
    }

    /// From a whisper to a loud voice, as 0 to 1.
    private static func level(of sound: AVAudioPCMBuffer) -> Double {
        guard let samples = sound.floatChannelData?[0], sound.frameLength > 0 else { return 0 }
        var sum: Float = 0
        for index in 0..<Int(sound.frameLength) { sum += samples[index] * samples[index] }
        let loud = 20 * log10(max(0.000_01, (sum / Float(sound.frameLength)).squareRoot()))
        return Double(min(1, max(0, (loud + 50) / 40)))
    }
}
