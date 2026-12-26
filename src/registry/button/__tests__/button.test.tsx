// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Button, type ButtonVariant } from "../button"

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

// Every look, typed so that a new one has to be added here.
const LOOKS = Object.keys({
  primary: true, dark: true, cta: true, glass: true, surface: true, destructive: true, "back-to-top": true, sweep: true, ghost: true, close: true,
} satisfies Record<ButtonVariant, true>) as ButtonVariant[]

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

  it("stays pending while onClick's promise runs, and shows a spinner once it has taken 300ms, for at least 500ms", async () => {
    vi.useFakeTimers()
    try {
      let finish = () => {}
      render(<Button onClick={() => new Promise<void>((resolve) => { finish = resolve })}>Send</Button>)
      const button = screen.getByRole("button", { name: "Send" })
      fireEvent.click(button)
      expect(button.getAttribute("aria-busy")).toBe("true")
      expect(button.querySelector(".animate-spin")).toBeNull()
      await act(async () => { await vi.advanceTimersByTimeAsync(300) })
      expect(button.querySelector(".animate-spin")).toBeTruthy()

      // Done 100ms after it showed: the spinner stays until it has been up 500ms.
      await act(async () => { await vi.advanceTimersByTimeAsync(100) })
      await act(async () => finish())
      expect(button.hasAttribute("aria-busy")).toBe(false)
      await act(async () => { await vi.advanceTimersByTimeAsync(300) })
      expect(button.querySelector(".animate-spin")).toBeTruthy()
      await act(async () => { await vi.advanceTimersByTimeAsync(100) })
      expect(button.querySelector(".animate-spin")).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it("shows no spinner for quick work", async () => {
    vi.useFakeTimers()
    try {
      render(<Button onClick={() => new Promise<void>((resolve) => setTimeout(resolve, 150))}>Send</Button>)
      const button = screen.getByRole("button", { name: "Send" })
      fireEvent.click(button)
      await act(async () => { await vi.advanceTimersByTimeAsync(150) })
      expect(button.hasAttribute("aria-busy")).toBe(false)
      await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
      expect(button.querySelector(".animate-spin")).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it("presses on Space as Motion does on Enter, so a key press looks like a click", () => {
    const { rerender } = render(<Button>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    const seen: string[] = []
    for (const type of ["pointerdown", "pointerup", "pointercancel"]) button.addEventListener(type, () => seen.push(type))
    fireEvent.keyDown(button, { key: " " })
    fireEvent.keyDown(button, { key: " " })
    fireEvent.keyUp(button, { key: " " })
    expect(seen).toEqual(["pointerdown", "pointerup"])

    // Let go somewhere else, and the press is called off.
    fireEvent.keyDown(button, { key: " " })
    fireEvent.blur(button)
    expect(seen).toEqual(["pointerdown", "pointerup", "pointerdown", "pointercancel"])

    rerender(<Button disabled>Save</Button>)
    fireEvent.keyDown(button, { key: " " })
    expect(seen).toHaveLength(4)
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
    render(<Button variant="glass" size="lg" className="mt-4">Echoes about me</Button>)
    const button = screen.getByRole("button", { name: "Echoes about me" })
    expect(button.className).toContain("bg-(--surface-blur)")
    expect(button.className).toContain("h-14")
    expect(button.className).toContain("mt-4")
  })

  it("hands its corners on to layers drawn inside it, like Copy's edge and Contact's light", () => {
    render(<Button><span data-testid="layer" className="absolute inset-0 rounded-[inherit]" /></Button>)
    const button = screen.getByRole("button")
    for (let el = screen.getByTestId("layer").parentElement; el && el !== button; el = el.parentElement) {
      expect(el.className).toContain("rounded-[inherit]")
    }
  })

  it("is 44px tall unless it's told otherwise", () => {
    render(<Button>Contact</Button>)
    expect(screen.getByRole("button", { name: "Contact" }).className).toContain("h-11")
  })

  it("shows it's loading without fading, losing its name or taking a press", async () => {
    vi.useFakeTimers()
    try {
      const onClick = vi.fn()
      const { rerender } = render(<Button onClick={onClick}>Save</Button>)
      const button = screen.getByRole("button", { name: "Save" })
      button.focus()
      rerender(<Button loading onClick={onClick}>Save</Button>)
      expect(screen.getByRole("button", { name: "Save" })).toBe(button)
      expect(button.getAttribute("aria-busy")).toBe("true")
      await act(async () => { await vi.advanceTimersByTimeAsync(300) })
      expect(button.querySelector(".animate-spin")).toBeTruthy()
      expect(button.className).not.toContain("opacity-50")
      fireEvent.click(button)
      expect(onClick).not.toHaveBeenCalled()
      expect(document.activeElement).toBe(button)
      rerender(<Button onClick={onClick}>Save</Button>)
      expect(button.hasAttribute("aria-busy")).toBe(false)
      await act(async () => { await vi.advanceTimersByTimeAsync(500) })
      expect(button.querySelector(".animate-spin")).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it("stays loading when it's also told it isn't disabled", () => {
    render(<Button loading disabled={false}>Save</Button>)
    expect(screen.getByRole("button", { name: "Save" }).hasAttribute("data-disabled")).toBe(true)
  })

  it("changes something on hover in every look", () => {
    // These move or recolour through Motion instead.
    const moving = new Set(["cta", "ghost", "close"])
    for (const variant of LOOKS) {
      const { unmount } = render(<Button variant={variant}>Go</Button>)
      const hover = screen.getByRole("button").className.includes(":hover:")
      expect(hover || moving.has(variant), variant).toBe(true)
      unmount()
    }
  })

  // Windows High Contrast drops fills and shadows: without a border, a filled button is only its words.
  it.each(LOOKS)("%s has an edge in High Contrast", (variant) => {
    render(<Button variant={variant}>Save</Button>)
    const { className } = screen.getByRole("button", { name: "Save" })
    expect(className).toMatch(/(?:^|\s)(?:forced-colors:)?border(?:-2)?(?:\s|$)/)
    // A gradient leaves the system no colour to repaint: over a picture, the words would stand straight on it.
    if (/linear/.test(className)) expect(className).toContain("forced-colors:bg-[Canvas]")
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
