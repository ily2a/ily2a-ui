// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../collapsible/collapsible"

afterEach(cleanup)

describe("Collapsible", () => {
  it("opens the panel from its trigger", () => {
    render(
      <Collapsible>
        <CollapsibleTrigger>Show the files</CollapsibleTrigger>
        <CollapsiblePanel>The files land in your project.</CollapsiblePanel>
      </Collapsible>,
    )
    const trigger = screen.getByRole("button", { name: "Show the files" })
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByText("The files land in your project.")).toBeNull()
    fireEvent.click(trigger)
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByText("The files land in your project.")).toBeTruthy()
    expect(trigger.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true")
  })
})
