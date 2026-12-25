// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Chart } from "../chart/chart"
import { setupDom } from "./setup-dom"

const SOURCES = [
  { source: "Search", visits: 4820 },
  { source: "Direct", visits: 2960 },
  { source: "Social", visits: 1740 },
  { source: "Email", visits: 1080 },
  { source: "Referral", visits: 640 },
]
// The panel's real size, and the total's: text-2xl over text-sm, in the middle.
const TIP = { width: 164, height: 90 }
const TOTAL = { width: 84, height: 40 }

setupDom()
// jsdom lays nothing out, so each element says the size it has in a browser.
let plot = { width: 0, height: 0 }
const before: [string, PropertyDescriptor | undefined][] = []
const size = (name: string, get: () => number) => {
  before.push([name, Object.getOwnPropertyDescriptor(HTMLElement.prototype, name)])
  Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get })
}
beforeAll(() => {
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    disconnect() {}
  })
  size("clientWidth", () => plot.width)
  size("clientHeight", () => plot.height)
  size("offsetWidth", () => TIP.width)
  size("offsetHeight", () => TIP.height)
})
afterAll(() => {
  vi.unstubAllGlobals()
  for (const [name, was] of before) {
    if (was) Object.defineProperty(HTMLElement.prototype, name, was)
    else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name]
  }
})
afterEach(cleanup)

// Where the panel stands, slice by slice.
const places = (type: "donut" | "pie", width: number, height: number) => {
  plot = { width, height }
  render(<Chart type={type} aria-label="Visits by source" data={SOURCES} x="source" series={[{ key: "visits", label: "Visits" }]} />)
  const chart = screen.getByRole("slider", { name: "Visits by source" })
  act(() => chart.focus())
  return SOURCES.map((_, index) => {
    if (index) fireEvent.keyDown(chart, { key: "ArrowRight" })
    const tip = chart.querySelector<HTMLElement>(":scope > div[aria-hidden]")!
    // A second number that's 0 is left out of the style.
    const [x, y = 0] = tip.style.transform.match(/-?[\d.]+/g)!.map(Number)
    return { x: x!, y }
  })
}

describe("Chart", () => {
  it.each([
    [214, 230],
    [296, 230],
    [448, 255],
  ])("keeps a donut's total in view beside every slice, at %i by %i", (width, height) => {
    for (const { x, y } of places("donut", width, height)) {
      const across = Math.abs(x + TIP.width / 2 - width / 2) < (TIP.width + TOTAL.width) / 2
      const along = Math.abs(y + TIP.height / 2 - height / 2) < (TIP.height + TOTAL.height) / 2
      expect(across && along, `the panel is on the total at ${x}, ${y}`).toBe(false)
      // And all of it is on the chart.
      expect(x).toBeGreaterThanOrEqual(0)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(x + TIP.width).toBeLessThanOrEqual(width)
      expect(y + TIP.height).toBeLessThanOrEqual(height)
    }
  })

  it("leaves the panel beside its slice where there's room, and in a pie", () => {
    // The first slice's middle is a little above three o'clock.
    expect(places("donut", 448, 255)[0]!.y).toBeCloseTo(54, 0)
    cleanup()
    expect(places("pie", 296, 230)[0]!.y).toBeCloseTo(45, 0)
  })
})
