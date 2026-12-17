"use client"

import type { ComponentProps } from "react"
import { Calendar } from "@/registry/calendar/calendar"

// Fixed dates, so the docs look the same on any day.
export function CalendarDemo(props: ComponentProps<typeof Calendar>) {
  return <Calendar defaultMonth="2027-01" today="2027-01-12" defaultValue="2027-01-20" {...props} />
}

export function RangeCalendarDemo() {
  return <CalendarDemo mode="range" defaultValue={["2027-01-13", "2027-01-22"]} />
}

export function BookedCalendarDemo() {
  return (
    <CalendarDemo
      min="2027-01-12"
      unavailable={[{ weekday: [0, 6] }, "2027-01-19"]}
      selects
      max="2028-12-31"
    />
  )
}
