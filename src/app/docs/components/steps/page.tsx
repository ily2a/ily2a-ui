import type { Metadata } from "next"
import { AcrossDemo, OnboardingDemo, SideStepperDemo, StepperDemo, StepsDemo } from "@/components/demos/steps-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { PropsTable } from "@/components/docs/props-table"

const DESCRIPTION =
  "Numbered steps joined by a line, down the page or across it. Done steps fill the line and tick themselves. In a Stepper, each step is a button you move between."

export const metadata: Metadata = { title: "Steps", description: DESCRIPTION }

export default function StepsPage() {
  return (
    <ItemPage
      name="steps"
      title="Steps"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="Steps is for things people do in order, like a guide: the Installation page here uses it. The Stepper is for a task split into steps, like a checkout, where people move back and forth between them. For things that happen on dates, use the Timeline."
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
      install="It lands in components/ily2a/steps.tsx, with stepper.tsx for the Stepper, which brings the ily2a Button. Steps itself is a server component, with no JavaScript of its own."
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
        { name: "orientation", type: '"vertical" | "horizontal"', default: '"vertical"', description: "On Steps. Down the page, or across it for three or four short titles." },
        { name: "title", type: "ReactNode", default: "–", description: "The step's title, in a heading." },
        { name: "status", type: '"complete" | "current" | "upcoming"', default: "–", description: "For a flow you go through. A complete step fills its line and ticks itself; the current one is outlined." },
        { name: "level", type: "2 | 3 | 4 | 5 | 6", default: "3", description: "The title's heading level, so it fits your page's outline." },
        { name: "completeLabel", type: "string", default: '"Done"', description: "What screen readers hear before a complete step's title." },
      ]}
      a11y={
        <>
          <li>Steps is a numbered list, and each title is a heading, so the steps show in the page&apos;s outline.</li>
          <li>The current step says so, and a complete one starts with Done. The ring and the tick are hidden.</li>
          <li>
            The Stepper is a group named by its <Code>aria-label</Code>, with its steps as buttons and one tab stop. The arrow keys move between them, Enter or Space picks one, and the current one says so.
          </li>
          <li>A step further ahead is marked off but stays in the tab order, so people still hear what&apos;s coming. A done step starts with Done.</li>
          <li>Back and Next are marked off at either end and stay focusable, so pressing one never drops your place.</li>
          <li>In Windows High Contrast, a complete step&apos;s ring takes the system&apos;s highlight.</li>
          <li>With reduced motion on, the line fills and the tick shows at once.</li>
        </>
      }
    >
      <Subsection title="Across" lead={<>Set <Code>orientation=&quot;horizontal&quot;</Code> for a row of three or four, with short titles.</>}>
        <Preview
          label="Steps across"
          code={
            <CodeBlock
              code={`<Steps orientation="horizontal" aria-label="Setting up">
  <Step title="Account" status="complete">
    <p>Your name and email.</p>
  </Step>
  <Step title="Workspace" status="current">
    <p>A name and a picture.</p>
  </Step>
  <Step title="Team" status="upcoming">
    <p>Who you work with.</p>
  </Step>
</Steps>`}
              lang="tsx"
              label="components/setup-steps.tsx"
            />
          }
        >
          <AcrossDemo />
        </Preview>
      </Subsection>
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
      <Subsection
        title="Stepper"
        lead={
          <>
            Each step is a button, and the current one&apos;s <Code>StepperPanel</Code> shows under them. People reach the steps behind them and the next one, not further. To finish on the last step, give the Stepper a controller and use one button of your own, so focus stays on it.
          </>
        }
      >
        <Preview
          label="Stepper example"
          code={
            <CodeBlock
              code={`"use client"

import { useState } from "react"
import { Button } from "@/components/ily2a/button"
import { createStepperController, Stepper, StepperItem, StepperList, StepperPanel, StepperPrevious } from "@/components/ily2a/stepper"

const STEPS = [
  { value: "address", title: "Address", description: "Where it goes" },
  { value: "delivery", title: "Delivery", description: "How fast" },
  { value: "payment", title: "Payment", description: "How you pay" },
  { value: "review", title: "Review", description: "Check, then order" },
]

export function Checkout({ onOrder }: { onOrder: () => void }) {
  const [stepper] = useState(() => createStepperController())
  const [step, setStep] = useState<string | null>("address")
  const last = step === "review"
  return (
    <Stepper aria-label="Checkout" controller={stepper} value={step} onValueChange={setStep}>
      <StepperList>
        {STEPS.map((each) => (
          <StepperItem key={each.value} value={each.value} title={each.title} description={each.description} />
        ))}
      </StepperList>
      <StepperPanel value="address">…</StepperPanel>
      <StepperPanel value="delivery">…</StepperPanel>
      <StepperPanel value="payment">…</StepperPanel>
      <StepperPanel value="review">…</StepperPanel>
      <div className="flex gap-3">
        <StepperPrevious />
        <Button size="sm" onClick={() => (last ? onOrder() : stepper.next())}>
          {last ? "Place order" : "Next"}
        </Button>
      </div>
    </Stepper>
  )
}`}
              lang="tsx"
              label="components/checkout.tsx"
            />
          }
        >
          <StepperDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="Stepper, down the side"
        lead={
          <>
            With <Code>orientation=&quot;vertical&quot;</Code> the steps run down, with the panel beside them once there&apos;s room, and under them in a narrow space. Up and Down move between them. <Code>StepperNext</Code> is marked off at the last step.
          </>
        }
      >
        <Preview
          label="Vertical stepper example"
          code={
            <CodeBlock
              code={`<Stepper aria-label="Setting up" orientation="vertical">
  <StepperList>
    <StepperItem value="profile" title="Profile" description="Your name and picture" />
    <StepperItem value="workspace" title="Workspace" description="Its name and address" />
    <StepperItem value="invite" title="Invite" description="Who you work with" />
  </StepperList>
  <StepperPanel value="profile">…</StepperPanel>
  <StepperPanel value="workspace">…</StepperPanel>
  <StepperPanel value="invite">…</StepperPanel>
  <div className="flex gap-3">
    <StepperPrevious />
    <StepperNext />
  </div>
</Stepper>`}
              lang="tsx"
              label="components/setup.tsx"
            />
          }
        >
          <SideStepperDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="The Stepper's props"
        lead={
          <>
            Stepper takes UI SDK&apos;s props too, such as <Code>linear</Code>, <Code>loop</Code>, and <Code>controller</Code>. Put Back and Next after the list.
          </>
        }
      >
        <PropsTable
          rows={[
            { name: "aria-label", type: "string", default: "–", description: "On Stepper. What the steps are for, like Checkout." },
            { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "On Stepper. Across, with the panel under the steps, or down, with it beside them." },
            { name: "value / defaultValue", type: "string | null", default: "the first step", description: "On Stepper. The current step. onValueChange can cancel a move, to keep people on a step until it's right." },
            { name: "value", type: "string", default: "–", description: "On StepperItem and StepperPanel. Names the step, and the panel that goes with it." },
            { name: "title", type: "ReactNode", default: "–", description: "On StepperItem. The step's name, which its button takes." },
            { name: "description", type: "ReactNode", default: "–", description: "On StepperItem. A few words under the title, read after it." },
            { name: "completed", type: "boolean", default: "false", description: "On StepperItem. Marks a step ahead as done, so people can jump past it." },
            { name: "disabled", type: "boolean", default: "false", description: "On StepperItem. Keeps a step out of reach." },
            { name: "keepMounted", type: "boolean", default: "false", description: "On StepperPanel. Keeps it in the page while hidden, so what people typed stays." },
            { name: "variant / size", type: "ButtonProps", default: '"glass" / "primary", "sm"', description: "On StepperPrevious and StepperNext, which are the ily2a Button." },
          ]}
        />
      </Subsection>
    </ItemPage>
  )
}
