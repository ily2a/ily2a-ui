// JS mirrors of design tokens in src/app/globals.css, for the few places a
// CSS variable or Tailwind class can't reach: Next.js metadata strings, and
// SVG or Motion geometry. Everywhere else, use the role classes and var(--…).
//
// Two layers, like the CSS. AMETHYST and INK are primitives, mirrored in full;
// the rest are roles built from them. Site code imports only the roles.
// src/constants/__tests__/tokens.test.ts fails on any drift from the CSS.

// ─── Colour primitives ───────────────────────────────────────────
export const AMETHYST = {
  50:  '#f6f6f9',
  100: '#eeecf3',
  200: '#dedee8',
  300: '#cbc9da',
  400: '#b2adc7',
  500: '#9c95b6',
  600: '#8479a0',
  700: '#6c6284',
  800: '#5a516c',
  900: '#484257',
  950: '#2e2937',
} as const

export const INK = {
  50:  '#f3f5f6',
  400: '#95abba',
  600: '#5a6874',
  900: '#151a1e',
  925: '#121619',
  950: '#0d1012',
} as const

// The logo's violet
export const VIOLET = '#7b59d7'

// ─── Colour roles ────────────────────────────────────────────────
// --background: the browser theme colour
export const BACKGROUND = INK[950]
// --hero-bg-1…4: the home hero shader's gradient stops (WebGL takes hex, not var())
export const HERO_BG = [AMETHYST[950], AMETHYST[700], AMETHYST[400], AMETHYST[300]] as const
// --hero-door-1…7: the hero's door scene (WebGL), dark to light, violet in the middle
export const HERO_DOOR = [
  INK[950], AMETHYST[950], AMETHYST[700], VIOLET, AMETHYST[400], INK[400], AMETHYST[50],
] as const

// ─── Radius roles (px) ───────────────────────────────────────────
// For geometry worked out in JS.
export const RADII = {
  CHIP:  8,    // --radius-chip: a cursor label
  FIELD: 10,   // --radius-field: a field's SVG outline
  FULL:  9999, // the `full` keyword (rounded-full), as a number Motion can animate
} as const

// ─── Pointer ─────────────────────────────────────────────────────
// A mouse or trackpad; the `mouse:` variant in globals.css is the same test.
export const FINE_POINTER_QUERY = '(any-hover: hover) and (any-pointer: fine)'
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// ─── Breakpoints (px) ────────────────────────────────────────────
// For layout decided in JS. Compare with `<`, like a min-width variant:
// `width < TAB` is "below tab:". All six --breakpoint-* tokens are mirrored.
export const BREAKPOINTS = {
  MOBILE: 600,  // --breakpoint-mobile
  TAB:    730,  // --breakpoint-tab
  MD:     810,  // --breakpoint-md
  DESK:   1088, // --breakpoint-desk
  LG:     1200, // --breakpoint-lg
  XL:     1440, // --breakpoint-xl
} as const
