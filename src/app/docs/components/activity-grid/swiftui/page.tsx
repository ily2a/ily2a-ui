import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Days as squares, a column a week, brighter the more was done."

export const metadata: Metadata = { title: "Activity grid for SwiftUI", description: DESCRIPTION }

export default function ActivityGridSwiftPage() {
  return (
    <SwiftPage
      item="swift-activity-grid"
      web="/docs/components/activity-grid"
      title="Activity grid"
      description={DESCRIPTION}
      clip={{ name: "activity-grid", label: "Three squares are tapped in turn. A ring marks each one, and the line above says its day and its count. A last tap takes the ring off, and the total is back.", width: 1206, height: 900 }}
      clipCode={`let days = (0..<100).map { ActivityDay(.now.addingTimeInterval(Double(-$0) * 86_400), count: $0 % 5) }

ActivityGrid("Contributions", days: days) { $0 == 1 ? "1 contribution" : "\\($0) contributions" }`}
      usage={`import SwiftUI

struct ContentView: View {
    let days = [ActivityDay(.now, count: 3)]

    var body: some View {
        ActivityGrid("Workouts", days: days) { $0 == 1 ? "1 workout" : "\\($0) workouts" }
    }
}`}
      propsLead="It scrolls sideways when the weeks don't fit, and opens on the latest one. A day you leave out counts as none."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names it, over the grid. It comes first, without a name." },
        { name: "days", type: "[ActivityDay]", default: "–", description: "One for each day, in any order: ActivityDay(date, count:)." },
        { name: "count", type: "(Int) -> String", default: "the number", description: "Says a number in words." },
      ]}
      differences={
        <>
          <li>A tap reads a day. There&apos;s no pointing at one, and there are no keys.</li>
          <li>The line under the name is always the total until you tap: there&apos;s no <Code>summary</Code> of your own.</li>
          <li>Weeks start where the reader&apos;s calendar does, with no <Code>weekStartsOn</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s one element: VoiceOver reads the total, and swiping up or down goes through the days.</li>
          <li>The brightness isn&apos;t the only sign: a tapped day is written out above the grid.</li>
          <li>Weeks start on the reader&apos;s first day, and dates are in their language.</li>
          <li>The weeks run from left to right in every language.</li>
        </>
      }
    />
  )
}
