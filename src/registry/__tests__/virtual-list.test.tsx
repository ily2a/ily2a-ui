// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { VirtualList } from "../virtual-list/virtual-list"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom lays nothing out: give the region the height of ten 44px rows.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "clientHeight", {
    configurable: true,
    get(this: HTMLElement) {
      return this.getAttribute("role") === "region" ? 440 : 0
    },
  })
})
afterEach(cleanup)

const ROWS = Array.from({ length: 1000 }, (_, index) => ({ id: `row-${index}`, name: `Row ${index + 1}` }))

describe("VirtualList", () => {
  it("renders only the rows in view, each saying where it sits in the whole list", async () => {
    render(
      <VirtualList aria-label="Rows" items={ROWS} getKey={(row) => row.id}>
        {(row) => <span>{row.name}</span>}
      </VirtualList>,
    )
    await act(async () => {})
    const region = screen.getByRole("region", { name: "Rows" })
    const rows = within(region).getAllByRole("listitem")
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.length).toBeLessThan(40)
    expect(rows[0]!.textContent).toBe("Row 1")
    expect(rows[0]!.getAttribute("aria-posinset")).toBe("1")
    expect(rows[0]!.getAttribute("aria-setsize")).toBe("1000")
  })

  it("with findable, keeps one copy of each row that isn't rendered for Find, and shows a row's text where Find highlights it", async () => {
    const { container } = render(
      <VirtualList aria-label="Rows" items={ROWS} getKey={(row) => row.id} findable={(row) => [row.id, row.name]}>
        {(row, _index, find) => (
          <span>
            {find(row.id)} {find(row.name)} {find("not findable")}
          </span>
        )}
      </VirtualList>,
    )
    await act(async () => {})
    const rows = within(screen.getByRole("region", { name: "Rows" })).getAllByRole("listitem")
    expect(rows[0]!.textContent).toBe("row-0 Row 1 not findable")
    // The two pieces are UI SDK's, written into empty spans; the other text is the row's own.
    expect(rows[0]!.querySelectorAll("span > span")).toHaveLength(2)
    const copies = [...container.querySelectorAll('[hidden="until-found"]')]
      .filter((el) => el.childElementCount === 0 && el.textContent)
      .map((el) => el.textContent)
    expect(copies).toHaveLength(ROWS.length - rows.length)
    expect(copies).toContain("row-999 Row 1000")
    expect(copies).not.toContain("row-0 Row 1")
  })

  it("without findable, shows the text as it is and keeps no copies", async () => {
    const { container } = render(
      <VirtualList aria-label="Rows" items={ROWS} getKey={(row) => row.id}>
        {(row, _index, find) => <span>{find(row.name)}</span>}
      </VirtualList>,
    )
    await act(async () => {})
    expect(within(screen.getByRole("region", { name: "Rows" })).getAllByRole("listitem")[0]!.textContent).toBe("Row 1")
    expect(container.querySelectorAll('[hidden="until-found"]')).toHaveLength(0)
  })

  it("says so when there's nothing in it", () => {
    render(
      <VirtualList aria-label="Rows" items={[]} empty="No rows yet.">
        {() => null}
      </VirtualList>,
    )
    screen.getByText("No rows yet.")
  })
})
