// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "../navigation-menu/navigation-menu"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom has no top layer: show open popups in the page, so their contents count as visible.
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
})
afterEach(cleanup)

function Example() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul>
              <li>
                <NavigationMenuLink href="/docs/installation" description="Add the registry once.">Installation</NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs/changelog" current>Changelog</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

describe("Navigation menu", () => {
  it("opens a trigger's panel, with each link's line under its title", async () => {
    render(<Example />)
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy()
    const trigger = screen.getByRole("button", { name: "Guides" })
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
    expect(trigger.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true")
    fireEvent.click(trigger)
    await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("true"))
    const link = await screen.findByRole("link", { name: /Installation/ })
    expect(link.getAttribute("href")).toBe("/docs/installation")
    expect(link.textContent).toBe("InstallationAdd the registry once.")
  })

  it("marks the page you're on, and keeps a link in the row as plain words", () => {
    render(<Example />)
    const here = screen.getByRole("link", { name: "Changelog" })
    expect(here.getAttribute("aria-current")).toBe("page")
    expect(here.children.length).toBe(0)
  })
})
