import type { Metadata } from "next"
import { FailingProgressDemo, ProgressBarDemo, SetupProgress } from "@/components/demos/progress-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Progress } from "@/registry/progress/progress"

const DESCRIPTION = "A bar for how far a task has come. Its number turns into a tick at the end."

export const metadata: Metadata = { title: "Progress", description: DESCRIPTION }

export default function ProgressPage() {
  return (
    <ItemPage
      name="progress"
      title="Progress"
      description={DESCRIPTION}
      lead="For a task long enough to watch. For a short one, or one inside a button, use the Spinner, and for how much of something is used, the Meter."
      preview={<ProgressBarDemo />}
      previewCode={`<Progress label="Exporting video" value={value} />`}
      install="It lands in components/ily2a/progress.tsx and installs UI SDK and Motion for you."
      usage={`import { Progress } from "@/components/ily2a/progress"

export function Export({ percent }: { percent: number }) {
  return <Progress label="Exporting video" value={percent} />
}`}
      usageLabel="components/export.tsx"
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "What's under way. Without one, pass aria-label." },
        { name: "value", type: "number | null", default: "null", description: "How far it has come. The bar eases forward to it, and jumps back for a smaller one, like a reset. null means nobody knows, and a light crosses the track." },
        { name: "min, max", type: "number", default: "0, 100", description: "Where it starts and ends." },
        { name: "error", type: "ReactNode", default: "–", description: "It stopped: the bar turns red where it is, and this says why." },
        { name: "format", type: "Intl.NumberFormatOptions | (value) => string", default: "percent", description: "How the number reads." },
        { name: "getValueLabel", type: "(value, details) => string", default: "–", description: 'What screen readers hear for the number, when it says too little, like "3 of 12 files".' },
        { name: "className", type: "string", default: "–", description: "Its width, like max-w-80. It fills its container." },
      ]}
      a11y={
        <>
          <li>It&apos;s a progress bar named by its label, and it reads its value.</li>
          <li>An error is announced when it appears. Say what happened: red alone isn&apos;t enough.</li>
          <li>With reduced motion on, the bar jumps to each value, the tick is just there, and the light stops: the whole bar is faintly lit instead.</li>
        </>
      }
    >
      <Subsection title="When it fails" lead="Keep the value where it stopped and set an error. Clear it to carry on.">
        <Preview
          label="When it fails example"
          code={
            <CodeBlock
              code={`<Progress
  label="Backing up"
  value={value}
  error={failed && "The connection dropped. Nothing is lost."}
/>`}
              lang="tsx"
              label="backup.tsx"
            />
          }
        >
          <FailingProgressDemo />
        </Preview>
      </Subsection>
      <Subsection title="When nobody knows" lead="Leave the value out. As soon as you have one, the light turns into the bar.">
        <Preview label="When nobody knows example" code={<CodeBlock code={`<Progress label="Connecting" />`} lang="tsx" label="connecting.tsx" />}>
          <Progress label="Connecting" className="max-w-80" />
        </Preview>
      </Subsection>
      <Subsection title="Other numbers" lead="Any unit, or your own words.">
        <Preview
          label="Other numbers example"
          className="flex-col gap-8"
          code={
            <CodeBlock
              code={`<Progress
  label="Download"
  value={120}
  max={250}
  format={{ style: "unit", unit: "megabyte" }}
/>
<Progress
  label="Account setup"
  value={3}
  max={5}
  format={(step) => \`Step \${step} of 5\`}
/>`}
              lang="tsx"
              label="formats.tsx"
            />
          }
        >
          <Progress label="Download" value={120} max={250} format={{ style: "unit", unit: "megabyte" }} className="max-w-80" />
          <SetupProgress />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
