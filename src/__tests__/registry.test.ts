import { existsSync, readFileSync, readdirSync, statSync } from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

// Rules for what `shadcn build` publishes. Each one guards something that only
// breaks in someone else's app, after `npx shadcn add`, where we'd never see it.

type RegistryFile = { path: string; type: string; target?: string }
type RegistryItem = { name: string; type: string; files?: RegistryFile[]; dependencies?: string[]; registryDependencies?: string[]; css?: Record<string, unknown> }

const ROOT = process.cwd()
const REGISTRY_DIR = path.join(ROOT, 'src', 'registry')
const registry = JSON.parse(readFileSync(path.join(ROOT, 'registry.json'), 'utf8')) as { items: RegistryItem[] }

/** Every source file under src/registry, tests excluded, as repo-relative posix paths. */
function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap(entry => {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) return entry === '__tests__' ? [] : sourceFiles(full)
    return /\.(tsx?|css)$/.test(entry) ? [path.relative(ROOT, full).split(path.sep).join('/')] : []
  })
}

/** `motion/react` → `motion`, `@ui-sdk/react/dialog` → `@ui-sdk/react`. */
function packageName(specifier: string) {
  const parts = specifier.split('/')
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]!
}

/** Drop a version range: `motion@^15` → `motion`, `@ui-sdk/react@0.1.0` → `@ui-sdk/react`. */
function withoutVersion(dependency: string) {
  const at = dependency.lastIndexOf('@')
  return at > 0 ? dependency.slice(0, at) : dependency
}

// Every app has these, so items never list them.
const PROVIDED = new Set(['react', 'react-dom'])

// The rules a new Next.js app turns on: its eslint.config.mjs spreads these two, in this order.
const { default: nextVitals } = await import('eslint-config-next/core-web-vitals')
const { default: nextTs } = await import('eslint-config-next/typescript')
const NEXT_RULES = Object.assign({}, ...[...nextVitals, ...nextTs].map(config => config.rules))

const files = registry.items.flatMap(item => (item.files ?? []).map(file => ({ item, file })))

describe('registry.json', () => {
  it('gives every item a unique name and at least one file', () => {
    const names = registry.items.map(item => item.name)
    expect(new Set(names).size).toBe(names.length)
    for (const item of registry.items) expect(item.files?.length, item.name).toBeGreaterThan(0)
  })

  it('points every file at a real file under src/registry', () => {
    for (const { item, file } of files) {
      expect(file.path.startsWith('src/registry/'), `${item.name}: ${file.path}`).toBe(true)
      expect(existsSync(path.join(ROOT, file.path)), `${item.name}: ${file.path} is missing`).toBe(true)
    }
  })

  it('leaves no file under src/registry out of an item', () => {
    const listed = new Set(files.map(({ file }) => file.path))
    const orphans = sourceFiles(REGISTRY_DIR).filter(file => !listed.has(file))
    expect(orphans).toEqual([])
  })
})

// The previews move on globals.css, an installed component on its item's css.
describe('keyframes', () => {
  type Steps = Record<string, Record<string, string>>
  const site = readFileSync(path.join(ROOT, 'src', 'app', 'globals.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const onSite = (name: string): Steps | undefined => {
    const body = new RegExp(`@keyframes ${name} \\{((?:[^{}]*\\{[^}]*\\})*)\\s*\\}`).exec(site)?.[1]
    if (body === undefined) return undefined
    return Object.fromEntries([...body.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, step, rules]) => [
      step!.trim(),
      Object.fromEntries(rules!.split(';').filter(rule => rule.trim()).map(rule => [rule.slice(0, rule.indexOf(':')).trim(), rule.slice(rule.indexOf(':') + 1).trim()])),
    ]))
  }
  const installed = registry.items.flatMap(item => Object.entries(item.css ?? {}).flatMap(([rule, steps]) => {
    const name = /^@keyframes (.+)$/.exec(rule)?.[1]
    return name ? [{ item: item.name, name, steps: steps as Steps }] : []
  }))

  it.each(installed)('$item: $name moves here as it does once installed', ({ name, steps }) => {
    expect(onSite(name)).toEqual(steps)
  })
})

// shadcn adds UI SDK's layer below Tailwind's, where a popup loses its padding.
describe('docs pages', () => {
  const pages = path.join(ROOT, 'src', 'app', 'docs', 'components')
  const sections = readdirSync(pages, { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.tsx'))
    .flatMap(file => readFileSync(path.join(pages, file), 'utf8').split(/<Item(?:Page|Section)\b/).slice(1))

  it('tell people to move the layer for every item that adds it', () => {
    const adds = registry.items.filter(item => Object.keys(item.css ?? {}).some(rule => rule.includes('layer.css')))
    expect(adds.length).toBeGreaterThan(0)
    const silent = adds.filter(({ name }) => !sections.some(text => text.includes(`name="${name}"`) && /^\s+popup\s*$/m.test(text)))
    expect(silent.map(item => item.name)).toEqual([])
  })

  // Next.js can't pass a function from a server file, so a sample pasted without it is an error page.
  it('start a sample with "use client" when it passes a function or keeps state', () => {
    const samples = sections.flatMap(text => {
      const sample = /\busage=\{`([\s\S]*?[^\\])`\}/.exec(text)?.[1]
      return sample ? [{ name: /\bname="([^"]+)"/.exec(text)?.[1], sample }] : []
    })
    expect(samples.length).toBeGreaterThan(40)
    const server = samples.filter(({ sample }) => /=\{(?:async )?(?:\([^)]*\)|\w+) =>|\buse[A-Z]\w*\(/.test(sample) && !sample.startsWith('"use client"'))
    expect(server.map(({ name }) => name)).toEqual([])
  })

  // A sample can link to /settings, but a live example that does sends people to a 404.
  it('link a live example to a page there is', () => {
    const app = path.join(ROOT, 'src', 'app')
    const live = [app, path.join(ROOT, 'src', 'components')]
      .flatMap(dir => readdirSync(dir, { recursive: true, encoding: 'utf8' }).map(file => path.join(dir, file)))
      .filter(file => file.endsWith('.tsx'))
      .flatMap(file => [...readFileSync(file, 'utf8').replace(/`[^`]*`/g, '').matchAll(/\bhref="(\/[^"#]*)/g)].map(match => match[1]!))
    expect(live.length).toBeGreaterThan(5)
    // A docs page's Markdown (/docs/x.md) is that page, rewritten to src/app/md.
    const there = (href: string) =>
      href.endsWith('.md') ? existsSync(path.join(app, href.slice(0, -3), 'page.tsx')) : ['page.tsx', 'route.ts'].some(file => existsSync(path.join(app, href, file)))
    expect(live.filter(href => !there(href))).toEqual([])
  })
})

describe.each(files.filter(({ file }) => existsSync(path.join(ROOT, file.path))))('$file.path', ({ item, file }) => {
  const source = readFileSync(path.join(ROOT, file.path), 'utf8')

  it('waits for a mouse or a trackpad before a hover colour', () => {
    // A tap can leave :hover stuck on a touch screen. hover:z-10 only lifts a stacked edge.
    const tokens = source.match(/[^\s"'`]+/g) ?? []
    const bare = tokens.filter(token => /(?:^|:)(?:group-)?hover:/.test(token) && !token.includes('any-hover:hover') && !token.endsWith('hover:z-10') && token !== 'hover:')
    expect(bare).toEqual([])
  })

  it('writes data-[selected]:, not data-selected:', () => {
    // shadcn/tailwind.css redefines these names as its own variants in every app
    // it sets up. Its data-selected only matches ="true"; UI SDK writes "".
    const named = source.match(/\bdata-(?:selected|open|closed|checked|unchecked|active|disabled|horizontal|vertical)(?:\/[\w-]+)?:[^\s"'`]+/g) ?? []
    expect(named).toEqual([])
  })

  it('reads a state from its own part, not from in-data-[…]', () => {
    // in-* matches any ancestor, and a dialog, drawer or panel around the item carries data-open too (a Combobox's
    // arrow turned in an open Dialog). Name a group on the part instead: group/arrow, group-data-[open]/arrow:.
    const any = source.match(/\bin-data-\[(?:open|closed|checked|unchecked|selected|pressed|expanded|active|highlighted|disabled)\]:/g) ?? []
    expect(any).toEqual([])
  })

  it('uses shadcn colour variables, never raw colours', () => {
    // bg-primary, text-muted-foreground, var(--ring)… pick up the installing app's theme.
    const raw = source.match(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(/gi) ?? []
    expect(raw).toEqual([])
  })

  it('lists every npm package it imports in the item’s dependencies', () => {
    const specifiers = [...source.matchAll(/(?:from\s+|import\s+|import\()["']([^"']+)["']/g)].map(match => match[1]!)
    const packages = new Set(
      specifiers.filter(spec => !spec.startsWith('.') && !spec.startsWith('@/')).map(packageName).filter(name => !PROVIDED.has(name)),
    )
    const declared = new Set((item.dependencies ?? []).map(withoutVersion))
    expect([...packages].filter(name => !declared.has(name))).toEqual([])
  })

  it('lists every ily2a component it imports in the item’s registryDependencies', () => {
    const imported = [...source.matchAll(/from\s+["']@\/components\/ily2a\/([\w-]+)["']/g)].map(match => `@ily2a/${match[1]}`)
    expect(imported.filter(name => !item.registryDependencies?.includes(name))).toEqual([])
  })

  // A disable comment for a rule the app leaves off warns there as unused.
  // Turn the rule off for the file in eslint.config.ts instead.
  it('disables only rules a new Next.js app turns on', () => {
    const disabled = [...source.matchAll(/eslint-disable(?:-next-line|-line)?[ \t]+([^\n*]+?)(?=[ \t]+--|[ \t]*\*\/|[ \t]*$)/gm)].flatMap(match => match[1]!.split(',').map(rule => rule.trim()))
    expect(disabled.filter(rule => [undefined, 0, 'off'].includes([NEXT_RULES[rule]].flat()[0]))).toEqual([])
  })

  // Windows High Contrast drops box-shadows, so a ring alone leaves no focus.
  // outline-hidden beside it draws an outline there, and only there.
  it('keeps every focus ring visible in High Contrast', () => {
    const rings = [...source.matchAll(/(?<=[\s"'`])([^\s"'`]*focus[^\s"'`]*?):ring-\d/g)].map(match => match[1]!)
    expect(rings.filter(variant => !source.includes(`${variant}:outline-hidden`))).toEqual([])
  })

  // In Tailwind 4, outline-none empties the style outline-2 reads: the focus outline never shows.
  it('never hides its own focus outline with outline-none', () => {
    const both = source.split('\n').filter(line => /(?<=[\s"'`])outline-(?:none|hidden)(?=[\s"'`])/.test(line) && /focus[^\s"'`]*:outline-\d/.test(line))
    expect(both).toEqual([])
  })

  // A box the code focuses once a button is gone (a sent Questionnaire, a retried Message) is where the keyboard now is.
  it('shows the focus on a box that takes it by code', () => {
    const boxes = source.split('tabIndex={-1}').slice(1).map(rest => rest.split(/\n\s*>\n/)[0]!)
    expect(boxes.filter(box => !/focus-visible:(?:outline|ring)-2\b/.test(box))).toEqual([])
  })

  // design.md › Motion rules: a press never shrinks below 0.95.
  it('never presses anything smaller than 95%', () => {
    const css = [...source.matchAll(/\S*active\S*:scale-(\d+)\b/g)].map(match => Number(match[1]) / 100)
    const motion = [...source.matchAll(/PRESS\w*\s*=\s*(?:\{\s*scale:\s*)?(\d*\.\d+)/g)].map(match => Number(match[1]))
    expect([...css, ...motion].filter(scale => scale < 0.95)).toEqual([])
  })

  // design.md › Motion rules: closing is quicker than opening. An accordion,
  // a collapsible, the Trace's steps, a list of sources and a file tree's folders take the same time both ways.
  it('closes a popup quicker than it opens', () => {
    if (!source.includes('data-ending-style:') || /\/(?:accordion|collapsible|trace|sources|file-tree)\//.test(file.path)) return
    const ms = (value: string) => Number(value.replace(/^\[|ms\]$/g, ''))
    const closes = [...source.matchAll(/data-ending-style:duration-(\[\d+ms\]|\d+)/g)]
    const opens = [...source.matchAll(/(?<!ending-style:)\bduration-(\[\d+ms\]|\d+)/g)]
    expect(closes.length).toBeGreaterThan(0)
    for (const close of closes) {
      // Its opening is the last duration before it, on its line or the one above.
      const open = opens.filter(match => match.index < close.index).at(-1)
      expect(open && source.slice(open.index, close.index).split('\n').length).toBeLessThanOrEqual(2)
      expect(ms(close[1]!)).toBeLessThan(ms(open![1]!))
    }
  })
})
