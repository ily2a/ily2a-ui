// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { TimeInput } from "../time-input/time-input"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

// A segment takes typed text as the browser hands it over, before it lands.
const press = (target: HTMLElement, key: string) =>
  act(async () => {
    const event = new InputEvent("beforeinput", { data: key, inputType: "insertText", bubbles: true, cancelable: true })
    if (target.dispatchEvent(event)) fireEvent.input(target, { target: { value: (target as HTMLInputElement).value + key } })
  })

describe("TimeInput", () => {
  it("is a group named by its label, with a spinbutton for each part, and fills one part at a time", async () => {
    const onValueChange = vi.fn()
    render(<TimeInput label="Meeting time" hourCycle={24} onValueChange={onValueChange} />)
    const group = screen.getByRole("group", { name: "Meeting time" })
    const [hour, minute] = screen.getAllByRole("spinbutton")
    expect(hour).toHaveProperty("ariaLabel", "hour")
    expect(group.contains(minute!)).toBe(true)
    // Empty and away from it, the label rests where the time goes.
    expect(document.querySelector("label[data-floated]")).toBeNull()

    await act(async () => hour!.focus())
    for (const key of ["0", "9", "3", "0"]) await press(document.activeElement as HTMLElement, key)
    expect(onValueChange.mock.lastCall?.[0]).toBe("09:30")
    expect(document.querySelector("label[data-floated]")?.textContent).toBe("Meeting time")
  })

  it("starts at the first part wherever an empty field is pressed, and at the part pressed once there's a time", async () => {
    // Whether the browser may focus what's under the pointer.
    const pressOn = async (target: Element) => {
      let free = true
      await act(async () => {
        fireEvent.pointerDown(target)
        free = fireEvent.mouseDown(target)
        fireEvent.click(target)
      })
      return free
    }
    const { rerender } = render(<TimeInput key="empty" label="Meeting time" hourCycle={24} />)
    expect(await pressOn(screen.getAllByRole("spinbutton")[1]!)).toBe(false)
    expect(document.activeElement).toHaveProperty("ariaLabel", "hour")

    rerender(<TimeInput key="filled" label="Meeting time" defaultValue="09:30" hourCycle={24} />)
    expect(await pressOn(screen.getAllByRole("spinbutton")[1]!)).toBe(true)
  })

  it("floats its label from the server when it starts with a time, and submits it under its name", () => {
    render(
      <form>
        <TimeInput label="Opens at" name="opens" defaultValue="18:45" hourCycle={24} />
      </form>,
    )
    expect(document.querySelector("label[data-floated]")?.textContent).toBe("Opens at")
    expect(new FormData(document.querySelector("form")!).get("opens")).toBe("18:45")
  })

  it("shows as invalid outside min and max", () => {
    render(<TimeInput label="Opens at" defaultValue="07:00" min="09:00" max="17:30" hourCycle={24} />)
    expect(document.querySelector('[data-slot="field"]')?.hasAttribute("data-invalid")).toBe(true)
  })

  it("is disabled as a whole, not only part by part", () => {
    render(<TimeInput label="Pick-up" defaultValue="12:15" hourCycle={24} disabled />)
    expect(screen.getByRole("group", { name: "Pick-up" }).getAttribute("aria-disabled")).toBe("true")
    for (const part of screen.getAllByRole("spinbutton")) expect(part).toHaveProperty("disabled", true)
  })

  it("takes AM and PM on a 12-hour clock", () => {
    render(<TimeInput label="Alarm" defaultValue="18:45" hourCycle={12} />)
    const parts = screen.getAllByRole("spinbutton")
    expect(parts.map((part) => (part as HTMLInputElement).value)).toEqual(["06", "45", "PM"])
  })
})
