"use client"

import {
  Progress as SdkProgress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/react/progress"
import { motion, useReducedMotion } from "motion/react"
import { useState, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const INSTANT = { duration: 0 }
// The bar closes first, then the tick draws where the number was.
const LEAVE = { duration: 0.2, delay: 0.25 }
const DRAW = { pathLength: { duration: 0.32, ease: EASE_OUT, delay: 0.35 }, opacity: { duration: 0, delay: 0.35 } }

function Reading({ text, done }: { text: string; done: boolean }) {
  const reduced = useReducedMotion()
  return (
    <>
      <motion.span initial={false} animate={{ opacity: done ? 0 : 1 }} transition={reduced || !done ? INSTANT : LEAVE}>
        {text}
      </motion.span>
      <svg viewBox="0 0 24 24" className="absolute inset-y-0 right-0 my-auto size-4.5 text-primary rtl:right-auto rtl:left-0" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
        {/* Hugeicons tick-02, a third bigger about its centre. */}
        <motion.path
          d="M2.667 14.667L7.333 19.333L21.333 4.667"
          initial={false}
          animate={{ pathLength: done ? 1 : 0, pathSpacing: 1, opacity: done ? 1 : 0 }}
          transition={reduced || !done ? INSTANT : DRAW}
        />
      </svg>
    </>
  )
}

export type ProgressProps = Omit<ComponentProps<typeof SdkProgress>, "className" | "children" | "render" | "style"> & {
  /** What's under way, like "Exporting video". Without one, pass aria-label. */
  label?: ReactNode
  /** It stopped: the bar turns red where it is, and this says why. */
  error?: ReactNode
  className?: string
}

/** How far a task has come. Without a value it's under way, but nobody knows how far. */
export function Progress({ label, error, value = null, className, ...props }: ProgressProps) {
  const failed = error != null && error !== false
  // The bar only eases forward. A step back, like a reset, jumps there, and so does the first value after an unknown one.
  const [last, setLast] = useState(value)
  const [jump, setJump] = useState(false)
  if (value !== last) {
    setLast(value)
    setJump(value === null || last === null || value < last)
  }
  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <SdkProgress {...props} value={value} className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-6">
          {label && <ProgressLabel className="min-w-0 text-base leading-normal text-foreground">{label}</ProgressLabel>}
          <ProgressValue className="relative ml-auto shrink-0 text-sm leading-normal text-muted-foreground tabular-nums rtl:mr-auto rtl:ml-0">
            {({ text, status }) => <Reading text={text} done={status === "complete" && !failed} />}
          </ProgressValue>
        </div>
        <ProgressTrack className="h-1.5 overflow-hidden rounded-full bg-(--slider-track) forced-colors:outline">
          <ProgressIndicator
            className={cn(
              // A full-width fill slides in from the start, rather than growing: a width would lay the page out again every frame.
              "h-full rounded-full not-data-indeterminate:w-full! translate-x-[calc(var(--progress-value)-100%)] rtl:translate-x-[calc(100%-var(--progress-value))]",
              "transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              jump && "transition-[background-color]",
              failed ? "bg-destructive" : "bg-primary",
              "forced-colors:bg-[Highlight]",
              // Nobody knows how far: a light crosses the track. Held still, it's a faint full bar, so it doesn't read as a number.
              failed
                ? "data-indeterminate:w-full"
                : "data-indeterminate:w-2/5 data-indeterminate:animate-[progress-sweep_1.6s_ease-in-out_infinite] motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:opacity-40",
            )}
          />
        </ProgressTrack>
      </SdkProgress>
      {/* Outside the bar: screen readers don't look inside a progressbar. */}
      <div aria-live="polite" className="text-xs leading-normal text-destructive empty:hidden">{failed && error}</div>
    </div>
  )
}
