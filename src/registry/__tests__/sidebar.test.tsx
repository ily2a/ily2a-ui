// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import type { MouseEvent } from "react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
  type SidebarProviderProps,
} from "../sidebar/sidebar"
import { setupDom } from "./setup-dom"

// The sidebar's layout reports its size as soon as it's watched, as a browser does. UI SDK's own
// observers wait, as they would for a frame.
globalThis.ResizeObserver = class {
  constructor(private readonly callback: ResizeObserverCallback) {}
  observe(target: Element) {
    if (target.matches("[data-slot=sidebar-provider]")) this.callback([], this)
  }
  unobserve() {}
  disconnect() {}
}
setupDom()
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
})
afterEach(() => {
  cleanup()
  document.getElementById("narrow")?.remove()
})

// The container query that hides the panel in a narrow layout, as the CSS does.
function narrowLayout() {
  const style = document.createElement("style")
  style.id = "narrow"
  style.textContent = "[data-slot=sidebar] { display: none }"
  document.head.append(style)
}

function Example({ onInbox, ...props }: SidebarProviderProps & { onInbox?: (event: MouseEvent) => void }) {
  return (
    <SidebarProvider {...props}>
      <Sidebar aria-label="Workspace">
        <SidebarContent>
          <SidebarGroup label="Projects">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href="#inbox" current badge={3} onClick={onInbox}>Inbox</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>New project</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <input aria-label="Note" />
      </SidebarInset>
    </SidebarProvider>
  )
}

describe("Sidebar", () => {
  it("closes to its icons from its trigger, and says so", () => {
    render(<Example />)
    const nav = screen.getByRole("navigation", { name: "Workspace" })
    const panel = nav.parentElement!
    const trigger = screen.getByRole("button", { name: "Sidebar" })
    expect(trigger.getAttribute("aria-controls")).toBe(nav.id)
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(trigger.hasAttribute("aria-haspopup")).toBe(false)
    expect(panel.getAttribute("data-state")).toBe("expanded")
    expect(panel.getAttribute("data-collapsible")).toBe("icon")
    fireEvent.click(trigger)
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    expect(panel.getAttribute("data-state")).toBe("collapsed")
  })

  it("opens and closes on Ctrl+B, but leaves it to a text field there", () => {
    const onOpenChange = vi.fn()
    render(<Example onOpenChange={onOpenChange} />)
    fireEvent.keyDown(document.body, { key: "b", code: "KeyB", ctrlKey: true })
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    const note = screen.getByRole("textbox", { name: "Note" })
    note.focus()
    fireEvent.keyDown(note, { key: "b", code: "KeyB", ctrlKey: true })
    expect(onOpenChange).toHaveBeenCalledTimes(1)
  })

  it("can go without a shortcut, or be controlled", () => {
    const onOpenChange = vi.fn()
    render(<Example open={false} onOpenChange={onOpenChange} shortcut={null} />)
    fireEvent.keyDown(document.body, { key: "b", code: "KeyB", ctrlKey: true })
    expect(onOpenChange).not.toHaveBeenCalled()
    const trigger = screen.getByRole("button", { name: "Sidebar" })
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    fireEvent.click(trigger)
    expect(onOpenChange).toHaveBeenCalledWith(true)
    // Controlled: it waits for its parent.
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
  })

  it("marks the page you're on, and makes a row a link or a button", () => {
    render(<Example />)
    expect(screen.getByRole("group", { name: "Projects" })).toBeTruthy()
    const inbox = screen.getByRole("link", { name: /^Inbox/ })
    expect(inbox.getAttribute("href")).toBe("#inbox")
    expect(inbox.getAttribute("aria-current")).toBe("page")
    const button = screen.getByRole("button", { name: "New project" })
    expect(button.getAttribute("type")).toBe("button")
    expect(button.hasAttribute("aria-current")).toBe(false)
  })

  it("renders a router's link, and runs its own onClick too", () => {
    const theirs = vi.fn()
    const ours = vi.fn()
    render(
      <SidebarProvider>
        <Sidebar aria-label="Workspace">
          {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- SidebarMenuButton fills the link */}
          <SidebarMenuButton render={<a href="/inbox" className="mine" onClick={theirs} />} onClick={ours}>Inbox</SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>,
    )
    const link = screen.getByRole("link", { name: "Inbox" })
    expect(link.getAttribute("href")).toBe("/inbox")
    expect(link.className).toContain("mine")
    fireEvent.click(link)
    expect(theirs).toHaveBeenCalledTimes(1)
    expect(ours).toHaveBeenCalledTimes(1)
  })

  it("is a drawer in a narrow layout, and following a link closes it", async () => {
    narrowLayout()
    // A router cancels the browser's own navigation: the drawer closes all the same.
    render(<Example onInbox={(event) => event.preventDefault()} />)
    const trigger = screen.getByRole("button", { name: "Sidebar" })
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog")
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    expect(trigger.hasAttribute("aria-controls")).toBe(false)
    fireEvent.click(trigger)
    const drawer = await screen.findByRole("dialog", { name: "Workspace" })
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy()
    const links = screen.getAllByRole("link", { name: /^Inbox/ })
    fireEvent.click(links.find((link) => drawer.contains(link))!)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
  })

  it("needs its provider", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    function Lost() {
      useSidebar()
      return null
    }
    expect(() => render(<Lost />)).toThrow("useSidebar needs a SidebarProvider around it.")
    error.mockRestore()
  })
})
