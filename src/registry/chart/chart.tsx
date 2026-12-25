"use client"

import { motion, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react"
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
const TAU = Math.PI * 2
// A donut's hole, as a share of its radius.
const HOLE = 0.6

export type ChartType = "line" | "area" | "bar" | "pie" | "donut"

export interface ChartSeries {
  /** The key of its numbers in each row. */
  key: string
  /** Its name, in the legend, the tooltip, and beside its line. */
  label: string
  /** Any CSS colour. Without it, the app's --chart-1 to --chart-5, in order. */
  color?: string
}

export interface ChartProps {
  type?: ChartType
  /** One row per point along the bottom: the label under it, and a number for each series. In a pie or a donut, one row per slice. */
  data: Record<string, string | number>[]
  /** The key of the label under each point, like "month", or of each slice's name. */
  x: string
  /** Up to five. More than that reads better as several charts. A pie or a donut draws the first, and its slices take --chart-1 to --chart-5. */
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
type Size = { width: number; height: number }
type Slice = { from: number; to: number }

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

// Where each slice starts and ends, in radians clockwise from the top.
function turns(amounts: number[]) {
  const total = amounts.reduce((sum, each) => sum + each, 0)
  const slices: Slice[] = []
  for (const each of amounts) {
    const from = slices.at(-1)?.to ?? 0
    slices.push({ from, to: total ? from + (each / total) * TAU : from })
  }
  return slices
}

// A slice of a pie, or of a ring when inner is above 0. A whole circle can't be one arc, so it's two halves.
function wedge(cx: number, cy: number, outer: number, inner: number, { from, to }: Slice) {
  const at = (r: number, angle: number) => `${cx + r * Math.sin(angle)},${cy - r * Math.cos(angle)}`
  if (to - from >= TAU - 1e-6) {
    const circle = (r: number, sweep: 0 | 1) => `M${at(r, 0)}A${r},${r} 0 1 ${sweep} ${at(r, Math.PI)}A${r},${r} 0 1 ${sweep} ${at(r, 0)}Z`
    return inner > 0 ? circle(outer, 1) + circle(inner, 0) : circle(outer, 1)
  }
  const large = to - from > Math.PI ? 1 : 0
  if (inner <= 0) return `M${cx},${cy}L${at(outer, from)}A${outer},${outer} 0 ${large} 1 ${at(outer, to)}Z`
  return `M${at(outer, from)}A${outer},${outer} 0 ${large} 1 ${at(outer, to)}L${at(inner, to)}A${inner},${inner} 0 ${large} 0 ${at(inner, from)}Z`
}

// A circle drawn from the top, clockwise, for the sweep that brings a pie in.
function ring(cx: number, cy: number, r: number) {
  return `M${cx},${cy - r}A${r},${r} 0 1 1 ${cx},${cy + r}A${r},${r} 0 1 1 ${cx},${cy - r}`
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

// The panel with the numbers. Where it has room depends on its own size, so it's measured, then placed, before the browser paints.
function Tip({ at, glide, children }: { at: (size: Size) => Point; glide: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const place = at({ width: el.offsetWidth, height: el.offsetHeight })
    el.style.transform = `translate(${place.x}px, ${place.y}px)`
  })
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 flex min-w-32 flex-col gap-1.5 rounded-lg border border-(--glass-border) bg-popover px-3 py-2 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)]",
        glide && "transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
      )}
    >
      {children}
    </div>
  )
}

const noop = () => () => {}
// False on the server and while hydrating, so numbers are written in the visitor's locale only once it's known.
const useMounted = () => useSyncExternalStore(noop, () => true, () => false)

/** A line, area, bar, pie, or donut chart in your theme's chart colours, drawn in when you scroll to it. A table of the same numbers is there for screen readers. */
export function Chart({ type = "line", data, x, series, "aria-label": label, format, empty = "No data yet.", className }: ChartProps) {
  const reduced = useReducedMotion()
  const mounted = useMounted()
  const mask = `chart-${useId().replace(/[^\w-]/g, "")}`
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

  const round = type === "pie" || type === "donut"
  const linear = type === "line" || type === "area"
  const tint = (index: number) => `var(--chart-${Math.min(index, 4) + 1})`
  const color = (each: ChartSeries, index: number) => each.color ?? tint(index)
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
  const endsFit = linear && series.length > 1 && endYs.every((y, index) => endYs.every((other, j) => j === index || Math.abs(y - other) >= 14))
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

  // A pie or a donut: each row is a slice of the first series, clockwise from the top.
  const measure = series[0]
  const amounts = round && measure ? data.map((row) => Math.max(0, value(row, measure.key))) : []
  const total = amounts.reduce((sum, each) => sum + each, 0)
  const slices = turns(amounts)
  const cuts = slices.filter((each) => each.to > each.from)
  const cx = width / 2
  const cy = height / 2
  const outer = Math.max(0, Math.min(width, height) / 2 - 1)
  const hole = type === "donut" ? outer * HOLE : 0
  const percent = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 })
  const share = (index: number) => (total ? amounts[index]! / total : 0)
  // The total in a donut's hole, in full or else short, when it fits there: text-2xl is about 14px a character, text-sm about 7.7.
  const room = hole * 2 - 16
  const whole = write(total)
  const sum = format || whole.length * 14 <= room ? whole : new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(total)
  const middle = type === "donut" && hole >= 40 && sum.length * 14 <= room && (measure?.label.length ?? 0) * 7.7 <= room

  const nothing = data.length === 0 || (round && total === 0)
  // Where focus starts: the newest point, or a pie's first slice.
  const rest = round ? 0 : data.length - 1
  const show = (index: number | null) => setActive((last) => (last.index === index ? last : { index, glide: last.index !== null && index !== null }))
  const readOut = (index: number) =>
    round && measure
      ? `${labels[index]}: ${measure.label} ${write(value(data[index]!, measure.key))}, ${percent.format(share(index))} of the total`
      : `${labels[index]}: ${series.map((each) => `${each.label} ${write(value(data[index]!, each.key))}`).join(", ")}`

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    if (round) {
      const dx = event.clientX - bounds.left - cx
      const dy = event.clientY - bounds.top - cy
      const distance = Math.hypot(dx, dy)
      // A little past the edge still counts. The hole doesn't.
      if (distance > outer + 8 || distance < hole - 4) {
        show(null)
        return
      }
      const angle = (Math.atan2(dx, -dy) + TAU) % TAU
      const index = slices.findIndex((each) => angle >= each.from && angle < each.to)
      show(index === -1 ? null : index)
      return
    }
    if (!band) return
    const index = Math.floor((event.clientX - bounds.left - plot.left) / band)
    show(Math.min(data.length - 1, Math.max(0, index)))
  }

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = data.length - 1
    const from = active.index ?? rest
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
  const reading = current ?? rest
  const ready = mounted && width > 0 && height > 0 && !nothing

  // Beside the point, on the side with more room. Past a slice's outer edge, and always on the chart.
  const tipAt = (index: number, tip: Size): Point => {
    if (!round) {
      const point = xAt(index)
      return { x: point > (plot.left + plot.right) / 2 ? point - 12 - tip.width : point + 12, y: 0 }
    }
    const mid = (slices[index]!.from + slices[index]!.to) / 2
    const edgeX = cx + outer * Math.sin(mid)
    const edgeY = cy - outer * Math.cos(mid)
    const x = Math.max(0, Math.min(Math.sin(mid) >= 0 ? edgeX + 12 : edgeX - 12 - tip.width, width - tip.width))
    const kept = (y: number) => Math.max(0, Math.min(y, height - tip.height))
    const beside = kept(edgeY - tip.height / 2)
    // Where there's no room for that beside a donut's total, it goes over it or under it. The total is about 44px tall.
    const half = { width: Math.max(sum.length * 14, (measure?.label.length ?? 0) * 7.7) / 2, height: 22 }
    const covers = (y: number, gap: number) =>
      middle && Math.abs(x + tip.width / 2 - cx) < tip.width / 2 + half.width + gap && Math.abs(y + tip.height / 2 - cy) < tip.height / 2 + half.height + gap
    if (!covers(beside, 6)) return { x, y: beside }
    const over = kept(cy - half.height - 6 - tip.height)
    const under = kept(cy + half.height + 6)
    return { x, y: (edgeY < cy ? [over, under] : [under, over]).find((y) => !covers(y, 0)) ?? beside }
  }
  const tipRows = (index: number): { key: string; swatch?: string; value: string; label: string }[] =>
    round && measure
      ? [
          { key: "value", swatch: tint(index), value: write(value(data[index]!, measure.key)), label: measure.label },
          { key: "share", value: percent.format(share(index)), label: "of the total" },
        ]
      : series.map((each, s) => ({ key: each.key, swatch: color(each, s), value: write(value(data[index]!, each.key)), label: each.label }))

  const keys = round
    ? labels.map((each, index) => ({ key: `${each}-${index}`, label: each, swatch: tint(index) }))
    : series.map((each, index) => ({ key: each.key, label: each.label, swatch: color(each, index) }))
  const columns = round ? series.slice(0, 1) : series

  return (
    <figure aria-label={label} data-slot="chart" className={cn("flex h-72 w-full min-w-0 flex-col gap-3 [--chart-surface:var(--background)]", className)}>
      {keys.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-hidden="true">
          {keys.map((each) => (
            <li key={each.key} className="flex items-center gap-2 text-sm leading-normal text-muted-foreground">
              <span
                className={cn("shrink-0 forced-color-adjust-none", type === "line" ? "h-0.5 w-3 rounded-full" : "size-2.5 rounded-sm")}
                style={{ background: each.swatch }}
              />
              {each.label}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={plotRef}
        // The arrow keys move from point to point, or slice to slice, and screen readers hear each one.
        role="slider"
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={Math.max(1, data.length)}
        aria-valuenow={reading + 1}
        aria-valuetext={nothing ? undefined : readOut(reading)}
        tabIndex={nothing ? -1 : 0}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => show(null)}
        onFocus={() => show(active.index ?? rest)}
        onBlur={() => show(null)}
        onKeyDown={onKey}
        className="relative min-h-0 flex-1 touch-pan-y rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        {ready && !round && (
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

            {linear &&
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

            {current !== null && linear && (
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

        {ready && round && (
          <svg width={width} height={height} className="absolute inset-0 overflow-visible" aria-hidden="true">
            <defs>
              {/* It sweeps in like a clock hand: a stroke as wide as the radius, drawn round from the top. */}
              <mask id={mask}>
                <motion.path
                  fill="none"
                  stroke="white"
                  strokeWidth={outer + 2}
                  initial={{ pathLength: startEmpty ? 0 : 1, d: ring(cx, cy, (outer + 2) / 2) }}
                  animate={{ pathLength: hidden ? 0 : 1, pathSpacing: 1, d: ring(cx, cy, (outer + 2) / 2) }}
                  transition={{ pathLength: entering ? DRAW : INSTANT, pathSpacing: INSTANT, d: INSTANT }}
                />
              </mask>
            </defs>
            <g mask={`url(#${mask})`}>
              {slices.map((each, index) => (
                <path
                  key={`${labels[index]}-${index}`}
                  d={wedge(cx, cy, outer, hole, each)}
                  fill={tint(index)}
                  className={cn("transition-opacity duration-150 motion-reduce:transition-none", current !== null && current !== index && "opacity-45")}
                />
              ))}
              {/* 2px of the surface between slices, drawn over them so a slice that fades keeps a sharp edge. */}
              {cuts.length > 1 &&
                cuts.map((each) => (
                  <line
                    key={each.from}
                    x1={cx + hole * Math.sin(each.from)}
                    y1={cy - hole * Math.cos(each.from)}
                    x2={cx + (outer + 1) * Math.sin(each.from)}
                    y2={cy - (outer + 1) * Math.cos(each.from)}
                    strokeWidth={2}
                    className="stroke-(--chart-surface) forced-colors:stroke-[Canvas]"
                  />
                ))}
            </g>
            {middle && (
              <>
                <text x={cx} y={cy - 9} dy="0.32em" textAnchor="middle" className="fill-foreground text-2xl font-bold tracking-[-0.01em] tabular-nums forced-colors:fill-[CanvasText]">
                  {sum}
                </text>
                <text x={cx} y={cy + 14} dy="0.32em" textAnchor="middle" className="fill-muted-foreground text-sm forced-colors:fill-[CanvasText]">
                  {measure?.label}
                </text>
              </>
            )}
          </svg>
        )}

        {ready && current !== null && (
          <Tip at={(size) => tipAt(current, size)} glide={active.glide}>
            <span className="text-xs leading-normal text-muted-foreground">{labels[current]}</span>
            {tipRows(current).map((row) => (
              <span key={row.key} className="flex items-center gap-2 text-sm leading-normal whitespace-nowrap">
                <span className="h-0.5 w-3 shrink-0 rounded-full forced-color-adjust-none" style={{ background: row.swatch }} />
                <span className="font-medium text-foreground tabular-nums">{row.value}</span>
                <span className="text-muted-foreground">{row.label}</span>
              </span>
            ))}
          </Tip>
        )}
        {nothing && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">{empty}</p>}
      </div>
      {/* A table won't shrink to sr-only's 1px, so a div holds it there and clips it. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{x}</th>
              {columns.map((each) => (
                <th key={each.key} scope="col">{each.label}</th>
              ))}
              {round && <th scope="col">Share</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={`${labels[index]}-${index}`}>
                <th scope="row">{labels[index]}</th>
                {columns.map((each) => (
                  <td key={each.key}>{mounted ? write(value(row, each.key)) : String(row[each.key] ?? "")}</td>
                ))}
                {round && <td>{mounted ? percent.format(share(index)) : `${Math.round(share(index) * 100)}%`}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
