// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import type { FormEvent } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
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

  it("submits the form when you ask it to", () => {
    const sent = vi.fn((event: FormEvent) => event.preventDefault())
    render(<form onSubmit={sent}><InputGroup><InputGroupInput aria-label="Code" /><InputGroupButton type="submit">Apply</InputGroupButton></InputGroup></form>)
    fireEvent.click(screen.getByRole("button", { name: "Apply" }))
    expect(sent).toHaveBeenCalledOnce()
  })

  it("gets as narrow as its place, and follows the reading direction", () => {
    render(<InputGroup><InputGroupInput aria-label="Site" /><InputGroupButton>Check</InputGroupButton></InputGroup>)
    const field = screen.getByRole("textbox"), button = screen.getByRole("button")
    // Without w-full, a text field is never narrower than the browser's 20 letters in a box that shrinks to fit.
    expect(field.className.split(" ")).toEqual(expect.arrayContaining(["w-full", "min-w-0", "flex-1"]))
    expect(button.className.split(" ")).toContain("border-s")
    expect(field.className + button.className).not.toMatch(/\b(?:pl|pr|border-l|border-r)(?:-|\b)/)
  })
})
