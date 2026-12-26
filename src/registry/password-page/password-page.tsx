"use client"

import { motion, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { PasswordInput } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const RISE: Transition = { type: "spring", stiffness: 260, damping: 24, delay: 0.05 }
const SHAKE: Transition = { duration: 0.5, ease: EASE_OUT }
const SHAKE_X = [0, -8, 8, -6, 6, -3, 3, 0]
const STROKE_ERASE = { duration: 0.22, ease: [0.55, 0, 1, 0.45] as const }
const STROKE_DRAW = { duration: 0.4, ease: EASE_OUT, delay: 0.2 }
// How long the tick stays before the page is yours.
const HOLD_MS = 800

// Hugeicons: square-lock-02, and tick-02 a third bigger about its centre.
const LOCK = [
  "M12 14.5V17.5M13 14.5C13 15.0523 12.5523 15.5 12 15.5C11.4477 15.5 11 15.0523 11 14.5C11 13.9477 11.4477 13.5 12 13.5C12.5523 13.5 13 13.9477 13 14.5Z",
  "M16.5 9V6.5C16.5 4.01472 14.4853 2 12 2C9.51471 2 7.49999 4.01472 7.49999 6.5V9",
  "M4.2678 18.8447C4.49268 20.515 5.87612 21.8235 7.55965 21.9009C8.97627 21.966 10.4153 22 12 22C13.5847 22 15.0237 21.966 16.4403 21.9009C18.1239 21.8235 19.5073 20.515 19.7322 18.8447C19.8789 17.7547 20 16.6376 20 15.5C20 14.3624 19.8789 13.2453 19.7322 12.1553C19.5073 10.485 18.1239 9.17649 16.4403 9.09909C15.0237 9.03397 13.5847 9 12 9C10.4153 9 8.97627 9.03397 7.55965 9.09909C5.87612 9.17649 4.49268 10.485 4.2678 12.1553C4.12104 13.2453 3.99999 14.3624 3.99999 15.5C3.99999 16.6376 4.12104 17.7547 4.2678 18.8447Z",
]
const TICK = ["M2.667 14.667L7.333 19.333L21.333 4.667"]

type Status = "idle" | "checking" | "wrong" | "limited" | "failed" | "unlocked"

function Glyph({ paths, on }: { paths: string[]; on: boolean }) {
  const reduced = useReducedMotion()
  const transition = reduced
    ? { duration: 0 }
    : on
      ? { pathLength: STROKE_DRAW, opacity: { duration: 0, delay: STROKE_DRAW.delay } }
      : { pathLength: STROKE_ERASE, opacity: { duration: 0, delay: STROKE_ERASE.duration } }
  return (
    <motion.g initial={false} animate={{ opacity: on ? 1 : 0 }} transition={transition}>
      {paths.map((d) => (
        <motion.path key={d} d={d} initial={false} animate={{ pathLength: on ? 1 : 0, pathSpacing: 1 }} transition={transition} />
      ))}
    </motion.g>
  )
}

export interface PasswordPageProps {
  /** Checks the password on your server: true unlocks, false is wrong, "limited" means too many tries. Throwing shows failedMessage. */
  onUnlock: (password: string) => Promise<boolean | "limited">
  /** Runs once the tick has played. Load the real page here, like router.refresh(). */
  onUnlocked?: () => void
  title?: ReactNode
  /** A line under the title. */
  description?: ReactNode
  /** The field's label. */
  label?: ReactNode
  submitLabel?: ReactNode
  checkingLabel?: ReactNode
  /** What screen readers hear when it opens. */
  unlockedMessage?: string
  wrongMessage?: ReactNode
  limitedMessage?: ReactNode
  failedMessage?: ReactNode
  /** Fills the page behind the form. */
  background?: ReactNode
  /** Under the form, like a link to ask you for the password. */
  children?: ReactNode
  headingLevel?: 1 | 2 | 3 | 4
  className?: string
}

export function PasswordPage({
  onUnlock,
  onUnlocked,
  title = "This one's locked.",
  description,
  label = "Got the password?",
  submitLabel = "Unlock",
  checkingLabel = "Checking…",
  unlockedMessage = "Unlocked",
  wrongMessage = "Wrong password. Try again.",
  limitedMessage = "Too many tries. Wait a bit, then try again.",
  failedMessage = "That didn't go through. Try again.",
  background,
  children,
  headingLevel = 1,
  className,
}: PasswordPageProps) {
  const Heading = `h${headingLevel}` as const
  const headingId = useId()
  const reduced = useReducedMotion()
  const [password, setPassword] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  // The state alone can't stop a second submit that comes before the next paint.
  const busy = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!password || busy.current) return
    busy.current = true
    setStatus("checking")
    let result: boolean | "limited" | "failed"
    try {
      result = await onUnlock(password)
    } catch {
      result = "failed"
    }
    if (result === true) {
      // Stays busy, so Enter can't send it again while the tick plays.
      setStatus("unlocked")
      timer.current = window.setTimeout(() => onUnlocked?.(), HOLD_MS)
      return
    }
    busy.current = false
    setStatus(result === false ? "wrong" : result)
    if (result === false) setPassword("")
    form.current?.querySelector("input")?.focus()
  }

  const error =
    status === "wrong" ? wrongMessage : status === "limited" ? limitedMessage : status === "failed" ? failedMessage : undefined

  return (
    <div
      className={cn(
        "relative isolate flex min-h-svh w-full items-center justify-center overflow-hidden bg-background px-4 py-16 text-foreground",
        className,
      )}
    >
      {background && <div aria-hidden="true" className="absolute inset-0 -z-10">{background}</div>}
      <motion.div
        // Reduced motion changes the transition, not where it starts: the server can't know about it.
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { ...RISE, y: { duration: 0 } } : RISE}
        className="flex w-full max-w-110 flex-col items-center gap-4 text-center"
      >
        <motion.div animate={{ x: status === "wrong" && !reduced ? SHAKE_X : 0 }} transition={SHAKE}>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={cn(
              "size-8 transition-colors duration-200",
              error ? "text-destructive" : status === "unlocked" ? "text-primary" : "text-muted-foreground",
            )}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Glyph paths={LOCK} on={status !== "unlocked"} />
            <Glyph paths={TICK} on={status === "unlocked"} />
          </svg>
        </motion.div>
        <div className="flex flex-col gap-1">
          <Heading id={headingId} className="text-2xl leading-[1.2] font-bold tracking-[-0.01em] text-balance">{title}</Heading>
          {description && <p className="text-base leading-normal text-pretty text-muted-foreground">{description}</p>}
        </div>
        {/* post: without JavaScript, a submit must never put the password in the address bar. */}
        <form ref={form} method="post" noValidate onSubmit={submit} aria-labelledby={headingId} className="flex w-full flex-col gap-4 text-left">
          <PasswordInput
            label={label}
            name="password"
            autoComplete="off"
            value={password}
            readOnly={status === "checking" || status === "unlocked"}
            onValueChange={(next) => {
              if (busy.current) return
              setPassword(next)
              setStatus("idle")
            }}
            error={error}
          />
          <Button
            type="submit"
            variant="sweep"
            className="w-full"
            disabled={status === "checking" || status === "unlocked" || status === "limited"}
          >
            {status === "checking" ? checkingLabel : submitLabel}
          </Button>
        </form>
        <p role="status" className="sr-only">{status === "unlocked" ? unlockedMessage : ""}</p>
        {children && <div className="text-sm leading-normal text-muted-foreground">{children}</div>}
      </motion.div>
    </div>
  )
}
