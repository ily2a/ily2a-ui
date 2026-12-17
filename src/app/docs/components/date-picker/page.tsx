import type { Metadata } from "next"
import { BirthdayDemo, DatePickerDemo, StayDemo } from "@/components/demos/date-picker-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A field you type a date in, with a calendar that grows out of it. One date, or a start and an end."

export const metadata: Metadata = { title: "Date picker", description: DESCRIPTION }

export default function DatePickerPage() {
  return (
    <ItemPage
      name="date-picker"
      title="Date picker"
      description={DESCRIPTION}
      tags={["UI SDK", "Motion 15", "shadcn registry"]}
      popup
      lead="Typing is quicker for a date you know, and the calendar is better for one you don't. It reads dates the way the page's language writes them."
      preview={<DatePickerDemo />}
      previewCode={`<DatePicker label="Start date" />`}
      install="It lands in components/ily2a/date-picker.tsx and brings the Calendar and the Input along. DatePicker and DateRangePicker are both in it."
      usage={`import { DatePicker } from "@/components/ily2a/date-picker"

export default function Page() {
  return <DatePicker label="Start date" name="start" required />
}`}
      usageLabel="app/page.tsx"
      propsLead="Dates are strings like 2027-01-31, with no time and no time zone. The last three go on DateRangePicker. Both also take the props of the UI SDK Date Picker they're built on."
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label. DateRangePicker has startLabel and endLabel instead." },
        { name: "value", type: "string | null", default: "–", description: "The date, with onValueChange. For a range, [start, end]. defaultValue only sets where it starts." },
        { name: "name", type: "string", default: "–", description: "Sends the date with its form, as 2027-01-31." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form from sending without a date." },
        { name: "min, max", type: "string", default: "–", description: "The first and last date, for typing and picking." },
        { name: "unavailable", type: "DateMatchers", default: "–", description: "Days that can't be picked: dates, { from, to }, { weekday: [0, 6] }, or a function." },
        { name: "presets", type: "{ label, value }[]", default: "–", description: "Dates to pick in one press, under the calendar." },
        { name: "selects", type: "boolean", default: "false", description: "Month and year lists in the calendar, for dates far away." },
        { name: "locale", type: "string", default: "the page's lang", description: "How dates are typed and written." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
        { name: "buttonLabel, calendarLabel", type: "string", default: '"Choose date"', description: "The calendar button's name and the calendar's." },
        { name: "startName, endName", type: "string", default: "–", description: "The names a range sends its two dates under." },
        { name: "minDays, maxDays", type: "number", default: "–", description: "How short and how long a range can be, counting both ends." },
        { name: "invalidLabel", type: "ReactNode", default: '"Enter two dates, the earlier one first."', description: "Said when a range's dates can't be read or are the wrong way round." },
      ]}
      a11y={
        <>
          <li>It&apos;s a text field, so any screen reader can fill it, and the format to type is read with it.</li>
          <li>Enter or leaving the field reads what was typed. What isn&apos;t a date stays there with an error, and its form won&apos;t send.</li>
          <li>Alt and the down arrow open the calendar, with focus on the picked day or today. Escape closes it and focus goes back.</li>
          <li>With reduced motion on, the calendar fades instead of growing.</li>
        </>
      }
    >
      <Subsection title="A start and an end" lead="Two fields and one calendar. It stays open after the first date and closes after the second.">
        <Preview
          label="A start and an end example"
          code={
            <CodeBlock
              code={`<DateRangePicker
  aria-label="Your stay"
  startLabel="Check in"
  endLabel="Check out"
  startName="from"
  endName="to"
  presets={[
    { label: "This weekend", value: ["2027-01-15", "2027-01-17"] },
    { label: "Next week", value: ["2027-01-18", "2027-01-24"] },
  ]}
/>`}
              lang="tsx"
              label="stay.tsx"
            />
          }
        >
          <StayDemo />
        </Preview>
      </Subsection>
      <Subsection title="A date far away" lead="With selects, a birthday is a year, a month and a day, not four hundred presses.">
        <Preview
          label="A date far away example"
          code={
            <CodeBlock
              code={`<DatePicker
  label="Date of birth"
  description="You can type it too."
  selects
  min="1920-01-01"
  max="2027-01-12"
  defaultMonth="1995-06"
/>`}
              lang="tsx"
              label="birthday.tsx"
            />
          }
        >
          <BirthdayDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
