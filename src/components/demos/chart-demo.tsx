"use client"

import { useState } from "react"
import { Chart, type ChartType } from "@/registry/chart/chart"
import { Toggle, ToggleGroup } from "@/registry/toggle/toggle"

const VISITS = [
  { month: "Jul", desktop: 1240, mobile: 860 },
  { month: "Aug", desktop: 1580, mobile: 1120 },
  { month: "Sep", desktop: 1420, mobile: 1390 },
  { month: "Oct", desktop: 1910, mobile: 1310 },
  { month: "Nov", desktop: 2230, mobile: 1720 },
  { month: "Dec", desktop: 2050, mobile: 2160 },
]

const SERIES = [
  { key: "desktop", label: "Desktop" },
  { key: "mobile", label: "Mobile" },
]

// A whole split into parts, for a pie or a donut: months would make no sense as slices.
const SOURCES = [
  { source: "Search", visits: 4820 },
  { source: "Direct", visits: 2960 },
  { source: "Social", visits: 1740 },
  { source: "Email", visits: 1080 },
  { source: "Referral", visits: 640 },
]

const TYPES: ChartType[] = ["line", "area", "bar", "pie", "donut"]
const NAMES: Record<ChartType, string> = { line: "Line", area: "Area", bar: "Bar", pie: "Pie", donut: "Donut" }

export function ChartDemo() {
  const [type, setType] = useState<ChartType>("line")
  const round = type === "pie" || type === "donut"
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <ToggleGroup
        size="sm"
        aria-label="Chart type"
        value={[type]}
        onValueChange={(next) => next[0] && setType(next[0] as ChartType)}
      >
        {TYPES.map((each) => (
          <Toggle key={each} value={each} className="px-3">{NAMES[each]}</Toggle>
        ))}
      </ToggleGroup>
      {round ? (
        <Chart type={type} aria-label="Visits by source" data={SOURCES} x="source" series={[{ key: "visits", label: "Visits" }]} />
      ) : (
        <Chart type={type} aria-label="Visits by month" data={VISITS} x="month" series={SERIES} />
      )}
    </div>
  )
}

const SIGNUPS = [
  { week: "W1", signups: 42 },
  { week: "W2", signups: 58 },
  { week: "W3", signups: 51 },
  { week: "W4", signups: 77 },
  { week: "W5", signups: 64 },
  { week: "W6", signups: 89 },
  { week: "W7", signups: 96 },
  { week: "W8", signups: 83 },
]

export function BarChartDemo() {
  return (
    <Chart
      type="bar"
      aria-label="Sign-ups by week"
      data={SIGNUPS}
      x="week"
      series={[{ key: "signups", label: "Sign-ups" }]}
      className="h-56 w-full max-w-2xl"
    />
  )
}

export function DonutChartDemo() {
  return (
    <Chart
      type="donut"
      aria-label="Visits by source"
      data={SOURCES}
      x="source"
      series={[{ key: "visits", label: "Visits" }]}
      className="h-72 w-full max-w-md"
    />
  )
}
