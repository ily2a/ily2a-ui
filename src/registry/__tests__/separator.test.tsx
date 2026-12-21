// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Separator } from "../separator/separator"

afterEach(cleanup)

describe("Separator", () => {
  it("announces a horizontal line and stays out of the tab order", () => {
    render(
      <section>
        <h2>Hollis Grant</h2>
        <Separator />
        <p>Designs the billing flows.</p>
      </section>,
    )
    const line = screen.getByRole("separator")
    expect(line.getAttribute("aria-orientation")).toBe("horizontal")
    expect(line.getAttribute("data-orientation")).toBe("horizontal")
    expect(line.getAttribute("tabindex")).toBeNull()
    expect(line.className).toContain("bg-(--glass-border)")
  })

  it("announces a vertical line between items in a row", () => {
    render(
      <div>
        <a href="#privacy">Privacy</a>
        <Separator orientation="vertical" />
        <a href="#terms">Terms</a>
      </div>,
    )
    const line = screen.getByRole("separator")
    expect(line.getAttribute("aria-orientation")).toBe("vertical")
    expect(line.getAttribute("data-orientation")).toBe("vertical")
  })

  it("drops out of the accessibility tree when the words already divide the groups", () => {
    render(
      <div>
        <Separator decorative />
        <span>or</span>
        <Separator decorative />
      </div>,
    )
    expect(screen.queryByRole("separator")).toBeNull()
    const lines = document.querySelectorAll("[data-slot=separator]")
    expect(lines).toHaveLength(2)
    for (const line of lines) {
      expect(line.getAttribute("role")).toBe("none")
      expect(line.hasAttribute("aria-orientation")).toBe(false)
      expect(line.getAttribute("data-orientation")).toBe("horizontal")
    }
  })
})
