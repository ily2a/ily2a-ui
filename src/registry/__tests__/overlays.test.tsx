// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuTrigger,
} from "../command-menu/command-menu"
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../dialog/dialog"
import { Slider } from "../slider/slider"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom has no top layer: show open popups in the page, so their contents count as visible.
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
  // A desktop: the shared setup says yes to every query, small touch screens included, and a sheet needs a real layout.
  window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
afterEach(cleanup)

describe("Dialog", () => {
  const example = (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent closeLabel="Fermer">
        <DialogTitle>Leave the team?</DialogTitle>
        <DialogDescription>You need an invite to come back.</DialogDescription>
        <DialogBody>Think about it.</DialogBody>
        <DialogClose>Stay</DialogClose>
      </DialogContent>
    </Dialog>
  )

  it("opens named and described, and either close button closes it", async () => {
    render(example)
    for (const name of ["Stay", "Fermer"]) {
      fireEvent.click(screen.getByRole("button", { name: "Open" }))
      const dialog = await screen.findByRole("dialog", { name: "Leave the team?" })
      expect(dialog.getAttribute("aria-describedby")).toBe(screen.getByText("You need an invite to come back.").id)
      fireEvent.click(screen.getByRole("button", { name }))
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    }
  })
})

describe("CommandMenu", () => {
  const setup = () => {
    const onAction = vi.fn()
    const onSelect = vi.fn()
    render(
      <CommandMenu>
        <CommandMenuTrigger>Search</CommandMenuTrigger>
        <CommandMenuContent label="Search the app" empty="Nope." onAction={onAction}>
          <CommandMenuGroup label="Do">
            <CommandMenuItem value="new" keywords={["create"]}>New note</CommandMenuItem>
            <CommandMenuItem value="stay" onSelect={(event) => event.preventDefault()}>Keep it open</CommandMenuItem>
          </CommandMenuGroup>
          <CommandMenuGroup label="Go to">
            <CommandMenuItem value="settings" onSelect={onSelect}>Settings</CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuContent>
      </CommandMenu>,
    )
    return { onAction, onSelect }
  }
  const type = (value: string) => act(async () => void fireEvent.input(screen.getByRole("combobox"), { target: { value } }))
  const names = () => screen.queryAllByRole("option").map((option) => option.textContent)

  it("opens with its shortcut, narrows as you type and runs the pick with Enter", async () => {
    const { onAction } = setup()
    fireEvent.keyDown(document.body, { key: "k", code: "KeyK", ctrlKey: true })
    const search = await screen.findByRole("combobox", { name: "Search the app" })
    expect(names()).toEqual(["New note", "Keep it open", "Settings"])
    await type("create")
    expect(names()).toEqual(["New note"])
    fireEvent.keyDown(search, { key: "Enter" })
    expect(onAction).toHaveBeenCalledWith("new")
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull())
  })

  it("says when nothing matches", async () => {
    setup()
    fireEvent.click(screen.getByRole("button", { name: /Search/ }))
    await screen.findByRole("combobox")
    await type("zzz")
    expect(names()).toEqual([])
    expect(screen.getByText("Nope.")).toBeTruthy()
  })

  it("stays open when an item stops the pick", async () => {
    const { onAction } = setup()
    fireEvent.click(screen.getByRole("button", { name: /Search/ }))
    fireEvent.click(await screen.findByRole("option", { name: "Keep it open" }))
    expect(onAction).not.toHaveBeenCalled()
    expect(screen.getByRole("combobox")).toBeTruthy()
  })
})

describe("Slider", () => {
  it("is named by its label, and says and submits its value", () => {
    const { container } = render(
      <form>
        <Slider label="Volume" name="volume" defaultValue={0.4} max={1} step={0.1} format={{ style: "percent" }} />
      </form>,
    )
    const thumb = screen.getByRole("slider", { name: "Volume" })
    expect(thumb.getAttribute("aria-valuetext")).toBe("40%")
    // By the label, and in the thumb for when it's held.
    expect(screen.getAllByText("40%")).toHaveLength(2)
    expect([...new FormData(container.querySelector("form")!).entries()]).toEqual([["volume", "0.4"]])
  })

  it("draws a named thumb per number, and a function formats them", () => {
    render(<Slider label="Price" defaultValue={[20, 60]} format={(value) => `${value} h`} thumbLabels={["From", "To"]} />)
    expect(screen.getAllByRole("slider")).toHaveLength(2)
    expect(screen.getByRole("slider", { name: "To" }).getAttribute("aria-valuetext")).toBe("60 h")
  })

  it("stretches the track when pulled past its end, and springs back", async () => {
    const { container } = render(<Slider label="Volume" defaultValue={50} />)
    const control = container.querySelector<HTMLElement>("[data-slot=slider-control]")!
    const track = container.querySelector<HTMLElement>("[data-slot=slider-track]")!
    const box = () => ({ left: 0, right: 100, width: 100, top: 0, bottom: 44, height: 44, x: 0, y: 0, toJSON() {} })
    control.getBoundingClientRect = box
    track.getBoundingClientRect = box
    control.setPointerCapture = () => {}
    const at = (clientX: number) => ({ clientX, clientY: 22, pointerId: 1, button: 0, buttons: 1, isPrimary: true, pointerType: "mouse" })

    await act(async () => fireEvent.pointerDown(control, at(50)))
    await act(async () => fireEvent.pointerMove(control, at(90)))
    await act(async () => fireEvent.pointerMove(control, at(180)))
    await waitFor(() => expect(parseFloat(track.style.marginRight)).toBeLessThan(-3))
    expect(screen.getByRole<HTMLInputElement>("slider").value).toBe("100")
    await act(async () => fireEvent.pointerUp(control, at(180)))
    await waitFor(() => expect(parseFloat(track.style.marginRight)).toBeCloseTo(0, 1), { timeout: 3000 })
  })

  it("shows your error as invalid", () => {
    render(<Slider label="Seats" defaultValue={9} error="Only 4 are left." />)
    expect(screen.getByText("Only 4 are left.")).toBeTruthy()
    expect(screen.getByRole("slider").getAttribute("aria-invalid")).toBe("true")
  })
})
