"use client"

import {
  Waterfall as SdkWaterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallRow,
  WaterfallRowHeader,
  WaterfallTick,
  type WaterfallData,
  type WaterfallDataItem,
} from "@ui-sdk/react/waterfall"
import { useSyncExternalStore, type ComponentProps } from "react"
import { cn } from "@/lib/utils"

export type { WaterfallData, WaterfallDataItem }

type SdkProps = ComponentProps<typeof SdkWaterfall>

// The same time both ways, like the File tree's folders.
const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const FOCUS = "outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:forced-colors:-outline-offset-2"

const ROW = [
  "group/row col-span-full grid h-8 grid-cols-subgrid items-center rounded-md text-muted-foreground",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-(--item-highlight) [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
  "data-[selected]:bg-(--switch-thumb) data-[selected]:text-foreground",
  "forced-colors:data-[selected]:forced-color-adjust-none forced-colors:data-[selected]:bg-[Highlight] forced-colors:data-[selected]:text-[HighlightText]",
  FOCUS,
].join(" ")

// Each level steps in by a chevron and a gap, as in the File tree.
const NAME = cn("flex h-full min-w-0 items-center gap-1.5 rounded-md ps-[calc(0.375rem_+_(var(--waterfall-level)_-_1)_*_1.25rem)] pe-3", FOCUS)

const CHEVRON = cn(
  "grid size-4 shrink-0 cursor-pointer place-items-center transition-[rotate]",
  EASE,
  "data-[expanded]:rotate-90 rtl:data-[expanded]:-rotate-90 [&_svg]:size-4 rtl:[&_svg]:-scale-x-100",
)

// The bar sits where its span starts, as long as it lasts. High Contrast drops fills, so it paints its own there.
const BAR = cn("relative h-full rounded-md", FOCUS)
const FILL = cn(
  "absolute inset-y-2.5 start-(--waterfall-start) w-(--waterfall-size) min-w-0.5 rounded-full bg-primary",
  "forced-colors:forced-color-adjust-none forced-colors:bg-[CanvasText] forced-colors:group-data-[selected]/row:bg-[HighlightText]",
)

// A faint line runs down from each tick, under the bars.
const TICK = [
  "absolute start-(--waterfall-tick) top-0 flex h-full items-center ps-1.5 whitespace-nowrap",
  "after:pointer-events-none after:absolute after:start-0 after:top-0 after:h-[100rem] after:w-px after:bg-(--glass-border)",
].join(" ")

const STROKE = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

// Hugeicons arrow-right-01.
function Chevron() {
  return (
    <svg {...STROKE}>
      <path d="M9.00005 6L15 12L9 18" />
    </svg>
  )
}

// UI SDK writes times in English until the page is interactive, so the server and the first render agree. The
// duration column does the same.
const noChange = () => () => {}
function usePageLocale(locale: string | undefined) {
  const page = useSyncExternalStore(
    noChange,
    () => document.documentElement.lang || navigator.language,
    () => "en",
  )
  return locale ?? page
}

function formatTime(ms: number, locale: string, format: SdkProps["format"]) {
  if (typeof format === "function") return format(ms)
  if (format) return new Intl.NumberFormat(locale, format).format(ms)
  const seconds = ms >= 1000
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: seconds ? "second" : "millisecond",
    unitDisplay: "short",
    maximumFractionDigits: seconds ? 1 : 0,
  }).format(seconds ? ms / 1000 : ms)
}

function flatten(items: WaterfallData): WaterfallDataItem[] {
  return items.flatMap((item) => [item, ...flatten(item.children ?? [])])
}

export type WaterfallProps = Omit<SdkProps, "children" | "className" | "aria-label"> & {
  /** Names the chart, like "Checkout trace". */
  "aria-label": string
  /** The first column's heading. */
  nameLabel?: string
  /** Names the time axis for screen readers. */
  timelineLabel?: string
  /** The last column's heading. */
  durationLabel?: string
  /** Round times on the axis, at most this many. */
  maxTicks?: number
  className?: string
}

/** Steps as bars on one time axis: when each started, how long it took, and what it started. */
export function Waterfall({
  items,
  nameLabel = "Step",
  timelineLabel = "Timeline",
  durationLabel = "Duration",
  maxTicks = 5,
  format,
  locale,
  className,
  ...props
}: WaterfallProps) {
  const lang = usePageLocale(locale)
  return (
    <SdkWaterfall
      {...props}
      items={items}
      format={format}
      locale={locale}
      className={cn(
        "relative grid w-full grid-cols-[minmax(7rem,1fr)_minmax(0,2fr)_auto] overflow-hidden text-sm leading-normal",
        className,
      )}
    >
      <WaterfallHeaderRow className="col-span-full grid h-8 grid-cols-subgrid items-center border-b border-(--glass-border) text-xs text-muted-foreground">
        <WaterfallColumnHeader className="ps-1.5 pe-3 font-medium">{nameLabel}</WaterfallColumnHeader>
        <WaterfallColumnHeader aria-label={timelineLabel} className="relative h-full">
          <WaterfallAxis maxTicks={maxTicks} className="relative h-full tabular-nums">
            {(state) => state.ticks.map((tick) => <WaterfallTick key={tick.time} time={tick.time} className={TICK} />)}
          </WaterfallAxis>
        </WaterfallColumnHeader>
        <WaterfallColumnHeader className="ps-3 pe-1.5 text-end font-medium">{durationLabel}</WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {flatten(items).map((item) => (
        <WaterfallRow key={item.value} value={item.value} className={ROW}>
          <WaterfallRowHeader className={NAME}>
            {item.children?.length ? (
              <WaterfallIndicator className={CHEVRON}>
                <Chevron />
              </WaterfallIndicator>
            ) : (
              <span aria-hidden="true" className="size-4 shrink-0" />
            )}
            <span className="min-w-0 truncate">{item.label}</span>
          </WaterfallRowHeader>
          <WaterfallBar className={BAR}>
            <span aria-hidden="true" className={FILL} />
          </WaterfallBar>
          <WaterfallCell className={cn("flex h-full items-center justify-end rounded-md ps-3 pe-1.5 tabular-nums", FOCUS)}>
            {formatTime(item.duration, lang, format)}
          </WaterfallCell>
        </WaterfallRow>
      ))}
    </SdkWaterfall>
  )
}
