"use client"

import { createVirtualizer, type VirtualItem, type Virtualizer } from "@ui-sdk/core"
import {
  ScrollArea as SdkScrollArea,
  ScrollAreaContent as SdkScrollAreaContent,
  ScrollAreaScrollbar as SdkScrollAreaScrollbar,
  ScrollAreaThumb as SdkScrollAreaThumb,
  ScrollAreaViewport as SdkScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import { useCallback, useLayoutEffect, useState, useSyncExternalStore, type FocusEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
// The server can't know the list's height, so it renders no rows: they come in once the list has measured.
const NONE: VirtualItem[] = []

export interface VirtualListProps<T> {
  /** Every item, however many. Only the ones in view, and a few past each edge, are rendered. */
  items: readonly T[]
  /** Renders one item. Show its findable text through `find`, like `find(item.title)`, so Find highlights it in the row. */
  children: (item: T, index: number, find: (text: string) => ReactNode) => ReactNode
  /** Names the list, like "Contacts". */
  "aria-label": string
  /** A key that stays with an item, like its id, so its measured height follows it when the list sorts or filters. */
  getKey?: (item: T, index: number) => string
  /** A row's height in pixels before it's measured. A close guess keeps the scrollbar steady. */
  estimate?: number
  /** How many rows to render past each edge, so a fast scroll doesn't show a gap. */
  overscan?: number
  /** Runs as the end comes into view, to load more. Once per length of items. */
  onEnd?: () => void
  /** The text worth finding in each row, like its id and its name. Find in page then reaches every row, rendered or not. */
  findable?: (item: T, index: number) => string | readonly string[]
  /** Shown when items is empty. */
  empty?: ReactNode
  /** Give it a height, like h-96. */
  className?: string
}

type Source<T> = Pick<VirtualListProps<T>, "items" | "getKey" | "onEnd" | "findable"> & { estimate: number }

// The virtualizer reads the newest props through this, and keeps the row that holds focus rendered
// wherever the list scrolls, so focus never drops to the page.
function track<T>(overscan: number) {
  let source: Source<T> = { items: [], estimate: 44 }
  let focused: number | null = null
  const virtual = createVirtualizer({
    count: () => source.items.length,
    estimate: () => source.estimate,
    key: (index) => (source.getKey ? source.getKey(source.items[index]!, index) : String(index)),
    overscan,
    keep: () => (focused === null ? [] : [focused]),
    onEnd: () => source.onEnd?.(),
    findable: (index) => source.findable?.(source.items[index]!, index) ?? "",
  })
  return {
    virtual,
    // Only new items or a new estimate read the list again: with findable, that rewrites every row's text,
    // and a parent's inline functions are new on every render.
    update(next: Source<T>) {
      const changed = next.items !== source.items || next.estimate !== source.estimate
      source = next
      if (changed) virtual.refresh()
    },
    focus(index: number | null) {
      focused = index
    },
  }
}

/** A list of any length that renders only the rows in view, in a region that scrolls with a thumb in your theme. Rows can be any height. */
export function VirtualList<T>({
  items,
  children,
  "aria-label": label,
  getKey,
  estimate = 44,
  overscan = 4,
  onEnd,
  findable,
  empty = "Nothing here yet.",
  className,
}: VirtualListProps<T>) {
  const [list] = useState(() => track<T>(overscan))
  const { virtual } = list
  const rows = useSyncExternalStore(virtual.subscribe, virtual.items, () => NONE)

  useLayoutEffect(() => list.update({ items, getKey, estimate, onEnd, findable }), [list, items, getKey, estimate, onEnd, findable])

  const finds = findable !== undefined
  const viewport = useCallback((el: HTMLDivElement | null) => (el ? virtual.connect(el, { findable: finds }) : undefined), [virtual, finds])

  const finder = (item: T, index: number) => {
    const pieces: readonly string[] = findable ? [findable(item, index)].flat() : []
    return (text: string) => findIn(pieces, text, virtual, index)
  }

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const row = (event.target as HTMLElement).closest<HTMLElement>("[data-index]")
    list.focus(row ? Number(row.dataset.index) : null)
  }
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) list.focus(null)
  }

  return (
    // UI SDK keeps data-slot for its Scroll Area, so the list marks its root with its own attribute.
    <SdkScrollArea data-virtual-list="" className={cn("relative h-96 min-h-0 min-w-0 overflow-hidden", className)}>
      <SdkScrollAreaViewport
        ref={viewport}
        role="region"
        aria-label={label}
        className="size-full rounded-[inherit] outline-none focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <SdkScrollAreaContent>
          <div role="list" onFocus={onFocus} onBlur={onBlur} className="relative w-full" style={{ height: virtual.size() }}>
            {rows.map((row) => (
              <Row key={row.key} virtual={virtual} index={row.index} start={row.start} total={items.length} found={row.found}>
                {items[row.index] !== undefined && children(items[row.index]!, row.index, finder(items[row.index]!, row.index))}
              </Row>
            ))}
          </div>
        </SdkScrollAreaContent>
      </SdkScrollAreaViewport>
      <SdkScrollAreaScrollbar
        orientation="vertical"
        className={cn("flex w-2.5 touch-none flex-col p-0.5 opacity-0 transition-opacity data-[visible]:opacity-100", EASE)}
      >
        <SdkScrollAreaThumb
          className={cn(
            "relative rounded-full bg-(--scrollbar) transition-colors data-[dragging]:bg-(--scrollbar-hover)",
            "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-(--scrollbar-hover)",
            EASE,
          )}
        />
      </SdkScrollAreaScrollbar>
      {items.length === 0 && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">{empty}</p>}
    </SdkScrollArea>
  )
}

interface RowProps {
  virtual: Virtualizer
  index: number
  start: number
  total: number
  found?: true
  children: ReactNode
}

// Measured once it renders, and again whenever it resizes, so rows can be any height.
function Row({ virtual, index, start, total, found, children }: RowProps) {
  const measure = useCallback((el: HTMLDivElement | null) => (el ? virtual.measure(index, el) : undefined), [virtual, index])
  return (
    <div
      ref={measure}
      role="listitem"
      aria-setsize={total}
      aria-posinset={index + 1}
      data-index={index}
      data-found={found ? "" : undefined}
      className="absolute inset-x-0 top-0"
      style={{ transform: `translateY(${start}px)` }}
    >
      {children}
    </div>
  )
}

// A piece of the row's findable text goes where Find can highlight it; any other text shows as it is.
function findIn(pieces: readonly string[], text: string, virtual: Virtualizer, index: number): ReactNode {
  const part = pieces.indexOf(text)
  return part === -1 ? text : <FindableText virtual={virtual} index={index} part={part} />
}

// Empty on purpose: UI SDK writes the text into it, the very text Find searches, and moves a match here.
function FindableText({ virtual, index, part }: { virtual: Virtualizer; index: number; part: number }) {
  const text = useCallback((el: HTMLSpanElement | null) => (el ? virtual.findableText(index, el, part) : undefined), [virtual, index, part])
  return <span ref={text} />
}
