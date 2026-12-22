// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Waterfall, type WaterfallData } from "../waterfall/waterfall"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const RUN: WaterfallData = [
  {
    value: "answer",
    label: "Answer",
    start: 0,
    duration: 4200,
    children: [
      { value: "search", label: "Search docs", start: 0, duration: 1100 },
      {
        value: "read",
        label: "Read 3 pages",
        start: 1100,
        duration: 1500,
        children: [{ value: "page-1", label: "page 1", start: 1100, duration: 500 }],
      },
      { value: "write", label: "Write answer", start: 2600, duration: 1600 },
    ],
  },
]

const visibleRows = () => screen.getAllByRole("row").filter((row) => !row.hidden && row.dataset.slot === "waterfall-row")

describe("Waterfall", () => {
  it("is a treegrid named by its label, with each span's name, bar and duration", () => {
    render(<Waterfall aria-label="Answer run" items={RUN} defaultExpanded={["answer"]} />)
    const grid = screen.getByRole("treegrid", { name: "Answer run" })
    for (const name of ["Step", "Timeline", "Duration"]) within(grid).getByRole("columnheader", { name })
    expect(visibleRows().map((row) => within(row).getByRole("rowheader").textContent)).toEqual([
      "Answer",
      "Search docs",
      "Read 3 pages",
      "Write answer",
    ])
    const search = visibleRows()[1]!
    const [bar, duration] = within(search).getAllByRole("gridcell")
    expect(bar!.ariaLabel).toBe("Starts at 0 ms, lasts 1.1 sec")
    expect(duration!.textContent).toBe("1.1 sec")
    // Its bar takes a quarter of the 4.2 seconds, from the start.
    expect(search.style.getPropertyValue("--waterfall-size")).toBe("26.1905%")
  })

  it("opens a step from its chevron, and a click on a row picks it", async () => {
    const onValueChange = vi.fn()
    render(<Waterfall aria-label="Answer run" items={RUN} defaultExpanded={["answer"]} onValueChange={onValueChange} />)
    const names = () => visibleRows().map((row) => within(row).getByRole("rowheader").textContent)
    expect(names()).not.toContain("page 1")
    const read = visibleRows()[2]!
    await act(async () => fireEvent.click(read.querySelector('[data-slot="waterfall-indicator"]')!))
    expect(read.getAttribute("aria-expanded")).toBe("true")
    expect(names()).toContain("page 1")

    await act(async () => fireEvent.click(within(read).getAllByRole("gridcell")[0]!))
    expect(onValueChange.mock.lastCall?.[0]).toBe("read")
    expect(read.getAttribute("aria-selected")).toBe("true")
  })

  it("writes its times in English on the server, as UI SDK does, so the first render matches", () => {
    document.documentElement.lang = "fr"
    try {
      const html = renderToString(<Waterfall aria-label="Answer run" items={RUN} />)
      expect(html).toContain("4.2 sec")
    } finally {
      document.documentElement.lang = ""
    }
  })
})
