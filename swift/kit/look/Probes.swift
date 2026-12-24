import SwiftUI

// Temporary: a file picked in Files (`-clip files`), a panel closed again at once (`-clip blink`), and panels in a sheet (`-clip sheet`).

struct ThreeClipStage: View {
    @Environment(\.ily2aTheme) private var theme
    let clip: String

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            switch clip {
            case "files": FilesProbe()
            case "blink": BlinkProbe()
            default: SheetProbe()
            }
            Spacer()
        }
        .padding(20)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(theme.background)
        .foregroundStyle(theme.foreground)
    }
}

private struct FilesProbe: View {
    @State private var read = "Nothing read"
    @State private var saving = false
    @State private var saved = "Nothing saved"

    private var paper: URL { URL.documentsDirectory.appending(path: "Contract.pdf") }

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            FileUpload("One file") { file, report in
                // What an app does with it: reading works only while it's allowed to.
                let size = try Data(contentsOf: file).count
                for part in 1...4 {
                    try await Task.sleep(for: .milliseconds(200))
                    report(Double(part) / 4)
                }
                read = "Read \(size) bytes"
            }
            Text(verbatim: read).ily2aFont(16)
            // Apple's own window for saving one, for when there's none to pick yet.
            Button("Save one") { saving = true }
                .buttonStyle(.ily2a(.surface, size: .sm))
                .fileMover(isPresented: $saving, file: paper) { result in saved = "Saved \(result)" }
            Text(verbatim: saved).ily2aFont(14)
        }
        .task { try? Data(count: 5_000).write(to: paper) }
    }
}

/// Your code opens a panel and closes it again a moment later. It says which ones stayed. `-way old`: the panel before the fix.
private struct BlinkProbe: View {
    @State private var open = false
    @State private var here = 0
    @State private var said = "Not yet"
    private let old = UserDefaults.standard.string(forKey: "way") == "old"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            if old {
                Color.red.frame(width: 44, height: 44).blinkPanel(isOpen: $open, width: 224) { inside }
            } else {
                Color.blue.frame(width: 44, height: 44).anchoredPanel(isOpen: $open, width: 224) { inside }
            }
            Text(verbatim: said).ily2aFont(14)
        }
        .task {
            var found: [String] = []
            for wait in [1, 4, 8, 16, 33, 60, 120, 250] {
                open = true
                try? await Task.sleep(for: .milliseconds(wait))
                open = false
                try? await Task.sleep(for: .milliseconds(1500))
                let stays = here > 0
                found.append("\(wait)ms \(stays ? "stays" : "leaves")")
                guard stays else { continue }
                // Opened and closed again slowly, it goes.
                open = true
                try? await Task.sleep(for: .seconds(1))
                open = false
                try? await Task.sleep(for: .seconds(1))
            }
            said = "Done: \(found.joined(separator: ", "))"
        }
    }

    private var inside: some View {
        Text(verbatim: "Inside").frame(width: 224, height: 120).onAppear { here += 1 }.onDisappear { here -= 1 }
    }
}

/// Panels in a sheet. `-tall YES`: one as tall as the screen. `-open YES`: the tip is open as the sheet comes.
private struct SheetProbe: View {
    @State private var up = false
    @State private var open = UserDefaults.standard.bool(forKey: "open")
    @State private var day: Date?
    @State private var role: String?
    private let tall = UserDefaults.standard.bool(forKey: "tall")

    var body: some View {
        Button("Show the sheet") { up = true }
            .buttonStyle(.ily2a(.surface))
            .sheet(isPresented: $up) {
                VStack(alignment: .leading, spacing: 24) {
                    HStack {
                        Text(verbatim: "In a sheet").ily2aFont(16)
                        Spacer()
                        Popover("Tip", showsTitle: false, width: 224, isOpen: $open) {
                            Text(verbatim: "Its first line").ily2aFont(14)
                        } trigger: {
                            Text(verbatim: "Tip")
                        }
                        .buttonStyle(.ily2a(.glass))
                    }
                    DateField("Delivery day", selection: $day)
                    Select("Role", selection: $role, options: ["Designer", "Engineer"])
                    Spacer()
                }
                .padding(24)
                .presentationDetents([tall ? PresentationDetent.large : PresentationDetent.medium])
            }
    }
}
