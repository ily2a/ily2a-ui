"use client"

import { announce, prepareAnnouncements } from "@ui-sdk/core"
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"
import { useEvenText } from "./use-even-text"

// How many words are still fading in. The ones before them are plain text again, so a long answer stays light.
const FRESH = 24
const STROKE = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const
// Hugeicons alert-02.
const WARNING = [
  "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z",
  "M12 9V13",
  "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z",
]
// It breathes while the answer is being thought up, and holds still at the head of the words.
const LIGHT = "inline-block size-2 rounded-full bg-primary shadow-[0_0_12px_2px_var(--brand-glow-strong)]"
const BREATHE = "animate-[chat-light_1.6s_ease-in-out_infinite] motion-reduce:animate-none"
// For an answer that isn't plain text: the light follows its last block.
const LIGHT_AFTER =
  "[&>:last-child]:after:ms-1.5 [&>:last-child]:after:inline-block [&>:last-child]:after:size-2 [&>:last-child]:after:rounded-full [&>:last-child]:after:bg-primary [&>:last-child]:after:shadow-[0_0_12px_2px_var(--brand-glow-strong)] [&>:last-child]:after:content-['']"
// Only once the Conversation is on screen: what was there when the page loaded didn't just arrive.
const ARRIVE =
  "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none group-data-[ready]/conversation:starting:translate-y-2 group-data-[ready]/conversation:starting:opacity-0"

/** thinking: no words yet. writing: they're coming. stopped: somebody pressed Stop. */
export type MessageStatus = "thinking" | "writing" | "done" | "stopped" | "error"

export type MessageProps = Omit<ComponentProps<"article">, "children"> & {
  /** Yours goes in a bubble at the end. The assistant's is plain text, the full width. */
  from: "user" | "assistant"
  /** The words. As plain text they fade in one by one; a Markdown renderer works too. */
  children?: ReactNode
  /** Where the assistant is with its answer. */
  status?: MessageStatus
  /** Why it failed. What arrived before stays above it. */
  error?: ReactNode
  /** Offers another try after an error or a stop. */
  onRetry?: () => void
  retryLabel?: string
  /** What sits over the words: a Trace, or the files you sent. */
  above?: ReactNode
  /** Buttons under the answer, like a Copy button, once it has ended. */
  actions?: ReactNode
  /** Somebody's Avatar, beside the words. */
  avatar?: ReactNode
  /** Who's talking, for screen readers. */
  label?: string
  /** What screen readers hear until the words come. */
  thinkingLabel?: string
  stoppedLabel?: string
}

/** One message in a chat. The answer's words come in evenly, behind a small light. */
export function Message({
  from,
  children,
  status = "done",
  error = "The answer didn't come through.",
  onRetry,
  retryLabel = "Try again",
  above,
  actions,
  avatar,
  label = from === "user" ? "You" : "Assistant",
  thinkingLabel = "Thinking…",
  stoppedLabel = "Stopped",
  className,
  ...props
}: MessageProps) {
  const root = useRef<HTMLElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const note = useRef<HTMLParagraphElement>(null)
  const plain = typeof children === "string" ? children : null
  const empty = children == null || children === ""
  const { ends, count, behind } = useEvenText(plain ?? "", {
    live: from === "assistant" && (status === "writing" || status === "done"),
    open: status === "writing",
  })
  const thinking = status === "thinking" || (status === "writing" && empty)
  // The last words may still be on their way when the answer ends.
  const writing = status === "writing" || behind
  const phase = thinking ? "thinking" : writing ? "writing" : status

  // The log around it would read every few words. This says the whole answer instead, once, when it ends.
  const heard = useRef(phase)
  useEffect(() => {
    const doc = root.current?.ownerDocument
    return doc && from === "assistant" ? prepareAnnouncements(doc) : undefined
  }, [from])
  useEffect(() => {
    const before = heard.current
    heard.current = phase
    const doc = root.current?.ownerDocument
    if (!doc || from === "user") return
    if (phase === "thinking") {
      announce(thinkingLabel, { doc })
      return
    }
    if (phase === "writing" || (before !== "thinking" && before !== "writing")) return
    const said = [words.current, note.current].map((part) => part?.innerText ?? part?.textContent ?? "")
    announce(said.filter(Boolean).join(" "), { doc })
  }, [phase, from, thinkingLabel])

  const ended = status === "error" || status === "stopped"
  const start = Math.max(0, count - FRESH)
  const settled = plain?.slice(0, ends[start - 1] ?? 0)

  return (
    <article
      ref={root}
      tabIndex={-1}
      aria-label={label}
      // Hears from the effect above instead.
      aria-live="off"
      data-slot="message"
      data-from={from}
      data-status={phase}
      {...props}
      className={cn("group/message flex w-full min-w-0 gap-3 rounded-sm text-base leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring", from === "user" && "flex-row-reverse", ARRIVE, className)}
    >
      {avatar && <div className="shrink-0">{avatar}</div>}
      <div className={cn("flex min-w-0 flex-1 flex-col gap-3", from === "user" && "items-end", avatar && from === "assistant" && "pt-1")}>
        {above && <div className={cn("flex w-full min-w-0 flex-col", from === "user" && "items-end")}>{above}</div>}

        {!empty && (
          <div
            ref={words}
            data-slot="message-text"
            className={cn(
              "max-w-full min-w-0 wrap-anywhere",
              plain !== null && "whitespace-pre-wrap",
              from === "user" ? "max-w-[85%] rounded-xl rounded-ee-sm bg-(--message) px-4 py-2.5" : "w-full",
              plain === null && writing && LIGHT_AFTER,
            )}
          >
            {plain === null ? (
              children
            ) : writing ? (
              <>
                {settled}
                {Array.from({ length: count - start }, (_, index) => start + index).map((word) => (
                  // Keyed by its number: words only ever join the end, and the last one can still grow.
                  <span key={word} className="transition-opacity duration-300 ease-out motion-reduce:transition-none starting:opacity-0">
                    {plain.slice(ends[word - 1] ?? 0, ends[word])}
                  </span>
                ))}
                {/* Takes no room, so it never sends a word to the next line. */}
                <span aria-hidden="true" className="relative inline-block h-2 w-0">
                  <span className={cn(LIGHT, "absolute start-1")} />
                </span>
              </>
            ) : (
              plain
            )}
          </div>
        )}

        {thinking && (
          <p className="flex h-6.5 items-center ps-1 group-has-[[data-trace=running]]/message:hidden">
            <span aria-hidden="true" className={cn(LIGHT, BREATHE)} />
            <span className="sr-only">{thinkingLabel}</span>
          </p>
        )}

        {ended && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm leading-normal">
            <p ref={note} className={cn("flex min-w-0 items-center gap-2", status === "error" ? "text-destructive" : "text-muted-foreground")}>
              {status === "error" && (
                <svg {...STROKE} aria-hidden="true" className="size-4.5 shrink-0">{WARNING.map((d) => <path key={d} d={d} />)}</svg>
              )}
              <span className="min-w-0">{status === "error" ? error : stoppedLabel}</span>
            </p>
            {onRetry && (
              <Button
                size="sm"
                variant="glass"
                onClick={() => {
                  // This button is about to go: keep the keyboard on its message.
                  root.current?.focus({ preventScroll: true })
                  onRetry()
                }}
              >
                {retryLabel}
              </Button>
            )}
          </div>
        )}

        {actions && phase !== "thinking" && phase !== "writing" && (
          <div className={cn("flex items-center gap-1 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0", from === "assistant" && "-ms-2")}>{actions}</div>
        )}
      </div>
    </article>
  )
}
