"use client"

import { useEffect, useId, useRef, useState, type CSSProperties, type ComponentProps, type ReactNode } from "react"
import { CopyButton } from "@/components/ily2a/copy-button"
import { cn } from "@/lib/utils"

// Shiki's css-variables theme writes var(--shiki-…) on every token: the code roles fill them from your theme.
const SHIKI = [
  "[--shiki-foreground:var(--code-text)] [--shiki-background:var(--color-clear)]",
  "[--shiki-token-keyword:var(--code-keyword)] [--shiki-token-string:var(--code-string)] [--shiki-token-string-expression:var(--code-string)]",
  "[--shiki-token-function:var(--code-function)] [--shiki-token-constant:var(--code-constant)] [--shiki-token-comment:var(--code-comment)]",
  "[--shiki-token-parameter:var(--code-text)] [--shiki-token-punctuation:var(--code-muted)] [--shiki-token-link:var(--code-string)]",
].join(" ")

const LINE_HEIGHT = 1.7

export type CodeBlockProps = Omit<ComponentProps<"figure">, "children" | "title"> & {
  /** What the copy button copies, and what shows when there are no children. */
  code: string
  /** A file name, "Terminal" or a tool's name, above the code. */
  title?: ReactNode
  /** Your highlighter's output, like Shiki's, in place of the plain code. */
  children?: ReactNode
  /** Numbers every line. */
  lineNumbers?: boolean
  /** Shown before every line, like "$" for a terminal. It's left out of the copy. */
  prompt?: string
  /** Long lines wrap instead of scrolling sideways. */
  wrap?: boolean
  /** How many lines show before it scrolls. */
  maxLines?: number
  /** The copy button's name. */
  copyLabel?: string
}

/** Code, terminal output or a tool's result, with a title and a copy button. */
export function CodeBlock({
  code,
  title,
  children,
  lineNumbers = false,
  prompt,
  wrap = false,
  maxLines,
  copyLabel = "Copy code",
  className,
  style,
  ...props
}: CodeBlockProps) {
  const titleId = useId()
  const frame = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)

  useEffect(() => {
    const box = frame.current
    if (!box) return
    const measure = () => setScrolls(box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    if (box.firstElementChild) observer.observe(box.firstElementChild)
    return () => observer.disconnect()
  }, [code, children])

  const name = title ? { "aria-labelledby": titleId } : { "aria-label": "Code" }
  // A tab stop only while there's something to scroll to, so the keyboard can scroll it.
  const reachable = scrolls && { role: "region", tabIndex: 0, ...name }
  const lines = code.replace(/\n$/, "").split("\n")

  const copy = (
    <CopyButton
      iconOnly
      text={code}
      label={copyLabel}
      press="scale"
      failedMessage="Couldn't copy it. Select the text and copy it yourself."
      className="border-0 bg-transparent! shadow-none!"
    />
  )

  return (
    <figure
      data-slot="code-block"
      {...props}
      style={{ ...(prompt ? { "--code-prompt": JSON.stringify(`${prompt} `) } : null), ...style } as CSSProperties}
      className={cn("relative min-w-0 overflow-hidden rounded-xl border border-(--glass-border) bg-card text-start", SHIKI, className)}
    >
      {title ? (
        <figcaption className="flex items-center justify-between gap-3 border-b border-(--glass-border) py-1 ps-4 pe-1">
          <span id={titleId} className="min-w-0 truncate text-xs leading-[1.4] text-muted-foreground">{title}</span>
          {copy}
        </figcaption>
      ) : (
        <div className="absolute end-1 top-1 z-10">{copy}</div>
      )}
      <div
        ref={frame}
        data-slot="code-block-content"
        {...reachable}
        style={maxLines ? { maxHeight: `calc(${maxLines * LINE_HEIGHT}em + 2rem)` } : undefined}
        className={cn(
          "overflow-auto overscroll-x-contain p-4 font-mono text-sm leading-[1.7] text-(--code-text)",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          !title && "pe-14",
          "[&_pre]:m-0 [&_pre]:bg-transparent! [&_pre]:font-[inherit] [&_code]:font-[inherit]",
          wrap ? "[&_pre]:wrap-anywhere [&_pre]:whitespace-pre-wrap" : "[&_pre]:w-max [&_pre]:min-w-full",
          lineNumbers && [
            "[&_code]:[counter-reset:line] [&_.line]:before:me-4 [&_.line]:before:inline-block [&_.line]:before:w-[2ch] [&_.line]:before:text-end",
            "[&_.line]:before:text-(--code-muted) [&_.line]:before:content-[counter(line)] [&_.line]:before:[counter-increment:line] [&_.line]:before:select-none",
          ],
          prompt && !lineNumbers && "[&_.line]:before:text-(--code-muted) [&_.line]:before:content-[var(--code-prompt)_/_''] [&_.line]:before:select-none [&_.line:empty]:before:content-none",
        )}
      >
        {children ?? (
          <pre>
            <code>
              {/* As Shiki writes them: a span a line, and the line breaks between. */}
              {lines.flatMap((line, index) => [index > 0 && "\n", <span key={index} className="line">{line}</span>])}
            </code>
          </pre>
        )}
      </div>
    </figure>
  )
}
