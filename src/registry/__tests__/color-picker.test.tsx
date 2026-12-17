// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ColorField, ColorPicker } from "../color-picker/color-picker"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const type = (field: HTMLElement, text: string) => {
  act(() => field.focus())
  fireEvent.input(field, { target: { value: text } })
  fireEvent.keyDown(field, { key: "Enter" })
}

describe("ColorPicker", () => {
  it("reads any CSS colour, and puts back text that isn't one", () => {
    const onValueChange = vi.fn()
    render(<ColorPicker label="Brand" defaultValue="#7b59d7" onValueChange={onValueChange} />)
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Color" })
    expect(field.value).toBe("#7b59d7")
    type(field, "tomato")
    expect(onValueChange.mock.lastCall![0]).toBe("#ff6347")
    expect(field.value).toBe("#ff6347")
    type(field, "nope")
    expect(field.value).toBe("#ff6347")
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it("takes a see-through colour only with alpha", () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<ColorPicker label="Brand" defaultValue="#ffffff" onValueChange={onValueChange} />)
    const field = () => screen.getByRole<HTMLInputElement>("textbox")
    type(field(), "#ff000080")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field().value).toBe("#ffffff")
    expect(screen.queryByRole("slider", { name: "Opacity" })).toBeNull()
    rerender(<ColorPicker label="Brand" defaultValue="#ffffff" alpha alphaLabel="Opacity" onValueChange={onValueChange} />)
    type(field(), "#ff000080")
    expect(onValueChange.mock.lastCall![0]).toBe("#ff000080")
    expect(screen.getByRole("slider", { name: "Opacity" }).getAttribute("aria-valuetext")).toBe("50%")
  })

  it("moves with the arrow keys, and picks a preset", () => {
    const onValueCommit = vi.fn()
    render(<ColorPicker label="Brand" defaultValue="#ff0000" presets={["#00ff00", { label: "Sky", value: "#0ea5e9" }]} onValueCommit={onValueCommit} />)
    const hue = screen.getByRole("slider", { name: "Hue" })
    fireEvent.keyDown(hue, { key: "ArrowRight" })
    fireEvent.keyUp(hue, { key: "ArrowRight" })
    expect(hue.getAttribute("aria-valuenow")).toBe("1")
    fireEvent.click(screen.getByRole("option", { name: "Sky" }))
    expect(onValueCommit.mock.lastCall![0]).toBe("#0ea5e9")
    expect(screen.getByRole("option", { name: "Sky" }).getAttribute("aria-selected")).toBe("true")
  })
})

describe("ColorField", () => {
  it("is a labelled field that submits its colour once, with its error", () => {
    const { container } = render(
      <form>
        <ColorField label="Accent" name="accent" defaultValue="#7b59d7" error="Pick a darker one." />
      </form>,
    )
    const field = screen.getByRole("textbox", { name: "Accent" })
    expect(field.getAttribute("aria-invalid")).toBe("true")
    expect(document.getElementById(field.getAttribute("aria-describedby")!.split(" ")[0]!)?.textContent).toBe("Pick a darker one.")
    expect(new FormData(container.querySelector("form")!).getAll("accent")).toEqual(["#7b59d7"])
  })

  it("opens the picker from its swatch", async () => {
    render(<ColorField label="Accent" defaultValue="#7b59d7" />)
    expect(screen.queryByRole("slider")).toBeNull()
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Choose a color" })))
    // jsdom has no top layer, so the open panel is not in its accessibility tree.
    expect((await screen.findByRole("dialog", { hidden: true })).getAttribute("aria-label")).toBe("Choose a color")
    expect(screen.getAllByRole("slider", { hidden: true })).toHaveLength(2)
  })

  it("can't be opened or typed in while disabled", () => {
    render(<ColorField label="Accent" disabled />)
    expect(screen.getByRole<HTMLInputElement>("textbox").disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true)
  })
})
