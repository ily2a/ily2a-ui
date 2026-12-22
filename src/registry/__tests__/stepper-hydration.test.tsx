// @vitest-environment jsdom
import { act, StrictMode, useState, type ReactNode } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { createStepperController, Stepper, StepperItem, StepperList, StepperNext, StepperPanel, StepperPrevious } from "../steps/stepper"
import { setupDom } from "./setup-dom"

setupDom()

const STEPS = ["address", "delivery", "payment"]

function Steps({ children }: { children?: ReactNode }) {
  return (
    <>
      <StepperList>
        {STEPS.map((value) => (
          <StepperItem key={value} value={value} title={value} description={`About ${value}`} />
        ))}
      </StepperList>
      {STEPS.map((value) => (
        <StepperPanel key={value} value={value}>
          Panel {value}
        </StepperPanel>
      ))}
      {children}
    </>
  )
}

function Controlled() {
  const [stepper] = useState(() => createStepperController())
  const [step, setStep] = useState<string | null>(null)
  return (
    <Stepper aria-label="Checkout" controller={stepper} value={step} onValueChange={setStep}>
      <Steps>
        <StepperPrevious />
        <StepperNext />
      </Steps>
    </Stepper>
  )
}

async function hydrate(ui: ReactNode) {
  const errors: string[] = []
  const container = document.createElement("div")
  container.innerHTML = renderToString(ui)
  document.body.append(container)
  await act(async () => {
    hydrateRoot(container, <StrictMode>{ui}</StrictMode>, { onRecoverableError: (error) => errors.push(String(error)) })
  })
  const statuses = [...container.querySelectorAll("[data-slot=stepper-trigger]")].map((el) =>
    el.hasAttribute("data-current") ? "current" : el.hasAttribute("data-complete") ? "complete" : "upcoming",
  )
  container.remove()
  return { errors, statuses }
}

// The browser's first render has to match the server's, or React throws the page away and draws it again.
describe("Stepper in a page rendered on the server", () => {
  it.each<[string, ReactNode]>([
    ["uncontrolled", <Stepper key="ui" aria-label="Checkout"><Steps /></Stepper>],
    ["across, with Back and Next", <Stepper key="ui" aria-label="Checkout"><Steps><StepperPrevious /><StepperNext /></Steps></Stepper>],
    ["down", <Stepper key="ui" aria-label="Setting up" orientation="vertical"><Steps><StepperPrevious /><StepperNext /></Steps></Stepper>],
    ["controlled, with a controller", <Controlled key="ui" />],
  ])("%s hydrates without a mismatch", async (_, ui) => {
    const { errors, statuses } = await hydrate(ui)
    expect(errors).toEqual([])
    expect(statuses).toEqual(["current", "upcoming", "upcoming"])
  })

  it("sends HTML that marks the steps as UI SDK will, done, current and ahead, with the current panel only", () => {
    const html = renderToString(
      <Stepper aria-label="Checkout" defaultValue="delivery">
        <Steps>
          <StepperPrevious />
          <StepperNext />
        </Steps>
      </Stepper>,
    )
    const items = [...html.matchAll(/<li[^>]*>/g)].map((m) => m[0].match(/data-(complete|current|upcoming)/)?.[1])
    expect(items).toEqual(["complete", "current", "upcoming"])
    expect(html).toContain('aria-label="Checkout"')
    expect(html).toContain("Panel <!-- -->delivery")
    expect(html).not.toContain("Panel <!-- -->address")
  })
})
