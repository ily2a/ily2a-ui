// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { CitedText, SourceLink, SourceList, type Source } from "../sources/sources"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const HOURS: Source = { title: "Opening hours", href: "https://www.example.com/hours" }
const BAD: Source = { title: "Trap", href: " JavaScript:alert(1)" }

describe("Sources", () => {
  it("turns the numbers it has a source for into links", () => {
    const { container } = render(<CitedText sources={[HOURS]}>{"Nine [1][7]. Five [9]."}</CitedText>)
    expect(screen.getByRole("link", { name: "Source 1: Opening hours" }).getAttribute("href")).toBe(HOURS.href)
    expect(container.textContent).toBe("Nine1[7]. Five [9].")
  })

  it("holds half a number back while the answer is written", () => {
    const { container, rerender } = render(<CitedText sources={[HOURS]}>{"Nine ["}</CitedText>)
    expect(container.textContent).toBe("Nine")
    rerender(<CitedText sources={[HOURS]}>{"Nine [1"}</CitedText>)
    expect(container.textContent).toBe("Nine")
    rerender(<CitedText sources={[HOURS]}>{"Nine [1]"}</CitedText>)
    expect(screen.getByRole("link")).toBeTruthy()
  })

  it("never links an address that could run something", () => {
    render(<><SourceLink number={1} source={BAD} /><SourceList sources={[BAD, HOURS]} defaultOpen /></>)
    expect(screen.getAllByRole("link")).toHaveLength(1)
    expect(screen.getByText("example.com")).toBeTruthy()
  })

  it("folds the list into a line that counts them", () => {
    render(<SourceList sources={[HOURS, HOURS]} />)
    expect(screen.queryByRole("list")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "2 sources" }))
    expect(screen.getAllByRole("listitem")).toHaveLength(2)
  })
})
