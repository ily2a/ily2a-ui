import { describe, expect, it } from 'vitest'
import { AMETHYST, BACKGROUND, BREAKPOINTS, HERO_BG, HERO_DOOR, INK, RADII, VIOLET } from '@/constants/tokens'
import { PRIMITIVES, THEME, resolveToken, tokenNames } from './globals-css'

// tokens.ts hand-copies some globals.css values for places CSS can't reach.
// Read the real CSS so a value changed on one side only fails here.

const lower = (value: string) => value.toLowerCase()
const px = (name: string) => Number.parseFloat(resolveToken(name))
// RADII.FIELD ↔ --radius-field, BREAKPOINTS.DESK ↔ --breakpoint-desk
const cssName = (key: string) => key.toLowerCase().replaceAll('_', '-')
// A ramp's steps in the primitives, e.g. ramp('ink') → ['50', '400', …]. Translucent steps aren't ramp steps.
const ramp = (name: string) => tokenNames(PRIMITIVES, `--color-${name}-`).filter((step) => /^\d+$/.test(step))

describe('tokens.ts mirrors globals.css', () => {
  it.each(Object.entries(AMETHYST))('AMETHYST[%s]', (step, hex) => {
    expect(lower(hex)).toBe(lower(resolveToken(`--color-amethyst-${step}`)))
  })

  it.each(Object.entries(INK))('INK[%s]', (step, hex) => {
    expect(lower(hex)).toBe(lower(resolveToken(`--color-ink-${step}`)))
  })

  it('mirrors every amethyst and ink step', () => {
    expect(Object.keys(AMETHYST).sort()).toEqual(ramp('amethyst').sort())
    expect(Object.keys(INK).sort()).toEqual(ramp('ink').sort())
  })

  it('VIOLET', () => {
    expect(lower(VIOLET)).toBe(lower(resolveToken('--color-violet')))
  })

  it.each(HERO_DOOR.map((hex, i) => [i + 1, hex] as const))('HERO_DOOR stop %i', (stop, hex) => {
    expect(lower(hex)).toBe(lower(resolveToken(`--hero-door-${stop}`)))
  })

  it('BACKGROUND', () => {
    expect(lower(BACKGROUND)).toBe(lower(resolveToken('--background')))
  })

  it.each(HERO_BG.map((hex, i) => [i + 1, hex] as const))('HERO_BG stop %i', (stop, hex) => {
    expect(lower(hex)).toBe(lower(resolveToken(`--hero-bg-${stop}`)))
  })

  it.each(Object.entries(RADII).filter(([key]) => key !== 'FULL'))('RADII.%s', (key, value) => {
    expect(value).toBe(px(`--radius-${cssName(key)}`))
  })

  it.each(Object.entries(BREAKPOINTS))('BREAKPOINTS.%s', (key, value) => {
    expect(value).toBe(px(`--breakpoint-${cssName(key)}`))
  })

  // `initial` switches a Tailwind default off; it isn't a breakpoint to mirror.
  it('mirrors every --breakpoint-* token', () => {
    const breakpoints = tokenNames(THEME, '--breakpoint-').filter((name) => THEME.get(`--breakpoint-${name}`) !== 'initial')
    expect(breakpoints.sort()).toEqual(Object.keys(BREAKPOINTS).map(cssName).sort())
  })

  it("switches off Tailwind's default sm and 2xl breakpoints", () => {
    expect(THEME.get('--breakpoint-sm')).toBe('initial')
    expect(THEME.get('--breakpoint-2xl')).toBe('initial')
  })
})
