// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { SortableItem, SortableList } from "../sortable-list/sortable-list"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const SEASONS = ["Spring", "Summer", "Autumn", "Winter"]

function Seasons({ onValueChange }: { onValueChange?: (value: string[]) => void }) {
  const [order, setOrder] = useState(SEASONS)
  return (
    <SortableList
      aria-label="Seasons"
      value={order}
      onValueChange={(next) => {
        setOrder(next)
        onValueChange?.(next)
      }}
    >
      {(key) => <SortableItem value={key}>{key}</SortableItem>}
    </SortableList>
  )
}

const names = () => screen.getAllByRole("option").map((each) => each.textContent)
const press = (key: string) => act(async () => void fireEvent.keyDown(document.activeElement!, { key }))

describe("SortableList", () => {
  it("is a list of items that say they can be moved, and how", () => {
    render(<Seasons />)
    expect(screen.getByRole("listbox", { name: "Seasons" }).getAttribute("aria-roledescription")).toBe("sortable list")
    const spring = screen.getByRole("option", { name: "Spring" })
    expect(spring.getAttribute("aria-roledescription")).toBe("sortable item")
    expect(spring.getAttribute("aria-selected")).toBe("false")
    expect(document.getElementById(spring.getAttribute("aria-describedby")!)?.textContent).toMatch(/^Space or Enter picks it up/)
    // One tab stop for the whole list.
    expect(screen.getAllByRole("option").map((each) => each.tabIndex)).toEqual([0, -1, -1, -1])
  })

  it("picks an item up with Space, moves it with the arrows, and drops it with Space", async () => {
    const onValueChange = vi.fn()
    render(<Seasons onValueChange={onValueChange} />)
    act(() => screen.getByRole("option", { name: "Spring" }).focus())
    await press(" ")
    expect(screen.getByRole("option", { name: "Spring" }).getAttribute("aria-selected")).toBe("true")
    await press("ArrowDown")
    await press("ArrowDown")
    // The list shows each step, and hears about the order once, on the drop.
    expect(names()).toEqual(["Summer", "Autumn", "Spring", "Winter"])
    expect(onValueChange).not.toHaveBeenCalled()
    await press(" ")
    expect(onValueChange).toHaveBeenLastCalledWith(["Summer", "Autumn", "Spring", "Winter"])
    expect(document.activeElement?.textContent).toBe("Spring")
    expect(screen.getByRole("option", { name: "Spring" }).getAttribute("aria-selected")).toBe("false")
  })

  it("puts the item back on Escape", async () => {
    const onValueChange = vi.fn()
    render(<Seasons onValueChange={onValueChange} />)
    act(() => screen.getByRole("option", { name: "Summer" }).focus())
    await press("Enter")
    await press("End")
    expect(names()).toEqual(["Spring", "Autumn", "Winter", "Summer"])
    await press("Escape")
    expect(names()).toEqual(SEASONS)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("moves focus with the arrows until an item is picked up", async () => {
    render(<Seasons />)
    act(() => screen.getByRole("option", { name: "Spring" }).focus())
    await press("ArrowDown")
    expect(document.activeElement?.textContent).toBe("Summer")
    expect(names()).toEqual(SEASONS)
  })
})
