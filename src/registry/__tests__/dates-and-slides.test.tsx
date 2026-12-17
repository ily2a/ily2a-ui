// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { ReactElement } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Calendar } from "../calendar/calendar"
import { Carousel } from "../carousel/carousel"
import { DatePicker, DateRangePicker } from "../date-picker/date-picker"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const day = (name: RegExp) => screen.getByRole("gridcell", { name })

describe("Calendar", () => {
  it("picks a day, with its thumb on it", () => {
    const onValueChange = vi.fn()
    const { container } = render(<Calendar locale="en-GB" defaultValue="2027-01-20" onValueChange={onValueChange} />)
    expect(container.querySelector("[data-slot=toggle-thumb]")!.hasAttribute("data-visible")).toBe(true)
    fireEvent.click(day(/21 January 2027/))
    expect(onValueChange.mock.calls[0]![0]).toBe("2027-01-21")
    expect(day(/21 January 2027/).getAttribute("aria-selected")).toBe("true")
  })

  it("turns the month and takes the thumb away with it", () => {
    const { container } = render(<Calendar locale="en-GB" defaultValue="2027-01-20" />)
    fireEvent.click(screen.getByRole("button", { name: "Next month" }))
    expect(screen.getByRole("grid", { name: /February 2027/ })).toBeTruthy()
    expect(container.querySelector("[data-slot=toggle-thumb]")!.hasAttribute("data-visible")).toBe(false)
  })
})

it("opens an empty calendar on the visitor's month once the page is theirs", async () => {
  const host = document.createElement("div")
  document.body.append(host)
  host.innerHTML = renderToString(<Calendar locale="en-GB" />)
  const root = await act(async () => hydrateRoot(host, <Calendar locale="en-GB" />))
  const month = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })
  expect(screen.getByRole("grid", { name: new RegExp(month) })).toBeTruthy()
  expect(host.querySelector("[data-slot=calendar]")!.className).not.toContain("invisible")
  act(() => root.unmount())
  host.remove()
})

describe("DatePicker", () => {
  it("reads a typed date and sends it with its form", () => {
    const { container } = render(<form><DatePicker label="Start" name="start" locale="en-GB" /></form>)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Start" })
    fireEvent.input(input, { target: { value: "31/1/2027" } })
    fireEvent.keyDown(input, { key: "Enter" })
    expect(new FormData(container.querySelector("form")!).get("start")).toBe("2027-01-31")
    expect(input.value).toBe("31/01/2027")
  })

  it("keeps what isn't a date and says so", async () => {
    render(<DatePicker label="Start" locale="en-GB" />)
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Start" })
    act(() => input.focus())
    fireEvent.input(input, { target: { value: "soon" } })
    act(() => input.blur())
    expect(input.value).toBe("soon")
    await waitFor(() => expect(input.getAttribute("aria-invalid")).toBe("true"))
    expect(await screen.findByText("Enter a valid date.")).toBeTruthy()
  })

  it("opens its calendar from the button", async () => {
    render(<DatePicker label="Start" locale="en-GB" defaultValue="2027-01-20" />)
    fireEvent.click(screen.getByRole("button", { name: /Choose date/ }))
    // jsdom has no top layer, so the open calendar is not in its accessibility tree.
    const dialog = await screen.findByRole("dialog", { hidden: true })
    expect(within(dialog).getByRole("gridcell", { name: /20 January 2027/, hidden: true }).getAttribute("aria-selected")).toBe("true")
  })
})

describe("DateRangePicker", () => {
  it("names both fields and says when the dates are the wrong way round", async () => {
    render(<DateRangePicker startLabel="Check in" endLabel="Check out" locale="en-GB" />)
    const [from, to] = ["Check in", "Check out"].map((name) => screen.getByRole("textbox", { name }))
    fireEvent.input(from!, { target: { value: "20/1/2027" } })
    fireEvent.keyDown(from!, { key: "Enter" })
    fireEvent.input(to!, { target: { value: "10/1/2027" } })
    fireEvent.keyDown(to!, { key: "Enter" })
    expect(await screen.findByText("Enter two dates, the earlier one first.")).toBeTruthy()
  })
})

// jsdom has no layout, so it would measure one page. The server's HTML has them all.
describe("Carousel", () => {
  const html = (ui: ReactElement) => {
    document.body.innerHTML = renderToString(ui)
  }

  it("is named, counts its slides and has a dot for each", () => {
    html(<Carousel aria-label="Places"><p>Dunes</p><p>Harbour</p><p>Glacier</p></Carousel>)
    expect(screen.getByRole("region", { name: "Places" })).toBeTruthy()
    expect(screen.getAllByRole("tab").map((dot) => dot.getAttribute("aria-label"))).toEqual(["1 of 3", "2 of 3", "3 of 3"])
    expect(screen.queryByRole("button", { name: "Pause" })).toBeNull()
  })

  it("always has a pause button when it plays", () => {
    html(<Carousel aria-label="Places" defaultPlaying><p>Dunes</p><p>Harbour</p></Carousel>)
    expect(screen.getByRole("button", { name: /Pause|Play/ })).toBeTruthy()
  })

  it("writes out the count when there are too many for dots", () => {
    html(<Carousel aria-label="Places">{Array.from({ length: 12 }, (_, i) => <p key={i}>{i}</p>)}</Carousel>)
    expect(screen.queryAllByRole("tab")).toHaveLength(0)
    expect(screen.getByText("1 of 12")).toBeTruthy()
  })
})
