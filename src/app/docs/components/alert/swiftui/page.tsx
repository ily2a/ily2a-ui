import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A message that stays on the page, beside what it's about, with a glyph that draws itself on."

export const metadata: Metadata = { title: "Alert for SwiftUI", description: DESCRIPTION }

export default function AlertSwiftPage() {
  return (
    <SwiftPage
      item="swift-alert"
      web="/docs/components/alert"
      title="Alert"
      description={DESCRIPTION}
      clip={{ name: "alert", label: "A success, a warning, and an error. The error is closed, then comes back and draws its glyph again.", width: 1206, height: 756 }}
      clipCode={`@State private var failed = true

Ily2aAlert("Changes saved", kind: .success)
Ily2aAlert("Almost out of space", message: "2 GB left.", kind: .warning)
if failed {
    Ily2aAlert(
        "Couldn't save", message: "Check your connection, then try again.",
        kind: .error, onClose: { failed = false }
    )
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Ily2aAlert("Almost out of space", message: "2 GB left.", kind: .warning)
    }
}`}
      examples={[
        {
          title: "With an action",
          lead: "Give it one thing to do. Let people close it only if they can live without it.",
          file: "Sync.swift",
          code: `Ily2aAlert("Couldn't sync", message: "Your notes are safe on this phone.", kind: .error) {
    Button("Try again") { retry() }
}`,
        },
      ]}
      props={[
        { name: "title", type: "String", default: "–", description: "What happened, in a few words. It comes first, without a name." },
        { name: "message", type: "String?", default: "nil", description: "The rest of it, under the title." },
        { name: "kind", type: ".info | .success | .warning | .error", default: ".info", description: "Its glyph and its edge." },
        { name: "onClose", type: "(() -> Void)?", default: "nil", description: "Shows a close button. Take the alert off the page when it's called." },
        { name: "action", type: "() -> some View", default: "–", description: "A button: beside the text, or under it when there's no room. It can be left out." },
      ]}
      differences={
        <>
          <li>It&apos;s called Ily2aAlert: a type named Alert would replace Apple&apos;s in your app.</li>
          <li>The web&apos;s <Code>type</Code> is <Code>kind</Code> here.</li>
          <li>There&apos;s no <Code>role</Code>. An error says so as it appears, and the others wait to be read.</li>
        </>
      }
      a11y={
        <>
          <li>An error&apos;s title is read out as it appears. The others are read in their turn.</li>
          <li>The glyph is hidden, so say in the title what it is.</li>
          <li>The close button is named Close, and takes a 44-point tap.</li>
          <li>With Reduce Motion on, the glyph is just there.</li>
        </>
      }
    />
  )
}
