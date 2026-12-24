import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A quiet line between messages, for a date or a short note."

export const metadata: Metadata = { title: "Marker for SwiftUI", description: DESCRIPTION }

export default function MarkerSwiftPage() {
  return (
    <SwiftPage
      item="swift-marker"
      web="/docs/components/marker"
      title="Marker"
      description={DESCRIPTION}
      clip={{ name: "marker", label: "Today, between two thin lines, over a question and its answer. Under them, a longer note about who joined.", width: 1206, height: 860, still: true }}
      clipCode={`ChatMarker("Today")
Message("Does it follow my theme?", from: .user)
Message("Yes. It reads your colours.", from: .assistant)
ChatMarker("Ada joined, and can read everything that was said before this")`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        ChatMarker("Today")
    }
}`}
      props={[
        { name: "text", type: "LocalizedStringKey", default: "–", description: "The date or the note. It comes first, without a name." },
      ]}
      differences={
        <>
          <li>It&apos;s called ChatMarker: a type named Marker would hide MapKit&apos;s in your app.</li>
          <li>It has one look: the words between two lines.</li>
        </>
      }
      a11y={
        <>
          <li>The words are read where they stand, between the messages. The lines are skipped.</li>
          <li>A long note wraps, and keeps a bit of line on each side.</li>
        </>
      }
    />
  )
}
