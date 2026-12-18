// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "../context-menu/context-menu"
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

describe("ContextMenu", () => {
  it("opens from a right-click, and a click leaves it shut", async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Notes</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Rename</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    const area = screen.getByText("Notes")
    expect(area.getAttribute("tabindex")).toBe("0")
    fireEvent.click(area)
    expect(screen.queryByRole("menuitem", { name: "Rename" })).toBeNull()
    fireEvent.contextMenu(area)
    expect(await screen.findByRole("menuitem", { name: "Rename" })).toBeTruthy()
  })
})
