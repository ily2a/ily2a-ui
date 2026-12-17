import type { Metadata } from "next"
import { BookedCalendarDemo, CalendarDemo, RangeCalendarDemo } from "@/components/demos/calendar-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A month of days, with a fill that slides to the one you pick and a band for a range."

export const metadata: Metadata = { title: "Calendar", description: DESCRIPTION }

export default function CalendarPage() {
  return (
    <ItemPage
      name="calendar"
      title="Calendar"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For when the calendar is the point, like a booking page. In a form, use the Date picker: it takes less room, and people can type in it."
      preview={<CalendarDemo />}
      previewCode={`<Calendar defaultValue="2027-01-20" />`}
      install="It lands in components/ily2a/calendar.tsx with the Toggle, whose thumb it slides, and installs UI SDK for you."
      usage={`"use client"

import { useState } from "react"
import { Calendar } from "@/components/ily2a/calendar"

export function PickDay() {
  const [day, setDay] = useState<string | null>(null)

  return <Calendar value={day} onValueChange={(next) => setDay(next as string | null)} />
}`}
      usageLabel="components/pick-day.tsx"
      propsLead="Dates are strings like 2027-01-31, with no time and no time zone. It also takes the props of the UI SDK Calendar it's built on."
      props={[
        { name: "mode", type: '"single" | "multiple" | "range"', default: '"single"', description: "One day, any number, or a start and an end." },
        { name: "value", type: "string | string[] | null", default: "–", description: "What's picked, with onValueChange: a date, a list, or [start, end]. defaultValue only sets where it starts." },
        { name: "defaultMonth", type: "string", default: "the picked day's, or today's", description: "The month it opens on, like 2027-01. Without it or a picked day, the calendar shows once the page's JavaScript has run: only the browser knows the visitor's today." },
        { name: "min, max", type: "string", default: "–", description: "The first and last day that can be picked." },
        { name: "unavailable", type: "DateMatchers", default: "–", description: "Days that can't be picked: dates, { from, to }, { weekday: [0, 6] }, or a function." },
        { name: "selects", type: "boolean", default: "false", description: "Month and year lists in place of the month's name, for dates far away." },
        { name: "months", type: "number", default: "1", description: "How many months show. They go under each other when there's no room." },
        { name: "minDays, maxDays", type: "number", default: "–", description: "How short and how long a range can be, counting both ends." },
        { name: "locale", type: "string", default: "the page's lang", description: "The language of the names, and the day the week starts on." },
        { name: "fixedWeeks", type: "boolean", default: "true", description: "Keeps every month six weeks tall, so the arrows stay put." },
        { name: "previousLabel, nextLabel", type: "string", default: '"Previous month", "Next month"', description: "The arrows' names." },
      ]}
      a11y={
        <>
          <li>It&apos;s a grid named by its month, and each day is read out in full, like Wednesday, 20 January 2027.</li>
          <li>Arrow keys move by day and week, Home and End to the ends of the week, Page Up and Page Down by month, and with Shift by year.</li>
          <li>Days that can&apos;t be picked are crossed out and can still be reached, so they&apos;re heard too. Today has a dot.</li>
          <li>With reduced motion on, the fill jumps and the months fade without sliding.</li>
        </>
      }
    >
      <Subsection title="Range" lead="Press a start, then an end. The band shows the range before the second press, and Escape drops it.">
        <Preview
          label="Range example"
          code={<CodeBlock code={`<Calendar mode="range" defaultValue={["2027-01-13", "2027-01-22"]} />`} lang="tsx" label="stay.tsx" />}
        >
          <RangeCalendarDemo />
        </Preview>
      </Subsection>
      <Subsection title="Days off" lead="min and max set the edges, unavailable crosses days out, and selects gets to a far month in two presses.">
        <Preview
          label="Days off example"
          code={
            <CodeBlock
              code={`<Calendar
  min="2027-01-12"
  max="2028-12-31"
  unavailable={[{ weekday: [0, 6] }, "2027-01-19"]}
  selects
/>`}
              lang="tsx"
              label="booking.tsx"
            />
          }
        >
          <BookedCalendarDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
