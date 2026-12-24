import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A reading within a known range, like storage used or a quota. It turns your destructive colour once it's nearly full."

export const metadata: Metadata = { title: "Meter for SwiftUI", description: DESCRIPTION }

export default function MeterSwiftPage() {
  return (
    <SwiftPage
      item="swift-meter"
      web="/docs/components/meter"
      title="Meter"
      description={DESCRIPTION}
      clip={{ name: "meter", label: "Two taps on Add a film take Storage from 62% to 77%, then to 92%, where the bar and the number turn red. Empty the bin brings it back.", width: 1206, height: 420 }}
      clipCode={`@State private var used = 0.62

Meter("Storage", value: used, high: 0.9)
Button("Add a film") { used = min(1, used + 0.15) }`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Meter("Storage", value: 0.62, high: 0.9)
    }
}`}
      examples={[
        {
          title: "Your own numbers",
          lead: "Give it a range, and say how the value reads.",
          file: "Quota.swift",
          code: `Meter("Messages this month", value: 820, in: 0...1000) { "\\(Int($0)) of 1,000" }`,
        },
      ]}
      propsLead="It goes up and down. For work that moves forward, use Progress."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "It comes first, without a name." },
        { name: "value", type: "Double", default: "–", description: "The reading." },
        { name: "in", type: "ClosedRange<Double>", default: "0...1", description: "The least and the most it can be." },
        { name: "high", type: "Double?", default: "nil", description: "From this value up, the fill turns your destructive colour." },
        { name: "format", type: "((Double) -> String)?", default: "nil", description: "How the value reads, beside the label and to VoiceOver. A percentage without it." },
      ]}
      differences={
        <>
          <li>The range is 0 to 1 unless you give one. The web&apos;s is 0 to 100.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the label and the value, and says high once it is, so the red isn&apos;t the only sign.</li>
          <li>With very large text, the value goes under the label.</li>
          <li>With Reduce Motion on, the bar changes at once.</li>
        </>
      }
    />
  )
}
