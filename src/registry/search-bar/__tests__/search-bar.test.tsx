// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { setupDom } from "../../__tests__/setup-dom"
import { CommandMenu, CommandMenuKeys, CommandMenuTrigger } from "../../command-menu/command-menu"
import { SearchBar, SearchBarButton } from "../search-bar"

setupDom()
afterEach(cleanup)

const field = () => screen.getByRole<HTMLInputElement>("searchbox", { name: "Search people" })
const clear = () => screen.queryByRole("button", { name: "Clear search" })

describe("SearchBar", () => {
  it("is a search field named by its label, which is also its placeholder", () => {
    render(<SearchBar label="Search people" />)
    expect(field().placeholder).toBe("Search people")
    cleanup()
    render(<SearchBar label="Search people" placeholder="A name…" />)
    expect(field().placeholder).toBe("A name…")
  })

  it("offers the ✕ only with text in it, which empties it and keeps the focus", async () => {
    const onValueChange = vi.fn()
    render(<SearchBar label="Search people" onValueChange={onValueChange} />)
    expect(clear()).toBeNull()
    fireEvent.input(field(), { target: { value: "Ily" } })
    await waitFor(() => expect(clear()).toBeTruthy())
    fireEvent.click(clear()!)
    expect(field().value).toBe("")
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["Ily", ""])
    expect(document.activeElement).toBe(field())
    await waitFor(() => expect(clear()).toBeNull())
  })

  it("empties on Escape", () => {
    render(<SearchBar label="Search people" defaultValue="Ily" />)
    field().focus()
    fireEvent.keyDown(field(), { key: "Escape" })
    expect(field().value).toBe("")
  })

  it("sends its text with a form", () => {
    render(<form data-testid="form"><SearchBar label="Search people" name="q" defaultValue="Ily" /></form>)
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).get("q")).toBe("Ily")
  })
})

describe("SearchBarButton", () => {
  it("doesn't submit a form it sits in", () => {
    render(<SearchBarButton>Search</SearchBarButton>)
    expect(screen.getByRole<HTMLButtonElement>("button").type).toBe("button")
  })

  it("is the command menu's trigger when passed as render, keys included", () => {
    render(
      <CommandMenu>
        <CommandMenuTrigger shortcut="mod+j" render={<SearchBarButton size="sm" />}>
          Find anything
          <CommandMenuKeys />
        </CommandMenuTrigger>
      </CommandMenu>,
    )
    const button = screen.getByRole("button", { name: /Find anything/ })
    expect(button.getAttribute("aria-haspopup")).toBe("dialog")
    expect(button.querySelector("[data-slot=dialog-shortcut]")).toBeTruthy()
    expect(button.className).toContain("h-9")
  })
})
