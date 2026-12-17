import type { Metadata } from "next"
import { TraceDemo } from "@/components/demos/chat-parts-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { PropsTable } from "@/components/docs/props-table"
import { Trace, TraceStep } from "@/registry/trace/trace"

const DESCRIPTION = "What an assistant did before it answered. A light moves down the steps, then they fold into one line."

export const metadata: Metadata = { title: "Trace", description: DESCRIPTION }

export default function TracePage() {
  return (
    <ItemPage
      name="trace"
      title="Trace"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For thoughts, searches and tools. It's open while it works and folds when it's done, unless somebody opened or closed it themselves."
      preview={<TraceDemo />}
      previewCode={`<Trace title="Looking it up…" running>
  <TraceStep title="Searched the docs" description="12 pages" />
  <TraceStep title="Read the three closest" status="running" />
  <TraceStep title="Checked the examples" status="pending" />
</Trace>`}
      install="It lands in components/ily2a/trace.tsx and installs UI SDK for you."
      usage={`import { Trace, TraceStep } from "@/components/ily2a/trace"

export function Lookup({ running }: { running: boolean }) {
  return (
    <Trace title={running ? "Looking it up…" : "Searched the docs"} running={running}>
      <TraceStep title="Searched the docs" status={running ? "running" : "done"} />
    </Trace>
  )
}`}
      usageLabel="components/lookup.tsx"
      propsLead="The Trace's props. It also takes UI SDK's, like onOpenChangeComplete."
      props={[
        { name: "title", type: "ReactNode", default: "–", description: "What it's doing, then what it did." },
        { name: "running", type: "boolean", default: "false", description: "Still at work. The steps are open meanwhile." },
        { name: "open, defaultOpen, onOpenChange", type: "boolean, boolean, (open) => void", default: "–", description: "Open or folded, if you want to decide." },
        { name: "children", type: "ReactNode", default: "–", description: "The steps." },
      ]}
      a11y={
        <>
          <li>The title is a button that says whether the steps are open. They&apos;re a numbered list.</li>
          <li>Each step says its state after its title: running, done, failed.</li>
          <li>Inside a Message, the steps aren&apos;t read out as they come. The answer is, when it ends.</li>
          <li>With reduced motion on, the light jumps from step to step and holds still, and the ticks are just there.</li>
        </>
      }
    >
      <Subsection title="A step's props" lead="TraceStep also takes everything an li does.">
        <PropsTable
          rows={[
            { name: "title", type: "ReactNode", default: "–", description: "What this step does, in a few words." },
            { name: "status", type: '"pending" | "running" | "done" | "error"', default: '"done"', description: "Where it is." },
            { name: "description", type: "ReactNode", default: "–", description: "What it found, or why it failed." },
            { name: "children", type: "ReactNode", default: "–", description: "The rest, like a tool's input. It opens from the title." },
            { name: "statusLabel", type: "string", default: "from status", description: "What screen readers hear after the title." },
          ]}
        />
      </Subsection>
      <Subsection title="Tools, and one that failed" lead="Put a tool's input or output inside its step. It stays folded until somebody asks.">
        <Preview
          label="Tools example"
          className="justify-start"
          code={
            <CodeBlock
              code={`<Trace title="Used 2 tools" defaultOpen>
  <TraceStep title="Searched the orders" description="1 result">
    <code>{'{ "email": "mia@example.com" }'}</code>
  </TraceStep>
  <TraceStep
    title="Opened the invoice"
    status="error"
    description="The file isn't there any more."
  />
</Trace>`}
              lang="tsx"
              label="tools.tsx"
            />
          }
        >
          <Trace title="Used 2 tools" defaultOpen>
            <TraceStep title="Searched the orders" description="1 result">
              <code className="text-inline-code">{'{ "email": "mia@example.com" }'}</code>
            </TraceStep>
            <TraceStep title="Opened the invoice" status="error" description="The file isn't there any more." />
          </Trace>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
