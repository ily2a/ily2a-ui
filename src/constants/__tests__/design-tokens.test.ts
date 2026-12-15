import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { EASE_OUT } from '@/constants/animations'
import { GLOBALS_CSS, PRIMITIVES, ROLES, RULES_CSS, THEME, VAR_ONLY, tokenNames } from './globals-css'

// The token rules in globals.css's header, checked against the real sources:
// primitives hold raw values, roles point at them, @theme exposes the roles,
// and the docs site reads roles only. Library components (src/registry) have
// their own, stricter rules in src/__tests__/registry.test.ts.

const RAW_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\(/gi
const target = (value: string | undefined) => (value ? VAR_ONLY.exec(value)?.[1] : undefined)

const COLOR_PRIMITIVES = tokenNames(PRIMITIVES, '--color-')
const COLOR_ROLES = [...ROLES.keys()].filter((name) => name !== '--radius')
// shadcn's corner steps, which follow --radius as in any shadcn app.
const RADIUS_STEPS = new Set(['sm', 'md', 'lg', 'xl'])

describe('primitives: the first :root block', () => {
  it('hold raw colours, radii and blurs only', () => {
    for (const [name, value] of PRIMITIVES) {
      if (name.startsWith('--color-')) expect(value, name).toMatch(/^(?:#[0-9a-f]{6}|rgba\(\d+, \d+, \d+, (?:0|1)?\.\d+\))$/i)
      else if (/^--(?:radius|blur)-\d+$/.test(name)) expect(value, name).toBe(`${name.split('-').at(-1)}px`)
      else expect.fail(`${name} is not a colour, radius or blur primitive`)
    }
  })

  it('name translucent steps by their alpha', () => {
    for (const [name, value] of PRIMITIVES) {
      const alpha = /-(\d+)$/.exec(name)?.[1]
      if (!value.startsWith('rgba') || !alpha) continue
      expect(Number(/([\d.]+)\)$/.exec(value)?.[1]), name).toBeCloseTo(Number(alpha) / 100)
    }
  })

  it('hold no value twice', () => {
    const seen = new Map<string, string>()
    for (const [name, value] of PRIMITIVES) {
      const key = `${name.split('-')[2]}:${value.toLowerCase()}`
      expect(seen.get(key), `${name} repeats ${seen.get(key)}`).toBeUndefined()
      seen.set(key, name)
    }
  })

  it('are each used by a role', () => {
    const used = new Set([...ROLES.values(), ...THEME.values()].map(target))
    expect([...PRIMITIVES.keys()].filter((name) => !used.has(name))).toEqual([])
  })
})

describe('colour roles: the second :root block', () => {
  it('each point at exactly one colour primitive', () => {
    for (const name of COLOR_ROLES) {
      const to = target(ROLES.get(name))
      expect(to && COLOR_PRIMITIVES.includes(to.slice('--color-'.length)), `${name}: ${ROLES.get(name)}`).toBe(true)
    }
  })

  it("include shadcn's whole contract", () => {
    const contract = [
      'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
      'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground',
      'accent', 'accent-foreground', 'destructive', 'border', 'input', 'ring',
    ]
    expect(contract.filter((name) => !ROLES.has(`--${name}`))).toEqual([])
  })

  it('set --radius in px', () => {
    expect(ROLES.get('--radius')).toMatch(/^\d+px$/)
  })
})

describe('@theme inline', () => {
  it('exposes every colour role as --color-<role>: var(--<role>), and nothing else', () => {
    const exposed = tokenNames(THEME, '--color-').filter((name) => name !== 'clear')
    for (const name of exposed) expect(THEME.get(`--color-${name}`), name).toBe(`var(--${name})`)
    expect(exposed.sort()).toEqual(COLOR_ROLES.map((name) => name.slice(2)).sort())
  })

  it('clear is the one colour keyword: see-through, in a form Motion can animate', () => {
    expect(THEME.get('--color-clear')).toBe('rgba(0, 0, 0, 0)')
  })

  it('points each radius role at a radius primitive; the shadcn steps follow --radius', () => {
    for (const name of tokenNames(THEME, '--radius-')) {
      const value = THEME.get(`--radius-${name}`)!
      if (RADIUS_STEPS.has(name)) expect(value, name).toMatch(/var\(--radius\)/)
      else expect(PRIMITIVES.has(target(value) ?? ''), `--radius-${name}: ${value}`).toBe(true)
    }
  })

  it('points each blur role at a blur primitive', () => {
    for (const name of tokenNames(THEME, '--blur-')) {
      expect(PRIMITIVES.has(target(THEME.get(`--blur-${name}`)) ?? ''), name).toBe(true)
    }
  })

  it('builds shadows from colour roles, never raw colours or primitives', () => {
    for (const name of tokenNames(THEME, '--shadow-')) {
      const value = THEME.get(`--shadow-${name}`)!
      expect(value.match(RAW_COLOR), name).toBeNull()
      for (const [, used = ''] of value.matchAll(/var\((--[\w-]+)\)/g)) {
        expect(THEME.has(used) && used.startsWith('--color-'), `${name} reads ${used}`).toBe(true)
      }
    }
  })

  it('holds no other colour', () => {
    for (const [name, value] of THEME) {
      if (name.startsWith('--color-')) continue
      expect(value.match(RAW_COLOR), name).toBeNull()
    }
  })

  it('mirrors EASE_OUT as --ease-out-strong', () => {
    expect(THEME.get('--ease-out-strong')).toBe(`cubic-bezier(${EASE_OUT.join(', ')})`)
  })
})

describe('the docs site reads roles only', () => {
  const SRC = path.resolve(process.cwd(), 'src')
  const filesIn = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? filesIn(path.join(dir, entry.name)) : [path.join(dir, entry.name)])
  // Site code: scripts outside the registry (its own test), the tests, and the JS mirror.
  const site = filesIn(SRC)
    .map((file) => path.relative(SRC, file).replaceAll('\\', '/'))
    .filter((file) => /\.[cm]?[jt]sx?$/.test(file) && !file.startsWith('registry/') && !file.includes('__tests__/') && file !== 'constants/tokens.ts')
    .map((file) => ({ file, text: readFileSync(path.join(SRC, file), 'utf8') }))

  it('writes no raw colour', () => {
    for (const { file, text } of site) expect(text.match(RAW_COLOR), file).toBeNull()
    expect(RULES_CSS.match(RAW_COLOR)).toBeNull()
  })

  it('never reads a primitive', () => {
    const primitive = /--(?:color-(?:amethyst|ink|red|green|black|white)|radius-\d|blur-\d)/
    for (const { file, text } of site) expect(text.match(primitive), file).toBeNull()
    expect(RULES_CSS.match(primitive)).toBeNull()
    for (const { file, text } of site) expect(text.match(/\b(?:AMETHYST|INK)\b/), file).toBeNull()
  })

  it('keeps the header that explains the layers', () => {
    expect(GLOBALS_CSS).toContain('DESIGN TOKENS')
  })
})
