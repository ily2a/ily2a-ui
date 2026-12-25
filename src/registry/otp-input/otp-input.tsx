"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { OTPInput as SdkOTPInput, OTPInputGroup, OTPInputSlot } from "@ui-sdk/react/otp-input"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { Spinner, holdSpinner, useShowSpinner } from "@/components/ily2a/spinner"
import { cn } from "@/lib/utils"

const SHAKE: Transition = { duration: 0.5, ease: [0.23, 1, 0.32, 1] }
const SHAKE_X = [0, -8, 8, -6, 6, -3, 3, 0]
// How long the tick stays before the page moves on.
const HOLD_MS = 900
const MESSAGE = "text-xs leading-normal"

type Status = "idle" | "checking" | "wrong" | "failed" | "verified"

function Caret() {
  const reduced = useReducedMotion()
  return (
    <motion.span
      className="h-6 w-px bg-foreground forced-colors:bg-[CanvasText]"
      animate={reduced ? undefined : { opacity: [1, 1, 0, 0] }}
      transition={{ duration: 1.1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: "linear" }}
    />
  )
}

export type OTPInputProps = Omit<
  ComponentProps<typeof SdkOTPInput>,
  "className" | "style" | "render" | "children" | "value" | "onValueCommit" | "maxLength"
> & {
  label: ReactNode
  /** How many characters the code has. */
  length?: number
  /** Checks the full code on your server: true draws the tick, false shakes and empties the boxes. Throwing shows failedMessage. */
  onVerify?: (code: string) => Promise<boolean>
  /** Runs once the tick has played. Move on here. */
  onVerified?: () => void
  /** A line under the boxes. */
  description?: ReactNode
  /** Your own error, like one from a form: it shows as invalid while it's set. */
  error?: ReactNode
  wrongMessage?: ReactNode
  failedMessage?: ReactNode
  /** What screen readers hear while it checks, and once it's right. */
  checkingMessage?: string
  verifiedMessage?: string
  className?: string
}

/** A box per character of a login code, over one real field: paste, autofill and undo work. */
export function OTPInput({
  label,
  length = 6,
  onVerify,
  onVerified,
  description,
  error: ownError,
  wrongMessage = "That's not the code. Try again.",
  failedMessage = "That didn't go through. Try again.",
  checkingMessage = "Checking",
  verifiedMessage = "Verified",
  className,
  defaultValue = "",
  onValueChange,
  disabled,
  readOnly,
  ...rest
}: OTPInputProps) {
  const reduced = useReducedMotion()
  const [code, setCode] = useState(defaultValue)
  const [status, setStatus] = useState<Status>("idle")
  const busy = useRef(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const verify = async (full: string) => {
    if (!onVerify || busy.current) return
    busy.current = true
    setStatus("checking")
    let result: Status
    try {
      // Once a spinner has shown, the answer waits until it has been seen.
      result = (await holdSpinner(onVerify(full))) ? "verified" : "wrong"
    } catch {
      result = "failed"
    }
    setStatus(result)
    if (result === "verified") {
      // Stays busy, so the code can't change while the tick plays.
      timer.current = window.setTimeout(() => onVerified?.(), HOLD_MS)
      return
    }
    busy.current = false
    // A failed request keeps the code: it may well be right.
    if (result === "wrong") setCode("")
  }

  const error = status === "wrong" ? wrongMessage : status === "failed" ? failedMessage : ownError
  const verified = status === "verified"
  // Unseen until the check has taken a moment; a quick yes still closes the ring into its tick.
  const spinning = useShowSpinner(status === "checking")

  return (
    <Field disabled={disabled} invalid={error ? true : undefined} className={cn("flex w-fit max-w-full flex-col gap-2 data-[disabled]:opacity-50", className)}>
      <div className="flex min-h-6 items-center justify-between gap-4">
        <FieldLabel className="text-base leading-normal text-foreground select-none">{label}</FieldLabel>
        {(status === "checking" || verified) && <Spinner done={verified} className={cn(!spinning && !verified && "opacity-0")} />}
      </div>
      {/* A code reads from the left in every language. No wider than its boxes, so they stay on the label's side. */}
      <motion.div dir="ltr" className="w-fit max-w-full" animate={{ x: status === "wrong" && !reduced ? SHAKE_X : 0 }} transition={SHAKE}>
        <SdkOTPInput
          {...rest}
          maxLength={length}
          disabled={disabled}
          readOnly={readOnly || status === "checking" || verified}
          value={code}
          onValueChange={(next, details) => {
            onValueChange?.(next, details)
            if (details.canceled) return
            setCode(next)
            setStatus("idle")
          }}
          onValueCommit={(full) => void verify(full)}
        >
          <OTPInputGroup className="flex gap-2">
            {Array.from({ length }, (_, index) => (
              <OTPInputSlot
                key={index}
                index={index}
                // Once it's right, the boxes light up one after the other.
                style={verified && !reduced ? { transitionDelay: `${index * 40}ms` } : undefined}
                className={cn(
                  "relative grid h-14 w-12 min-w-0 shrink place-items-center rounded-lg border bg-(--field) text-xl leading-none font-bold text-foreground tabular-nums transition-[border-color,box-shadow,color] duration-200 select-none",
                  error ? "border-destructive" : verified ? "border-primary text-primary" : "border-(--field-border)",
                  !verified && "data-[active]:border-(--field-border-focus) data-[active]:shadow-[0_0_0_1px_var(--field-border-focus)] forced-colors:data-[active]:border-[Highlight]",
                )}
              >
                {(state) => (state.char ? state.char : state.hasFakeCaret ? <Caret /> : null)}
              </OTPInputSlot>
            ))}
          </OTPInputGroup>
        </SdkOTPInput>
      </motion.div>
      {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
      {/* Always in the page, so screen readers hear what appears in it; empty, it takes back the gap above it. */}
      <div aria-live="polite" className="empty:-mt-2">
        {error && <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>}
      </div>
      <p role="status" className="sr-only">
        {status === "checking" ? checkingMessage : verified ? verifiedMessage : ""}
      </p>
    </Field>
  )
}
