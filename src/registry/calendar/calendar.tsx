"use client"

import {
  Calendar as SdkCalendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from "@ui-sdk/react/calendar"
import { todayDate } from "@ui-sdk/react/date"
import { useLayoutEffect, useRef, useSyncExternalStore, type ComponentProps, type ReactNode } from "react"
import { SlidingThumb } from "@/components/ily2a/toggle"
import { cn } from "@/lib/utils"

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const
const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

const STEP = [
  "group/step inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none select-none focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
  "transition-colors [@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:hover:text-foreground",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  EASE,
].join(" ")
// The arrow leans the way it goes, like Pagination's.
const ARROW = cn("size-5 transition-[translate] rtl:-scale-x-100", EASE)

const DAY = [
  "relative h-10 cursor-pointer rounded-md p-0 text-center align-middle text-sm leading-none text-foreground tabular-nums select-none",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-outside:text-muted-foreground",
  // Today has a dot, so it isn't told by colour alone.
  "data-today:font-bold data-today:after:absolute data-today:after:inset-x-0 data-today:after:bottom-1.5 data-today:after:mx-auto data-today:after:size-1 data-today:after:rounded-full data-today:after:bg-current",
  // High Contrast paints over fills, so a picked day wears the system's own colours.
  "forced-colors:aria-selected:forced-color-adjust-none forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText] forced-colors:aria-selected:outline-[CanvasText] forced-colors:data-today:after:bg-[CanvasText] forced-colors:aria-selected:data-today:after:bg-[HighlightText]",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:not-aria-selected:not-data-preview:hover:bg-(--item-highlight)",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-unavailable:line-through",
].join(" ")

// The days between are a band, with the two ends solid on top of its edges.
const RANGE = [
  "data-range-middle:rounded-none data-range-middle:bg-(--calendar-range) data-range-middle:text-foreground",
  "data-range-middle:first:rounded-s-md data-range-middle:last:rounded-e-md",
  "data-range-start:rounded-e-none data-range-start:bg-primary data-range-start:font-medium data-range-start:text-primary-foreground",
  "data-range-end:rounded-s-none data-range-end:bg-primary data-range-end:font-medium data-range-end:text-primary-foreground",
  "data-range-start:data-range-end:rounded-md",
].join(" ")

// With one day to pick, the fill is the thumb's, and the number turns as it arrives. Hover stays instant.
const PICKED = {
  single: "aria-selected:font-medium aria-selected:text-primary-foreground aria-selected:transition-[color] aria-selected:duration-200 motion-reduce:transition-none",
  multiple: "aria-selected:bg-primary aria-selected:font-medium aria-selected:text-primary-foreground",
  range: RANGE,
}

const never = () => () => {}

/**
 * Today, or null in the server's HTML and the render that takes it over. A page built last month would
 * still say last month, and Next.js won't prerender a component that reads the time.
 */
export function useToday(timeZone?: string) {
  return useSyncExternalStore(never, () => todayDate(timeZone), () => null)
}

type Mode = NonNullable<ComponentProps<typeof SdkCalendar>["mode"]>

/** Holds a month's table, and slides it in from the side it was turned from. */
function Month({ month, mode, children }: { month: string; mode: Mode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef(month)

  useLayoutEffect(() => {
    const el = ref.current
    const before = last.current
    last.current = month
    if (!el?.animate || before === month) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const side = (month > before ? 1 : -1) * (getComputedStyle(el).direction === "rtl" ? -1 : 1)
    const turn = el.animate(
      [{ opacity: 0, translate: still ? "0" : `${side * 16}px` }, { opacity: 1, translate: "0" }],
      { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    )
    return () => turn.cancel()
  }, [month])

  return (
    <div
      ref={ref}
      className={cn(
        "relative isolate w-full max-w-74",
        // Until the thumb is measured, like in the server's HTML, the picked day wears its fill itself.
        mode === "single" && "[&:has([data-slot=toggle-thumb]:not([data-visible]))_[aria-selected=true]]:bg-primary",
      )}
    >
      {/* A new one for each month, so it slides between days and never across a turned page. */}
      {mode === "single" && <SlidingThumb key={month} on="aria-selected" className="bg-primary shadow-none" />}
      {children}
    </div>
  )
}

function Chevron() {
  return (
    <svg {...STROKE} className="pointer-events-none absolute inset-y-0 end-1.5 my-auto size-4 text-muted-foreground">
      <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
    </svg>
  )
}

const SELECT = "h-9 field-sizing-content cursor-pointer appearance-none rounded-md ps-2 pe-7 text-sm font-medium text-foreground outline-none focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-50 [&_option]:bg-popover [&_option]:text-popover-foreground"

export type CalendarMonthsProps = {
  mode?: Mode
  months?: number
  /** Month and year lists in place of the month's name. */
  selects?: boolean
  previousLabel?: string
  nextLabel?: string
}

/** The month's name, its arrows and its days. Calendar is built on it, and so is the Date picker. */
export function CalendarMonths({ mode = "single", months = 1, selects = false, previousLabel = "Previous month", nextLabel = "Next month" }: CalendarMonthsProps) {
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-1">
        <CalendarPrevious aria-label={previousLabel} className={STEP}>
          {/* Hugeicons arrow-left-01 and -right-01. */}
          <svg {...STROKE} className={cn(ARROW, "motion-safe:group-not-data-[disabled]/step:group-active/step:-translate-x-0.5 motion-safe:rtl:group-not-data-[disabled]/step:group-active/step:translate-x-0.5")}>
            <path d="M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18" />
          </svg>
        </CalendarPrevious>
        <CalendarHeading render={<div />} className={selects ? "sr-only" : "text-sm leading-[1.4] font-medium text-foreground"} />
        {selects && (
          <div className="flex items-center">
            <span className="relative"><CalendarMonthSelect className={SELECT} /><Chevron /></span>
            <span className="relative"><CalendarYearSelect className={SELECT} /><Chevron /></span>
          </div>
        )}
        <CalendarNext aria-label={nextLabel} className={STEP}>
          <svg {...STROKE} className={cn(ARROW, "motion-safe:group-not-data-[disabled]/step:group-active/step:translate-x-0.5 motion-safe:rtl:group-not-data-[disabled]/step:group-active/step:-translate-x-0.5")}>
            <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
          </svg>
        </CalendarNext>
      </div>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-4">
        {Array.from({ length: months }, (_, offset) => (
          <CalendarGrid
            key={offset}
            offset={offset}
            className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5"
            render={(table, grid) => <Month month={grid.month} mode={mode}><table {...table} /></Month>}
          >
            <CalendarWeekdays>
              {(index) => <CalendarWeekday index={index} className="h-8 p-0 text-center text-xs font-medium text-muted-foreground" />}
            </CalendarWeekdays>
            <CalendarWeeks>
              {(cell) => <CalendarDay value={cell.date} className={cn(DAY, PICKED[mode])} />}
            </CalendarWeeks>
          </CalendarGrid>
        ))}
      </div>
    </>
  )
}

export type CalendarProps = Omit<ComponentProps<typeof SdkCalendar>, "className" | "children" | "render" | "style"> &
  Omit<CalendarMonthsProps, "mode" | "months"> & { className?: string }

/** A month of days to pick from: one, several, or a range. Dates are strings like "2027-01-31". */
export function Calendar({ selects, previousLabel, nextLabel, fixedWeeks = true, className, ...props }: CalendarProps) {
  const today = useToday(props.timeZone)
  const { value, defaultValue, month, defaultMonth } = props
  const picked = value ?? defaultValue
  // With nothing to say which month to open on, it waits for the visitor's own, unseen but in its place.
  const waits = today === null && !props.today && !month && !defaultMonth && !picked?.length
  return (
    <SdkCalendar
      {...props}
      key={waits ? "waiting" : "ready"}
      today={props.today ?? (waits ? "2000-01-01" : undefined)}
      // Every month is six weeks tall, so the arrows never move under the pointer.
      fixedWeeks={fixedWeeks}
      className={cn("w-full max-w-80 rounded-xl border border-(--glass-border) bg-popover p-3 text-popover-foreground", (props.months ?? 1) > 1 && "max-w-fit", className, waits && "invisible")}
    >
      <CalendarMonths mode={props.mode} months={props.months} selects={selects} previousLabel={previousLabel} nextLabel={nextLabel} />
    </SdkCalendar>
  )
}
