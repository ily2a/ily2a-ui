// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Marker } from "../marker/marker"

afterEach(cleanup)

describe("Marker", () => {
  it("shows the note and hides the lines", () => {
    render(<Marker>Today</Marker>)
    const marker = document.querySelector("[data-slot=marker]")
    expect(marker?.textContent).toBe("Today")
    expect(screen.queryByRole("status")).toBeNull()
    expect(marker?.querySelectorAll("[aria-hidden='true']")).toHaveLength(2)
  })
})
