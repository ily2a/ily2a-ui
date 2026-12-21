// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "../drawer/drawer"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom has no top layer: show open popups in the page, so their contents count as visible.
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
})
afterEach(cleanup)

function Example({ side }: { side?: "right" }) {
  return (
    <Drawer side={side}>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent closeLabel="Fermer">
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the list.</DrawerDescription>
        <DrawerClose>Done</DrawerClose>
      </DrawerContent>
    </Drawer>
  )
}

describe("Drawer", () => {
  it("opens from the edge you name, and the bottom is the default", async () => {
    const { rerender } = render(<Example side="right" />)
    fireEvent.click(screen.getByRole("button", { name: "Open" }))
    const drawer = await screen.findByRole("dialog", { name: "Filters" })
    expect(drawer.getAttribute("data-side")).toBe("right")
    expect(drawer.getAttribute("aria-describedby")).toBe(screen.getByText("Narrow the list.").id)
    expect(drawer.querySelector("span[aria-hidden='true']")).toBeTruthy()
    expect(document.querySelector("[data-slot=drawer-backdrop]")?.className).toContain("bg-(--surface-blur)")
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())

    rerender(<Example />)
    fireEvent.click(screen.getByRole("button", { name: "Open" }))
    expect((await screen.findByRole("dialog", { name: "Filters" })).getAttribute("data-side")).toBe("bottom")
  })
})
