"use client"

import { ActivityGrid, type ActivityGridProps } from "@/registry/activity-grid/activity-grid"

const DAY_MS = 86_400_000
const LAST = Date.UTC(2026, 11, 25)

// A year of training: most days off, more in spring and autumn. Always the same, so the server and the browser draw one page.
const WORKOUTS = Array.from({ length: 365 }, (_, ago) => {
  const dice = Math.abs(Math.sin((ago + 1) * 12.9898) * 43758.5453) % 1
  const season = 0.5 + 0.4 * Math.sin((ago / 365) * Math.PI * 4)
  return { date: new Date(LAST - ago * DAY_MS).toISOString().slice(0, 10), count: dice > season ? 0 : 1 + Math.floor((dice / season) * 4) }
})

const workouts = (n: number) => (n === 1 ? "1 workout" : `${n} workouts`)

export function ActivityGridDemo(props: Partial<ActivityGridProps>) {
  return <ActivityGrid label="Workouts" days={WORKOUTS} format={workouts} {...props} />
}

export function FrenchActivityDemo() {
  return (
    <ActivityGrid
      label="Séances"
      days={WORKOUTS.slice(0, 120)}
      format={(n) => (n > 1 ? `${n} séances` : `${n} séance`)}
      summary="Depuis la fin août"
      weekStartsOn={1}
      lessLabel="Moins"
      moreLabel="Plus"
    />
  )
}
