import SwiftUI
import UniformTypeIdentifiers

// Popover, File upload, and Chart.

struct PopoverPage: View {
    @State private var email = ""
    @State private var last = "Nothing yet"
    @State private var replies = true
    @State private var releases = false
    /// `-open YES`: from the start.
    @State private var open = UserDefaults.standard.bool(forKey: "open")
    @State private var asking = false
    /// `-blink 1`: opened from code, and closed again a millisecond later.
    private let blink = UserDefaults.standard.integer(forKey: "blink")

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Text(verbatim: "Last: \(last)").ily2aFont(16)
            HStack {
                Popover("Invite somebody", description: "They get a link by email.") {
                    Input("Email", text: $email)
                    PopoverClose("Send it") { last = "Sent to \(email)" }.buttonStyle(.ily2a)
                } trigger: {
                    Text("Invite")
                }
                .buttonStyle(.ily2a(.glass))
                Spacer()
                // On the other side, with no title to see, and your own button.
                Popover("Notify me about", showsTitle: false, width: 224, isOpen: $open) {
                    Toggle("Replies", isOn: $replies).toggleStyle(.ily2aSwitch)
                    Toggle("Releases", isOn: $releases).toggleStyle(.ily2aSwitch)
                    Button("Reset") { (replies, releases) = (true, false) }
                    PopoverClose("Delete them all") { asking = true }.buttonStyle(.ily2a(.destructive))
                } trigger: {
                    Glyph.info.icon(20)
                }
                .buttonStyle(.ily2a(.glass, size: .icon))
                .accessibilityLabel("Settings")
            }
        }
        .alertDialog("Delete them all?", isPresented: $asking, confirm: "Delete") { last = "Deleted" }
        .task {
            guard blink > 0 else { return }
            try? await Task.sleep(for: .seconds(1))
            open = true
            try? await Task.sleep(for: .milliseconds(blink))
            open = false
            try? await Task.sleep(for: .seconds(1))
            last = "Closed at once"
        }
    }
}

/// Two small files to pick, as Apple's own picker is another app's window.
@MainActor enum Papers {
    static let contract = write("Contract with a very long name for one row.pdf", 240_000)
    static let photo = write("Hills.png", 84_000)
    static let huge = write("Backup.pdf", 3_000_000)
    static let song = write("Song.mp3", 1_000)

    private static func write(_ name: String, _ size: Int) -> URL {
        let file = FileManager.default.temporaryDirectory.appending(path: name)
        try? Data(count: size).write(to: file)
        return file
    }
}

struct UploadPage: View {
    private struct Lost: Error {}

    @State private var files: [URL] = []
    @State private var waiting: [URL] = []
    @State private var tries = 0

    var body: some View {
        // `-cover YES`: with a page to go to, which covers this one.
        if UserDefaults.standard.bool(forKey: "cover") {
            NavigationStack {
                VStack(alignment: .leading, spacing: 24) {
                    contract
                    NavigationLink("Next page") { Text(verbatim: "Another page") }
                }
            }
            .frame(height: 640)
        } else {
            VStack(alignment: .leading, spacing: 24) {
                contract
                Text(verbatim: "In it: \(files.count)").ily2aFont(14)
                // One at a time, which waits for the form.
                FileUpload("Your picture", accept: [.pdf], prompt: "Pick a PDF", error: waiting.isEmpty ? "Add one first." : nil, files: $waiting)
                Button("Add the PDF") { waiting = [Papers.contract] }.buttonStyle(.ily2a(.surface, size: .sm))
            }
        }
    }

    @ViewBuilder private var contract: some View {
        FileUpload("Contract", accept: [.image, .pdf], description: "PDF or a picture, up to 2 MB. Three at most.", maxFiles: 3, maxSize: 2_000_000, files: $files, onUpload: upload)
        Flow {
            Button("Add a contract") { files.append(Papers.contract) }
            Button("Add a picture") { files.append(Papers.photo) }
            Button("Add a big one") { files.append(Papers.huge) }
            Button("Add a song") { files.append(Papers.song) }
        }
        .buttonStyle(.ily2a(.surface, size: .sm))
    }

    /// `-fail YES`: the first try doesn't make it.
    private func upload(_ file: URL, _ report: @escaping @MainActor @Sendable (Double) -> Void) async throws {
        tries += 1
        let fails = UserDefaults.standard.bool(forKey: "fail") && tries == 1
        for part in 1...10 {
            try await Task.sleep(for: .milliseconds(150 * pace))
            report(Double(part) / 10)
            if fails, part == 5 { throw Lost() }
        }
    }
}

struct ChartPage: View {
    private let months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    private let visits = [
        ChartSeries("Desktop", values: [1240, 1580, 1420, 1910, 2230, 2050]),
        ChartSeries("Mobile", values: [860, 1120, 1390, 1310, 1720, 2160]),
    ]
    private let sources = ["Search", "Direct", "Social", "Email", "Referral"]

    private var kind: Ily2aChart.Kind {
        switch UserDefaults.standard.string(forKey: "kind") ?? "" {
        case "area": .area
        case "bar": .bar
        case "pie": .pie
        case "donut": .donut
        default: .line
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            // `-below YES`: further down the page, so it draws itself in.
            if UserDefaults.standard.bool(forKey: "below") { Text("Scroll down").ily2aFont(16).frame(height: 900, alignment: .top) }
            if kind == .pie || kind == .donut {
                Ily2aChart("Visits by source", kind, labels: sources, series: [ChartSeries("Visits", values: [4820, 2960, 1740, 1080, 640])])
            } else {
                Ily2aChart("Visits by month", kind, labels: months, series: visits)
                // Under zero, and two with the same name.
                Ily2aChart("Balance", .bar, labels: ["Mon", "Tue", "Mon"], series: [ChartSeries("Balance", values: [12, -8, 5])], height: 200)
            }
            Ily2aChart("Nothing", labels: [], series: [], height: 80)
        }
    }
}
