import type { Metadata } from "next"
import { BarChartDemo, ChartDemo, DonutChartDemo } from "@/components/demos/chart-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Line, area, bar, pie, and donut charts in your theme's chart colours. They draw themselves in when you scroll to them."

export const metadata: Metadata = { title: "Chart", description: DESCRIPTION }

export default function ChartPage() {
  return (
    <ItemPage
      name="chart"
      title="Chart"
      description={DESCRIPTION}
      tags={["Motion 15", "shadcn registry"]}
      lead="For a few numbers over time, side by side, or one whole split into parts: visits, sign-ups, sales. Point at it, or focus it and use the arrow keys, and a tooltip glides from point to point. It's drawn in SVG here, with no chart package."
      preview={<ChartDemo />}
      previewCode={`<Chart
  type="line"
  aria-label="Visits by month"
  data={[
    { month: "Jul", desktop: 1240, mobile: 860 },
    { month: "Aug", desktop: 1580, mobile: 1120 },
    { month: "Sep", desktop: 1420, mobile: 1390 },
  ]}
  x="month"
  series={[
    { key: "desktop", label: "Desktop" },
    { key: "mobile", label: "Mobile" },
  ]}
/>`}
      install="It lands in components/ily2a/chart.tsx and installs Motion for you. Its colours are your theme's --chart-1 to --chart-5, which shadcn sets up in every app."
      usage={`"use client"

import { Chart } from "@/components/ily2a/chart"

const euros = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })

export function Revenue({ months }: { months: { month: string; revenue: number }[] }) {
  return (
    <Chart
      type="area"
      aria-label="Revenue by month"
      data={months}
      x="month"
      series={[{ key: "revenue", label: "Revenue" }]}
      format={(n) => euros.format(n)}
    />
  )
}`}
      usageLabel="components/revenue.tsx"
      propsLead="Give it a height with className. The legend shows from two series or two slices up, and a line chart names each line at its end when they don't touch."
      props={[
        { name: "type", type: '"line" | "area" | "bar" | "pie" | "donut"', default: '"line"', description: "How the numbers are drawn." },
        { name: "data", type: "Record<string, string | number>[]", default: "–", description: "One row per point along the bottom: its label, and a number for each series. In a pie or a donut, one row per slice." },
        { name: "x", type: "string", default: "–", description: "The key of the label under each point, like \"month\", or of each slice's name." },
        { name: "series", type: "{ key, label, color? }[]", default: "–", description: "Up to five. Without color, the theme's --chart-1 to --chart-5, in order. A pie or a donut draws the first." },
        { name: "aria-label", type: "string", default: "–", description: "Names the chart, like \"Visits by month\". Required." },
        { name: "format", type: "(value: number) => string", default: "the reader's locale", description: "Writes a number, on the axis, in the tooltip, and in the table." },
        { name: "empty", type: "ReactNode", default: '"No data yet."', description: "Shown when data is empty." },
        { name: "className", type: "string", default: '"h-72"', description: "Its height, legend, and labels included." },
      ]}
      a11y={
        <>
          <li>A table of the same numbers is there for screen readers, named like the chart.</li>
          <li>The plot takes focus once. The arrow keys, Home, and End move from point to point, and each is read out, like &quot;Sep: Desktop 1,420, Mobile 1,390&quot;.</li>
          <li>In a pie or a donut, they move from slice to slice, clockwise from the first, and each is read with its share, like &quot;Search: Visits 4,820, 42.9% of the total&quot;. The table has a Share column.</li>
          <li>Colour is never the only way to tell the series or the slices apart: there&apos;s the legend, the names at the lines&apos; ends, and the tooltip.</li>
          <li>Text uses your text colours, never the series&apos;. In Windows High Contrast, the axes take the system&apos;s.</li>
          <li>It draws in only when you scroll to it. On screen as the page opens, it&apos;s simply there, and new numbers take their place at once. With reduced motion on, it never draws in.</li>
        </>
      }
    >
      <Subsection title="One series in bars" lead="Bars grow from the baseline one after another, when you scroll to them. With one series, there's no legend: the name is the chart's.">
        <Preview
          label="Bar chart example"
          code={
            <CodeBlock
              code={`<Chart
  type="bar"
  aria-label="Sign-ups by week"
  data={[{ week: "W1", signups: 42 }, { week: "W2", signups: 58 }, { week: "W3", signups: 51 }]}
  x="week"
  series={[{ key: "signups", label: "Sign-ups" }]}
  className="h-56"
/>`}
              lang="tsx"
              label="sign-ups.tsx"
            />
          }
        >
          <BarChartDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="Pie and donut"
        lead="Each row is a slice of the first series, clockwise from the top in the order you give them, so put the biggest first. Up to five: fold the rest into Other. A donut shows the total in its hole when it fits. To compare close numbers, bars read better."
      >
        <Preview
          label="Donut chart example"
          code={
            <CodeBlock
              code={`<Chart
  type="donut"
  aria-label="Visits by source"
  data={[
    { source: "Search", visits: 4820 },
    { source: "Direct", visits: 2960 },
    { source: "Social", visits: 1740 },
  ]}
  x="source"
  series={[{ key: "visits", label: "Visits" }]}
/>`}
              lang="tsx"
              label="sources.tsx"
            />
          }
        >
          <DonutChartDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="Colours"
        lead="A stock shadcn app already defines --chart-1 to --chart-5, so the chart takes its theme. This site sets them to the violet, then amethyst and blue-grey steps, picked so each pair stays apart for colour-blind readers. Give a series its own color to pick one."
      >
        <CodeBlock code={`series={[{ key: "visits", label: "Visits", color: "var(--primary)" }]}`} lang="tsx" label="visits.tsx" />
      </Subsection>
    </ItemPage>
  )
}
