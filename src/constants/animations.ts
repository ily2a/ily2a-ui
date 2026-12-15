// ily2a.net's motion tokens (ily2a-net/src/constants/animations.ts), named by
// job. The docs site reads them from here. A library component can't import
// this file from someone else's app: when the first animated component
// ships, these move into a registry:lib item it depends on.
//
// SPRING_SNAP     — press feedback and text-link fades (control hover is INSTANT)
// SPRING_CURSOR   — custom cursor follow; tight tracking with a hint of ease
// SPRING_ENTRANCE — element entrance (slow, weighted)
// SPRING_NAV      — navbar slide-up entrance

import type { MotionProps, Transition, Variants } from 'motion/react'

export const SPRING_SNAP: Transition     = { type: 'spring', duration: 0.18, bounce: 0 }
export const SPRING_CURSOR               = { damping: 45, stiffness: 1000, mass: 0.35, restDelta: 0.001 }
export const SPRING_ENTRANCE: Transition = { type: 'spring', stiffness: 120, damping: 30, mass: 1 }
export const SPRING_NAV: Transition      = { type: 'spring', stiffness: 120, damping: 20, mass: 1.5 }

// Instant state change: hover/default swaps that shouldn't inherit a spring.
export const INSTANT: Transition = { duration: 0 }

// TextReveal word spring. Damping is looser when the word also scales in.
export const textRevealSpring = (scaled: boolean, delay: number): Transition =>
  ({ type: 'spring', stiffness: 400, damping: scaled ? 30 : 40, mass: 1, delay })
export const TEXT_REVEAL_STAGGER = 0.06 // seconds between words

// A card or section rising into place, and a small glyph popping in.
export const SPRING_RISE: Transition = { type: 'spring', stiffness: 260, damping: 24 }
export const SPRING_POP: Transition  = { type: 'spring', stiffness: 300, damping: 20 }

// ─── Curves ───────────────────────────────────────────────────
// EASE_OUT is the canonical UI-entrance curve (starts fast, settles smoothly).
// CSS mirrors it as --ease-out-strong (globals.css); a test keeps them equal.
// It front-loads hard: 90% of a move lands at ~36% of the duration, so a
// short EASE_OUT tween reads about a third as long as set.
export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]
// The plain cubic ease-out, for moves that must be read (a label roll).
export const EASE_OUT_SOFT: [number, number, number, number] = [0.33, 1, 0.68, 1]
export const EASE_IN: [number, number, number, number] = [0.55, 0, 1, 0.45]
// Programmatic page scroll: longer and softer, because it moves the whole page.
export const EASE_SCROLL: [number, number, number, number] = [0.32, 0.72, 0, 1]
export const SCROLL_DURATION = 0.8 // seconds

// ─── Tweens, named by job (all EASE_OUT unless noted) ─────────
// Form field: the floating label and the outline's notch move together.
export const FIELD_MORPH      = { duration: 0.2,  ease: EASE_OUT }
// Pointer glow: a glass card's glow, a button's edge layers, sweep and ripple.
export const GLOW_FADE        = { duration: 0.3,  ease: EASE_OUT }
// Card hover: the overlay, then the content rising after it, and the image.
export const HOVER_FADE       = { duration: 0.2,  ease: EASE_OUT }
export const HOVER_RISE       = { duration: 0.2,  ease: EASE_OUT, delay: 0.1 }
export const HOVER_IMAGE_FADE = { duration: 0.3,  ease: EASE_OUT }
// Popover (hover card): opens, and closes a little faster.
export const POPOVER_IN       = { duration: 0.2,  ease: EASE_OUT }
export const POPOVER_OUT      = { duration: 0.12, ease: EASE_OUT }
// Contributions: the total counts up; each cell pops in, the first at
// `start`, the rest spread over `span` seconds, a week at a time.
export const COUNT_UP         = { duration: 0.8,  ease: EASE_OUT }
export const CELL_POP         = { duration: 0.25, ease: EASE_OUT }
export const CELL_WAVE        = { start: 0.1, span: 0.5 }
// Device frame after a device switch.
export const DEVICE_SWITCH    = { duration: 0.35, ease: EASE_OUT }
// Home hero background: the canvas fades in to HERO_BG_OPACITY, and its CSS
// placeholder fades out on the first painted frame.
export const HERO_BG_FADE     = { duration: 0.5,  ease: EASE_OUT }
export const HERO_BG_REVEAL   = { duration: 0.24, ease: EASE_OUT }
export const HERO_BG_OPACITY  = 0.5

// Confirmation after a press ("Email me" → "Copied"): a state change, not
// press feedback, so slower than SPRING_SNAP, long enough to be read.
// CONFIRM_SWAP fades the brand edge in; CONFIRM_RING runs out after it;
// CONFIRM_LABEL rolls the label, on the softer curve.
export const CONFIRM_SWAP: Transition  = { duration: 0.45, ease: EASE_OUT }
export const CONFIRM_RING: Transition  = { duration: 0.9,  ease: EASE_OUT }
export const CONFIRM_LABEL: Transition = { duration: 0.6,  ease: EASE_OUT_SOFT }

// Swapping one stroked glyph for another (copy → tick): the old one erases
// along its outline, then the new one draws on as the erase ends.
export const STROKE_ERASE = { duration: 0.22, ease: EASE_IN }
export const STROKE_DRAW  = { duration: 0.32, ease: EASE_OUT, delay: 0.2 }

// ─── Motion distances (px): a 4px scale, like spacing ─────────
// How far an entrance starts from where it lands.
export const SHIFT_8  = 8  // a TextReveal word, a device frame, a hover card's nudge
export const SHIFT_12 = 12 // cards (grid stagger, card hover), Back to top, a label roll
export const SHIFT_16 = 16 // fadeUp sections
export const SHIFT_20 = 20 // a card rising in
// Off the scale on purpose: the navbar starts below the screen's bottom edge.
export const NAV_HIDDEN_Y = 150

// ─── Motion sizes (scale), named by job ───────────────────────
export const PRESS_SCALE        = 0.97 // a pressed button or touch card
export const CURSOR_PRESS_SCALE = 0.96 // the custom cursor while clicking
export const POPOVER_SCALE      = 0.97 // a hover card opens from here
export const DIALOG_SCALE       = 0.98 // a dialog opens from and closes to here
export const CURSOR_LABEL_SCALE = 0.25 // the cursor's label pops from a quarter
export const CELL_SCALE         = 0.6  // each contribution cell pops in from here
export const FIELD_LABEL_SCALE  = 0.8  // a floated field label; the outline's notch measures it too
// A tap ripple: grows from 0.4× to 4× while it fades out.
export const RIPPLE_FROM = { scale: 0.4, opacity: 0.35 }
export const RIPPLE_TO   = { scale: 4,   opacity: 0 }

// ─── Motion opacities, named by job ───────────────────────────
export const LINK_HOVER_OPACITY   = 0.75 // a text link's label under the pointer
export const CONFIRM_RING_OPACITY = 0.7  // the "Copied" ring as it starts to run out

// ─── Motion blur (filter keyframes; px, since Motion interpolates the string) ──
export const BLUR_SOFT   = 'blur(4px)' // a label or cursor tag swapping in/out
export const BLUR_REVEAL = 'blur(6px)' // a TextReveal word before it lands
export const BLUR_CLEAR  = 'blur(0px)'

// Button hover micro-lift. Kept as `{ y }` (a Motion value channel), not a
// `transform` string, which would override concurrent scale/y/x channels.
export const HOVER_LIFT = { y: -1 }

// Scroll-entrance trigger: play once, when the element is 80px inside the viewport.
export const VIEWPORT_ONCE = { once: true, margin: '-80px' } as const

// Grid stagger for card lists entering on scroll: parent on the grid, child on each card.
export const STAGGER_PARENT: Variants = {
  hidden: { opacity: 1 },
  show:   { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
}
export const STAGGER_CHILD: Variants = {
  hidden: { opacity: 0, y: SHIFT_12 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
}

// Scroll-triggered section entrance; pass a delay (seconds) for staggered children.
export const fadeUp = (delay = 0): MotionProps => ({
  initial:     { opacity: 0, y: SHIFT_16 },
  whileInView: { opacity: 1, y: 0 },
  viewport:    VIEWPORT_ONCE,
  transition:  { ...SPRING_RISE, delay },
})
