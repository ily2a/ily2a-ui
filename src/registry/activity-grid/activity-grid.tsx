"use client"

import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ComponentProps, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from "react"
import { cn } from "@/lib/utils"

const DAY_MS = 86_400_000

// A square is 14px in an 18px cell: the clear border is the gap, so a finger or a pointer never lands between two.
const SQUARE = "block size-4.5 rounded-sm border-2 border-(--color-clear) bg-clip-padding forced-color-adjust-none"
// High Contrast has no shades of its own, so they're mixed from the system's two colours.
const LEVELS = [
  "bg-(--contribution-0) forced-colors:bg-[color-mix(in_srgb,CanvasText_20%,Canvas)]",
  "bg-(--contribution-1) forced-colors:bg-[color-mix(in_srgb,Highlight_40%,Canvas)]",
  "bg-(--contribution-2) forced-colors:bg-[color-mix(in_srgb,Highlight_60%,Canvas)]",
  "bg-(--contribution-3) forced-colors:bg-[color-mix(in_srgb,Highlight_80%,Canvas)]",
  "bg-(--contribution-4) forced-colors:bg-[Highlight]",
]

const never = () => () => {}

// The page's language, for its dates and the day its weeks start on. English until the page is interactive.
function usePageLocale() {
  return useSyncExternalStore(never, () => document.documentElement.lang || navigator.language, () => "en")
}

/** The first day of the week where it's read, 0 for Sunday. */
function firstWeekday(locale: string) {
  const place = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }
  return ((place.getWeekInfo?.() ?? place.weekInfo)?.firstDay ?? 7) % 7
}

export interface ActivityDay {
  /** The day, like "2026-12-25". */
  date: string
  count: number
}

interface Board {
  /** What was done on each day, counted from the first week's first one. */
  counts: number[]
  start: number
  /** The first day that's yours: the ones before it only fill the week. */
  first: number
  last: number
  weeks: number
  most: number
  total: number
}

// Days are counted from 1 January 1970, in no time zone, so a clock change never moves one.
function layOut(days: ActivityDay[], weekStartsOn: number): Board | null {
  const done = new Map<number, number>()
  for (const { date, count } of days) {
    const day = Date.parse(`${date.slice(0, 10)}T00:00:00Z`) / DAY_MS
    if (Number.isFinite(day)) done.set(day, (done.get(day) ?? 0) + count)
  }
  const dates = [...done.keys()].sort((a, b) => a - b)
  if (dates.length === 0) return null
  const from = dates[0]!
  // That 1 January was a Thursday.
  const start = from - ((((from + 4 - weekStartsOn) % 7) + 7) % 7)
  const last = dates.at(-1)! - start
  const counts = Array.from({ length: last + 1 }, (_, index) => done.get(start + index) ?? 0)
  return { counts, start, first: from - start, last, weeks: Math.floor(last / 7) + 1, most: Math.max(...counts), total: counts.reduce((sum, count) => sum + count, 0) }
}

const dateOf = (board: Board, index: number) => new Date((board.start + index) * DAY_MS)
const levelOf = (count: number, most: number) => (count > 0 ? Math.min(4, Math.ceil((count / most) * 4)) : 0)

/** Each month's name, over the week it starts in. */
function Months({ board, locale }: { board: Board; locale: string }) {
  const month = (week: number) => dateOf(board, week * 7).getUTCMonth()
  const starts = Array.from({ length: board.weeks }, (_, week) => week).filter((week) => week === 0 || month(week) !== month(week - 1))
  // The first leaves when the next would run into it, and the last when the edge would cut it.
  const shown = starts.filter((week, index) => (index > 0 || (starts[1] ?? 3) >= 3) && (board.weeks - week > 1 || board.weeks === 1))
  const name = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
  return shown.map((week) => (
    <span key={week} style={{ gridColumnStart: week + 1 }} className="row-start-1 w-0 whitespace-nowrap">{name.format(dateOf(board, week * 7))}</span>
  ))
}

// A year is 365 squares, so they aren't drawn again as the pointer moves over them.
const Squares = memo(function Squares({ board }: { board: Board }) {
  return board.counts.map((count, index) => {
    const day = board.start + index
    return <span key={day} className={cn(SQUARE, index < board.first ? "invisible" : LEVELS[levelOf(count, board.most)])} />
  })
})

function Ring({ index, ref }: { index: number; ref?: Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={ref}
      style={{ translate: `${Math.floor(index / 7) * 100}% ${(index % 7) * 100}%` }}
      className="pointer-events-none absolute top-0 left-0 size-4.5 scroll-mx-9 rounded-sm border-[1.5px] border-foreground forced-color-adjust-none forced-colors:border-[CanvasText]"
    />
  )
}

export interface ActivityGridProps extends Omit<ComponentProps<"div">, "children"> {
  /** Names it, over the grid. */
  label: string
  /** One for each day, in any order. A day you leave out counts as none. */
  days: ActivityDay[]
  /** Says a number in words: `(n) => (n === 1 ? "1 workout" : n + " workouts")`. */
  format?: (count: number) => string
  /** The line under the name, until a day is picked. Without it, the total: 214 workouts in 53 weeks. */
  summary?: string
  /** The first day of the week, 0 for Sunday. Without it, the one of the page's language. */
  weekStartsOn?: number
  lessLabel?: ReactNode
  moreLabel?: ReactNode
}

/** Days as squares, a column a week, brighter the more was done. Point at one, tap it, or use the arrow keys to read it. */
export function ActivityGrid({ label, days, format, summary, weekStartsOn, lessLabel = "Less", moreLabel = "More", className, ...props }: ActivityGridProps) {
  const locale = usePageLocale()
  const weekday = weekStartsOn ?? firstWeekday(locale)
  const board = useMemo(() => layOut(days, weekday), [days, weekday])
  const [picked, setPicked] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)
  const slider = useRef<HTMLInputElement>(null)
  const ring = useRef<HTMLSpanElement>(null)

  // A day picked with the keys may be out of sight. Only they focus the slider.
  useEffect(() => {
    if (slider.current === document.activeElement) ring.current?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [picked])

  const say = format ?? new Intl.NumberFormat(locale).format
  const read = (day: number | null) => {
    if (board && day !== null && day >= board.first && day <= board.last) {
      const date = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(dateOf(board, day))
      return `${date}: ${say(board.counts[day]!)}`
    }
    const weeks = new Intl.NumberFormat(locale, { style: "unit", unit: "week", unitDisplay: "long" }).format(board?.weeks ?? 0)
    return summary ?? (board ? `${say(board.total)} in ${weeks}` : say(0))
  }

  const dayAt = (event: MouseEvent<HTMLElement>) => {
    if (!board) return null
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const day = Math.floor(((event.clientX - left) / width) * board.weeks) * 7 + Math.min(6, Math.floor(((event.clientY - top) / height) * 7))
    return day >= board.first && day <= board.last ? day : null
  }

  const pick = (day: number) => {
    if (!board) return
    // One step past the latest day is all of them again.
    setPicked(day > board.last ? null : Math.max(board.first, day))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!board || event.ctrlKey || event.metaKey || event.altKey) return
    const { first, last } = board
    const from = picked ?? last + 1
    // The keys go the way the squares lie: down to the next day, right to the next week.
    const to = { ArrowUp: from - 1, ArrowDown: from + 1, ArrowLeft: picked === null ? last : from - 7, ArrowRight: picked === null ? from : Math.min(last, from + 7), Home: first, End: last }[event.key]
    if (to === undefined) return
    event.preventDefault()
    pick(event.key === "ArrowLeft" && to < first ? from : to)
  }

  return (
    <div {...props} className={cn("flex w-full min-w-0 flex-col gap-3 text-foreground", className)}>
      {/* The slider says both. */}
      <div aria-hidden="true" className="flex flex-col gap-0.5">
        <span className="text-base leading-normal font-medium">{label}</span>
        <span className="text-sm leading-normal text-muted-foreground tabular-nums">{read(over ?? picked)}</span>
      </div>
      {board && (
        <>
          <div className="relative rounded-md has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring">
            {/* Laid out from the right, so it opens on the latest week. The weeks themselves run from left to right in every language. */}
            <div className="-mx-0.5 overflow-x-auto [direction:rtl] [scrollbar-color:var(--scrollbar)_var(--color-clear)] [scrollbar-width:thin]">
              {/* One control for the keys and for screen readers, which would have to go through every square otherwise. */}
              <input
                ref={slider}
                type="range"
                aria-label={label}
                aria-valuetext={read(picked)}
                min={board.first}
                max={board.last + 1}
                // Without one, VoiceOver goes 5% at a time.
                step={1}
                value={picked ?? board.last + 1}
                onChange={(event) => pick(event.target.valueAsNumber)}
                onKeyDown={onKeyDown}
                className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
              />
              <div className="w-max min-w-full pb-1.5 [direction:ltr]">
                <div aria-hidden="true" style={{ gridTemplateColumns: `repeat(${board.weeks}, calc(var(--spacing) * 4.5))` }} className="mb-1.5 ml-0.5 grid h-4 text-xs leading-4 text-muted-foreground">
                  <Months board={board} locale={locale} />
                </div>
                <div
                  aria-hidden="true"
                  onPointerMove={(event) => event.pointerType !== "touch" && setOver(dayAt(event))}
                  onPointerLeave={() => setOver(null)}
                  onClick={(event) => {
                    const day = dayAt(event)
                    if (day !== null) setPicked(picked === day ? null : day)
                  }}
                  className="relative grid w-max auto-cols-max grid-flow-col grid-rows-7"
                >
                  <Squares board={board} />
                  {over !== null && over !== picked && <Ring index={over} />}
                  {picked !== null && <Ring ref={ring} index={picked} />}
                </div>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="flex items-center justify-end text-xs leading-4 text-muted-foreground">
            <span className="me-2">{lessLabel}</span>
            {LEVELS.map((level) => <span key={level} className={cn(SQUARE, level)} />)}
            <span className="ms-2">{moreLabel}</span>
          </div>
        </>
      )}
    </div>
  )
}
