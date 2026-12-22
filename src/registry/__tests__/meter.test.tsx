// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Meter } from "../meter/meter"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

describe("Meter", () => {
  it("reads its value within the range, named by its label", () => {
    render(<Meter label="Storage" value={6.8} max={10} format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 1 }} />)
    const meter = screen.getByRole("meter", { name: "Storage" })
    expect(meter.getAttribute("aria-valuenow")).toBe("6.8")
    expect(meter.getAttribute("aria-valuemax")).toBe("10")
    expect(meter.textContent).toContain("6.8 GB")
    expect(meter.hasAttribute("data-high")).toBe(false)
  })

  it("turns the destructive colour from its high value up", () => {
    const { rerender } = render(<Meter label="Seats" value={4} max={5} high={5} />)
    const fill = () => screen.getByRole("meter", { name: "Seats" }).querySelector("[class*=translate-x]")!
    expect(fill().className).toContain("bg-primary")
    rerender(<Meter label="Seats" value={5} max={5} high={5} />)
    expect(screen.getByRole("meter", { name: "Seats" }).hasAttribute("data-high")).toBe(true)
    expect(fill().className).toContain("bg-destructive")
  })
})
