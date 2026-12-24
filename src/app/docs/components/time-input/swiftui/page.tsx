import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "The Input's box, holding a time, with wheels that open under it."

export const metadata: Metadata = { title: "Time input for SwiftUI", description: DESCRIPTION }

export default function TimeInputSwiftPage() {
  return (
    <SwiftPage
      item="swift-time-field"
      web="/docs/components/time-input"
      title="Time input"
      description={DESCRIPTION}
      clip={{ name: "time-input", label: "Starts at opens its wheels. They turn to 10:30, and Done closes them. Then Morning, from the shortcuts, puts 9:00 back.", width: 1206, height: 1108 }}
      clipCode={`@State private var start: ClockTime? = ClockTime(9)

TimeField("Starts at", selection: $start, step: 15, presets: [
    ("Morning", ClockTime(9)),
    ("Noon", ClockTime(12)),
])`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var start: ClockTime?

    var body: some View {
        TimeField("Starts at", selection: $start)
    }
}`}
      examples={[
        {
          title: "Between two times",
          lead: "Past them, the wheels go back to the nearest one that counts.",
          file: "Delivery.swift",
          code: `@State private var delivery: ClockTime? = ClockTime(17, 30)

TimeField("Delivery", selection: $delivery, in: ClockTime(8)...ClockTime(20), description: "Between eight and eight.")`,
        },
        {
          title: "On a day",
          lead: "A ClockTime is a time and nothing else. Put it on a date when you need one.",
          file: "Meeting.swift",
          code: `@State private var day: Date?
@State private var time: ClockTime?

DateField("Day", selection: $day)
TimeField("Time", selection: $time)
Button("Save") {
    if let day, let start = time?.on(day) { print(start) }
}`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "selection", type: "Binding<ClockTime?>", default: "–", description: "The time: ClockTime(9, 30)." },
        { name: "in", type: "ClosedRange<ClockTime>?", default: "nil", description: "The first and last time that can be picked." },
        { name: "step", type: "Int", default: "5", description: "The minutes it stops at: 15 gives 0, 15, 30, and 45." },
        { name: "start", type: "ClockTime", default: "ClockTime(9)", description: "Where the wheels stand while the field is empty." },
        { name: "presets", type: "[(String, ClockTime)]", default: "[]", description: "Times to pick in one tap, under the wheels, with their names." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "Shown while it's open and empty." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>It&apos;s called TimeField, like the DateField beside it.</li>
          <li>The time is turned on wheels, where the web&apos;s is typed a part at a time.</li>
          <li>A time is a <Code>ClockTime</Code>, not a string like 09:30.</li>
        </>
      }
      a11y={
        <>
          <li>The field is a button that reads its label, the time, and the description or the error.</li>
          <li>The wheels are Apple&apos;s: VoiceOver names each one, and swiping up or down turns it.</li>
          <li>Twelve hours with AM and PM, or twenty-four, as the reader&apos;s region tells the time.</li>
          <li>An error is read out the moment it&apos;s set.</li>
          <li>With Reduce Motion on, the wheels&apos; panel fades instead of growing.</li>
        </>
      }
    />
  )
}
