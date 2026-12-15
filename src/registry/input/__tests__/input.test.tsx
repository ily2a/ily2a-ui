// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { setupDom } from "../../__tests__/setup-dom"
import { Input, InputButton, InputClear, PasswordInput } from "../input"

setupDom()
afterEach(cleanup)

const labelOf = (name: string) => screen.getByText(name).closest("label") as HTMLLabelElement
const floated = (name: string) => labelOf(name).hasAttribute("data-floated")

describe("Input", () => {
  it("is a text field named by its label, and described by its description", () => {
    render(<Input label="Email" type="email" description="For receipts only." />)
    const field = screen.getByRole("textbox", { name: "Email" })
    expect(field.getAttribute("type")).toBe("email")
    const described = field.getAttribute("aria-describedby") ?? ""
    expect(document.getElementById(described.split(" ")[0] ?? "")?.textContent).toBe("For receipts only.")
  })

  it("floats the label on focus and keeps it up once there's text", async () => {
    render(<Input label="Name" />)
    const field = screen.getByRole("textbox", { name: "Name" })
    expect(floated("Name")).toBe(false)
    await act(async () => field.focus())
    expect(floated("Name")).toBe(true)
    fireEvent.input(field, { target: { value: "Ily" } })
    await act(async () => field.blur())
    expect(floated("Name")).toBe(true)
  })

  it("starts floated with a default value", () => {
    render(<Input label="City" defaultValue="Paris" />)
    expect(floated("City")).toBe(true)
  })

  it("shows your error, marks the field invalid and describes it with the message", () => {
    render(<Input label="Email" error="That email is taken." />)
    const field = screen.getByRole("textbox", { name: "Email" })
    expect(field.getAttribute("aria-invalid")).toBe("true")
    expect(screen.getByText("That email is taken.")).toBeTruthy()
    const ids = (field.getAttribute("aria-describedby") ?? "").split(" ")
    expect(ids.some((id) => document.getElementById(id)?.textContent === "That email is taken.")).toBe(true)
  })

  it("shows the browser's message once a submit finds it invalid", async () => {
    render(
      <form>
        <Input label="Email" name="email" required />
        <button type="submit">Send</button>
      </form>,
    )
    const field = screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement
    expect(field.getAttribute("aria-invalid")).toBeNull()
    await act(async () => fireEvent.submit(field.form as HTMLFormElement))
    await act(async () => fireEvent.invalid(field))
    expect(field.getAttribute("aria-invalid")).toBe("true")
  })

  it("puts what you pass in end beside the field, and leaves it room", () => {
    render(<Input label="Search" end={<InputButton aria-label="Clear" />} />)
    expect(screen.getByRole("button", { name: "Clear" }).getAttribute("type")).toBe("button")
    expect(screen.getByRole("textbox", { name: "Search" }).className).toContain("pr-11")
  })
})

describe("InputClear", () => {
  it("shows only while there's text, empties the field and puts focus back", async () => {
    render(<Input label="Search" type="search" end={<InputClear aria-label="Clear search" />} />)
    const field = screen.getByRole("searchbox", { name: "Search" }) as HTMLInputElement
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull()
    await act(async () => fireEvent.input(field, { target: { value: "ily" } }))
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Clear search" })))
    expect(field.value).toBe("")
    expect(document.activeElement).toBe(field)
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull()
  })
})

describe("Input states", () => {
  it("disabled: the field can't be focused or edited, and the whole field dims", () => {
    render(<Input label="Email" disabled />)
    const field = screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement
    expect(field.disabled).toBe(true)
    const root = field.closest("[data-slot=field]") as HTMLElement
    expect(root.hasAttribute("data-disabled")).toBe(true)
    expect(root.className).toContain("data-[disabled]:opacity-50")
  })

  it("floats the label when the browser autofills, before any value is reported", async () => {
    render(<Input label="Email" type="email" />)
    const field = screen.getByRole("textbox", { name: "Email" })
    field.matches = ((selector: string) => selector === ":autofill") as unknown as typeof field.matches
    await act(async () => field.dispatchEvent(new Event("transitionrun", { bubbles: true })))
    expect(floated("Email")).toBe(true)
  })
})

describe("PasswordInput", () => {
  it("disabled: disables the field and its toggle", () => {
    render(<PasswordInput label="Password" disabled />)
    expect((screen.getByLabelText("Password", { selector: "input" }) as HTMLInputElement).disabled).toBe(true)
    expect((screen.getByRole("button", { name: "Show password" }) as HTMLButtonElement).disabled).toBe(true)
  })

  it("says Caps Lock is on while it is, in a live region", async () => {
    render(<PasswordInput label="Password" />)
    const field = screen.getByLabelText("Password", { selector: "input" })
    await act(async () => field.focus())
    expect(screen.queryByText("Caps Lock is on.")).toBeNull()
    await act(async () => fireEvent.keyDown(field, { key: "A", modifierCapsLock: true }))
    const warning = screen.getByText("Caps Lock is on.")
    expect(warning.closest("[aria-live]")).toBeTruthy()
    await act(async () => fireEvent.keyUp(field, { key: "CapsLock", modifierCapsLock: false }))
    expect(screen.queryByText("Caps Lock is on.")).toBeNull()
  })

  it("is a password field with a toggle that shows it and keeps its name", async () => {
    render(<PasswordInput label="Password" />)
    const field = screen.getByLabelText("Password", { selector: "input" }) as HTMLInputElement
    expect(field.type).toBe("password")
    const toggle = screen.getByRole("button", { name: "Show password" })
    expect(toggle.getAttribute("aria-pressed")).toBe("false")
    await act(async () => fireEvent.click(toggle))
    expect(field.type).toBe("text")
    expect(screen.getByRole("button", { name: "Show password" }).getAttribute("aria-pressed")).toBe("true")
  })

  it("leaves the label down when focus is on the toggle, not the field", async () => {
    render(<PasswordInput label="Password" />)
    await act(async () => screen.getByRole("button", { name: "Show password" }).focus())
    expect(floated("Password")).toBe(false)
  })
})
