// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { setupDom } from "./setup-dom"
import { ContactForm, type ContactValues } from "../contact-form/contact-form"

setupDom()
afterEach(cleanup)

const field = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name })
const button = () => screen.getByRole("button", { name: "Send" })
const readOnly = () => ["Name", "Email", "Message"].map((name) => field(name).readOnly)

function fill() {
  fireEvent.input(field("Name"), { target: { value: "Ily" } })
  fireEvent.input(field("Email"), { target: { value: "ily@ily2a.net" } })
  fireEvent.input(field("Message"), { target: { value: "Hello" } })
}

function send() {
  fireEvent.submit(document.querySelector("form") as HTMLFormElement)
}

/** A send that waits until you settle it. */
function slowSend() {
  let settle = { resolve: () => {}, reject: () => {} }
  const onSubmit = vi.fn((_: ContactValues) => new Promise<void>((resolve, reject) => { settle = { resolve, reject } }))
  return { onSubmit, resolve: () => act(async () => settle.resolve()), reject: () => act(async () => settle.reject()) }
}

describe("Contact form", () => {
  it("sends the three fields, then says so and leaves them", async () => {
    const onSubmit = vi.fn(async (_: ContactValues) => {})
    render(<ContactForm onSubmit={onSubmit} />)
    fill()
    await act(async () => send())
    expect(onSubmit.mock.calls).toEqual([[{ name: "Ily", email: "ily@ily2a.net", message: "Hello" }]])
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Sent."))
    expect(field("Message").value).toBe("Hello")
    expect(readOnly()).toEqual([true, true, true])
    expect(button().getAttribute("aria-disabled")).toBe("true")
  })

  it("asks for all three, and for a real email", () => {
    render(<ContactForm onSubmit={() => {}} />)
    expect(["Name", "Email", "Message"].map((name) => field(name).required)).toEqual([true, true, true])
    expect(field("Email").type).toBe("email")
  })

  it("keeps the button busy until the send finishes, and the focus in the field", async () => {
    const { onSubmit, resolve } = slowSend()
    render(<ContactForm onSubmit={onSubmit} />)
    fill()
    field("Email").focus()
    await act(async () => send())
    expect(button().getAttribute("aria-busy")).toBe("true")
    expect(readOnly()).toEqual([true, true, true])
    // A disabled field would drop it.
    expect(document.activeElement).toBe(field("Email"))
    await resolve()
    // On a slow run the spinner has shown by now, and holdSpinner keeps the result back for its 500ms.
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Sent."))
    expect(document.activeElement).toBe(field("Email"))
  })

  it("sends once, however many times Enter is pressed", async () => {
    const { onSubmit, resolve } = slowSend()
    render(<ContactForm onSubmit={onSubmit} />)
    fill()
    // Both before React has drawn the first.
    await act(async () => { send(); send() })
    await act(async () => send())
    await resolve()
    await act(async () => send())
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it("says it failed, and leaves the fields ready to try again", async () => {
    const { onSubmit, resolve, reject } = slowSend()
    render(<ContactForm onSubmit={onSubmit} />)
    fill()
    await act(async () => send())
    await reject()
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("It didn't send. Try again."))
    expect(readOnly()).toEqual([false, false, false])
    expect(button().hasAttribute("aria-disabled")).toBe(false)
    await act(async () => send())
    expect(screen.getByRole("status").textContent).toBe("")
    await resolve()
    expect(onSubmit).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Sent."))
  })

  it("has its status in the page before there's anything to say, so screen readers hear it", async () => {
    render(<ContactForm onSubmit={() => {}} />)
    const status = screen.getByRole("status")
    expect(status.textContent).toBe("")
    fill()
    await act(async () => send())
    expect(screen.getByRole("status")).toBe(status)
  })

  it("never puts the message in the address bar, even before the page's JavaScript has loaded", () => {
    render(<ContactForm onSubmit={() => {}} />)
    expect(document.querySelector("form")!.method).toBe("post")
  })
})
