// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import type { ComponentProps } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { FileTree, treeFromPaths } from "../file-tree/file-tree"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const PATHS = ["README.md", "app/page.tsx", "app/layout.tsx", "lib/utils.ts"]

describe("File tree", () => {
  it("builds folders and files from paths, folders first, with one tab stop", () => {
    render(<FileTree aria-label="Project" paths={PATHS} />)
    const tree = screen.getByRole("tree", { name: "Project" })
    const top = within(tree).getAllByRole("treeitem")
    expect(top.map((item) => item.textContent)).toEqual(["app", "lib", "README.md"])
    expect(top[0]!.getAttribute("aria-expanded")).toBe("false")
    expect(top[2]!.hasAttribute("aria-expanded")).toBe(false)
    expect(top.filter((item) => item.tabIndex === 0)).toHaveLength(1)
    for (const icon of tree.querySelectorAll("svg")) expect(icon.closest("[aria-hidden=true]") ?? icon.getAttribute("aria-hidden")).toBeTruthy()
  })

  it("opens a folder from its row, with its files in the order given", () => {
    render(<FileTree aria-label="Project" paths={PATHS} />)
    const app = screen.getByRole("treeitem", { name: "app" })
    fireEvent.click(app.querySelector("[data-slot=tree-item-label]") ?? app)
    expect(app.getAttribute("aria-expanded")).toBe("true")
    expect(within(app).getAllByRole("treeitem").map((item) => item.textContent)).toEqual(["page.tsx", "layout.tsx"])
  })

  it("links an item with an href through your router's link, and marks the page you're on", () => {
    const seen = vi.fn()
    function Link(props: ComponentProps<"a"> & { href: string }) {
      seen(props.href)
      // eslint-disable-next-line jsx-a11y/anchor-has-content -- the tree fills it with the row
      return <a {...props} />
    }
    render(
      <FileTree
        aria-label="Docs"
        mode="none"
        link={Link}
        current="button"
        items={[{ value: "components", label: "Components", children: [{ value: "button", label: "Button", href: "/docs/components/button" }] }]}
      />,
    )
    const button = screen.getByRole("treeitem", { name: "Button" })
    expect(button.getAttribute("aria-current")).toBe("page")
    expect(within(button).getByRole("link").getAttribute("href")).toBe("/docs/components/button")
    expect(seen).toHaveBeenCalledWith("/docs/components/button")
  })

  it("passes treeFromPaths on, for a tree of your own", () => {
    expect(treeFromPaths(["a/b.ts"]).map((item) => item.label)).toEqual(["a"])
  })
})
