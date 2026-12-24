import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A month of days to pick one, several, or a range from, with a fill that slides to the pick. Swipe it to turn the month."

export const metadata: Metadata = { title: "Calendar for SwiftUI", description: DESCRIPTION }

export default function CalendarSwiftPage() {
  return (
    <SwiftPage
      item="swift-calendar"
      web="/docs/components/calendar"
      title="Calendar"
      description={DESCRIPTION}
      clip={{ name: "calendar", label: "June, with its weekends crossed out. The fill slides from the 11th to the 16th, July comes and goes, and the 11th is picked again.", width: 1206, height: 1242 }}
      clipCode={`@State private var day: Date?

Ily2aCalendar(selection: $day) { date in
    Calendar.current.isDateInWeekend(date)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var day: Date?

    var body: some View {
        Ily2aCalendar(selection: $day)
    }
}`}
      examples={[
        {
          title: "Range",
          lead: "The first tap starts it and the second ends it. It never runs over a day that can't be picked.",
          file: "Stay.swift",
          code: `@State private var stay: ClosedRange<Date>?

Ily2aCalendar(range: $stay)`,
        },
        {
          title: "Several days",
          lead: "Each one is the start of its day.",
          file: "Shifts.swift",
          code: `@State private var shifts: Set<Date> = []

Ily2aCalendar(selection: $shifts)`,
        },
        {
          title: "Days off, and days far away",
          lead: "in sets the first and last day, isUnavailable crosses days out, and monthPicker opens wheels for the month and the year.",
          file: "Birthday.swift",
          code: `@State private var birthday: Date?

Ily2aCalendar(
    selection: $birthday, in: Date.distantPast...Date.now, monthPicker: true,
    isUnavailable: { Calendar.current.isDateInWeekend($0) }
)`,
        },
      ]}
      props={[
        { name: "selection", type: "Binding<Date?> | Binding<Set<Date>>", default: "–", description: "The picked day, or a Set for several." },
        { name: "range", type: "Binding<ClosedRange<Date>?>", default: "–", description: "In place of selection, from one day to another." },
        { name: "in", type: "ClosedRange<Date>?", default: "nil", description: "The first and last day that can be picked." },
        { name: "monthPicker", type: "Bool", default: "false", description: "The month's name opens wheels for the month and the year." },
        { name: "isUnavailable", type: "(Date) -> Bool", default: "none", description: "Days that can't be picked. They're crossed out." },
      ]}
      differences={
        <>
          <li>It&apos;s called Ily2aCalendar: Calendar is Apple&apos;s.</li>
          <li>Days are Dates in the phone&apos;s own calendar and time zone, not strings.</li>
          <li>It shows one month at a time, always six weeks tall.</li>
          <li>There&apos;s no <Code>minDays</Code> or <Code>maxDays</Code> for a range. Check it in your binding.</li>
          <li>The first day of the week and the names follow the phone&apos;s language.</li>
        </>
      }
      a11y={
        <>
          <li>Each day is a button read out in full, like Thursday, June 11, 2026, with Today and selected.</li>
          <li>The arrows are named Previous month and Next month, and the new month is read out.</li>
          <li>After the first day of a range, VoiceOver says to pick the last one.</li>
          <li>The numbers grow with the reader&apos;s text size, up to what a grid of seven can hold.</li>
          <li>With Reduce Motion on, the fill jumps and the months fade without sliding.</li>
        </>
      }
    />
  )
}
