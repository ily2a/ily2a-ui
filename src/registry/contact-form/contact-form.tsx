"use client"

import { useState, type ComponentProps, type FormEvent, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { Input } from "@/components/ily2a/input"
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
  const waiting = phase === "sending"
  const done = phase === "sent"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (waiting || done) return
    const data = new FormData(event.currentTarget)
    setPhase("sending")
    try {
      await onSubmit({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        message: String(data.get("message") ?? ""),
      })
      setPhase("sent")
    } catch {
      setPhase("failed")
    }
  }

  return (
    <form data-slot="contact-form" data-state={phase} onSubmit={submit} {...props} className={cn("flex w-full flex-col gap-4", className)}>
      <Input label={nameLabel} name="name" autoComplete="name" required disabled={waiting || done} />
      <Input label={emailLabel} name="email" type="email" autoComplete="email" required disabled={waiting || done} />
      <Textarea label={messageLabel} name="message" autoComplete="off" required disabled={waiting || done} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" loading={waiting} disabled={done}>
          {submitLabel}
        </Button>
        {done && <p role="status" className="text-sm leading-normal text-muted-foreground">{sent}</p>}
        {phase === "failed" && <p role="status" className="text-sm leading-normal text-destructive">{failed}</p>}
      </div>
    </form>
  )
}
