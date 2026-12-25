import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "The Input's box, holding a date, with a calendar that opens under it. One date, or a start and an end."

export const metadata: Metadata = { title: "Date picker for SwiftUI", description: DESCRIPTION }

export default function DatePickerSwiftPage() {
  return (
    <SwiftPage
      item="swift-date-field"
      web="/docs/components/date-picker"
      title="Date picker"
      description={DESCRIPTION}
      clip={{ name: "date-picker", label: "A delivery day opens its calendar. June 15 is picked from the shortcuts under it and the calendar closes, then June 1 the same way.", width: 1206, height: 1640 }}
      clipCode={`@State private var day: Date?

DateField("Delivery day", selection: $day, presets: [
    DatePreset("Today", value: .now),
    DatePreset("Tomorrow", value: .now.addingTimeInterval(86_400)),
])`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var day: Date?

    var body: some View {
        DateField("Delivery day", selection: $day)
    }
}`}
      examples={[
        {
          title: "A start and an end",
          lead: "One field and one calendar. It closes after the second date.",
          file: "Stay.swift",
          code: `@State private var stay: ClosedRange<Date>?

DateField("Your stay", range: $stay, in: Date.now...Date.distantFuture, presets: [
    DatePreset("This weekend", value: friday...sunday),
])`,
        },
        {
          title: "A date far away",
          lead: "With monthPicker, a birthday is a month, a year, and a day, not four hundred taps.",
          file: "Birthday.swift",
          code: `@State private var birthday: Date?

DateField("Birthday", selection: $birthday, in: Date.distantPast...Date.now, monthPicker: true)`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "selection", type: "Binding<Date?>", default: "–", description: "The date." },
        { name: "range", type: "Binding<ClosedRange<Date>?>", default: "–", description: "In place of selection, for a start and an end." },
        { name: "in", type: "ClosedRange<Date>?", default: "nil", description: "The first and last date that can be picked." },
        { name: "monthPicker", type: "Bool", default: "false", description: "The month's name opens wheels for the month and the year." },
        { name: "isUnavailable", type: "(Date) -> Bool", default: "none", description: "Days that can't be picked. They're crossed out." },
        { name: "presets", type: "[DatePreset]", default: "[]", description: "Dates to pick in one tap, under the calendar: DatePreset(_ label, value:). For a range, the value is one too." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "Shown while it's open and empty." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>It&apos;s called DateField: a type named DatePicker would replace Apple&apos;s in your app.</li>
          <li>The date is picked, not typed.</li>
          <li>A range is one field, not two.</li>
          <li>Dates are Dates, not strings like 2027-01-31.</li>
        </>
      }
      a11y={
        <>
          <li>The field is a button that reads its label, the date, and the description or the error.</li>
          <li>VoiceOver stays in the calendar while it&apos;s open, and the two-finger scrub closes it.</li>
          <li>An error is read out the moment it&apos;s set.</li>
          <li>Too tall for the screen, as on a phone on its side, the calendar scrolls.</li>
          <li>With Reduce Motion on, the calendar fades instead of growing.</li>
        </>
      }
    />
  )
}
