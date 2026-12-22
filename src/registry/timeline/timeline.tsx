"use client"

import {
  Timeline as SdkTimeline,
  TimelineConnector as SdkTimelineConnector,
  TimelineDescription as SdkTimelineDescription,
  TimelineItem as SdkTimelineItem,
  TimelineMarker as SdkTimelineMarker,
  TimelineTime as SdkTimelineTime,
  TimelineTitle as SdkTimelineTitle,
} from "@ui-sdk/react/timeline"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

export type TimelineProps = Styled<ComponentProps<typeof SdkTimeline>> & {
  /** Names the list, like "Activity" or "Launch". */
  "aria-label": string
}

/** Events in order, on a line: a changelog, a CV, a project's milestones. The arrow keys move between them. */
export function Timeline({ className, ...props }: TimelineProps) {
  return (
    <SdkTimeline
      {...props}
      className={cn(
        "flex flex-col",
        "data-[orientation=horizontal]:grid data-[orientation=horizontal]:auto-cols-fr data-[orientation=horizontal]:grid-flow-col data-[orientation=horizontal]:gap-4",
        className,
      )}
    />
  )
}

/** One event. Give it a status when some are still to come, like a project's milestones. */
export function TimelineItem({ className, ...props }: Styled<ComponentProps<typeof SdkTimelineItem>>) {
  return (
    <SdkTimelineItem
      {...props}
      className={cn(
        "group/event relative grid grid-cols-[1.75rem_minmax(0,1fr)] content-start gap-x-3 gap-y-1 rounded-lg pb-6 last:pb-0 data-[last]:pb-0",
        "data-[orientation=horizontal]:grid-cols-1 data-[orientation=horizontal]:gap-y-2 data-[orientation=horizontal]:pb-0",
        "outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      )}
    />
  )
}

/** The dot on the line. Put an icon in it for a bigger mark. */
export function TimelineMarker({ className, ...props }: Styled<ComponentProps<typeof SdkTimelineMarker>>) {
  return (
    <SdkTimelineMarker
      {...props}
      className={cn(
        "relative col-start-1 row-start-1 grid size-7 place-items-center rounded-full text-muted-foreground",
        // In a row, a dot lines up with the text under it.
        "data-[orientation=horizontal]:empty:justify-items-start",
        `transition-[background-color,border-color,color,box-shadow] ${EASE}`,
        // A dot, without an icon.
        "empty:before:size-2.5 empty:before:rounded-full empty:before:bg-muted-foreground empty:before:transition-[background-color,box-shadow] empty:before:duration-300",
        "data-[complete]:empty:before:bg-primary data-[current]:empty:before:bg-primary data-[current]:empty:before:shadow-[0_0_0_4px_var(--brand-glow)]",
        "data-[upcoming]:empty:before:border data-[upcoming]:empty:before:border-muted-foreground data-[upcoming]:empty:before:bg-background",
        // A tile, round an icon.
        "not-empty:border not-empty:border-(--glass-border) not-empty:bg-card [&_svg]:size-4",
        "data-[complete]:not-empty:border-primary data-[complete]:not-empty:text-primary data-[current]:not-empty:border-primary data-[current]:not-empty:text-primary data-[current]:not-empty:shadow-[0_0_0_4px_var(--brand-glow)]",
        // High Contrast drops backgrounds and shadows: the dots take the system's colours.
        "forced-colors:empty:before:bg-[CanvasText] forced-colors:empty:before:forced-color-adjust-none",
        "forced-colors:data-[complete]:empty:before:bg-[Highlight] forced-colors:data-[current]:empty:before:bg-[Highlight] forced-colors:data-[upcoming]:empty:before:bg-[Canvas]",
        className,
      )}
    />
  )
}

/** The line to the next event. It fills behind a complete one. */
export function TimelineConnector({ className, ...props }: Styled<ComponentProps<typeof SdkTimelineConnector>>) {
  return (
    <SdkTimelineConnector
      {...props}
      className={cn(
        "pointer-events-none absolute overflow-hidden rounded-full bg-(--glass-border) group-last/event:hidden group-data-[last]/event:hidden",
        // From just past its mark to just short of the next one: a tile, or a smaller dot.
        "data-[orientation=vertical]:start-3.5 data-[orientation=vertical]:top-8.5 data-[orientation=vertical]:bottom-1.5 data-[orientation=vertical]:w-px data-[orientation=vertical]:-translate-x-1/2 rtl:data-[orientation=vertical]:translate-x-1/2",
        "group-has-[[data-slot=timeline-marker]:empty]/event:data-[orientation=vertical]:top-6 group-has-[[data-slot=timeline-marker]:empty]/event:data-[orientation=vertical]:-bottom-1",
        "data-[orientation=horizontal]:start-8.5 data-[orientation=horizontal]:-end-2.5 data-[orientation=horizontal]:top-3.5 data-[orientation=horizontal]:h-px",
        "group-has-[[data-slot=timeline-marker]:empty]/event:data-[orientation=horizontal]:start-4.5 group-has-[[data-slot=timeline-marker]:empty]/event:data-[orientation=horizontal]:-end-3",
        `before:absolute before:inset-0 before:bg-primary before:transition-transform ${EASE} before:duration-300`,
        "data-[orientation=vertical]:before:origin-top data-[orientation=vertical]:before:scale-y-0 data-[orientation=vertical]:data-[complete]:before:scale-y-100",
        "data-[orientation=horizontal]:before:origin-left rtl:data-[orientation=horizontal]:before:origin-right data-[orientation=horizontal]:before:scale-x-0 data-[orientation=horizontal]:data-[complete]:before:scale-x-100",
        "forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none forced-colors:before:bg-[Highlight]",
        className,
      )}
    />
  )
}

export function TimelineTitle({ className, ...props }: Styled<ComponentProps<typeof SdkTimelineTitle>>) {
  return (
    <SdkTimelineTitle
      {...props}
      className={cn(
        "col-start-2 flex min-h-7 items-center text-sm leading-[1.4] font-medium text-foreground data-[upcoming]:text-muted-foreground data-[orientation=horizontal]:col-start-1 data-[orientation=horizontal]:min-h-0",
        className,
      )}
    />
  )
}

/** When it happened. Give it a dateTime, so machines can read the date while people read your words. */
export function TimelineTime({ className, ...props }: Styled<ComponentProps<typeof SdkTimelineTime>>) {
  return (
    <SdkTimelineTime
      {...props}
      className={cn("col-start-2 text-xs leading-normal text-muted-foreground tabular-nums data-[orientation=horizontal]:col-start-1", className)}
    />
  )
}

export function TimelineDescription({ className, ...props }: Styled<ComponentProps<typeof SdkTimelineDescription>>) {
  return (
    <SdkTimelineDescription
      {...props}
      className={cn("col-start-2 text-sm leading-normal text-pretty text-muted-foreground data-[orientation=horizontal]:col-start-1", className)}
    />
  )
}
