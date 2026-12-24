import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Where you write to the assistant. It grows, takes files and photos, and its arrow turns into a stop."

export const metadata: Metadata = { title: "Prompt input for SwiftUI", description: DESCRIPTION }

export default function PromptInputSwiftPage() {
  return (
    <SwiftPage
      item="swift-prompt-input"
      web="/docs/components/prompt-input"
      title="Prompt input"
      description={DESCRIPTION}
      clip={{ name: "prompt-input", label: "A question is typed and sent. The arrow erases itself and a stop draws in its place, then it's stopped.", width: 1206, height: 354 }}
      clipCode={`@State private var busy = false

PromptInput("Ask about your project", busy: busy, accept: [.image], onStop: { busy = false }) { text, files in
    busy = true
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        PromptInput { text, files in
            print(text, files)
        }
    }
}`}
      examples={[
        {
          title: "Sending files first",
          lead: "Give it onUpload and each file goes up as it's added. Send waits for them. If it throws, the file offers another try.",
          file: "Uploads.swift",
          code: `PromptInput(accept: [.image, .pdf], maxFiles: 4, maxSize: 5_000_000, onUpload: { file, progress in
    try await send(file, progress)
}) { text, files in
    print(text, files)
}`,
        },
      ]}
      propsLead="To name the kinds of files it accepts, add import UniformTypeIdentifiers to your file. The files it gives you can be outside your app: read each one between startAccessingSecurityScopedResource() and stopAccessingSecurityScopedResource(). In onUpload, that's done."
      props={[
        { name: "prompt", type: "LocalizedStringKey", default: "\"Ask anything\"", description: "What it says while it's empty. It comes first, without a name." },
        { name: "text", type: "Binding<String>?", default: "nil", description: "What's typed, if you want to hold it or fill it in." },
        { name: "busy", type: "Bool", default: "false", description: "An answer is on its way: Send turns into Stop." },
        { name: "accept", type: "[UTType]", default: "[]", description: "The kinds of files it takes, like .image or .pdf. Without any, there's no attach button." },
        { name: "maxFiles", type: "Int?", default: "nil", description: "The most files it takes." },
        { name: "maxSize", type: "Int?", default: "nil", description: "The most one file can weigh, in bytes." },
        { name: "failedMessage", type: "String", default: "\"Didn't upload.\"", description: "What a file says when onUpload throws." },
        { name: "rejectMessage", type: "(String, PromptRejection) -> String", default: "in English", description: "Says why a file was left out, from its name and .tooBig, .tooMany, .wrongKind, or .unreadable." },
        { name: "onStop", type: "(() -> Void)?", default: "nil", description: "Runs on Stop. Without it, the button waits." },
        { name: "onUpload", type: "PromptUpload?", default: "nil", description: "Sends each file as it's added. Call the second value with how far it is, from 0 to 1. Without it, the files come with the message." },
        { name: "tools", type: "() -> some View", default: "–", description: "Your own buttons, beside the attach button. It can be left out." },
        { name: "onSend", type: "(String, [URL]) -> Void", default: "–", description: "Runs on Send, with what was typed and the files." },
      ]}
      differences={
        <>
          <li>Return starts a new line, as on any phone, and the button sends.</li>
          <li>Files come from the Files app, and pictures and videos from Photos too. There&apos;s no drop or paste.</li>
          <li>The box is empty by the time <Code>onSend</Code> runs. To refuse a message, put its text back.</li>
          <li><Code>accept</Code> alone shows the attach button, in place of <Code>attach</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>Send and Stop are one button, and its name changes with it.</li>
          <li>You can keep typing while an answer comes. It sends once the answer has ended.</li>
          <li>The files are a group named Attached files, and each has a button that takes it away.</li>
          <li>Why a file was left out, or that it didn&apos;t upload, is read out.</li>
          <li>With Reduce Motion on, the arrow and the stop fade instead of drawing.</li>
        </>
      }
    />
  )
}
