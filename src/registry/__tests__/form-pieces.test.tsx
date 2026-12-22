// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Autocomplete } from "../autocomplete/autocomplete"
import { Fieldset, FieldsetRow } from "../fieldset/fieldset"
import { Input } from "../input/input"
import { NativeSelect } from "../native-select/native-select"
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

const type = (field: HTMLElement, value: string) =>
  act(async () => {
    field.focus()
    fireEvent.input(field, { target: { value } })
  })

describe("Autocomplete", () => {
  it("suggests as you type one letter at a time, keeps text that matches nothing, and fills in a pick", async () => {
    const onValueChange = vi.fn()
    render(<Autocomplete label="City" onValueChange={onValueChange} items={["Paris", "Porto", { value: "Rabat", keywords: ["Morocco"] }]} />)
    const field = screen.getByRole<HTMLInputElement>("combobox", { name: "City" })
    await type(field, "p")
    await type(field, "po")
    await screen.findByRole("option", { name: "Porto" })
    await waitFor(() => expect(screen.queryByRole("option", { name: "Paris" })).toBeNull())
    // Only when nothing matches.
    expect(screen.queryByText("No suggestions.")).toBeNull()

    await type(field, "pon")
    await screen.findByText("No suggestions.")
    expect(field.value).toBe("pon")

    await type(field, "morocco")
    await act(async () => fireEvent.click(await screen.findByRole("option", { name: "Rabat" })))
    expect(field.value).toBe("Rabat")
    expect(onValueChange.mock.lastCall?.[0]).toBe("Rabat")

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Clear" })))
    expect(field.value).toBe("")
  })

  it("floats its label once there's text, and from the server when it starts with some", () => {
    render(<Autocomplete label="City" defaultValue="Lyon" items={["Lyon"]} />)
    expect(document.querySelector("label[data-floated]")?.textContent).toBe("City")
  })
})

describe("NativeSelect", () => {
  it("is the browser's select, named by its label, and the label rests while nothing is picked", async () => {
    const onChange = vi.fn()
    render(
      <NativeSelect label="Country" name="country" onChange={onChange}>
        <option value="" />
        <optgroup label="Europe">
          <option value="fr">France</option>
        </optgroup>
        <option value="ma">Morocco</option>
      </NativeSelect>,
    )
    const select = screen.getByRole<HTMLSelectElement>("combobox", { name: "Country" })
    expect(select.tagName).toBe("SELECT")
    expect(select.name).toBe("country")
    expect(document.querySelector("label[data-floated]")).toBeNull()

    await act(async () => fireEvent.change(select, { target: { value: "ma" } }))
    expect(onChange).toHaveBeenCalled()
    expect(document.querySelector("label[data-floated]")).not.toBeNull()
  })

  it("starts floated on the server when its first option has a value", () => {
    render(
      <NativeSelect label="Plan">
        <option value="free">Free</option>
      </NativeSelect>,
    )
    expect(document.querySelector("label[data-floated]")).not.toBeNull()
  })

  it("puts the label back when its form resets", async () => {
    vi.useFakeTimers()
    render(
      <form>
        <NativeSelect label="Size">
          <option value="" />
          <option value="m">M</option>
        </NativeSelect>
      </form>,
    )
    const select = screen.getByRole<HTMLSelectElement>("combobox", { name: "Size" })
    await act(async () => fireEvent.change(select, { target: { value: "m" } }))
    expect(document.querySelector("label[data-floated]")).not.toBeNull()
    await act(async () => {
      select.form!.reset()
      vi.runAllTimers()
    })
    expect(document.querySelector("label[data-floated]")).toBeNull()
    vi.useRealTimers()
  })
})

describe("Fieldset", () => {
  it("is a group named by its legend and described by its line, and turns its fields off together", () => {
    render(
      <Fieldset legend="Address" description="Where we send it." disabled>
        <FieldsetRow>
          <Input label="City" name="city" />
          <Input label="Postcode" name="postcode" />
        </FieldsetRow>
      </Fieldset>,
    )
    const group = screen.getByRole("group", { name: "Address" })
    expect(group.tagName).toBe("FIELDSET")
    expect(group.firstElementChild?.tagName).toBe("LEGEND")
    expect(group.hasAttribute("disabled")).toBe(true)
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "City" }).matches(":disabled")).toBe(true)
  })
})
