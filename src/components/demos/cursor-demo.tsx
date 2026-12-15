"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { SmoothCursor } from "@/registry/smooth-cursor/smooth-cursor"

export function CursorDemo() {
  const [on, setOn] = useState(false)
  return (
    <div className="flex flex-col items-center gap-4">
      <Button variant="glass" onClick={() => setOn(!on)}>{on ? "Turn it off" : "Turn it on"}</Button>
      <p
        data-cursor-label="View project"
        className="rounded-card border border-dashed border-border-hover px-6 py-4 text-center text-meta text-muted-foreground"
      >
        {on ? "Now point here" : "Then point here, with a mouse"}
      </p>
      {on && <SmoothCursor />}
    </div>
  )
}
