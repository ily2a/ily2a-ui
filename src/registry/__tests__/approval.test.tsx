// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Approval } from "../approval/approval"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

describe("Approval", () => {
  it("never takes the focus as it appears, and puts no first", () => {
    render(<Approval title="Run it?" description="Because." alwaysLabel="Always run it" onAnswer={() => {}} />)
    expect(document.activeElement).toBe(document.body)
    expect(screen.getByRole("group", { name: "Run it?", description: "Because." })).toBeTruthy()
    expect(screen.getAllByRole("button").map(({ textContent }) => textContent)).toEqual(["Deny", "Always run it", "Allow once"])
  })

  it.each([["Deny", "denied", "Denied"], ["Always run it", "always", "Always allowed"], ["Allow once", "once", "Allowed once"]])("%s answers once, and folds into it", async (button, answer, outcome) => {
    const onAnswer = vi.fn()
    render(<Approval title="Run it?" alwaysLabel="Always run it" onAnswer={onAnswer} />)
    press(button)
    const group = await screen.findByRole("group", { name: `Run it? ${outcome}` })
    expect(onAnswer).toHaveBeenCalledExactlyOnceWith(answer)
    expect(document.activeElement).toBe(group)
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("waits for a promise, takes no second answer meanwhile, and asks again when it fails", async () => {
    let fail = () => {}
    const onAnswer = vi.fn(() => new Promise<void>((_, reject) => { fail = () => reject(new Error("no")) }))
    render(<Approval title="Run it?" onAnswer={onAnswer} />)
    const status = screen.getByRole("status")
    expect(status.textContent).toBe("")
    press("Allow once")
    press("Deny")
    expect(onAnswer).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("button", { name: "Deny" }).getAttribute("aria-disabled")).toBe("true")
    fail()
    await waitFor(() => expect(status.textContent).toBe("That didn't go through. Try again."))
    press("Allow once")
    expect(status.textContent).toBe("")
    expect(onAnswer).toHaveBeenCalledTimes(2)
  })

  it("asks again when the answer throws", async () => {
    render(<Approval title="Run it?" onAnswer={() => { throw new Error("no") }} />)
    press("Allow once")
    await waitFor(() => expect(screen.getByRole("status").textContent).not.toBe(""))
  })

  it("keeps what it was about behind the answer, and leaves the focus alone when that came from elsewhere", () => {
    const { rerender } = render(<Approval title="Run it?" onAnswer={() => {}}>rm -rf dist</Approval>)
    expect(screen.getByText("rm -rf dist")).toBeTruthy()
    rerender(<Approval title="Run it?" answer="expired" onAnswer={() => {}}>rm -rf dist</Approval>)
    expect(document.activeElement).toBe(document.body)
    expect(screen.queryByText("rm -rf dist")).toBeNull()
    const trigger = screen.getByRole("button", { name: "Run it? Not answered" })
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    fireEvent.click(trigger)
    expect(screen.getByText("rm -rf dist")).toBeTruthy()
  })
})
