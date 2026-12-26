"use client"

import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  type ToastRegionProps,
  type ToastType,
} from "@ui-sdk/react/toast"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { cn } from "@/lib/utils"

export { createToaster, toast } from "@ui-sdk/react/toast"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const STROKE_ERASE = { duration: 0.22, ease: [0.55, 0, 1, 0.45] as const }
const STROKE_DRAW = { duration: 0.32, ease: EASE_OUT, delay: 0.2 }
const RING: Transition = { duration: 0.9, ease: EASE_OUT, delay: 0.2 }
// How far the ring runs out past the edge, in px.
const RING_PX = 7

// Hugeicons: tick-02 a third bigger about its centre, alert-02, information-circle.
const ALERT = [
  "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z",
  "M12 9V13",
  "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z",
]
const GLYPHS: { type: ToastType; tone: string; paths: string[] }[] = [
  { type: "success", tone: "text-primary", paths: ["M2.667 14.667L7.333 19.333L21.333 4.667"] },
  { type: "error", tone: "text-destructive", paths: ALERT },
  { type: "warning", tone: "text-foreground", paths: ALERT },
  {
    type: "info",
    tone: "text-foreground",
    paths: [
      "M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z",
      "M12 16V12",
      "M12.125 8.25H12M12.25 8.25C12.25 8.11193 12.1381 8 12 8C11.8619 8 11.75 8.11193 11.75 8.25C11.75 8.38807 11.8619 8.5 12 8.5C12.1381 8.5 12.25 8.38807 12.25 8.25Z",
    ],
  },
]

// The copy button's glyph: what was there erases along its outline, and what comes next draws on as it ends.
function Glyph({ type }: { type: ToastType }) {
  const reduced = useReducedMotion()
  const gone = { pathLength: reduced ? 1 : 0, pathSpacing: 1 }
  const erase = reduced ? { duration: 0 } : { pathLength: STROKE_ERASE, opacity: { duration: 0, delay: STROKE_ERASE.duration } }
  const draw = reduced ? { duration: 0 } : { pathLength: STROKE_DRAW, opacity: { duration: 0, delay: STROKE_DRAW.delay } }
  return (
    <span aria-hidden="true" className="relative mt-0.5 size-5 shrink-0">
      {type === "loading" && (
        <span className="absolute inset-0.5 animate-spin rounded-full border-2 border-(--spinner-track) border-t-primary" />
      )}
      <svg className="absolute inset-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS.map((glyph) => {
          const on = glyph.type === type
          return (
            <motion.g key={glyph.type} className={glyph.tone} initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={on ? draw : erase}>
              {glyph.paths.map((d) => (
                <motion.path key={d} d={d} initial={gone} animate={on ? { pathLength: 1, pathSpacing: 1 } : gone} transition={on ? draw : erase} />
              ))}
            </motion.g>
          )
        })}
      </svg>
    </span>
  )
}

// The copy button's confirmation: a ring that leaves the edge once, when the toast is, or becomes, a success.
function Ring() {
  const reduced = useReducedMotion()
  if (reduced) return null
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute rounded-xl border-2 border-primary"
      initial={{ opacity: 0.7, inset: 0 }}
      animate={{ opacity: 0, inset: -RING_PX }}
      transition={RING}
    />
  )
}

const TOAST = [
  "group/toast absolute inset-x-0 z-[calc(100-var(--toast-index))] h-(--toast-height) select-none",
  // The stack: the ones behind peek out past the newest, away from the edge it sits on.
  "in-data-[side=bottom]:bottom-0 in-data-[side=bottom]:[--away:-1] in-data-[side=top]:top-0 in-data-[side=top]:[--away:1]",
  "[--y:calc(var(--toast-index)*12px*var(--away))]",
  "data-expanded:[--y:calc((var(--toast-offset)+var(--toast-index)*12px)*var(--away))]",
  "[translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] [scale:calc(1-var(--toast-index)*0.05)] data-expanded:[scale:1]",
  "not-data-front:not-data-expanded:h-(--toast-front-height)",
  "transition-[translate,scale,opacity,height] duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:duration-200 motion-reduce:transition-opacity",
  "data-starting-style:opacity-0 data-starting-style:data-front:[--y:calc(var(--away)*-100%)]",
  "data-ending-style:opacity-0 data-swiping:transition-none",
].join(" ")

export type ToasterProps = Omit<ToastRegionProps, "children" | "className"> & {
  /** The close button's name. */
  closeLabel?: string
  className?: string
}

/** Shows the toasts. Put it once in your root layout, then call toast() from anywhere. */
export function Toaster({ closeLabel = "Close", className, side = "bottom", align = "center", ...props }: ToasterProps) {
  return (
    <ToastRegion
      {...props}
      side={side}
      align={align}
      className={cn(
        "h-(--toast-front-height) w-90 max-w-[calc(100vw-2rem)] outline-none data-[align=end]:me-4 data-[align=start]:ms-4 data-[side=bottom]:mb-6 data-[side=top]:mt-6",
        "data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*12px)]",
        className,
      )}
    >
      {(item) => {
        const type = item.type ?? "default"
        return (
          <Toast className={TOAST}>
            {type === "success" && <Ring />}
            <div className="flex h-full items-start gap-3 overflow-hidden rounded-xl border border-(--glass-border) bg-popover py-3.5 pr-3.5 pl-4 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] transition-colors duration-400 group-data-[type=error]/toast:border-destructive group-data-[type=success]/toast:border-primary">
              {type !== "default" && <Glyph type={type} />}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <ToastTitle className="text-base leading-normal font-medium" />
                <ToastDescription className="text-sm leading-normal text-muted-foreground" />
              </div>
              {item.action && (
                <ToastAction className="shrink-0 rounded-md bg-primary px-2.5 py-1 text-sm leading-[1.4] font-bold text-primary-foreground outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover data-pending:opacity-50" />
              )}
              {item.dismissible !== false && (
                <ToastClose
                  aria-label={closeLabel}
                  className="relative mt-0.75 shrink-0 rounded-sm text-muted-foreground outline-none after:absolute after:-inset-2.5 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 5L5 19M5 5L19 19" />
                  </svg>
                </ToastClose>
              )}
            </div>
          </Toast>
        )
      }}
    </ToastRegion>
  )
}
