"use client"

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const STROKE = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const
const TRIGGER =
  "group/trigger relative flex max-w-full cursor-pointer items-center gap-2 rounded-sm text-left outline-none after:absolute after:-inset-x-2 focus-visible:ring-2 focus-visible:ring-ring"
const PANEL = cn(
  "h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity]",
  "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
  EASE,
)
// The same light as the Message's.
const LIGHT = "size-2 rounded-full bg-primary shadow-[0_0_12px_2px_var(--brand-glow-strong)] animate-[chat-light_1.6s_ease-in-out_infinite] motion-reduce:animate-none"

// Hugeicons: tick-02 a third bigger about its centre, alert-02.
const GLYPHS = {
  done: ["M2.667 14.667L7.333 19.333L21.333 4.667"],
  error: [
    "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z",
    "M12 9V13",
    "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z",
  ],
}

function Chevron() {
  return (
    <svg
      {...STROKE}
      aria-hidden="true"
      strokeWidth={1.5}
      className={cn("size-4 shrink-0 text-muted-foreground transition-[rotate] group-data-[open]/trigger:rotate-180", EASE)}
    >
      <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
    </svg>
  )
}

export type TraceProps = Omit<ComponentProps<typeof Collapsible>, "className" | "title" | "children" | "render"> & {
  /** What it's doing, then what it did: "Looking it up…", "Looked in 3 places". */
  title: ReactNode
  /** Still at work. The steps are open meanwhile, and fold once it's false, unless somebody opened or closed them. */
  running?: boolean
  className?: string
  /** The steps. */
  children?: ReactNode
}

/** What an assistant did before it answered, step by step. */
export function Trace({ title, running = false, open, onOpenChange, defaultOpen, className, children, ...props }: TraceProps) {
  const [picked, setPicked] = useState(defaultOpen)
  return (
    <Collapsible
      {...props}
      // UI SDK keeps data-slot for itself. The Message around it looks for this, and puts its own light out.
      data-trace={running ? "running" : "idle"}
      open={open ?? picked ?? running}
      onOpenChange={(next, details) => {
        onOpenChange?.(next, details)
        if (!details.canceled) setPicked(next)
      }}
      className={cn("group/trace flex w-full flex-col items-start text-sm leading-normal", className)}
    >
      <CollapsibleTrigger
        className={cn(TRIGGER, "py-0.5 font-medium transition-colors after:-inset-y-2.5 hover:text-foreground", running ? "text-foreground" : "text-muted-foreground", EASE)}
      >
        <span className="min-w-0 truncate">{title}</span>
        {/* Once a step is running and in view, the light is beside it instead. */}
        {running && <span aria-hidden="true" className={cn(LIGHT, "mx-1 shrink-0 group-has-[[data-slot=trace-step][data-status=running]]/trace:hidden")} />}
        <Chevron />
      </CollapsibleTrigger>
      <CollapsiblePanel className={cn(PANEL, "w-full")}>
        <Steps>{children}</Steps>
      </CollapsiblePanel>
    </Collapsible>
  )
}

// One light for the whole list, which glides to the step that's running.
function Steps({ children }: { children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null)
  const light = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const steps = list.current
    const dot = light.current
    if (!steps || !dot) return
    const place = () => {
      const step = [...steps.querySelectorAll<HTMLElement>("[data-slot=trace-step][data-status=running]")].at(-1)
      if (step) dot.style.translate = `0 ${step.offsetTop}px`
      dot.style.opacity = step ? "1" : "0"
    }
    place()
    // A step opened above it moves it, and so does a step that starts or ends.
    const sizes = new ResizeObserver(place)
    sizes.observe(steps)
    const changes = new MutationObserver(place)
    changes.observe(steps, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-status"] })
    return () => {
      sizes.disconnect()
      changes.disconnect()
    }
  }, [])

  return (
    <div className="relative mt-3">
      <span ref={light} aria-hidden="true" className={cn("absolute top-0 left-0 grid size-5 place-items-center opacity-0 transition-[translate,opacity]", EASE)}>
        <span className={LIGHT} />
      </span>
      {/* Safari drops the list's role along with its bullets. */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ol ref={list} role="list" className="flex flex-col">
        {children}
      </ol>
    </div>
  )
}

export type TraceStatus = "pending" | "running" | "done" | "error"

export type TraceStepProps = Omit<ComponentProps<"li">, "title"> & {
  /** What this step does, in a few words. */
  title: ReactNode
  status?: TraceStatus
  /** What it found, or why it failed. */
  description?: ReactNode
  /** What screen readers hear after the title. */
  statusLabel?: string
  /** The rest, like a tool's input and output. It opens from the title. */
  children?: ReactNode
}

const STATUS_LABELS: Record<TraceStatus, string> = { pending: "not started", running: "running", done: "done", error: "failed" }

/** One step: a thought, a search, a tool. */
export function TraceStep({ title, status = "done", description, statusLabel = STATUS_LABELS[status], className, children, ...props }: TraceStepProps) {
  const glyph = status === "done" || status === "error" ? GLYPHS[status] : null
  const name = (
    <>
      {title}
      <span className="sr-only">, {statusLabel}</span>
    </>
  )
  const reason = description && <p className={status === "error" ? "text-destructive" : "text-muted-foreground"}>{description}</p>
  return (
    <li
      {...props}
      data-slot="trace-step"
      data-status={status}
      className={cn("group/step relative flex gap-3 pb-4 last:pb-1", className)}
    >
      <span aria-hidden="true" className="relative grid size-5 shrink-0 place-items-center">
        {status === "pending" && <span className="size-1.5 rounded-full bg-(--trace-line)" />}
        {glyph && (
          <svg key={status} {...STROKE} strokeWidth={1.8} className={cn("size-4", status === "error" ? "text-destructive" : "text-primary")}>
            {glyph.map((d) => (
              <path
                key={d}
                d={d}
                pathLength={1}
                className="transition-[stroke-dashoffset] duration-320 ease-[cubic-bezier(0.23,1,0.32,1)] [stroke-dasharray:1] [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
              />
            ))}
          </svg>
        )}
      </span>
      <span aria-hidden="true" className="absolute top-6 bottom-1 left-2.5 w-px -translate-x-1/2 bg-(--trace-line) group-last/step:hidden" />
      <div className="flex min-w-0 flex-1 flex-col items-start">
        {children ? (
          <Collapsible className="flex w-full flex-col items-start">
            <CollapsibleTrigger className={cn(TRIGGER, "after:-inset-y-2", status === "pending" ? "text-muted-foreground" : "text-foreground")}>
              <span className="min-w-0">{name}</span>
              <Chevron />
            </CollapsibleTrigger>
            {reason}
            <CollapsiblePanel className={cn(PANEL, "w-full text-muted-foreground")}>
              <div className="pt-2">{children}</div>
            </CollapsiblePanel>
          </Collapsible>
        ) : (
          <>
            <p className={status === "pending" ? "text-muted-foreground" : "text-foreground"}>{name}</p>
            {reason}
          </>
        )}
      </div>
    </li>
  )
}
