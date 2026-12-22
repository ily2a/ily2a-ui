// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { ImageZoom } from "../image-zoom/image-zoom"
import { setupDom } from "./setup-dom"

setupDom()
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
})
afterEach(cleanup)

describe("Image zoom", () => {
  it("opens the picture full screen, named by its alt, and closes from its button", async () => {
    render(
      <ImageZoom caption="The hero's bands." closeLabel="Fermer">
        {/* eslint-disable-next-line @next/next/no-img-element -- a test, with no Next.js around it */}
        <img src="/bands.svg" alt="Six bands of violet" width={1600} height={1000} />
      </ImageZoom>,
    )
    const trigger = screen.getByRole("button", { name: "Six bands of violet" })
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog")
    fireEvent.click(trigger)
    const view = await screen.findByRole("dialog", { name: "Six bands of violet" })
    expect(view.textContent).toContain("The hero's bands.")
    // The big picture is the same file, and says nothing more: the dialog's name does.
    const picture = view.querySelector("img")!
    expect(picture.src).toBe(trigger.querySelector("img")!.src)
    expect(picture.getAttribute("alt")).toBe("")
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })
})
