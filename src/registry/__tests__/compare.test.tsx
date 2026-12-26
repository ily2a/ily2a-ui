// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Compare, type CompareProps } from "../compare/compare"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const LABEL = "The cover, in two drafts"
const DRAFT = <svg role="img" aria-label="The draft" />
const FINAL = <svg role="img" aria-label="The final" />

function setup(props: Partial<CompareProps> = {}) {
  const onValueChange = vi.fn()
  const { container } = render(
    <Compare label={LABEL} before={DRAFT} after={FINAL} onValueChange={onValueChange} {...props} />,
  )
  const area = container.querySelector<HTMLElement>("[data-compare] > .cursor-ew-resize")!
  // 200px wide, so 2px is a percent.
  area.getBoundingClientRect = () => ({ left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100, x: 0, y: 0 }) as DOMRect
  const line = screen.getByRole<HTMLInputElement>("slider", { name: LABEL })
  return { area, line, says: () => line.getAttribute("aria-valuetext"), moves: () => onValueChange.mock.calls.map(([value]) => value) }
}

const mouse = (clientX: number, clientY = 50) => ({ button: 0, buttons: 1, pointerId: 1, pointerType: "mouse", isPrimary: true, clientX, clientY })
const finger = (clientX: number, clientY = 50) => ({ ...mouse(clientX, clientY), pointerType: "touch" })
// A drag is followed once a frame.
const move = async (to: ReturnType<typeof mouse>) => {
  fireEvent.pointerMove(document, to)
  await act(() => new Promise<void>((resolve) => void requestAnimationFrame(() => resolve())))
}

describe("Compare", () => {
  it("is one slider, which says how much of the first picture shows", () => {
    const { line, says } = setup({ defaultValue: 30, beforeLabel: "Draft" })
    expect(says()).toBe("Draft, 30%")
    expect(line.step).toBe("1")
    expect(screen.getByRole("img", { name: "The draft" })).toBeTruthy()
    expect(screen.getByRole("img", { name: "The final" })).toBeTruthy()
  })

  it("goes where the mouse presses, follows it, and Escape puts it back", async () => {
    const { area, says, moves } = setup()
    fireEvent.pointerDown(area, mouse(150))
    expect(says()).toBe("Before, 75%")
    await move(mouse(41))
    expect(says()).toBe("Before, 21%")
    // Past the edge, it stops there.
    await move(mouse(900))
    expect(says()).toBe("Before, 100%")
    fireEvent.keyDown(document, { key: "Escape" })
    expect(says()).toBe("Before, 50%")
    expect(moves()).toEqual([75, 21, 100, 50])
  })

  it("takes a finger's tap, and leaves its swipe up to the page", async () => {
    const { area, moves } = setup()
    fireEvent.pointerDown(area, finger(20))
    await move(finger(24, 10))
    fireEvent.pointerUp(document, finger(24, 0))
    expect(moves()).toEqual([])
    fireEvent.pointerDown(area, finger(20))
    // Nothing yet: it could still be a scroll.
    expect(moves()).toEqual([])
    fireEvent.pointerUp(document, finger(20))
    expect(moves()).toEqual([10])
  })

  it("drops a name once its picture is nearly covered", () => {
    setup({ defaultValue: 20 })
    expect(screen.getByText("Before").className).toContain("opacity-0")
    expect(screen.getByText("After").className).not.toContain("opacity-0")
  })

  it("stays where your own state keeps it", () => {
    const { area, says, moves } = setup({ value: 50 })
    fireEvent.pointerDown(area, mouse(150))
    expect(moves()).toEqual([75])
    expect(says()).toBe("Before, 50%")
  })

  it("can't be moved when it's off", () => {
    const { area, line, moves } = setup({ disabled: true })
    fireEvent.pointerDown(area, mouse(150))
    expect(moves()).toEqual([])
    expect(line.disabled).toBe(true)
  })

  it("is all there before the page is interactive", () => {
    const html = renderToString(<Compare label={LABEL} before={DRAFT} after={FINAL} />)
    expect(html).toContain("Before, 50%")
    expect(html).toContain("inset(0 50% 0 0)")
  })
})
