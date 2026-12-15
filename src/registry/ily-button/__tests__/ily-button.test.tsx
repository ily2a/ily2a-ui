// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { IlyButton as Button } from "../ily-button"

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

describe("IlyButton", () => {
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
})
