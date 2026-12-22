// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { MiddleTruncate } from "../middle-truncate/middle-truncate"
import { Shimmer } from "../shimmer/shimmer"

afterEach(cleanup)

describe("Shimmer", () => {
  it("keeps its words as text, sweeps at the pace you set, and stays still for reduced motion", () => {
    render(<Shimmer duration={2.6}>Drafting a reply…</Shimmer>)
    const shimmer = screen.getByText("Drafting a reply…")
    expect(shimmer.style.getPropertyValue("--shimmer-duration")).toBe("2.6s")
    expect(shimmer.className).toContain("motion-reduce:animate-none")
    expect(shimmer.className).toContain("forced-colors:text-[CanvasText]")
  })
})

describe("Middle truncate", () => {
  it("keeps a file's extension and the five characters before it, and the whole name as one piece of text", () => {
    render(<MiddleTruncate text="invoice-2026-03-quarterly-summary-final.pdf" />)
    const name = document.querySelector<HTMLElement>("[data-slot=middle-truncate]")!
    expect(name.textContent).toBe("invoice-2026-03-quarterly-summary-final.pdf")
    expect(name.title).toBe("invoice-2026-03-quarterly-summary-final.pdf")
    // One box holds the whole name: split over two, browsers read it with a space and copy it with a line break.
    const [line, end] = [...name.children] as HTMLElement[]
    expect(line!.className).toContain("truncate")
    expect(line!.textContent).toBe("invoice-2026-03-quarterly-summary-final.pdf")
    // The end people see is drawn from an attribute, out of screen readers' way.
    expect(end!.dataset.end).toBe("final.pdf")
    expect(end!.getAttribute("aria-hidden")).toBe("true")
    expect(end!.textContent).toBe("")
  })

  it("keeps the last eight characters of a name without an extension, or as many as you say", () => {
    const { rerender } = render(<MiddleTruncate text="a-very-long-branch-name" />)
    expect(document.querySelector<HTMLElement>("[data-end]")!.dataset.end).toBe("nch-name")
    rerender(<MiddleTruncate text="a-very-long-branch-name" end={4} title="Branch" />)
    const name = document.querySelector<HTMLElement>("[data-slot=middle-truncate]")!
    expect(name.querySelector<HTMLElement>("[data-end]")!.dataset.end).toBe("name")
    expect(name.title).toBe("Branch")
  })

  it("shows a short name whole, as plain text", () => {
    render(<MiddleTruncate text="a.pdf" />)
    expect(document.querySelector("[data-slot=middle-truncate]")!.textContent).toBe("a.pdf")
    expect(document.querySelector("[data-end]")).toBeNull()
  })
})
