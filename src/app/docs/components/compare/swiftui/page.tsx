import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Two pictures of the same thing, and a line you drag between them."

export const metadata: Metadata = { title: "Compare for SwiftUI", description: DESCRIPTION }

export default function CompareSwiftPage() {
  return (
    <SwiftPage
      item="swift-compare"
      web="/docs/components/compare"
      title="Compare"
      description={DESCRIPTION}
      clip={{ name: "compare", label: "The line between a grey picture and the same one in colour is dragged left, then right, then back to the middle.", width: 1206, height: 846 }}
      clipCode={`Compare("The hills, in grey and in colour") {
    Photo().saturation(0)
} after: {
    Photo()
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Compare("The kitchen, before and after") {
            Image("before").resizable().scaledToFit()
        } after: {
            Image("after").resizable().scaledToFit()
        }
    }
}`}
      examples={[
        {
          title: "Your own names",
          lead: "And where the line starts, from 0 to 1.",
          file: "Drafts.swift",
          code: `Compare("Two drafts of the cover", start: 0.3, names: ("Draft", "Final")) {
    Image("draft").resizable().scaledToFit()
} after: {
    Image("final").resizable().scaledToFit()
}`,
        },
      ]}
      propsLead="Give it two pictures of the same shape. The second one sets the size."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Says what the two pictures show. It comes first, without a name." },
        { name: "start", type: "Double", default: "0.5", description: "Where the line starts, from 0 to 1." },
        { name: "names", type: "(LocalizedStringKey, LocalizedStringKey)", default: "(\"Before\", \"After\")", description: "Written in the corners. Each leaves when its picture is nearly covered." },
        { name: "before", type: "() -> some View", default: "–", description: "The picture on the left." },
        { name: "after", type: "() -> some View", default: "–", description: "The picture on the right." },
      ]}
      differences={
        <>
          <li><Code>start</Code> goes from 0 to 1, where the web&apos;s <Code>defaultValue</Code> is a percentage.</li>
          <li>The line is its own: there&apos;s no <Code>value</Code> to set or to follow.</li>
          <li>You feel a small tap when it reaches an edge.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the label and how much of the first picture shows. Swiping up or down moves the line a tenth at a time.</li>
          <li>A tap moves the line too, for who can&apos;t drag.</li>
          <li>A swipe that starts up or down scrolls the page.</li>
          <li>The first picture is on the left in every language.</li>
          <li>With Reduce Motion on, a tap moves the line at once.</li>
        </>
      }
    />
  )
}
