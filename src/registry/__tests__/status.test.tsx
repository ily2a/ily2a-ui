// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { ComponentProps } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Alert } from "../alert/alert"
import { Avatar, AvatarGroup } from "../avatar/avatar"
import { Pagination } from "../pagination/pagination"
import { Progress } from "../progress/progress"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

describe("Progress", () => {
  it("is named by its label and reads its value", () => {
    render(<Progress label="Export" value={40} />)
    const bar = screen.getByRole("progressbar", { name: "Export" })
    expect(bar.getAttribute("aria-valuenow")).toBe("40")
  })

  it("has no value when nobody knows how far it is", () => {
    render(<Progress label="Export" />)
    expect(screen.getByRole("progressbar").hasAttribute("aria-valuenow")).toBe(false)
  })

  it("eases forward, and jumps back for a smaller value, like a reset", () => {
    const { rerender } = render(<Progress label="Export" value={40} />)
    const fill = document.querySelector<HTMLElement>("[data-slot=progress-indicator]")!
    rerender(<Progress label="Export" value={70} />)
    expect(fill.className).toContain("transition-[translate,background-color]")
    rerender(<Progress label="Export" value={0} />)
    expect(fill.className).not.toContain("translate,")
    expect(fill.className).toContain("transition-[background-color]")
    rerender(<Progress label="Export" value={10} />)
    expect(fill.className).toContain("transition-[translate,background-color]")
  })

  it("says why it failed outside the bar, where screen readers look, and keeps its value", () => {
    const { rerender } = render(<Progress label="Export" value={40} error={false} />)
    const live = document.querySelector("[aria-live=polite]")!
    expect(live.textContent).toBe("")
    rerender(<Progress label="Export" value={40} error="The connection dropped." />)
    expect(live.textContent).toBe("The connection dropped.")
    expect(screen.getByRole("progressbar").contains(live)).toBe(false)
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("40")
  })
})

describe("Alert", () => {
  it("interrupts for an error and waits for the rest, unless told otherwise", () => {
    render(
      <>
        <Alert type="error" title="It failed" />
        <Alert title="It moved" />
        <Alert type="error" role="note" title="It's been failing" />
      </>,
    )
    expect(screen.getByRole("alert").textContent).toBe("It failed")
    expect(screen.getByRole("status").textContent).toBe("It moved")
    expect(screen.getByRole("note").textContent).toBe("It's been failing")
  })

  it("has a close button only when it can be closed", () => {
    const onClose = vi.fn()
    const { rerender } = render(<Alert title="Hi" />)
    expect(screen.queryByRole("button")).toBeNull()
    rerender(<Alert title="Hi" onClose={onClose} closeLabel="Dismiss" />)
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }))
    expect(onClose).toHaveBeenCalledOnce()
  })
})

describe("Avatar", () => {
  it.each([
    ["Ada King Lovelace", "AL"],
    ["  madonna ", "M"],
    ["élodie 𝒵ed", "É𝒵"],
  ])("writes %s as %s", (name, initials) => {
    const { container } = render(<Avatar name={name} />)
    expect(container.querySelector("[aria-hidden=true]")!.textContent).toBe(initials)
  })

  it("reads as the name, or as nothing when the name is beside it", () => {
    const { container, rerender } = render(<Avatar name="Ada Lovelace" />)
    expect(container.querySelector(".sr-only")!.textContent).toBe("Ada Lovelace")
    rerender(<Avatar name="Ada Lovelace" alt="" />)
    expect(container.querySelector(".sr-only")).toBeNull()
  })

  it("counts the ones it leaves out, and never writes +1", () => {
    const people = (count: number) => Array.from({ length: count }, (_, index) => `P ${index}`).map((name) => <Avatar key={name} name={name} />)
    const { rerender } = render(<AvatarGroup aria-label="Team" max={3}>{people(7)}</AvatarGroup>)
    const list = screen.getByRole("list", { name: "Team" })
    expect(within(list).getAllByRole("listitem")).toHaveLength(4)
    expect(list.lastElementChild!.textContent).toBe("+4and 4 more")
    rerender(<AvatarGroup aria-label="Team" max={3}>{people(4)}</AvatarGroup>)
    expect(within(list).getAllByRole("listitem")).toHaveLength(4)
    expect(list.textContent).not.toContain("+")
  })
})

describe("Pagination", () => {
  it("goes where it's told and marks the page, with its thumb on it", () => {
    const onPageChange = vi.fn()
    render(<Pagination aria-label="Posts" pageCount={10} onPageChange={onPageChange} />)
    const nav = screen.getByRole("navigation", { name: "Posts" })
    expect(nav.querySelector("[data-slot=toggle-thumb]")!.hasAttribute("data-visible")).toBe(true)
    expect(screen.getByRole("button", { name: "Previous page" }).getAttribute("aria-disabled")).toBe("true")
    fireEvent.click(screen.getByRole("button", { name: "3" }))
    expect(onPageChange.mock.calls[0]![0]).toBe(3)
    expect(nav.querySelector("[aria-current=page]")!.textContent).toBe("3")
    expect(nav.textContent).toContain("Page 3 of 10")
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(nav.querySelector("[aria-current=page]")!.textContent).toBe("4")
  })

  it("is made of your links when it has addresses", async () => {
    // Like Next's Link, which throws without an address.
    const RouterLink = ({ href, children, ...props }: ComponentProps<"a">) => {
      if (href === undefined) throw new Error("no href")
      return <a data-router="" href={href} {...props}>{children}</a>
    }
    render(<Pagination pageCount={3} defaultPage={2} getHref={(page) => `?page=${page}`} link={RouterLink} />)
    const link = screen.getByRole("link", { name: "3" })
    expect(link.getAttribute("href")).toBe("?page=3")
    expect(link.hasAttribute("data-router")).toBe(true)
    const next = screen.getByRole("link", { name: "Next page" })
    expect(next.getAttribute("href")).toBe("?page=3")
    next.focus()
    fireEvent.click(next)
    await waitFor(() => expect(next.getAttribute("aria-disabled")).toBe("true"))
    expect(document.activeElement).toBe(next)
  })
})
