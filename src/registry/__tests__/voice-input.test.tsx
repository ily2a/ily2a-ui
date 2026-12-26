// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { VoiceInput, type VoiceInputProps, type VoiceListener } from "../voice-input/voice-input"
import { browserSpeech } from "../voice-input/voice-source"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom can't draw. The bars are only for the eye.
beforeAll(() => void (HTMLCanvasElement.prototype.getContext = (() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.documentElement.lang = ""
})

const heard = () => [...document.querySelectorAll("[data-ui-sdk-announcer]")].map((node) => node.textContent).join(" ")
const say = (words: string, ear: VoiceListener) => act(() => ear.onWords(words))

function setup(props: Partial<VoiceInputProps> = {}) {
  const onValueChange = vi.fn()
  const ears: (VoiceListener & { end: () => void; fail: (name: string) => void })[] = []
  const source = (listener: VoiceListener) =>
    new Promise<void>((resolve, reject) => void ears.push({ ...listener, end: resolve, fail: (name) => reject(new DOMException("No", name)) }))
  const view = render(<VoiceInput source={source} onValueChange={onValueChange} {...props} />)
  const speak = () => screen.queryByRole("button", { name: "Press to speak" })
  const start = () => {
    speak()!.focus()
    fireEvent.click(speak()!)
    return ears.at(-1)!
  }
  // UI SDK's announcer is a status too.
  const problem = () => view.container.querySelector("[role=status]")!.textContent
  return { ...view, problem, onValueChange, start, speak, ears, done: () => screen.queryByRole("button", { name: "Done" }) }
}

describe("VoiceInput", () => {
  it("listens in the page's language, writes as you speak, and Done adds it to the text", async () => {
    document.documentElement.lang = "en-GB"
    const { onValueChange, start, speak, done } = setup({ value: "Buy milk" })
    const ear = start()
    expect(ear.lang).toBe("en-GB")
    expect(document.activeElement).toBe(done())
    expect(screen.getByText("Listening…")).toBeTruthy()
    say("and eggs", ear)
    expect(screen.getByText("and eggs")).toBeTruthy()
    // Not word by word, over your own voice.
    expect(heard()).not.toContain("and eggs")
    fireEvent.click(done()!)
    expect(onValueChange.mock.calls).toEqual([["Buy milk and eggs", "and eggs"]])
    expect(ear.signal.aborted).toBe(true)
    expect(document.activeElement).toBe(speak())
    await waitFor(() => expect(heard()).toContain("and eggs"))
    // What comes late is nobody's.
    say("and bread", ear)
    act(() => ear.end())
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it.each([["Cancel", (cancel: HTMLElement) => fireEvent.click(cancel)], ["Escape", (cancel: HTMLElement) => fireEvent.keyDown(cancel, { key: "Escape" })]])("%s stops it, and leaves the text alone", (_, stop) => {
    const { onValueChange, start, speak } = setup()
    const ear = start()
    say("never mind", ear)
    act(() => void stop(screen.getByRole("button", { name: "Cancel" })))
    expect(ear.signal.aborted).toBe(true)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(speak())
    // The next time starts clean.
    start()
    expect(screen.queryByText("never mind")).toBeNull()
  })

  it("isn't ended by the Enter that started it, still held", () => {
    const { start, done } = setup()
    start()
    expect(fireEvent.keyDown(done()!, { key: "Enter", repeat: true })).toBe(false)
    expect(done()).toBeTruthy()
  })

  it("keeps what it has when it ends by itself, breaks off, or the page is hidden", async () => {
    const { onValueChange, start, problem } = setup()
    const first = start()
    say("one", first)
    await act(async () => first.end())
    const second = start()
    say("two", second)
    await act(async () => second.fail("AbortError"))
    expect(problem()).toBe("")
    const third = start()
    say("three", third)
    vi.spyOn(document, "hidden", "get").mockReturnValue(true)
    act(() => void document.dispatchEvent(new Event("visibilitychange")))
    expect(third.signal.aborted).toBe(true)
    expect(onValueChange.mock.calls.map(([, said]) => said)).toEqual(["one", "two", "three"])
  })

  it.each([
    ["NotAllowedError", "The microphone is off for this page. Turn it on in your browser's settings."],
    ["NotFoundError", "There's no microphone here, or this browser can't write down speech."],
    ["NotSupportedError", "There's no microphone here, or this browser can't write down speech."],
    ["AbortError", "Pardon?"],
  ])("says why after a %s, until the next try", async (name, message) => {
    const { start, problem } = setup({ messages: { failed: "Pardon?" } })
    expect(problem()).toBe("")
    const ear = start()
    await act(async () => ear.fail(name))
    expect(problem()).toBe(message)
    start()
    expect(problem()).toBe("")
  })

  it("stops listening when it's taken off the page", () => {
    const { start, unmount } = setup()
    const ear = start()
    unmount()
    expect(ear.signal.aborted).toBe(true)
  })

  it("can't be pressed when it's off", () => {
    const { speak, ears } = setup({ disabled: true })
    fireEvent.click(speak()!)
    expect(ears).toHaveLength(0)
  })
})

describe("browserSpeech", () => {
  class Speech extends EventTarget {
    static last: Speech
    lang = ""
    continuous = false
    interimResults = false
    started = false
    constructor() {
      super()
      Speech.last = this
    }
    start() {
      this.started = true
    }
    abort() {
      this.dispatchEvent(new Event("end"))
    }
    say(...phrases: string[]) {
      this.dispatchEvent(Object.assign(new Event("result"), { results: phrases.map((transcript) => [{ transcript }]) }))
    }
    fail(error: string) {
      this.dispatchEvent(Object.assign(new Event("error"), { error }))
      this.dispatchEvent(new Event("end"))
    }
  }

  function listen() {
    vi.stubGlobal("webkitSpeechRecognition", Speech)
    const stop = new AbortController()
    const onWords = vi.fn()
    const over = browserSpeech({ lang: "fr-FR", signal: stop.signal, onWords, onLevel: vi.fn() })
    return { over, onWords, stop, ear: Speech.last }
  }

  it("hands over everything said so far, as one line", async () => {
    const { over, onWords, stop, ear } = listen()
    expect(ear).toMatchObject({ lang: "fr-FR", continuous: true, interimResults: true, started: true })
    ear.say("Prends les clés")
    ear.say("Prends les clés", " à six heures")
    expect(onWords).toHaveBeenLastCalledWith("Prends les clés à six heures")
    // Android says it all again in each result.
    ear.say("Prends", "Prends les", "prends les clés")
    expect(onWords).toHaveBeenLastCalledWith("prends les clés")
    stop.abort()
    await expect(over).resolves.toBeUndefined()
  })

  it.each([["not-allowed", "NotAllowedError"], ["service-not-allowed", "NotAllowedError"], ["audio-capture", "NotFoundError"], ["language-not-supported", "NotSupportedError"], ["network", "AbortError"]])("says %s as a %s", async (error, name) => {
    const { over, ear } = listen()
    ear.fail(error)
    await expect(over).rejects.toMatchObject({ name })
  })

  it("says so when it heard nothing, or when there's no recognition here", async () => {
    const { over, ear } = listen()
    ear.dispatchEvent(new Event("end"))
    await expect(over).rejects.toMatchObject({ name: "AbortError", message: "no-speech" })
    vi.unstubAllGlobals()
    await expect(browserSpeech({ lang: "en", signal: new AbortController().signal, onWords: vi.fn(), onLevel: vi.fn() })).rejects.toMatchObject({ name: "NotSupportedError" })
  })
})
