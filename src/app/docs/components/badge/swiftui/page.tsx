import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A status, a tag, or a count, with a dot that can send out a ring while something is live."

export const metadata: Metadata = { title: "Badge for SwiftUI", description: DESCRIPTION }

export default function BadgeSwiftPage() {
  return (
    <SwiftPage
      item="swift-badge"
      web="/docs/components/badge"
      title="Badge"
      description={DESCRIPTION}
      clip={{ name: "badge", label: "Six badges: Draft, New, Beta, Failed, Away, and Live. Live's dot sends out a ring.", width: 1206, height: 306 }}
      clipCode={`HStack {
    Badge("Draft")
    Badge("New", variant: .primary)
    Badge("Beta", variant: .glass)
    Badge("Failed", variant: .destructive)
}
HStack {
    Badge("Away", dot: .still)
    Badge("Live", dot: .live)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Badge("New", variant: .primary)
    }
}`}
      examples={[
        {
          title: "With a dot",
          lead: "Keep the ring for things that are happening right now. Ten of them at once say nothing.",
          file: "Status.swift",
          code: `Badge("On air", variant: .glass, dot: .live)`,
        },
      ]}
      props={[
        { name: "text", type: "LocalizedStringKey", default: "–", description: "A word or two. It comes first, without a name." },
        { name: "variant", type: ".outline | .primary | .glass | .destructive", default: ".outline", description: "Its look." },
        { name: "dot", type: ".still | .live | nil", default: "nil", description: "A dot before the text. .live keeps sending a ring out of it." },
      ]}
      differences={
        <>
          <li>It takes text only, not other views.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the text. Say the status in words: the dot is hidden, and colour alone isn&apos;t enough.</li>
          <li>The text grows with the reader&apos;s text size.</li>
          <li>With Increase Contrast on, the outline gets stronger.</li>
          <li>With Reduce Motion on, the dot stays and the ring doesn&apos;t show.</li>
        </>
      }
    />
  )
}
