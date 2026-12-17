// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { preloadFeatures } from "motion/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { TagInput } from "../tag-input/tag-input"
import { setupDom } from "./setup-dom"

setupDom()
beforeAll(async () => void (await preloadFeatures()))
afterEach(cleanup)

const field = () => screen.getByLabelText<HTMLInputElement>("Tags", { selector: "input" })
const type = (text: string) => {
  act(() => field().focus())
  fireEvent.input(field(), { target: { value: text } })
}
const enter = () => fireEvent.keyDown(field(), { key: "Enter" })

describe("TagInput", () => {
  it("is a plain text field without suggestions, and adds on Enter, a comma or leaving", () => {
    const onValueChange = vi.fn()
    render(<TagInput label="Tags" onValueChange={onValueChange} />)
    expect(screen.queryByRole("combobox")).toBeNull()
    type(" one ")
    enter()
    expect(onValueChange.mock.lastCall![0]).toEqual(["one"])
    expect(field().value).toBe("")
    type("two,")
    expect(onValueChange.mock.lastCall![0]).toEqual(["one", "two"])
    expect(field().value).toBe("")
    type("three")
    act(() => field().blur())
    expect(onValueChange.mock.lastCall![0]).toEqual(["one", "two", "three"])
    expect(screen.getByRole("group", { name: "three" })).toBeTruthy()
  })

  it("makes a tag of each line in a pasted list, around what was typed", () => {
    const onValueChange = vi.fn()
    render(<TagInput label="Tags" onValueChange={onValueChange} />)
    type("a")
    fireEvent.paste(field(), { clipboardData: { getData: () => "b\nc; d,\n" } })
    expect(onValueChange.mock.lastCall![0]).toEqual(["ab", "c", "d"])
  })

  it("keeps text it can't add, and says why", () => {
    const onValueChange = vi.fn()
    render(<TagInput label="Tags" validate={(tag) => (tag.includes("@") ? null : "Not an email.")} onValueChange={onValueChange} />)
    type("nope,")
    expect(field().value).toBe("nope")
    expect(screen.getByText("Not an email.")).toBeTruthy()
    expect(field().getAttribute("aria-invalid")).toBe("true")
    act(() => field().blur())
    expect(field().value).toBe("nope")
    expect(onValueChange).not.toHaveBeenCalled()
    type("nope@a.b")
    expect(screen.queryByText("Not an email.")).toBeNull()
    enter()
    expect(onValueChange.mock.lastCall![0]).toEqual(["nope@a.b"])
  })

  it("takes each tag once, and stops at the maximum", () => {
    const onValueChange = vi.fn()
    render(<TagInput label="Tags" defaultValue={["One"]} max={2} onValueChange={onValueChange} />)
    type("one")
    enter()
    expect(screen.getByText("One is already there.")).toBeTruthy()
    expect(onValueChange).not.toHaveBeenCalled()
    type("two")
    enter()
    type("three")
    enter()
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(screen.getByText("That's as many as it takes.")).toBeTruthy()
    expect(field().value).toBe("three")
  })

  it("removes with Backspace and with the cross", async () => {
    const onValueChange = vi.fn()
    render(<TagInput label="Tags" defaultValue={["a", "b", "c"]} onValueChange={onValueChange} />)
    act(() => field().focus())
    fireEvent.keyDown(field(), { key: "Backspace" })
    expect(onValueChange.mock.lastCall![0]).toEqual(["a", "b"])
    fireEvent.click(screen.getByRole("button", { name: "Remove a" }))
    expect(onValueChange.mock.lastCall![0]).toEqual(["b"])
    await waitFor(() => expect(screen.getAllByRole("group").filter((each) => each.dataset.slot === "combobox-chip")).toHaveLength(1))
  })

  it("picks a suggestion, or takes only those", async () => {
    const onValueChange = vi.fn()
    render(<TagInput label="Tags" suggestions={["Motion", "React"]} onlySuggestions onValueChange={onValueChange} />)
    type("vue")
    enter()
    expect(onValueChange).not.toHaveBeenCalled()
    type("rea")
    await act(async () => {})
    enter()
    expect(onValueChange.mock.lastCall![0]).toEqual(["React"])
    expect(field().value).toBe("")
  })

  it("keeps every letter when the list closes because nothing matches, and on Escape", async () => {
    render(<TagInput label="Tags" suggestions={["Illusion", "React"]} />)
    const word = "Illustration"
    for (let end = 1; end <= word.length; end++) {
      type(field().value + word[end - 1])
      await act(async () => {})
      expect(field().value).toBe(word.slice(0, end))
    }
    type("Rea")
    await act(async () => {})
    fireEvent.keyDown(field(), { key: "Escape" })
    await act(async () => {})
    expect(field().value).toBe("Rea")
  })

  it("closes the list when you leave, even when nothing matched", async () => {
    render(<TagInput label="Tags" suggestions={["Motion", "React"]} />)
    type("new")
    await act(async () => {})
    act(() => field().blur())
    await act(async () => {})
    expect(screen.getByRole("group", { name: "new" })).toBeTruthy()
    expect(field().getAttribute("aria-expanded")).toBe("false")
  })

  it("says it's full instead of opening the list, and doesn't open by itself after", async () => {
    render(<TagInput label="Tags" suggestions={["Motion", "React"]} onlySuggestions max={1} />)
    type("mot")
    await act(async () => {})
    enter()
    await act(async () => {})
    type("rea")
    await act(async () => {})
    expect(field().getAttribute("aria-expanded")).toBe("false")
    enter()
    expect(screen.getByText("That's as many as it takes.")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Remove Motion" }))
    await act(async () => {})
    expect(field().getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByText("That's as many as it takes.")).toBeNull()
  })

  it("submits one value per tag, and goes back to its first ones on reset", async () => {
    const { container } = render(<form><TagInput label="Tags" name="tags" defaultValue={["a", "b"]} /></form>)
    const form = container.querySelector("form")!
    type("c")
    enter()
    expect(new FormData(form).getAll("tags")).toEqual(["a", "b", "c"])
    await act(async () => form.reset())
    expect(new FormData(form).getAll("tags")).toEqual(["a", "b"])
    await waitFor(() => expect(screen.queryByRole("group", { name: "c" })).toBeNull())
  })
})
