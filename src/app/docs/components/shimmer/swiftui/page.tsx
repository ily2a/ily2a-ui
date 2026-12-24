import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A line that says what's being worked on, like Drafting a reply…, with a light sweeping across it."

export const metadata: Metadata = { title: "Shimmer for SwiftUI", description: DESCRIPTION }

export default function ShimmerSwiftPage() {
  return (
    <SwiftPage
      item="swift-shimmer"
      web="/docs/components/shimmer"
      title="Shimmer"
      description={DESCRIPTION}
      clip={{ name: "shimmer", label: "A light sweeps over two lines: Drafting a reply…, and Reading 12 files.", width: 1206, height: 288 }}
      clipCode={`Text("Drafting a reply…")
    .font(.title3.weight(.medium))
    .shimmer()
Text("Reading 12 files")
    .font(.footnote)
    .shimmer()`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("Drafting a reply…")
            .shimmer()
    }
}`}
      propsLead="It's a modifier, for a Text. The size and the weight are the text's own."
      props={[
        { name: "duration", type: "Double", default: "2", description: "Seconds for one sweep." },
      ]}
      differences={
        <>
          <li>It&apos;s a modifier, not a component: <Code>Text(&quot;Reading&quot;).shimmer()</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the words once. The light over them is hidden.</li>
          <li>The resting colour is your mutedForeground, which already reads against your background. The light only brightens it.</li>
          <li>With Reduce Motion on, the light doesn&apos;t show.</li>
        </>
      }
    />
  )
}
