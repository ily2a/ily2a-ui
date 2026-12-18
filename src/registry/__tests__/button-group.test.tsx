// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Button } from "../button/button"
import { ButtonGroup, ButtonGroupSeparator } from "../button-group/button-group"

afterEach(cleanup)

describe("Button group", () => {
  it("keeps each action and hides the line between them", () => {
    render(
      <ButtonGroup aria-label="Invoice">
        <Button variant="surface">Copy</Button>
        <ButtonGroupSeparator />
        <Button variant="surface">Delete</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "Invoice" })
    expect(group.getAttribute("data-orientation")).toBe("horizontal")
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Delete" })).toBeTruthy()
    expect(group.querySelector("[data-slot=button-group-separator]")?.getAttribute("aria-hidden")).toBe("true")
  })
})
