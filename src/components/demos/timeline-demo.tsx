"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/registry/timeline/timeline"

const ORDER = [
  { value: "placed", title: "Order placed", dateTime: "2026-12-14T09:12", time: "14 Dec, 9:12", text: "Two prints, A3, on matte paper." },
  { value: "packed", title: "Packed", dateTime: "2026-12-15T16:40", time: "15 Dec, 16:40", text: "Rolled in a tube, so they don't crease." },
  { value: "shipped", title: "On its way", dateTime: "2026-12-16T08:05", time: "16 Dec, 8:05", text: "With the courier, tracking 4821 7730." },
  { value: "delivered", title: "Delivered", dateTime: "2026-12-18", time: "Expected 18 Dec", text: "Someone needs to sign for it." },
]

export function TimelineDemo() {
  const [current, setCurrent] = useState(2)
  const status = (index: number) => (index < current ? "complete" : index === current ? "current" : "upcoming")
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Timeline aria-label="Order 4821">
        {ORDER.map((step, index) => (
          <TimelineItem key={step.value} value={step.value} status={status(index)}>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTitle>{step.title}</TimelineTitle>
            <TimelineTime dateTime={step.dateTime}>{step.time}</TimelineTime>
            <TimelineDescription>{step.text}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
      <div className="flex gap-3">
        <Button size="sm" variant="glass" disabled={current === 0} onClick={() => setCurrent((n) => n - 1)}>
          Back
        </Button>
        <Button size="sm" variant="glass" disabled={current === ORDER.length} onClick={() => setCurrent((n) => n + 1)}>
          Move it on
        </Button>
      </div>
    </div>
  )
}

const ROADMAP = [
  { value: "research", title: "Research", dateTime: "2027-01", time: "January", text: "Twelve interviews, and a map of where people get stuck." },
  { value: "prototype", title: "Prototype", dateTime: "2027-02", time: "February", text: "A clickable flow, tested with five of them." },
  { value: "launch", title: "Launch", dateTime: "2027-03", time: "March", text: "To one team first, then everyone." },
]

export function RoadmapDemo() {
  return (
    <Timeline aria-label="Roadmap" orientation="horizontal" className="w-full max-w-2xl">
      {ROADMAP.map((phase) => (
        <TimelineItem key={phase.value} value={phase.value}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{phase.title}</TimelineTitle>
          <TimelineTime dateTime={phase.dateTime}>{phase.time}</TimelineTime>
          <TimelineDescription>{phase.text}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  )
}
