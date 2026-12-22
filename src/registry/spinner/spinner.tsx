"use client"

import { motion, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

// A spinner waits this long, so quick work shows none, and once it shows it stays at least HOLD_MS, so it never flashes.
const WAIT_MS = 300
const HOLD_MS = 500

/** Whether to show a spinner for work that's under way: once it has taken 300ms, and then for at least 500ms. */
export function useShowSpinner(busy: boolean) {
  const [shown, setShown] = useState(false)
  const since = useRef(0)
  useEffect(() => {
    if (busy === shown) return
    const wait = busy ? WAIT_MS : Math.max(0, since.current + HOLD_MS - performance.now())
    const timer = window.setTimeout(() => {
      if (busy) since.current = performance.now()
      setShown(busy)
    }, wait)
    return () => window.clearTimeout(timer)
  }, [busy, shown])
  return shown
}

/** For work you start yourself: settles as it does, but once a spinner has shown, not before it has stayed 500ms, so the result takes its place rather than flashing past it. */
export async function holdSpinner<T>(work: T | PromiseLike<T>): Promise<Awaited<T>> {
  const since = performance.now()
  try {
    return await work
  } finally {
    const elapsed = performance.now() - since
    const left = WAIT_MS + HOLD_MS - elapsed
    if (elapsed >= WAIT_MS && left > 0) await new Promise((resolve) => window.setTimeout(resolve, left))
  }
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const FILL = { duration: 0.3, ease: EASE_OUT }
// The ring closes, then the tick draws as it fades.
const LEAVE = { duration: 0.2, delay: 0.25 }
const DRAW = { pathLength: { duration: 0.32, ease: EASE_OUT, delay: 0.35 }, opacity: { duration: 0, delay: 0.35 } }
const INSTANT = { duration: 0 }

// How much of the ring the head covers when there's no progress to show.
const HEAD = 0.25

export interface SpinnerProps {
  /** How far along it is, from 0 to 1: the ring fills. Without it, the ring spins. */
  progress?: number
  /** Finished: the ring closes and turns into a tick. */
  done?: boolean
  /** What screen readers hear, like "Uploading". Leave it out when the text beside it already says so. */
  label?: string
  /** Its size and colours, like size-8. */
  className?: string
}

/** A ring that spins, fills with your progress, and ends as a tick. */
export function Spinner({ progress, done = false, label, className }: SpinnerProps) {
  const reduced = useReducedMotion()
  const spinning = progress === undefined && !done
  const length = done ? 1 : progress === undefined ? HEAD : Math.min(1, Math.max(0, progress))
  const role = label ? { role: done ? "img" : "progressbar", "aria-label": label } : { "aria-hidden": true }

  return (
    <span
      {...role}
      aria-valuenow={label && !done && progress !== undefined ? Math.round(length * 100) : undefined}
      className={cn("relative inline-flex size-5 shrink-0 text-primary", className)}
    >
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={cn("absolute inset-0 size-full -rotate-90", spinning && "animate-spin")}
        fill="none"
        strokeWidth={2.5}
        strokeLinecap="round"
        initial={false}
        animate={{ opacity: done ? 0 : 1 }}
        transition={reduced ? INSTANT : done ? LEAVE : { duration: 0.15 }}
      >
        <circle cx={12} cy={12} r={9.5} stroke="var(--spinner-track)" className="forced-colors:stroke-[GrayText]" />
        <motion.circle
          cx={12}
          cy={12}
          r={9.5}
          stroke="currentColor"
          initial={false}
          // A round cap draws a dot even at zero.
          animate={{ pathLength: length, pathSpacing: 1, opacity: length > 0 ? 1 : 0 }}
          transition={reduced ? INSTANT : { pathLength: FILL, opacity: INSTANT }}
        />
      </motion.svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="absolute inset-0 size-full"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Hugeicons tick-02, a third bigger about its centre. */}
        <motion.path
          d="M2.667 14.667L7.333 19.333L21.333 4.667"
          initial={false}
          animate={{ pathLength: done ? 1 : 0, pathSpacing: 1, opacity: done ? 1 : 0 }}
          transition={reduced || !done ? INSTANT : DRAW}
        />
      </svg>
    </span>
  )
}
