"use client"

import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { Button, type ButtonProps } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const RESET_MS = 1200
// How far the ring runs out past the edge, in px.
const RING_PX = 7
const CONFIRM_SWAP: Transition = { duration: 0.45, ease: EASE_OUT }
// Reduced motion: the glyphs fade whole. The outline jumps while its glyph is hidden.
const FADE_IN = { ...CONFIRM_SWAP, pathLength: { duration: 0 } }
const FADE_OUT = { ...CONFIRM_SWAP, pathLength: { duration: 0, delay: 0.45 } }
const CONFIRM_RING: Transition = { duration: 0.9, ease: EASE_OUT }
const CONFIRM_LABEL: Transition = { duration: 0.6, ease: [0.33, 1, 0.68, 1] }
const STROKE_ERASE = { duration: 0.22, ease: [0.55, 0, 1, 0.45] as const }
const STROKE_DRAW = { duration: 0.32, ease: EASE_OUT, delay: 0.2 }

type CopyState = "idle" | "copied" | "failed"

const EDGE = { copied: "border-primary", failed: "border-destructive" } as const

// Hugeicons: copy-01 duotone (a faded back square), tick-02 a third bigger
// about the centre so it's as wide as the copy glyph, alert-02.
const GLYPHS: { state: CopyState; tone?: string; parts: { d: string; fill?: boolean; faded?: boolean }[] }[] = [
  {
    state: "idle",
    parts: [
      { d: "M7.75 14.75C7.75 11.4502 7.75 9.80025 8.77513 8.77513C9.80025 7.75 11.4502 7.75 14.75 7.75C18.0498 7.75 19.6997 7.75 20.7249 8.77513C21.75 9.80025 21.75 11.4502 21.75 14.75C21.75 18.0498 21.75 19.6997 20.7249 20.7249C19.6997 21.75 18.0498 21.75 14.75 21.75C11.4502 21.75 9.80025 21.75 8.77513 20.7249C7.75 19.6997 7.75 18.0498 7.75 14.75Z", fill: true, faded: true },
      { d: "M7.25 14.25C7.25 10.9502 7.25 9.30025 8.27513 8.27513C9.30025 7.25 10.9502 7.25 14.25 7.25C17.5498 7.25 19.1997 7.25 20.2249 8.27513C21.25 9.30025 21.25 10.9502 21.25 14.25C21.25 17.5498 21.25 19.1997 20.2249 20.2249C19.1997 21.25 17.5498 21.25 14.25 21.25C10.9502 21.25 9.30025 21.25 8.27513 20.2249C7.25 19.1997 7.25 17.5498 7.25 14.25Z" },
      { d: "M7.25 16.25C5.85355 16.25 5.15533 16.25 4.59402 16.0536C3.58866 15.7018 2.7982 14.9113 2.44641 13.906C2.25 13.3447 2.25 12.6464 2.25 11.25V9.25C2.25 5.95017 2.25 4.30025 3.27513 3.27513C4.30025 2.25 5.95017 2.25 9.25 2.25H11.25C12.6464 2.25 13.3447 2.25 13.906 2.44641C14.9113 2.7982 15.7018 3.58866 16.0536 4.59402C16.25 5.15533 16.25 5.85355 16.25 7.25" },
    ],
  },
  { state: "copied", parts: [{ d: "M2.667 14.667L7.333 19.333L21.333 4.667" }] },
  {
    state: "failed",
    tone: "text-destructive",
    parts: [
      { d: "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z" },
      { d: "M12 9V13" },
      { d: "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z" },
    ],
  },
]

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // No Clipboard API (an http page, an old in-app browser) or it was
    // refused: select-and-copy still works in most of those. Selecting the
    // textarea takes focus, so give it back.
    const active = document.activeElement as HTMLElement | null
    const area = document.createElement("textarea")
    area.value = text
    area.setAttribute("readonly", "")
    area.style.cssText = "position:fixed;opacity:0;pointer-events:none"
    try {
      document.body.appendChild(area)
      area.select()
      return document.execCommand("copy")
    } catch {
      return false
    } finally {
      area.remove()
      active?.focus({ preventScroll: true })
    }
  }
}

export type CopyButtonProps = Omit<ButtonProps, "children" | "onCopy"> & {
  /** What a press copies. */
  text: string
  /** The resting label. With iconOnly, the accessible name. */
  label?: string
  /** Just the icon and its animation, like over a code block: no label, edge or ring. */
  iconOnly?: boolean
  /** The label once copied. */
  copiedLabel?: string
  /** What screen readers hear once copied. */
  copiedMessage?: string
  /** The label when the clipboard is blocked. `text` unless you set it, so it can be copied by hand. */
  failedLabel?: string
  /** What screen readers hear when the clipboard is blocked. */
  failedMessage?: string
  onCopy?: (copied: boolean) => void
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  copiedMessage = "Copied to the clipboard",
  failedLabel = text,
  failedMessage = `Couldn't copy it: ${text}`,
  onCopy,
  onClick,
  iconOnly = false,
  variant = iconOnly ? "ghost" : "glass",
  press = iconOnly ? undefined : "lift",
  size = iconOnly ? "icon" : undefined,
  className,
  ...rest
}: CopyButtonProps) {
  const reduced = useReducedMotion()
  const [state, setState] = useState<CopyState>("idle")
  // A new key on every press replays the ring; the scales take it RING_PX
  // past the edge on every side, whatever the button's size.
  const [ring, setRing] = useState({ key: 0, sx: 1, sy: 1 })
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Not async: UI SDK marks a button busy while its onClick's promise runs.
  const handleClick: NonNullable<ButtonProps["onClick"]> = (event, details) => {
    onClick?.(event, details)
    const button = event.currentTarget
    void copyText(text).then((ok) => confirm(button, ok))
  }

  const confirm = (button: HTMLElement, ok: boolean) => {
    setState(ok ? "copied" : "failed")
    onCopy?.(ok)
    // Layout size, not the pressed (scaled) rect, plus the 1px the ring sits outside.
    const w = button.offsetWidth + 2
    const h = button.offsetHeight + 2
    setRing((r) => ({ key: r.key + 1, sx: (w + 2 * RING_PX) / w, sy: (h + 2 * RING_PX) / h }))
    // "Copied" resets; after a failure the text stays up so it can be read.
    window.clearTimeout(timer.current)
    if (ok || iconOnly) timer.current = window.setTimeout(() => setState("idle"), RESET_MS)
  }

  // Reduced motion: crossfades only, no slide, blur, erase, draw or ring. The
  // server can't know about it, so everything at rest renders the same with it
  // on or off; only the way there differs.
  const settled = { opacity: 1, y: 0, filter: "blur(0px)" }
  const swap = {
    initial: reduced ? { ...settled, opacity: 0 } : { opacity: 0, y: 12, filter: "blur(4px)" },
    animate: settled,
    exit: reduced ? { ...settled, opacity: 0 } : { opacity: 0, y: -12, filter: "blur(4px)" },
  }
  // The outgoing glyph erases along its outline and the incoming one draws on
  // as the erase ends; each group drops to 0 once erased, so a round cap
  // doesn't leave a dot behind.
  const shown = { pathLength: 1, pathSpacing: 1 }
  const gone = { pathLength: 0, pathSpacing: 1 }
  const erase = reduced ? FADE_OUT : { pathLength: STROKE_ERASE, opacity: { duration: 0, delay: STROKE_ERASE.duration } }
  const draw = reduced ? FADE_IN : { pathLength: STROKE_DRAW, opacity: { duration: 0, delay: STROKE_DRAW.delay } }

  return (
    <>
      <Button
        aria-label={label}
        {...rest}
        variant={variant}
        press={press}
        size={size}
        onClick={handleClick}
        className={cn("overflow-visible", className)}
      >
        {!iconOnly && (["copied", "failed"] as const).map((s) => (
          <motion.span
            key={s}
            aria-hidden="true"
            className={cn("pointer-events-none absolute -inset-px rounded-[inherit] border", EDGE[s])}
            initial={false}
            animate={{ opacity: state === s ? 1 : 0 }}
            transition={CONFIRM_SWAP}
          />
        ))}
        {!iconOnly && !reduced && state !== "idle" && (
          <motion.span
            key={ring.key}
            aria-hidden="true"
            className={cn("pointer-events-none absolute -inset-px rounded-[inherit] border-2", EDGE[state])}
            initial={{ opacity: 0.7, scaleX: 1, scaleY: 1 }}
            animate={{ opacity: 0, scaleX: ring.sx, scaleY: ring.sy }}
            transition={CONFIRM_RING}
          />
        )}

        {!iconOnly && (
          <span aria-hidden="true" className="relative inline-grid overflow-hidden">
            {/* Both labels, hidden, hold the width so the button doesn't jump. */}
            <span className="invisible col-start-1 row-start-1">{label}</span>
            <span className="invisible col-start-1 row-start-1">{copiedLabel}</span>
            <AnimatePresence initial={false}>
              <motion.span key={state} {...swap} transition={CONFIRM_LABEL} className="col-start-1 row-start-1 text-center">
                {state === "failed" ? failedLabel : state === "copied" ? copiedLabel : label}
              </motion.span>
            </AnimatePresence>
          </span>
        )}

        <svg aria-hidden="true" className="shrink-0" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
          {GLYPHS.map((g) => (
            <motion.g
              key={g.state}
              className={g.tone}
              initial={false}
              animate={{ opacity: state === g.state ? 1 : 0 }}
              transition={state === g.state ? draw : erase}
            >
              {g.parts.map((part) => (
                <motion.path
                  key={part.d}
                  d={part.d}
                  fill={part.fill ? "currentColor" : "none"}
                  stroke={part.fill ? "none" : "currentColor"}
                  opacity={part.faded ? 0.4 : undefined}
                  initial={false}
                  animate={state === g.state ? shown : gone}
                  transition={state === g.state ? draw : erase}
                />
              ))}
            </motion.g>
          ))}
        </svg>
      </Button>
      <span role="status" className="sr-only">
        {state === "copied" ? copiedMessage : state === "failed" ? failedMessage : ""}
      </span>
    </>
  )
}
