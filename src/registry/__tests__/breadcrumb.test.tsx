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
})
