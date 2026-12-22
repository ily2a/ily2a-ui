// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { PagerArrows, PagerCards } from "@/components/docs/docs-pager"
import { DOCS_NAV } from "@/constants/docs"

const at = vi.hoisted(() => ({ pathname: "/docs" }))
vi.mock("next/navigation", () => ({ usePathname: () => at.pathname }))

const PAGES = DOCS_NAV.flatMap((group) => group.items)
const first = PAGES[0]
const last = PAGES.at(-1)
if (!first || !last) throw new Error("The docs nav is empty")

const visit = (pathname: string) => {
  at.pathname = pathname
  return render(<><PagerArrows /><PagerCards /></>)
}
// The cards at the end, not the arrows at the top, which have the same names.
const card = (name: RegExp) => within(screen.getByRole("navigation", { name: "Previous and next page" })).queryByRole("link", { name })

afterEach(cleanup)

describe("docs pager", () => {
  it("goes through the pages in the side nav's order", () => {
    visit("/docs/components/button")
    // Button opens Actions, so the one before it is in another group, and the card says which.
    // jsdom has no layout, so the spaces a browser puts between the card's lines aren't there.
    expect(card(/^Previous,\s*Getting started:\s*Changelog$/)).toHaveProperty("pathname", "/docs/changelog")
    expect(card(/^Next:\s*Link$/)).toHaveProperty("pathname", "/docs/components/link")
  })

  it("has no previous on the first page and no next on the last", () => {
    visit(first.href)
    expect(card(/^Previous/)).toBeNull()
    expect(card(/^Next/)).not.toBeNull()
    cleanup()
    visit(last.href)
    expect(card(/^Next/)).toBeNull()
    expect(card(/^Previous/)).not.toBeNull()
  })

  it("names each arrow by its tooltip, from the first HTML", () => {
    visit("/docs/components/link")
    expect(screen.getByRole("link", { name: "Previous: Button" })).toHaveProperty("pathname", "/docs/components/button")
    expect(screen.getByRole("link", { name: "Next: Toggle" })).toHaveProperty("pathname", "/docs/components/toggle")
  })

  it("shows nothing on a page that isn't in the nav", () => {
    const { container } = visit("/heroes")
    expect(container.innerHTML).toBe("")
  })
})
