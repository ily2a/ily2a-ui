"use client"

import { useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { Input } from "@/components/ily2a/input"
import { holdSpinner } from "@/components/ily2a/spinner"
import { Textarea } from "@/components/ily2a/textarea"
import { cn } from "@/lib/utils"

/** What a submit hands the app. The labels can change; these names do not. */
export interface ContactValues {
  name: string
  email: string
  message: string
}

type Phase = "idle" | "sending" | "sent" | "failed"

export type ContactFormProps = Omit<ComponentProps<"form">, "onSubmit" | "children"> & {
  /** Sends the three fields. Throw, or reject, and the form says it failed. */
  onSubmit: (values: ContactValues) => Promise<void> | void
  nameLabel?: string
  emailLabel?: string
  messageLabel?: string
  submitLabel?: string
  /** The quiet line once it has gone. */
  sent?: ReactNode
  /** The line when sending throws. The fields stay, so it can be tried again. */
  failed?: ReactNode
}

/** A name, an email and a message. The button shows the sending, then a quiet line. */
export function ContactForm({
  onSubmit,
  nameLabel = "Name",
  emailLabel = "Email",
  messageLabel = "Message",
  submitLabel = "Send",
  sent = "Sent.",
  failed = "It didn't send. Try again.",
  className,
  ...props
}: ContactFormProps) {
  const [phase, setPhase] = useState<Phase>("idle")
  // The state alone can't stop a second submit that comes before the next paint.
  const busy = useRef(false)
  const waiting = phase === "sending"
  const done = phase === "sent"
  // Read-only, not disabled: a field that turns disabled drops the focus of whoever pressed Enter in it.
  const locked = waiting || done

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current) return
    busy.current = true
    const data = new FormData(event.currentTarget)
    setPhase("sending")
    let sent = false
    try {
      // A spinner that has shown stays long enough to be seen before the answer takes its place.
      await holdSpinner(
        onSubmit({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
        }),
      )
      sent = true
    } catch {
      // It says so below.
    }
    // Sent, it stays busy: it has gone, and once is enough.
    if (!sent) busy.current = false
    setPhase(sent ? "sent" : "failed")
  }

  return (
    // post: a submit before the page's JavaScript loads must never put the message in the address bar.
    <form method="post" data-slot="contact-form" data-state={phase} onSubmit={submit} {...props} className={cn("flex w-full flex-col gap-4", className)}>
      <Input label={nameLabel} name="name" autoComplete="name" required readOnly={locked} />
      <Input label={emailLabel} name="email" type="email" autoComplete="email" required readOnly={locked} />
      <Textarea label={messageLabel} name="message" autoComplete="off" required readOnly={locked} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" loading={waiting} disabled={done} focusableWhenDisabled>
          {submitLabel}
        </Button>
        {/* Always in the page, so screen readers hear what appears in it. */}
        <p role="status" className={cn("text-sm leading-normal", phase === "failed" ? "text-destructive" : "text-muted-foreground")}>
          {done ? sent : phase === "failed" ? failed : null}
        </p>
      </div>
    </form>
  )
}
