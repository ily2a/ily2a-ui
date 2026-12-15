// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Button } from "../button"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}

beforeAll(() => {
  globalThis.__UI_SDK_STRICT__ = true
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  window.matchMedia ??= ((query: string) => ({
    matches: true,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
})

afterEach(cleanup)

describe("Button", () => {
  it("renders a native button named by its text, and runs onClick", () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Book a call</Button>)
    const button = screen.getByRole("button", { name: "Book a call" })
    expect(button.tagName).toBe("BUTTON")
    expect(button.getAttribute("type")).toBe("button")
    expect(button.hasAttribute("aria-disabled")).toBe(false)
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("does nothing when disabled", () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Unlock</Button>)
    const button = screen.getByRole("button", { name: "Unlock" })
    expect(button.hasAttribute("data-disabled")).toBe(true)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("renders a link through `render`, keeping its href", () => {
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- UI SDK fills the link with the button's children
    render(<Button render={<a href="/projects" />}>View all projects</Button>)
    const link = screen.getByRole("link", { name: "View all projects" })
    expect(link.getAttribute("href")).toBe("/projects")
  })

  it("renders a link passed from a server component, which arrives lazy", () => {
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- UI SDK fills the link with the button's children
    const element = <a href="/projects" />
    // React's Flight client wraps a server-passed element like this.
    const lazy = { $$typeof: Symbol.for("react.lazy"), _payload: element, _init: (payload: unknown) => payload }
    render(<Button render={lazy as unknown as typeof element}>View all projects</Button>)
    const link = screen.getByRole("link", { name: "View all projects" })
    expect(link.getAttribute("href")).toBe("/projects")
  })

  it("stays pending while onClick's promise runs", async () => {
    let finish = () => {}
    render(<Button onClick={() => new Promise<void>((resolve) => { finish = resolve })}>Send</Button>)
    const button = screen.getByRole("button", { name: "Send" })
    fireEvent.click(button)
    expect(button.getAttribute("aria-busy")).toBe("true")
    await act(async () => finish())
    expect(button.hasAttribute("aria-busy")).toBe(false)
  })

  it("hands ghost and close children their state colour", () => {
    render(
      <>
        <Button variant="ghost" size="icon" aria-label="Craft">
          {({ color }) => <span data-testid="ghost-icon" data-color={color} />}
        </Button>
        <Button variant="close" size="icon" aria-label="Close">
          {({ color }) => <span data-testid="close-icon" data-color={color} />}
        </Button>
      </>,
    )
    expect(screen.getByRole("button", { name: "Craft" })).toBeTruthy()
    expect(screen.getByTestId("ghost-icon").dataset.color).toBe("var(--on-icon-button)")
    expect(screen.getByTestId("close-icon").dataset.color).toBe("var(--on-close-button)")
  })

  it("gives other variants currentColor", () => {
    render(<Button>{({ color }) => <span data-testid="icon" data-color={color} />}</Button>)
    expect(screen.getByTestId("icon").dataset.color).toBe("currentColor")
  })

  it("draws the spotlight under the label, hidden from assistive tech", () => {
    render(<Button spotlight>Home</Button>)
    const button = screen.getByRole("button", { name: "Home" })
    const layer = button.querySelector('[aria-hidden="true"]') as HTMLElement
    expect(layer.style.background).toContain("var(--spotlight)")
    expect(button.lastElementChild?.textContent).toBe("Home")
  })

  it("applies the variant and size classes, and the caller's", () => {
    render(<Button variant="glass" size="full" className="mt-4">Echoes about me</Button>)
    const button = screen.getByRole("button", { name: "Echoes about me" })
    expect(button.className).toContain("bg-(--surface-blur)")
    expect(button.className).toContain("w-full")
    expect(button.className).toContain("mt-4")
  })

  it("sizes the navbar button 104 × 44", () => {
    render(<Button size="nav">Contact</Button>)
    const button = screen.getByRole("button", { name: "Contact" })
    expect(button.className).toContain("w-26")
    expect(button.className).toContain("h-11")
  })

  it("fills back-to-top from its own variables", () => {
    render(<Button variant="back-to-top" size="icon" aria-label="Back to top" />)
    const button = screen.getByRole("button", { name: "Back to top" })
    expect(button.className).toContain("bg-(--back-to-top)")
    expect(button.className).toContain("text-(--on-back-to-top)")
  })

  it("draws the sweep from its five stops and slides it on a fine-pointer hover only", () => {
    render(<Button variant="sweep">Unlock</Button>)
    const classes = screen.getByRole("button", { name: "Unlock" }).className.split(" ")
    for (const stop of [1, 2, 3, 4, 5]) expect(classes.some((c) => c.includes(`var(--sweep-button-${stop})`))).toBe(true)
    expect(classes).toContain("[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-position-[100%_0%]")
    expect(classes.some((c) => c.startsWith("hover:"))).toBe(false)
  })
})
