import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A file in a chat: its picture or a glyph, its name, and how far it has come."

export const metadata: Metadata = { title: "Attachment for SwiftUI", description: DESCRIPTION }

export default function AttachmentSwiftPage() {
  return (
    <SwiftPage
      item="swift-attachment"
      web="/docs/components/attachment"
      title="Attachment"
      description={DESCRIPTION}
      clip={{ name: "attachment", label: "Three files: a picture that's there, a recording whose ring fills and closes into a tick, and a backup that's too big, with Try again beside it.", width: 1206, height: 648 }}
      clipCode={`Attachment("Hills.png", size: 840_000, image: Image("Hills"))
Attachment("Recording.m4a", size: 12_000_000, progress: .sending(0.4))
Attachment("Backup.zip", progress: .failed("Too big."), onRetry: {
    print("Trying again")
})`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Attachment("Notes.pdf", size: 240_000)
    }
}`}
      examples={[
        {
          title: "In a message",
          lead: "Above the words, at the same end as the bubble.",
          file: "Sent.swift",
          code: `Message("What's in this picture?", from: .user) {
    Attachment("Hills.png", size: 840_000, image: Image("Hills"))
}`,
        },
        {
          title: "Take it away",
          file: "Remove.swift",
          code: `@State private var files = ["Notes.pdf", "Plan.key"]

ForEach(files, id: \\.self) { file in
    Attachment(file) { files.removeAll { $0 == file } }
}`,
        },
      ]}
      props={[
        { name: "name", type: "String", default: "–", description: "Its name. A long one is cut in the middle, so its extension stays. It comes first, without a name of its own." },
        { name: "size", type: "Int?", default: "nil", description: "In bytes." },
        { name: "description", type: "String?", default: "nil", description: "The line under the name, in place of the size." },
        { name: "image", type: "Image?", default: "nil", description: "A picture of it, in place of the glyph." },
        { name: "progress", type: ".sending(Double?) | .sent | .failed(String) | nil", default: "nil", description: "On its way, from 0 to 1, or nil when nobody knows. Then it has arrived, or it didn't, and why." },
        { name: "onRemove", type: "(() -> Void)?", default: "nil", description: "Shows a button that takes it away." },
        { name: "onRetry", type: "(() -> Void)?", default: "nil", description: "Shows a button beside the error that tries again." },
      ]}
      differences={
        <>
          <li><Code>progress</Code> holds it all: there&apos;s no <Code>done</Code> or <Code>error</Code> beside it.</li>
          <li>There&apos;s no AttachmentGroup. Stack them, or put them in a scroll view.</li>
          <li>You give it the name, the size, and the picture. It doesn&apos;t read a file.</li>
        </>
      }
      a11y={
        <>
          <li>The name and the state are read together, and the picture and the ring are hidden.</li>
          <li>A name that&apos;s cut is still read whole.</li>
          <li>Both buttons are named after the file, like Remove Notes.pdf, and take a 44-point tap.</li>
          <li>With very large text, it takes the whole width.</li>
          <li>Say what went wrong in the error: red alone isn&apos;t enough.</li>
        </>
      }
    />
  )
}
