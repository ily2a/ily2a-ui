// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ScrollArea } from "../scroll-area/scroll-area"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const notes = ["One", "Two", "Three"]

describe("Scroll area", () => {
  it("names the region and draws one upright thumb", () => {
    render(
      <ScrollArea label="Release notes" className="h-40">
        <ul>
          {notes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </ScrollArea>,
    )
    expect(screen.getByRole("region", { name: "Release notes" })).toBeTruthy()
    const bars = document.querySelectorAll("[data-slot=scroll-area-scrollbar]")
    expect(bars).toHaveLength(1)
    expect(bars[0]?.getAttribute("data-orientation")).toBe("vertical")
    expect(bars[0]?.getAttribute("aria-hidden")).toBe("true")
    expect(document.querySelector("[data-slot=scroll-area-thumb]")?.className).toContain("bg-(--scrollbar)")
    expect(document.querySelector("[data-slot=scroll-area-corner]")).toBeNull()
  })

  it("draws both thumbs, and the corner where they meet", () => {
    render(
      <ScrollArea label="Releases" axes="both" className="h-40">
        <p>A wide table lives here.</p>
      </ScrollArea>,
    )
    const bars = [...document.querySelectorAll("[data-slot=scroll-area-scrollbar]")]
    expect(bars.map((bar) => bar.getAttribute("data-orientation"))).toEqual(["vertical", "horizontal"])
    expect(document.querySelector("[data-slot=scroll-area-corner]")).toBeTruthy()
    for (const bar of bars) expect(bar.getAttribute("aria-hidden")).toBe("true")
  })

  it("shows its thumb while there's more, without waiting for a mouse", async () => {
    // jsdom has no layout: say there are 400px of notes in a 100px box.
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(100)
    vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(400)
    const visible = () => document.querySelector("[data-slot=scroll-area-scrollbar]")!.hasAttribute("data-visible")
    const { rerender } = render(<ScrollArea label="Release notes">Notes</ScrollArea>)
    await waitFor(() => expect(visible()).toBe(true))
    rerender(<ScrollArea key="hover" label="Release notes" type="hover">Notes</ScrollArea>)
    expect(visible()).toBe(false)
  })

  it("keeps a row on one line, and lets words wrap the other ways", () => {
    const content = () => document.querySelector("[data-slot=scroll-area-content]")!.className.split(" ")
    const { rerender } = render(<ScrollArea label="Notes" axes="horizontal">A long sentence.</ScrollArea>)
    expect(content()).toEqual(expect.arrayContaining(["w-max", "min-w-full!"]))
    rerender(<ScrollArea label="Notes" axes="both">A long sentence.</ScrollArea>)
    expect(content()).not.toContain("w-max")
    rerender(<ScrollArea label="Notes">A long sentence.</ScrollArea>)
    expect(content()).not.toContain("w-max")
  })
})
