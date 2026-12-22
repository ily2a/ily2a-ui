import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { TimeInput } from "@/registry/time-input/time-input"

const DESCRIPTION = "A field you type a time in, a part at a time, on the clock of the reader's language. The arrow keys step each part."

export const metadata: Metadata = { title: "Time input", description: DESCRIPTION }

export default function TimeInputPage() {
  return (
    <ItemPage
      name="time-input"
      title="Time input"
      description={DESCRIPTION}
      lead="For a time of day, like a meeting or an opening hour. It shows a 12 or 24-hour clock as the page's language does, and always sends 24-hour time, like 14:30."
      preview={<TimeInput label="Meeting time" className="w-full max-w-60" />}
      previewCode={`<TimeInput label="Meeting time" />`}
      install="It lands in components/ily2a/time-input.tsx, brings the Input for its field, and installs Motion and UI SDK for you."
      usage={`import { TimeInput } from "@/components/ily2a/time-input"

export default function Page() {
  return <TimeInput label="Opens at" name="opens" min="08:00" max="20:00" required />
}`}
      usageLabel="app/hours/page.tsx"
      propsLead="Times are strings like 14:30, or 14:30:15 with seconds. Also takes UI SDK's Time Input props: onValueChange, controller, form…"
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label." },
        { name: "value", type: "string | null", default: "–", description: "The time, with onValueChange. It's null until every part is filled. defaultValue only sets where it starts." },
        { name: "name", type: "string", default: "–", description: "Sends the time with its form, as 14:30." },
        { name: "hourCycle", type: "12 | 24", default: "the page's lang", description: "The clock it shows. 12 adds AM and PM." },
        { name: "granularity", type: '"hour" | "minute" | "second"', default: '"minute"', description: "The smallest part it shows." },
        { name: "min, max", type: "string", default: "–", description: "The earliest and latest time. Outside them, the field shows as invalid and its form won't send." },
        { name: "required", type: "boolean", default: "false", description: "Stops the form from sending without a time." },
        { name: "locale", type: "string", default: "the page's lang", description: "The language whose clock and separators it shows." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>The field is a group named by its label. Each part is a spinbutton named by its unit, like hour or minute, and an empty one reads as empty.</li>
          <li>Type the digits and it moves on by itself. The up and down arrows step a part and wrap around, Page Up and Page Down take bigger steps, and the left and right arrows move between parts.</li>
          <li>A press on the label, or anywhere in the field, puts you in its first or nearest part.</li>
          <li>The part you&apos;re in is lit, and keeps a system colour in Windows High Contrast.</li>
          <li>Disabled, the whole field says so, not only each part.</li>
        </>
      }
    >
      <Subsection title="Clock and seconds" lead="The same evening time three ways. All three send 18:45, or 18:45:30 with seconds.">
        <Preview
          label="Clock and seconds example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<TimeInput label="12-hour clock" hourCycle={12} defaultValue="18:45" />
<TimeInput label="24-hour clock" hourCycle={24} defaultValue="18:45" />
<TimeInput label="With seconds" granularity="second" hourCycle={24} defaultValue="18:45:30" />`}
              lang="tsx"
              label="clock.tsx"
            />
          }
        >
          <TimeInput label="12-hour clock" hourCycle={12} defaultValue="18:45" className="w-full max-w-60" />
          <TimeInput label="24-hour clock" hourCycle={24} defaultValue="18:45" className="w-full max-w-60" />
          <TimeInput label="With seconds" granularity="second" hourCycle={24} defaultValue="18:45:30" className="w-full max-w-60" />
        </Preview>
      </Subsection>
      <Subsection title="Limits, error, and disabled" lead="Seven o'clock is before the shop opens, so the first field shows as invalid.">
        <Preview
          label="Limits, error, and disabled example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<TimeInput label="Pick-up" min="09:00" max="17:30" defaultValue="07:00" description="Between 9:00 and 17:30." />
<TimeInput label="Pick-up" defaultValue="12:15" disabled />`}
              lang="tsx"
              label="pick-up.tsx"
            />
          }
        >
          <TimeInput label="Pick-up" min="09:00" max="17:30" defaultValue="07:00" description="Between 9:00 and 17:30." className="w-full max-w-60" />
          <TimeInput label="Pick-up" defaultValue="12:15" disabled className="w-full max-w-60" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
