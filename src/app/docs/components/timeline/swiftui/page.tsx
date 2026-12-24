import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Events in order, on a line that fills behind what's done: a changelog, a CV, a project's milestones."

export const metadata: Metadata = { title: "Timeline for SwiftUI", description: DESCRIPTION }

export default function TimelineSwiftPage() {
  return (
    <SwiftPage
      item="swift-timeline"
      web="/docs/components/timeline"
      title="Timeline"
      description={DESCRIPTION}
      clip={{ name: "timeline", label: "Three milestones. The line fills to the next as each one is done, and a halo marks the current one.", width: 1206, height: 748 }}
      clipCode={`EventTimeline("Project") {
    TimelineEvent("Design approved", time: "June 2", status: .complete) {
        Text("With two small changes.")
    }
    TimelineEvent("Building", time: "Since June 9", status: .current)
    TimelineEvent("Launch", time: "June 30", status: .upcoming)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        EventTimeline("Activity") {
            TimelineEvent("Published", time: "Today")
            TimelineEvent("Draft saved", time: "Yesterday")
        }
    }
}`}
      examples={[
        {
          title: "Icons",
          lead: "Without a status, they're things that happened. A glyph takes the place of the dot: an SVG path on a 24-point grid.",
          file: "Changelog.swift",
          code: `EventTimeline("Changelog") {
    TimelineEvent("Dark icons", time: "June", glyph: Glyph("M12 4V20M20 12H4")) {
        Text("Pick one in Settings.")
    }
    TimelineEvent("A faster search", time: "May", glyph: .tick)
}`,
        },
      ]}
      propsLead="EventTimeline takes a label, which names the list for VoiceOver. These are a TimelineEvent's."
      props={[
        { name: "title", type: "String", default: "–", description: "What happened. It comes first, without a name." },
        { name: "time", type: "String?", default: "nil", description: "When, in your words." },
        { name: "status", type: ".complete | .current | .upcoming | nil", default: "nil", description: "Whether it has happened yet. Complete fills the line after it, and current gets a halo." },
        { name: "glyph", type: "Glyph?", default: "nil", description: "An icon, in a bigger mark. Without one, it's a dot." },
        { name: "content", type: "() -> some View", default: "–", description: "More about it. It can be left out." },
      ]}
      differences={
        <>
          <li>It&apos;s called EventTimeline, and a part TimelineEvent: Timeline is a name Apple uses, for widgets.</li>
          <li>It only runs down, not across.</li>
          <li>An event is one view with options, where the web has a part for each piece.</li>
        </>
      }
      a11y={
        <>
          <li>The list is named by your label.</li>
          <li>Each event reads as one: its title, its time, what happened, and Done, Now, or Still to come.</li>
          <li>The dot and the line are hidden.</li>
          <li>With Reduce Motion on, the line fills at once.</li>
        </>
      }
    />
  )
}
