import type { Metadata } from "next"
import { MeterDemo } from "@/components/demos/meter-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A reading within a known range, like storage used or a quota. It turns your destructive colour once it's nearly full."

export const metadata: Metadata = { title: "Meter", description: DESCRIPTION }

export default function MeterPage() {
  return (
    <ItemPage
      name="meter"
      title="Meter"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For how much of something is used: storage, seats, a monthly quota. For how far a task has come, use the Progress bar."
      preview={<MeterDemo />}
      previewCode={`<Meter label="Storage" value={6.8} max={10} high={9} format={(gb) => \`\${gb.toFixed(1)} GB of 10 GB\`} />
<Meter label="Seats" value={4} max={5} format={(seats) => \`\${seats} of 5\`} />`}
      install="It lands in components/ily2a/meter.tsx and installs UI SDK for you."
      usage={`"use client"

import { Meter } from "@/components/ily2a/meter"

export function Quota({ used }: { used: number }) {
  return <Meter label="Emails this month" value={used} max={1000} high={900} format={(n) => \`\${n} of 1,000\`} />
}`}
      usageLabel="components/quota.tsx"
      propsLead="Every prop of UI SDK's Meter works, like min and getValueLabel."
      props={[
        { name: "value", type: "number", default: "–", description: "The reading, between min and max." },
        { name: "max", type: "number", default: "100", description: "The top of the range." },
        { name: "label", type: "ReactNode", default: "–", description: "What it measures. Without one, pass aria-label." },
        { name: "high", type: "number", default: "–", description: "From this value up, the fill turns your destructive colour." },
        { name: "format", type: "Intl.NumberFormatOptions | (value) => string", default: "a percentage", description: "How the value reads, on screen and for screen readers." },
      ]}
      a11y={
        <>
          <li>It&apos;s a meter, named by its label, and screen readers read the same value you see.</li>
          <li>Nearly full shows in colour and in the words, so it doesn&apos;t rest on colour alone: say it in the format, like 9.2 GB of 10 GB.</li>
          <li>In Windows High Contrast, the fill takes the system&apos;s highlight and the track gets an edge.</li>
          <li>A change eases there, both ways. With reduced motion on, it jumps.</li>
        </>
      }
    />
  )
}
