// JS mirror of the one design token CSS can't deliver: Next.js metadata takes a
// string, not a var(). Everywhere else, use the role classes and var(--…).
// src/constants/__tests__/tokens.test.ts fails if it drifts from globals.css.

/** --background: the browser theme colour. */
export const BACKGROUND = '#0d1012'
