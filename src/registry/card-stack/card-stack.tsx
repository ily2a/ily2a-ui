"use client"

import { announce, prepareAnnouncements } from "@ui-sdk/core"
import { animate, AnimatePresence, motion, useIsPresent, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"
import { Children, isValidElement, useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const LEAVE = { duration: 0.3, ease: EASE_OUT }
const HOME = { type: "spring", duration: 0.3, bounce: 0.2 } as const
const INSTANT = { duration: 0 }

// How far a card has to be heading, in pixels, to leave. The speed counts as the distance it would still cover in 0.15s.
const FAR = 100
const AHEAD = 0.15
// The top one, two behind it, and one more on its way up.
const SHOWN = 4
// Room for a focus ring, in pixels: -mx-1.5 and px-1.5.
const RING = 6

/**
 * Lets the cards go as far as the edge of the screen, or of the box that would scroll around them, and no further:
 * the page would scroll sideways. The room on each side is padding, taken back by the margin, so nothing moves.
 */
function openSides(stage: HTMLElement | null) {
  if (!stage) return
  stage.style.margin = stage.style.padding = ""
  let left = 0
  let right = document.documentElement.clientWidth
  for (let box = stage.parentElement; box; box = box.parentElement) {
    if (getComputedStyle(box).overflowX === "visible") continue
    const start = box.getBoundingClientRect().left + box.clientLeft
    left = Math.max(left, start)
    right = Math.min(right, start + box.clientWidth)
  }
  const { left: from, right: to } = stage.getBoundingClientRect()
  const sides = { Left: Math.max(0, from - left), Right: Math.max(0, right - to) }
  for (const side of ["Left", "Right"] as const) {
    stage.style[`margin${side}`] = `${-RING - sides[side]}px`
    stage.style[`padding${side}`] = `${RING + sides[side]}px`
  }
}

const ARROW = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", className: "size-5" } as const

export type CardSide = "left" | "right"

interface CardProps {
  /** 0 for the top one. */
  depth: number
  /** How far the others have come up: 1 is a whole place, and below 0 they're still on their way. */
  lift: MotionValue<number>
  onGrab: () => void
  onLeave: (side: CardSide) => void
  children: ReactNode
}

function Card({ depth, lift, onGrab, onLeave, children }: CardProps) {
  const reduced = useReducedMotion()
  // One that's leaving stays at the height it left from, as the others come up.
  const here = useIsPresent()
  const x = useMotionValue(0)
  const rotate = useTransform(x, (at) => (reduced ? 0 : at / 24))
  const place = useTransform(lift, (up) => (!here ? 0 : depth === 0 ? Math.max(0, -up) : depth - up))
  const y = useTransform(place, (at) => at * 12)
  const scale = useTransform(place, (at) => 1 - at * 0.05)
  const opacity = useTransform(place, (at) => Math.min(1, Math.max(0, SHOWN - 1 - at)))

  return (
    <motion.div
      style={{ x, rotate, originY: 1, zIndex: here ? SHOWN - depth : SHOWN + 1 }}
      variants={{
        under: { opacity: 0 },
        there: { opacity: 1, transition: { duration: 0.2 } },
        gone: (side: CardSide) => (reduced ? { opacity: 0, transition: { duration: 0.2 } } : { opacity: 0, x: side === "left" ? "-120%" : "120%", transition: LEAVE }),
      }}
      initial="under"
      animate="there"
      exit="gone"
      drag={depth === 0 ? "x" : false}
      dragMomentum={false}
      onDragStart={onGrab}
      onDrag={() => lift.jump(Math.min(1, Math.abs(x.get()) / FAR))}
      onDragEnd={(_, { offset, velocity }) => {
        const heading = offset.x + velocity.x * AHEAD
        // Thrown back the other way, it stays.
        if (Math.abs(heading) > FAR && heading * offset.x > 0) return onLeave(offset.x < 0 ? "left" : "right")
        const back = reduced ? INSTANT : HOME
        animate(x, 0, back)
        animate(lift, 0, back)
      }}
      inert={depth > 0}
      data-depth={depth}
      className="min-w-0 [grid-area:1/1] data-[depth=0]:cursor-grab data-[depth=0]:active:cursor-grabbing"
    >
      <motion.div style={{ y, scale, opacity, originY: 1 }} className="h-full *:h-full">{children}</motion.div>
    </motion.div>
  )
}

export interface CardStackProps extends Omit<ComponentProps<"div">, "ref"> {
  /** The cards. Each child is one, with a background of its own. */
  children: ReactNode
  /** Names the pile. */
  "aria-label": string
  /** A card you swipe goes back under the pile. Off, it's gone. */
  loop?: boolean
  /** Runs when a card leaves, with its place among the children, from 0. */
  onSwipe?: (index: number, side: CardSide) => void
  /** What takes the pile's place when there are none left. */
  empty?: ReactNode
  /** What each side means, like "Skip" and "Keep". */
  leftLabel?: string
  rightLabel?: string
  /** Writes both on the buttons, instead of an arrow alone. */
  showLabels?: boolean
  /** Says which card it is. */
  placeLabel?: (place: number, count: number) => string
}

/** Cards in a pile. Swipe the top one away, or press a button, and the next comes up. */
export function CardStack({
  children,
  loop = true,
  onSwipe,
  empty,
  leftLabel = "Swipe left",
  rightLabel = "Swipe right",
  showLabels = false,
  placeLabel = (place, count) => `${place} of ${count}`,
  className,
  ...props
}: CardStackProps) {
  const reduced = useReducedMotion()
  const cards = Children.toArray(children)
  const stage = useRef<HTMLDivElement>(null)
  const pile = useRef<HTMLDivElement>(null)
  // How many have left, and to which side the last one went.
  const [{ gone, side }, setGone] = useState<{ gone: number; side: CardSide }>({ gone: 0, side: "left" })
  const [height, setHeight] = useState<number>()
  const lift = useMotionValue(0)
  const left = loop ? cards.length : Math.max(0, cards.length - gone)
  const place = left > 0 ? (gone % cards.length) + 1 : cards.length

  useEffect(() => prepareAnnouncements(document), [])

  const leave = (to: CardSide) => {
    if (left === 0) return
    openSides(stage.current)
    // The page doesn't close up around a pile that's finished.
    if (!loop && left === 1) setHeight(pile.current?.offsetHeight)
    flushSync(() => setGone({ gone: gone + 1, side: to }))
    // Each is one place nearer now, but still where it was.
    lift.jump(reduced ? 0 : lift.get() - 1)
    animate(lift, 0, reduced ? INSTANT : LEAVE)
    onSwipe?.(gone % cards.length, to)
    const next = pile.current?.querySelector<HTMLElement>('[data-depth="0"]:not([inert])')
    if (next) announce(`${placeLabel(((gone + 1) % cards.length) + 1, cards.length)}. ${next.innerText ?? next.textContent}`)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    leave(event.key === "ArrowLeft" ? "left" : "right")
  }

  const button = (to: CardSide, name: string) => (
    <Button
      variant="glass"
      size={showLabels ? "default" : "icon"}
      aria-label={showLabels ? undefined : name}
      disabled={left === 0}
      focusableWhenDisabled
      onClick={() => leave(to)}
      onKeyDown={onKeyDown}
      className={showLabels ? "min-w-24 flex-1" : undefined}
    >
      {/* Hugeicons arrow-left-01 and -right-01. */}
      {to === "left" && <svg {...ARROW}><path d="M15 6L9 12.0001L15 18" /></svg>}
      {showLabels && name}
      {to === "right" && <svg {...ARROW}><path d="M9.00005 6L15 12L9 18" /></svg>}
    </Button>
  )

  return (
    <div ref={stage} className="-mx-1.5 overflow-x-clip px-1.5">
      <div role="group" {...props} className={cn("mx-auto flex w-full max-w-80 flex-col gap-4", className)}>
        <div ref={pile} style={{ minHeight: left === 0 ? height : undefined }} className="isolate grid pb-6">
          <AnimatePresence initial={false} custom={side}>
            {Array.from({ length: Math.min(SHOWN, left) }, (_, depth) => {
              const number = gone + depth
              const card = cards[number % cards.length]
              return (
                // One that comes round again is a new one, so it can leave the top and wait underneath at once.
                <Card key={`${number}-${isValidElement(card) ? card.key : ""}`} depth={depth} lift={lift} onGrab={() => openSides(stage.current)} onLeave={leave}>
                  {card}
                </Card>
              )
            }).reverse()}
          </AnimatePresence>
          {left === 0 && empty && <div className="grid place-items-center transition-opacity duration-200 [grid-area:1/1] starting:opacity-0">{empty}</div>}
        </div>
        {/* Left is on the left in every language. */}
        <div dir="ltr" className="flex items-center justify-center gap-4">
          {button("left", leftLabel)}
          <span dir="auto" className="min-w-14 text-center text-sm leading-normal text-muted-foreground tabular-nums">{placeLabel(place, cards.length)}</span>
          {button("right", rightLabel)}
        </div>
      </div>
    </div>
  )
}
