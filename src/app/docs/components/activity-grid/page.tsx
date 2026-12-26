import type { Metadata } from "next"
import { ActivityGridDemo, FrenchActivityDemo } from "@/components/demos/activity-grid-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Days as squares, a column a week, brighter the more was done."

export const metadata: Metadata = { title: "Activity grid", description: DESCRIPTION }

export default function ActivityGridPage() {
  return (
    <ItemPage
      name="activity-grid"
      title="Activity grid"
      description={DESCRIPTION}
      tags={["Tailwind 4", "shadcn registry"]}
      lead="For workouts, commits, or pages read. Point at a day and the line above says what was done. Tap or click it and it stays, until you press it again."
      preview={<ActivityGridDemo />}
      previewCode={`<ActivityGrid
  label="Workouts"
  days={days}
  format={(n) => (n === 1 ? "1 workout" : \`\${n} workouts\`)}
/>`}
      install="It lands in components/ily2a/activity-grid.tsx, and installs no package."
      usage={`"use client"

import { ActivityGrid } from "@/components/ily2a/activity-grid"

const days = [
  { date: "2026-12-23", count: 1 },
  { date: "2026-12-25", count: 3 },
]

export function Workouts() {
  return <ActivityGrid label="Workouts" days={days} format={(n) => (n === 1 ? "1 workout" : \`\${n} workouts\`)} />
}`}
      usageLabel="components/workouts.tsx"
      propsLead="It scrolls sideways when the weeks don't fit, and opens on the latest one."
      props={[
        { name: "label", type: "string", default: "–", description: "Names it, over the grid." },
        { name: "days", type: "{ date: string; count: number }[]", default: "–", description: "One for each day, like 2026-12-25, in any order. A day you leave out counts as none." },
        { name: "format", type: "(count: number) => string", default: "the number", description: "Says a number in words." },
        { name: "summary", type: "string", default: "the total", description: "The line under the name, until a day is picked." },
        { name: "weekStartsOn", type: "number", default: "the page's language", description: "The first day of the week: 0 for Sunday, 1 for Monday." },
        { name: "lessLabel, moreLabel", type: "ReactNode", default: '"Less", "More"', description: "The two ends of the key under the grid." },
        { name: "className", type: "string", default: "–", description: "For its width or its place." },
      ]}
      a11y={
        <>
          <li>It&apos;s one stop for the keyboard. Up and Down go a day at a time, Left and Right a week, and Home and End to the first and the latest day. One step past the latest is the total again.</li>
          <li>Screen readers hear the total, then each day with its count. On a phone, VoiceOver and TalkBack swipe through the days as they do with any slider.</li>
          <li>The brightness isn&apos;t the only sign: the line above says each day in words.</li>
          <li>Dates are in the language of the page, and its weeks start on that language&apos;s first day. The weeks run from left to right in every language.</li>
          <li>In High Contrast, the squares are shades of the system&apos;s highlight.</li>
        </>
      }
    >
      <Subsection
        title="Another language"
        lead={<>The dates follow the page&apos;s language by themselves. The other words are yours: <Code>format</Code>, <Code>summary</Code>, and the two labels.</>}
      >
        <Preview
          label="Another language example"
          code={
            <CodeBlock
              code={`<ActivityGrid
  label="Séances"
  days={days}
  format={(n) => (n > 1 ? \`\${n} séances\` : \`\${n} séance\`)}
  summary="Depuis la fin août"
  weekStartsOn={1}
  lessLabel="Moins"
  moreLabel="Plus"
/>`}
              lang="tsx"
              label="seances.tsx"
            />
          }
        >
          <FrenchActivityDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
