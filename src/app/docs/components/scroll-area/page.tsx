import type { Metadata } from "next"
import { ScrollAreaBothDemo, ScrollAreaDemo, ScrollAreaRowDemo } from "@/components/demos/scroll-area-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A region that scrolls, with a thumb in your theme."

export const metadata: Metadata = { title: "Scroll area", description: DESCRIPTION }

export default function ScrollAreaPage() {
  return (
    <ItemPage
      name="scroll-area"
      title="Scroll area"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="Give it a height. The thumb shows while there's more, and stands out under a mouse. The wheel, a swipe, and the arrow keys scroll it the usual way. For a chat that follows its end, use Conversation."
      preview={<ScrollAreaDemo />}
      previewClassName="items-stretch"
      previewCode={`<ScrollArea label="Release notes" className="h-48">
  <ul>{notes.map((note) => <li key={note.version}>{note.text}</li>)}</ul>
</ScrollArea>`}
      install="It lands in components/ily2a/scroll-area.tsx and installs UI SDK for you. The thumb reads --scrollbar, which the install adds."
      usage={`import { ScrollArea } from "@/components/ily2a/scroll-area"

export function Notes({ notes }: { notes: Note[] }) {
  return (
    <ScrollArea label="Release notes" className="h-64">
      <ul className="flex flex-col gap-4 p-4">
        {notes.map((note) => (
          <li key={note.version}>{note.text}</li>
        ))}
      </ul>
    </ScrollArea>
  )
}`}
      usageLabel="components/notes.tsx"
      propsLead="Give it a height with className, or a width when axes is horizontal. The words inside are the children."
      props={[
        { name: "label", type: "string", default: "required", description: "Names the region, for screen readers and for the keyboard." },
        { name: "axes", type: '"vertical" | "horizontal" | "both"', default: '"vertical"', description: "vertical scrolls down. horizontal keeps everything on one line and scrolls it sideways. both scrolls down, and sideways along anything too wide, like code." },
        { name: "type", type: '"auto" | "always" | "scroll" | "hover"', default: '"auto"', description: "auto shows a thumb while there's more. always shows the track even when the content fits. scroll shows it while that axis moves. hover shows it while the pointer is over." },
        { name: "scrollHideDelay", type: "number", default: "600", description: "How long a thumb stays after a hover or a scroll, in milliseconds. It applies to type hover and scroll." },
        { name: "stickToEnd", type: "boolean", default: "false", description: "Stays at the end while the content grows, until someone scrolls up." },
        { name: "className", type: "string", default: "–", description: "On the box. This is where the height goes." },
      ]}
      a11y={
        <>
          <li>The scrolling part is a region with the label you pass.</li>
          <li>The thumb is hidden from screen readers. They scroll the region.</li>
          <li>When nothing inside can be tabbed to, the region itself is a tab stop, and the arrow keys, Page Up, Page Down, Home, and End scroll it.</li>
          <li>The thumb changes on hover only with a mouse or trackpad. With reduced motion on, it appears at once.</li>
        </>
      }
    >
      <Subsection title="Sideways" lead={<>With <Code>axes=&quot;horizontal&quot;</Code>, nothing wraps: the row is as wide as it needs. It takes a width instead of a height.</>}>
        <Preview
          label="Sideways example"
          code={
            <CodeBlock
              code={`<ScrollArea label="Income by month" axes="horizontal" className="max-w-sm rounded-xl border">
  <ul className="flex gap-3 p-4">{months.map((month) => <Card key={month.name} {...month} />)}</ul>
</ScrollArea>`}
              lang="tsx"
              label="income.tsx"
            />
          }
        >
          <ScrollAreaRowDemo />
        </Preview>
      </Subsection>
      <Subsection title="Both ways" lead={<>With <Code>axes=&quot;both&quot;</Code>, sentences still wrap, and what can&apos;t wrap scrolls sideways: code, a log, a wide drawing.</>}>
        <Preview
          label="Both ways example"
          code={
            <CodeBlock
              code={`<ScrollArea label="Build log" axes="both" className="h-48 max-w-sm rounded-xl border">
  <pre className="p-4 font-mono text-sm">{log}</pre>
</ScrollArea>`}
              lang="tsx"
              label="build-log.tsx"
            />
          }
        >
          <ScrollAreaBothDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
