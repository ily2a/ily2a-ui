import PhotosUI
import SwiftUI
import UniformTypeIdentifiers

/// A place to pick files, from Files or from Photos, and a row for each: its ring fills as it goes up, then closes into a tick.
struct FileUpload: View {
    /// Why a file was left out.
    nonisolated enum Rejection: Sendable {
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
    typealias Send = @MainActor (URL, @escaping @MainActor @Sendable (Double) -> Void) async throws -> Void

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var picks: [Pick] = []
    @State private var running: [UUID: Task<Void, Never>] = [:]
    /// Why some files were left out, until the next ones.
    @State private var refused: [String] = []
    @State private var pickingFiles = false
    @State private var pickingPhotos = false
    @State private var photos: [PhotosPickerItem] = []

    private let label: LocalizedStringKey
    private let accept: [UTType]
    private let prompt: LocalizedStringKey
    private let description: LocalizedStringKey?
    private let error: String?
    private let maxFiles: Int?
    private let maxSize: Int?
    private let bound: Binding<[URL]>?
    private let rejectMessage: (String, Rejection) -> String
    private let onUpload: Send?

    /// - Parameters:
    ///   - label: Over the place to press. It names it for VoiceOver.
    ///   - accept: The kinds of files it takes, like `[.image, .pdf]`. Pictures and videos can come from Photos too.
    ///   - prompt: What the place to press says.
    ///   - description: A line under it, like what you take.
    ///   - error: What's wrong. It shows as invalid while it's set, and VoiceOver reads it out.
    ///   - maxFiles: How many it holds. With one, the next file takes its place. With nil, any number.
    ///   - maxSize: The most one file can weigh, in bytes.
    ///   - files: The files in it, in order. Add one yourself and it's taken as if it had been picked; empty it and the rows
    ///     go. They can be outside your app: read each one between `startAccessingSecurityScopedResource()` and
    ///     `stopAccessingSecurityScopedResource()`. In `onUpload`, that's done.
    ///   - onUpload: Sends each file as soon as it's picked. If it throws, the row offers another try. It's cancelled when
    ///     the file is taken away, and goes on if the page is left. Without it, the files wait in `files`.
    ///   - rejectMessage: Says why a file was left out, from its name.
    init(
        _ label: LocalizedStringKey, accept: [UTType] = [.item], prompt: LocalizedStringKey = "Pick a file", description: LocalizedStringKey? = nil,
        error: String? = nil, maxFiles: Int? = 1, maxSize: Int? = nil, files: Binding<[URL]>? = nil,
        onUpload: Send? = nil, rejectMessage: @escaping (String, Rejection) -> String = { $1.message($0) }
    ) {
        self.label = label
        self.accept = accept
        self.prompt = prompt
        self.description = description
        self.error = error
        self.maxFiles = maxFiles
        self.maxSize = maxSize
        self.bound = files
        self.rejectMessage = rejectMessage
        self.onUpload = onUpload
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(label).ily2aFont(16).foregroundStyle(theme.foreground).accessibilityHidden(true)
            place
            if !picks.isEmpty {
                VStack(spacing: 8) {
                    ForEach(picks) { pick in
                        UploadRow(pick: pick, onRetry: { send(pick.id) }, onRemove: { withAnimation(leaving) { remove(pick.id) } })
                            .transition(.opacity.combined(with: .offset(y: -4)))
                    }
                }
                .accessibilityElement(children: .contain)
                .accessibilityLabel(Text("Picked files"))
            }
            ForEach(refused, id: \.self) { why in
                Text(verbatim: why).ily2aFont(12).foregroundStyle(theme.destructive)
            }
            if let error {
                Text(verbatim: error).ily2aFont(12).foregroundStyle(theme.destructive)
            } else if let description {
                Text(description).ily2aFont(12).foregroundStyle(theme.mutedForeground)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .fileImporter(isPresented: $pickingFiles, allowedContentTypes: accept, allowsMultipleSelection: maxFiles != 1) { result in
            guard case .success(let urls) = result else { return }
            add(urls)
        }
        .photosPicker(
            isPresented: $pickingPhotos, selection: $photos, maxSelectionCount: maxFiles.map { $0 == 1 ? 1 : max(1, $0 - picks.count) },
            matching: library, preferredItemEncoding: accept.contains { UTType.heic.conforms(to: $0) } ? .automatic : .compatible
        )
        .onChange(of: photos) { _, picked in
            guard !picked.isEmpty else { return }
            photos = []
            refused = []
            for photo in picked { fetch(photo) }
        }
        .onChange(of: bound?.wrappedValue ?? [], initial: true) { _, urls in sync(urls) }
        .onChange(of: picks.compactMap(\.url)) { _, urls in
            if let bound, bound.wrappedValue != urls { bound.wrappedValue = urls }
        }
    }

    // A row leaves quicker than it came. The ones under it slide, so with Reduce Motion on it's all at once.
    private var arriving: Animation? { reduceMotion ? nil : Ily2aMotion.ease }
    private var leaving: Animation? { reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15) }

    // MARK: The place to press

    /// What it takes from Photos, if anything.
    private var library: PHPickerFilter? {
        let images = takes(.image), videos = takes(.movie)
        return images && videos ? .any(of: [.images, .videos]) : images ? .images : videos ? .videos : nil
    }

    private func takes(_ kind: UTType) -> Bool { accept.contains { kind.conforms(to: $0) || $0.conforms(to: kind) } }

    @ViewBuilder private var place: some View {
        Group {
            if library != nil {
                Menu {
                    Button("Photos") { pickingPhotos = true }
                    Button("Files") { pickingFiles = true }
                } label: { words }
                    .menuStyle(.button)
            } else {
                Button { pickingFiles = true } label: { words }
            }
        }
        .buttonStyle(PlaceStyle(invalid: error != nil))
        .accessibilityLabel(Text(label))
        .accessibilityValue(Text(prompt))
        .accessibilityHint(hint)
    }

    private var words: some View { Text(prompt).ily2aFont(14, weight: .bold).multilineTextAlignment(.center) }

    private var hint: Text {
        if let error { Text(verbatim: error) } else if let description { Text(description) } else { Text(verbatim: "") }
    }

    // MARK: Files

    private func add(_ urls: [URL]) {
        refused = []
        withAnimation(arriving) { for url in urls { take(url) } }
    }

    /// Your list changed: what's no longer in it goes, and what's new is taken as if it had been picked.
    private func sync(_ urls: [URL]) {
        guard bound != nil else { return }
        let gone = picks.filter { pick in pick.url.map { !urls.contains($0) } ?? false }
        let new = urls.filter { url in !picks.contains { $0.url == url } }
        withAnimation(new.isEmpty ? leaving : arriving) { for pick in gone { remove(pick.id) } }
        guard !new.isEmpty else { return }
        add(new)
        // One that was refused leaves your list too.
        let kept = picks.compactMap(\.url)
        if bound?.wrappedValue != kept { bound?.wrappedValue = kept }
    }

    /// Takes a file in, or says why not. A photo has its row already, and keeps it, so its ring goes on turning.
    private func take(_ url: URL, row: UUID? = nil) {
        guard !picks.contains(where: { $0.url == url }) else { return }
        let name = url.lastPathComponent, size = Self.size(of: url), kind = UTType(filenameExtension: url.pathExtension)
        if let kind, !accept.contains(where: { kind.conforms(to: $0) }) { return refuse(name, .wrongKind, row: row) }
        if let maxSize, let size, size > maxSize { return refuse(name, .tooBig, row: row) }
        if maxFiles == 1 {
            for pick in picks where pick.id != row { remove(pick.id) }
        } else if row == nil, let maxFiles, picks.count >= maxFiles {
            return refuse(name, .tooMany)
        }
        guard let row else {
            let pick = Pick(name: name, url: url, size: size)
            picks.append(pick)
            return send(pick.id)
        }
        change(row) { pick in
            pick.name = name
            pick.url = url
            pick.size = size
            pick.state = .waiting
        }
        send(row)
    }

    private func refuse(_ name: String, _ why: Rejection, row: UUID? = nil) {
        if let row { remove(row) }
        let message = rejectMessage(name, why)
        if !refused.contains(message) { refused.append(message) }
        AccessibilityNotification.Announcement(message).post()
    }

    /// A photo can be in iCloud still: it has its row while it comes.
    private func fetch(_ photo: PhotosPickerItem) {
        let name = String(localized: "Photo")
        if let maxFiles, maxFiles > 1, picks.count >= maxFiles { return refuse(name, .tooMany) }
        let row = Pick(name: name, state: .sending(nil))
        withAnimation(arriving) {
            // With room for one, the last one picked wins, even while the one before is on its way.
            if maxFiles == 1 { for pick in picks where pick.url == nil { remove(pick.id) } }
            picks.append(row)
        }
        running[row.id] = Task {
            let picked = try? await photo.loadTransferable(type: PickedMedia.self)
            guard !Task.isCancelled else { return }
            // The one it takes the place of leaves, or its own row if it's refused.
            withAnimation(leaving) {
                if let picked { take(picked.url, row: row.id) } else { refuse(name, .unreadable, row: row.id) }
            }
        }
    }

    private func send(_ id: UUID) {
        guard let onUpload, let pick = picks.first(where: { $0.id == id }), let url = pick.url else { return }
        running[id]?.cancel()
        // A photo's ring has been turning since it left the library.
        let since = pick.state == .failed ? ContinuousClock.now : pick.since
        change(id) { $0.state = .sending(nil) }
        running[id] = Task {
            let open = url.startAccessingSecurityScopedResource()
            defer { if open { url.stopAccessingSecurityScopedResource() } }
            var sent = true
            do {
                try await onUpload(url) { part in
                    change(id) { pick in
                        if case .sending = pick.state { pick.state = .sending(min(1, max(0, part))) }
                    }
                }
            } catch {
                sent = false
            }
            // Once the ring has shown, the tick or the retry waits until it has been seen.
            if since.duration(to: .now) > .milliseconds(300) { try? await Task.sleep(until: since + .milliseconds(800)) }
            guard !Task.isCancelled else { return }
            change(id) { $0.state = sent ? .sent : .failed }
            AccessibilityNotification.Announcement(sent ? String(localized: "\(pick.name) uploaded") : String(localized: "\(pick.name) didn't upload")).post()
        }
    }

    private func change(_ id: UUID, _ change: (inout Pick) -> Void) {
        // It can be gone by now.
        if let index = picks.firstIndex(where: { $0.id == id }) { change(&picks[index]) }
    }

    private func remove(_ id: UUID) {
        running.removeValue(forKey: id)?.cancel()
        picks.removeAll { $0.id == id }
    }

    private static func size(of file: URL) -> Int? {
        let open = file.startAccessingSecurityScopedResource()
        defer { if open { file.stopAccessingSecurityScopedResource() } }
        return try? file.resourceValues(forKeys: [.fileSizeKey]).fileSize
    }
}

private nonisolated struct Pick: Identifiable {
    enum State: Equatable {
        /// In the field, for you to send.
        case waiting
        /// From 0 to 1 the ring fills, and nil spins it.
        case sending(Double?)
        case sent, failed
    }

    let id = UUID()
    var name: String
    /// Nil while a photo is on its way from the library.
    var url: URL?
    var size: Int?
    var state = State.waiting
    let since = ContinuousClock.now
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

/// A dashed box with the arrow over its words. Pressed, the arrow lifts and the edge closes.
private struct PlaceStyle: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let invalid: Bool

    func makeBody(configuration: Configuration) -> some View {
        let pressed = configuration.isPressed
        let shape = RoundedRectangle(cornerRadius: theme.radius)
        return VStack(spacing: 8) {
            ZStack {
                Self.tray.icon(24)
                Self.arrow.icon(24).offset(y: pressed && !reduceMotion ? -3 : 0)
            }
            .foregroundStyle(theme.primary)
            configuration.label.foregroundStyle(theme.foreground)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 28)
        .frame(maxWidth: .infinity)
        .background(theme.field, in: shape)
        .overlay {
            shape.strokeBorder(invalid ? theme.destructive : pressed ? theme.primary : theme.fieldBorder, style: StrokeStyle(lineWidth: 1, dash: pressed ? [] : [4, 4]))
        }
        .contentShape(shape)
        .animation(Ily2aMotion.ease, value: pressed)
    }

    // Hugeicons' upload-04, in two parts.
    private static var arrow: Glyph { Glyph("M16.5 7.49996C16.5 7.49996 13.1858 3.00001 12 3C10.8141 2.99999 7.5 7.5 7.5 7.5M12 4V15") }
    private static var tray: Glyph {
        Glyph("M5.25 21H18.75C18.9822 21 19.0983 21 19.196 20.9904C20.1456 20.8968 20.8968 20.1456 20.9904 19.196C21 19.0983 21 18.9822 21 18.75C21 18.5178 21 18.4017 20.9904 18.304C20.8968 17.3544 20.1456 16.6032 19.196 16.5096C19.0983 16.5 18.9822 16.5 18.75 16.5H17.0607C16.8324 16.5 16.7182 16.5 16.6087 16.5121C16.2317 16.5538 15.8742 16.7018 15.5781 16.939C15.4921 17.0079 15.4114 17.0886 15.25 17.25C15.0886 17.4114 15.0079 17.4921 14.9219 17.561C14.6258 17.7982 14.2683 17.9462 13.8913 17.9879C13.7818 18 13.6676 18 13.4393 18H10.5607C10.3324 18 10.2182 18 10.1087 17.9879C9.73165 17.9462 9.37423 17.7982 9.07814 17.561C8.99213 17.4921 8.91142 17.4114 8.75 17.25C8.58858 17.0886 8.50787 17.0079 8.42186 16.939C8.12577 16.7018 7.76835 16.5538 7.3913 16.5121C7.28177 16.5 7.16763 16.5 6.93934 16.5H5.25C5.01783 16.5 4.90175 16.5 4.80397 16.5096C3.85441 16.6032 3.10315 17.3544 3.00963 18.304C3 18.4017 3 18.5178 3 18.75C3 18.9822 3 19.0983 3.00963 19.196C3.10315 20.1456 3.85441 20.8968 4.80397 20.9904C4.90175 21 5.01783 21 5.25 21Z")
    }
}

private struct UploadRow: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.dynamicTypeSize) private var textSize
    /// The ring shows once sending has taken a moment.
    @State private var spinning = false

    let pick: Pick
    let onRetry: () -> Void
    let onRemove: () -> Void

    private var isSending: Bool { if case .sending = pick.state { true } else { false } }
    private var part: Double? { if case .sending(let part) = pick.state { part } else { nil } }

    var body: some View {
        // With very large text, the button goes under the name.
        let large = textSize.isAccessibilitySize
        HStack(spacing: 12) {
            mark
            VStack(alignment: .leading, spacing: 0) {
                VStack(alignment: .leading, spacing: 0) {
                    HStack(spacing: 12) {
                        Text(verbatim: pick.name)
                            .ily2aFont(14)
                            .foregroundStyle(theme.foreground)
                            .lineLimit(1)
                            .truncationMode(.middle)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        if !large { size }
                    }
                    if large { size }
                }
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(verbatim: pick.name))
                .accessibilityValue(value)
                if pick.state == .failed, large { retry }
            }
            // Its 44 points reach past the words, without making the row taller.
            if pick.state == .failed, !large { retry.padding(.vertical, -13) }
            Button(action: onRemove) {
                Glyph.close.icon(18).foregroundStyle(theme.mutedForeground).frame(width: 44, height: 44).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .padding(-13)
            .accessibilityLabel(Text("Remove \(pick.name)"))
        }
        .padding(EdgeInsets(top: 10, leading: 14, bottom: 10, trailing: 12))
        .frame(minHeight: 44)
        .background(theme.field, in: RoundedRectangle(cornerRadius: theme.radius))
        .showsSpinner(while: isSending, $spinning)
    }

    @ViewBuilder private var size: some View {
        if pick.state != .failed, let words {
            Text(verbatim: words).ily2aFont(12).monospacedDigit().foregroundStyle(theme.mutedForeground)
        }
    }

    private var words: String? {
        part.map { $0.formatted(.percent.precision(.fractionLength(0))) } ?? pick.size.map { Int64($0).formatted(.byteCount(style: .file)) }
    }

    private var value: Text {
        switch pick.state {
        case .waiting: Text(verbatim: words ?? "")
        case .sending: pick.url == nil ? Text("Loading") : part == nil ? Text("Uploading") : Text(verbatim: words ?? "")
        case .sent: Text("Uploaded")
        case .failed: Text("Didn't upload")
        }
    }

    private var retry: some View {
        Button(action: onRetry) {
            Text("Try again").ily2aFont(12, weight: .bold).foregroundStyle(theme.destructive).fixedSize().frame(minHeight: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(Text("Try again: \(pick.name)"))
    }

    private var mark: some View {
        let sent = pick.state == .sent
        let ring = pick.state != .failed && (spinning || sent)
        return ZStack {
            if !ring { Self.file.icon(20).foregroundStyle(pick.state == .failed ? theme.destructive : theme.mutedForeground) }
            // Always there while it's sent, unseen at first, so it closes into the tick instead of arriving with it.
            if isSending || ring { Spinner(size: 20, progress: part, done: sent).foregroundStyle(theme.primary).opacity(ring ? 1 : 0) }
        }
        .frame(width: 20, height: 20)
        .accessibilityHidden(true)
    }

    /// Hugeicons' file-01.
    private static var file: Glyph {
        Glyph(
            "M8 7L16 7M8 11L12 11",
            "M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z"
        )
    }
}
