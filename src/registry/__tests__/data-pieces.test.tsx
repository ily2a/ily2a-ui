// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Chart } from "../chart/chart"
import { DataTable, type DataTableColumn } from "../data-table/data-table"
import { Resizable, ResizableHandle, ResizablePanel } from "../resizable/resizable"
import { setupDom } from "./setup-dom"

setupDom()
beforeAll(() => {
  globalThis.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  } as unknown as typeof IntersectionObserver
})
afterEach(cleanup)

describe("Resizable", () => {
  it("makes each handle a named separator that the arrow keys move", async () => {
    const onLayoutChange = vi.fn()
    render(
      <Resizable onLayoutChange={onLayoutChange} className="h-40">
        <ResizablePanel defaultSize={30} minSize={20}>Files</ResizablePanel>
        <ResizableHandle aria-label="Resize files" grip />
        <ResizablePanel>Editor</ResizablePanel>
      </Resizable>,
    )
    const handle = screen.getByRole("separator", { name: "Resize files" })
    // UI SDK writes the handle's value once the panels have mounted.
    await act(async () => {})
    expect(handle.getAttribute("aria-valuenow")).toBe("30")
    await act(async () => void fireEvent.keyDown(handle, { key: "ArrowRight" }))
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThan(30)
    // A key press eases the panels there; a drag would follow the pointer as it is.
    expect(onLayoutChange.mock.lastCall?.[1].reason).toBe("step-key")
    expect(handle.closest("[data-slot=resizable]")?.hasAttribute("data-easing")).toBe(true)
  })
})

type Invoice = { id: string; client: string; status: string; amount: number }
const INVOICES: Invoice[] = [
  { id: "1042", client: "Atelier", status: "Open", amount: 1240 },
  { id: "1043", client: "Northwind", status: "Paid", amount: 860 },
  { id: "1044", client: "Café Lumen", status: "Overdue", amount: 2180 },
]
const COLUMNS: DataTableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", sortable: true },
  { key: "client", header: "Client", sortable: true },
  { key: "amount", header: "Amount", sortable: true, align: "end", cell: (row) => `€${row.amount}` },
]
const bodyRows = () => within(screen.getAllByRole("rowgroup")[1]!).getAllByRole("row")
const type = (field: HTMLElement, value: string) =>
  act(async () => {
    field.focus()
    fireEvent.input(field, { target: { value } })
  })
const firstCells = () => bodyRows().map((row) => within(row).getAllByRole("cell").at(-3)!.textContent)

describe("DataTable", () => {
  it("sorts up, down and back by its headers, and says which way on the header", async () => {
    render(<DataTable aria-label="Invoices" columns={COLUMNS} rows={INVOICES} />)
    const amount = screen.getByRole("button", { name: "Amount" })
    await act(async () => fireEvent.click(amount))
    expect(firstCells()).toEqual(["1043", "1042", "1044"])
    expect(screen.getByRole("columnheader", { name: "Amount" }).getAttribute("aria-sort")).toBe("ascending")
    await act(async () => fireEvent.click(amount))
    expect(firstCells()).toEqual(["1044", "1042", "1043"])
    await act(async () => fireEvent.click(amount))
    expect(firstCells()).toEqual(["1042", "1043", "1044"])
    expect(screen.getByRole("columnheader", { name: "Amount" }).hasAttribute("aria-sort")).toBe(false)
  })

  it("narrows the rows as you type, accents aside, and says how many are left", async () => {
    render(<DataTable aria-label="Invoices" columns={COLUMNS} rows={INVOICES} filterLabel="Filter invoices" />)
    const search = screen.getByRole("searchbox", { name: "Filter invoices" })
    await type(search, "cafe")
    expect(firstCells()).toEqual(["1044"])
    expect(screen.getByRole("status").textContent).toBe("1 of 3 shown")
    await type(search, "nothing like it")
    expect(screen.getByText("Nothing matches.")).toBeTruthy()
  })

  it("picks rows, all at once from the header, and hands them to the actions", async () => {
    const onSelectedChange = vi.fn()
    render(
      <DataTable
        aria-label="Invoices"
        columns={COLUMNS}
        rows={INVOICES}
        selectable
        onSelectedChange={onSelectedChange}
        actions={(picked) => <button type="button">Delete {picked.length}</button>}
      />,
    )
    await act(async () => fireEvent.click(screen.getByRole("checkbox", { name: "Select 1043" })))
    expect(onSelectedChange).toHaveBeenLastCalledWith(["1043"])
    const all = screen.getByRole("checkbox", { name: "Select every row shown" })
    expect(all.getAttribute("aria-checked")).toBe("mixed")
    expect(screen.getByRole("status").textContent).toBe("1 of 3 selected")
    screen.getByRole("button", { name: "Delete 1" })
    await act(async () => fireEvent.click(all))
    expect(onSelectedChange).toHaveBeenLastCalledWith(["1042", "1043", "1044"])
    expect(bodyRows().every((row) => row.dataset.state === "selected")).toBe(true)
  })

  it("splits the rows into pages", async () => {
    render(<DataTable aria-label="Invoices" columns={COLUMNS} rows={INVOICES} pageSize={2} />)
    expect(bodyRows()).toHaveLength(2)
    await act(async () => fireEvent.click(screen.getAllByRole("button", { name: "Next page" })[0]!))
    expect(firstCells()).toEqual(["1044"])
  })
})

describe("Chart", () => {
  const data = [
    { month: "Jan", visits: 120, signups: 30 },
    { month: "Feb", visits: 180, signups: 42 },
    { month: "Mar", visits: 150, signups: 51 },
  ]
  const series = [
    { key: "visits", label: "Visits" },
    { key: "signups", label: "Sign-ups" },
  ]

  it("has a table of its numbers for screen readers, named like the chart", () => {
    render(<Chart aria-label="Visits by month" data={data} x="month" series={series} />)
    const table = screen.getByRole("table", { name: "Visits by month" })
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["month", "Visits", "Sign-ups"])
    expect(within(table).getByRole("rowheader", { name: "Feb" }).closest("tr")?.textContent).toContain("180")
  })

  it("reads each point as the arrow keys reach it", async () => {
    render(<Chart aria-label="Visits by month" data={data} x="month" series={series} format={(n) => `${n}`} />)
    const plot = screen.getByRole("slider", { name: "Visits by month" })
    expect(plot.getAttribute("aria-valuetext")).toBe("Mar: Visits 150, Sign-ups 51")
    act(() => plot.focus())
    await act(async () => void fireEvent.keyDown(plot, { key: "ArrowLeft" }))
    expect(plot.getAttribute("aria-valuetext")).toBe("Feb: Visits 180, Sign-ups 42")
    await act(async () => void fireEvent.keyDown(plot, { key: "Home" }))
    expect(plot.getAttribute("aria-valuenow")).toBe("1")
  })

  it("says so when there's nothing to draw", () => {
    render(<Chart aria-label="Visits" data={[]} x="month" series={series} empty="No visits yet." />)
    screen.getByText("No visits yet.")
  })

  describe("as a pie or a donut", () => {
    const sources = [
      { source: "Search", visits: 50 },
      { source: "Direct", visits: 30 },
      { source: "Social", visits: 20 },
    ]
    const visits = [{ key: "visits", label: "Visits" }]

    it("reads each slice with its share, clockwise from the first", async () => {
      render(<Chart type="pie" aria-label="Visits by source" data={sources} x="source" series={visits} format={(n) => `${n}`} />)
      const plot = screen.getByRole("slider", { name: "Visits by source" })
      expect(plot.getAttribute("aria-valuetext")).toBe("Search: Visits 50, 50% of the total")
      act(() => plot.focus())
      await act(async () => void fireEvent.keyDown(plot, { key: "ArrowRight" }))
      expect(plot.getAttribute("aria-valuetext")).toBe("Direct: Visits 30, 30% of the total")
      await act(async () => void fireEvent.keyDown(plot, { key: "End" }))
      expect(plot.getAttribute("aria-valuenow")).toBe("3")
    })

    it("has each slice's share in its table, and only the first series", () => {
      render(
        <Chart type="donut" aria-label="Visits by source" data={sources} x="source" series={[...visits, { key: "other", label: "Other" }]} />,
      )
      const table = screen.getByRole("table", { name: "Visits by source" })
      expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["source", "Visits", "Share"])
      expect(within(table).getByRole("rowheader", { name: "Social" }).closest("tr")?.textContent).toBe("Social2020%")
    })

    it("says so when every slice is empty", () => {
      const none = sources.map((row) => ({ ...row, visits: 0 }))
      render(<Chart type="pie" aria-label="Visits by source" data={none} x="source" series={visits} empty="No visits yet." />)
      screen.getByText("No visits yet.")
      expect(screen.getByRole("slider", { name: "Visits by source" }).tabIndex).toBe(-1)
    })
  })
})
