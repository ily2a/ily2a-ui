// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { TextReveal } from "../text-reveal/text-reveal"

let show: () => void
beforeEach(() => {
  globalThis.IntersectionObserver = class {
    constructor(run: IntersectionObserverCallback) {
      show = () => run([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
    }
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
})
afterEach(cleanup)

const words = (container: HTMLElement) => [...container.querySelectorAll("[data-slot=text-reveal-word]")].map((word) => word.textContent)

describe("TextReveal", () => {
  it("reads as the whole sentence, in the element you ask for", () => {
    render(<TextReveal as="h1">One  small light.</TextReveal>)
    expect(screen.getByRole("heading", { level: 1, name: "One small light." }).textContent).toBe("One  small light.")
  })

  it("waits to be seen, unless it starts with the page", () => {
    const { container, rerender } = render(<TextReveal>Hello there</TextReveal>)
    const root = () => container.querySelector<HTMLElement>("[data-slot=text-reveal]")!
    expect(root().style.getPropertyValue("--play")).toBe("paused")
    act(() => show())
    expect(root().style.getPropertyValue("--play")).toBe("running")
    rerender(<TextReveal key="now" immediate>Hello there</TextReveal>)
    expect(root().style.getPropertyValue("--play")).toBe("running")
  })

  it("keeps the elements inside it, and cuts their words too", () => {
    const { container } = render(<TextReveal>Go <a href="/x">over there</a>,<br /> {null}{2} times <svg /></TextReveal>)
    expect(screen.getByRole("link", { name: "over there" }).getAttribute("href")).toBe("/x")
    expect(words(container)).toEqual(["Go", "over", "there", ",", "2", "times", ""])
    expect(container.querySelector("br")).toBeTruthy()
  })

  it("sends the light on at one speed, from word to word", () => {
    const { container } = render(<TextReveal duration={1000}>abcd efghi</TextReveal>)
    const [first, second] = [...container.querySelectorAll<HTMLElement>("[data-slot=text-reveal-word]")] as [HTMLElement, HTMLElement]
    expect(container.querySelector<HTMLElement>("[data-slot=text-reveal]")!.style.getPropertyValue("--letter")).toBe("100ms")
    expect(first.style.getPropertyValue("--for")).toContain("5 *")
    expect(second.style.getPropertyValue("--at")).toContain("5 *")
  })

  it("lands as the full stop when it's lit, even inside an element, and only there", () => {
    const { container, rerender } = render(<TextReveal lit>One. <em>Two.</em></TextReveal>)
    expect(words(container)).toEqual(["One.", "Two", "."])
    rerender(<TextReveal lit>One. Two</TextReveal>)
    expect(words(container)).toEqual(["One.", "Two"])
  })

  it("ends a word where a line can break, and keeps a full stop on the line of its word", () => {
    const { container } = render(<TextReveal lit>A word-by-word light and/or not. <svg /></TextReveal>)
    expect(words(container)).toEqual(["A", "word-", "by-", "word", "light", "and/", "or", "not.", ""])
    // Between two inline-blocks a line can break anywhere, so only what isn't text gets a box.
    const boxes = [...container.querySelectorAll("[data-slot=text-reveal-word]")].map((word) => word.classList.contains("inline-block"))
    expect(boxes).toEqual([false, false, false, false, false, false, false, false, true])
  })

  it("says where a line can break, which Firefox doesn't see beside the light", () => {
    const { container, rerender } = render(<TextReveal lit>A word-by-word light and/or not.</TextReveal>)
    const breaks = () => [...container.querySelectorAll("wbr")].map((wbr) => [wbr.previousSibling?.textContent, wbr.nextSibling?.textContent])
    expect(breaks()).toEqual([["word-", "by-"], ["by-", "word"], ["and/", "or"]])
    rerender(<TextReveal lit>「光」の光。</TextReveal>)
    expect(breaks()).toEqual([["」", "の"], ["の", "光"]])
    expect(container.textContent).toBe("「光」の光。")
  })

  it("never takes more than 1.8 seconds unless you say so", () => {
    const { container } = render(<TextReveal>{"a".repeat(180)}</TextReveal>)
    expect(container.querySelector<HTMLElement>("[data-slot=text-reveal]")!.style.getPropertyValue("--letter")).toBe("10ms")
  })

  it("stands still with reduced motion, on paper and without JavaScript", () => {
    const { container } = render(<TextReveal lit>One small light.</TextReveal>)
    const moving = [...container.querySelectorAll("[data-slot=text-reveal-word] > span")]
    expect(moving.length).toBeGreaterThan(5)
    for (const piece of moving) expect([...piece.classList]).toEqual(expect.arrayContaining(["motion-reduce:animate-none", "print:animate-none", "noscript:animate-none"]))
  })

  it("cuts a language without spaces by character", () => {
    const { container } = render(<TextReveal>起死回生</TextReveal>)
    expect(words(container)).toEqual(["起", "死", "回", "生"])
  })
})
