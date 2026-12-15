"use client"

import { motion, type Transition } from "motion/react"
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type PointerEvent, type TouchEvent } from "react"
import { cn } from "@/lib/utils"

const GLOW_FADE: Transition = { duration: 0.3, ease: [0.23, 1, 0.32, 1] }
const GLOW: CSSProperties = {
  background: "radial-gradient(circle at var(--mx, 50%) var(--my, 50%), var(--brand-glow), var(--color-clear) 80%)",
}

export type GlassCardProps = ComponentProps<"div"> & {
  /** A glow in your primary colour that follows the mouse, or lights where a finger lands. */
  spotlight?: boolean
  /** A denser fill, for a card that floats over other content. */
  overlay?: boolean
}

export function GlassCard({
  spotlight = false,
  overlay = false,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onTouchStart,
  onTouchEnd,
  onTouchCancel,
  ...rest
}: GlassCardProps) {
  const [lit, setLit] = useState(false)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  // Once a frame at most; the rect is read here, before the frame's writes.
  const aim = (card: HTMLElement, x: number, y: number) => {
    if (frame.current) return
    const box = card.getBoundingClientRect()
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      card.style.setProperty("--mx", `${x - box.left}px`)
      card.style.setProperty("--my", `${y - box.top}px`)
    })
  }

  // A tap fires pointer events too, so touch is left to the touch handlers:
  // otherwise the glow stays on after the finger lifts.
  const glow = spotlight && {
    onPointerEnter: (event: PointerEvent<HTMLDivElement>) => {
      onPointerEnter?.(event)
      if (event.pointerType === "touch") return
      aim(event.currentTarget, event.clientX, event.clientY)
      setLit(true)
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event)
      if (event.pointerType !== "touch") aim(event.currentTarget, event.clientX, event.clientY)
    },
    onPointerLeave: (event: PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(event)
      if (event.pointerType !== "touch") setLit(false)
    },
    onTouchStart: (event: TouchEvent<HTMLDivElement>) => {
      onTouchStart?.(event)
      const touch = event.touches[0]
      if (!touch) return
      aim(event.currentTarget, touch.clientX, touch.clientY)
      setLit(true)
    },
    onTouchEnd: (event: TouchEvent<HTMLDivElement>) => {
      onTouchEnd?.(event)
      setLit(false)
    },
    onTouchCancel: (event: TouchEvent<HTMLDivElement>) => {
      onTouchCancel?.(event)
      setLit(false)
    },
  }

  return (
    <div
      {...{ onPointerEnter, onPointerMove, onPointerLeave, onTouchStart, onTouchEnd, onTouchCancel }}
      {...rest}
      {...glow}
      className={cn(
        "relative isolate flex flex-col gap-4 overflow-hidden rounded-xl border border-(--glass-border) p-5",
        overlay ? "bg-(--surface-blur)" : "bg-(--glass-bg)",
        // Phones often have several on screen at once, so they get the lighter blur.
        "backdrop-blur-[16px] backdrop-saturate-[1.8] [@media(any-hover:hover)_and_(any-pointer:fine)]:backdrop-blur-[32px]",
        "shadow-[inset_0_1px_0_var(--glass-highlight),inset_0_-1px_0_var(--glass-shade),0_8px_32px_var(--shadow-deep)]",
        className,
      )}
    >
      {spotlight && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={GLOW}
          initial={false}
          animate={{ opacity: lit ? 1 : 0 }}
          transition={GLOW_FADE}
        />
      )}
      {children}
    </div>
  )
}
