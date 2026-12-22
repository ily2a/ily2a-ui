"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { SortableItem, SortableList } from "@/registry/sortable-list/sortable-list"

const TRACKS: Record<string, { title: string; length: string }> = {
  signal: { title: "Slow Signal", length: "3:42" },
  hours: { title: "Glass Hours", length: "4:05" },
  static: { title: "Violet Static", length: "2:58" },
  moons: { title: "Paper Moons", length: "3:16" },
  tide: { title: "Low Tide", length: "5:01" },
}

export function SortableListDemo({ className }: { className?: string }) {
  const [order, setOrder] = useState(Object.keys(TRACKS))
  return (
    <SortableList aria-label="Up next" value={order} onValueChange={setOrder} className={cn("w-full max-w-sm", className)}>
      {(key) => (
        <SortableItem value={key}>
          <span className="min-w-0 flex-1 truncate">{TRACKS[key]!.title}</span>
          <span className="text-muted-foreground tabular-nums">{TRACKS[key]!.length}</span>
        </SortableItem>
      )}
    </SortableList>
  )
}
