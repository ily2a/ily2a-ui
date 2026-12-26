"use client"

import { announce, prepareAnnouncements } from "@ui-sdk/core"
import { useReducedMotion } from "motion/react"
import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type RefObject } from "react"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"
import { browserSpeech, type VoiceSource } from "./voice-source"

export type { VoiceListener, VoiceSource } from "./voice-source"

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", className: "size-5" } as const

// A bar is 3px wide, and a new one comes in every 60ms, 6px along.
const BAR = 3
const STEP = 6
const BEAT = 60

/** not-allowed: the microphone is off for the page. unavailable: nothing here can listen. failed: it heard nothing, or broke off. */
export type VoiceProblem = "not-allowed" | "unavailable" | "failed"

const MESSAGES: Record<VoiceProblem, string> = {
  "not-allowed": "The microphone is off for this page. Turn it on in your browser's settings.",
  unavailable: "There's no microphone here, or this browser can't write down speech.",
  failed: "It didn't hear that. Try again.",
}

function problemOf(error: unknown): VoiceProblem {
  const name = (error as Partial<Error> | null | undefined)?.name
  if (name === "NotAllowedError") return "not-allowed"
  return name === "NotFoundError" || name === "NotSupportedError" ? "unavailable" : "failed"
}

/** The newest bar comes in on the right, and the others dim as they run off to the left. */
function Waves({ level }: { level: RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const pen = canvas?.getContext("2d")
    if (!canvas || !pen) return
    let bars: number[] = []
    let last = performance.now()
    let frame = 0
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const { clientWidth: width, clientHeight: height } = canvas
      if (now - last >= BEAT) {
        bars = [...bars, level.current].slice(-Math.ceil(width / STEP) - 1)
        level.current *= 0.6
        last = now - ((now - last) % BEAT)
      }
      const ratio = window.devicePixelRatio
      // Setting its size clears it.
      canvas.width = width * ratio
      canvas.height = height * ratio
      pen.scale(ratio, ratio)
      pen.fillStyle = getComputedStyle(canvas).color
      const slid = ((now - last) / BEAT) * STEP
      bars.forEach((bar, index) => {
        const tall = Math.max(BAR, bar * height)
        pen.globalAlpha = 0.3 + (0.7 * (index + 1)) / bars.length
        pen.beginPath()
        pen.roundRect(width - (bars.length - 1 - index) * STEP - slid, (height - tall) / 2, BAR, tall, BAR / 2)
        pen.fill()
      })
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [level])
  return <canvas ref={ref} aria-hidden="true" className="h-8 w-0 min-w-0 flex-1 text-primary" />
}

function Clock() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const started = performance.now()
    const beat = window.setInterval(() => setSeconds(Math.floor((performance.now() - started) / 1000)), 250)
    return () => window.clearInterval(beat)
  }, [])
  return <span aria-hidden="true" className="text-sm leading-normal text-muted-foreground tabular-nums">{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</span>
}

export interface VoiceInputProps extends Omit<ComponentProps<"div">, "children" | "ref"> {
  /** The text it adds to. */
  value?: string
  /** Runs when it's done, with the text and what was said at its end, then what was said alone. */
  onValueChange?: (value: string, said: string) => void
  /** Shown while it waits. It names the button too. */
  prompt?: string
  /** What listens. Without it, the browser's own speech recognition. */
  source?: VoiceSource
  /** The language to listen for, like "fr-FR". Without it, the page's. */
  lang?: string
  disabled?: boolean
  /** Shown until the first words come. */
  listeningLabel?: string
  doneLabel?: string
  cancelLabel?: string
  /** What it says when it can't listen. */
  messages?: Partial<Record<VoiceProblem, string>>
}

/** Speak, and it's written down. The bars follow your voice, and the words come in over them. */
export function VoiceInput({
  value = "",
  onValueChange,
  prompt = "Press to speak",
  source = browserSpeech,
  lang,
  disabled = false,
  listeningLabel = "Listening…",
  doneLabel = "Done",
  cancelLabel = "Cancel",
  messages,
  className,
  ...props
}: VoiceInputProps) {
  const reduced = useReducedMotion()
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState("")
  const [problem, setProblem] = useState<VoiceProblem | null>(null)
  const run = useRef<{ stop: AbortController; words: string } | null>(null)
  // The loudest since the last bar.
  const level = useRef(0)
  const speak = useRef<HTMLButtonElement>(null)
  const done = useRef<HTMLButtonElement>(null)

  const finish = (keep: boolean, why?: VoiceProblem) => {
    const now = run.current
    if (!now) return
    run.current = null
    now.stop.abort()
    setListening(false)
    const said = now.words.trim()
    if (keep && said) {
      onValueChange?.(value + (value === "" || /\s$/.test(value) ? "" : " ") + said, said)
      announce(said)
    } else if (why) setProblem(why)
  }

  const latest = useRef(finish)
  useEffect(() => {
    latest.current = finish
  })

  const start = () => {
    const now = { stop: new AbortController(), words: "" }
    run.current = now
    level.current = 0
    setHeard("")
    setProblem(null)
    setListening(true)
    const mine = () => run.current === now
    // It starts in the press itself, as some browsers only listen then.
    source({
      lang: lang ?? (document.documentElement.lang || navigator.language),
      signal: now.stop.signal,
      onWords: (words) => {
        if (!mine()) return
        now.words = words
        setHeard(words)
      },
      onLevel: (loud) => {
        if (mine()) level.current = Math.max(level.current, Math.min(1, Math.max(0, loud)))
      },
    }).then(
      () => mine() && latest.current(true),
      (error: unknown) => mine() && latest.current(true, problemOf(error)),
    )
  }

  useEffect(() => prepareAnnouncements(document), [])
  useEffect(() => () => run.current?.stop.abort(), [])

  // It never goes on listening behind your back.
  useEffect(() => {
    if (!listening) return
    const onHide = () => document.hidden && latest.current(true)
    document.addEventListener("visibilitychange", onHide)
    return () => document.removeEventListener("visibilitychange", onHide)
  }, [listening])

  // The button that was pressed is gone, so the focus goes to the one in its place, unless it has moved on.
  const was = useRef(listening)
  useEffect(() => {
    if (was.current === listening) return
    was.current = listening
    if (document.activeElement === document.body) (listening ? done : speak).current?.focus({ preventScroll: true })
  }, [listening])

  const onKeyDown = (event: KeyboardEvent) => {
    // Enter, still held from the press that started it, would end it.
    if (event.repeat) event.preventDefault()
    if (event.key !== "Escape") return
    event.preventDefault()
    event.stopPropagation()
    finish(false)
  }

  return (
    <div {...props} className={cn("w-full min-w-0", disabled && "opacity-50", className)}>
      <div
        className={cn(
          "rounded-xl border bg-(--surface-blur) p-2 text-base leading-normal backdrop-blur-md transition-[border-color,box-shadow]",
          EASE,
          listening ? "border-primary shadow-[inset_0_0_0_1px_var(--primary)]" : "border-(--glass-border)",
        )}
      >
        <div aria-hidden={!listening} className={cn("grid transition-[grid-template-rows,visibility]", EASE, listening ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]")}>
          {/* Read out once, at the end, and not word by word. */}
          <p dir="auto" aria-live="off" className={cn("min-h-0 overflow-hidden px-2 text-foreground", !heard && "text-muted-foreground")}>
            <span className="block pt-1.5 pb-2 wrap-anywhere">{heard || listeningLabel}</span>
          </p>
        </div>
        {listening ? (
          <div className={cn("flex items-center gap-2 transition-opacity starting:opacity-0", EASE)}>
            <Button variant="ghost" size="icon" aria-label={cancelLabel} onClick={() => finish(false)} onKeyDown={onKeyDown}>
              {/* Hugeicons cancel-01. */}
              <svg {...STROKE}><path d="M18.9991 19L5 5.00098M19 5L5.00092 18.999" /></svg>
            </Button>
            {reduced ? (
              <span aria-hidden="true" className="flex flex-1 justify-center">
                <span className="size-2.5 rounded-full bg-primary shadow-[0_0_12px_2px_var(--brand-glow-strong)] forced-color-adjust-none forced-colors:bg-[Highlight]" />
              </span>
            ) : (
              <Waves level={level} />
            )}
            <Clock />
            <Button ref={done} size="icon" aria-label={doneLabel} onClick={() => finish(true)} onKeyDown={onKeyDown}>
              {/* Hugeicons tick-02. */}
              <svg {...STROKE} strokeWidth={2}><path d="M5 14L8.5 17.5L19 6.5" /></svg>
            </Button>
          </div>
        ) : (
          <button
            ref={speak}
            type="button"
            disabled={disabled}
            onClick={start}
            className="group/speak flex w-full items-center gap-3 rounded-lg ps-2 text-start text-muted-foreground transition-[scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] select-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none motion-safe:active:scale-[0.98]"
          >
            <span className="min-w-0 flex-1">{prompt}</span>
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground forced-colors:border [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/speak:bg-(--primary-hover)">
              {/* Hugeicons mic-02. */}
              <svg {...STROKE}>
                <path d="M12 18V22M12 18H11.5208C8.11765 18 5.28262 15.3914 5 12M12 18H12.4792C15.8824 18 18.7174 15.3914 19 12M12 22H15M12 22H9" />
                <path d="M8 6C8 3.79086 9.79086 2 12 2C14.2091 2 16 3.79086 16 6V11C16 13.2091 14.2091 15 12 15C9.79086 15 8 13.2091 8 11V6Z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      {/* Here from the start, empty: screen readers can miss a line that arrives with its words. */}
      <p role="status" className="px-4 text-xs leading-normal text-destructive not-empty:mt-2">{problem && (messages?.[problem] ?? MESSAGES[problem])}</p>
    </div>
  )
}
