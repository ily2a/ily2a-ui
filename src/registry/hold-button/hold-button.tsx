"use client"

import { announce, bindHold, prepareAnnouncements } from "@ui-sdk/core"
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { holdSpinner, Spinner, useShowSpinner } from "@/components/ily2a/spinner"
import { cn } from "@/lib/utils"

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
// Everything it can say stands in one place, so the widest sets the width.
const PLACE = "[grid-area:1/1]"
const FADE = cn(PLACE, "transition-opacity motion-reduce:transition-none", EASE)
// How long each one stays, in milliseconds.
const STAYS = { hint: 1400, again: 6000, done: 1200 }

// 36, 44 and 56px tall, as on Button.
const sizes = { sm: "h-9 px-3 text-sm", default: "h-11 px-4", lg: "h-14 px-5" } as const

const variants = {
  destructive: {
    rest: "text-destructive",
    edge: "border-destructive/50 contrast-more:border-destructive [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/hold:border-destructive",
    fill: "bg-destructive text-(--on-destructive)",
  },
  primary: {
    rest: "text-primary",
    edge: "border-primary/50 contrast-more:border-primary [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/hold:border-primary",
    fill: "bg-primary text-primary-foreground",
  },
} as const

// VoiceOver and TalkBack tap with a pointer that has no size, or no pressure. They can't hold.
function isReaderTap(event: Event) {
  if (!(event instanceof PointerEvent)) return false
  if (!/android/i.test(navigator.userAgent)) return event.width === 0 && event.height === 0
  return event.pointerType === "mouse" && event.pressure === 0 && event.width === 1 && event.height === 1
}

export interface HoldButtonProps extends Omit<ComponentProps<"button">, "children" | "onClick" | "ref"> {
  /** What it says. Put the hold in it, like "Hold to delete". */
  children: ReactNode
  /** Runs once it's full. Return a promise and it waits, with a spinner, before its tick. If that fails, it's ready to be held again. */
  onConfirm: () => unknown
  variant?: keyof typeof variants
  /** 36, 44 or 56px tall. */
  size?: keyof typeof sizes
  /** How long to hold it. */
  seconds?: number
  /** Shown for a moment after a quick press. */
  hint?: string
  /** Shown after a screen reader's press, or a voice's: they can't hold, so the next one confirms. */
  againLabel?: string
  /** What screen readers hear when the tick shows. */
  doneLabel?: string
}

type Said = "title" | "hint" | "again"

function Words({ said, hint, againLabel, children }: { said: Said | null; hint: string; againLabel: string; children: ReactNode }) {
  return (
    <>
      <span className={cn("inline-flex items-center gap-2", FADE, said !== "title" && "opacity-0")}>{children}</span>
      <span aria-hidden="true" className={cn(FADE, said !== "hint" && "opacity-0")}>{hint}</span>
      <span aria-hidden="true" className={cn(FADE, said !== "again" && "opacity-0")}>{againLabel}</span>
    </>
  )
}

/** A button for what can't be undone: it fills while you hold it, and acts once it's full. Let go early and it empties. */
export function HoldButton({
  children,
  onConfirm,
  variant = "destructive",
  size = "default",
  seconds = 1.2,
  hint = "Keep holding",
  againLabel = "Press again",
  doneLabel = "Confirmed",
  disabled = false,
  className,
  ...props
}: HoldButtonProps) {
  const root = useRef<HTMLButtonElement>(null)
  const [stage, setStage] = useState<"ready" | "busy" | "done">("ready")
  const [said, setSaid] = useState<Said>("title")
  const spinning = useShowSpinner(stage === "busy") && stage === "busy"
  // A quick press ends in a click too. A click with no press before it is a screen reader's, or a voice's.
  const pressed = useRef(false)

  const confirm = async () => {
    setSaid("title")
    setStage("busy")
    let next: "ready" | "done" = "ready"
    try {
      await holdSpinner(onConfirm())
      next = "done"
      announce(doneLabel)
    } finally {
      setStage(next)
    }
  }

  const latest = useRef({ confirm, waits: false })
  useEffect(() => {
    latest.current = { confirm, waits: disabled || stage !== "ready" }
  })

  useEffect(() => prepareAnnouncements(document), [])
  useEffect(() => {
    const button = root.current
    if (!button) return
    return bindHold(button, {
      delay: seconds * 1000,
      // A thumb drifts while it holds. A scroll ends the hold however small it is.
      tolerance: 24,
      disabled: () => latest.current.waits,
      onPress: ({ event }) => {
        if (isReaderTap(event)) return false
        pressed.current = true
        setSaid("title")
      },
      onHold: () => void latest.current.confirm(),
      onEnd: ({ held, canceled }) => {
        if (held || canceled) pressed.current = false
      },
    })
  }, [seconds])

  useEffect(() => {
    if (said === "title") return
    const timer = window.setTimeout(() => setSaid("title"), STAYS[said])
    return () => window.clearTimeout(timer)
  }, [said])

  useEffect(() => {
    if (stage !== "done") return
    const timer = window.setTimeout(() => setStage("ready"), STAYS.done)
    return () => window.clearTimeout(timer)
  }, [stage])

  const onClick = () => {
    if (stage !== "ready") return
    const quick = pressed.current
    pressed.current = false
    if (!quick && said === "again") return void confirm()
    setSaid(quick ? "hint" : "again")
    announce(quick ? hint : againLabel)
  }

  const words = <Words said={stage === "done" || spinning ? null : said} hint={hint} againLabel={againLabel}>{children}</Words>
  const look = variants[variant]

  return (
    <button
      type="button"
      {...props}
      ref={root}
      disabled={disabled}
      aria-busy={stage === "busy" || undefined}
      aria-disabled={stage === "busy" || undefined}
      data-full={stage === "ready" ? undefined : ""}
      onClick={onClick}
      className={cn(
        "group/hold relative inline-grid shrink-0 touch-manipulation select-none place-items-center overflow-hidden rounded-lg bg-card",
        "text-base leading-[1.2] font-bold tracking-[-0.01em] whitespace-nowrap",
        "transition-[scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:data-[holding]:scale-[0.97]",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
        sizes[size],
        look.rest,
        className,
      )}
    >
      {words}
      {/* The same words in the fill's colours, uncovered as it goes. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 grid place-items-center",
          "[clip-path:inset(0_100%_0_0)] transition-[clip-path] rtl:[clip-path:inset(0_0_0_100%)] motion-reduce:duration-0", EASE,
          "group-data-[holding]/hold:[clip-path:inset(0_0_0_0)] group-data-[holding]/hold:duration-(--hold-delay) group-data-[holding]/hold:ease-linear",
          "group-data-[full]/hold:[clip-path:inset(0_0_0_0)] group-data-[full]/hold:duration-200",
          "forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
          look.fill,
        )}
      >
        {words}
        {spinning && <Spinner className={cn(PLACE, "text-current [--spinner-track:var(--color-clear)]")} />}
        {stage === "done" && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className={cn(PLACE, "size-4.5")}>
            {/* Hugeicons tick-02, a third bigger about its centre. */}
            <path
              d="M2.667 14.667L7.333 19.333L21.333 4.667"
              pathLength={1}
              className="transition-[stroke-dashoffset] duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)] [stroke-dasharray:1] [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
            />
          </svg>
        )}
      </span>
      <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 rounded-[inherit] border transition-colors motion-reduce:transition-none", EASE, look.edge)} />
    </button>
  )
}
