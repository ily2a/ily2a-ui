// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { BeamsBackground } from "../beams-background/beams-background"
import { BlackHoleBackground } from "../black-hole-background/black-hole-background"
import { CityBackground } from "../city-background/city-background"
import { DoorBackground } from "../door-background/door-background"
import { EventHorizonBackground } from "../event-horizon-background/event-horizon-background"
import { FoldBackground } from "../fold-background/fold-background"
import { GalleryBackground } from "../gallery-background/gallery-background"
import { SignalBackground } from "../signal-background/signal-background"
import { WallBackground } from "../wall-background/wall-background"
import { setupDom } from "./setup-dom"

setupDom()

const getContext = vi.fn((kind: string) => (kind === "never" ? {} : null))
let see: (visible: boolean) => void
const disconnect = vi.fn()

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = getContext as unknown as typeof HTMLCanvasElement.prototype.getContext
  globalThis.IntersectionObserver = class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
      see = (visible) => callback([{ isIntersecting: visible }])
    }
    observe() {}
    disconnect = disconnect
  } as unknown as typeof IntersectionObserver
})
beforeEach(() => vi.clearAllMocks())
afterEach(cleanup)

describe.each(Object.entries({ BlackHoleBackground, DoorBackground, FoldBackground, GalleryBackground, SignalBackground, WallBackground, EventHorizonBackground, BeamsBackground, CityBackground }))("%s", (_, Background) => {
  it("is hidden from screen readers, and takes a <div>'s props", () => {
    const { container } = render(<Background id="sky" className="opacity-50" />)
    const layer = container.firstElementChild
    expect(layer?.getAttribute("aria-hidden")).toBe("true")
    expect(layer?.id).toBe("sky")
    expect(layer?.className).toContain("opacity-50")
  })

  it("asks for WebGL only once it's near the screen, and stays plain without it", () => {
    const { container, unmount } = render(<Background />)
    expect(getContext).not.toHaveBeenCalled()
    see(false)
    expect(getContext).not.toHaveBeenCalled()
    see(true)
    expect(getContext).toHaveBeenCalledWith("webgl2", expect.anything())
    expect(container.querySelector("canvas")).toBeNull()
    unmount()
    expect(disconnect).toHaveBeenCalled()
  })
})
