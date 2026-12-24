import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION = "A place to pick files or photos. Each one's ring fills as it goes up, then closes into a tick."

export const metadata: Metadata = { title: "File upload for SwiftUI", description: DESCRIPTION }

export default function FileUploadSwiftPage() {
  return (
    <SwiftPage
      item="swift-file-upload"
      web="/docs/components/file-upload"
      title="File upload"
      description={DESCRIPTION}
      clip={{ name: "file-upload", label: "Two files are in, and their rings fill. One closes into a tick. The other stops halfway: Try again sends it once more, and it closes into a tick too. Then both are taken away.", width: 1206, height: 892 }}
      clipCode={`FileUpload(
    "Attachments",
    accept: [.image, .pdf],
    description: "PDF or a picture, up to 5 MB.",
    maxFiles: 4,
    maxSize: 5_000_000
) { file, report in
    try await send(file, report)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        FileUpload("Attachments", maxFiles: 4) { file, _ in
            var request = URLRequest(url: URL(string: "https://example.com/files")!)
            request.httpMethod = "POST"
            let (_, response) = try await URLSession.shared.upload(for: request, fromFile: file)
            guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
        }
    }
}`}
      examples={[
        {
          title: "Real progress",
          lead: "Call the second value with 0 to 1 and the ring fills. Without it, the ring spins. URLSession says how much it has sent to a delegate.",
          file: "Send.swift",
          code: `import SwiftUI

nonisolated final class UploadProgress: NSObject, URLSessionTaskDelegate {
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

func send(_ file: URL, _ report: @escaping @MainActor @Sendable (Double) -> Void) async throws {
    var request = URLRequest(url: URL(string: "https://example.com/files")!)
    request.httpMethod = "POST"
    let (_, response) = try await URLSession.shared.upload(for: request, fromFile: file, delegate: UploadProgress(report))
    guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
}`,
        },
        {
          title: "In a form",
          lead: "Leave onUpload out, and the files wait in your list until you send them. Empty the list and the rows go.",
          file: "Application.swift",
          code: `@State private var files: [URL] = []

VStack(alignment: .leading, spacing: 24) {
    FileUpload("Your CV", accept: [.pdf], prompt: "Pick a PDF", files: $files)
    Button("Send") { files = [] }
        .buttonStyle(.ily2a)
        .disabled(files.isEmpty)
}`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Over the place to press. It names it for VoiceOver, and comes first, without a name." },
        { name: "accept", type: "[UTType]", default: "[.item]", description: "The kinds of files it takes, like [.image, .pdf]. If it takes pictures or videos, they can come from Photos too." },
        { name: "prompt", type: "LocalizedStringKey", default: '"Pick a file"', description: "What the place to press says." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under it, like what you take." },
        { name: "error", type: "String?", default: "nil", description: "Your own error, like the server's. It shows as invalid while it's set." },
        { name: "maxFiles", type: "Int?", default: "1", description: "How many it holds. With one, the next file takes its place. With nil, any number." },
        { name: "maxSize", type: "Int?", default: "nil", description: "The biggest file it takes, in bytes." },
        { name: "files", type: "Binding<[URL]>?", default: "nil", description: "The files in it, in order. Read one from outside your app between startAccessingSecurityScopedResource() and stopAccessingSecurityScopedResource(). In onUpload, that's done for you." },
        { name: "onUpload", type: "(URL, (Double) -> Void) async throws -> Void", default: "nil", description: "Sends one file as soon as it's picked. If it throws, the row offers another try. It's cancelled when the file is taken away." },
        { name: "rejectMessage", type: "(String, Rejection) -> String", default: "–", description: "Says why a file was left out, in your words, from its name and the reason: .tooBig, .tooMany, .wrongKind, or .unreadable." },
      ]}
      differences={
        <>
          <li>Files are picked, not dropped or pasted. Where it takes pictures or videos, a press asks: Photos or Files.</li>
          <li>It takes one file until you raise <Code>maxFiles</Code>, where the web&apos;s has <Code>multiple</Code>.</li>
          <li>There&apos;s no smallest size. For your own check, set <Code>error</Code>.</li>
          <li>Leaving the page doesn&apos;t stop an upload, where the web&apos;s stops. Taking the file out does.</li>
        </>
      }
      a11y={
        <>
          <li>The place to press is one button, read with its label, its words, and the line under it.</li>
          <li>VoiceOver hears what was left out and why, what has uploaded, and what didn&apos;t.</li>
          <li>A file is read with how far it is, like 60%, then as uploaded. Remove and Try again say which file they&apos;re for.</li>
          <li>A long name is cut in the middle so its extension stays, and it&apos;s still read whole.</li>
          <li>A failed file offers another try in words, not only in red.</li>
          <li>With very large text, the size and Try again go under the name.</li>
          <li>With Reduce Motion on, rows come and go at once, and the arrow stays still.</li>
        </>
      }
    />
  )
}
