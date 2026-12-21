// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import path from "node:path"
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

  it("stacks", () => {
    render(<ButtonGroup orientation="vertical" aria-label="Invoice"><Button variant="surface">Copy</Button></ButtonGroup>)
    expect(screen.getByRole("group", { name: "Invoice" }).getAttribute("data-orientation")).toBe("vertical")
  })

  // A brighter line here once looked like a glitch: beside bordered buttons the join is theirs, as anywhere else.
  it("lets bordered buttons meet beside a separator as they do anywhere else", () => {
    render(<ButtonGroup aria-label="Invoice"><Button variant="surface">Copy</Button><ButtonGroupSeparator /><Button variant="surface">Delete</Button></ButtonGroup>)
    const group = screen.getByRole("group")
    expect(screen.getByRole("button", { name: "Copy" }).matches("[class~=border]")).toBe(true)
    for (const rule of ["[&>[class~=border]+[data-slot=button-group-separator]]:hidden", "horizontal]:[&>[class~=border]+[data-slot=button-group-separator]+*]:-ms-px", "vertical]:[&>[class~=border]+[data-slot=button-group-separator]+*]:-mt-px"]) {
      expect(group.className).toContain(rule)
    }
    expect(group.className).not.toMatch(/border-[es]-0|border-[tb]-0/)
    // Side by side, the classes that round the ends follow the reading direction.
    expect(group.className).not.toMatch(/-(?:ml|mr)-px|rounded-[lr]-none/)
  })

  it("draws the line between buttons with no edge, in the colour bordered ones use at rest", () => {
    const button = readFileSync(path.join(process.cwd(), "src/registry/button/button.tsx"), "utf8")
    const [, rest, hover] = /surface: "border border-\(--([\w-]+)\)[^"]*hover:border-\(--([\w-]+)\)/.exec(button) ?? []
    expect(rest).toBeTruthy()
    render(<ButtonGroup aria-label="Save"><Button>Save</Button><ButtonGroupSeparator /><Button>Save as</Button></ButtonGroup>)
    expect(screen.getByRole("button", { name: "Save" }).matches("[class~=border]")).toBe(false)
    const line = screen.getByRole("group").querySelector("[data-slot=button-group-separator]")!
    expect(line.className).toContain(`bg-(--${rest})`)
    expect(line.className).not.toContain(`--${hover}`)
  })
})
