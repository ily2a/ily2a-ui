// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Attachment, AttachmentGroup } from "../attachment/attachment"
import { Conversation } from "../conversation/conversation"
import { Message } from "../message/message"
import { wordEnds } from "../message/use-even-text"
import { PromptInput, type UploadContext } from "../prompt-input/prompt-input"
import { Trace, TraceStep } from "../trace/trace"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const live = () => [...document.querySelectorAll("body > [aria-live], body > * [aria-live=polite]")].map((node) => node.textContent).join("")

describe("wordEnds", () => {
  it("keeps the space with the word before it", () => {
    expect(wordEnds("One two\n\nthree")).toEqual([4, 9, 14])
  })

  it("holds back a word that may not be finished, but not a long one", () => {
    expect(wordEnds("One tw", true)).toEqual([4])
    expect(wordEnds("One two.", true)).toEqual([4, 8])
    expect(wordEnds("x".repeat(40), true)).toEqual([40])
  })

  it("splits Chinese and Japanese, which have no spaces", () => {
    expect(wordEnds("起死回生", true)).toEqual([1, 2, 3, 4])
  })
})

describe("Message", () => {
  it("is an article named after who wrote it", () => {
    render(<><Message from="user">Hi</Message><Message from="assistant">Hello</Message></>)
    expect(screen.getByRole("article", { name: "You" }).textContent).toBe("Hi")
    expect(screen.getByRole("article", { name: "Assistant" }).textContent).toBe("Hello")
  })

  it("thinks, catches up with the words, then reads the answer out once", async () => {
    const { rerender } = render(<Message from="assistant" status="thinking" />)
    const message = screen.getByRole("article")
    expect(message.getAttribute("data-status")).toBe("thinking")
    rerender(<Message from="assistant" status="writing">One two three</Message>)
    await waitFor(() => expect(message.textContent).toBe("One two "))
    expect(live()).not.toContain("One two")
    rerender(<Message from="assistant" status="done" actions={<button type="button">Copy</button>}>One two three four.</Message>)
    // Not before the last word is in.
    expect(screen.queryByRole("button", { name: "Copy" })).toBeNull()
    await waitFor(() => expect(message.getAttribute("data-status")).toBe("done"))
    expect(message.textContent).toBe("One two three four.Copy")
    await waitFor(() => expect(live()).toContain("One two three four."))
  })

  it("shows what arrived when it's stopped, and offers another try", () => {
    const onRetry = vi.fn()
    const { rerender } = render(<Message from="assistant" status="writing">One </Message>)
    rerender(<Message from="assistant" status="stopped" onRetry={onRetry}>One two three</Message>)
    const message = screen.getByRole("article")
    expect(message.textContent).toContain("One two three")
    expect(message.textContent).toContain("Stopped")
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(onRetry).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(message)
  })

  it("takes a renderer's output as it is", () => {
    render(<Message from="assistant" status="writing"><p>One</p><p>Two</p></Message>)
    expect(screen.getByText("Two").tagName).toBe("P")
  })
})

describe("Conversation", () => {
  const size = (log: HTMLElement, height: number) => {
    Object.defineProperty(log, "clientHeight", { value: 200, configurable: true })
    Object.defineProperty(log, "scrollHeight", { value: height, configurable: true })
  }

  it("lets go when you scroll up, and your own message brings you back", async () => {
    const onFollowingChange = vi.fn()
    const log = (mine: string[]) => (
      <Conversation onFollowingChange={onFollowingChange}>
        <Message from="assistant">Hello</Message>
        {mine.map((text) => <Message key={text} from="user">{text}</Message>)}
      </Conversation>
    )
    const { rerender } = render(log(["One"]))
    const scroller = screen.getByRole("log", { name: "Conversation" })
    size(scroller, 1000)
    fireEvent.wheel(scroller, { deltaY: -50 })
    expect(onFollowingChange).toHaveBeenLastCalledWith(false)
    rerender(log(["One", "Two"]))
    await waitFor(() => expect(onFollowingChange).toHaveBeenLastCalledWith(true))
    expect(scroller.scrollTop).toBe(800)
  })

  it("doesn't jump for older messages added above", async () => {
    const onFollowingChange = vi.fn()
    const log = (mine: string[]) => (
      <Conversation onFollowingChange={onFollowingChange}>{mine.map((text) => <Message key={text} from="user">{text}</Message>)}</Conversation>
    )
    const { rerender } = render(log(["Two"]))
    const scroller = screen.getByRole("log")
    size(scroller, 1000)
    fireEvent.wheel(scroller, { deltaY: -50 })
    rerender(log(["One", "Two"]))
    await act(async () => {})
    expect(onFollowingChange).toHaveBeenLastCalledWith(false)
  })
})

describe("PromptInput", () => {
  const field = () => screen.getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement
  const type = (text: string) => fireEvent.input(field(), { target: { value: text } })
  const pointer = (coarse: boolean) =>
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("coarse") ? coarse : true, media: query, addEventListener() {}, removeEventListener() {} }))

  it("sends on Enter and empties, but not on Shift+Enter or while a word is being composed", () => {
    pointer(false)
    const onSend = vi.fn()
    render(<PromptInput onSend={onSend} />)
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(onSend).not.toHaveBeenCalled()
    type("  Hi  ")
    fireEvent.keyDown(field(), { key: "Enter", shiftKey: true })
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true })
    expect(onSend).not.toHaveBeenCalled()
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(onSend).toHaveBeenCalledWith({ text: "Hi", files: [] })
    expect(field().value).toBe("")
  })

  it("leaves Enter alone on a phone", () => {
    pointer(true)
    const onSend = vi.fn()
    render(<PromptInput onSend={onSend} defaultValue="Hi" />)
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(onSend).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(onSend).toHaveBeenCalledOnce()
  })

  it("keeps the text when onSend returns false", () => {
    render(<PromptInput onSend={() => false} defaultValue="Hi" />)
    fireEvent.click(screen.getByRole("button", { name: "Send" }))
    expect(field().value).toBe("Hi")
  })

  it("turns Send into Stop, on the same button, and lets you type meanwhile", () => {
    pointer(false)
    const onStop = vi.fn()
    const onSend = vi.fn()
    function Chat() {
      const [busy, setBusy] = useState(false)
      return <PromptInput busy={busy} defaultValue="Hi" onSend={() => { onSend(); setBusy(true) }} onStop={onStop} />
    }
    render(<Chat />)
    const button = screen.getByRole("button", { name: "Send" })
    fireEvent.click(button)
    expect(screen.getByRole("button", { name: "Stop" })).toBe(button)
    type("Next")
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(onSend).toHaveBeenCalledOnce()
    expect(field().value).toBe("Next")
    fireEvent.click(button)
    expect(onStop).toHaveBeenCalledOnce()
  })

  it("waits for its files, and offers another try when one fails", async () => {
    const tries: UploadContext[] = []
    const ends: { resolve: () => void; reject: () => void }[] = []
    const onUpload = (_: File, context: UploadContext) => {
      tries.push(context)
      return new Promise<void>((resolve, reject) => ends.push({ resolve, reject: () => reject(new Error("no")) }))
    }
    const onSend = vi.fn()
    const { container } = render(<PromptInput attach onSend={onSend} onUpload={onUpload} />)
    const file = new File(["a"], "plan.pdf", { type: "application/pdf" })
    fireEvent.change(container.querySelector("input[type=file]")!, { target: { files: [file] } })
    const send = screen.getByRole("button", { name: "Send" })
    expect(send.getAttribute("aria-disabled")).toBe("true")
    act(() => tries[0]!.onProgress(0.5))
    expect(screen.getByText("50%")).toBeTruthy()
    await act(async () => ends[0]!.reject())
    fireEvent.click(screen.getByRole("button", { name: "Try again plan.pdf" }))
    await act(async () => ends[1]!.resolve())
    fireEvent.click(send)
    expect(onSend).toHaveBeenCalledWith({ text: "", files: [file] })
    expect(screen.queryByText("plan.pdf")).toBeNull()
  })
})

describe("Attachment", () => {
  it("lists files with their size, and removes one by name", () => {
    const onRemove = vi.fn()
    render(<AttachmentGroup aria-label="Files"><Attachment name="plan.pdf" size={2000} onRemove={onRemove} />{false}</AttachmentGroup>)
    expect(screen.getByRole("list", { name: "Files" }).children).toHaveLength(1)
    expect(screen.getByText(/2\s?kB/i)).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Remove plan.pdf" }))
    expect(onRemove).toHaveBeenCalledOnce()
  })
})

describe("Trace", () => {
  const trace = (running: boolean) => (
    <Trace title="Looking" running={running}><TraceStep title="Search" status={running ? "running" : "done"} /></Trace>
  )

  it("is open while it runs, and folds when it's done", async () => {
    const { rerender } = render(trace(true))
    const title = screen.getByRole("button", { name: "Looking" })
    expect(title.getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByRole("listitem").textContent).toBe("Search, running")
    rerender(trace(false))
    expect(title.getAttribute("aria-expanded")).toBe("false")
    await waitFor(() => expect(screen.queryByRole("listitem")).toBeNull())
  })

  it("stays how you left it", () => {
    const { rerender } = render(trace(true))
    const title = screen.getByRole("button", { name: "Looking" })
    fireEvent.click(title)
    fireEvent.click(title)
    rerender(trace(false))
    expect(title.getAttribute("aria-expanded")).toBe("true")
  })
})
