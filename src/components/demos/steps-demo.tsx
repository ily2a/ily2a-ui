"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { Step, Steps, type StepStatus } from "@/registry/steps/steps"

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
