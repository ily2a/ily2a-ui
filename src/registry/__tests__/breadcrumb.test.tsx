// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Breadcrumb, BreadcrumbItem } from "../breadcrumb/breadcrumb"

afterEach(cleanup)

describe("Breadcrumb", () => {
  it("links the way back and marks the page you're on", () => {
    render(
      <Breadcrumb>
        <BreadcrumbItem href="/">Home</BreadcrumbItem>
        <BreadcrumbItem href="/settings">Settings</BreadcrumbItem>
        <BreadcrumbItem>Billing</BreadcrumbItem>
      </Breadcrumb>,
    )
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/")
    expect(screen.getByRole("link", { name: "Settings" }).getAttribute("href")).toBe("/settings")
    const here = screen.getByText("Billing")
    expect(here.getAttribute("aria-current")).toBe("page")
    expect(here.tagName).toBe("SPAN")
    expect(screen.queryByRole("link", { name: "Billing" })).toBeNull()
    for (const icon of document.querySelectorAll("svg")) expect(icon.getAttribute("aria-hidden")).toBe("true")
  })

  it("puts a chevron after every step but the last, and turns it round in right-to-left text", () => {
    render(<Breadcrumb><BreadcrumbItem href="/">Home</BreadcrumbItem><BreadcrumbItem href="/settings">Settings</BreadcrumbItem><BreadcrumbItem>Billing</BreadcrumbItem></Breadcrumb>)
    const steps = screen.getAllByRole("listitem")
    expect(steps.map((step) => step.querySelectorAll("svg").length)).toEqual([1, 1, 0])
    expect(steps[0]!.querySelector("svg")!.getAttribute("class")).toContain("rtl:-scale-x-100")
  })

  it("takes a router's link, and keeps the words as its children", () => {
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- BreadcrumbItem fills the link with its children
    render(<Breadcrumb><BreadcrumbItem render={<a href="/settings" className="mine" />}>Settings</BreadcrumbItem><BreadcrumbItem>Billing</BreadcrumbItem></Breadcrumb>)
    const link = screen.getByRole("link", { name: "Settings" })
    expect(link.getAttribute("href")).toBe("/settings")
    expect(link.className).toContain("mine")
    expect(link.hasAttribute("aria-current")).toBe(false)
  })

  it("gives the last step the props it was passed", () => {
    render(<Breadcrumb><BreadcrumbItem id="here" title="You are here">Billing</BreadcrumbItem></Breadcrumb>)
    const here = screen.getByText("Billing")
    expect([here.id, here.title, here.getAttribute("aria-current")]).toEqual(["here", "You are here", "page"])
  })

  it("wraps when it's long, down to a word longer than the line", () => {
    render(<Breadcrumb><BreadcrumbItem href="/">Home</BreadcrumbItem><BreadcrumbItem>Donaudampfschifffahrtsgesellschaft</BreadcrumbItem></Breadcrumb>)
    expect(screen.getByRole("list").className).toContain("flex-wrap")
    expect(screen.getByText(/^Donau/).className).toContain("wrap-break-word")
  })
})
