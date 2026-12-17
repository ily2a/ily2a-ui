// In Node, not jsdom: with a window, Motion reads the time too.
import { renderToString } from "react-dom/server"
import { expect, it, vi } from "vitest"
import { Calendar } from "../calendar/calendar"
import { DatePicker, DateRangePicker } from "../date-picker/date-picker"

// Next.js refuses to prerender a component that reads the time, and a static page would keep the day it was built.
it("never reads the time on the server", () => {
  const now = vi.spyOn(Date, "now").mockImplementation(() => {
    throw new Error("read the time")
  })
  try {
    expect(renderToString(<Calendar />)).toContain("invisible")
    expect(renderToString(<Calendar defaultValue="2027-01-20" />)).not.toContain("invisible")
    renderToString(<DatePicker label="Start" defaultOpen />)
    renderToString(<DateRangePicker startLabel="Check in" endLabel="Check out" />)
  } finally {
    now.mockRestore()
  }
})
