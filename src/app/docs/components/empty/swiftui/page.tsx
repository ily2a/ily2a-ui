import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "What a list shows when there's nothing in it yet, and the way to start."

export const metadata: Metadata = { title: "Empty for SwiftUI", description: DESCRIPTION }

export default function EmptySwiftPage() {
  return (
    <SwiftPage
      item="swift-empty"
      web="/docs/components/empty"
      title="Empty"
      description={DESCRIPTION}
      clip={{ name: "empty", label: "An inbox icon over No messages yet, a line that says where they'll land, and a button to write one.", width: 1206, height: 800, still: true }}
      clipCode={`EmptyState("No messages yet", icon: .inbox) {
    Text("When someone writes to you, it lands here.")
} action: {
    Button("Write one") { }.buttonStyle(.ily2a)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        EmptyState("No messages yet", icon: .inbox) {
            Text("When someone writes to you, it lands here.")
        }
    }
}`}
      props={[
        { name: "title", type: "LocalizedStringKey", default: "–", description: "What's missing, in a few words. It comes first, without a name." },
        { name: "icon", type: "Glyph?", default: "nil", description: "A mark above the title. Glyph.inbox comes with it." },
        { name: "content", type: "() -> some View", default: "–", description: "A line or two under the title." },
        { name: "action", type: "() -> some View", default: "–", description: "A button: the way to start." },
      ]}
      differences={
        <>
          <li>It&apos;s called EmptyState.</li>
          <li>The parts are written in one call, not one inside the other.</li>
          <li>The icon is a <Code>Glyph</Code>, not any view.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the title and the line in one go, then the button.</li>
          <li>The icon is skipped.</li>
          <li>The words wrap and stay centred as the text grows.</li>
        </>
      }
    />
  )
}
