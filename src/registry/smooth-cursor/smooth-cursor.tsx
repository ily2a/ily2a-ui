"use client"

import { AnimatePresence, motion, useSpring, type Transition } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"

const SPRING_FOLLOW = { stiffness: 2850, damping: 128 }
const SPRING_SNAP: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const LABEL_HIDDEN = { opacity: 0, scale: 0.25, filter: "blur(4px)" }
const LABEL_SHOWN = { opacity: 1, scale: 1, filter: "blur(0px)" }
const DOT = 16
const LABEL_HEIGHT = 36
const IFRAME_IDLE_MS = 80

const ENABLED = "(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)"

// Dialogs and popovers open in the browser's top layer, above any z-index, so
// this cursor would be under them: the native one takes over there.
const TOP_LAYER = "dialog[open], [popover]"

// Zero specificity (:where), so the rules below it win: the text cursor in
// fields, and the native one back on keyboard focus.
const HIDE_NATIVE = `
:where(html, html *):not(:where(dialog[open], dialog[open] *, [popover], [popover] *)) { cursor: none !important; }
input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="button"], [type="submit"], [type="reset"], [type="image"]),
textarea, [contenteditable="true"] { cursor: text !important; }
:focus-visible:not(input, textarea, [contenteditable="true"]) { cursor: auto !important; }
`

function useEnabled() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(ENABLED)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(ENABLED).matches,
    () => false,
  )
}

/** Put one in your layout. An element with data-cursor-label="View project" opens it into that label. */
export function SmoothCursor() {
  return useEnabled() ? <Cursor /> : null
}

function Cursor() {
  const [visible, setVisible] = useState(false)
  const [label, setLabel] = useState("")
  const [pressed, setPressed] = useState(false)
  const [labelWidth, setLabelWidth] = useState(0)
  const sizer = useRef<HTMLSpanElement>(null)
  const x = useSpring(0, SPRING_FOLLOW)
  const y = useSpring(0, SPRING_FOLLOW)

  useLayoutEffect(() => {
    if (label && sizer.current) setLabelWidth(sizer.current.offsetWidth)
  }, [label])

  useEffect(() => {
    let last: { x: number; y: number } | null = null
    let shown = false
    let frame = 0
    let idle = 0

    const hide = () => {
      shown = false
      setVisible(false)
    }
    const readLabel = (target: EventTarget | null) => {
      const labelled = target instanceof Element ? target.closest<HTMLElement>("[data-cursor-label]") : null
      setLabel(labelled?.dataset.cursorLabel ?? "")
    }

    // Over an iframe this page gets no more pointer events and the cursor would
    // freeze at its edge. Once moves stop, look about one step further along
    // the last direction: an iframe there means the pointer went into it.
    const checkIframe = (px: number, py: number, dx: number, dy: number) => {
      const length = Math.hypot(dx, dy)
      if (!length) return
      const reach = length * 1.5 + 2
      const ahead = document.elementFromPoint(px + (dx / length) * reach, py + (dy / length) * reach)
      if (ahead instanceof HTMLIFrameElement) hide()
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      const { clientX, clientY } = event
      const from = last
      last = { x: clientX, y: clientY }
      window.clearTimeout(idle)
      if (event.target instanceof Element && event.target.closest(TOP_LAYER)) {
        hide()
        return
      }
      if (from) {
        idle = window.setTimeout(() => checkIframe(clientX, clientY, clientX - from.x, clientY - from.y), IFRAME_IDLE_MS)
      }
      if (shown) {
        x.set(clientX)
        y.set(clientY)
        return
      }
      // Coming back: start at the pointer, not where it was last seen.
      x.jump(clientX)
      y.jump(clientY)
      shown = true
      setVisible(true)
    }
    const onOver = (event: MouseEvent) => readLabel(event.target)
    const onOut = (event: MouseEvent) => { if (!event.relatedTarget) hide() }
    // Scrolling moves the page under a still pointer without a mouseover.
    const onScroll = () => {
      if (frame || !last) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (last) readLabel(document.elementFromPoint(last.x, last.y))
      })
    }
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("mouseover", onOver)
    window.addEventListener("mouseout", onOut)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("mousedown", onDown)
    window.addEventListener("mouseup", onUp)
    window.addEventListener("blur", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("mouseover", onOver)
      window.removeEventListener("mouseout", onOut)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("mousedown", onDown)
      window.removeEventListener("mouseup", onUp)
      window.removeEventListener("blur", onUp)
      cancelAnimationFrame(frame)
      window.clearTimeout(idle)
    }
  }, [x, y])

  const text = "px-3.5 text-sm font-medium tracking-[0.02em] whitespace-nowrap"

  return (
    <motion.div
      aria-hidden="true"
      data-smooth-cursor=""
      className="pointer-events-none fixed top-0 left-0 z-[10000]"
      style={{ x, y }}
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={SPRING_SNAP}
    >
      <style>{HIDE_NATIVE}</style>
      <span ref={sizer} className={`invisible absolute ${text}`}>{label}</span>
      {/* The spring owns the outer element's transform, so centring has its own. */}
      <div className="-translate-x-1/2 -translate-y-1/2">
        <motion.div
          className="flex items-center justify-center overflow-hidden rounded-[8px] border border-(--cursor-border) bg-(--cursor) shadow-[inset_0_1px_0_0_var(--glass-border),inset_0_-1px_0_0_var(--glass-bg)] backdrop-blur-[20px] backdrop-saturate-300"
          initial={false}
          animate={{
            width: label ? labelWidth || "auto" : DOT,
            height: label ? LABEL_HEIGHT : DOT,
            scale: pressed ? 0.96 : 1,
          }}
          transition={SPRING_SNAP}
        >
          <AnimatePresence>
            {label && (
              <motion.span
                key="label"
                className={`text-foreground select-none ${text}`}
                initial={LABEL_HIDDEN}
                animate={LABEL_SHOWN}
                exit={LABEL_HIDDEN}
                transition={SPRING_SNAP}
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  )
}
