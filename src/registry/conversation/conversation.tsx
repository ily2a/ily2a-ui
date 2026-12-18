"use client"

import { createStickToBottom } from "@ui-sdk/core"
import { useReducedMotion } from "motion/react"
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const MINE = "[data-slot=message][data-from=user]"
// The room over a pinned question and under the last message: the column's py-6.
const EDGE = 24

export type ConversationProps = Omit<ComponentProps<"div">, "children"> & {
  /** What screen readers call it. */
  label?: string
  /** The button that goes back to the end. */
  jumpLabel?: string
  /** Added to that button's name once something arrived below. */
  unseenLabel?: string
  /** Opens at the end, and follows it. Set it to false to open at the top. */
  startAtEnd?: boolean
  /** Your message goes to the top when you send it, and the answer fills in under it instead of scrolling by. */
  pinQuestion?: boolean
  /** Runs when it starts or stops following the end. */
  onFollowingChange?: (following: boolean) => void
  /** The messages, straight inside: each one a Message, a Marker, or anything else. */
  children?: ReactNode
  /** Classes for the column the messages are in, like its width or its gap. */
  contentClassName?: string
}

/** A log of messages that follows its end, and lets go when you scroll up to read. Give it a height. */
export function Conversation({
  label = "Conversation",
  jumpLabel = "Jump to latest",
  unseenLabel = "new messages",
  startAtEnd = true,
  pinQuestion = false,
  onFollowingChange,
  children,
  className,
  contentClassName,
  ...props
}: ConversationProps) {
  const [stick] = useState(() => createStickToBottom({ initial: startAtEnd }))
  const { following, atBottom, unseen } = useSyncExternalStore(stick.subscribe, stick.get, stick.get)
  const reduced = useReducedMotion()
  const calm = useRef(reduced)
  const root = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const rows = useRef<HTMLDivElement>(null)
  // Between letting go of the end and gliding to your question: not a moment to offer a way back.
  const [sending, setSending] = useState(false)

  useEffect(() => {
    calm.current = reduced
  }, [reduced])

  // Comes before the one that follows the end, so the room under the answer is right by the time that one measures.
  useEffect(() => {
    const view = log.current
    const list = rows.current
    if (!view || !list) return
    // Your own message always comes into view, wherever you had scrolled to. Older ones loaded above don't count.
    const last = () => [...list.querySelectorAll<HTMLElement>(MINE)].at(-1)
    let mine = last()
    let pinned: HTMLElement | undefined
    let longer = false
    let frame = 0

    // Just enough room under the answer for the end of the log to be your question at the top.
    const makeRoom = () => {
      const end = list.lastElementChild
      if (!pinned?.isConnected || !end) return
      const room = view.clientHeight - EDGE - (end.getBoundingClientRect().bottom - pinned.getBoundingClientRect().top)
      list.style.paddingBottom = `${Math.max(EDGE, room)}px`
      // Once the answer is longer than the view, it goes on below and your question stays where it is.
      // It can get shorter again, when a Trace folds.
      if (room <= EDGE && !longer) stick.release()
      longer = room <= EDGE
    }
    const sizes = new ResizeObserver(makeRoom)

    const added = new MutationObserver(() => {
      const next = last()
      const sent = next && next !== mine && (!mine?.isConnected || mine.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING)
      mine = next
      if (pinQuestion) {
        sizes.disconnect()
        for (const row of [view, ...list.children]) sizes.observe(row)
      }
      if (!sent) return
      if (pinQuestion) {
        pinned = next
        longer = false
        makeRoom()
      }
      if (!pinQuestion || longer) {
        stick.scrollToBottom()
        return
      }
      // Following the end would jump there. So it lets go, then glides once the new rows have their size.
      stick.release()
      setSending(true)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          stick.scrollToBottom({ behavior: calm.current ? "auto" : "smooth" })
          setSending(false)
        })
      })
    })
    added.observe(list, { childList: true })
    // From here on, a message that's added has just arrived: it may rise in.
    const ready = requestAnimationFrame(() => root.current?.setAttribute("data-ready", ""))
    return () => {
      added.disconnect()
      sizes.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(ready)
      list.style.paddingBottom = ""
    }
  }, [stick, pinQuestion])

  useEffect(() => (log.current ? stick.connect(log.current) : undefined), [stick])

  const told = useRef(following)
  useEffect(() => {
    if (sending || told.current === following) return
    told.current = following
    onFollowingChange?.(following)
  }, [following, sending, onFollowingChange])

  const away = !following && !atBottom && !sending
  return (
    <div ref={root} data-slot="conversation" {...props} className={cn(
        "group/conversation relative flex min-h-0 w-full flex-col rounded-xl has-[[role=log]:focus-visible]:outline-2 has-[[role=log]:focus-visible]:-outline-offset-2 has-[[role=log]:focus-visible]:outline-ring",
        className,
      )}>
      <div
        ref={log}
        role="log"
        aria-label={label}
        // Focusable, so the keyboard can scroll it.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        // Messages fade at the edges as they scroll out. The focus ring is on the box around it, so it doesn't.
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin] mask-[linear-gradient(to_bottom,var(--color-clear),black_--spacing(5),black_calc(100%_-_--spacing(5)),var(--color-clear))]"
      >
        <div ref={rows} className={cn("flex min-h-full flex-col gap-8 px-4 py-6", contentClassName)}>
          {children}
        </div>
      </div>
      <div
        inert={!away}
        className={cn(
          "absolute bottom-4 left-1/2 -translate-x-1/2 transition-[opacity,translate,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          !away && "translate-y-2 scale-90 opacity-0",
        )}
      >
        <Button
          // Solid, since it sits over words.
          variant="surface"
          size="icon-sm"
          aria-label={unseen ? `${jumpLabel}, ${unseenLabel}` : jumpLabel}
          onClick={() => {
            // The button goes away, so the keyboard carries on from the log.
            log.current?.focus({ preventScroll: true })
            stick.scrollToBottom({ behavior: reduced ? "auto" : "smooth" })
          }}
          // A 44px target round a 36px button.
          className="overflow-visible rounded-full after:absolute after:-inset-1.25"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 18.502V5.00195M18 13.002C18 13.002 13.5811 19.0019 12 19.002C10.4188 19.002 6 13.002 6 13.002" />
          </svg>
          {unseen && <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary shadow-[0_0_12px_2px_var(--brand-glow-strong)]" />}
        </Button>
      </div>
    </div>
  )
}
