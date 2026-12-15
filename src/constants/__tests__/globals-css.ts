// Reads the token layers out of src/app/globals.css for tokens.test.ts and
// design-tokens.test.ts. Not a test file itself (vitest runs *.test.ts only).
import { readFileSync } from 'node:fs'
import path from 'node:path'

export const GLOBALS_CSS = readFileSync(path.resolve(process.cwd(), 'src/app/globals.css'), 'utf8')

export const stripCssComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')

interface Block {
  body: string
  start: number
  end: number
}

// Every top-level block whose opening matches, found by matching braces.
function findBlocks(css: string, opening: RegExp): Block[] {
  const blocks: Block[] = []
  for (const match of css.matchAll(new RegExp(opening, 'gm'))) {
    const open = css.indexOf('{', match.index)
    let depth = 0
    for (let i = open; i < css.length; i++) {
      if (css[i] === '{') depth++
      else if (css[i] === '}' && --depth === 0) {
        blocks.push({ body: css.slice(open + 1, i), start: match.index, end: i + 1 })
        break
      }
    }
  }
  return blocks
}

/** Each `--name: value;` in a block body. A name declared twice throws. */
export function declarations(body: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const [, name = '', value = ''] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (map.has(name)) throw new Error(`${name} is declared twice in globals.css`)
    map.set(name, value.trim().replace(/\s+/g, ' '))
  }
  return map
}

const css = stripCssComments(GLOBALS_CSS)
const roots = findBlocks(css, /^:root\s*\{/)
const themes = findBlocks(css, /^@theme inline\s*\{/)
if (roots.length !== 2) throw new Error(`globals.css should have two :root blocks (primitives, roles), found ${roots.length}`)
if (themes.length !== 1) throw new Error(`globals.css should have one @theme inline block, found ${themes.length}`)
const [primitivesBlock, rolesBlock] = roots as [Block, Block]
const themeBlock = themes[0]!

/** Layer 1, the first :root block: raw values, e.g. --color-amethyst-400 → #b2adc7. */
export const PRIMITIVES = declarations(primitivesBlock.body)
/** Layer 2, the second :root block: colour roles (and --radius), e.g. --card → var(--color-ink-900). */
export const ROLES = declarations(rolesBlock.body)
/** Layer 3, the @theme block: e.g. --color-card → var(--card), --radius-card → var(--radius-12). */
export const THEME = declarations(themeBlock.body)
/** globals.css less its comments and token blocks: the rules that use the tokens. */
export const RULES_CSS = [primitivesBlock, rolesBlock, themeBlock]
  .sort((a, b) => b.start - a.start)
  .reduce((rest, block) => rest.slice(0, block.start) + rest.slice(block.end), css)

/** A value that is a single var() and nothing else. */
export const VAR_ONLY = /^var\((--[\w-]+)\)$/

/** A token's raw value, following var() through every layer. */
export function resolveToken(name: string): string {
  const value = THEME.get(name) ?? ROLES.get(name) ?? PRIMITIVES.get(name)
  if (value === undefined) throw new Error(`${name} is not defined in globals.css`)
  const target = VAR_ONLY.exec(value)?.[1]
  return target ? resolveToken(target) : value
}

/** The names under a prefix, without it: tokenNames(THEME, '--radius-') → ['card', 'chip', …]. */
export const tokenNames = (layer: Map<string, string>, prefix: string) =>
  [...layer.keys()].filter((name) => name.startsWith(prefix)).map((name) => name.slice(prefix.length))
