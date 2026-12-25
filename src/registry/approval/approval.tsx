"use client"

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { holdSpinner } from "@/components/ily2a/spinner"
import { cn } from "@/lib/utils"

const EASE = "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const STROKE = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const
// Hugeicons: tick-02 a third bigger about its centre, cancel-01.
const TICK = ["M2.667 14.667L7.333 19.333L21.333 4.667"]
const CROSS = ["M18.9991 19L5 5.00098", "M19 5L5.00092 18.999"]

/** once: this time. always: and every time after. denied: no. */
export type ApprovalAnswer = "once" | "always" | "denied"

export type ApprovalProps = Omit<ComponentProps<"div">, "title" | "children" | "ref"> & {
  /** What it wants to do, as a question. */
  title: ReactNode
  /** Why, or what comes of it. */
  description?: ReactNode
  /** What it would do, to look at first: a command in a Code block, a change in a Diff. */
  children?: ReactNode
  /** Runs with the answer. Return a promise and it waits, with a spinner in the button. If that fails, it asks again. */
  onAnswer: (answer: ApprovalAnswer) => unknown
  /** The answer it already has, like in a chat you open again. expired: nobody answered, and it no longer waits. */
  answer?: ApprovalAnswer | "expired"
  /** For what can't be undone: the button that allows it takes your destructive colour. */
  destructive?: boolean
  /** The button that allows it from now on. Say what that covers, like "Always allow npm install". Without it, there's no such button. */
  alwaysLabel?: string
  allowLabel?: string
  denyLabel?: string
  /** What it says once it's answered. */
  answerLabels?: Partial<Record<ApprovalAnswer | "expired", string>>
  /** Shown over the buttons when the promise fails. */
  error?: ReactNode
}

const ANSWERS = { once: "Allowed once", always: "Always allowed", denied: "Denied", expired: "Not answered" }

/** The chat's light while it waits for you, then a tick or a cross that draws itself. */
function Glyph({ answer, draws }: { answer?: ApprovalAnswer | "expired"; draws: boolean }) {
  return (
    <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center">
      {!answer && <span className="size-2 rounded-full bg-primary shadow-[0_0_12px_2px_var(--brand-glow-strong)]" />}
      {answer === "expired" && <span className="size-1.5 rounded-full bg-(--trace-line)" />}
      {answer && answer !== "expired" && (
        <svg {...STROKE} strokeWidth={1.8} className={cn("size-4 forced-colors:text-[CanvasText]", answer === "denied" ? "text-muted-foreground" : "text-primary")}>
          {(answer === "denied" ? CROSS : TICK).map((d) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className={cn("[stroke-dasharray:1] [stroke-dashoffset:0]", draws && "transition-[stroke-dashoffset] starting:[stroke-dashoffset:1]", EASE)}
            />
          ))}
        </svg>
      )}
    </span>
  )
}

/** The assistant asks before it acts. Once it has your answer, it folds into one line. */
export function Approval({
  title,
  description,
  children,
  onAnswer,
  answer,
  destructive = false,
  alwaysLabel,
  allowLabel = "Allow once",
  denyLabel = "Deny",
  answerLabels,
  error = "That didn't go through. Try again.",
  className,
  ...props
}: ApprovalProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const inside = useRef<HTMLDivElement>(null)
  const [given, setGiven] = useState<ApprovalAnswer | null>(null)
  const [sending, setSending] = useState<ApprovalAnswer | null>(null)
  const [failed, setFailed] = useState(false)
  const done = answer ?? given ?? undefined

  // The card grows and shrinks to what's in it.
  useEffect(() => {
    const card = root.current
    const content = inside.current
    if (!card || !content) return
    const sizes = new ResizeObserver(() => {
      card.style.height = `${content.offsetHeight + card.offsetHeight - card.clientHeight}px`
    })
    sizes.observe(content)
    return () => sizes.disconnect()
  }, [])

  // The button you pressed is gone, so the keyboard goes on from the card. Never for an answer from somewhere else.
  useEffect(() => {
    if (given) root.current?.focus({ preventScroll: true })
  }, [given])

  const reply = async (next: ApprovalAnswer) => {
    if (sending) return
    setSending(next)
    setFailed(false)
    try {
      await holdSpinner(onAnswer(next))
      setGiven(next)
    } catch {
      setFailed(true)
    } finally {
      setSending(null)
    }
  }
  // While one is being sent, the others wait, and keep the focus if they have it.
  const button = (value: ApprovalAnswer) => ({
    size: "sm" as const,
    loading: sending === value,
    disabled: sending !== null && sending !== value,
    focusableWhenDisabled: true,
    onClick: () => void reply(value),
  })

  const outcome = done && (
    <span className="flex min-w-0 flex-1 flex-col text-start">
      <span id={`${id}-title`} className="text-sm leading-normal wrap-anywhere text-muted-foreground">{title}</span>
      <span id={`${id}-answer`}>{answerLabels?.[done] ?? ANSWERS[done]}</span>
    </span>
  )

  return (
    <div
      role="group"
      aria-labelledby={done ? `${id}-title ${id}-answer` : `${id}-title`}
      aria-describedby={description && !done ? `${id}-more` : undefined}
      tabIndex={-1}
      {...props}
      ref={root}
      data-slot="approval"
      data-answer={done}
      className={cn("w-full overflow-clip rounded-xl border border-(--glass-border) bg-(--glass-bg) text-base leading-normal text-foreground transition-[height] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", EASE, className)}
    >
      <div ref={inside}>
        {done ? (
          <Collapsible>
            {children ? (
              <CollapsibleTrigger aria-labelledby={`${id}-title ${id}-answer`} className="group/trigger flex w-full cursor-pointer items-start gap-3 rounded-xl p-4 outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:forced-colors:-outline-offset-2">
                <Glyph answer={done} draws={given !== null} />
                {outcome}
                <svg {...STROKE} aria-hidden="true" strokeWidth={1.5} className={cn("mt-0.5 size-4 shrink-0 text-muted-foreground forced-colors:text-[CanvasText] transition-[rotate] group-data-[open]/trigger:rotate-180", EASE)}>
                  <path d="M5.99977 9.00005L11.9998 15L17.9998 9" />
                </svg>
              </CollapsibleTrigger>
            ) : (
              <div className="flex items-start gap-3 p-4">
                <Glyph answer={done} draws={given !== null} />
                {outcome}
              </div>
            )}
            {children && <CollapsiblePanel className="px-4 pb-4">{children}</CollapsiblePanel>}
          </Collapsible>
        ) : (
          <div className="flex flex-col p-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5"><Glyph draws={false} /></span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p id={`${id}-title`} className="font-medium wrap-anywhere">{title}</p>
                {description && <p id={`${id}-more`} className="text-sm leading-normal text-muted-foreground">{description}</p>}
              </div>
            </div>
            {children && <div className="mt-4 min-w-0">{children}</div>}
            {/* Here from the start, empty: screen readers can miss a line that arrives with its words. */}
            <p role="status" className="text-sm leading-normal text-destructive not-empty:mt-4">{failed && error}</p>
            {/* No comes first, for the keyboard: a yes takes one more step. */}
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <Button {...button("denied")} variant="ghost" className="me-auto">{denyLabel}</Button>
              {alwaysLabel && <Button {...button("always")} variant="glass">{alwaysLabel}</Button>}
              <Button {...button("once")} variant={destructive ? "destructive" : "primary"}>{allowLabel}</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
