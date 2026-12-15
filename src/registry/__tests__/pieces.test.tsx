// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { DeviceFrame, DeviceSwitch, type Device } from "../device-frame/device-frame"
import { GlassCard } from "../glass-card/glass-card"
import { ProjectCard } from "../project-card/project-card"
import { SmoothCursor } from "../smooth-cursor/smooth-cursor"
import { TableOfContents } from "../table-of-contents/table-of-contents"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const nextFrames = () => act(() => new Promise<void>((resolve) => { setTimeout(resolve, 60) }))

describe("GlassCard", () => {
  it("aims the glow at the pointer and still runs your handler", async () => {
    const onPointerMove = vi.fn()
    render(<GlassCard spotlight data-testid="card" onPointerMove={onPointerMove}>Hi</GlassCard>)
    const card = screen.getByTestId("card")
    fireEvent(card, new MouseEvent("pointermove", { bubbles: true, clientX: 30, clientY: 12 }))
    await nextFrames()
    expect(card.style.getPropertyValue("--mx")).toBe("30px")
    expect(card.style.getPropertyValue("--my")).toBe("12px")
    expect(onPointerMove).toHaveBeenCalledOnce()
  })

  it("runs your handlers without the spotlight too", () => {
    const onPointerMove = vi.fn()
    render(<GlassCard data-testid="card" onPointerMove={onPointerMove}>Hi</GlassCard>)
    fireEvent.pointerMove(screen.getByTestId("card"))
    expect(onPointerMove).toHaveBeenCalledOnce()
  })
})

describe("ProjectCard", () => {
  it("is one link holding the title at the level you pick, the text and the tags", () => {
    render(
      <ProjectCard href="/one" title="One" description="First" tags={["React"]} headingLevel={2} image={<span />} data-cursor-label="View" />,
    )
    const link = screen.getByRole("link")
    expect(link.getAttribute("href")).toBe("/one")
    expect(link.getAttribute("data-cursor-label")).toBe("View")
    expect(link.querySelector("h2")?.textContent).toBe("One")
    expect(link.textContent).toContain("First")
    expect(link.textContent).toContain("React")
  })

  it("renders through `render`", () => {
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- ProjectCard fills it
    render(<ProjectCard render={<a href="/two" data-router="" />} title="Two" image={<span />} />)
    expect(screen.getByRole("link").hasAttribute("data-router")).toBe(true)
  })
})

describe("DeviceFrame", () => {
  // jsdom has no modal dialogs.
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true }
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false
      this.dispatchEvent(new Event("close"))
    }
  })

  function Demo() {
    const [device, setDevice] = useState<Device>("browser")
    const [fullscreen, setFullscreen] = useState(false)
    return (
      <>
        <DeviceSwitch value={device} onValueChange={setDevice} />
        <button type="button" onClick={() => setFullscreen(true)}>Expand</button>
        <DeviceFrame device={device} url="a.test" fullscreen={fullscreen} onFullscreenChange={setFullscreen} label="Demo">
          <input aria-label="Name" />
        </DeviceFrame>
      </>
    )
  }

  it("keeps what's inside when the device changes and through full screen", async () => {
    const { container } = render(<Demo />)
    const field = container.querySelector<HTMLInputElement>("input")!
    field.value = "typed"
    expect(screen.getByText("a.test")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "Mobile" }))
    expect(screen.getByRole("button", { name: "Mobile" }).getAttribute("aria-pressed")).toBe("true")
    expect(container.querySelector("[data-device]")?.getAttribute("data-device")).toBe("phone")
    expect(screen.queryByText("a.test")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Expand" }))
    const dialog = container.querySelector("dialog")!
    expect(dialog.open).toBe(true)
    expect(dialog.getAttribute("aria-label")).toBe("Demo")
    expect(document.documentElement.style.overflow).toBe("hidden")

    fireEvent.click(screen.getByRole("button", { name: "Close full screen" }))
    await nextFrames()
    expect(dialog.open).toBe(false)
    expect(document.documentElement.style.overflow).toBe("")
    expect(container.querySelector("input")).toBe(field)
    expect(field.value).toBe("typed")
  })
})

describe("TableOfContents", () => {
  const items = [{ id: "a", title: "A" }, { id: "b", title: "B", level: 3 as const }]
  const tops: Record<string, number> = {}
  beforeEach(() => {
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
    Object.defineProperty(document.documentElement, "scrollHeight", { value: 5000, configurable: true })
    for (const { id } of items) {
      const section = document.createElement("section")
      section.id = id
      section.getBoundingClientRect = () => ({ top: tops[id] }) as DOMRect
      document.body.append(section)
    }
  })
  afterEach(() => items.forEach(({ id }) => document.getElementById(id)?.remove()))
  const current = () => document.querySelector("[aria-current=location]")?.textContent

  it("marks the last section past the line, and none above the first", async () => {
    Object.assign(tops, { a: 400, b: 900 })
    render(<TableOfContents items={items} />)
    await nextFrames()
    expect(current()).toBeUndefined()
    Object.assign(tops, { a: -300, b: 90 })
    fireEvent.scroll(window)
    await nextFrames()
    expect(current()).toBe("B")
  })

  it("keeps a clicked item current until the reader moves, and focuses its section", async () => {
    Object.assign(tops, { a: 50, b: 900 })
    render(<TableOfContents items={items} />)
    await nextFrames()
    expect(current()).toBe("A")
    fireEvent.click(screen.getByRole("link", { name: "B" }))
    fireEvent.scroll(window)
    await nextFrames()
    expect(current()).toBe("B")
    expect(window.location.hash).toBe("#b")
    expect(document.activeElement?.id).toBe("b")
    fireEvent.wheel(window)
    fireEvent.scroll(window)
    await nextFrames()
    expect(current()).toBe("A")
  })

  it("leaves Ctrl-click to the browser", () => {
    render(<TableOfContents items={items} />)
    expect(fireEvent.click(screen.getByRole("link", { name: "B" }), { ctrlKey: true })).toBe(true)
  })
})

describe("SmoothCursor", () => {
  it("opens into the label of the element under it, and closes off it", () => {
    render(<><p data-cursor-label="View project">Card</p><p>Plain</p><SmoothCursor /></>)
    const cursor = document.querySelector("[data-smooth-cursor]")!
    expect(cursor.getAttribute("aria-hidden")).toBe("true")
    fireEvent.mouseOver(screen.getByText("Card"))
    expect(cursor.querySelector("span")?.textContent).toBe("View project")
    fireEvent.mouseOver(screen.getByText("Plain"))
    expect(cursor.querySelector("span")?.textContent).toBe("")
  })

  it("stays out where there's no mouse or motion is reduced", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList)
    render(<SmoothCursor />)
    expect(document.querySelector("[data-smooth-cursor]")).toBeNull()
  })
})
