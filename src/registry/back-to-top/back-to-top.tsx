"use client"

import { AnimatePresence, animate, useReducedMotion, type AnimationPlaybackControls, type Transition } from "motion/react"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button, type ButtonProps } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const SPRING_SNAP: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const SCROLL: Transition = { duration: 0.8, ease: [0.32, 0.72, 0, 1] }
const HIDDEN = { opacity: 0, y: 12 }
const SHOWN = { opacity: 1, y: 0 }

function ArrowUpIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5.5V19" />
      <path d="M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11" />
    </svg>
  )
}

export type BackToTopProps = Omit<ButtonProps, "children" | "onClick"> & {
  /** How far down the page, in px, before it shows. */
  threshold?: number
  /** Its accessible name. */
  label?: string
  /** Replaces the arrow, like an arrow and a visible label. */
  children?: ReactNode
  /** Fixed bottom right, showing past the threshold. false: in place and always shown, like in a footer. */
  floating?: boolean
}

export function BackToTop({
  threshold = 400,
  floating = true,
  label = "Back to top",
  variant = "back-to-top",
  size = "icon",
  spotlight = true,
  className,
  children,
  ...rest
}: BackToTopProps) {
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotion()
  const scroll = useRef<AnimationPlaybackControls | null>(null)

  useEffect(() => {
    if (!floating) return
    const update = () => setVisible(window.scrollY > threshold)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [floating, threshold])

  useEffect(() => () => scroll.current?.stop(), [])

  const toTop = () => {
    scroll.current?.stop()
    if (reduced) {
      window.scrollTo(0, 0)
      return
    }
    // A wheel or a touch takes the page back from the animation.
    const stop = () => scroll.current?.stop()
    window.addEventListener("wheel", stop, { once: true, passive: true })
    window.addEventListener("touchstart", stop, { once: true, passive: true })
    scroll.current = animate(window.scrollY, 0, {
      ...SCROLL,
      onUpdate: (y) => window.scrollTo(0, y),
      onComplete: () => {
        window.removeEventListener("wheel", stop)
        window.removeEventListener("touchstart", stop)
      },
    })
  }

  return (
    <AnimatePresence initial={floating}>
      {(visible || !floating) && (
        <Button
          key="back-to-top"
          variant={variant}
          size={size}
          spotlight={spotlight}
          aria-label={label}
          initial={reduced ? false : HIDDEN}
          animate={SHOWN}
          exit={reduced ? { opacity: 0 } : HIDDEN}
          transition={SPRING_SNAP}
          onClick={toTop}
          className={cn(floating && "fixed right-5 bottom-5 z-50", className)}
          {...rest}
        >
          {children ?? <ArrowUpIcon />}
        </Button>
      )}
    </AnimatePresence>
  )
}
