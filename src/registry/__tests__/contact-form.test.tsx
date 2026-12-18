// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { setupDom } from "./setup-dom"
import { ContactForm, type ContactValues } from "../contact-form/contact-form"

setupDom()
afterEach(cleanup)

function fill() {
  fireEvent.input(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Ily" } })
  fireEvent.input(screen.getByRole("textbox", { name: "Email" }), { target: { value: "ily@ily2a.net" } })
  fireEvent.input(screen.getByRole("textbox", { name: "Message" }), { target: { value: "Hello" } })
}

function send() {
  fireEvent.submit(document.querySelector("form") as HTMLFormElement)
}

describe("Contact form", () => {
  it("sends the three fields, then says so and leaves them", async () => {
    let values: ContactValues | undefined
    render(
      <ContactForm
        onSubmit={async (next) => {
          values = next
        }}
      />,
    )
    fill()
    await act(async () => send())
    expect(values).toEqual({ name: "Ily", email: "ily@ily2a.net", message: "Hello" })
    expect(screen.getByRole("status").textContent).toBe("Sent.")
    expect((screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement).disabled).toBe(true)
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true)
  })

  it("keeps the button busy until the send finishes", async () => {
    let release: () => void = () => {}
    const pending = new Promise<void>((resolve) => {
      release = resolve
    })
    render(<ContactForm onSubmit={() => pending} />)
    fill()
    await act(async () => send())
    expect(screen.getByRole("button", { name: "Send" }).getAttribute("aria-busy")).toBe("true")
    expect((screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement).disabled).toBe(true)
    await act(async () => release())
    expect(screen.getByRole("status").textContent).toBe("Sent.")
  })

  it("says it failed, and leaves the fields ready to try again", async () => {
    render(
      <ContactForm
        onSubmit={async () => {
          throw new Error("offline")
        }}
      />,
    )
    fill()
    await act(async () => send())
    expect(screen.getByRole("status").textContent).toBe("It didn't send. Try again.")
    expect((screen.getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement).disabled).toBe(false)
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(false)
  })
})
