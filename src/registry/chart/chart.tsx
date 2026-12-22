"use client"

import { motion, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const DRAW: Transition = { duration: 0.6, ease: EASE_OUT }
const GROW: Transition = { duration: 0.35, ease: EASE_OUT }
const INSTANT: Transition = { duration: 0 }

// A rough width for a label, so the axes leave room before the text is drawn: text-xs is 12px.
const CHAR = 6.6
const BAR_MAX = 24
const BAR_GAP = 2
const RADIUS = 4

export type ChartType = "line" | "area" | "bar"

export interface ChartSeries {
  /** The key of its numbers in each row. */
  key: string
  /** Its name, in the legend, the tooltip and beside its line. */
  label: string
  /** Any CSS colour. Without it, the app's --chart-1 to --chart-5, in order. */
  color?: string
}

export interface ChartProps {
  type?: ChartType
  /** One row per point along the bottom: the label under it, and a number for each series. */
  data: Record<string, string | number>[]
  /** The key of the label under each point, like "month". */
  x: string
  /** Up to five. More than that reads better as several charts. */
  series: ChartSeries[]
  /** Names the chart, like "Visits by month". */
  "aria-label": string
  /** Writes a number, on the axis and in the tooltip. */
  format?: (value: number) => string
  /** Shown when data is empty. */
  empty?: ReactNode
  /** Its height, legend and labels included, like h-72. */
  className?: string
}

type Point = { x: number; y: number }

function niceTicks(min: number, max: number, count: number) {
  const rough = (max - min) / Math.max(count, 1)
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 5, 10].find((each) => each * magnitude >= rough) ?? 10) * magnitude
  const ticks: number[] = []
  for (let value = Math.floor(min / step) * step; value <= Math.ceil(max / step) * step + step / 2; value += step) {
    ticks.push(Number(value.toPrecision(12)))
  }
  return ticks
}

// A curve through every point that never overshoots them (the monotone cubic of Fritsch and Carlson).
function curve(points: Point[]) {
  if (points.length === 0) return ""
  if (points.length === 1) return `M${points[0]!.x},${points[0]!.y}`
  const slopes = points.slice(1).map((point, index) => (point.y - points[index]!.y) / (point.x - points[index]!.x))
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0]!
    if (index === points.length - 1) return slopes[index - 1]!
    const before = slopes[index - 1]!
    const after = slopes[index]!
    if (before * after <= 0) return 0
    const dxBefore = points[index]!.x - points[index - 1]!.x
    const dxAfter = points[index + 1]!.x - points[index]!.x
    return (3 * (dxBefore + dxAfter)) / ((2 * dxAfter + dxBefore) / before + (dxAfter + 2 * dxBefore) / after)
  })
  let d = `M${points[0]!.x},${points[0]!.y}`
  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1]!
    const to = points[index]!
    const third = (to.x - from.x) / 3
    d += `C${from.x + third},${from.y + tangents[index - 1]! * third},${to.x - third},${to.y - tangents[index]! * third},${to.x},${to.y}`
  }
  return d
}

// Rounded at its value, square at the baseline. The same commands at any height, so it can grow.
function bar(x: number, width: number, base: number, top: number) {
  const up = top <= base
  const r = Math.min(RADIUS, width / 2, Math.abs(base - top))
  const edge = up ? top + r : top - r
  return `M${x},${base}V${edge}Q${x},${top},${x + r},${top}H${x + width - r}Q${x + width},${top},${x + width},${edge}V${base}Z`
}

function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}

// "now": on screen as it appears, so it's simply there. "away": out of sight, kept empty until "later", when you scroll to it and it draws in.
function useArrival(ref: RefObject<HTMLElement | null>) {
  const [arrival, setArrival] = useState<"waiting" | "now" | "away" | "later">("waiting")
  // Before the first paint, so a chart in view never shows empty first.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const box = el.getBoundingClientRect()
    if (box.width > 0 && box.bottom > 0 && box.top < window.innerHeight) {
      setArrival("now")
      return
    }
    setArrival("away")
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.intersectionRatio >= 0.4)) {
          setArrival("later")
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return arrival
}

const noop = () => () => {}
// False on the server and while hydrating, so numbers are written in the visitor's locale only once it's known.
const useMounted = () => useSyncExternalStore(noop, () => true, () => false)

/** A line, area or bar chart in your theme's chart colours, drawn in when you scroll to it. A table of the same numbers is there for screen readers. */
export function Chart({ type = "line", data, x, series, "aria-label": label, format, empty = "No data yet.", className }: ChartProps) {
  const reduced = useReducedMotion()
  const mounted = useMounted()
  const [plotRef, { width, height }] = useSize()
  const arrival = useArrival(plotRef)
  const hidden = arrival === "waiting" || arrival === "away"
  // It draws in once, when you scroll to it. Everything after that, new numbers, a new type or a new size, takes its place at once.
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    if (arrival !== "later") return
    const timer = setTimeout(() => setEntered(true), 900)
    return () => clearTimeout(timer)
  }, [arrival])
  const entering = arrival === "later" && !entered && !reduced
  // Where a mark starts when it appears: empty if it's about to draw in, else already in place.
  const startEmpty = hidden || entering
  const [active, setActive] = useState<{ index: number | null; glide: boolean }>({ index: null, glide: false })

  const color = (each: ChartSeries, index: number) => each.color ?? `var(--chart-${Math.min(index, 4) + 1})`
  const value = (row: Record<string, string | number>, key: string) => Number(row[key]) || 0
  const labels = data.map((row) => String(row[x] ?? ""))
  const values = data.flatMap((row) => series.map((each) => value(row, each.key)))
  const low = Math.min(0, ...values)
  const high = Math.max(0, ...values)

  const compact = new Intl.NumberFormat(undefined, { notation: high >= 10_000 ? "compact" : "standard", maximumFractionDigits: 1 })
  const full = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
  const tick = (n: number) => (format ? format(n) : compact.format(n))
  const write = (n: number) => (format ? format(n) : full.format(n))

  const ticks = niceTicks(low, high === low ? low + 1 : high, Math.max(2, Math.floor((height - 32) / 48)))
  const bottom = ticks[0]!
  const top = ticks[ticks.length - 1]!
  const plotTop = 8
  const plotBottom = height - 28
  const yAt = (n: number) => plotBottom - ((n - bottom) / (top - bottom || 1)) * (plotBottom - plotTop)
  // Names at the ends of the lines, unless two would touch: then the legend says it alone, and the room goes to the plot.
  const lastRow = data[data.length - 1]
  const endYs = lastRow ? series.map((each) => yAt(value(lastRow, each.key))) : []
  const endsFit =
    type !== "bar" && series.length > 1 && endYs.every((y, index) => endYs.every((other, j) => j === index || Math.abs(y - other) >= 14))
  const left = Math.max(...ticks.map((each) => tick(each).length)) * CHAR + 8
  const right = endsFit ? Math.max(...series.map((each) => each.label.length)) * CHAR + 14 : 8
  const plot = { left, right: width - right, top: plotTop, bottom: plotBottom }
  const band = data.length ? (plot.right - plot.left) / data.length : 0
  const xAt = (index: number) => plot.left + band * (index + 0.5)
  const zero = yAt(0)
  const every = Math.max(1, Math.ceil((Math.max(...labels.map((each) => each.length)) * CHAR + 12) / (band || 1)))

  const lines = series.map((each) => data.map((row, index) => ({ x: xAt(index), y: yAt(value(row, each.key)) })))

  const inner = band * 0.7
  const barWidth = Math.max(2, Math.min(BAR_MAX, (inner - BAR_GAP * (series.length - 1)) / Math.max(series.length, 1)))
  const groupWidth = barWidth * series.length + BAR_GAP * (series.length - 1)
  const stagger = Math.min(0.05, 0.3 / Math.max(data.length, 1))

  const show = (index: number | null) => setActive((last) => ({ index, glide: last.index !== null && index !== null }))
  const readOut = (index: number) => `${labels[index]}: ${series.map((each) => `${each.label} ${write(value(data[index]!, each.key))}`).join(", ")}`

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!band) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const index = Math.floor((event.clientX - bounds.left - plot.left) / band)
    show(Math.min(data.length - 1, Math.max(0, index)))
  }

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = data.length - 1
    const from = active.index ?? last
    const next = { ArrowLeft: from - 1, ArrowRight: from + 1, ArrowDown: from - 1, ArrowUp: from + 1, Home: 0, End: last }[event.key]
    if (event.key === "Escape") {
      show(null)
      return
    }
    if (next === undefined) return
    event.preventDefault()
    const index = Math.min(last, Math.max(0, next))
    show(index)
  }

  const current = active.index
  const reading = current ?? data.length - 1
  const tipSide = current !== null && xAt(current) > (plot.left + plot.right) / 2 ? "start" : "end"
  const ready = mounted && width > 0 && height > 0 && data.length > 0

  return (
    <figure aria-label={label} data-slot="chart" className={cn("flex h-72 w-full min-w-0 flex-col gap-3 [--chart-surface:var(--background)]", className)}>
      {series.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-hidden="true">
          {series.map((each, index) => (
            <li key={each.key} className="flex items-center gap-2 text-sm leading-normal text-muted-foreground">
              <span
                className={cn("shrink-0 forced-color-adjust-none", type === "line" ? "h-0.5 w-3 rounded-full" : "size-2.5 rounded-sm")}
                style={{ background: color(each, index) }}
              />
              {each.label}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={plotRef}
        // The arrow keys move from point to point, and screen readers hear each one.
        role="slider"
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={Math.max(1, data.length)}
        aria-valuenow={reading + 1}
        aria-valuetext={data.length ? readOut(reading) : undefined}
        tabIndex={data.length ? 0 : -1}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => show(null)}
        onFocus={() => show(active.index ?? data.length - 1)}
        onBlur={() => show(null)}
        onKeyDown={onKey}
        className="relative min-h-0 flex-1 touch-pan-y rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        {ready && (
          <svg width={width} height={height} className="absolute inset-0 overflow-visible" aria-hidden="true">
            {ticks.map((each) => (
              <g key={each}>
                <line x1={plot.left} x2={plot.right} y1={yAt(each)} y2={yAt(each)} className="stroke-(--glass-border) forced-colors:stroke-[GrayText]" />
                <text x={plot.left - 8} y={yAt(each)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-xs tabular-nums forced-colors:fill-[CanvasText]">
                  {tick(each)}
                </text>
              </g>
            ))}
            {labels.map((each, index) =>
              index % every === 0 ? (
                <text key={`${each}-${index}`} x={xAt(index)} y={plot.bottom + 18} textAnchor="middle" className="fill-muted-foreground text-xs forced-colors:fill-[CanvasText]">
                  {each}
                </text>
              ) : null,
            )}

            {type === "bar" &&
              data.map((row, index) => (
                <g
                  key={`${labels[index]}-${index}`}
                  className={cn("transition-opacity duration-150 motion-reduce:transition-none", current !== null && current !== index && "opacity-45")}
                >
                  {series.map((each, s) => {
                    const left = xAt(index) - groupWidth / 2 + s * (barWidth + BAR_GAP)
                    const full = bar(left, barWidth, zero, yAt(value(row, each.key)))
                    return (
                      <motion.path
                        key={each.key}
                        fill={color(each, s)}
                        initial={{ d: startEmpty ? bar(left, barWidth, zero, zero) : full }}
                        animate={{ d: hidden ? bar(left, barWidth, zero, zero) : full }}
                        transition={entering ? { ...GROW, delay: index * stagger } : INSTANT}
                      />
                    )
                  })}
                </g>
              ))}

            {type !== "bar" &&
              series.map((each, s) => {
                const d = curve(lines[s]!)
                const last = lines[s]![lines[s]!.length - 1]!
                return (
                  <g key={each.key}>
                    {type === "area" && (
                      <motion.path
                        fill={color(each, s)}
                        initial={{ opacity: startEmpty ? 0 : 0.1, d: `${d}L${last.x},${zero}L${lines[s]![0]!.x},${zero}Z` }}
                        animate={{ opacity: hidden ? 0 : 0.1, d: `${d}L${last.x},${zero}L${lines[s]![0]!.x},${zero}Z` }}
                        transition={{ opacity: entering ? { ...DRAW, delay: 0.2 } : INSTANT, d: INSTANT }}
                      />
                    )}
                    <motion.path
                      fill="none"
                      stroke={color(each, s)}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: startEmpty ? 0 : 1, d }}
                      animate={{ pathLength: hidden ? 0 : 1, pathSpacing: 1, d }}
                      transition={{ pathLength: entering ? DRAW : INSTANT, pathSpacing: INSTANT, d: INSTANT }}
                    />
                    {endsFit && (
                      <text x={last.x + 8} y={last.y} dy="0.32em" className="fill-foreground text-xs forced-colors:fill-[CanvasText]">
                        {each.label}
                      </text>
                    )}
                  </g>
                )
              })}

            {current !== null && type !== "bar" && (
              <g
                style={{ transform: `translateX(${xAt(current)}px)` }}
                className={cn(active.glide && "transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none")}
              >
                <line y1={plot.top} y2={plot.bottom} className="stroke-muted-foreground forced-colors:stroke-[CanvasText]" />
                {series.map((each, s) => (
                  <circle
                    key={each.key}
                    r={4}
                    cy={lines[s]![current]!.y}
                    fill={color(each, s)}
                    strokeWidth={2}
                    className="stroke-(--chart-surface) transition-[cy] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                  />
                ))}
              </g>
            )}
          </svg>
        )}

        {ready && current !== null && (
          <div
            aria-hidden="true"
            style={{
              transform: `translateX(${xAt(current)}px) translateX(${tipSide === "start" ? "calc(-100% - 12px)" : "12px"})`,
            }}
            className={cn(
              "pointer-events-none absolute top-0 left-0 z-10 flex min-w-32 flex-col gap-1.5 rounded-lg border border-(--glass-border) bg-popover px-3 py-2 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)]",
              active.glide && "transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            )}
          >
            <span className="text-xs leading-normal text-muted-foreground">{labels[current]}</span>
            {series.map((each, s) => (
              <span key={each.key} className="flex items-center gap-2 text-sm leading-normal whitespace-nowrap">
                <span className="h-0.5 w-3 shrink-0 rounded-full forced-color-adjust-none" style={{ background: color(each, s) }} />
                <span className="font-medium text-foreground tabular-nums">{write(value(data[current]!, each.key))}</span>
                <span className="text-muted-foreground">{each.label}</span>
              </span>
            ))}
          </div>
        )}
        {data.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">{empty}</p>}
      </div>
      {/* A table won't shrink to sr-only's 1px, so a div holds it there and clips it. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{x}</th>
              {series.map((each) => (
                <th key={each.key} scope="col">{each.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={`${labels[index]}-${index}`}>
                <th scope="row">{labels[index]}</th>
                {series.map((each) => (
                  <td key={each.key}>{mounted ? write(value(row, each.key)) : String(row[each.key] ?? "")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
