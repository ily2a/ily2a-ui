// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Conversation } from "../conversation/conversation"
import { Message } from "../message/message"
import { NumberInput } from "../number-input/number-input"
import { Questionnaire, type Question } from "../questionnaire/questionnaire"
import { Rating } from "../rating/rating"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const QUESTIONS: Question[] = [
  { name: "where", title: "Where?", options: [{ value: "sea", label: "The sea" }, { value: "hills", label: "The hills" }], other: "Somewhere else" },
  { name: "bring", title: "Bring what?", multiple: true, optional: true, options: [{ value: "lunch", label: "Lunch" }, { value: "dog", label: "The dog" }] },
  { name: "when", title: "When?", options: [{ value: "early", label: "Early" }] },
]
const press = (name: string, role = "button") => fireEvent.click(screen.getByRole(role, { name }))

describe("Questionnaire", () => {
  it("asks one at a time, and hands every answer over once", () => {
    const onDone = vi.fn()
    render(<Questionnaire questions={QUESTIONS} onDone={onDone} />)
    expect(document.activeElement).toBe(document.body)
    expect(screen.getByRole("radiogroup", { name: "Where?", description: "1 of 3" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Next" }).getAttribute("aria-disabled")).toBe("true")
    press("The sea", "radio")
    press("Next")
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Lunch" }))
    press("Lunch", "checkbox")
    press("The dog", "checkbox")
    press("Next")
    press("Early", "radio")
    expect(onDone).not.toHaveBeenCalled()
    press("Send")
    expect(onDone).toHaveBeenCalledExactlyOnceWith({ where: ["sea"], bring: ["lunch", "dog"], when: ["early"] })
    expect(screen.queryByRole("button")).toBeNull()
    expect((document.activeElement as HTMLElement).dataset.slot).toBe("questionnaire")
    expect(screen.getByText("The sea").tagName).toBe("DD")
  })

  it("takes an answer of your own in place of the one you picked, and keeps it when you go back", () => {
    const onDone = vi.fn()
    render(<Questionnaire questions={QUESTIONS} onDone={onDone} />)
    press("The sea", "radio")
    fireEvent.change(screen.getByRole("textbox", { name: "Somewhere else" }), { target: { value: " The moon " } })
    expect(screen.getByRole("radio", { name: "The sea" }).getAttribute("aria-checked")).toBe("false")
    press("Next")
    press("Back")
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe(" The moon ")
    press("Next")
    press("Skip")
    press("Early", "radio")
    press("Send")
    expect(onDone).toHaveBeenCalledWith({ where: ["The moon"], bring: [], when: ["early"] })
    expect(screen.getByText("Skipped")).toBeTruthy()
  })

  it("only shows the answers it's given", () => {
    render(<Questionnaire questions={QUESTIONS} answers={{ where: ["hills"], bring: [], when: ["early"] }} onDone={() => {}} />)
    expect(screen.getByText("The hills")).toBeTruthy()
    expect(screen.queryByRole("radio")).toBeNull()
  })
})

describe("NumberInput", () => {
  const field = () => screen.getByRole("textbox", { name: "Guests" }) as HTMLInputElement

  it("steps within its limits and says the number", () => {
    const onValueChange = vi.fn()
    render(<NumberInput label="Guests" defaultValue={2} min={1} max={3} onValueChange={onValueChange} />)
    fireEvent.keyDown(field(), { key: "ArrowUp" })
    expect(field().value).toBe("3")
    expect(onValueChange.mock.lastCall?.[0]).toBe(3)
    expect(screen.getByRole("button", { name: "Increase", hidden: true }).hasAttribute("data-disabled")).toBe(true)
  })

  it("rolls the digits when it steps, not when you type", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList)
    render(<NumberInput label="Guests" defaultValue={9} />)
    const rolling = () => document.querySelector("[data-rolling]")
    expect(rolling()).toBeNull()
    fireEvent.input(field(), { target: { value: "19" } })
    expect(rolling()).toBeNull()
    fireEvent.keyDown(field(), { key: "ArrowUp" })
    expect(field().value).toBe("20")
    expect(rolling()?.getAttribute("aria-hidden")).toBe("true")
  })

  it("shows an error of yours under the field", () => {
    render(<NumberInput label="Guests" defaultValue={9} error="Only 4 are left." />)
    expect(field().getAttribute("aria-invalid")).toBe("true")
    expect(screen.getByText("Only 4 are left.")).toBeTruthy()
  })
})

describe("Rating", () => {
  it("is a radio group named by its label", () => {
    const onValueChange = vi.fn()
    render(<Rating label="Your stay" onValueChange={onValueChange} />)
    expect(screen.getByRole("radiogroup", { name: "Your stay" })).toBeTruthy()
    press("4 stars", "radio")
    expect(onValueChange.mock.lastCall?.[0]).toBe(4)
    expect(document.querySelectorAll("[data-filled]")).toHaveLength(4)
  })

  it("read only, it's an image that says its score, with the last star partly lit", () => {
    render(<Rating readOnly label="Average" value={4.2} />)
    expect(screen.getByRole("img", { name: "4.2 stars" })).toBeTruthy()
    const last = [...document.querySelectorAll<SVGElement>("[data-partial] svg")].at(-1)
    expect(last?.style.getPropertyValue("--rest")).toBe("80%")
  })
})

describe("Conversation, pinning the question", () => {
  it("leaves room under a short answer, and lets go of the end once the answer is longer than the view", async () => {
    let measure = () => {}
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) {
        // The pin's comes first: the one that follows the end is made after it.
        if (measure.name !== "pin") measure = { pin: () => callback() }.pin
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    })
    let answer = 40
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(300)
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return { top: 0, bottom: this.matches("[data-from=assistant]") ? 60 + answer : 40 } as DOMRect
    })
    const { rerender } = render(<Conversation pinQuestion><Message from="assistant">Hi</Message></Conversation>)
    const column = screen.getByRole("log").firstElementChild as HTMLElement
    expect(column.style.paddingBottom).toBe("")
    rerender(
      <Conversation pinQuestion>
        <Message key="q" from="user">Why?</Message>
        <Message key="a" from="assistant" status="thinking" />
      </Conversation>,
    )
    await waitFor(() => expect(column.style.paddingBottom).toBe("176px"))
    answer = 600
    act(() => measure())
    expect(column.style.paddingBottom).toBe("24px")
    // A Trace folded: your question still has to fit at the top.
    answer = 100
    act(() => measure())
    expect(column.style.paddingBottom).toBe("116px")
  })
})
