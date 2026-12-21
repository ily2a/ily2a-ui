"use client"

import { Children, cloneElement, isValidElement, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode, type Ref } from "react"
import { cn } from "@/lib/utils"

/** How long the light spends on a letter. A long text goes faster, so it never takes more than LONGEST. */
const LETTER = 26
const LONGEST = 1800

// A word, or one character where a language doesn't put spaces between them. A word ends after a hyphen, a dash or a
// slash, where a line can break, so a piece is never on two lines.
const TOKENS = /\s+|[\u3040-\u30ff\u3400-\u9fff]|[^\s\u3040-\u30ff\u3400-\u9fff\u2010\u2013\u2014/-]*[\u2010\u2013\u2014/-]+|[^\s\u3040-\u30ff\u3400-\u9fff\u2010\u2013\u2014/-]+/g
const FULL_STOP = /[.。]$/

// Firefox never breaks a line beside the light, so it's told where it can: after a hyphen or a slash, and before a
// character that's a word of its own, unless a bracket opens on it.
const ALONE = /[\u3040-\u30ff\u3400-\u9fff]/
const canBreak = (before: string, token: string) => (ALONE.test(token) ? !/[「『（〈《【〔]$/.test(before) : /[\u2010\u2013\u2014/-]$/.test(before))

// What each piece is timed by. `--at` is when the light gets to it, `--for` how long it stays.
const STILL = "motion-reduce:animate-none noscript:animate-none print:animate-none"
const WORD =
  "animate-[text-reveal-wipe_var(--for)_linear_var(--at)_var(--play)_backwards,text-reveal-cool_900ms_cubic-bezier(0.23,1,0.32,1)_var(--at)_var(--play)_backwards]"
const LIGHT = "pointer-events-none absolute start-0 top-1/2 -mt-[0.09em] -ms-[0.09em] size-[max(5px,0.18em)] rounded-full bg-primary opacity-0 shadow-[0_0_0.5em_0.12em_var(--brand-glow-strong)]"
const CROSS = "animate-[text-reveal-cross_var(--for)_linear_var(--at)_var(--play)]"
const CROSS_AND_FADE = "animate-[text-reveal-cross_var(--for)_linear_var(--at)_var(--play)_forwards,text-reveal-fade_600ms_ease-out_calc(var(--at)+var(--for))_var(--play)_forwards]"
const LAND = "animate-[text-reveal-land_450ms_cubic-bezier(0.55,0,1,0.45)_var(--at)_var(--play)]"
const LIT = "text-primary [text-shadow:0_0_0.35em_var(--brand-glow-strong)] animate-[text-reveal-lit_700ms_ease-out_calc(var(--at)+400ms)_var(--play)_backwards]"

const isText = (node: ReactNode): node is string | number => typeof node === "string" || typeof node === "number"
const inside = (node: ReactNode) => (isValidElement<{ children?: ReactNode }>(node) ? node.props.children : undefined)

/** How many letters the light crosses. Something with no text in it, like an icon, counts as two. */
function lettersIn(children: ReactNode): number {
  let letters = 0
  Children.forEach(children, (child) => {
    if (child === null || child === undefined || typeof child === "boolean") return
    if (isText(child)) letters += String(child).length
    else if (isValidElement(child) && child.type === "br") return
    else letters += inside(child) === undefined ? 2 : lettersIn(inside(child))
  })
  return letters
}

// Words stay inline: between inline-blocks a line can break anywhere, which leaves a full stop alone on the next line.
// Something that isn't text needs the box.
function Piece({ at, letters, last, lit, box, children }: { at: number; letters: number; last: boolean; lit?: boolean; box?: boolean; children: ReactNode }) {
  return (
    <span
      data-slot="text-reveal-word"
      className={cn("relative", box && "inline-block")}
      style={{ "--at": `calc(var(--delay) + ${at} * var(--letter))`, "--for": `calc(${letters} * var(--letter))` } as CSSProperties}
    >
      <span className={cn(lit ? LIT : WORD, STILL)}>{children}</span>
      <span aria-hidden="true" className={cn(LIGHT, lit ? LAND : last ? CROSS_AND_FADE : CROSS, STILL)} />
    </span>
  )
}

/** Cuts the text into words and leaves the elements around them (a link, an `em`) as they are. */
function cut(children: ReactNode, from: number, total: number, lit: boolean): ReactNode {
  let at = from
  return Children.map(children, (child) => {
    const start = at
    at += lettersIn(child)
    if (isText(child)) {
      let letter = start
      const tokens: string[] = String(child).match(TOKENS) ?? []
      return tokens.flatMap<ReactNode>((token, index) => {
        const own = letter
        letter += token.length
        // A space stays out of the pieces: at the end of one, Testing Library drops it and reads the words as one.
        if (!token.trim()) return token
        const last = letter === total
        const gap = canBreak(tokens[index - 1] ?? "", token) && <wbr key={`${own}-break`} />
        if (!lit || !last || !FULL_STOP.test(token)) {
          // The space after it is the light's to cross too.
          return [gap, <Piece key={own} at={own} letters={token.length + (last ? 0 : 1)} last={last}>{token}</Piece>]
        }
        const word = token.slice(0, -1)
        return [
          gap,
          word && <Piece key={own} at={own} letters={word.length} last={false}>{word}</Piece>,
          <Piece key="stop" at={letter - 1} letters={1} last lit>{token.slice(-1)}</Piece>,
        ]
      })
    }
    if (!isValidElement<{ children?: ReactNode }>(child)) return child
    if (child.type === "br") return child
    if (inside(child) === undefined) return <Piece at={start} letters={2} last={at === total} box>{child}</Piece>
    return cloneElement(child, undefined, cut(inside(child), start, total, lit))
  })
}

export interface TextRevealProps extends Omit<ComponentProps<"p">, "ref"> {
  /** The element it is. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div" | "span" | "blockquote"
  /** Starts with the page, before React loads. For what's on screen first: the rest waits to be scrolled to. */
  immediate?: boolean
  /** Milliseconds before the light sets off. */
  delay?: number
  /** Milliseconds the light takes to cross it all. Leave it out, and it depends on the length. */
  duration?: number
  /** The light lands as the full stop at the end, and stays lit. */
  lit?: boolean
}

/** Text that comes in behind a small light. Change its `key` to play it again. */
export function TextReveal({ as = "p", immediate = false, delay = 0, duration, lit = false, className, style, children, ...props }: TextRevealProps) {
  const Tag = as as "p"
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(immediate)
  useEffect(() => {
    const element = ref.current
    if (seen || !element) return
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true), { threshold: 0.4 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [seen])

  const letters = lettersIn(children)
  const letter = (duration ?? Math.min(letters * LETTER, LONGEST)) / Math.max(letters, 1)

  return (
    <Tag
      data-slot="text-reveal"
      {...props}
      ref={ref as Ref<HTMLParagraphElement>}
      className={cn("[--wipe:90deg] [--wipe-from:100%] [--wipe-to:0%] rtl:[--wipe:270deg] rtl:[--wipe-from:0%] rtl:[--wipe-to:100%]", className)}
      style={{ "--play": seen ? "running" : "paused", "--delay": `${delay}ms`, "--letter": `${Math.round(letter * 100) / 100}ms`, ...style } as CSSProperties}
    >
      {cut(children, 0, letters, lit)}
    </Tag>
  )
}
