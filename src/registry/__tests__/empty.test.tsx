// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Empty } from "../empty/empty"

afterEach(cleanup)

describe("Empty", () => {
  it("names what's missing and offers a way to start", () => {
    render(
      <Empty title="No projects yet" icon={<svg />} action={<button type="button">New project</button>}>
        Start one, and it shows up here.
      </Empty>,
    )
    const status = screen.getByRole("status")
    expect(status.textContent).toContain("No projects yet")
    expect(status.textContent).toContain("Start one, and it shows up here.")
    expect(screen.getByRole("button", { name: "New project" })).toBeTruthy()
    // The words only: the button isn't read out with them.
    expect(status.querySelector("button")).toBeNull()
    expect(document.querySelector("[data-slot=empty] span[aria-hidden='true'] svg")).toBeTruthy()
  })
})
