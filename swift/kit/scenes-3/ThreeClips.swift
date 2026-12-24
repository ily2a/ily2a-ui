import SwiftUI

// Temporary: what the docs videos record. `-clip popover` shows one on its own, after a magenta screen that marks its start.

struct ThreeClipStage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var started = false
    @State private var round = 0
    let clip: String

    var body: some View {
        ZStack(alignment: .top) {
            // A tap on nothing puts the files in.
            theme.background.ignoresSafeArea().onTapGesture { round += 1 }
            Group {
                switch clip {
                case "quick": QuickScene(round: round)
                default: UploadScene(round: round)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(20)
            heartbeat
            if !started { Color(red: 1, green: 0, blue: 1).ignoresSafeArea() }
        }
        .foregroundStyle(theme.foreground)
        .ignoresSafeArea(.keyboard)
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
        .task {
            try? await Task.sleep(for: .seconds(1.5))
            started = true
        }
    }

    /// The simulator only writes a frame down when something changes. A dot that never rests, above what the videos show, keeps it writing.
    private var heartbeat: some View {
        TimelineView(.animation) { context in
            Rectangle()
                .fill(Int(context.date.timeIntervalSinceReferenceDate * 30) % 2 == 0 ? Color.black : Color.white)
                .frame(width: 3, height: 3)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(.leading, 60)
        .padding(.top, 20)
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

private struct UploadScene: View {
    private struct Lost: Error {}

    @State private var files: [URL] = []
    @State private var tries = 0
    let round: Int

    var body: some View {
        FileUpload("Attachments", accept: [.image, .pdf], description: "PDF or a picture, up to 5 MB.", maxFiles: 4, maxSize: 5_000_000, files: $files) { file, report in
            let picture = file.pathExtension == "png"
            if picture { tries += 1 }
            let fails = picture && tries == 1
            for part in 1...20 {
                try await Task.sleep(for: .milliseconds(picture ? 130 : 90))
                report(Double(part) / 20)
                if fails, part == 11 { throw Lost() }
            }
        }
        .onChange(of: round) { files = [Self.write("Kiss Land.pdf", 2_400_000), Self.write("Hills.png", 840_000)] }
    }

    fileprivate static func write(_ name: String, _ size: Int) -> URL {
        let file = FileManager.default.temporaryDirectory.appending(path: name)
        try? Data(count: size).write(to: file)
        return file
    }
}

/// Not for the docs. The first ends before its ring would show, the other two just after.
private struct QuickScene: View {
    private struct Lost: Error {}

    @State private var files: [URL] = []
    let round: Int

    var body: some View {
        FileUpload("Quick", maxFiles: 4, files: $files) { file, _ in
            let name = file.lastPathComponent
            try await Task.sleep(for: .milliseconds(name.hasPrefix("A") ? 100 : 350))
            if !name.hasPrefix("C") { throw Lost() }
        }
        .onChange(of: round) { files = ["A fails at 100.pdf", "B fails at 350.pdf", "C is in at 350.pdf"].map { UploadScene.write($0, 1000) } }
    }
}
