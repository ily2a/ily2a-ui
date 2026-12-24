// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { PagerCards } from "@/components/docs/docs-pager"
import { PlatformFilter } from "@/components/docs/platform-switch"
import { SideNav } from "@/components/docs/side-nav"
import { docsNav, SWIFT_PAGES, swiftHref } from "@/constants/swift"

const at = vi.hoisted(() => ({ pathname: "/docs", push: vi.fn() }))
vi.mock("next/navigation", () => ({ usePathname: () => at.pathname, useRouter: () => ({ push: at.push }) }))

const Docs = () => <><PlatformFilter /><SideNav /><PagerCards /></>
const visit = (pathname: string) => {
  cleanup()
  at.pathname = pathname
  render(<Docs />)
}
const option = (name: string) => screen.getByRole("tab", { name })
const listed = () => within(screen.getByRole("navigation", { name: "Docs" })).getAllByRole("link").map((link) => link.getAttribute("href"))
const all = (platform: "web" | "swift") => docsNav(platform).flatMap((group) => group.items.map((item) => item.href))

afterEach(() => {
  visit("/docs/components/link") // a web page puts the choice back
  cleanup()
  at.push.mockClear()
})

describe("the docs' platform filter", () => {
  it("lists every component, then only the ones with SwiftUI, at their SwiftUI pages", () => {
    visit("/docs")
    expect(listed()).toEqual(all("web"))
    fireEvent.click(option("SwiftUI"))
    expect(option("SwiftUI").getAttribute("aria-selected")).toBe("true")
    expect(listed().filter((href) => href?.startsWith("/docs/components/")).toSorted()).toEqual(SWIFT_PAGES.map(swiftHref).toSorted())
    expect(listed()).toContain("/docs/installation")
    expect(at.push).not.toHaveBeenCalled()
  })

  it("keeps the choice on the next page that's for both", () => {
    visit("/docs")
    fireEvent.click(option("SwiftUI"))
    visit("/docs/installation")
    expect(listed()).toEqual(all("swift"))
  })

  it("opens on one platform from a link to its cards", () => {
    window.location.hash = "swiftui"
    visit("/docs")
    window.location.hash = ""
    expect(listed()).toEqual(all("swift"))
    visit("/")
    window.location.hash = "web"
    visit("/docs")
    window.location.hash = ""
    expect(listed()).toEqual(all("web"))
  })

  it("follows a component's page, and marks it in the list", () => {
    visit("/docs/components/button/swiftui")
    expect(listed()).toEqual(all("swift"))
    expect(within(screen.getByRole("navigation", { name: "Docs" })).getByRole("link", { current: "page" }).getAttribute("href")).toBe("/docs/components/button/swiftui")
    visit("/docs/components/button")
    expect(listed()).toEqual(all("web"))
  })

  it("opens the other version of a component that has both", () => {
    visit("/docs/components/button")
    fireEvent.click(option("SwiftUI"))
    expect(at.push).toHaveBeenCalledWith("/docs/components/button/swiftui")
  })

  it("goes back to the docs' first page from a component made only for iOS", () => {
    visit("/docs/components/tab-bar/swiftui")
    expect(within(screen.getByRole("navigation", { name: "Docs" })).getByRole("link", { current: "page" }).textContent).toBe("Tab bar")
    fireEvent.click(option("Web"))
    expect(at.push).toHaveBeenCalledWith("/docs")
  })

  it("stays on a component that has no SwiftUI version, and its neighbours stay the web's", () => {
    visit("/docs/components/link")
    fireEvent.click(option("SwiftUI"))
    expect(at.push).not.toHaveBeenCalled()
    expect(listed()).toEqual(all("swift"))
    expect(screen.getByRole("link", { name: /^Previous/ }).getAttribute("href")).toBe("/docs/components/button")
  })
})
