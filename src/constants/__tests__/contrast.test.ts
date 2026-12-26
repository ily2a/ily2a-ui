import { describe, expect, it } from 'vitest'
import { resolveToken } from './globals-css'

// WCAG 2.2 contrast on the site's colours (dark only, the portfolio's values): 4.5:1 for text
// (1.4.3), 3:1 for what you need to see to find a control or its state: edges, focus rings,
// state fills and icons (1.4.11). Decoration, like a card's border, isn't held to it.
// Each pair is "front on back". A see-through colour is laid over what's under it:
// "message over background" is the message's fill on the page.

type Rgba = [number, number, number, number]

function rgba(token: string): Rgba {
  const value = resolveToken(`--${token}`)
  const hex = /^#([0-9a-f]{6})$/i.exec(value)?.[1]
  if (hex) return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16), 1]
  const parts = /^rgba\(([^)]+)\)$/.exec(value)?.[1]?.split(',').map(Number)
  if (parts?.length === 4) return parts as Rgba
  throw new Error(`--${token} is ${value}, which this test can't read`)
}

/** What the eye gets: each layer over the one under it, as the browser blends them. */
function paint(stack: string): Rgba {
  const [bottom, ...layers] = stack.split(' over ').reverse().map(rgba)
  if (bottom![3] !== 1) throw new Error(`"${stack}" has nothing solid at the bottom`)
  return layers.reduce<Rgba>((under, top) => {
    const [r, g, b] = [0, 1, 2].map((i) => top[i]! * top[3] + under[i]! * (1 - top[3]))
    return [r!, g!, b!, 1]
  }, bottom!)
}

function luminance([r, g, b]: Rgba) {
  const linear = (channel: number) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function contrast(front: string, back: string) {
  const [light, dark] = [luminance(paint(`${front} over ${back}`)), luminance(paint(back))].sort((a, b) => b - a)
  return (light! + 0.05) / (dark! + 0.05)
}

const TEXT = 4.5
const EDGE = 3

/** [front, back, where it's used] */
const TEXT_PAIRS: [string, string, string][] = [
  ['foreground', 'background', 'text on the page'],
  ['foreground', 'card', 'text on a card'],
  ['foreground', 'popover', 'text in a popup'],
  ['foreground', 'field', 'what you type in a field'],
  ['muted-foreground', 'background', 'secondary text on the page'],
  ['muted-foreground', 'card', 'secondary text on a card'],
  ['muted-foreground', 'popover', 'secondary text in a popup'],
  ['muted-foreground', 'field', "a field's floating label and hint"],
  ['primary', 'background', 'links and accents on the page'],
  ['primary', 'card', 'accents on a card, like a prop name'],
  ['primary-foreground', 'primary', "a primary button's label"],
  ['primary-foreground', 'primary-hover', "a primary button's label, hovered"],
  ['destructive', 'background', 'an error line'],
  ['destructive', 'card', 'an error line on a card'],
  ['on-destructive', 'destructive', "a destructive button's label"],
  ['on-spotlight-button-dark', 'spotlight-button-dark', "the dark button's label"],
  ['on-spotlight-button-dark', 'spotlight-button-dark-hover', "the dark button's label, hovered"],
  ['on-back-to-top', 'back-to-top', 'the back-to-top arrow'],
  ['on-back-to-top', 'back-to-top-hover', 'the back-to-top arrow, hovered'],
  ['primary-foreground', 'cta-1', '"Book a call", top of its fill'],
  ['primary-foreground', 'cta-2', '"Book a call", bottom of its fill'],
  ['on-close-button', 'close-button', 'the close button'],
  ['on-close-button-hover', 'close-button-hover', 'the close button, hovered'],
  ['on-close-button-pressed', 'close-button-pressed', 'the close button, pressed'],
  ['on-sweep-button', 'sweep-button-3', "the sweep button's label at rest, on the darkest stop under it"],
  ['on-sweep-button-hover', 'sweep-button-4', "the sweep button's label swept, on the lightest stop under it"],
  ['on-scrim', 'scrim over background', 'text over a scrim'],
  ['foreground', 'message over background', 'your message in a chat'],
  ['foreground', 'message over surface-blur over background', "a source's number, in a chat or a popup"],
  ['code-text', 'diff-added over card', 'a new line in a Diff'],
  ['code-keyword', 'diff-added over card', "a new line's keywords"],
  ['code-string', 'diff-added over card', "a new line's strings"],
  ['code-text', 'diff-added-mark over diff-added over card', 'the words that changed in a new line'],
  ['code-muted', 'diff-removed over card', "a line that's gone"],
  ['code-text', 'diff-removed-mark over diff-removed over card', "the words that changed in a line that's gone"],
  ['muted-foreground', 'glass-bg over card', "a Diff's fold"],
  ['foreground', 'item-highlight over popover', 'the highlighted row in a menu'],
  ['foreground', 'glass-bg over background', 'text on glass'],
  ['muted-foreground', 'glass-bg over background', "why an Approval asks, and its question once answered"],
  ['destructive', 'glass-bg over background', "an Approval's error line"],
  ['foreground', 'surface-blur over background', 'text on a frosted surface'],
  ['muted-foreground', 'surface-blur over background', "Voice input's prompt and its clock"],
  ['code-text', 'card', 'code'],
  ['code-muted', 'card', "code's punctuation"],
  ['code-keyword', 'card', "code's keywords"],
  ['code-string', 'card', "code's strings"],
  ['code-function', 'card', "code's functions"],
  ['code-constant', 'card', "code's constants"],
  ['code-comment', 'card', "code's comments"],
  ['foreground', 'switch-thumb over glass-bg over background', "the picked tab's words, on its thumb"],
  ['foreground', 'switch-thumb over surface-glass over background', "the Sidebar's current page, its words on the fill"],
  ['foreground', 'calendar-range over popover', 'a day inside a picked range'],
]

const EDGE_PAIRS: [string, string, string][] = [
  ['ring', 'background', 'a focus ring on the page'],
  ['ring', 'card', 'a focus ring on a card'],
  ['ring', 'popover', 'a focus ring in a popup'],
  ['field-border', 'background', "a field's edge, against the page"],
  ['field-border', 'field', "a field's edge, against its own fill"],
  ['field-border-focus', 'field', "a focused field's edge"],
  ['destructive', 'field', "an invalid field's edge"],
  ['primary', 'card', "the bar beside a Diff's new line"],
  ['destructive', 'card', "the bar beside a line that's gone"],
  ['primary', 'background', 'checked boxes, the switch, the fill of a slider or a progress bar, a spinner'],
  ['primary', 'surface-blur over background', "Voice input's edge and its bars, while it listens"],
  ['muted-foreground', 'field', "a switch's thumb when it's off"],
  ['on-icon-button', 'background', "an icon button's glyph"],
  ['switch-thumb', 'glass-bg over background', 'the picked tab, page or toggle in a group: its thumb on the track'],
  ['switch-thumb', 'glass-bg over glass-bg over background', "the same, in a docs preview's glass (or on a card)"],
  ['switch-thumb', 'surface-glass over background', "the Sidebar's current page, on its glass panel"],
  ['switch-thumb', 'surface-blur over background', "the Sidebar's current page, in its drawer"],
  ['switch-thumb', 'card', "the Sidebar's current page on its flat panel, or a File tree's picked row on a card"],
  ['switch-thumb', 'background', "a File tree's picked row on the page"],
  ['chart-1', 'background', "a chart's first series: its line, bars and dots"],
  ['chart-2', 'background', "a chart's second series: its line, bars and dots"],
  ['chart-3', 'background', "a chart's third series: its line, bars and dots"],
  ['chart-4', 'background', "a chart's fourth series: its line, bars and dots"],
  ['chart-5', 'background', "a chart's fifth series: its line, bars and dots"],
  ['chart-1', 'card', "a chart's first series: its line, bars and dots, on a card"],
  ['chart-2', 'card', "a chart's second series: its line, bars and dots, on a card"],
  ['chart-3', 'card', "a chart's third series: its line, bars and dots, on a card"],
  ['chart-4', 'card', "a chart's fourth series: its line, bars and dots, on a card"],
  ['chart-5', 'card', "a chart's fifth series: its line, bars and dots, on a card"],
  // A range's violet ends stand 2.4:1 from the days inside. No colour between the popup and the
  // violet clears 3:1 from both; the ends also turn their numbers dark, bold and round.
  ['calendar-range', 'popover', 'the days inside a picked range'],
  // The violet fill stands 2.6:1 from the rail, for the same reason. The Slider and the Progress
  // bar say their value as a number too.
  ['slider-track', 'background', "a slider's or a progress bar's rail"],
]

// Under the bar today. Listed, not hidden: each waits on a decision about the colour, which is
// the portfolio's too. When one is fixed, take it out of here, and the test holds it to the bar.
const BELOW_THE_BAR = new Set<string>([])

const cases = [...TEXT_PAIRS.map((pair) => [...pair, TEXT] as const), ...EDGE_PAIRS.map((pair) => [...pair, EDGE] as const)]

describe('contrast', () => {
  it.each(cases.filter(([front, back]) => !BELOW_THE_BAR.has(`${front} on ${back}`)))('%s on %s (%s) reaches %s:1', (front, back, _use, bar) => {
    expect(contrast(front, back)).toBeGreaterThanOrEqual(bar)
  })

  it.each(cases.filter(([front, back]) => BELOW_THE_BAR.has(`${front} on ${back}`)))('%s on %s (%s) is still under %s:1, as listed', (front, back, _use, bar) => {
    expect(contrast(front, back)).toBeLessThan(bar)
  })

  it('lists only pairs it checks', () => {
    const checked = new Set(cases.map(([front, back]) => `${front} on ${back}`))
    expect([...BELOW_THE_BAR].filter((pair) => !checked.has(pair))).toEqual([])
  })

  it('works out contrast as WCAG does', () => {
    // White on black is 21:1, and a colour on itself 1:1.
    expect(contrast('foreground', 'foreground')).toBe(1)
    expect(luminance([255, 255, 255, 1])).toBeCloseTo(1)
    expect(luminance([0, 0, 0, 1])).toBe(0)
  })
})
