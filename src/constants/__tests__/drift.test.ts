import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// The library and the portfolio (ily2a.net) share their token names, type classes
// and values. This fails when one side changes alone. Run it by itself with
// `npm run drift`. It reads the portfolio's folder beside this one, and skips
// where that isn't there (CI, Vercel, anyone else's clone). The portfolio has
// the same check.

const HERE = path.resolve(process.cwd(), 'src/app/globals.css')
const THERE = path.resolve(process.cwd(), '../ily2a-net/src/app/globals.css')

// Different on purpose.
const MAY_DIFFER = new Set(['--font-sans']) // the library adds system fallbacks
// New usages, not drift: names only the library has, each pointing at a value the
// portfolio has too. They're shadcn's, the docs site's, and those of components the
// portfolio doesn't have.
const LIBRARY_ONLY = new Set([
  'card-foreground', 'popover', 'popover-foreground', 'secondary', 'secondary-foreground',
  'muted', 'text-subtle', 'accent', 'accent-foreground', 'border', 'input',
  'on-scrim', 'close-button-shade', 'on-sweep-button', 'on-sweep-button-hover', 'on-destructive',
  'item-highlight', 'slider-track', 'checkerboard', 'skeleton', 'skeleton-shine', 'avatar', 'calendar-range', 'carousel-marker',
  'message', 'attachment', 'trace-line', 'diff-added', 'diff-added-mark', 'diff-removed', 'diff-removed-mark',
  'hero-bg-1', 'hero-bg-2', 'hero-bg-3', 'hero-bg-4',
  'code-text', 'code-muted', 'code-comment', 'code-keyword', 'code-string', 'code-function', 'code-constant',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
].map((role) => `--color-${role}`).concat('--radius-sm', '--radius-md', '--radius-lg', '--radius-xl'))

function read(file: string) {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const clean = (value = '') => value.trim().replace(/\s+/g, ' ')
  // The token blocks end where the base layer begins.
  const blocks = css.slice(0, css.indexOf('@layer base'))
  const tokens = new Map([...blocks.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name = '', value]) => [name, clean(value)]))
  const classes = new Map([...css.matchAll(/^\.([\w-]+)\s*\{\s*(@apply [^}]*)\}/gm)].map(([, name = '', body]) => [name, clean(body)]))
  // A token's raw value: the two files reach it through different layers.
  const resolve = (value: string): string =>
    value.replace(/var\((--[\w-]+)\)/g, (whole, name: string) => (tokens.has(name) ? resolve(tokens.get(name)!) : whole))
  return { tokens, classes, value: (name: string) => resolve(tokens.get(name)!).toLowerCase() }
}

describe.skipIf(!existsSync(THERE))('no drift from the portfolio', () => {
  const here = read(HERE)
  const there = existsSync(THERE) ? read(THERE) : here

  it('shared tokens have the same value', () => {
    const shared = [...here.tokens.keys()].filter((name) => there.tokens.has(name) && !MAY_DIFFER.has(name))
    expect(shared.length, 'the files no longer share their names').toBeGreaterThan(100)
    const drift = shared
      .filter((name) => here.value(name) !== there.value(name))
      .map((name) => `${name}: ${here.value(name)} here, ${there.value(name)} in the portfolio`)
    expect(drift).toEqual([])
  })

  it('shared type classes are the same', () => {
    const shared = [...here.classes.keys()].filter((name) => there.classes.has(name))
    expect(shared.length, 'the files no longer share their classes').toBeGreaterThan(10)
    const drift = shared
      .filter((name) => here.classes.get(name) !== there.classes.get(name))
      .map((name) => `.${name}: ${here.classes.get(name)} here, ${there.classes.get(name)} in the portfolio`)
    expect(drift).toEqual([])
  })

  // A token renamed, removed or added on one side only. The portfolio may have
  // more: a token is copied here when something needs it.
  it('every other token here is in the portfolio too', () => {
    const exposed = (name: string) => here.tokens.has(`--color-${name.slice(2)}`) || name === '--radius'
    const extra = [...here.tokens.keys()].filter((name) => !there.tokens.has(name) && !LIBRARY_ONLY.has(name) && !exposed(name))
    expect(extra, 'add it to the portfolio, or to LIBRARY_ONLY if it belongs only here').toEqual([])
  })

  it('every type class here is in the portfolio too', () => {
    expect([...here.classes.keys()].filter((name) => !there.classes.has(name))).toEqual([])
  })
})
