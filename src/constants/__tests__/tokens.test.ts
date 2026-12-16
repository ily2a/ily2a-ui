import { describe, expect, it } from 'vitest'
import { BACKGROUND } from '@/constants/tokens'
import { THEME, resolveToken } from './globals-css'

describe('tokens.ts mirrors globals.css', () => {
  it('BACKGROUND', () => {
    expect(BACKGROUND.toLowerCase()).toBe(resolveToken('--background').toLowerCase())
  })
})

describe('breakpoints', () => {
  it("switch off Tailwind's default sm and 2xl", () => {
    expect(THEME.get('--breakpoint-sm')).toBe('initial')
    expect(THEME.get('--breakpoint-2xl')).toBe('initial')
  })
})
