import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Short messages that stack, open up at a tap, and swipe away. Call one from anywhere."

export const metadata: Metadata = { title: "Toast for SwiftUI", description: DESCRIPTION }

export default function ToastSwiftPage() {
  return (
    <SwiftPage
      item="swift-toast"
      web="/docs/components/toast"
      title="Toast"
      description={DESCRIPTION}
      clip={{ name: "toast", label: "Save, Archive, and Send each show a toast. They stack at the bottom of the screen, and leave one by one.", width: 1206, height: 848 }}
      clipCode={`Button("Save") { toast("Changes saved", type: .success) }
Button("Archive") {
    toast("Message archived", action: ToastAction("Undo") { print("Back") })
}
Button("Send") {
    toast("Couldn't send", description: "Check your connection, then try again.", type: .error)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Button("Save") { toast("Changes saved", type: .success) }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            // Once, on your app's first view:
            .toaster()
    }
}`}
      examples={[
        {
          title: "Follow some work",
          lead: "A loading one stays until you change it. Give the next one the same id, and it changes in place.",
          file: "Upload.swift",
          code: `Button("Upload") {
    Task {
        let id = toast("Uploading", type: .loading)
        do {
            try await upload()
            toast("Uploaded", type: .success, id: id)
        } catch {
            toast("Couldn't upload", type: .error, id: id)
        }
    }
}`,
        },
        {
          title: "Until it's closed",
          lead: "With no duration, it waits. dismissToast closes one from code.",
          file: "Update.swift",
          code: `@State private var update: UUID?

Button("Check for updates") {
    update = toast("There's a new version", type: .info, duration: nil)
}
Button("Never mind") {
    if let update { dismissToast(update) }
}`,
        },
        {
          title: "From the top",
          file: "App.swift",
          code: `ContentPage()
    .toaster(side: .top)`,
        },
      ]}
      propsLead="toaster(side:) goes once on your app's first view, inside .ily2aTheme. The rest are toast's. A sheet or a dialog covers toasts, so close it before you show one."
      props={[
        { name: "side", type: ".top | .bottom", default: ".bottom", description: "toaster's: the edge they come from." },
        { name: "title", type: "String", default: "–", description: "The message. It comes first, without a name." },
        { name: "description", type: "String?", default: "nil", description: "A line under it." },
        { name: "type", type: ".default | .success | .error | .warning | .info | .loading", default: ".default", description: "Its icon and its edge. The plain one has no icon." },
        { name: "duration", type: "Duration?", default: ".seconds(5)", description: "How long it stays. With nil, until it's closed." },
        { name: "action", type: "ToastAction?", default: "nil", description: "ToastAction(_ label, perform:): one button, like Undo. Pressing it closes the toast." },
        { name: "id", type: "UUID", default: "a new one", description: "An earlier toast's, which toast returned, to change it in place." },
      ]}
      differences={
        <>
          <li>A tap opens the stack up, where the web&apos;s pointer does.</li>
          <li>There&apos;s nothing like <Code>toast.promise</Code>. Change a loading one yourself, with its id.</li>
          <li>Three show at once, across the width of the screen, so there&apos;s no <Code>align</Code> and no <Code>maxVisible</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>Each message is read out as it arrives.</li>
          <li>With VoiceOver on, one with a button waits until it&apos;s dealt with, however long that takes.</li>
          <li>While the stack is open, or a finger is on it, the timers stop.</li>
          <li>A swipe, the close button, or the two-finger scrub dismisses one. Never put the only way to do something in a toast.</li>
          <li>With Reduce Motion on, they fade, with no drawing and no ring.</li>
        </>
      }
    />
  )
}
