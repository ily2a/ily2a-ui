"use client"

import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { CodeBlock, type CodeBlockProps } from "@/components/ily2a/code-block"
import { cn } from "@/lib/utils"
import { diffLines, readPatch, type DiffHunk, type DiffLine } from "./diff-lines"

// Fewer hidden lines than this aren't worth a press.
const LEAST_FOLDED = 4

const ROW = {
  same: "text-(--code-text)",
  // What's new is lit: its comments and its number too, so they read on the fill.
  added: "bg-(--diff-added) text-(--code-text) before:bg-primary [--shiki-token-comment:var(--code-text)] [--shiki-token-punctuation:var(--code-text)] [&_mark]:bg-(--diff-added-mark)",
  removed: "bg-(--diff-removed) text-(--code-muted) before:bg-destructive [&_mark]:bg-(--diff-removed-mark)",
}
const SIGN = { same: "", added: "+", removed: "−" }

/** Shiki's lines. It writes one span a line, with a line break between them. */
function linesIn(html: string) {
  const code = /<code[^>]*>([\s\S]*)<\/code>/.exec(html)?.[1] ?? html
  const lines = code.split("\n")
  if (lines.at(-1) === "" || lines.at(-1) === '<span class="line"></span>') lines.pop()
  return lines
}

/** Wraps the changed part in a mark, and leaves the tags around it as they are. */
function markHtml(html: string, [from, to]: [number, number]) {
  let at = 0
  return html.replace(/<[^>]*>|&[^;\s]+;|[^<&]+|&/g, (part) => {
    if (part.startsWith("<")) return part
    const size = part.startsWith("&") ? 1 : part.length
    const start = Math.max(from - at, 0)
    const end = Math.min(to - at, size)
    at += size
    if (start >= end) return part
    return size === part.length ? `${part.slice(0, start)}<mark>${part.slice(start, end)}</mark>${part.slice(end)}` : `<mark>${part}</mark>`
  })
}

function Line({ line, html, wrap, label }: { line: DiffLine; html?: string; wrap: boolean; label?: string }) {
  const { kind, text, number, changed } = line
  const code = cn(wrap ? "min-w-0 wrap-anywhere whitespace-pre-wrap" : "whitespace-pre", "[&_mark]:rounded-xs [&_mark]:text-(--code-text)")
  return (
    <div
      data-slot="diff-line"
      data-kind={kind}
      className={cn("relative flex min-h-[1.7em] pe-4 ps-4 before:absolute before:inset-y-0 before:start-0 before:w-0.5", ROW[kind])}
    >
      <span aria-hidden="true" className={cn("me-3 w-(--diff-digits) shrink-0 text-end select-none", kind !== "added" && "text-(--code-muted)")}>{number}</span>
      <span aria-hidden="true" className="me-2 w-[1ch] shrink-0 select-none">{SIGN[kind]}</span>
      {label && <span className="sr-only select-none">{label}: </span>}
      {html !== undefined ? (
        <span className={code} dangerouslySetInnerHTML={{ __html: changed ? markHtml(html, changed) : html }} />
      ) : (
        <span className={code}>
          {changed ? <>{text.slice(0, changed[0])}<mark>{text.slice(...changed)}</mark>{text.slice(changed[1])}</> : text}
        </span>
      )}
    </div>
  )
}

/** Splits what's shown from the unchanged stretches between, which fold. */
function fold(lines: DiffLine[], context: number) {
  const near = new Uint8Array(lines.length)
  lines.forEach(({ kind }, at) => {
    if (kind !== "same") near.fill(1, Math.max(0, at - context), at + context + 1)
  })
  const parts: { folded: boolean; at: number; lines: DiffLine[] }[] = []
  for (let at = 0; at < lines.length; ) {
    let end = at
    while (end < lines.length && near[end] === near[at]) end++
    const folded = !near[at] && end - at >= LEAST_FOLDED
    const last = parts.at(-1)
    if (last && !last.folded && !folded) last.lines.push(...lines.slice(at, end))
    else parts.push({ folded, at, lines: lines.slice(at, end) })
    at = end
  }
  return parts
}

export type DiffProps = Omit<CodeBlockProps, "code" | "children" | "lineNumbers" | "prompt"> &
  (
    | {
        /** The file as it was. Leave it empty for a new one. */
        before: string
        /** The file as it is now. */
        after: string
        /** Your highlighter's HTML for `after`, like Shiki's. What was removed stays plain. */
        highlighted?: string
        patch?: undefined
      }
    | {
        /** One file's patch, as git writes it. */
        patch: string
        before?: undefined
        after?: undefined
        highlighted?: undefined
      }
  ) & {
    /** How many unchanged lines stay in view round a change. The rest fold. */
    context?: number
    /** What a fold says. */
    foldLabel?: (lines: number) => string
    /** What screen readers hear before a line. */
    addedLabel?: string
    removedLabel?: string
    /** What it says when no line changed: both versions are the same, or the patch only renames the file. */
    emptyLabel?: ReactNode
  }

/** What changed in a file. What's new is lit, what's gone is quiet, and the rest folds. */
export function Diff({
  before,
  after,
  highlighted,
  patch,
  title,
  context = 3,
  wrap = false,
  foldLabel = (lines) => `${lines} unchanged lines`,
  addedLabel = "Added",
  removedLabel = "Removed",
  emptyLabel = "No lines changed",
  copyLabel = patch === undefined ? "Copy the new version" : "Copy the patch",
  className,
  style,
  ...props
}: DiffProps) {
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set())
  const opening = useRef<number | null>(null)
  const { file, hunks } = useMemo(
    (): { file?: string; hunks: DiffHunk[] } => (patch === undefined ? { hunks: [{ before: 0, lines: diffLines(before, after) }] } : readPatch(patch)),
    [before, after, patch],
  )
  const html = useMemo(() => {
    if (highlighted === undefined) return []
    const lines = linesIn(highlighted)
    // Another version of the code, like one still being highlighted: plain until it matches.
    return lines.length === hunks[0]?.lines.filter(({ kind }) => kind !== "removed").length ? lines : []
  }, [highlighted, hunks])

  const all = hunks.flatMap(({ lines }) => lines)
  const count = (kind: DiffLine["kind"]) => all.filter((line) => line.kind === kind).length
  const [added, removed] = [count("added"), count("removed")]
  const name = title ?? file
  const row = (line: DiffLine, index: number) => (
    <Line
      key={index}
      line={line}
      wrap={wrap}
      html={line.kind === "removed" ? undefined : html[line.number - 1]}
      label={line.kind === "same" ? undefined : line.kind === "added" ? addedLabel : removedLabel}
    />
  )
  const quiet = "sticky start-0 flex items-center gap-2 text-xs leading-normal text-muted-foreground"

  return (
    <CodeBlock
      {...props}
      data-diff=""
      code={patch ?? after}
      copyLabel={copyLabel}
      wrap={wrap}
      title={
        <span className="flex gap-2">
          {name && <span className="min-w-0 truncate">{name}</span>}
          <span className="flex shrink-0 gap-2 tabular-nums">
            <span aria-hidden="true" className="text-foreground">+{added}</span>
            <span aria-hidden="true">−{removed}</span>
            <span className="sr-only">{`${addedLabel} ${added}, ${removedLabel} ${removed}`}</span>
          </span>
        </span>
      }
      style={{ "--diff-digits": `${String(Math.max(1, ...all.map(({ number }) => number))).length}ch`, ...style } as CSSProperties}
      className={cn("[&_[data-slot=code-block-content]]:px-0", className)}
    >
      <div className={cn(!wrap && "w-max min-w-full")}>
        {added + removed === 0 && <p className={cn(quiet, "w-max px-4")}>{emptyLabel}</p>}
        {added + removed > 0 && patch === undefined &&
          fold(all, context).map(({ folded, at, lines }) => {
            if (!folded) return <div key={at}>{lines.map(row)}</div>
            if (!opened.has(at)) {
              return (
                <button
                  key={at}
                  type="button"
                  className="group/fold my-1 flex w-full cursor-pointer bg-(--glass-bg) py-2 outline-none first:mt-0 last:mb-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:forced-colors:-outline-offset-2"
                  onClick={() => {
                    opening.current = at
                    setOpened((before) => new Set(before).add(at))
                  }}
                >
                  <span className={cn(quiet, "px-4 [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/fold:text-foreground")}>
                    {/* Hugeicons unfold-more. */}
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 9.99996L12 4.5L6 10M18 14L12 19.5L6 14" />
                    </svg>
                    {foldLabel(lines.length)}
                  </span>
                </button>
              )
            }
            return (
              <div
                key={at}
                tabIndex={-1}
                // The button is gone, so the keyboard goes on from the lines it opened.
                ref={(node) => {
                  if (!node || opening.current !== at) return
                  opening.current = null
                  node.focus({ preventScroll: true })
                }}
                className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                {lines.map(row)}
              </div>
            )
          })}
        {patch !== undefined &&
          hunks.map(({ before: hidden, lines }, index) => (
            <div key={index}>
              {/* A patch doesn't carry these lines, so there's nothing to open. */}
              {hidden > 0 && <div className="my-1 bg-(--glass-bg) py-2 first:mt-0"><span className={cn(quiet, "w-max px-4")}>{foldLabel(hidden)}</span></div>}
              {lines.map(row)}
            </div>
          ))}
      </div>
    </CodeBlock>
  )
}
