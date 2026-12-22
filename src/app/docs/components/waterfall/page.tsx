import type { Metadata } from "next"
import { WaterfallDemo } from "@/components/demos/waterfall-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Waterfall, type WaterfallData } from "@/registry/waterfall/waterfall"

const DESCRIPTION = "Steps as bars on one time axis: when each started, how long it took, and the steps it started."

export const metadata: Metadata = { title: "Waterfall", description: DESCRIPTION }

const REQUESTS: WaterfallData = [
  { value: "document", label: "/", start: 0, duration: 182 },
  { value: "styles", label: "app.css", start: 190, duration: 96 },
  { value: "script", label: "app.js", start: 192, duration: 410 },
  { value: "font", label: "satoshi.woff2", start: 300, duration: 220 },
  { value: "user", label: "api/user", start: 610, duration: 240 },
  { value: "avatar", label: "avatar.png", start: 860, duration: 150 },
]

export default function WaterfallPage() {
  return (
    <ItemPage
      name="waterfall"
      title="Waterfall"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For anything with a start and a length that nests: an agent's run, a page's requests, a build. It shows what ran at the same time and what held the rest up. The Trace says what an assistant did; this shows when."
      preview={<WaterfallDemo />}
      previewCode={`<Waterfall
  aria-label="Answer run"
  defaultExpanded={["answer", "read"]}
  items={[
    {
      value: "answer",
      label: "Answer",
      start: 0,
      duration: 4200,
      children: [
        { value: "search", label: "Search the docs", start: 0, duration: 1100 },
        { value: "read", label: "Read 3 pages", start: 1100, duration: 1500, children: [/* … */] },
        { value: "write", label: "Write the answer", start: 2600, duration: 1600 },
      ],
    },
  ]}
/>`}
      install="It lands in components/ily2a/waterfall.tsx and installs UI SDK for you."
      usage={`import { Waterfall } from "@/components/ily2a/waterfall"

export function Requests({ entries }: { entries: PerformanceResourceTiming[] }) {
  return (
    <Waterfall
      aria-label="Requests"
      nameLabel="File"
      items={entries.map((entry) => ({
        value: entry.name,
        label: new URL(entry.name).pathname,
        start: entry.startTime,
        duration: entry.duration,
      }))}
    />
  )
}`}
      usageLabel="components/requests.tsx"
      propsLead="Times are in milliseconds, all on one clock. Also takes UI SDK's Waterfall props: value and onValueChange for the picked step, expanded and onExpandedChange, controller, getBarLabel…"
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the chart, like \"Checkout trace\"." },
        { name: "items", type: "WaterfallData", default: "–", description: "The steps: { value, label, start, duration }, and children for the steps each one started." },
        { name: "defaultExpanded", type: "string[]", default: "[]", description: "The steps open at first, by value. Closed steps hide what they started." },
        { name: "range", type: "[number, number]", default: "all of it", description: "The stretch of time the axis shows. Change it to zoom: a bar outside it shrinks to its edge." },
        { name: "format", type: "Intl.NumberFormatOptions | (ms) => string", default: "120 ms, 4.2 sec", description: "How times read, on the axis, in the last column and to screen readers." },
        { name: "maxTicks", type: "number", default: "5", description: "Round times on the axis, at most this many." },
        { name: "locale", type: "string", default: "the page's lang", description: "The language times are written in." },
        { name: "nameLabel, timelineLabel, durationLabel", type: "string", default: '"Step", "Timeline", "Duration"', description: "The columns' names, in your language." },
      ]}
      a11y={
        <>
          <li>It&apos;s a treegrid with one tab stop: the up and down arrows move between steps, right opens a step or moves into its cells, left goes back out and closes it.</li>
          <li>Each bar reads when its step starts and how long it lasts, like &quot;Starts at 1.1 sec, lasts 1.5 sec&quot;. The axis is hidden from screen readers, who have that instead.</li>
          <li>Typing the start of a step&apos;s name moves to it, and Enter or Space picks it.</li>
          <li>Windows High Contrast paints the bars in the system&apos;s text colour, and a picked step in its highlight.</li>
        </>
      }
    >
      <Subsection title="A page's requests" lead="Flat, with nothing nested: each file as it loaded.">
        <Preview
          label="A page's requests example"
          code={
            <CodeBlock
              code={`<Waterfall
  aria-label="Requests"
  nameLabel="File"
  items={[
    { value: "document", label: "/", start: 0, duration: 182 },
    { value: "styles", label: "app.css", start: 190, duration: 96 },
    { value: "script", label: "app.js", start: 192, duration: 410 },
  ]}
/>`}
              lang="tsx"
              label="requests.tsx"
            />
          }
        >
          <Waterfall aria-label="Requests" nameLabel="File" items={REQUESTS} />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
