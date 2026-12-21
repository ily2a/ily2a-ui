// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../alert-dialog/alert-dialog"
import { Badge } from "../badge/badge"
import { Kbd } from "../kbd/kbd"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../hover-card/hover-card"
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "../popover/popover"
import { Toggle, ToggleGroup } from "../toggle/toggle"
import { Tooltip, TooltipGroup } from "../tooltip/tooltip"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom has no top layer: show open popups in the page, so their contents count as visible.
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
  // Nor a layout: say everything has a box, so focus finds the buttons.
  Element.prototype.getClientRects = () => [new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList
  window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
afterEach(cleanup)

const openTips = () => [...document.querySelectorAll("[role=tooltip][data-open]")]
const focus = (name: string) =>
  act(async () => {
    // UI SDK starts listening for keys a moment after the first render.
    await Promise.resolve()
    fireEvent.keyDown(document.body, { key: "Tab" })
    screen.getByRole("button", { name }).focus()
  })

describe("Tooltip", () => {
  it("opens on keyboard focus, describes its button and shows its keys", async () => {
    render(<Tooltip label="Saves a draft" shortcut="mod+s"><button>Save</button></Tooltip>)
    await focus("Save")
    await waitFor(() => expect(openTips()).toHaveLength(1))
    expect(openTips()[0]!.textContent).toMatch(/^Saves a draft.*Ctrl\+S/)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button.getAttribute("aria-describedby")).toBe(openTips()[0]!.id)
    expect(button.getAttribute("aria-keyshortcuts")).toBe("Control+S")
  })

  it("shares one tooltip in a group", async () => {
    render(
      <TooltipGroup>
        <Tooltip label="First hint" shortcut="mod+b"><button>One</button></Tooltip>
        <Tooltip label="Second hint"><button>Two</button></Tooltip>
      </TooltipGroup>,
    )
    expect(document.querySelectorAll("[role=tooltip]")).toHaveLength(1)
    expect(screen.getByRole("button", { name: "One" }).getAttribute("aria-keyshortcuts")).toBe("Control+B")
    await focus("One")
    await waitFor(() => expect(openTips()[0]?.textContent).toContain("First hint"))
    await focus("Two")
    await waitFor(() => expect(openTips()[0]?.textContent).toBe("Second hint"))
  })
})

describe("Hover card", () => {
  it("stays a link, and its preview is a span of glass", () => {
    render(
      <HoverCard defaultOpen>
        <HoverCardTrigger href="https://ui.ily2a.net">the registry</HoverCardTrigger>
        <HoverCardContent>ui.ily2a.net</HoverCardContent>
      </HoverCard>,
    )
    const link = screen.getByRole("link", { name: "the registry" })
    expect(link.getAttribute("href")).toBe("https://ui.ily2a.net")
    const card = screen.getByText("ui.ily2a.net")
    expect(card.tagName).toBe("SPAN")
    expect(card.className).toContain("bg-(--surface-blur)")
    expect(card.className).toContain("border-(--glass-border)")
  })

  const openCards = () => document.querySelectorAll("[data-slot=hover-card-content][data-open]")
  const pause = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

  it("opens a moment after the keyboard reaches the link", async () => {
    render(<HoverCard><HoverCardTrigger href="/x">the registry</HoverCardTrigger><HoverCardContent>Words</HoverCardContent></HoverCard>)
    expect(openCards()).toHaveLength(0)
    await act(async () => {
      await Promise.resolve()
      fireEvent.keyDown(document.body, { key: "Tab" })
      screen.getByRole("link").focus()
    })
    await waitFor(() => expect(openCards()).toHaveLength(1))
  })

  it("closes when a scroll moves its link, and for no other scroll", async () => {
    render(
      <>
        <div data-testid="chat" />
        <div data-testid="column">
          <HoverCard defaultOpen>
            <HoverCardTrigger href="/x">the registry</HoverCardTrigger>
            <HoverCardContent><span data-testid="own">Words</span></HoverCardContent>
          </HoverCard>
        </div>
      </>,
    )
    // Already under way when it opened, like the glide to a link that Tab has just reached.
    fireEvent.scroll(document)
    await pause(200)
    fireEvent.scroll(screen.getByTestId("chat"))
    fireEvent.scroll(screen.getByTestId("own"))
    fireEvent.scroll(openCards()[0]!)
    await pause(0)
    expect(openCards()).toHaveLength(1)
    fireEvent.scroll(screen.getByTestId("column"))
    await waitFor(() => expect(openCards()).toHaveLength(0))
  })

  it("closes when the window changes size", async () => {
    render(<HoverCard defaultOpen><HoverCardTrigger href="/x">the registry</HoverCardTrigger><HoverCardContent>Words</HoverCardContent></HoverCard>)
    await pause(0)
    expect(openCards()).toHaveLength(1)
    fireEvent(window, new Event("resize"))
    await waitFor(() => expect(openCards()).toHaveLength(0))
  })
})

describe("Popover", () => {
  it("opens named and described, and its close button closes it", async () => {
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Invite</PopoverTitle>
          <PopoverDescription>By email.</PopoverDescription>
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Open" }))
    const popover = await screen.findByRole("dialog", { name: "Invite" })
    expect(popover.getAttribute("aria-describedby")).toBe(screen.getByText("By email.").id)
    fireEvent.click(screen.getByRole("button", { name: "Done" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })
})

describe("AlertDialog", () => {
  const setup = async (action: () => unknown) => {
    render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete it?</AlertDialogTitle>
          <AlertDialogDescription>No undo.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction action={action} error="Still there.">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Open" }))
    return screen.findByRole("alertdialog", { name: "Delete it?" })
  }

  it("focuses the way out, which doesn't run the action", async () => {
    const action = vi.fn()
    await setup(action)
    const cancel = screen.getByRole("button", { name: "Keep it" })
    await waitFor(() => expect(document.activeElement).toBe(cancel))
    fireEvent.click(cancel)
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(action).not.toHaveBeenCalled()
  })

  it("says so when the action fails without a reason", async () => {
    await setup(() => Promise.reject())
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Delete" })))
    expect((await screen.findByRole("alert")).textContent).toBe("Still there.")
  })

  it("waits for the action, says when it fails, and closes when it works", async () => {
    let settle = { resolve: () => {}, reject: (_: Error) => {} }
    const action = vi.fn(() => new Promise<void>((resolve, reject) => { settle = { resolve, reject } }))
    await setup(action)
    const yes = () => screen.getByRole("button", { name: /Delete/ })

    await act(async () => void fireEvent.click(yes()))
    expect(yes().getAttribute("aria-busy")).toBe("true")
    await act(async () => settle.reject(new Error("offline")))
    expect(screen.getByRole("alert").textContent).toBe("Still there.")

    await act(async () => void fireEvent.click(yes()))
    expect(action).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole("alert")).toBeNull()
    await act(async () => settle.resolve())
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
  })
})

describe("Toggle", () => {
  const pressed = () => screen.getAllByRole("button").filter((button) => button.getAttribute("aria-pressed") === "true").map((button) => button.textContent)
  const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })))

  it("stays on until it's pressed again", async () => {
    render(<Toggle>Star</Toggle>)
    await press("Star")
    expect(pressed()).toEqual(["Star"])
    await press("Star")
    expect(pressed()).toEqual([])
  })

  it("has one on at a time in a group, with the thumb under it only while there is one", async () => {
    // One sits in a Tooltip, which gives the toggle another data-slot.
    const { container } = render(
      <ToggleGroup aria-label="Align" defaultValue={["a"]}>
        <Toggle value="a">A</Toggle>
        <Tooltip label="Hint"><Toggle value="b">B</Toggle></Tooltip>
      </ToggleGroup>,
    )
    const thumb = container.querySelector("[data-slot=toggle-thumb]")!
    await press("B")
    expect(pressed()).toEqual(["B"])
    expect(thumb.hasAttribute("data-sliding")).toBe(true)
    await press("B")
    expect(pressed()).toEqual([])
    expect(thumb.hasAttribute("data-visible")).toBe(false)
    await press("A")
    expect(thumb.hasAttribute("data-visible")).toBe(true)
    expect(thumb.hasAttribute("data-sliding")).toBe(false)
  })

  it("has several on with multiple, and no thumb", async () => {
    const { container } = render(
      <ToggleGroup multiple aria-label="Style" defaultValue={["a"]}>
        <Toggle value="a">A</Toggle>
        <Toggle value="b">B</Toggle>
      </ToggleGroup>,
    )
    await press("B")
    expect(pressed()).toEqual(["A", "B"])
    expect(container.querySelector("[data-slot=toggle-thumb]")).toBeNull()
  })
})

describe("Badge", () => {
  it("hides its dot from screen readers", () => {
    render(<Badge dot="live">Live</Badge>)
    expect(screen.getByText("Live").querySelector("[data-slot=badge-dot]")?.getAttribute("aria-hidden")).toBe("true")
  })
})

describe("Kbd", () => {
  const down = () => [...document.querySelectorAll("[data-slot=kbd-key][data-pressed]")].map((key) => key.firstChild?.textContent)

  it("goes down and up with the real keys, and lets go when the window does", () => {
    render(<Kbd keys="mod+k" />)
    fireEvent.keyDown(window, { key: "Control", code: "ControlLeft", ctrlKey: true })
    fireEvent.keyDown(window, { key: "k", code: "KeyK", ctrlKey: true })
    expect(down()).toEqual(["Ctrl", "K"])
    fireEvent.keyUp(window, { key: "k", code: "KeyK", ctrlKey: true })
    expect(down()).toEqual(["Ctrl"])
    fireEvent.blur(window)
    expect(down()).toEqual([])
  })

  it("stays still for letters typed in a field", () => {
    render(<><Kbd keys="a" /><input aria-label="Name" /></>)
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "a", code: "KeyA" })
    expect(down()).toEqual([])
    fireEvent.keyDown(document.body, { key: "a", code: "KeyA" })
    expect(down()).toEqual(["A"])
  })
})
