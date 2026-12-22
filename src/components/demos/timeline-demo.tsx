"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { Timeline, TimelineConnector, TimelineDescription, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/registry/timeline/timeline"

const LAUNCH = [
  { value: "brief", title: "Brief signed", dateTime: "2026-12-02", time: "2 Dec", text: "Three screens, one flow, and a date." },
  { value: "designs", title: "Designs agreed", dateTime: "2026-12-09", time: "9 Dec", text: "After two rounds and one long call." },
  { value: "beta", title: "Beta with one team", dateTime: "2026-12-16", time: "16 Dec", text: "Twelve people, and a channel for what breaks." },
  { value: "launch", title: "Launch", dateTime: "2027-01-12", time: "Planned for 12 Jan", text: "To everyone, once the beta is quiet." },
]

export function TimelineDemo() {
  const [current, setCurrent] = useState(2)
  const status = (index: number) => (index < current ? "complete" : index === current ? "current" : "upcoming")
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Timeline aria-label="Launch">
        {LAUNCH.map((step, index) => (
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
        <Button size="sm" variant="glass" disabled={current === LAUNCH.length} onClick={() => setCurrent((n) => n + 1)}>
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
