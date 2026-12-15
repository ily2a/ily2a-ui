"use client"

import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { motion, type MotionProps, type Transition } from "motion/react"
import {
  createElement,
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"

const SPRING_SNAP: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const INSTANT: Transition = { duration: 0 }
const PRESS_SCALE = 0.97
const HOVER_LIFT = { y: -1 }
// `out: true`: leaving the hover or press uses these too, not the caller's
// `transition` (often a delayed entrance).
const HOVER_OUT: Transition = { ...INSTANT, out: true }
const TAP_OUT: Transition = { ...SPRING_SNAP, out: true }
const SCALE_TAP = { scale: PRESS_SCALE }

const sizes = {
  pill: "h-11 px-4",
  icon: "size-11",
  nav: "h-11 w-26",
  full: "h-11 w-full px-4",
} as const

// The five stops run light to dark and back, so sliding the 200%-wide
// gradient sweeps the dark end under the label. Mouse or trackpad only:
// touch browsers keep :hover on the last tapped element.
const SWEEP = [
  "bg-[linear-gradient(to_right,var(--sweep-button-1)_0%,var(--sweep-button-2)_20%,var(--sweep-button-3)_40%,var(--sweep-button-4)_70%,var(--sweep-button-5)_100%,var(--sweep-button-4)_130%,var(--sweep-button-3)_160%,var(--sweep-button-2)_180%,var(--sweep-button-1)_200%)]",
  "bg-size-[200%_100%] bg-position-[0%_0%] text-primary-foreground",
  "transition-[background-position,color] duration-[220ms,160ms] ease-[cubic-bezier(0.23,1,0.32,1)]",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-position-[100%_0%]",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-(--on-sweep-button-hover)",
  "active:text-primary-foreground",
].join(" ")

const variants = {
  primary: "bg-primary text-primary-foreground",
  dark: "bg-(--spotlight-button-dark) text-(--on-spotlight-button-dark)",
  cta: "bg-linear-to-b from-(--cta-1) to-(--cta-2) text-primary-foreground",
  // The hover border is CSS, not Motion, which would leave the old theme's colour behind when the theme changes mid-hover.
  glass: "border border-(--glass-border) bg-(--surface-blur) text-foreground backdrop-blur-md [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:border-(--border-hover)",
  surface: "border border-(--glass-border) bg-card text-card-foreground",
  "back-to-top": "bg-(--back-to-top) text-(--on-back-to-top)",
  sweep: SWEEP,
  ghost: "border",
  close: "border-2",
} as const

export type ButtonVariant = keyof typeof variants
export type ButtonSize = keyof typeof sizes
export type ButtonState = "default" | "hover" | "pressed"
/** scale: shrinks while pressed. lift: rises 1px on hover; a press drops it with a mouse and scales on touch. */
export type ButtonPress = "scale" | "lift" | "none"

const defaultPress: Record<ButtonVariant, ButtonPress> = {
  primary: "scale",
  dark: "scale",
  cta: "lift",
  glass: "lift",
  surface: "scale",
  "back-to-top": "scale",
  sweep: "none",
  ghost: "none",
  close: "none",
}

const CTA_GLOW = "0 10px 30px -10px var(--brand-glow-strong), inset 0 0 0 1px var(--spotlight)"
const CTA_PRESSED = [
  "inset 0 0 0 1px var(--primary)",
  "inset 0 3px 6px var(--primary)",
  "inset 0 -3px 6px var(--primary)",
  "inset 3px 0 6px var(--primary)",
  "inset -3px 0 6px var(--primary)",
].join(", ")
const ICON_PRESSED = [
  "inset -4px 0 4px var(--icon-button-shade)",
  "inset 4px 0 4px var(--icon-button-shade)",
  "inset 0 -4px 4px var(--icon-button-shade)",
  "inset 0 4px 4px var(--icon-button-shade)",
].join(", ")
const CLOSE_PRESSED = "inset 0 -3px 3px var(--close-button-shade), inset 0 2px 3px var(--close-button-shade)"

interface StateStyle {
  color: string
  [property: string]: string
}

// Motion can't animate `transparent`, hence --color-clear.
const states: Partial<Record<ButtonVariant, Record<ButtonState, StateStyle>>> = {
  ghost: {
    default: { borderColor: "var(--color-clear)", backgroundColor: "var(--color-clear)", color: "var(--on-icon-button)", boxShadow: "none" },
    hover: { borderColor: "var(--icon-button-border-hover)", backgroundColor: "var(--color-clear)", color: "var(--on-icon-button-hover)", boxShadow: "none" },
    pressed: { borderColor: "var(--icon-button-border-pressed)", backgroundColor: "var(--card)", color: "var(--on-icon-button-pressed)", boxShadow: ICON_PRESSED },
  },
  close: {
    default: { backgroundColor: "var(--close-button)", borderColor: "var(--close-button-border)", boxShadow: "none", color: "var(--on-close-button)" },
    hover: { backgroundColor: "var(--close-button-hover)", borderColor: "var(--close-button-border-hover)", boxShadow: "none", color: "var(--on-close-button-hover)" },
    pressed: { backgroundColor: "var(--close-button-pressed)", borderColor: "var(--close-button-border-pressed)", boxShadow: CLOSE_PRESSED, color: "var(--on-close-button-pressed)" },
  },
}

const SPOTLIGHT: CSSProperties = {
  background: "radial-gradient(circle 80px at var(--mx, 50%) var(--my, 50%), var(--spotlight), var(--color-clear))",
}

// Motion fires hover only for a mouse, trackpad or pen. After a tap the button
// goes back to `hover` only while a real hover is in progress, so touch
// screens never stick in the hover style.
function useButtonState() {
  const [state, setState] = useState<ButtonState>("default")
  const hovering = useRef(false)
  const handlers = {
    onHoverStart: () => { hovering.current = true; setState("hover") },
    onHoverEnd: () => { hovering.current = false; setState("default") },
    onTapStart: () => setState("pressed"),
    onTap: () => setState(hovering.current ? "hover" : "default"),
    onTapCancel: () => setState("default"),
  }
  return { state, handlers }
}

const FINE_POINTER = "(any-hover: hover) and (any-pointer: fine)"

function useIsTouch() {
  return !useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(FINE_POINTER)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(FINE_POINTER).matches,
    () => true,
  )
}

// Writes the pointer's position as --mx / --my, once a frame at most. The rect
// is cached, so the frame callback never forces a layout read.
function useSpotlight() {
  const node = useRef<HTMLElement | null>(null)
  const rect = useRef<DOMRect | null>(null)
  const frame = useRef(0)
  const cleanup = useRef<(() => void) | null>(null)

  const ref = useCallback((el: HTMLElement | null) => {
    cleanup.current?.()
    cleanup.current = null
    node.current = el
    if (!el) return
    const measure = () => { rect.current = el.getBoundingClientRect() }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    cleanup.current = () => {
      observer.disconnect()
      window.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
      if (frame.current) { cancelAnimationFrame(frame.current); frame.current = 0 }
    }
  }, [])

  const onMouseMove = useCallback((event: MouseEvent) => {
    if (frame.current) return
    const { clientX, clientY } = event
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const el = node.current
      const box = rect.current
      if (!el || !box) return
      el.style.setProperty("--mx", `${clientX - box.left}px`)
      el.style.setProperty("--my", `${clientY - box.top}px`)
    })
  }, [])

  return { ref, onMouseMove }
}

const motionTags = new Map<ElementType, ElementType>()
function motionTag(type: ElementType): ElementType {
  let tag = motionTags.get(type)
  if (!tag) {
    tag = motion.create(type as "button") as ElementType
    motionTags.set(type, tag)
  }
  return tag
}

// An element passed from a server component, like render={<a href="…" />}
// on a server page, reaches the client as a lazy wrapper. React unwraps it
// this way itself: _init returns the element, or throws to suspend.
const LAZY = Symbol.for("react.lazy")
interface LazyElement {
  $$typeof: symbol
  _payload: unknown
  _init: (payload: unknown) => unknown
}
function unwrap(node: ReactElement<Record<string, unknown>> | undefined) {
  let value: unknown = node
  while ((value as LazyElement | undefined)?.$$typeof === LAZY) {
    const lazy = value as LazyElement
    value = lazy._init(lazy._payload)
  }
  return value as ReactElement<Record<string, unknown>> | undefined
}

const MOTION_KEYS = [
  "initial", "animate", "exit", "transition", "variants", "custom",
  "whileHover", "whileTap", "whileFocus", "whileInView", "viewport",
  "onAnimationStart", "onAnimationComplete",
] as const satisfies readonly (keyof MotionProps)[]
type ButtonMotionProps = Pick<MotionProps, (typeof MOTION_KEYS)[number]>

export interface ButtonRenderState {
  state: ButtonState
  /** The icon colour for this state (ghost and close), else currentColor. */
  color: string
  /** The transition the colours use: instant, or the snap on press. */
  transition: Transition
}

export type ButtonProps = Omit<
  ComponentProps<typeof ButtonPrimitive>,
  "children" | "render" | "className" | keyof ButtonMotionProps
> &
  ButtonMotionProps & {
    variant?: ButtonVariant
    size?: ButtonSize
    press?: ButtonPress
    /** A radial glow that follows the cursor. */
    spotlight?: boolean
    /** The element to render, like `<a href="…" />` or a router link. */
    render?: ReactElement<Record<string, unknown>>
    className?: string
    children?: ReactNode | ((state: ButtonRenderState) => ReactNode)
  }

export function Button({
  variant = "primary",
  size = "pill",
  press = defaultPress[variant],
  spotlight = false,
  render: renderProp,
  className,
  children,
  ...rest
}: ButtonProps) {
  const render = unwrap(renderProp)
  const { state, handlers } = useButtonState()
  const isTouch = useIsTouch()
  const glow = useSpotlight()

  const own: Record<string, unknown> = {}
  const primitive: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(rest)) {
    ;((MOTION_KEYS as readonly string[]).includes(key) ? own : primitive)[key] = value
  }
  const caller = { ...own }

  const table = states[variant]
  let renderState: ButtonRenderState = { state: "default", color: "currentColor", transition: INSTANT }
  if (table) {
    const { color, ...animate } = table[state]
    const transition = state === "pressed" ? SPRING_SNAP : INSTANT
    renderState = { state, color, transition }
    Object.assign(own, handlers, { animate: { ...animate, color }, transition }, caller)
  }

  if (press === "scale") {
    own.whileTap ??= SCALE_TAP
    own.transition ??= SPRING_SNAP
  } else if (press === "lift") {
    own.whileHover ??= {
      ...HOVER_LIFT,
      transition: HOVER_OUT,
    }
    const tap = (caller.whileTap as Record<string, unknown> | undefined) ??
      (variant === "cta" ? { y: 0, boxShadow: CTA_PRESSED } : isTouch ? SCALE_TAP : { y: 0 })
    own.whileTap = "transition" in tap ? tap : { ...tap, transition: TAP_OUT }
  }

  const style: CSSProperties = { ...(variant === "cta" && { boxShadow: CTA_GLOW }) }
  // motionTag caches one Motion component per element type, so the element
  // keeps its identity across renders.
  const element = createElement(motionTag((render?.type as ElementType | undefined) ?? "button"), {
    ...render?.props,
    ...own,
    style: { ...style, ...(render?.props.style as CSSProperties | undefined) },
    ...(spotlight && { ref: glow.ref, onMouseMove: glow.onMouseMove }),
  })

  const content = typeof children === "function" ? children(renderState) : children

  return (
    <ButtonPrimitive
      {...primitive}
      render={element}
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center gap-2 overflow-hidden rounded-lg",
        "text-base leading-[1.2] font-bold tracking-[-0.01em] whitespace-nowrap no-underline",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        sizes[size],
        variants[variant],
        variant === "close" && "p-1.5",
        className,
      )}
    >
      {spotlight && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={SPOTLIGHT} />}
      {spotlight ? <span className="relative inline-flex items-center gap-2">{content}</span> : content}
    </ButtonPrimitive>
  )
}
