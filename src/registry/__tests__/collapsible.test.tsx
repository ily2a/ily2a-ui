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

  it("keeps what was typed in a closed panel with keepMounted, out of reach until it opens", () => {
    render(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>Show the note</CollapsibleTrigger>
        <CollapsiblePanel keepMounted><input aria-label="Note" /></CollapsiblePanel>
      </Collapsible>,
    )
    const note = screen.getByRole<HTMLInputElement>("textbox", { name: "Note" })
    fireEvent.change(note, { target: { value: "Call back" } })
    const trigger = screen.getByRole("button", { name: "Show the note" })
    fireEvent.click(trigger)
    expect(note.isConnected).toBe(true)
    expect(screen.queryByRole("textbox", { name: "Note" })).toBeNull()
    fireEvent.click(trigger)
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Note" }).value).toBe("Call back")
  })

  it("stays shut when it's disabled", () => {
    render(<Collapsible disabled><CollapsibleTrigger>Show the files</CollapsibleTrigger><CollapsiblePanel>The files.</CollapsiblePanel></Collapsible>)
    fireEvent.click(screen.getByRole("button", { name: "Show the files" }))
    expect(screen.queryByText("The files.")).toBeNull()
  })
})
