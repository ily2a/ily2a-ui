// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { CodeBlock } from "../code-block/code-block"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("Code block", () => {
  it("shows the code a line at a time under its title, and copies all of it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    render(<CodeBlock title="Terminal" prompt="$" code={"npm install\nnpm run dev\n"} copyLabel="Copy command" />)
    const block = document.querySelector<HTMLElement>("[data-slot=code-block]")!
    expect(block.tagName).toBe("FIGURE")
    expect(block.querySelector("figcaption")?.textContent).toBe("Terminal")
    expect([...block.querySelectorAll(".line")].map((line) => line.textContent)).toEqual(["npm install", "npm run dev"])
    // The prompt is drawn before each line, and isn't part of the text.
    expect(block.style.getPropertyValue("--code-prompt")).toBe('"$ "')
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy command" })))
    expect(writeText).toHaveBeenCalledWith("npm install\nnpm run dev\n")
  })

  it("takes your highlighter's output in place of the plain code", () => {
    render(
      <CodeBlock code="const a = 1">
        <pre className="shiki"><code><span className="line">const a = 1</span></code></pre>
      </CodeBlock>,
    )
    expect(document.querySelector("pre.shiki")).toBeTruthy()
    expect(document.querySelectorAll("pre")).toHaveLength(1)
    expect(screen.getByRole("button", { name: "Copy code" })).toBeTruthy()
  })

  it("is a tab stop, by its title, only while there's more to scroll to", () => {
    const { unmount } = render(<CodeBlock title="page.tsx" code="short" />)
    expect(document.querySelector("[data-slot=code-block-content]")!.hasAttribute("tabindex")).toBe(false)
    unmount()
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "code-block-content" ? 900 : 0
    })
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300)
    render(<CodeBlock title="page.tsx" code="a long line" maxLines={4} />)
    const region = screen.getByRole("region", { name: "page.tsx" })
    expect(region.tabIndex).toBe(0)
    expect(region.style.maxHeight).toBe("calc(6.8em + 2rem)")
  })
})
