"use client"

import { bindDrag, dragThreshold } from "@ui-sdk/core"
import { createSliderController, Slider, SliderThumb, SliderTrack, type SliderOptions } from "@ui-sdk/react/slider"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const GLIDE = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const
const PICTURE = "*:size-full *:object-cover [&_img]:size-full [&_img]:object-cover"
const NAME = "absolute bottom-3 rounded-full border border-border bg-card px-2.5 py-1.5 text-xs leading-none font-medium text-foreground transition-opacity duration-200"
// A name leaves once this little of its picture is left, in percent.
const COVERED = 25

const never = () => () => {}

// The page's language, for the percentage screen readers hear. English until the page is interactive.
function usePageLocale() {
  return useSyncExternalStore(never, () => document.documentElement.lang || navigator.language, () => "en")
}

/** Tells the line where the slider stands, from inside it: a key, a screen reader, or your own state moved it. */
function Follow({ value, draw }: { value: number; draw: (value: number) => void }) {
  useLayoutEffect(() => draw(value), [value, draw])
  return null
}

export interface CompareProps extends Pick<SliderOptions<number>, "value" | "defaultValue" | "onValueChange" | "disabled"> {
  /** What the two pictures show, for screen readers. */
  label: string
  /** The picture on the left. */
  before: ReactNode
  /** The picture on the right. It sets the size. */
  after: ReactNode
  /** Written in the corners. Each leaves when its picture is nearly covered. */
  beforeLabel?: string
  afterLabel?: string
  className?: string
}

/** Two pictures of the same thing, one over the other, and a line you drag between them. */
export function Compare({ label, before, after, beforeLabel = "Before", afterLabel = "After", value, defaultValue = 50, onValueChange, disabled, className }: CompareProps) {
  const reduced = useReducedMotion()
  const locale = usePageLocale()
  const [slider] = useState(() => createSliderController<number>())
  const [held, setHeld] = useState(false)
  const start = value ?? defaultValue
  // The slider counts in whole percents, which a wide picture shows as jumps. A drag draws between them.
  const pointer = useRef(start)
  const dragging = useRef(false)
  const stop = useRef<() => void>(undefined)
  useEffect(() => () => stop.current?.(), [])

  // Where the line belongs, and how far behind it still is after a press or a key.
  const place = useMotionValue(start)
  const lag = useMotionValue(0)
  const x = useTransform(() => `${place.get() + lag.get()}%`)
  const clipPath = useTransform(() => `inset(0 ${100 - place.get() - lag.get()}% 0 0)`)

  const draw = useCallback((at: number) => {
    const next = Math.round(pointer.current) === at ? pointer.current : at
    if (next === place.get()) return
    const from = place.get() + lag.get()
    place.jump(next)
    if (dragging.current || reduced) return
    lag.jump(from - next)
    animate(lag, 0, GLIDE)
  }, [place, lag, reduced])

  const onPointerDown = (down: ReactPointerEvent<HTMLElement>) => {
    const area = down.currentTarget
    if (down.button !== 0 || area.closest("[data-disabled]")) return
    const from = slider.getValue()
    const touch = down.pointerType === "touch"

    const moveTo = (to: number, reason: "track-press" | "drag", event: PointerEvent) => {
      const { left, width } = area.getBoundingClientRect()
      pointer.current = Math.min(100, Math.max(0, ((to - left) / width) * 100))
      slider.setValue(pointer.current, { reason, event })
      // Your own state may answer later, or not at all: then the line waits for it.
      if (slider.getValue() === Math.round(pointer.current)) draw(slider.getValue())
    }

    if (!touch) moveTo(down.clientX, "track-press", down.nativeEvent)
    stop.current?.()
    stop.current = bindDrag(area, down.nativeEvent, {
      // A finger may be about to scroll the page, so the line waits to see which way it goes.
      threshold: touch ? dragThreshold : 0,
      onStart: (move) => !touch || Math.abs(move.clientX - down.clientX) > Math.abs(move.clientY - down.clientY),
      onMove: (sample) => {
        dragging.current = true
        setHeld(true)
        moveTo(sample.x, "drag", sample.event)
      },
      cancelOnEscape: true,
      onEnd: (up, canceled) => {
        const tapped = touch && !dragging.current
        dragging.current = false
        setHeld(false)
        // The arrow keys go on from there. Any sooner, and the browser takes the focus back as the press lands.
        // TypeScript 5, which a stock Next app still uses, has no focusVisible on FocusOptions.
        if (!touch) area.querySelector("input")?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
        if (canceled) slider.setValue(from, { reason: "drag", event: up })
        else if (tapped) moveTo(up.clientX, "track-press", up)
      },
    })
  }

  return (
    <Slider
      {...(value === undefined ? { defaultValue } : { value })}
      onValueChange={onValueChange}
      disabled={disabled}
      controller={slider}
      format={(part) => `${beforeLabel}, ${new Intl.NumberFormat(locale, { style: "percent" }).format(part / 100)}`}
      // The first picture is on the left in every language.
      dir="ltr"
      data-compare=""
      data-held={held ? "" : undefined}
      className={cn("group/compare relative isolate w-full overflow-hidden rounded-xl select-none data-[disabled]:opacity-50", className)}
    >
      <div className={cn("size-full", PICTURE)}>{after}</div>
      <motion.div style={{ clipPath }} className={cn("absolute inset-0", PICTURE)}>{before}</motion.div>
      <div onPointerDown={onPointerDown} className="absolute inset-0 cursor-ew-resize touch-pan-y touch-pinch-zoom group-data-[disabled]/compare:cursor-not-allowed">
        <SliderTrack className="h-full">
          {({ value: at }) => (
            <>
              <Follow value={Number(at)} draw={draw} />
              <span aria-hidden="true" dir="auto" className={cn(NAME, "left-3", Number(at) <= COVERED && "opacity-0")}>{beforeLabel}</span>
              <span aria-hidden="true" dir="auto" className={cn(NAME, "right-3", Number(at) >= 100 - COVERED && "opacity-0")}>{afterLabel}</span>
              {/* Only the range input in it is used. The line is drawn below, between two whole percents. */}
              <SliderThumb aria-label={label} className="pointer-events-none size-9" />
            </>
          )}
        </SliderTrack>
      </div>
      <motion.div aria-hidden="true" style={{ x }} className="pointer-events-none absolute inset-0 forced-color-adjust-none">
        <span className="absolute inset-y-0 -left-px w-0.5 bg-(--on-scrim) shadow-[0_0_2px_var(--shadow-deep)] forced-colors:bg-[CanvasText]" />
        <span
          className={cn(
            "absolute top-1/2 left-0 grid size-9 -translate-1/2 place-items-center rounded-full border-2 border-(--on-scrim) bg-primary text-primary-foreground shadow-[0_2px_6px_var(--shadow-deep)] transition-[scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-data-held/compare:scale-110",
            "group-has-focus-visible/compare:outline-hidden group-has-focus-visible/compare:ring-2 group-has-focus-visible/compare:ring-ring group-has-focus-visible/compare:ring-offset-2 group-has-focus-visible/compare:ring-offset-background",
            "forced-colors:border-[Canvas] forced-colors:bg-[CanvasText] forced-colors:text-[Canvas] forced-colors:group-has-focus-visible/compare:outline-[Highlight]",
          )}
        >
          {/* Hugeicons arrow-left-01 and -right-01, back to back. */}
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="size-4.5">
            <path d="M9 7L4 12L9 17M15 7L20 12L15 17" />
          </svg>
        </span>
      </motion.div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--image-outline)" />
    </Slider>
  )
}
