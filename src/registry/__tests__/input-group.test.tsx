// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "../input-group/input-group"

afterEach(cleanup)

describe("Input group", () => {
  it("keeps the prefix out of the value and focuses the field from it", () => {
    render(
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-label="Site" />
        <InputGroupButton>Copy</InputGroupButton>
      </InputGroup>,
    )
    const field = screen.getByRole("textbox", { name: "Site" })
    fireEvent.change(field, { target: { value: "ily2a.net" } })
    expect((field as HTMLInputElement).value).toBe("ily2a.net")
    fireEvent.click(screen.getByText("https://"))
    expect(document.activeElement).toBe(field)
    expect(screen.getByRole("button", { name: "Copy" }).getAttribute("type")).toBe("button")
  })
})
