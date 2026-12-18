// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../table/table"

afterEach(cleanup)

describe("Table", () => {
  it("lines the columns up and names itself with the caption", () => {
    render(
      <Table>
        <TableCaption>Three invoices.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead className="text-right">Amount</TableHead>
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
      </Table>,
    )

    const table = screen.getByRole("table", { name: "Three invoices." })
    expect(table.querySelector("[data-slot=table-container]")).toBeNull()
    expect(document.querySelector("[data-slot=table-container]")).toBeTruthy()
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Invoice", "Amount"])
    expect(screen.getAllByRole("columnheader").every((cell) => cell.getAttribute("scope") === "col")).toBe(true)
    const selected = table.querySelector("tbody tr")
    expect(selected?.getAttribute("data-state")).toBe("selected")
    expect(selected?.textContent).toContain("INV-1044")
    expect(table.querySelector("tfoot")?.textContent).toContain("Total")
  })
})
