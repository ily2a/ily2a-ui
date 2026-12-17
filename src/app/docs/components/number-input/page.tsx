import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { NumberInput } from "@/registry/number-input/number-input"

const DESCRIPTION = "A number you type or step, with digits that roll when it changes."

export const metadata: Metadata = { title: "Number input", description: DESCRIPTION }

const EURO = { style: "currency", currency: "EUR" } as const
const PERCENT = { style: "percent" } as const
const WEIGHT = { style: "unit", unit: "kilogram" } as const

export default function NumberInputPage() {
  return (
    <ItemPage
      name="number-input"
      title="Number input"
      description={DESCRIPTION}
      lead="Press plus or minus, or hold one down. Only the digits that change roll: up when the number grows, down when it shrinks. What you type stays put."
      preview={<NumberInput label="Guests" defaultValue={8} min={1} max={120} className="w-full max-w-80" />}
      previewCode={`<NumberInput label="Guests" defaultValue={8} min={1} max={120} />`}
      install="It lands in components/ily2a/number-input.tsx with the Input, and installs UI SDK and Motion for you."
      usage={`import { NumberInput } from "@/components/ily2a/number-input"

export default function Page() {
  return (
    <form>
      <NumberInput label="Guests" name="guests" defaultValue={2} min={1} max={12} required />
    </form>
  )
}`}
      usageLabel="app/book/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Number Input props: onValueCommit, largeStep, smallStep, wheel, locale, name, required…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label." },
        { name: "value, defaultValue, onValueChange", type: "number | null", default: "–", description: "The number. It's null while the field is empty." },
        { name: "min, max, step", type: "number", default: "–, –, 1", description: "Its limits, and how far one press goes." },
        { name: "format", type: "Intl.NumberFormatOptions", default: "–", description: "How it reads: a price, a percent, a unit." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
        { name: "decrementLabel, incrementLabel", type: "string", default: '"Decrease", "Increase"', description: "The names of its buttons." },
      ]}
      a11y={
        <>
          <li>Arrow up and down step it. Shift with an arrow, Page Up and Page Down move ten steps, and Home and End go to the limits.</li>
          <li>The buttons aren&apos;t in the Tab order, since the arrow keys do the same. Each one is 44px wide.</li>
          <li>Phones open their number keypad.</li>
          <li>The rolling digits are only a picture: screen readers get the field&apos;s own number.</li>
          <li>With reduced motion on, the number just changes.</li>
        </>
      }
    >
      <Subsection title="Prices, percents, units" lead="format takes the options of Intl.NumberFormat. People can type it their way too: 5, €5 or 5.00.">
        <Preview
          label="Formats example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<NumberInput label="Price" defaultValue={19.9} min={0} step={0.1} locale="en" format={{ style: "currency", currency: "EUR" }} />
<NumberInput label="Discount" defaultValue={0.15} min={0} max={1} step={0.05} format={{ style: "percent" }} />
<NumberInput label="Weight" defaultValue={2.5} min={0} step={0.5} format={{ style: "unit", unit: "kilogram" }} />`}
              lang="tsx"
              label="product.tsx"
            />
          }
        >
          <NumberInput label="Price" defaultValue={19.9} min={0} step={0.1} locale="en" format={EURO} className="w-full max-w-80" />
          <NumberInput label="Discount" defaultValue={0.15} min={0} max={1} step={0.05} format={PERCENT} className="w-full max-w-80" />
          <NumberInput label="Weight" defaultValue={2.5} min={0} step={0.5} format={WEIGHT} className="w-full max-w-80" />
        </Preview>
      </Subsection>
      <Subsection title="Error and disabled">
        <Preview
          label="Error and disabled example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<NumberInput label="Seats" defaultValue={9} max={10} error="Only 4 are left." />
<NumberInput label="Nights" defaultValue={2} disabled />`}
              lang="tsx"
              label="booking.tsx"
            />
          }
        >
          <NumberInput label="Seats" defaultValue={9} max={10} error="Only 4 are left." className="w-full max-w-80" />
          <NumberInput label="Nights" defaultValue={2} disabled className="w-full max-w-80" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
