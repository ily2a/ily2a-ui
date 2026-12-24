import SwiftUI
import UniformTypeIdentifiers

// Temporary: every example on the three docs pages, to see that they build.

private struct PopoverDocsClip: View {
    @State private var email = ""
    @State private var replies = true
    @State private var releases = false

    var body: some View {
        VStack {
            HStack {
                Popover("Invite somebody", description: "They get a link by email.") {
                    Input("Email", text: $email)
                    PopoverClose("Send it") { email = "" }
                        .buttonStyle(.ily2a)
                } trigger: {
                    Text("Invite")
                }
                .buttonStyle(.ily2a(.glass))

                Spacer()

                Popover("Notify me about", showsTitle: false, width: 224) {
                    Toggle("Replies", isOn: $replies).toggleStyle(.ily2aSwitch)
                    Toggle("Releases", isOn: $releases).toggleStyle(.ily2aSwitch)
                } trigger: {
                    Glyph.more.icon(20)
                }
                .buttonStyle(.ily2a(.glass, size: .icon))
                .accessibilityLabel("Notify me about")
            }
        }
    }
}

private struct PopoverDocsUsage: View {
    var body: some View {
        Popover("Threads", description: "You can now answer a comment under the comment.") {
            PopoverClose("Got it")
                .buttonStyle(.ily2a)
        } trigger: {
            Text("What's new")
        }
        .buttonStyle(.ily2a(.glass))
    }
}

private struct PopoverDocsExample0: View {
    @State private var tip = false

    var body: some View {
        VStack {
            Popover("Drafts", description: "What you don't send stays here.", isOpen: $tip) {
                PopoverClose("Got it")
                    .buttonStyle(.ily2a)
            } trigger: {
                Text("Drafts")
            }
            .buttonStyle(.ily2a(.glass))
            .task {
                try? await Task.sleep(for: .seconds(1))
                tip = true
            }
        }
    }
}

/// What the page says of PopoverClose: any view in place of its title.
private struct PopoverDocsAnyView: View {
    var body: some View {
        Popover("Share") {
            PopoverClose { Glyph.close.icon(20) }.accessibilityLabel("Close")
            PopoverClose(action: {}) { Text("Done") }
        } trigger: {
            Text("Share")
        }
    }
}

private struct FileUploadDocsClip: View {
    var body: some View {
        VStack {
            FileUpload(
                "Attachments",
                accept: [.image, .pdf],
                description: "PDF or a picture, up to 5 MB.",
                maxFiles: 4,
                maxSize: 5_000_000
            ) { file, report in
                try await send(file, report)
            }
        }
    }
}

private struct FileUploadDocsUsage: View {
    var body: some View {
        FileUpload("Attachments", maxFiles: 4) { file, _ in
            var request = URLRequest(url: URL(string: "https://example.com/files")!)
            request.httpMethod = "POST"
            let (_, response) = try await URLSession.shared.upload(for: request, fromFile: file)
            guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
        }
    }
}

private nonisolated final class UploadProgress: NSObject, URLSessionTaskDelegate {
    let report: @MainActor @Sendable (Double) -> Void

    init(_ report: @escaping @MainActor @Sendable (Double) -> Void) { self.report = report }

    func urlSession(
        _ session: URLSession, task: URLSessionTask, didSendBodyData bytesSent: Int64,
        totalBytesSent: Int64, totalBytesExpectedToSend: Int64
    ) {
        let part = Double(totalBytesSent) / Double(max(1, totalBytesExpectedToSend))
        Task { @MainActor [report] in report(part) }
    }
}

private func send(_ file: URL, _ report: @escaping @MainActor @Sendable (Double) -> Void) async throws {
    var request = URLRequest(url: URL(string: "https://example.com/files")!)
    request.httpMethod = "POST"
    let (_, response) = try await URLSession.shared.upload(for: request, fromFile: file, delegate: UploadProgress(report))
    guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
}

private struct FileUploadDocsExample1: View {
    @State private var files: [URL] = []

    var body: some View {
        VStack {
            VStack(alignment: .leading, spacing: 24) {
                FileUpload("Your CV", accept: [.pdf], prompt: "Pick a PDF", files: $files)
                Button("Send") { files = [] }
                    .buttonStyle(.ily2a)
                    .disabled(files.isEmpty)
            }
        }
    }
}

private struct ChartDocsClip: View {
    var body: some View {
        VStack {
            Ily2aChart(
                "Visits by month",
                labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                series: [
                    ChartSeries("Desktop", values: [1240, 1580, 1420, 1910, 2230, 2050]),
                    ChartSeries("Mobile", values: [860, 1120, 1390, 1310, 1720, 2160]),
                ],
                height: 256
            )

            Ily2aChart(
                "Visits by source", .donut,
                labels: ["Search", "Direct", "Social", "Email", "Referral"],
                series: [ChartSeries("Visits", values: [4820, 2960, 1740, 1080, 640])],
                height: 256
            )
        }
    }
}

private struct ChartDocsUsage: View {
    var body: some View {
        Ily2aChart(
            "Revenue by month", .area,
            labels: ["Jan", "Feb", "Mar"],
            series: [ChartSeries("Revenue", values: [12_400, 15_800, 14_200])]
        ) { $0.formatted(.currency(code: "EUR").precision(.fractionLength(0))) }
    }
}

private struct ChartDocsExample0: View {
    var body: some View {
        VStack {
            Ily2aChart(
                "Sign-ups by week", .bar,
                labels: ["W1", "W2", "W3", "W4"],
                series: [ChartSeries("Sign-ups", values: [42, 58, 51, 67])],
                height: 224
            )
        }
    }
}

private struct ChartDocsExample1: View {
    var body: some View {
        VStack {
            VStack(spacing: 32) {
                Ily2aChart("Visits", labels: ["Jul", "Aug", "Sep"], series: [
                    ChartSeries("Desktop", values: [1240, 1580, 1420]),
                    ChartSeries("Mobile", values: [860, 1120, 1390]),
                ])
                Ily2aChart("Sales", .bar, labels: ["Jul", "Aug", "Sep"], series: [
                    ChartSeries("Sales", values: [12, 18, 15], color: .mint),
                ])
            }
            .ily2aTheme(Ily2aTheme(chartColors: [.orange, .teal, .indigo]))
        }
    }
}
