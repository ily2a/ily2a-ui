// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { HoldButton, type HoldButtonProps } from "../hold-button/hold-button"
import { setupDom } from "./setup-dom"

setupDom()
beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  cleanup()
  // They're the page's, so they'd still hold the last test's words.
  for (const node of announcers()) node.textContent = ""
  vi.useRealTimers()
})

const PRESS = { button: 0, buttons: 1, pointerId: 1, pointerType: "mouse", isPrimary: true, clientX: 10, clientY: 10, width: 1, height: 1, pressure: 0.5 }
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))
const announcers = () => [...document.querySelectorAll("[data-ui-sdk-announcer]")]
const heard = () => announcers().map((node) => node.textContent).join(" ")
const shown = (text: string) => within(screen.getByRole("button")).getAllByText(text).some((node) => !node.className.includes("opacity-0"))

function setup(props: Partial<HoldButtonProps> = {}) {
  const onConfirm = vi.fn()
  render(<HoldButton onConfirm={onConfirm} {...props}>Hold to delete</HoldButton>)
  const button = screen.getByRole("button")
  return { button, onConfirm }
}

// As a browser does it: a press that's let go ends in a click, however long it was.
function press(button: HTMLElement, init = {}) {
  fireEvent.pointerDown(button, { ...PRESS, ...init })
}
function letGo(button: HTMLElement, init = {}) {
  fireEvent.pointerUp(button, { ...PRESS, buttons: 0, ...init })
  fireEvent.click(button)
}

describe("HoldButton", () => {
  it("is a button named by its words, once", () => {
    const { button } = setup()
    expect(screen.getByRole("button", { name: "Hold to delete" })).toBe(button)
    expect(button.getAttribute("type")).toBe("button")
  })

  it("acts once it's full, shows a tick, and is ready again", async () => {
    const { button, onConfirm } = setup()
    press(button)
    expect(button.hasAttribute("data-holding")).toBe(true)
    await wait(1100)
    expect(onConfirm).not.toHaveBeenCalled()
    await wait(200)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(button.querySelector("svg")).toBeTruthy()
    letGo(button)
    await wait(100)
    expect(heard()).toContain("Confirmed")
    expect(heard()).not.toContain("Keep holding")
    await wait(1300)
    expect(button.hasAttribute("data-full")).toBe(false)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it("only says to hold after a quick press", async () => {
    const { button, onConfirm } = setup({ hint: "A little longer" })
    press(button)
    await wait(200)
    letGo(button)
    await wait(100)
    expect(shown("A little longer")).toBe(true)
    expect(heard()).toContain("A little longer")
    await wait(1500)
    expect(shown("A little longer")).toBe(false)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it.each([" ", "Enter"])("fills while %j is held, and Escape empties it", async (key) => {
    const { button, onConfirm } = setup({ seconds: 0.8 })
    button.focus()
    fireEvent.keyDown(button, { key })
    await wait(400)
    fireEvent.keyDown(button, { key: "Escape" })
    fireEvent.keyUp(button, { key })
    await wait(1000)
    expect(onConfirm).not.toHaveBeenCalled()
    fireEvent.keyDown(button, { key })
    await wait(900)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it("asks a press that can't hold for another, and forgets it after a while", async () => {
    const { button, onConfirm } = setup()
    fireEvent.click(button)
    await wait(100)
    expect(shown("Press again")).toBe(true)
    expect(heard()).toContain("Press again")
    await wait(6100)
    fireEvent.click(button)
    expect(onConfirm).not.toHaveBeenCalled()
    fireEvent.click(button)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    await wait(0)
  })

  it("takes VoiceOver's tap for a press that can't hold, not a quick one", async () => {
    const { button, onConfirm } = setup()
    const tap = { width: 0, height: 0, pressure: 0 }
    press(button, tap)
    letGo(button, tap)
    expect(shown("Press again")).toBe(true)
    press(button, tap)
    letGo(button, tap)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    await wait(0)
  })

  it("waits for a promise, and takes no other press meanwhile", async () => {
    let end = () => {}
    const onConfirm = vi.fn(() => new Promise<void>((resolve) => (end = resolve)))
    const { button } = setup({ onConfirm })
    press(button)
    await wait(1300)
    letGo(button)
    expect(button.getAttribute("aria-busy")).toBe("true")
    fireEvent.click(button)
    press(button)
    await wait(2000)
    letGo(button)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(heard()).not.toContain("Confirmed")
    end()
    await wait(700)
    expect(button.hasAttribute("aria-busy")).toBe(false)
    expect(heard()).toContain("Confirmed")
  })

  it("empties when the promise fails, ready to be held again, and leaves the error to you", async () => {
    // Vitest listens for these too, and would fail the run.
    const others = process.listeners("unhandledRejection")
    process.removeAllListeners("unhandledRejection")
    const caught = vi.fn()
    process.on("unhandledRejection", caught)
    try {
      const onConfirm = vi.fn(() => Promise.reject(new Error("Offline")))
      const { button } = setup({ onConfirm })
      press(button)
      await wait(1300)
      letGo(button)
      await wait(700)
      expect(button.hasAttribute("data-full")).toBe(false)
      expect(heard()).not.toContain("Confirmed")
      press(button)
      await wait(1300)
      expect(onConfirm).toHaveBeenCalledTimes(2)
      await wait(700)
      vi.useRealTimers()
      await new Promise((resolve) => setTimeout(resolve, 10))
      expect(caught).toHaveBeenCalled()
      expect(caught.mock.calls[0]![0]).toEqual(new Error("Offline"))
    } finally {
      process.removeListener("unhandledRejection", caught)
      for (const listener of others) process.on("unhandledRejection", listener)
    }
  })

  it("does nothing when it's off", async () => {
    const { button, onConfirm } = setup({ disabled: true })
    press(button)
    await wait(2000)
    expect(onConfirm).not.toHaveBeenCalled()
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })
})
