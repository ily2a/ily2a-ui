"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { Step, Steps, type StepStatus } from "@/registry/steps/steps"
import { createStepperController, Stepper, StepperItem, StepperList, StepperNext, StepperPanel, StepperPrevious } from "@/registry/steps/stepper"

export function StepsDemo() {
  return (
    <Steps className="w-full max-w-md">
      <Step title="Add the registry">
        <p>Name it @ily2a in your components.json, once.</p>
      </Step>
      <Step title="Add a component">
        <p>The source lands in components/ily2a, and its packages install with it.</p>
      </Step>
      <Step title="Make it yours">
        <p>It takes your theme. Change the file as you like: it&apos;s yours now.</p>
      </Step>
    </Steps>
  )
}

const ONBOARDING = [
  { title: "Create your workspace", text: "A name and a picture, so your team knows it's theirs." },
  { title: "Invite your team", text: "They get an email with a link that lasts a week." },
  { title: "Connect your calendar", text: "Meetings show up beside the work they're about." },
]

export function OnboardingDemo() {
  const [current, setCurrent] = useState(1)
  const status = (index: number): StepStatus => (index < current ? "complete" : index === current ? "current" : "upcoming")
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Steps aria-label="Setting up">
        {ONBOARDING.map((step, index) => (
          <Step key={step.title} title={step.title} status={status(index)}>
            <p>{step.text}</p>
          </Step>
        ))}
      </Steps>
      <div className="flex gap-3">
        <Button variant="glass" size="sm" disabled={current === 0} onClick={() => setCurrent((n) => n - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={current === ONBOARDING.length} onClick={() => setCurrent((n) => n + 1)}>
          {current >= ONBOARDING.length - 1 ? "Finish" : "Next step"}
        </Button>
      </div>
    </div>
  )
}

export function AcrossDemo() {
  return (
    <Steps orientation="horizontal" aria-label="Setting up" className="w-full max-w-xl">
      <Step title="Account" status="complete">
        <p>Your name and email.</p>
      </Step>
      <Step title="Workspace" status="current">
        <p>A name and a picture.</p>
      </Step>
      <Step title="Team" status="upcoming">
        <p>Who you work with.</p>
      </Step>
    </Steps>
  )
}

const CHECKOUT = [
  { value: "address", title: "Address", description: "Where it goes", text: "Your name, and the address it ships to." },
  { value: "delivery", title: "Delivery", description: "How fast", text: "Standard in three days, or express tomorrow." },
  { value: "payment", title: "Payment", description: "How you pay", text: "A card, or pay when it arrives." },
  { value: "review", title: "Review", description: "Check, then order", text: "Everything on one page before you order." },
]

export function StepperDemo() {
  const [stepper] = useState(() => createStepperController())
  const [step, setStep] = useState<string | null>(CHECKOUT[0]!.value)
  const [status, setStatus] = useState("")
  const last = step === CHECKOUT[CHECKOUT.length - 1]!.value
  return (
    <Stepper
      aria-label="Checkout"
      controller={stepper}
      value={step}
      onValueChange={(next) => {
        setStep(next)
        setStatus("")
      }}
      className="max-w-xl"
    >
      <StepperList>
        {CHECKOUT.map((each) => (
          <StepperItem key={each.value} value={each.value} title={each.title} description={each.description} />
        ))}
      </StepperList>
      {CHECKOUT.map((each) => (
        <StepperPanel key={each.value} value={each.value} className="text-sm leading-normal text-muted-foreground">
          {each.text}
        </StepperPanel>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <StepperPrevious />
        {/* One button that turns into the last step's, so focus stays on it. */}
        <Button size="sm" onClick={() => (last ? setStatus("Ordered. Nothing was sent: it's a demo.") : stepper.next())}>
          {last ? "Place order" : "Next"}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {status}
        </p>
      </div>
    </Stepper>
  )
}

const SETUP = [
  { value: "profile", title: "Profile", description: "Your name and picture", text: "How your team sees you." },
  { value: "workspace", title: "Workspace", description: "Its name and address", text: "Where your team's work lives." },
  { value: "invite", title: "Invite", description: "Who you work with", text: "They get an email with a link that lasts a week." },
]

export function SideStepperDemo() {
  return (
    <Stepper aria-label="Setting up" orientation="vertical" className="max-w-xl">
      <StepperList>
        {SETUP.map((each) => (
          <StepperItem key={each.value} value={each.value} title={each.title} description={each.description} />
        ))}
      </StepperList>
      {SETUP.map((each) => (
        <StepperPanel key={each.value} value={each.value} className="text-sm leading-normal text-muted-foreground">
          {each.text}
        </StepperPanel>
      ))}
      <div className="flex gap-3">
        <StepperPrevious />
        <StepperNext />
      </div>
    </Stepper>
  )
}
