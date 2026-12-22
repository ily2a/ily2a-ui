"use client"

import { Meter as SdkMeter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@ui-sdk/react/meter"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

export type MeterProps = Omit<ComponentProps<typeof SdkMeter>, "className" | "children" | "render" | "style"> & {
  /** What it measures, like "Storage". Without one, pass aria-label. */
  label?: ReactNode
  /** From this value up, the fill turns your destructive colour, like storage that's nearly full. */
  high?: number
  className?: string
}

/** A reading within a known range, like storage used or a quota. */
export function Meter({ label, high, value, max = 100, className, ...props }: MeterProps) {
  const over = high !== undefined && value >= high
  return (
    <SdkMeter {...props} value={value} max={max} data-high={over ? "" : undefined} className={cn("flex w-full flex-col gap-2.5", className)}>
      <div className="flex items-baseline justify-between gap-6">
        {label && <MeterLabel className="min-w-0 text-base leading-normal text-foreground">{label}</MeterLabel>}
        <MeterValue className="ms-auto shrink-0 text-sm leading-normal text-muted-foreground tabular-nums" />
      </div>
      <MeterTrack className="h-1.5 overflow-hidden rounded-full bg-(--slider-track) forced-colors:outline">
        <MeterIndicator
          className={cn(
            // A full-width fill slides in from the start, rather than growing: a width would lay the page out again every frame.
            "h-full w-full! rounded-full translate-x-[calc(var(--meter-value)-100%)] rtl:translate-x-[calc(100%-var(--meter-value))]",
            // A reading goes up and down, so it eases both ways.
            "transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            over ? "bg-destructive" : "bg-primary",
            "forced-colors:bg-[Highlight]",
          )}
        />
      </MeterTrack>
    </SdkMeter>
  )
}
