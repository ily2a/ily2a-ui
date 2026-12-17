"use client"

import { useEffect, useState } from "react"
import { Button } from "@/registry/button/button"
import { Progress } from "@/registry/progress/progress"

/** Runs to the end, or stops at `failsAt` the first time. */
function useRun(failsAt?: number) {
  const [value, setValue] = useState(0)
  const [state, setState] = useState<"idle" | "running" | "failed">("idle")
  const [tries, setTries] = useState(0)
  const running = state === "running" && value < 100

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      if (failsAt !== undefined && tries === 1 && value >= failsAt) setState("failed")
      else setValue((now) => Math.min(100, now + 13))
    }, 260)
    return () => clearTimeout(timer)
  }, [running, value, failsAt, tries])

  const start = () => {
    setValue(0)
    setTries((now) => now + 1)
    setState("running")
  }
  return { value, running, failed: state === "failed", start }
}

export function ProgressBarDemo() {
  const { value, running, start } = useRun()
  return (
    <div className="flex w-full max-w-80 flex-col items-start gap-5">
      <Progress label="Exporting video" value={value} />
      <Button variant="glass" size="sm" disabled={running} focusableWhenDisabled onClick={start}>{value === 100 ? "Again" : "Export"}</Button>
    </div>
  )
}

export function FailingProgressDemo() {
  const { value, running, failed, start } = useRun(50)
  return (
    <div className="flex w-full max-w-80 flex-col items-start gap-5">
      <Progress label="Backing up" value={value} error={failed && "The connection dropped. Nothing is lost."} />
      <Button variant="glass" size="sm" disabled={running} focusableWhenDisabled onClick={start}>{failed ? "Try again" : value === 100 ? "Again" : "Back up"}</Button>
    </div>
  )
}

/** Its format is a function, which a server page can't pass. */
export function SetupProgress() {
  return <Progress label="Account setup" value={3} max={5} format={(step) => `Step ${step} of 5`} className="max-w-80" />
}
