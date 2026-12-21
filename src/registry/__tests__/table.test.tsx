// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import type { ComponentProps } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../table/table"

let wide = 300
let resize = () => {}
beforeEach(() => {
  wide = 300
  vi.stubGlobal("ResizeObserver", class {
    constructor(run: () => void) { resize = run }
    observe() {}
    disconnect() {}
  })
  // jsdom has no layout: the frame is 300 wide, and what's in it is what the test says.
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(300)
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(() => wide)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function Invoices({ caption = "Three invoices.", ...props }: ComponentProps<"table"> & { caption?: string | null }) {
  return (
    <Table {...props}>
      {caption && <TableCaption>{caption}</TableCaption>}
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state="selected">
          <TableCell>INV-1044</TableCell>
          <TableCell>€2,180</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>€2,180</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

const frame = () => document.querySelector("[data-slot=table-container]")!

describe("Table", () => {
  it("lines the columns up and names itself with the caption", () => {
    render(<Invoices />)
    const table = screen.getByRole("table", { name: "Three invoices." })
    expect(table.querySelector("[data-slot=table-container]")).toBeNull()
    expect(frame()).toBeTruthy()
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Invoice", "Amount"])
    expect(screen.getAllByRole("columnheader").every((cell) => cell.getAttribute("scope") === "col")).toBe(true)
    const selected = table.querySelector("tbody tr")
    expect(selected?.getAttribute("data-state")).toBe("selected")
    expect(selected?.textContent).toContain("INV-1044")
    expect(table.querySelector("tfoot")?.textContent).toContain("Total")
  })

  it("is a tab stop only while its columns don't fit", () => {
    render(<Invoices />)
    expect([frame().getAttribute("role"), frame().getAttribute("tabindex")]).toEqual([null, null])
    wide = 600
    act(() => resize())
    expect(screen.getByRole("region", { name: "Three invoices." })).toBe(frame())
    expect(frame().getAttribute("tabindex")).toBe("0")
    wide = 300
    act(() => resize())
    expect([frame().getAttribute("role"), frame().getAttribute("tabindex")]).toEqual([null, null])
  })

  it("names that stop with the label when there's no caption", () => {
    wide = 600
    render(<Invoices caption={null} aria-label="Open invoices" />)
    expect(screen.getByRole("region", { name: "Open invoices" })).toBe(frame())
    expect(screen.getByRole("table", { name: "Open invoices" })).toBeTruthy()
  })
})
