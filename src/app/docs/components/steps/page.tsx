import type { Metadata } from "next"
import { OnboardingDemo, StepsDemo } from "@/components/demos/steps-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Numbered steps joined by a line, for an install guide or onboarding. Done steps fill the line and tick themselves."

export const metadata: Metadata = { title: "Steps", description: DESCRIPTION }

export default function StepsPage() {
  return (
    <ItemPage
      name="steps"
      title="Steps"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For things people do in order. The Installation page here uses it. For a form split into pages, keep the steps in a Questionnaire or your own flow, and show where they are with this."
      preview={<StepsDemo />}
      previewCode={`<Steps>
  <Step title="Add the registry">
    <p>Name it @ily2a in your components.json, once.</p>
  </Step>
  <Step title="Add a component">
    <p>The source lands in components/ily2a, and its packages install with it.</p>
  </Step>
  <Step title="Make it yours">
    <p>It takes your theme. Change the file as you like: it's yours now.</p>
  </Step>
</Steps>`}
      install="It lands in components/ily2a/steps.tsx. No packages: it's a server component, with no JavaScript of its own."
      usage={`import { Step, Steps } from "@/components/ily2a/steps"

export function DeployGuide() {
  return (
    <Steps>
      <Step title="Push your branch">
        <p>Every push builds a preview with its own address.</p>
      </Step>
      <Step title="Check the preview">
        <p>Open it on a phone too: it's the same build.</p>
      </Step>
      <Step title="Merge">
        <p>The main branch goes live in about a minute.</p>
      </Step>
    </Steps>
  )
}`}
      usageLabel="components/deploy-guide.tsx"
      propsLead="Steps takes the props of an ol, and Step those of an li."
      props={[
        { name: "title", type: "ReactNode", default: "–", description: "The step's title, in a heading." },
        { name: "status", type: '"complete" | "current" | "upcoming"', default: "–", description: "For a flow you go through. A complete step fills its line and ticks itself; the current one is outlined." },
        { name: "level", type: "2 | 3 | 4 | 5 | 6", default: "3", description: "The title's heading level, so it fits your page's outline." },
        { name: "completeLabel", type: "string", default: '"Done"', description: "What screen readers hear before a complete step's title." },
      ]}
      a11y={
        <>
          <li>It&apos;s a numbered list, and each title is a heading, so the steps show in the page&apos;s outline.</li>
          <li>The current step says so, and a complete one starts with Done. The ring and the tick are hidden.</li>
          <li>In Windows High Contrast, a complete step&apos;s ring takes the system&apos;s highlight.</li>
          <li>With reduced motion on, the line fills and the tick shows at once.</li>
        </>
      }
    >
      <Subsection title="Onboarding" lead={<>Give each step a <Code>status</Code>, and move it on as people go.</>}>
        <Preview
          label="Onboarding example"
          code={
            <CodeBlock
              code={`"use client"

import { useState } from "react"
import { Button } from "@/components/ily2a/button"
import { Step, Steps, type StepStatus } from "@/components/ily2a/steps"

export function Onboarding({ steps }: { steps: { title: string; text: string }[] }) {
  const [current, setCurrent] = useState(0)
  const status = (index: number): StepStatus => (index < current ? "complete" : index === current ? "current" : "upcoming")
  return (
    <>
      <Steps aria-label="Setting up">
        {steps.map((step, index) => (
          <Step key={step.title} title={step.title} status={status(index)}>
            <p>{step.text}</p>
          </Step>
        ))}
      </Steps>
      <Button onClick={() => setCurrent((n) => n + 1)}>Next step</Button>
    </>
  )
}`}
              lang="tsx"
              label="components/onboarding.tsx"
            />
          }
        >
          <OnboardingDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
