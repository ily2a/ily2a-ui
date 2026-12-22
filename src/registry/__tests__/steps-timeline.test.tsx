// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Stepper, StepperItem, StepperList, StepperNext, StepperPanel, StepperPrevious } from "../steps/stepper"
import { Step, Steps } from "../steps/steps"
import { Timeline, TimelineConnector, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "../timeline/timeline"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

describe("Steps", () => {
  it("is a numbered list of titled steps, for a guide", () => {
    render(
      <Steps>
        <Step title="Add the registry"><p>Once.</p></Step>
        <Step title="Add a component" level={4} />
      </Steps>,
    )
    const list = screen.getByRole("list")
    expect(list.tagName).toBe("OL")
    expect(within(list).getAllByRole("listitem")).toHaveLength(2)
    expect(screen.getByRole("heading", { level: 3, name: "Add the registry" })).toBeTruthy()
    expect(screen.getByRole("heading", { level: 4, name: "Add a component" })).toBeTruthy()
    expect(document.querySelector("[aria-current]")).toBeNull()
  })

  it("says which step is done and which is yours, in a flow", () => {
    render(
      <Steps aria-label="Setting up">
        <Step title="Create your workspace" status="complete" completeLabel="Fait" />
        <Step title="Invite your team" status="current" />
        <Step title="Connect your calendar" status="upcoming" />
      </Steps>,
    )
    const [done, current, next] = within(screen.getByRole("list", { name: "Setting up" })).getAllByRole("listitem")
    expect(within(done!).getByRole("heading").textContent).toBe("Fait: Create your workspace")
    expect(current!.getAttribute("aria-current")).toBe("step")
    expect(next!.getAttribute("data-status")).toBe("upcoming")
    for (const decoration of done!.querySelectorAll(":scope > span")) expect(decoration.getAttribute("aria-hidden")).toBe("true")
  })

  it("runs across, and marks each step the way the Stepper does, for the parts they share", () => {
    render(
      <Steps orientation="horizontal" aria-label="Setting up">
        <Step title="Account" status="complete" />
        <Step title="Workspace" status="current" />
      </Steps>,
    )
    const list = screen.getByRole("list", { name: "Setting up" })
    expect(list.getAttribute("data-orientation")).toBe("horizontal")
    const [done, current] = within(list).getAllByRole("listitem")
    expect(done!.hasAttribute("data-complete")).toBe(true)
    expect(current!.hasAttribute("data-current")).toBe(true)
    expect(current!.hasAttribute("data-complete")).toBe(false)
  })
})

describe("Stepper", () => {
  const checkout = (orientation?: "horizontal" | "vertical") =>
    render(
      <Stepper aria-label="Checkout" orientation={orientation}>
        <StepperList>
          <StepperItem value="address" title="Address" description="Where it goes" />
          <StepperItem value="delivery" title="Delivery" />
          <StepperItem value="payment" title="Payment" />
        </StepperList>
        <StepperPanel value="address">Your address.</StepperPanel>
        <StepperPanel value="delivery">How fast.</StepperPanel>
        <StepperPanel value="payment">How you pay.</StepperPanel>
        <StepperPrevious />
        <StepperNext />
      </Stepper>,
    )
  // jsdom has no CSS, so the Done that only a done step shows is in every name here. The browser check covers it.
  const step = (name: string) => screen.getByRole("button", { name: new RegExp(`${name}$`) })

  it("is a group of steps that are buttons, the first one current with its panel", () => {
    checkout()
    const group = screen.getByRole("group", { name: "Checkout" })
    expect(group.getAttribute("data-orientation")).toBe("horizontal")
    expect(within(group).getByRole("list")).toBeTruthy()
    expect(step("Address").getAttribute("aria-current")).toBe("step")
    expect(screen.getByText("Your address.")).toBeTruthy()
    expect(screen.queryByText("How fast.")).toBeNull()
  })

  it("moves on with Next, keeps a step further ahead out of reach, and Back off at the start", () => {
    checkout()
    const back = screen.getByRole("button", { name: "Back" })
    expect(back.getAttribute("aria-disabled")).toBe("true")
    expect(step("Payment").getAttribute("aria-disabled")).toBe("true")
    fireEvent.click(screen.getByRole("button", { name: "Next" }))
    expect(step("Delivery").getAttribute("aria-current")).toBe("step")
    expect(screen.getByText("How fast.")).toBeTruthy()
    expect(step("Address").closest("li")!.hasAttribute("data-complete")).toBe(true)
    expect(back.getAttribute("aria-disabled")).not.toBe("true")
  })

  it("goes back to a step behind when you press it", () => {
    checkout()
    fireEvent.click(screen.getByRole("button", { name: "Next" }))
    fireEvent.click(step("Address"))
    expect(step("Address").getAttribute("aria-current")).toBe("step")
    expect(screen.getByText("Your address.")).toBeTruthy()
  })

  it("runs down when it's vertical", () => {
    checkout("vertical")
    expect(screen.getByRole("group", { name: "Checkout" }).getAttribute("data-orientation")).toBe("vertical")
    expect(screen.getByRole("list").getAttribute("data-orientation")).toBe("vertical")
  })
})

describe("Timeline", () => {
  it("is a list of events with machine-readable dates, and marks the current one", () => {
    render(
      <Timeline aria-label="Order 4821">
        <TimelineItem value="placed" status="complete">
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>Order placed</TimelineTitle>
          <TimelineTime dateTime="2026-12-14">14 Dec</TimelineTime>
        </TimelineItem>
        <TimelineItem value="shipped" status="current">
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>On its way</TimelineTitle>
          <TimelineTime dateTime="2026-12-16">16 Dec</TimelineTime>
        </TimelineItem>
      </Timeline>,
    )
    const events = within(screen.getByRole("list", { name: "Order 4821" })).getAllByRole("listitem")
    expect(events).toHaveLength(2)
    expect(events[1]!.getAttribute("aria-current")).toBe("step")
    expect(events[0]!.hasAttribute("data-complete")).toBe(true)
    const time = events[0]!.querySelector("time")!
    expect([time.dateTime, time.textContent]).toEqual(["2026-12-14", "14 Dec"])
  })
})
