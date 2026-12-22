"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { Meter } from "@/registry/meter/meter"

export function MeterDemo() {
  const [used, setUsed] = useState(6.8)
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Meter label="Storage" value={used} max={10} high={9} format={(gb) => `${gb.toFixed(1)} GB of 10 GB`} />
      <Meter label="Seats" value={4} max={5} format={(seats) => `${seats} of 5`} />
      <div className="flex gap-3">
        <Button size="sm" variant="glass" disabled={used <= 0.4} onClick={() => setUsed((gb) => Math.max(0, gb - 1.2))}>
          Delete a video
        </Button>
        <Button size="sm" variant="glass" disabled={used >= 10} onClick={() => setUsed((gb) => Math.min(10, gb + 1.2))}>
          Add a video
        </Button>
      </div>
    </div>
  )
}
