"use client"

import { animate, motion, useReducedMotion, type AnimationPlaybackControls, type Transition } from "motion/react"
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { Button, type ButtonProps } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const SPRING_SNAP: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const GLOW_FADE: Transition = { duration: 0.3, ease: [0.23, 1, 0.32, 1] }

export type ContactButtonProps = Omit<ButtonProps, "variant" | "children"> & {
  children?: ReactNode
  /** edge: a conic primary edge that sweeps round on hover. ripple: a surface fill with a ripple from the press. */
  look?: "edge" | "ripple"
}

export function ContactButton({ look = "edge", children = "Contact", ...props }: ContactButtonProps) {
  return look === "ripple" ? <RippleContact {...props}>{children}</RippleContact> : <EdgeContact {...props}>{children}</EdgeContact>
}

type LookProps = Omit<ContactButtonProps, "look">

// ── edge ──────────────────────────────────────────────────────

const LAYER = "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
// The conic gradient's start angle at rest and on hover. --ca is only ever set
// from script, so the var() fallback is the rest angle.
const REST_ANGLE = 62
const HOVER_ANGLE = 224
const GRADIENT = `conic-gradient(from var(--ca, ${REST_ANGLE}deg), var(--color-clear) 249deg, var(--primary) 249.6deg)`
// The edge four times: sharp and blurred, each mirrored.
const GRADIENT_LAYERS = ["", "blur", "rotate-180", "blur rotate-180"]
const LAYER_VARIANTS = { rest: { opacity: 0 }, hover: { opacity: 1 } }

function EdgeContact({ press = "scale", className, children, onMouseEnter, onMouseLeave, ...rest }: LookProps) {
  const reduced = useReducedMotion()
  const node = useRef<HTMLElement | null>(null)
  const angle = useRef(REST_ANGLE)
  const sweep = useRef<AnimationPlaybackControls | null>(null)

  useEffect(() => () => sweep.current?.stop(), [])

  const turnTo = (target: number) => {
    if (reduced) return
    sweep.current?.stop()
    sweep.current = animate(angle.current, target, {
      ...GLOW_FADE,
      onUpdate: (value) => {
        angle.current = value
        // Written straight to the element: no React render at 60fps.
        node.current?.style.setProperty("--ca", `${value % 360}deg`)
      },
    })
  }

  return (
    <Button
      {...rest}
      press={press}
      initial="rest"
      whileHover={reduced ? undefined : "hover"}
      transition={SPRING_SNAP}
      onMouseEnter={(event: MouseEvent<HTMLButtonElement>) => {
        node.current = event.currentTarget
        turnTo(HOVER_ANGLE)
        onMouseEnter?.(event)
      }}
      onMouseLeave={(event: MouseEvent<HTMLButtonElement>) => {
        turnTo(REST_ANGLE)
        onMouseLeave?.(event)
      }}
      className={cn("w-26 overflow-visible bg-card px-0 text-foreground [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-card", className)}
    >
      <span aria-hidden="true" className={cn(LAYER, "bg-card")} />
      {GRADIENT_LAYERS.map((extra) => (
        <motion.span
          key={extra || "base"}
          aria-hidden="true"
          variants={LAYER_VARIANTS}
          transition={GLOW_FADE}
          className={cn(LAYER, extra)}
          style={{ background: GRADIENT }}
        />
      ))}
      <span aria-hidden="true" className="absolute inset-px rounded-[calc(var(--radius)-1px)] bg-linear-to-b from-card to-background" />
      <span className="pointer-events-none relative text-foreground">{children}</span>
    </Button>
  )
}

// ── ripple ────────────────────────────────────────────────────

const RIPPLE_FROM = { scale: 0.4, opacity: 0.35 }
const RIPPLE_TO = { scale: 4, opacity: 0 }
// A wider button takes longer, so the ripple crosses every size at the same speed: 0.3s at 110px.
const rippleFade = (size: number): Transition => ({ ...GLOW_FADE, duration: Math.min(0.6, Math.max(0.3, (size / 110) * 0.3)) })

interface Ripple {
  x: number
  y: number
  size: number
  key: number
}

function RippleContact({ press = "scale", className, children, onClick, ...rest }: LookProps) {
  const reduced = useReducedMotion()
  const [ripples, setRipples] = useState<Ripple[]>([])
  const next = useRef(0)

  const handleClick: NonNullable<ButtonProps["onClick"]> = (event, details) => {
    if (!reduced) {
      const rect = event.currentTarget.getBoundingClientRect()
      // detail 0: Enter or Space, which has no pointer position. Ripple from the centre.
      const x = event.detail === 0 ? rect.left + rect.width / 2 : event.clientX
      const y = event.detail === 0 ? rect.top + rect.height / 2 : event.clientY
      const side = Math.max(rect.width, rect.height)
      const key = next.current++
      setRipples((list) => [...list, { x: x - rect.left - side / 2, y: y - rect.top - side / 2, size: side, key }])
    }
    return onClick?.(event, details)
  }

  return (
    <Button {...rest} variant="surface" press={press} onClick={handleClick} className={cn("w-full", className)}>
      <span className="pointer-events-none relative z-1 text-foreground">{children}</span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.key}
            initial={RIPPLE_FROM}
            animate={RIPPLE_TO}
            transition={rippleFade(ripple.size)}
            onAnimationComplete={() => setRipples((list) => list.filter((r) => r.key !== ripple.key))}
            className="absolute rounded-full bg-(--ripple)"
            style={{ width: ripple.size, height: ripple.size, top: ripple.y, left: ripple.x }}
          />
        ))}
      </span>
    </Button>
  )
}
