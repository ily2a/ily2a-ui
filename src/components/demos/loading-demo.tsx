"use client"

import { useEffect, useState } from "react"
import { Button } from "@/registry/button/button"
import { Skeleton, SkeletonText } from "@/registry/skeleton/skeleton"
import { Spinner } from "@/registry/spinner/spinner"

/** Fills, ticks, and waits for another go. */
export function ProgressDemo() {
  const [progress, setProgress] = useState<number | null>(null)
  const running = progress !== null && progress < 1

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setProgress((now) => Math.min(1, (now ?? 0) + 0.12)), 220)
    return () => clearTimeout(timer)
  }, [running, progress])

  return (
    <div className="flex items-center gap-4">
      <Spinner progress={progress ?? 0} done={progress === 1} label="Export" className="size-8" />
      <Button variant="glass" disabled={running} onClick={() => setProgress(0)}>
        {progress === 1 ? "Again" : "Export"}
      </Button>
    </div>
  )
}

/** A card before and after it has loaded. */
export function SkeletonDemo() {
  const [loading, setLoading] = useState(true)
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-5">
      <div aria-busy={loading} className="flex min-h-24 w-full items-start gap-4">
        {loading ? (
          <>
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <SkeletonText className="pt-1" />
          </>
        ) : (
          <>
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">P</span>
            <div className="flex flex-col gap-1">
              <p className="heading-sub">Pigeon</p>
              <p className="text-body-card text-muted-foreground">Delivers by hand. Well, by foot. Worth the wait, mostly.</p>
            </div>
          </>
        )}
      </div>
      <Button variant="glass" onClick={() => setLoading((now) => !now)}>{loading ? "Finish loading" : "Load again"}</Button>
    </div>
  )
}
