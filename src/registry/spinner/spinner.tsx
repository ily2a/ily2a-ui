"use client"

import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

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
        <circle cx={12} cy={12} r={9.5} stroke="var(--spinner-track)" />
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
          animate={{ pathLength: done || reduced ? 1 : 0, pathSpacing: 1, opacity: done ? 1 : 0 }}
          transition={reduced || !done ? INSTANT : DRAW}
        />
      </svg>
    </span>
  )
}
