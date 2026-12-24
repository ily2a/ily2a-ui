import ImageIO
import PhotosUI
import SwiftUI
import UniformTypeIdentifiers

/// Why a file was left out.
nonisolated enum PromptRejection: Sendable {
    case tooBig, tooMany, wrongKind, unreadable

    func message(_ name: String) -> String {
        switch self {
        case .tooBig: String(localized: "\(name) is too big.")
        case .tooMany: String(localized: "\(name) is one too many.")
        case .wrongKind: String(localized: "\(name) isn't a kind of file we take.")
        case .unreadable: String(localized: "\(name) couldn't be opened.")
        }
    }
}

/// Sends one file, and says how far it is, from 0 to 1.
typealias PromptUpload = @MainActor (URL, @escaping @MainActor @Sendable (Double) -> Void) async throws -> Void

/// Where you write to the assistant: it grows with your words, takes files and photos, and its arrow turns into a stop.
/// Return starts a new line, as on any phone: the button sends.
struct PromptInput<Tools: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @FocusState private var focused: Bool
    @State private var own = ""
    @State private var files: [PromptFile] = []
    @State private var uploads: [UUID: Task<Void, Never>] = [:]
    /// Why some files were left out, until the next ones or Send.
    @State private var refused: [String] = []
    @State private var pickingFiles = false
    @State private var pickingPhotos = false
    @State private var photos: [PhotosPickerItem] = []

    private let prompt: LocalizedStringKey
    private let bound: Binding<String>?
    private let busy: Bool
    private let accept: [UTType]
    private let maxFiles: Int?
    private let maxSize: Int?
    private let failedMessage: String
    private let rejectMessage: (String, PromptRejection) -> String
    private let onStop: (() -> Void)?
    private let onUpload: PromptUpload?
    private let tools: Tools
    private let onSend: (String, [URL]) -> Void

    /// - Parameters:
    ///   - prompt: What it says while it's empty. VoiceOver calls the field "Message".
    ///   - text: What's typed, when you keep it yourself. It's empty again by the time `onSend` runs, so to refuse a
    ///     message, put it back.
    ///   - busy: An answer is on its way: Send turns into Stop. You can keep typing meanwhile.
    ///   - accept: The kinds of files it takes, like `[.image, .pdf]`. Pictures and videos can come from Photos too. With
    ///     none, there's no button for them.
    ///   - maxSize: The most one file can weigh, in bytes.
    ///   - failedMessage: Shown on a file that didn't upload, beside a button that tries again.
    ///   - rejectMessage: Says why a file was left out, from its name.
    ///   - onStop: Runs on Stop. Without it, the button waits.
    ///   - onUpload: Sends each file as soon as it's added, and Send waits for them. It's cancelled when the file is taken
    ///     away. Without it, the files come with the message.
    ///   - tools: Your own buttons, beside the attach button.
    ///   - onSend: Gets what was typed, trimmed, and the files. They can be outside your app: read each one between
    ///     `startAccessingSecurityScopedResource()` and `stopAccessingSecurityScopedResource()`. In `onUpload`, that's done.
    init(
        _ prompt: LocalizedStringKey = "Ask anything", text: Binding<String>? = nil, busy: Bool = false, accept: [UTType] = [], maxFiles: Int? = nil,
        maxSize: Int? = nil, failedMessage: String = String(localized: "Didn't upload."),
        rejectMessage: @escaping (String, PromptRejection) -> String = { $1.message($0) }, onStop: (() -> Void)? = nil, onUpload: PromptUpload? = nil,
        @ViewBuilder tools: () -> Tools, onSend: @escaping (String, [URL]) -> Void
    ) {
        self.prompt = prompt
        self.bound = text
        self.busy = busy
        self.accept = accept
        self.maxFiles = maxFiles
        self.maxSize = maxSize
        self.failedMessage = failedMessage
        self.rejectMessage = rejectMessage
        self.onStop = onStop
        self.onUpload = onUpload
        self.tools = tools()
        self.onSend = onSend
    }

    private var text: Binding<String> { bound ?? $own }
    private var typed: String { text.wrappedValue.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var waiting: Bool { files.contains { $0.url == nil || (onUpload != nil && $0.progress != .sent) } }
    private var canSend: Bool { !busy && !waiting && (!typed.isEmpty || !files.isEmpty) }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            box
            ForEach(refused, id: \.self) { why in
                Text(verbatim: why).ily2aFont(12).foregroundStyle(theme.destructive).padding(.horizontal, 16)
            }
        }
        .opacity(isEnabled ? 1 : 0.5)
        .fileImporter(isPresented: $pickingFiles, allowedContentTypes: accept, allowsMultipleSelection: true) { result in
            guard case .success(let picked) = result else { return }
            refused = []
            for file in picked { take(file) }
        }
        .photosPicker(
            isPresented: $pickingPhotos, selection: $photos, maxSelectionCount: maxFiles.map { max(1, $0 - files.count) },
            matching: library, preferredItemEncoding: accept.contains(.image) ? .automatic : .compatible
        )
        .onChange(of: photos) { _, picked in
            guard !picked.isEmpty else { return }
            photos = []
            refused = []
            for photo in picked { fetch(photo) }
        }
    }

    private var box: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        return VStack(alignment: .leading, spacing: 0) {
            if !files.isEmpty {
                Flow(spacing: 8) {
                    ForEach(files) { file in
                        Attachment(file.name, size: file.size, image: file.image.map { Image(uiImage: $0) }, progress: file.progress, onRemove: { remove(file.id) }, onRetry: { upload(file.id) })
                    }
                }
                .padding([.horizontal, .top], 12)
                .accessibilityElement(children: .contain)
                .accessibilityLabel(Text("Attached files"))
            }
            TextField(text: text, prompt: Text(prompt).foregroundStyle(theme.mutedForeground), axis: .vertical) { Text("Message") }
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
            HStack(spacing: 8) {
                attach
                tools
                Spacer(minLength: 0)
                Button { busy ? onStop?() : send() } label: { SendGlyph(busy: busy) }
                    .buttonStyle(.ily2a(size: .iconSm))
                    .disabled(busy ? onStop == nil : !canSend)
                    .accessibilityLabel(busy ? Text("Stop") : Text("Send"))
            }
            .padding([.horizontal, .bottom], 8)
        }
        .background {
            if reduceTransparency { shape.fill(theme.card) } else { shape.fill(.ultraThinMaterial).overlay(shape.fill(theme.surfaceBlur)).followsIly2aTheme() }
        }
        // The whole box is the field, so it shows the field's focus.
        .overlay { shape.strokeBorder(focused ? theme.primary : theme.border, lineWidth: focused ? 2 : 1) }
        .animation(Ily2aMotion.ease, value: focused)
    }

    // MARK: Files

    /// What it takes from Photos, if anything.
    private var library: PHPickerFilter? {
        let images = accept.contains { $0.conforms(to: .image) }, videos = accept.contains { $0.conforms(to: .audiovisualContent) && !$0.conforms(to: .audio) }
        return images && videos ? .any(of: [.images, .videos]) : images ? .images : videos ? .videos : nil
    }

    @ViewBuilder private var attach: some View {
        if library != nil {
            Menu {
                Button("Photos") { pickingPhotos = true }
                Button("Files") { pickingFiles = true }
            } label: {
                Self.clip.icon(20)
            }
            .menuStyle(.button)
            .buttonStyle(.ily2a(.ghost, size: .iconSm))
            .accessibilityLabel(Text("Attach files"))
        } else if !accept.isEmpty {
            Button { pickingFiles = true } label: { Self.clip.icon(20) }
                .buttonStyle(.ily2a(.ghost, size: .iconSm))
                .accessibilityLabel(Text("Attach files"))
        }
    }

    /// Takes a file in, or says why not.
    private func take(_ url: URL) {
        guard !files.contains(where: { $0.url == url }) else { return }
        let name = url.lastPathComponent, size = Self.size(of: url), kind = UTType(filenameExtension: url.pathExtension)
        if let kind, !accept.contains(where: { kind.conforms(to: $0) }) { return refuse(name, .wrongKind) }
        if let maxSize, let size, size > maxSize { return refuse(name, .tooBig) }
        if let maxFiles, files.count >= maxFiles { return refuse(name, .tooMany) }
        let file = PromptFile(name: name, url: url, size: size)
        files.append(file)
        upload(file.id)
        guard kind?.conforms(to: .image) == true else { return }
        Task {
            let small = await thumbnail(of: url)
            change(file.id) { $0.image = small }
        }
    }

    private func refuse(_ name: String, _ why: PromptRejection) {
        let message = rejectMessage(name, why)
        if !refused.contains(message) { refused.append(message) }
        AccessibilityNotification.Announcement(message).post()
    }

    /// A photo can be in iCloud still: it has its place while it comes.
    private func fetch(_ photo: PhotosPickerItem) {
        let name = String(localized: "Photo")
        if let maxFiles, files.count >= maxFiles { return refuse(name, .tooMany) }
        let place = PromptFile(name: name, progress: .sending(nil))
        files.append(place)
        uploads[place.id] = Task {
            let picked = try? await photo.loadTransferable(type: PickedMedia.self)
            guard !Task.isCancelled else { return }
            remove(place.id)
            if let picked { take(picked.url) } else { refuse(name, .unreadable) }
        }
    }

    private func upload(_ id: UUID) {
        guard let onUpload, let url = files.first(where: { $0.id == id })?.url else { return }
        uploads[id]?.cancel()
        change(id) { $0.progress = .sending(nil) }
        uploads[id] = Task {
            let open = url.startAccessingSecurityScopedResource()
            defer { if open { url.stopAccessingSecurityScopedResource() } }
            do {
                try await onUpload(url) { part in
                    change(id) { file in
                        if case .sending = file.progress { file.progress = .sending(min(1, max(0, part))) }
                    }
                }
                guard !Task.isCancelled else { return }
                change(id) { $0.progress = .sent }
            } catch {
                guard !Task.isCancelled else { return }
                change(id) { $0.progress = .failed(failedMessage) }
                AccessibilityNotification.Announcement(failedMessage).post()
            }
        }
    }

    private func change(_ id: UUID, _ change: (inout PromptFile) -> Void) {
        // It can be gone by now.
        if let index = files.firstIndex(where: { $0.id == id }) { change(&files[index]) }
    }

    private func remove(_ id: UUID) {
        uploads.removeValue(forKey: id)?.cancel()
        files.removeAll { $0.id == id }
    }

    private func send() {
        guard canSend else { return }
        let message = typed, sent = files.compactMap(\.url)
        text.wrappedValue = ""
        files = []
        uploads = [:]
        refused = []
        onSend(message, sent)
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

extension PromptInput where Tools == EmptyView {
    init(
        _ prompt: LocalizedStringKey = "Ask anything", text: Binding<String>? = nil, busy: Bool = false, accept: [UTType] = [], maxFiles: Int? = nil,
        maxSize: Int? = nil, failedMessage: String = String(localized: "Didn't upload."),
        rejectMessage: @escaping (String, PromptRejection) -> String = { $1.message($0) }, onStop: (() -> Void)? = nil, onUpload: PromptUpload? = nil,
        onSend: @escaping (String, [URL]) -> Void
    ) {
        self.init(
            prompt, text: text, busy: busy, accept: accept, maxFiles: maxFiles, maxSize: maxSize, failedMessage: failedMessage, rejectMessage: rejectMessage,
            onStop: onStop, onUpload: onUpload, tools: { EmptyView() }, onSend: onSend
        )
    }
}

private nonisolated struct PromptFile: Identifiable {
    let id = UUID()
    let name: String
    /// Nil while a photo is on its way from the library.
    var url: URL?
    var size: Int?
    var image: UIImage?
    var progress: Attachment.Progress?
}

/// A photo or a video, copied into the app's own temporary folder.
private nonisolated struct PickedMedia: Transferable {
    let url: URL

    init(_ received: ReceivedTransferredFile) throws {
        let folder = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        url = folder.appending(path: received.file.lastPathComponent)
        try FileManager.default.copyItem(at: received.file, to: url)
    }

    static var transferRepresentation: some TransferRepresentation {
        FileRepresentation(importedContentType: .image) { try PickedMedia($0) }
        FileRepresentation(importedContentType: .movie) { try PickedMedia($0) }
    }
}

/// Small, and made away from the main thread: a photo can be fifty megapixels.
@concurrent private nonisolated func thumbnail(of file: URL) async -> UIImage? {
    let open = file.startAccessingSecurityScopedResource()
    defer { if open { file.stopAccessingSecurityScopedResource() } }
    let options: [CFString: Any] = [
        kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: 144,
    ]
    guard let source = CGImageSourceCreateWithURL(file as CFURL, nil) else { return nil }
    return CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary).map { UIImage(cgImage: $0) }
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
