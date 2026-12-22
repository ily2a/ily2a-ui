// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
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
