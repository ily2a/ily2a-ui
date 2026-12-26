// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ActivityGrid, type ActivityGridProps } from "../activity-grid/activity-grid"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  document.documentElement.lang = ""
})

// Wednesday 16 to Friday 25 December 2026: two weeks of columns from Sunday the 13th.
const DAYS = [
  { date: "2026-12-25", count: 3 },
  { date: "2026-12-16", count: 1 },
  { date: "2026-12-21", count: 4 },
]
const workouts = (n: number) => (n === 1 ? "1 workout" : `${n} workouts`)

function setup(props: Partial<ActivityGridProps> = {}) {
  document.documentElement.lang ||= "en"
  const { container } = render(<ActivityGrid label="Workouts" days={DAYS} format={workouts} {...props} />)
  const slider = screen.queryByRole<HTMLInputElement>("slider", { name: "Workouts" })!
  const board = container.querySelector<HTMLElement>(".grid-rows-7")!
  return { container, slider, board, says: () => slider.getAttribute("aria-valuetext")!.replaceAll("\u00a0", " "), key: (key: string) => fireEvent.keyDown(slider, { key }) }
}

describe("ActivityGrid", () => {
  it("is one slider that says the total, and goes a day at a time", () => {
    const { slider, says, container } = setup()
    expect(says()).toBe("8 workouts in 2 weeks")
    // Without a step, VoiceOver goes through a year 5% at a time.
    expect(slider.getAttribute("step")).toBe("1")
    // The squares are only drawn: nobody has to go through a year of them.
    expect(screen.getAllByRole("slider")).toHaveLength(1)
    expect(container.querySelector(".grid-rows-7")!.getAttribute("aria-hidden")).toBe("true")
  })

  it("goes the way the squares lie: down a day, across a week", () => {
    const { says, key } = setup()
    key("ArrowUp")
    expect(says()).toBe("Friday, December 25: 3 workouts")
    key("ArrowUp")
    expect(says()).toBe("Thursday, December 24: 0 workouts")
    key("ArrowLeft")
    expect(says()).toBe("Thursday, December 17: 0 workouts")
    // There's no week before that one.
    key("ArrowLeft")
    expect(says()).toBe("Thursday, December 17: 0 workouts")
    key("Home")
    expect(says()).toBe("Wednesday, December 16: 1 workout")
    key("ArrowUp")
    expect(says()).toBe("Wednesday, December 16: 1 workout")
    key("ArrowRight")
    expect(says()).toBe("Wednesday, December 23: 0 workouts")
    key("End")
    key("ArrowDown")
    expect(says()).toBe("8 workouts in 2 weeks")
  })

  it("moves with a screen reader's own steps", () => {
    const { slider, says } = setup()
    fireEvent.change(slider, { target: { value: String(Number(slider.max) - 1) } })
    expect(says()).toBe("Friday, December 25: 3 workouts")
    fireEvent.change(slider, { target: { value: slider.max } })
    expect(says()).toBe("8 workouts in 2 weeks")
  })

  it("reads the day under a mouse, keeps the one that's pressed, and lets go of it", () => {
    const { board, says, container } = setup()
    board.getBoundingClientRect = () => ({ left: 0, top: 0, width: 36, height: 126 }) as DOMRect
    const line = () => container.querySelector(".tabular-nums")!.textContent
    // The second week's Monday.
    const monday = { clientX: 27, clientY: 27 }
    fireEvent.pointerMove(board, { ...monday, pointerType: "mouse" })
    expect(line()).toBe("Monday, December 21: 4 workouts")
    expect(says()).toBe("8 workouts in 2 weeks")
    fireEvent.pointerLeave(board)
    expect(line()).toBe("8 workouts in 2 weeks")
    fireEvent.click(board, monday)
    expect(line()).toBe("Monday, December 21: 4 workouts")
    fireEvent.click(board, monday)
    expect(line()).toBe("8 workouts in 2 weeks")
    // The days before the first one only fill its week.
    fireEvent.click(board, { clientX: 9, clientY: 9 })
    expect(line()).toBe("8 workouts in 2 weeks")
  })

  it("adds up a day that's there twice, and leaves out one it can't read", () => {
    const { says, key } = setup({ days: [...DAYS, { date: "2026-12-25T18:30:00", count: 2 }, { date: "soon", count: 9 }] })
    expect(says()).toBe("10 workouts in 2 weeks")
    key("End")
    expect(says()).toBe("Friday, December 25: 5 workouts")
  })

  it("starts its weeks where you say, or where the page's language does", () => {
    const blanks = (container: HTMLElement) => container.querySelectorAll(".invisible").length
    expect(blanks(setup().container)).toBe(3)
    cleanup()
    expect(blanks(setup({ weekStartsOn: 1 }).container)).toBe(2)
    cleanup()
    document.documentElement.lang = "fr"
    const { container, says, key } = setup({ format: (n) => `${n} séances` })
    expect(blanks(container)).toBe(2)
    expect(says()).toBe("8 séances in 2 semaines")
    key("End")
    expect(says()).toBe("vendredi 25 décembre: 3 séances")
  })

  it("keeps each day where it is, in any time zone and over a clock change", () => {
    vi.stubEnv("TZ", "America/Los_Angeles")
    const { says, key } = setup({ days: [{ date: "2026-03-07", count: 1 }, { date: "2026-03-09", count: 2 }] })
    key("End")
    expect(says()).toBe("Monday, March 9: 2 workouts")
    key("ArrowUp")
    expect(says()).toBe("Sunday, March 8: 0 workouts")
  })

  it("lights a day by the busiest one", () => {
    const { container } = setup()
    const levels = [...container.querySelectorAll(".grid-rows-7 > span")].map((square) => /--contribution-(\d)/.exec(square.className)?.[1])
    // From Sunday the 13th: three blanks, then 1 of 4, and at the end 4 of 4 and 3 of 4.
    expect(levels.join("")).toBe("1000" + "0400" + "03")
  })

  it("shows your own summary, and nothing to move through when there are no days", () => {
    expect(setup({ summary: "Since August" }).says()).toBe("Since August")
    cleanup()
    const { slider, container } = setup({ days: [] })
    expect(slider).toBeNull()
    expect(container.textContent).toBe("Workouts0 workouts")
  })

  it("draws the same page on the server, in English until it's interactive", () => {
    const html = renderToString(<ActivityGrid label="Workouts" days={DAYS} format={workouts} />)
    expect(html).toContain("8 workouts in 2 weeks")
  })
})
