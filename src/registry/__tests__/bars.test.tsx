// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu/dropdown-menu"
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "../menubar/menubar"
import { Toggle } from "../toggle/toggle"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggleGroup } from "../toolbar/toolbar"
import { setupDom } from "./setup-dom"

setupDom()
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
})
afterEach(cleanup)

const key = (el: Element, name: string) => act(async () => void fireEvent.keyDown(el, { key: name }))

describe("Menubar", () => {
  function App({ onNew }: { onNew?: () => void }) {
    return (
      <Menubar aria-label="Editor">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onClick={onNew}>New file</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    )
  }

  it("is one named bar with one tab stop, and the arrows move between its menus", async () => {
    render(<App />)
    screen.getByRole("menubar", { name: "Editor" })
    const file = screen.getByRole("menuitem", { name: "File" })
    const edit = screen.getByRole("menuitem", { name: "Edit" })
    expect(file.tabIndex).toBe(0)
    expect(edit.tabIndex).toBe(-1)
    act(() => file.focus())
    await key(file, "ArrowRight")
    expect(document.activeElement).toBe(edit)
  })

  it("opens a menu, runs its item, and slides its thumb under the open trigger", async () => {
    const onNew = vi.fn()
    const { container } = render(<App onNew={onNew} />)
    const file = screen.getByRole("menuitem", { name: "File" })
    act(() => file.focus())
    await key(file, "ArrowDown")
    expect(file.getAttribute("aria-expanded")).toBe("true")
    const thumb = container.querySelector("[data-slot=toggle-thumb]")!
    expect(thumb.hasAttribute("data-visible")).toBe(true)
    await act(async () => fireEvent.click(await screen.findByRole("menuitem", { name: "New file" })))
    expect(onNew).toHaveBeenCalledOnce()
  })
})

describe("Toolbar", () => {
  it("gives buttons, toggles and a menu one tab stop, with arrow keys between them", async () => {
    render(
      <Toolbar aria-label="Formatting">
        <ToolbarToggleGroup multiple aria-label="Style">
          <Toggle value="bold" aria-label="Bold" />
          <Toggle value="italic" aria-label="Italic" />
        </ToolbarToggleGroup>
        <ToolbarSeparator />
        <ToolbarButton aria-label="Undo" disabled />
        <DropdownMenu>
          <ToolbarButton render={<DropdownMenuTrigger />}>Insert</ToolbarButton>
          <DropdownMenuContent>
            <DropdownMenuItem>Link</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Toolbar>,
    )
    const bar = screen.getByRole("toolbar", { name: "Formatting" })
    expect(bar.getAttribute("aria-orientation")).toBe("horizontal")
    const bold = screen.getByRole("button", { name: "Bold" })
    const italic = screen.getByRole("button", { name: "Italic" })
    const undo = screen.getByRole("button", { name: "Undo" })
    expect(bold.tabIndex).toBe(0)
    expect(italic.tabIndex).toBe(-1)

    act(() => bold.focus())
    await key(bold, "ArrowRight")
    expect(document.activeElement).toBe(italic)
    // Moving never presses a toggle.
    expect(italic.getAttribute("aria-pressed")).toBe("false")
    await key(italic, "ArrowRight")
    // A disabled button stays reachable, and says it's off.
    expect(document.activeElement).toBe(undo)
    expect(undo.getAttribute("aria-disabled")).toBe("true")
    await key(undo, "ArrowRight")
    const insert = screen.getByRole("button", { name: "Insert" })
    expect(document.activeElement).toBe(insert)
    await key(insert, "ArrowDown")
    expect(await screen.findByRole("menuitem", { name: "Link" })).toBeTruthy()
    screen.getByRole("separator")
  })
})
