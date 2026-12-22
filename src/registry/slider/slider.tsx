"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import {
  Slider as SdkSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
  type SliderOptions,
} from "@ui-sdk/react/slider"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"
import { useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const MESSAGE = "text-xs leading-normal"

// Pulled past an end, the track gives less and less, up to this many pixels.
const STRETCH = 8
const SETTLE = { type: "spring", stiffness: 260, damping: 26, velocity: 0 } as const
const THUMB = "[data-slot=slider-thumb]"

/** Pull a thumb past the end of the track and it stretches; let go and it springs back. */
function useStretch() {
  const reduced = useReducedMotion()
  // Negative margins widen the track without scaling it, so the thumb keeps its shape.
  const marginLeft = useMotionValue(0)
  const marginRight = useMotionValue(0)

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduced || event.button !== 0) return
    const control = event.currentTarget
    const { pointerId } = event
    const listening = new AbortController()

    const give = (past: number) => (past > 0 ? -STRETCH * (1 - Math.exp(-past / 120)) : 0)
    const pull = (move: PointerEvent) => {
      if (move.pointerId !== pointerId) return
      const thumbs = [...control.querySelectorAll(THUMB)]
      const held = thumbs.findIndex((thumb) => thumb.hasAttribute("data-dragging"))
      if (held === -1) return
      const { left, right } = control.getBoundingClientRect()
      const [leftmost, rightmost] = getComputedStyle(control).direction === "rtl" ? [thumbs.length - 1, 0] : [0, thumbs.length - 1]
      // In a range, only the thumb that can reach an end pulls on it.
      marginLeft.jump(held === leftmost ? give(left - move.clientX) : 0)
      marginRight.jump(held === rightmost ? give(move.clientX - right) : 0)
    }
    const release = (up: PointerEvent) => {
      if (up.pointerId !== pointerId) return
      listening.abort()
      for (const margin of [marginLeft, marginRight]) if (margin.get() !== 0) animate(margin, 0, SETTLE)
    }
    const { signal } = listening
    window.addEventListener("pointermove", pull, { signal })
    window.addEventListener("pointerup", release, { signal })
    window.addEventListener("pointercancel", release, { signal })
  }

  return { onPointerDown, style: { marginLeft, marginRight } }
}

const never = () => () => {}

// The locale UI SDK formats the value in, so the number in the thumb matches the one by the label.
function usePageLocale() {
  return useSyncExternalStore(never, () => document.documentElement.lang || navigator.language, () => "en")
}

export type SliderProps<Value extends number | number[]> = Omit<SliderOptions<Value>, "orientation" | "thumbAlignment"> & {
  label?: ReactNode
  /** A line under the track. */
  description?: ReactNode
  /** Your own error, like one from the server: it shows as invalid while it's set. */
  error?: ReactNode
  /** Names each thumb of a range, like ["Minimum price", "Maximum price"], or the thumb when there's no label. */
  thumbLabels?: string[]
  className?: string
}

/** A track with a thumb, or a range with one thumb per number. */
export function Slider<Value extends number | number[]>({
  label,
  description,
  error,
  thumbLabels,
  className,
  disabled,
  ...options
}: SliderProps<Value>) {
  const pageLocale = usePageLocale()
  const stretch = useStretch()
  const { format, locale = pageLocale, value, defaultValue } = options
  const text = (number: number) => (typeof format === "function" ? format(number) : new Intl.NumberFormat(locale, format).format(number))
  const start = value ?? defaultValue
  const thumbs = Array.isArray(start) ? start.length : 1

  return (
    <Field disabled={disabled} invalid={error ? true : undefined} className={cn("w-full data-[disabled]:opacity-50", className)}>
      {/* UI SDK marks the group with data-disabled only: aria-disabled tells screen readers, and axe, that all of it is off, its dimmed number too. */}
      <SdkSlider<Value> {...options} disabled={disabled} aria-disabled={disabled || undefined} thumbAlignment="edge">
        <div className="flex items-baseline justify-between gap-6">
          {label && <FieldLabel className="min-w-0 text-base leading-normal text-foreground select-none">{label}</FieldLabel>}
          <SliderValue className="ml-auto shrink-0 text-sm leading-normal text-muted-foreground tabular-nums" />
        </div>
        <SliderControl onPointerDown={stretch.onPointerDown} className="group flex h-11 touch-pan-y items-center data-[disabled]:cursor-not-allowed">
          <SliderTrack render={<motion.div style={stretch.style} />} className="relative h-1.5 flex-1 rounded-full bg-(--slider-track) group-data-[invalid]:bg-destructive/40 forced-colors:outline">
            <SliderIndicator className="h-full rounded-full bg-primary forced-colors:bg-[Highlight]" />
            {Array.from({ length: thumbs }, (_, index) => (
              <SliderThumb
                // The thumbs are places in a list of numbers: their index is who they are.
                key={index}
                index={index}
                aria-label={thumbLabels?.[index]}
                className={cn(
                  // Presses go through to the track: held off its centre, UI SDK's thumb can't reach the ends (0.1.0-beta.24).
                  "pointer-events-none",
                  // A dot that stretches round its number while it's held.
                  "grid h-5 w-max min-w-5 grid-cols-[0fr] items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_1px_4px_var(--shadow-deep)] forced-colors:forced-color-adjust-none forced-colors:bg-[CanvasText] forced-colors:text-[Canvas] forced-colors:outline-[CanvasText] transition-[grid-template-columns,height,padding]",
                  "data-[dragging]:h-7 data-[dragging]:grid-cols-[1fr] data-[dragging]:px-2.5 has-focus-visible:h-7 has-focus-visible:grid-cols-[1fr] has-focus-visible:px-2.5",
                  "has-focus-visible:outline-hidden has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background",
                  EASE,
                )}
              >
                {(state) => (
                  <span aria-hidden="true" className="min-w-0 overflow-hidden text-center text-xs leading-none font-bold whitespace-nowrap tabular-nums select-none">
                    {text(state.thumbValue)}
                  </span>
                )}
              </SliderThumb>
            ))}
          </SliderTrack>
        </SliderControl>
      </SdkSlider>
      {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
      {error && (
        <div aria-live="polite">
          <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>
        </div>
      )}
    </Field>
  )
}
