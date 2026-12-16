import type { Metadata } from "next"
import { SleepSlider } from "@/components/demos/slider-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Slider } from "@/registry/slider/slider"

const DESCRIPTION = "A thumb that stretches round its number while you hold it, for one value or a range."

export const metadata: Metadata = { title: "Slider", description: DESCRIPTION }

const PRICE = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const

export default function SliderPage() {
  return (
    <ItemPage
      name="slider"
      title="Slider"
      description={DESCRIPTION}
      lead="Hold the thumb: it opens into a pill with the number in it, and closes when you let go. Pull past either end and the track gives a little, then springs back."
      preview={<Slider label="Volume" defaultValue={40} className="max-w-80" />}
      previewCode={`<Slider label="Volume" defaultValue={40} />`}
      install="It lands in components/ily2a/slider.tsx and installs Motion and UI SDK for you."
      usage={`import { Slider } from "@/components/ily2a/slider"

export default function Page() {
  return <Slider label="Volume" name="volume" defaultValue={40} />
}`}
      usageLabel="app/settings/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Slider props: value, onValueChange, onValueCommit, min, max, step, name…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "Names the slider. Without one, name the thumb with thumbLabels." },
        { name: "defaultValue", type: "number | number[]", default: "–", description: "A number for one thumb, or an array with one number per thumb." },
        { name: "format", type: "NumberFormat", default: "–", description: "How the number reads: Intl.NumberFormat options, or a function from a client component." },
        { name: "thumbLabels", type: "string[]", default: "–", description: "Names each thumb of a range for screen readers." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the track." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The slider shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>Each thumb is a real range input: arrow keys step, Page Up and Page Down jump, Home and End go to the ends.</li>
          <li>Screen readers hear the formatted value, like €40.</li>
          <li>From the keyboard the thumb opens round its number too, inside a focus ring.</li>
          <li>With reduced motion on, it opens without stretching, and the ends don&apos;t give.</li>
        </>
      }
    >
      <Subsection title="A range" lead="Give it an array and it draws a thumb per number. They stop at each other instead of crossing.">
        <Preview
          label="Range example"
          code={
            <CodeBlock
              code={`<Slider
  label="Price"
  defaultValue={[40, 120]}
  max={200}
  step={5}
  format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
  thumbLabels={["Minimum price", "Maximum price"]}
/>`}
              lang="tsx"
              label="filters.tsx"
            />
          }
        >
          <Slider
            label="Price"
            defaultValue={[40, 120]}
            max={200}
            step={5}
            format={PRICE}
            thumbLabels={["Minimum price", "Maximum price"]}
            className="max-w-80"
          />
        </Preview>
      </Subsection>
      <Subsection title="Your own units" lead="format takes a function too. Pass it from a client component.">
        <Preview
          label="Units example"
          code={
            <CodeBlock
              code={`"use client"

const hours = (value: number) => \`\${value} h\`

<Slider label="Sleep" defaultValue={7} max={12} step={0.5} format={hours} />`}
              lang="tsx"
              label="sleep.tsx"
            />
          }
        >
          <SleepSlider className="max-w-80" />
        </Preview>
      </Subsection>
      <Subsection title="Error and disabled">
        <Preview
          label="Error and disabled example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<Slider label="Seats" defaultValue={9} max={10} error="Only 4 are left." />
<Slider label="Brightness" defaultValue={70} disabled />`}
              lang="tsx"
              label="booking.tsx"
            />
          }
        >
          <Slider label="Seats" defaultValue={9} max={10} error="Only 4 are left." className="max-w-80" />
          <Slider label="Brightness" defaultValue={70} disabled className="max-w-80" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
