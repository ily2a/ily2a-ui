// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "../item/item"

afterEach(cleanup)

describe("Item", () => {
  it("makes each row of a group a list item", () => {
    render(
      <ItemGroup>
        <Item><ItemContent><ItemTitle>Calendar</ItemTitle></ItemContent></Item>
        <Item><ItemContent><ItemTitle>Search bar</ItemTitle></ItemContent></Item>
      </ItemGroup>,
    )
    const rows = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(rows.map((row) => row.textContent)).toEqual(["Calendar", "Search bar"])
  })

  it("is a link with an href in its title, while its actions work on their own", () => {
    const copy = vi.fn()
    render(
      <Item variant="outline">
        <ItemMedia variant="icon"><svg aria-hidden="true" /></ItemMedia>
        <ItemContent>
          <ItemTitle href="/docs/components/calendar">Calendar</ItemTitle>
          <ItemDescription>A fill that slides to your day.</ItemDescription>
        </ItemContent>
        <ItemActions><button type="button" onClick={copy}>Copy</button></ItemActions>
      </Item>,
    )
    const link = screen.getByRole("link", { name: "Calendar" })
    expect(link.getAttribute("href")).toBe("/docs/components/calendar")
    expect(link.hasAttribute("data-item-link")).toBe(true)
    fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    expect(copy).toHaveBeenCalledTimes(1)
    expect(document.querySelector("[data-slot=item]")!.getAttribute("data-variant")).toBe("outline")
  })

  it("takes a router's link, and keeps the words as its children", () => {
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- ItemTitle fills the link with its children
    render(<Item><ItemContent><ItemTitle render={<a href="/inbox" className="mine" />}>Inbox</ItemTitle></ItemContent></Item>)
    const link = screen.getByRole("link", { name: "Inbox" })
    expect(link.getAttribute("href")).toBe("/inbox")
    expect(link.className).toContain("mine")
  })
})
