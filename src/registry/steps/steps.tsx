import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

/** Numbered steps, joined by a line. */
export function Steps({ className, ...props }: ComponentProps<"ol">) {
  // role="list": Safari drops a list's role once its numbers are hidden.
  return <ol data-slot="steps" role="list" {...props} className={cn("flex flex-col [counter-reset:step]", className)} />
}

export type StepStatus = "complete" | "current" | "upcoming"

export type StepProps = Omit<ComponentProps<"li">, "title"> & {
  title: ReactNode
  /** For a flow you go through, like onboarding. Leave it out for a guide. */
  status?: StepStatus
  /** The title's heading level. */
  level?: 2 | 3 | 4 | 5 | 6
  /** What screen readers hear before a complete step's title. */
  completeLabel?: string
}

/** One step: a number, a title, and what to do under it. */
export function Step({ title, status, level = 3, completeLabel = "Done", className, children, ...props }: StepProps) {
  const Heading = `h${level}` as const
  return (
    <li
      data-slot="step"
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
      {...props}
      className={cn("group/step relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 pb-8 [counter-increment:step] last:pb-0", className)}
    >
      {/* The line down to the next step. It fills once this one is done. */}
      <span aria-hidden="true" className="absolute start-4 top-10 bottom-2 w-px -translate-x-1/2 overflow-hidden rounded-full bg-(--glass-border) group-last/step:hidden rtl:translate-x-1/2 forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none">
        <span className={cn("absolute inset-0 origin-top scale-y-0 bg-primary transition-transform duration-300 group-data-[status=complete]/step:scale-y-100 forced-colors:bg-[Highlight]", EASE)} />
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative grid size-8 place-items-center rounded-full border border-(--glass-border) bg-background text-sm leading-none font-medium text-foreground tabular-nums",
          `transition-[background-color,border-color,color] duration-300 ${EASE}`,
          "group-data-[status=current]/step:border-2 group-data-[status=current]/step:border-primary group-data-[status=current]/step:text-primary",
          "group-data-[status=upcoming]/step:text-muted-foreground",
          "group-data-[status=complete]/step:border-primary group-data-[status=complete]/step:bg-primary group-data-[status=complete]/step:text-primary-foreground",
          "forced-colors:group-data-[status=complete]/step:bg-[Highlight] forced-colors:group-data-[status=complete]/step:text-[HighlightText] forced-colors:group-data-[status=complete]/step:forced-color-adjust-none",
        )}
      >
        <span className={cn("col-start-1 row-start-1 transition-opacity duration-150 before:content-[counter(step)] group-data-[status=complete]/step:opacity-0", EASE)} />
        {/* Hugeicons tick-02. It draws on when the step is done. */}
        <svg viewBox="0 0 24 24" className="col-start-1 row-start-1 size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M5 14L8.5 17.5L19 6.5"
            pathLength={1}
            className={cn(
              "[stroke-dasharray:1] [stroke-dashoffset:1] opacity-0 transition-[stroke-dashoffset,opacity] duration-300 group-data-[status=complete]/step:[stroke-dashoffset:0] group-data-[status=complete]/step:opacity-100",
              "group-data-[status=complete]/step:delay-100",
              EASE,
            )}
          />
        </svg>
      </span>
      <div className="flex min-w-0 flex-col gap-2 pt-1">
        <Heading className="text-base leading-[1.5] font-bold text-foreground group-data-[status=upcoming]/step:text-muted-foreground">
          {status === "complete" && <span className="sr-only">{completeLabel}: </span>}
          {title}
        </Heading>
        {children && <div className="flex min-w-0 flex-col gap-3 text-sm leading-normal text-muted-foreground">{children}</div>}
      </div>
    </li>
  )
}
