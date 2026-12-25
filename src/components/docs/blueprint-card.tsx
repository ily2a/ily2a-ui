"use client"

import { useInView } from "motion/react"
import Link from "next/link"
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react"
import { usePlatform } from "@/components/docs/use-platform"
import { SwiftLink } from "@/components/docs/swift-link"
import { isSwiftOnly, platformHref, SWIFT_PAGES } from "@/constants/swift"
import { cn } from "@/lib/utils"

const TOUCH = "not ((any-hover: hover) and (any-pointer: fine))"

interface Rect { x: number; y: number; w: number; h: number }
interface Shape extends Rect { r: number; filled: boolean; picture?: boolean }
interface Words { x: number; y: number; text: string; style: CSSProperties }
/** A piece of an icon, where it stands on the stage. */
interface Stroke { place: string; width: string; d?: string; circle?: { cx: string; cy: string; r: string } }
interface Drawing { frame: Rect; shapes: Shape[]; words: Words[]; strokes: Stroke[]; padding: (Rect & { px: number; py: number }) | null; notes: string }

// Bigger than this, an <svg> is an outline or a picture, not an icon.
const ICON_MAX = 40

// The toasts' own region is always open, with or without a toast.
const OPEN = ":popover-open:not([data-slot=toast-region]), dialog[open]"

const round = (value: string) => Math.round(parseFloat(value) || 0)

/** A computed colour with no alpha: "rgb" plus "a(0, 0, 0, 0)", or ending in "/ 0)" in the newer notation. */
const isClear = (color: string) => /a\(.*, 0\)$|\/ 0\)$/.test(color)

function isPainted(style: CSSStyleDeclaration) {
  return parseFloat(style.borderTopWidth) > 0 || style.backgroundImage !== "none" || !isClear(style.backgroundColor)
}

/** Faded out, or cut off by something that clips it, like a closed accordion row. */
function isHidden(element: Element, subject: Element) {
  const own = element.getBoundingClientRect()
  for (let at: Element | null = element; at && at !== subject; at = at.parentElement) {
    const style = getComputedStyle(at)
    if (style.opacity === "0" || style.visibility === "hidden") return true
    // Only for screen readers: sr-only clips its box to nothing, however wide what's in it is.
    if (style.clipPath === "inset(50%)" || style.clip === "rect(0px, 0px, 0px, 0px)") return true
    if (style.overflowY === "visible" || at instanceof SVGElement) continue
    const { top, bottom, left, right } = at.getBoundingClientRect()
    // A straight line in an icon has no width or no height, and isn't hidden for it.
    if (Math.min(bottom, own.bottom) - Math.max(top, own.top) < Math.min(1, own.height)) return true
    if (Math.min(right, own.right) - Math.max(left, own.left) < Math.min(1, own.width)) return true
  }
  return false
}

/** A text node as the lines it wraps into. */
function linesOf(node: Text) {
  const lines: { text: string; box: DOMRect }[] = []
  const range = document.createRange()
  // A long-word can break after its hyphen too.
  for (const { 0: word, index } of node.data.matchAll(/[^\s-]*-+|[^\s-]+/g)) {
    range.setStart(node, index)
    range.setEnd(node, index + word.length)
    const box = range.getBoundingClientRect()
    const line = lines.at(-1)
    if (line && Math.abs(line.box.top - box.top) < 2) line.text += /\s/.test(node.data[index - 1] ?? "") ? ` ${word}` : word
    else lines.push({ text: word, box })
  }
  return lines
}

/** A line an ellipsis cuts, as far as it shows. The browser fits the "…" inside the edge, so the words stop its width short of it. */
function ellipsized(node: Text, element: Element, style: CSSStyleDeclaration) {
  const context = document.createElement("canvas").getContext("2d")
  if (context) context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const edge = element.getBoundingClientRect().right - parseFloat(style.paddingRight) - (context?.measureText("…").width ?? 0)
  const range = document.createRange()
  range.setStart(node, 0)
  let [low, high] = [0, node.length]
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    range.setEnd(node, middle)
    if (range.getBoundingClientRect().right <= edge + 0.5) low = middle
    else high = middle - 1
  }
  range.setEnd(node, node.length)
  return { text: `${node.data.slice(0, low).trimEnd()}…`, box: range.getBoundingClientRect() }
}

/** The children with a size, looking through the ones that have no box themselves, like a device frame's closed dialog. */
function boxesIn(element: Element): Element[] {
  return [...element.children].flatMap((child) => {
    if (child.matches("[popover]")) return []
    if (getComputedStyle(child).display === "contents") return boxesIn(child)
    // The native input behind a checkbox is there, 1px wide.
    return child.getBoundingClientRect().width > 1 ? [child] : []
  })
}

const hasText = (element: Element) => [...element.childNodes].some((node) => node instanceof Text && node.data.trim())

/** A layer over the whole of a box that clips it, like a button's spotlight: the box is already drawn. */
function isCoat(element: Element) {
  const box = element.parentElement
  if (!box) return false
  const style = getComputedStyle(box)
  if (style.overflowY === "visible" || !isPainted(style)) return false
  const [a, b] = [element.getBoundingClientRect(), box.getBoundingClientRect()]
  return Math.abs(a.width - b.width) <= 2 && Math.abs(a.height - b.height) <= 2
}

/** Past the wrappers that only centre what's in them, to the first thing with something to draw. */
function findRoot(element: Element): Element {
  const [only, ...others] = boxesIn(element)
  return !only || others.length > 0 || hasText(element) || isPainted(getComputedStyle(element)) ? element : findRoot(only)
}

/** A line, a circle or a path in an <svg>, as what a <path> or <circle> needs to draw it again. */
function geometryOf(element: SVGGeometryElement, style: CSSStyleDeclaration): Pick<Stroke, "d" | "circle"> | null {
  if (element instanceof SVGLineElement) {
    const [x1, y1, x2, y2] = [element.x1, element.y1, element.x2, element.y2].map((length) => length.baseVal.value)
    return { d: `M${x1} ${y1}L${x2} ${y2}` }
  }
  if (element instanceof SVGCircleElement) return { circle: { cx: style.cx, cy: style.cy, r: style.r } }
  // Motion writes an animated path as a style, path("M…"), not as the attribute.
  const d = element.getAttribute("d") ?? /^path\("(.*)"\)$/.exec(style.getPropertyValue("d"))?.[1]
  return d ? { d } : null
}

/** The box around several boxes. */
function around(rects: Rect[]): Rect {
  const [x, y] = [Math.min(...rects.map((rect) => rect.x)), Math.min(...rects.map((rect) => rect.y))]
  return { x, y, w: Math.max(...rects.map((rect) => rect.x + rect.w)) - x, h: Math.max(...rects.map((rect) => rect.y + rect.h)) - y }
}

/** Reads the drawing off the live component, so a change to it changes its drawing. */
function measure(stage: HTMLElement, subject: HTMLElement, box: string | undefined, parts: Record<string, string>, figure: string | undefined): Drawing | null {
  const root = findRoot(subject)
  const origin = stage.getBoundingClientRect()
  const toRect = ({ left, top, width, height }: DOMRect): Rect => ({ x: left - origin.left, y: top - origin.top, w: width, h: height })
  const rectOf = (element: Element) => toRect(element.getBoundingClientRect())
  // Several pieces in a wrapper you can't see: the box around them, not the wrapper's.
  const bare = !hasText(root) && !isPainted(getComputedStyle(root))
  const pieces = bare ? boxesIn(root).map(findRoot) : []
  const frame = around((pieces.length ? pieces : [root]).map(rectOf))
  if (!frame.w || !frame.h) return null
  const accent = getComputedStyle(stage).accentColor
  const paper = getComputedStyle(document.body).backgroundColor
  const shapes: Shape[] = []
  const words: Words[] = []
  const strokes: Stroke[] = []

  const typeOf = (style: CSSStyleDeclaration, scale: number): CSSProperties => ({
    fontSize: parseFloat(style.fontSize) * scale,
    // Code is drawn in its own mono, or its words wouldn't fit where they stand.
    fontFamily: style.fontFamily,
    fontWeight: style.fontWeight,
    letterSpacing: (parseFloat(style.letterSpacing) || 0) * scale,
    fontVariantNumeric: style.fontVariantNumeric,
    textTransform: style.textTransform as CSSProperties["textTransform"],
  })

  /** The words of an element's own text, line by line, where they stand. */
  const read = (element: HTMLElement, style: CSSStyleDeclaration, type: CSSProperties) => {
    // Cut off with an ellipsis, like a long file name: only what shows.
    const cut = style.textOverflow === "ellipsis" && element.scrollWidth > element.clientWidth
    // Clamped to a few lines: the ones that show, the last ending in "…".
    const clamp = style.webkitLineClamp && style.webkitLineClamp !== "none" ? element.getBoundingClientRect().bottom : null
    for (const node of element.childNodes) {
      if (!(node instanceof Text)) continue
      let lines = cut ? [ellipsized(node, element, style)] : linesOf(node)
      if (clamp !== null) {
        const shown = lines.filter((line) => line.box.top < clamp - 1)
        const last = shown.at(-1)
        if (last && shown.length < lines.length) shown[shown.length - 1] = { ...last, text: `${last.text}…` }
        lines = shown
      }
      for (const line of lines) {
        const at = toRect(line.box)
        words.push({ style: type, x: at.x, y: at.y + at.h / 2, text: line.text })
      }
    }
  }

  for (const element of [root, ...root.querySelectorAll("*")]) {
    // Toasts and menus live on top of the page, not in the card.
    if (element.closest("[popover]")) continue
    const rect = rectOf(element)
    // The one big drawing the card asks for, like a chart's, is traced too: its lines, shapes and labels.
    const traced = figure !== undefined && element instanceof SVGElement && element.ownerSVGElement?.matches(figure) === true
    if (element instanceof SVGGeometryElement) {
      const svg = element.ownerSVGElement
      const matrix = element.getScreenCTM()
      if (!svg || !matrix || (!traced && parseFloat(getComputedStyle(svg).width) > ICON_MAX) || isHidden(element, subject)) continue
      const style = getComputedStyle(element)
      const { a, b, c, d, e, f } = matrix
      const place = `matrix(${[a, b, c, d, e - origin.left, f - origin.top].join(" ")})`
      // A filled shade under an icon's lines has no line of its own. A traced bar is only a fill, and gets its outline.
      if (style.stroke === "none" && !traced) continue
      const geometry = geometryOf(element, style)
      if (geometry) strokes.push({ place, width: style.stroke === "none" ? "1" : style.strokeWidth, ...geometry })
      continue
    }
    if (traced && element instanceof SVGTextElement) {
      const text = element.textContent?.trim()
      if (text && !isHidden(element, subject)) words.push({ style: typeOf(getComputedStyle(element), 1), x: rect.x, y: rect.y + rect.h / 2, text })
      continue
    }
    if (element.parentElement?.closest("[data-picture]")) continue
    // A wrapper with no box of its own, like a button's label: nothing to draw, but its words show.
    if (element instanceof HTMLElement && element.parentElement && getComputedStyle(element).display === "contents") {
      const parent = element.parentElement
      if (!isHidden(parent, subject)) read(element, getComputedStyle(element), typeOf(getComputedStyle(element), rectOf(parent).w / (parent.offsetWidth || rectOf(parent).w || 1)))
      continue
    }
    const picture = element.matches("img, [data-picture]")
    if (!(element instanceof HTMLElement) || rect.w < 1 || rect.h < 1 || (rect.w < 4 && rect.h < 4) || isHidden(element, subject)) continue
    const style = getComputedStyle(element)
    const filled = style.backgroundColor === accent
    // A floated label or a framed page is scaled, which its styles don't say.
    const scale = rect.w / (element.offsetWidth || rect.w)
    // A framed page's own background is nothing to draw: its frame is already there.
    const page = style.backgroundColor === paper && !parseFloat(style.borderTopWidth) && !parseFloat(style.borderBottomWidth)
    if (picture || (!page && isPainted(style) && !isCoat(element))) {
      shapes.push({ ...rect, r: Math.min((parseFloat(style.borderTopLeftRadius) || 0) * scale, rect.h / 2, rect.w / 2), filled, picture })
    } else {
      // Only one side: a divider.
      if (parseFloat(style.borderBottomWidth) > 0) shapes.push({ ...rect, y: rect.y + rect.h, h: 0, r: 0, filled: false })
      if (parseFloat(style.borderLeftWidth) > 0) shapes.push({ ...rect, w: 0, r: 0, filled: false })
    }
    const type = typeOf(style, scale)
    if (element instanceof HTMLInputElement) {
      if (element.value && ["text", "email", "password", "search"].includes(element.type) && !isClear(style.color)) {
        const text = element.type === "password" ? "•".repeat(element.value.length) : element.value
        words.push({ style: type, x: rect.x + parseFloat(style.paddingLeft), y: rect.y + rect.h / 2, text })
      }
      continue
    }
    // A closed select shows its picked option, which is no text of its own.
    if (element instanceof HTMLSelectElement) {
      const text = element.selectedOptions[0]?.text
      if (text && !isClear(style.color)) words.push({ style: type, x: rect.x + parseFloat(style.paddingLeft), y: rect.y + rect.h / 2, text })
      continue
    }
    read(element, style, type)
  }

  const notes = Object.entries(parts).flatMap(([name, selector]) => {
    const part = root.querySelector(selector)
    return part ? [`${name} ${Math.round(rectOf(part).h)}`] : []
  })
  let padding: Drawing["padding"] = null
  const padded = box && (root.matches(box) ? root : root.querySelector(box))
  if (padded) {
    const style = getComputedStyle(padded)
    const rect = rectOf(padded)
    const [x, y] = [round(style.paddingLeft), round(style.paddingTop)]
    padding = { ...rect, px: x, py: y }
    notes.push(...(x ? [`px ${x}`] : []), ...(y ? [`py ${y}`] : []), `r ${round(style.borderTopLeftRadius)}`, `text ${round(style.fontSize)}`)
  }
  return { frame, shapes, words, strokes, padding, notes: notes.join(" · ") }
}

function useTouch() {
  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia(TOUCH)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])
  return useSyncExternalStore(subscribe, () => window.matchMedia(TOUCH).matches, () => false)
}

/** A box's outline, or a plain line when it has no height or width: a <rect> won't draw one. */
function outline(x: number, y: number, w: number, h: number, r: number) {
  if (!w || !h) return `M${x} ${y}l${w} ${h}`
  const corner = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`
  return `M${x + r} ${y}h${w - 2 * r}${corner(r, r)}v${h - 2 * r}${corner(-r, r)}h${2 * r - w}${corner(-r, -r)}v${2 * r - h}${corner(r, -r)}z`
}

function guides({ x, y, w, h, px, py }: NonNullable<Drawing["padding"]>) {
  const across = px ? `M${x + px} ${y}v${h}M${x + w - px} ${y}v${h}` : ""
  return py ? `${across}M${x} ${y + py}h${w}M${x} ${y + h - py}h${w}` : across
}

function Sketch({ drawing, drawn }: { drawing: Drawing; drawn: boolean }) {
  const hatch = useId()
  const { frame, shapes, words, strokes, padding, notes } = drawing
  const right = frame.x + frame.w
  const bottom = frame.y + frame.h
  // A component with no box of its own, like a slider, gets a dashed one.
  const boxed = shapes.some((shape) => shape.w === frame.w && shape.h === frame.h)
  const ruler = { x: frame.x - 14, y: frame.y - 14 }
  // The lines draw themselves, then the measurements come in. Going live, everything fades at once and resets unseen.
  const late = cn("transition-opacity duration-300 motion-reduce:transition-none", drawn ? "opacity-100 delay-300" : "opacity-0")

  return (
    <svg
      aria-hidden="true"
      fill="none"
      className={cn("pointer-events-none absolute inset-0 size-full transition-opacity duration-200 motion-reduce:transition-none", drawn ? "opacity-100" : "opacity-0")}
    >
      <defs>
        <pattern id={hatch} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V6" className="stroke-primary/30" />
        </pattern>
      </defs>

      {/* eslint-disable react/no-array-index-key -- shapes and words are redrawn together, in page order */}
      {shapes.map(({ x, y, w, h, r, filled, picture }, index) => (
        <g key={index}>
          {filled && (
            // Solid under its hatching, so it covers what it sits on, like a thumb on its track.
            <g className={late}>
              <rect x={x} y={y} width={w} height={h} rx={r} className="fill-card" />
              <rect x={x} y={y} width={w} height={h} rx={r} fill={`url(#${hatch})`} />
            </g>
          )}
          {picture && <path d={`M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}`} className={cn("stroke-primary/50", late)} />}
          <path
            d={outline(x, y, w, h, r)}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={drawn ? 0 : 1}
            className={cn(
              "stroke-primary motion-reduce:transition-none",
              drawn ? "transition-[stroke-dashoffset] duration-700 ease-out-strong" : "transition-[stroke-dashoffset] delay-200 duration-0",
            )}
          />
        </g>
      ))}

      <g className={late}>
        {!boxed && <rect x={frame.x} y={frame.y} width={frame.w} height={frame.h} strokeDasharray="3 3" className="stroke-primary/50" />}
        {padding && (
          <path d={guides(padding)} strokeDasharray="3 3" className="stroke-primary/50" />
        )}
        <path
          d={`M${frame.x} ${ruler.y}H${right}M${frame.x} ${ruler.y - 4}v8M${right} ${ruler.y - 4}v8M${ruler.x} ${frame.y}V${bottom}M${ruler.x - 4} ${frame.y}h8M${ruler.x - 4} ${bottom}h8`}
          className="stroke-text-subtle"
        />
        {[frame.x, right].flatMap((x) => [frame.y, bottom].map((y) => (
          <rect key={`${x} ${y}`} x={x - 2.5} y={y - 2.5} width={5} height={5} className="fill-background stroke-primary" />
        )))}
        <g className="fill-muted-foreground font-mono text-11">
          <text x={frame.x + frame.w / 2} y={ruler.y - 10} textAnchor="middle">{Math.round(frame.w)}</text>
          <text x={ruler.x - 10} y={frame.y + frame.h / 2} textAnchor="end" dominantBaseline="central">{Math.round(frame.h)}</text>
          <text x={frame.x} y={bottom + 22}>{notes}</text>
        </g>
      </g>
      {words.map((word, index) => (
        <text
          key={index}
          x={word.x}
          y={word.y}
          dominantBaseline="central"
          // Its edge hides the lines under it, as the notch does for a floated label.
          className="fill-muted-foreground stroke-card stroke-4 [paint-order:stroke]"
          style={word.style}
        >
          {word.text}
        </text>
      ))}
      {strokes.map(({ place, width, d, circle }, index) => (
        <g key={index} transform={place} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" className="stroke-muted-foreground">
          {circle ? <circle {...circle} /> : <path d={d} />}
        </g>
      ))}
      {/* eslint-enable react/no-array-index-key */}
    </svg>
  )
}

interface BlueprintProps {
  /** The element whose padding, radius and text size get noted: a selector. */
  box?: string
  /** Other heights to note, by name: { thumb: "[data-slot=slider-thumb]" }. */
  parts?: Record<string, string>
  /** An <svg> bigger than an icon to trace all the same, like a chart's: a selector. */
  figure?: string
  /** Only to look at: a popup drawn open, which the card can't have you use. */
  still?: boolean
  /** Loads what's in it only when it's near, draws it once, then leaves it real. */
  reveal?: boolean
  /** With `reveal`, the height to keep for it until it's there, in px. */
  space?: number
  className?: string
  /** What's under the stage. */
  footer: ReactNode
  /** The component, live. */
  children: ReactNode
}

const NO_PARTS = {}
/** The lines take 700 ms, the measurements come in by 600, then a moment to read them. */
const REVEAL_MS = 1500

/** A list item that draws what's in it. Point at it, tab into it or scroll to it on a phone, and it's the real one. With `reveal`, scrolling to it is enough anywhere. */
export function Blueprint({ box, parts = NO_PARTS, figure, still = false, reveal = false, space, className, footer, children }: BlueprintProps) {
  const card = useRef<HTMLLIElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const subject = useRef<HTMLDivElement>(null)
  const [drawing, setDrawing] = useState<Drawing | null>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [opened, setOpened] = useState(false)
  const touch = useTouch()
  const seen = useInView(card, { once: true, amount: 0.4 })
  const centred = useInView(card, { margin: "-40% 0px -40% 0px" })
  const near = useInView(card, { once: true, margin: "600px 0px" })
  const [revealed, setRevealed] = useState(false)
  const live = hovered || focused || opened || (reveal ? revealed : touch && centred)

  useEffect(() => {
    if (!reveal || !seen) return
    const drawnFor = setTimeout(() => setRevealed(true), REVEAL_MS)
    return () => clearTimeout(drawnFor)
  }, [reveal, seen])

  useEffect(() => {
    const [on, what] = [stage.current, subject.current]
    if (live || !on || !what) return
    const draw = () => setDrawing(measure(on, what, box, parts, figure))
    // It runs once as it starts watching, then on every change of size.
    const observer = new ResizeObserver(draw)
    observer.observe(on)
    observer.observe(what)
    // What loads late can be shorter than the height kept for it, and then no size changes.
    const arrival = new MutationObserver(draw)
    arrival.observe(what, { childList: true })
    // What you did to it may still be settling, like a thumb closing.
    const settled = setTimeout(draw, 250)
    void document.fonts.ready.then(draw)
    return () => {
      observer.disconnect()
      arrival.disconnect()
      clearTimeout(settled)
    }
    // Again once what's in it loads: it can fill the height kept for it exactly, and then no size changes.
  }, [live, box, parts, figure, near])

  // A menu or dialog opened from the card keeps it real until it closes. These events don't bubble.
  useEffect(() => {
    const what = subject.current
    if (!what) return
    const check = () => setOpened(what.querySelector(OPEN) !== null)
    what.addEventListener("toggle", check, true)
    return () => what.removeEventListener("toggle", check, true)
  }, [])

  return (
    <li
      ref={card}
      data-live={live || undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // A mouse click on the slider focuses it too, and shouldn't keep the card live once the mouse has left.
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setFocused(false)}
      className={cn("relative flex flex-col rounded-card border border-glass-border bg-glass-bg transition-colors", className)}
    >
      <div ref={stage} className="relative flex min-h-56 flex-1 items-center justify-center px-12 py-12 accent-primary tab:px-14">
        <div
          ref={subject}
          inert={still}
          style={{ minHeight: space }}
          className={cn(
            "relative z-1 flex w-full flex-wrap items-center justify-center gap-3 transition-opacity duration-200 motion-reduce:transition-none noscript:opacity-100",
            !live && "opacity-0",
          )}
        >
          {(!reveal || near) && children}
        </div>
        {drawing && <Sketch drawing={drawing} drawn={seen && !live} />}
      </div>
      {footer}
    </li>
  )
}

interface BlueprintCardProps extends Omit<BlueprintProps, "footer"> {
  title: string
  note: string
  /** The note with SwiftUI on, where the web's isn't true of it. */
  swiftNote?: string
  href: string
}

/** A component's card in the docs: the whole of it links to its page. */
export function BlueprintCard({ title, note, swiftNote = note, href, className, ...rest }: BlueprintCardProps) {
  const [platform] = usePlatform()
  if (platform === "swift" ? !SWIFT_PAGES.includes(href) : isSwiftOnly(href)) return null
  return (
    <Blueprint
      {...rest}
      className={cn("mouse:hover:border-border-hover", className)}
      footer={
        <div className="flex flex-col gap-2 p-6 pt-0">
          {/* Its ::after covers the card, under the live component. */}
          <div className="flex items-center justify-between gap-4">
            <Link href={platformHref(href, platform)} className="heading-article w-fit outline-none after:absolute after:inset-0 after:rounded-card focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-ring">
              {title}
            </Link>
            {platform === "web" && SWIFT_PAGES.includes(href) && <SwiftLink web={href} title={title} className="relative z-2 -my-2 -mr-1.5" />}
          </div>
          <p className="text-meta font-normal leading-150 text-muted-foreground">{platform === "swift" ? swiftNote : note}</p>
        </div>
      }
    />
  )
}
