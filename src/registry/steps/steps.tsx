import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

// The parts below are shared with the Stepper, in ./stepper, so both look the same.

/** The list: down the page, or across it. */
export const STEP_LIST = "group/steps flex [counter-reset:step] data-[orientation=vertical]:flex-col"

/** One step: the number beside its words, or above them when the steps run across. */
export const STEP_ITEM = cn(
  "group/step relative grid min-w-0 grid-cols-[2rem_minmax(0,1fr)] gap-x-4 pb-8 [counter-increment:step] last:pb-0",
  "group-data-[orientation=horizontal]/steps:flex-1 group-data-[orientation=horizontal]/steps:grid-cols-1 group-data-[orientation=horizontal]/steps:gap-y-3 group-data-[orientation=horizontal]/steps:pe-4 group-data-[orientation=horizontal]/steps:pb-0 group-data-[orientation=horizontal]/steps:last:pe-0",
)

/** The ring with the number, which fills and ticks itself once the step is done. */
export const STEP_MARK = cn(
  "relative grid size-8 place-items-center rounded-full border border-(--glass-border) bg-background text-sm leading-none font-medium text-foreground tabular-nums",
  `transition-[background-color,border-color,color] duration-300 ${EASE}`,
  "group-data-[current]/step:border-2 group-data-[current]/step:border-primary group-data-[current]/step:text-primary",
  "group-data-[upcoming]/step:text-muted-foreground",
  "group-data-[complete]/step:border-primary group-data-[complete]/step:bg-primary group-data-[complete]/step:text-primary-foreground",
  "forced-colors:group-data-[complete]/step:bg-[Highlight] forced-colors:group-data-[complete]/step:text-[HighlightText] forced-colors:group-data-[complete]/step:forced-color-adjust-none",
)

/** Where the title and the words under it go. */
export const STEP_BODY = "flex min-w-0 flex-col gap-2 pt-1 group-data-[orientation=horizontal]/steps:pt-0"

export const STEP_TITLE = "text-base leading-[1.5] font-bold text-foreground group-data-[upcoming]/step:text-muted-foreground"

/** The number, and the tick that takes its place. */
export function StepNumber() {
  return (
    <>
      <span className={cn("col-start-1 row-start-1 transition-opacity duration-150 before:content-[counter(step)] group-data-[complete]/step:opacity-0", EASE)} />
      {/* Hugeicons tick-02. It draws on when the step is done. */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="col-start-1 row-start-1 size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M5 14L8.5 17.5L19 6.5"
          pathLength={1}
          className={cn(
            "[stroke-dasharray:1] [stroke-dashoffset:1] opacity-0 transition-[stroke-dashoffset,opacity] duration-300 group-data-[complete]/step:[stroke-dashoffset:0] group-data-[complete]/step:opacity-100",
            "group-data-[complete]/step:delay-100",
            EASE,
          )}
        />
      </svg>
    </>
  )
}

/** The line to the next step. It fills once this one is done. */
export function StepLine() {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute overflow-hidden rounded-full bg-(--glass-border) group-last/step:hidden forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none",
        // Down, from under the number to the next one. Logical insets, so right to left needs nothing.
        "start-[calc(1rem-0.5px)] top-10 bottom-2 w-px",
        // Across, from beside the number to the next one.
        "group-data-[orientation=horizontal]/steps:start-10 group-data-[orientation=horizontal]/steps:end-2 group-data-[orientation=horizontal]/steps:top-[calc(1rem-0.5px)] group-data-[orientation=horizontal]/steps:bottom-auto group-data-[orientation=horizontal]/steps:h-px group-data-[orientation=horizontal]/steps:w-auto",
      )}
    >
      <span
        className={cn(
          "absolute inset-0 origin-top scale-y-0 bg-primary transition-transform duration-300 group-data-[complete]/step:scale-y-100 forced-colors:bg-[Highlight]",
          "group-data-[orientation=horizontal]/steps:scale-y-100 group-data-[orientation=horizontal]/steps:ltr:origin-left group-data-[orientation=horizontal]/steps:rtl:origin-right group-not-data-[complete]/step:group-data-[orientation=horizontal]/steps:scale-x-0",
          EASE,
        )}
      />
    </span>
  )
}

export type StepsProps = ComponentProps<"ol"> & {
  /** Down the page, or across it for three or four short titles. */
  orientation?: "vertical" | "horizontal"
}

/** Numbered steps, joined by a line. */
export function Steps({ orientation = "vertical", className, ...props }: StepsProps) {
  // role="list": Safari drops a list's role once its numbers are hidden.
  return <ol data-slot="steps" data-orientation={orientation} role="list" {...props} className={cn(STEP_LIST, className)} />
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
      // The Stepper's attributes, which the shared parts follow.
      data-complete={status === "complete" ? "" : undefined}
      data-current={status === "current" ? "" : undefined}
      data-upcoming={status === "upcoming" ? "" : undefined}
      aria-current={status === "current" ? "step" : undefined}
      {...props}
      className={cn(STEP_ITEM, className)}
    >
      <StepLine />
      <span aria-hidden="true" className={STEP_MARK}>
        <StepNumber />
      </span>
      <div className={STEP_BODY}>
        <Heading className={STEP_TITLE}>
          {status === "complete" && <span className="sr-only">{completeLabel}: </span>}
          {title}
        </Heading>
        {children && <div className="flex min-w-0 flex-col gap-3 text-sm leading-normal text-muted-foreground">{children}</div>}
      </div>
    </li>
  )
}
